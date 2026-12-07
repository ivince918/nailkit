import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { runBackend } from '../../../packages/template/server/appointments/runtime.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const backend = await runBackend(root);
try {
  const vite = await createServer({ root, server: { host: '127.0.0.1', port: 5186, strictPort: true } });
  await vite.listen();
  vite.printUrls();
  const close = async () => { backend.close(); await vite.close(); process.exit(); };
  process.on('SIGINT', close);
  process.on('SIGTERM', close);
} catch (error) { backend.close(); throw error; }
