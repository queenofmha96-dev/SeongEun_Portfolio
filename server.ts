import express from 'express';
import path from 'node:path';
import steam from './api/steam-sync.js';
const app = express();
app.get('/api/steam-sync', steam);
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));
if (process.env.NODE_ENV === 'production' || process.argv[1]?.endsWith('server.mjs')) {
  const dist = path.resolve('dist');
  app.use(express.static(dist));
  app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html')));
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
}
app.listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1');
