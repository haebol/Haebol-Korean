import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleCfAdminAuthRequest } from './shared/cfAdminAuth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getCliPort(): number | null {
  for (let i = 0; i < process.argv.length; i += 1) {
    const arg = process.argv[i];
    if (arg === '--port' && process.argv[i + 1]) {
      const cliPort = Number(process.argv[i + 1]);
      if (Number.isInteger(cliPort) && cliPort > 0) {
        return cliPort;
      }
    } else if (arg.startsWith('--port=')) {
      const cliPort = Number(arg.slice('--port='.length));
      if (Number.isInteger(cliPort) && cliPort > 0) {
        return cliPort;
      }
    }
  }
  return null;
}

function getCandidatePorts(isDev: boolean): number[] {
  const cliPort = getCliPort();
  if (cliPort !== null) return [cliPort];

  const envPort = Number(process.env.PORT);
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT) || 3000;

  if (isDev) {
    return [Number.isInteger(envPort) && envPort > 0 ? envPort : defaultAppPort];
  }

  const ports: number[] = [];
  if (Number.isInteger(envPort) && envPort > 0) {
    ports.push(envPort);
  }
  if (!ports.includes(defaultAppPort)) {
    ports.push(defaultAppPort);
  }
  if (!ports.includes(3000)) {
    ports.push(3000);
  }
  return ports;
}

function resolveDistPath(): string {
  const candidates = [
    path.resolve(__dirname, 'dist'),
    path.resolve(__dirname, '../dist'),
    path.resolve(process.cwd(), 'dist'),
  ];
  return (
    candidates.find((dir) => fs.existsSync(path.join(dir, 'index.html'))) ||
    candidates[0]
  );
}

async function loadLocalEnvFiles(): Promise<Record<string, string>> {
  try {
    const { loadEnv } = await import('vite');
    return loadEnv(process.env.NODE_ENV || 'development', process.cwd(), '');
  } catch {
    return {};
  }
}

async function startServer() {
  const app = express();
  const isDev = process.argv.includes('--dev');
  const candidatePorts = getCandidatePorts(isDev);
  const primaryPort = candidatePorts[0] || 3000;
  const distPath = resolveDistPath();
  const indexHtmlPath = path.resolve(distPath, 'index.html');
  const fileEnv = isDev ? await loadLocalEnvFiles() : {};

  app.use(express.json({ limit: '16kb' }));

  app.get('/health', (_req, res) => {
    res.status(200).send('OK');
  });

  // Shared Cloudflare Worker admin auth handler (/api/admin/auth/*)
  app.use('/api/admin/auth', async (req, res) => {
    try {
      const origin = `http://${req.headers.host || `localhost:${primaryPort}`}`;
      const fullUrl = new URL(req.originalUrl, origin).toString();
      const headers = new Headers();

      for (const headerName of [
        'authorization',
        'content-type',
        'cf-connecting-ip',
        'x-forwarded-for',
      ]) {
        const val = req.headers[headerName];
        if (typeof val === 'string') {
          headers.set(headerName, val);
        } else if (Array.isArray(val) && val.length > 0) {
          headers.set(headerName, val[0]);
        }
      }

      if (!headers.has('x-forwarded-for') && req.ip) {
        headers.set('x-forwarded-for', req.ip);
      }

      const init: RequestInit = {
        method: req.method,
        headers,
      };
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        init.body = JSON.stringify(req.body ?? {});
      }

      const webRequest = new Request(fullUrl, init);
      const cfResponse = await handleCfAdminAuthRequest(webRequest, {
        ADMIN_PASSCODE: process.env.ADMIN_PASSCODE ?? fileEnv.ADMIN_PASSCODE,
        ADMIN_SESSION_SECRET:
          process.env.ADMIN_SESSION_SECRET ?? fileEnv.ADMIN_SESSION_SECRET,
      });

      res.status(cfResponse.status);
      cfResponse.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });
      res.send(await cfResponse.text());
    } catch (err) {
      console.error('Admin auth error:', err);
      res.status(500).json({ error: '인증 처리 중 오류가 발생했습니다.' });
    }
  });

  const mountStaticSpa = () => {
    app.use(express.static(distPath));

    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'Not Found' });
      }
      if (fs.existsSync(indexHtmlPath)) {
        return res.sendFile(indexHtmlPath);
      }
      return res.status(503).send('Build artifacts not found.');
    });
  };

  if (isDev) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch (err) {
      console.error('Vite dev server unavailable, falling back to static dist/:', err);
      mountStaticSpa();
    }
  } else {
    mountStaticSpa();
  }

  let boundCount = 0;
  let settledCount = 0;
  const activeServers: http.Server[] = [];

  for (const port of candidatePorts) {
    const server = http.createServer(app);
    server.on('error', (err: NodeJS.ErrnoException) => {
      settledCount += 1;
      if (err.code === 'EADDRINUSE' && candidatePorts.length > 1) {
        console.warn(`Port ${port} is already in use; skipping.`);
      } else {
        console.error(`Failed to listen on port ${port}:`, err);
      }
      if (settledCount === candidatePorts.length && boundCount === 0) {
        console.error('Unable to bind any server port.');
        process.exit(1);
      }
    });

    server.listen(port, '0.0.0.0', () => {
      boundCount += 1;
      settledCount += 1;
      activeServers.push(server);
      console.log(
        `Server running on http://0.0.0.0:${port} (mode=${isDev ? 'development' : 'production'}, dist=${distPath})`
      );
    });
  }

  const shutdown = () => {
    for (const server of activeServers) {
      server.close();
    }
    process.exit(0);
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Fatal error starting server:', err);
  process.exit(1);
});
