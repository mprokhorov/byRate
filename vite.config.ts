import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function localVercelApiPlugin(): Plugin {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          next();
          return;
        }
        try {
          const parsed = new URL(req.url, 'http://localhost');
          const name = parsed.pathname.replace(/^\/api\//, '').replace(/\/$/, '');
          if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Invalid API endpoint' }));
            return;
          }
          const modPath = path.resolve(process.cwd(), 'api', `${name}.js`);
          const modUrl = `${pathToFileURL(modPath).href}?t=${Date.now()}`;
          const mod = await import(modUrl);
          const handler = mod.default;
          if (typeof handler !== 'function') {
            next();
            return;
          }

          const query: Record<string, string> = {};
          parsed.searchParams.forEach((v, k) => {
            query[k] = v;
          });

          const mockReq = Object.assign(req, { query });
          const mockRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code;
              return mockRes;
            },
            json(payload: unknown) {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify(payload));
              return mockRes;
            },
          });

          await handler(mockReq, mockRes);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: String(err) }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localVercelApiPlugin()],
  server: {
    host: true,
    port: 5173,
  },
});
