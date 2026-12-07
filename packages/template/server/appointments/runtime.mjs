import { loadEnvFile } from 'node:process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { openStore } from './store.mjs';
import { passwordHash } from './auth.mjs';
import { deliveryConfig, connectionStatus, startWorker } from './delivery.mjs';
import { createAppointmentServer } from './server.mjs';

export async function runBackend(root, command = 'api', email) {
  process.umask(0o077);
  const envFile = resolve(root, '.env.local');
  if (existsSync(envFile)) loadEnvFile(envFile);
  const config = JSON.parse(readFileSync(resolve(root, 'business.config.json'), 'utf8'));
  const delivery = deliveryConfig();
  const production = command === 'start';
  const origin = process.env.APP_ORIGIN || (production ? '' : 'http://127.0.0.1:5184');
  if (!origin) throw new Error('Set APP_ORIGIN to the public HTTPS website origin before starting production.');
  if (production && !origin.startsWith('https://')) throw new Error('Production requires an HTTPS APP_ORIGIN behind a TLS proxy.');
  if (delivery.mode === 'live' && !connectionStatus(delivery).email && !connectionStatus(delivery).sms) throw new Error('Configure at least one sending provider before enabling live delivery.');
  const databasePath = resolve(root, process.env.DATABASE_PATH || '.local/appointments.sqlite');
  if (databasePath.startsWith(resolve(root, 'dist') + '/') || databasePath.startsWith(resolve(root, 'public') + '/')) throw new Error('Keep the database outside public and dist.');
  const db = openStore(databasePath);
  async function createStaff(address) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address || '')) throw new Error('Pass the staff email address.');
    const password = randomBytes(24).toString('base64url');
    db.prepare('INSERT INTO staff VALUES (?,?)').run(address.toLowerCase(), await passwordHash(password));
    mkdirSync(resolve(root, '.local'), { recursive: true, mode: 0o700 });
    const destination = resolve(root, '.local/staff-login.txt');
    writeFileSync(destination, `Staff sign-in: ${origin}/staff/\nEmail: ${address.toLowerCase()}\nPassword: ${password}\n\nKeep this file private. It is excluded from git.\n`, { mode: 0o600 });
    console.log(`Staff account created. Credentials saved privately to ${destination}`);
  }
  if (command === 'staff:create') { await createStaff(email); db.close(); return; }
  if (!db.prepare('SELECT email FROM staff LIMIT 1').get()) {
    if (production || delivery.mode === 'live') throw new Error('Create a staff account first with npm run staff:create -- <email>.');
    await createStaff('staff@ebrows.local');
  }
  const port = Number(process.env.PORT || 5185);
  const server = createAppointmentServer({ db, config, delivery, origin, secure: production, dist: production ? resolve(root, 'dist') : undefined });
  await new Promise((done, fail) => { server.once('error', fail); server.listen(port, process.env.HOST || '127.0.0.1', done); });
  const stopWorker = startWorker(db, delivery);
  console.log(`Appointment backend: http://127.0.0.1:${port} · ${delivery.mode === 'preview' ? 'test mode — no messages sent' : 'live delivery enabled'}`);
  return { server, db, close: () => { stopWorker(); server.close(); } };
}
