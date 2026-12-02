import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleCfAdminAuthRequest } from './shared/cfAdminAuth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
  const PORT = Number(process.env.PORT) || 3000;
  const distPath = path.resolve(__dirname, 'dist');
  const indexHtmlPath = path.resolve(distPath, 'index.html');
  const isDev = process.env.NODE_ENV === 'development';
  const fileEnv = isDev ? await loadLocalEnvFiles() : {};

  app.use(express.json({ limit: '16kb' }));

  app.get('/health', (_req, res) => {
    res.status(200).send('OK');
  });

  // Shared Cloudflare Worker admin auth handler for local dev (/api/admin/auth/*)
  app.use('/api/admin/auth', async (req, res) => {
    try {
      const origin = `http://${req.headers.host || `localhost:${PORT}`}`;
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Server running on http://0.0.0.0:${PORT} (mode=${isDev ? 'development' : 'production'})`
    );
  });
}

startServer().catch((err) => {
  console.error('Fatal error starting server:', err);
  process.exit(1);
});
