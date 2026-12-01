import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { onRequestPost as verifyAdminPost } from './functions/api/verify-admin';

function cloudflareAdminVerifyDevPlugin(fallbackPasscode?: string): Plugin {
  return {
    name: 'cloudflare-admin-verify-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split('?')[0];
        if (pathname !== '/api/verify-admin') {
          next();
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
          return;
        }

        const chunks: Buffer[] = [];
        let totalSize = 0;
        let aborted = false;

        req.on('data', (chunk: Buffer) => {
          totalSize += chunk.length;
          if (totalSize > 4096) {
            aborted = true;
            res.statusCode = 413;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(JSON.stringify({ ok: false, error: '요청 크기가 너무 큽니다.' }));
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });

        req.on('end', async () => {
          if (aborted) return;
          try {
            const rawBody = Buffer.concat(chunks).toString('utf-8');
            const webRequest = new Request('http://localhost/api/verify-admin', {
              method: 'POST',
              headers: { 'Content-Type': req.headers['content-type'] || 'application/json' },
              body: rawBody,
            });
            const adminPasscode = process.env.ADMIN_PASSCODE ?? fallbackPasscode;
            const cfResponse = await verifyAdminPost({
              request: webRequest,
              env: { ADMIN_PASSCODE: adminPasscode },
            });
            res.statusCode = cfResponse.status;
            cfResponse.headers.forEach((value, key) => {
              res.setHeader(key, value);
            });
            res.end(await cfResponse.text());
          } catch {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(JSON.stringify({ ok: false, error: '인증 처리 중 오류가 발생했습니다.' }));
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), cloudflareAdminVerifyDevPlugin(env.ADMIN_PASSCODE)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
