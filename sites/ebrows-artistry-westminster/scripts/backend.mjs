import { fileURLToPath } from 'node:url';
import { runBackend } from '../../../packages/template/server/appointments/runtime.mjs';
await runBackend(fileURLToPath(new URL('../', import.meta.url)), process.argv[2], process.argv[3]);
