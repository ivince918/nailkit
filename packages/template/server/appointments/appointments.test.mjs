import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openStore } from './store.mjs';
import { submitRequest, changeRequest, listRequests, listMessages, appointmentTime } from './service.mjs';
import { deliverNext, checkNextDelivery, recoverInterrupted } from './delivery.mjs';
import { passwordHash } from './auth.mjs';
import { createAppointmentServer } from './server.mjs';

const config = JSON.parse(readFileSync(new URL('../../../../sites/ebrows-artistry-westminster/business.config.json', import.meta.url)));
const now = Date.parse('2030-01-07T18:00:00Z'); // Monday, 10am Pacific
const form = { serviceId: 'treatment-1', date: '2030-01-10', name: 'Test Customer', phone: '(714) 555-0100', email: 'test@example.com', contact: 'email', note: 'Morning preferred', smsConsent: true, emailConsent: true };
const preview = { mode: 'preview' };
const live = { mode: 'live', resendKey: 'fake', emailFrom: 'test@example.com', twilioSid: 'ACfake', twilioToken: 'fake', messagingSid: 'MGfake' };
const key = 'test-request-key-00001';
function fixture(t, delivery = preview, body = form) {
  const db = openStore(':memory:'); t.after(() => db.close());
  const receipt = submitRequest(db, body, key, config, delivery, now);
  return { db, receipt };
}
function update(db, receipt, change, delivery = preview, at = now) {
  const old = listRequests(db).find(r => r.id === receipt.id);
  return changeRequest(db, receipt.id, { version: old.version, ...change }, 'staff@example.com', config, delivery, at);
}

test('server derives prices and status, limits input, normalizes phone and deduplicates submissions', t => {
  const { db, receipt } = fixture(t, preview, { ...form, status: 'confirmed', priceUsd: 1 });
  assert.equal(receipt.status, 'pending'); assert.equal(receipt.priceUsd, 80);
  assert.equal(listRequests(db)[0].phone, '+17145550100');
  assert.deepEqual(submitRequest(db, form, key, config, preview, now), receipt);
  assert.equal(listRequests(db).length, 1); assert.equal(listMessages(db).length, 2);
  assert.throws(() => submitRequest(db, { ...form, name: 'Other' }, key, config, preview, now), /different details/);
  assert.throws(() => submitRequest(db, { ...form, name: 'x'.repeat(101) }, key + '2', config, preview, now), /name/);
  assert.throws(() => submitRequest(db, { ...form, serviceId: 'fake' }, key + '3', config, preview, now), /treatment/);
  assert.throws(() => submitRequest(db, { ...form, date: '2030-01-13' }, key + '4', config, preview, now), /Monday/);
});

test('consent is optional, explicit and preserved with timestamp; staff cannot opt a customer in', t => {
  const { db, receipt } = fixture(t, preview, { ...form, smsConsent: false, emailConsent: false });
  assert.equal(listMessages(db).length, 0);
  const changed = update(db, receipt, { status: 'confirmed', confirmedTime: '10:00', smsConsent: true });
  assert.equal(changed.smsConsent, false); assert.equal(changed.consentVersion, 'appointment-updates-v1');
  assert.equal(listMessages(db).length, 0);
});

test('confirmation schedules 24h reminders, rescheduling replaces them, cancellation removes future sends', t => {
  const { db, receipt } = fixture(t, live);
  const confirmed = update(db, receipt, { status: 'confirmed', confirmedTime: '10:00' }, live);
  const reminders = listMessages(db).filter(m => m.kind === 'reminder');
  assert.equal(reminders.length, 2); assert.equal(reminders[0].due, Date.parse('2030-01-09T18:00:00Z'));
  assert.equal(confirmed.history.at(-1).actor, 'staff@example.com');
  update(db, receipt, { date: '2030-01-11' }, live);
  assert.equal(listMessages(db).filter(m => m.kind === 'reminder' && m.state === 'superseded').length, 2);
  assert.equal(listMessages(db).filter(m => m.kind === 'rescheduled').length, 2);
  update(db, receipt, { status: 'cancelled' }, live);
  assert.equal(listMessages(db).filter(m => m.state === 'queued' && m.kind !== 'cancelled').length, 0);
  assert.equal(listMessages(db).filter(m => m.state === 'queued' && m.kind === 'cancelled').length, 2);
});

test('staff notes do not duplicate events; stale changes fail; invalid changes roll back', t => {
  const { db, receipt } = fixture(t);
  update(db, receipt, { staffNote: 'Called customer' });
  assert.equal(listMessages(db).length, 2);
  assert.throws(() => changeRequest(db, receipt.id, { version: 1, status: 'cancelled' }, 'staff', config, preview, now), /Another staff/);
  assert.throws(() => update(db, receipt, { status: 'confirmed', date: '2030-01-07', confirmedTime: '09:30' }), /future/);
  assert.throws(() => update(db, receipt, { status: 'confirmed', confirmedTime: '18:30' }), /opening hours/);
  assert.equal(listRequests(db)[0].version, 2);
});

test('Pacific reminder times respect daylight saving and short-notice confirmations omit reminders', t => {
  assert.equal(appointmentTime('2030-01-10', '10:00', config.timezone), Date.parse('2030-01-10T18:00:00Z'));
  assert.equal(appointmentTime('2030-07-10', '10:00', config.timezone), Date.parse('2030-07-10T17:00:00Z'));
  const { db, receipt } = fixture(t);
  update(db, receipt, { status: 'confirmed', confirmedTime: '10:00' }, preview, Date.parse('2030-01-10T17:00:00Z'));
  assert.equal(listMessages(db).filter(m => m.kind === 'reminder').length, 0);
});

test('staff can update notes after a visit without re-confirming or sending more updates', t => {
  const { db, receipt } = fixture(t);
  update(db, receipt, { status: 'confirmed', confirmedTime: '10:00' });
  const count = listMessages(db).length;
  const next = update(db, receipt, { staffNote: 'Customer called after the visit.' }, preview, Date.parse('2030-01-12T18:00:00Z'));
  assert.equal(next.staffNote, 'Customer called after the visit.');
  assert.equal(listMessages(db).length, count);
});

test('late reminders expire; bounced email suppresses later updates', async t => {
  const { db, receipt } = fixture(t, live, { ...form, smsConsent: false });
  await deliverNext(db, live, { now, fetcher: async () => Response.json({ id: 'email-id' }) });
  await checkNextDelivery(db, live, { now: now + 61000, fetcher: async () => Response.json({ last_event: 'bounced' }) });
  update(db, receipt, { status: 'confirmed', confirmedTime: '10:00' }, live);
  assert.ok(listMessages(db).filter(m => m.kind === 'confirmed' || m.kind === 'reminder').every(m => m.state === 'suppressed'));
  const other = submitRequest(db, { ...form, email: 'another@example.com', smsConsent: false }, key + '2', config, live, now);
  update(db, other, { status: 'confirmed', confirmedTime: '10:00' }, live);
  await deliverNext(db, live, { now: Date.parse('2030-01-10T19:00:00Z'), fetcher: () => { throw new Error('Expired jobs must not send'); } });
  assert.ok(listMessages(db).filter(m => m.request_id === other.id && m.kind === 'reminder').every(m => m.state === 'expired'));
});

test('preview events never send, including scheduled reminders after enabling live mode', async t => {
  const { db, receipt } = fixture(t);
  update(db, receipt, { status: 'confirmed', confirmedTime: '10:00' }, live);
  let calls = 0;
  const fetcher = () => { calls++; throw new Error('must not call network'); };
  await deliverNext(db, live, { now: Date.parse('2030-01-09T18:00:00Z'), fetcher });
  await deliverNext(db, live, { now: Date.parse('2030-01-09T18:00:00Z'), fetcher });
  assert.equal(calls, 0); assert.ok(listMessages(db).every(m => m.delivery_mode === 'preview'));
  assert.ok(listMessages(db).every(m => m.state === 'preview'));
});

test('email retries preserve idempotency, then accepted and delivered are distinct states', async t => {
  const { db } = fixture(t, live, { ...form, smsConsent: false });
  const keys = [];
  await deliverNext(db, live, { now, fetcher: async (url, options) => { keys.push(options.headers['Idempotency-Key']); throw new Error('timeout'); } });
  assert.equal(listMessages(db)[0].state, 'retry');
  await deliverNext(db, live, { now: now + 60001, fetcher: async (url, options) => { keys.push(options.headers['Idempotency-Key']); return Response.json({ id: 'email-id' }); } });
  assert.equal(keys[0], keys[1]); assert.equal(listMessages(db)[0].state, 'accepted');
  await checkNextDelivery(db, live, { now: now + 130000, fetcher: async () => Response.json({ last_event: 'delivered' }) });
  assert.equal(listMessages(db)[0].state, 'delivered');
});

test('SMS uncertainty is not auto-retried; opt-outs block future messages', async t => {
  const { db, receipt } = fixture(t, live, { ...form, emailConsent: false });
  await deliverNext(db, live, { now, fetcher: async () => { throw new Error('timeout'); } });
  assert.equal(listMessages(db)[0].state, 'unknown');
  assert.equal(await deliverNext(db, live, { now: now + 120000 }), false);
  update(db, receipt, { status: 'contacted' }, live);
  await deliverNext(db, live, { now, fetcher: async () => Response.json({ code: 21610 }, { status: 400 }) });
  update(db, receipt, { status: 'confirmed', confirmedTime: '10:00' }, live);
  assert.ok(listMessages(db).filter(m => m.kind === 'confirmed' || m.kind === 'reminder').every(m => m.state === 'suppressed'));
});

test('disconnected providers are visible and do not replay old messages after configuration', async t => {
  const { db } = fixture(t, { mode: 'live' }, { ...form, smsConsent: false });
  await deliverNext(db, { mode: 'live' }, { now });
  assert.equal(listMessages(db)[0].state, 'blocked');
  assert.equal(await deliverNext(db, live, { now }), false);
});

test('disk records survive reopen; interrupted jobs recover conservatively', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'ebrows-db-test-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
  let db = openStore(join(dir, 'test.sqlite'));
  submitRequest(db, form, key, config, live, now);
  db.prepare("UPDATE messages SET state='sending',first_attempt=?").run(now);
  db.close(); db = openStore(join(dir, 'test.sqlite'));
  assert.equal(listRequests(db).length, 1);
  recoverInterrupted(db, now + 1000);
  assert.equal(listMessages(db).find(m => m.channel === 'sms').state, 'unknown');
  assert.equal(listMessages(db).find(m => m.channel === 'email').state, 'retry');
  db.close();
});

test('API protects staff data, enforces origin, issues HttpOnly sessions, and revokes logout', async t => {
  const db = openStore(':memory:');
  db.prepare('INSERT INTO staff VALUES (?,?)').run('staff@example.com', await passwordHash('a-long-test-password'));
  const origin = 'http://127.0.0.1:5184';
  const server = createAppointmentServer({ db, config, delivery: preview, origin });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await new Promise(resolve => server.close(resolve)); db.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (path, method = 'GET', body, cookie, suppliedOrigin = origin) => fetch(base + path, { method, headers: { Origin: suppliedOrigin, 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}), 'Idempotency-Key': key }, ...(body ? { body: JSON.stringify(body) } : {}) });
  assert.equal((await request('/api/staff')).status, 401);
  assert.equal((await request('/api/session', 'POST', { email: 'staff@example.com', password: 'a-long-test-password' }, null, 'https://evil.example')).status, 403);
  assert.equal((await request('/api/session', 'POST', { email: 'staff@example.com', password: 'wrong' })).status, 401);
  const login = await request('/api/session', 'POST', { email: 'staff@example.com', password: 'a-long-test-password' });
  assert.equal(login.status, 200);
  const header = login.headers.get('set-cookie'); assert.match(header, /HttpOnly/); assert.match(header, /SameSite=Strict/);
  const cookie = header.split(';')[0];
  const booked = await request('/api/requests', 'POST', { ...form, date: '2030-01-10' });
  assert.equal(booked.status, 201); assert.equal((await booked.json()).demo, true);
  const dashboard = await request('/api/staff', 'GET', null, cookie);
  assert.equal(dashboard.status, 200); assert.equal((await dashboard.json()).requests.length, 1);
  assert.equal(dashboard.headers.get('cache-control'), 'no-store');
  assert.equal((await request('/api/session', 'DELETE', null, cookie)).status, 200);
  assert.equal((await request('/api/staff', 'GET', null, cookie)).status, 401);
  for (let i = 0; i < 9; i++) await request('/api/session', 'POST', { email: 'staff@example.com', password: 'wrong' });
  assert.equal((await request('/api/session', 'POST', { email: 'staff@example.com', password: 'wrong' })).status, 429);
});
