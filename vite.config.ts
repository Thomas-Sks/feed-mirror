import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import { getRequestListener } from '@hono/node-server';
import { app } from './server/app';

// Dev only: mounts the room API on the Vite server so a single command runs everything.
const api: Plugin = {
  name: 'feed-mirror-api',
  configureServer(server) {
    const listener = getRequestListener(app.fetch);
    server.middlewares.use((req, res, next) => (req.url?.startsWith('/api') ? listener(req, res) : next()));
  },
};

export default defineConfig({
  plugins: [vue(), api],
  worker: { format: 'es' },
  test: { include: ['tests/**/*.test.ts'] },
});
