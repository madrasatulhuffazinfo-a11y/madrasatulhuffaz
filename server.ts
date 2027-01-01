import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { apiRouter } from './server/routes/api.ts';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    next();
  });
  app.use(express.json({ limit: '10mb' }));

  // Block direct HTTP access to internal data, backup files, migrations, server code, or env files
  app.use((req, res, next) => {
    if (
      /^\/(data|backups|prisma|server|scripts|docs|\.env|\.git)(\/|$)/i.test(req.path) ||
      /\.(sql|dump|bak|gz)$/i.test(req.path)
    ) {
      res.status(404).end();
      return;
    }
    next();
  });

  // Mount REST API routes
  app.use('/api', apiRouter);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '7d', index: false }));
    app.get('*', (req, res) => {
      if (/\.[a-z0-9]+$/i.test(req.path) && !req.path.endsWith('.html')) {
        res.status(404).end();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Madrasatul Huffaz Raipura server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
