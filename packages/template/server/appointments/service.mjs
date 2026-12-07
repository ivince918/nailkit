import { randomUUID, createHash } from 'node:crypto';
import { createRequest, updateRequest, messageDraft, dateLabel, timeLabel } from '../../src/designs/esthetics/requests.mjs';
import { transaction } from './store.mjs';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const getRequest = (db, id) => {
  const row = db.prepare('SELECT data FROM requests WHERE id=?').get(id);
  return row ? JSON.parse(row.data) : null;
};
export const listRequests = db => db.prepare('SELECT data FROM requests ORDER BY rowid DESC').all().map(r => JSON.parse(r.data));
export const listMessages = db => db.prepare('SELECT * FROM messages ORDER BY created DESC, rowid DESC LIMIT 500').all();

function stringField(body, key, max, fallback = '') {
  const value = body[key] ?? fallback;
  if (typeof value !== 'string' || value.length > max) throw new HttpError(400, `Check the ${key} field.`);
  return value.trim();
}
export function normalizePhone(value) {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits[0] === '1') return `+${digits}`;
  if (value.startsWith('+') && digits.length >= 10 && digits.length <= 15) return `+${digits}`;
  throw new HttpError(400, 'Use a US phone number or include the international country code.');
}
function cleanForm(body) {
  if (!body || Array.isArray(body) || typeof body !== 'object') throw new HttpError(400, 'Check the request details.');
  const form = Object.fromEntries(Object.entries({ serviceId: 100, date: 10, name: 100, phone: 30, email: 254, contact: 10, note: 500 }).map(([key, max]) => [key, stringField(body, key, max)]));
  form.phone = normalizePhone(form.phone);
  form.email = form.email.toLowerCase();
  form.smsConsent = body.smsConsent === true;
  form.emailConsent = body.emailConsent === true;
  if (form.emailConsent && !form.email) throw new HttpError(400, 'Enter an email address for email updates.');
  return form;
}

// Resolve a salon wall-clock time with Intl, including Pacific daylight saving.
export function appointmentTime(date, time, timezone) {
  const target = Date.parse(`${date}T${time}:00Z`);
  let candidate = target;
  const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  for (let i = 0; i < 3; i++) {
    const parts = Object.fromEntries(formatter.formatToParts(candidate).map(p => [p.type, p.value]));
    const wall = Date.parse(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}Z`);
    if (wall === target) return candidate;
    candidate += target - wall;
  }
  throw new HttpError(400, 'That time is not valid in the studio’s timezone.');
}

function queueEvent(db, request, kind, config, delivery, now, due = now) {
  const eventKey = `${request.id}/${request.version}/${kind}`;
  const when = `${dateLabel(request.date)} at ${timeLabel(request.confirmedTime)} (Pacific time)`;
  let body = messageDraft(request, config);
  if (kind === 'rescheduled') body = `Hi ${request.name}, your ${request.serviceName} appointment at ${config.shortName} has been moved to ${when}. Visit us at ${config.address}. For changes, call ${config.phoneDisplay}.`;
  if (kind === 'reminder') body = `Hi ${request.name}, a reminder of your ${request.serviceName} appointment at ${config.shortName} on ${when}. Visit us at ${config.address}. For changes, call ${config.phoneDisplay}.`;
  const titles = { pending: 'Appointment request received', contacted: 'Let’s arrange your appointment', confirmed: 'Appointment confirmed', cancelled: 'Appointment cancelled', rescheduled: 'Appointment rescheduled', reminder: 'Your appointment reminder' };
  const expires = kind === 'reminder' ? appointmentTime(request.date, request.confirmedTime, config.timezone) : now + 24 * 60 * 60 * 1000;
  for (const [channel, consent, recipient] of [['email', request.emailConsent, request.email], ['sms', request.smsConsent, request.phone]]) {
    if (!consent || !recipient) continue;
    const suppressed = db.prepare('SELECT 1 FROM suppressions WHERE channel=? AND recipient=?').get(channel, recipient);
    const state = suppressed ? 'suppressed' : delivery.mode === 'preview' && due <= now ? 'preview' : 'queued';
    db.prepare(`INSERT OR IGNORE INTO messages
      (id,request_id,event_key,kind,channel,recipient,subject,body,state,delivery_mode,due,expires,created)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(randomUUID(), request.id, eventKey, kind, channel, recipient, `${titles[kind]} · ${config.shortName}`, body + (channel === 'sms' ? ' Reply STOP to opt out.' : ''), state, delivery.mode, due, expires, now);
  }
}

export function submitRequest(db, body, key, config, delivery, now = Date.now()) {
  if (!/^[a-zA-Z0-9_-]{16,100}$/.test(key || '')) throw new HttpError(400, 'Reload the booking form and try again.');
  const form = cleanForm(body);
  const fingerprint = createHash('sha256').update(JSON.stringify(form)).digest('hex');
  return transaction(db, () => {
    const existing = db.prepare('SELECT * FROM requests WHERE submit_key=?').get(key);
    if (existing) {
      if (existing.fingerprint !== fingerprint) throw new HttpError(409, 'This request was already submitted with different details. Reload to start another request.');
      return receipt(JSON.parse(existing.data));
    }
    let request;
    try { request = createRequest(form, config, new Date(now)); }
    catch (error) { throw new HttpError(400, error.message); }
    request = { ...request, demo: delivery.mode === 'preview', version: 1, smsConsent: form.smsConsent, emailConsent: form.emailConsent, consentAt: new Date(now).toISOString(), consentVersion: 'appointment-updates-v1' };
    db.prepare('INSERT INTO requests VALUES (?,?,?,?,?)').run(request.id, key, fingerprint, request.version, JSON.stringify(request));
    queueEvent(db, request, 'pending', config, delivery, now);
    return receipt(request);
  });
}
function receipt(r) {
  return { id: r.id, serviceName: r.serviceName, date: r.date, priceUsd: r.priceUsd, startingAt: r.startingAt, status: 'pending', demo: r.demo };
}

export function changeRequest(db, id, body, actor, config, delivery, now = Date.now()) {
  return transaction(db, () => {
    const old = getRequest(db, id);
    if (!old) throw new HttpError(404, 'Request not found.');
    if (body.version !== old.version) throw new HttpError(409, 'Another staff member changed this request. Refresh and review the latest details.');
    const change = Object.fromEntries(Object.entries({ status: 20, date: 10, confirmedTime: 5, staffNote: 1000 }).map(([key, max]) => [key, stringField(body, key, max, old[key])]));
    // Allow staff to stop updates without collecting new consent on someone's behalf.
    const smsConsent = body.smsConsent === false ? false : old.smsConsent;
    const emailConsent = body.emailConsent === false ? false : old.emailConsent;
    const changed = old.status !== change.status || old.date !== change.date || old.confirmedTime !== change.confirmedTime;
    let next;
    try { next = changed ? updateRequest(old, change, config, new Date(now)) : { ...old, ...change }; }
    catch (error) { throw new HttpError(400, error.message); }
    if (changed && next.status === 'confirmed' && appointmentTime(next.date, next.confirmedTime, config.timezone) <= now) throw new HttpError(400, 'Choose a future appointment time.');
    next = { ...next, version: old.version + 1, smsConsent, emailConsent, history: [...old.history, { at: new Date(now).toISOString(), status: next.status, actor, date: next.date, time: next.confirmedTime }] };
    db.prepare('UPDATE requests SET version=?,data=? WHERE id=?').run(next.version, JSON.stringify(next), id);
    for (const [channel, consent] of [['sms', smsConsent], ['email', emailConsent]]) {
      if (!consent) db.prepare("UPDATE messages SET state='suppressed' WHERE request_id=? AND channel=? AND state IN ('queued','retry')").run(id, channel);
    }
    if (changed) {
      db.prepare("UPDATE messages SET state='superseded' WHERE request_id=? AND state IN ('queued','retry')").run(id);
      const kind = old.status === 'confirmed' && next.status === 'confirmed' ? 'rescheduled' : next.status;
      // Preview requests must never start sending when delivery is enabled later.
      const mode = old.demo ? { ...delivery, mode: 'preview' } : delivery;
      queueEvent(db, next, kind, config, mode, now);
      if (next.status === 'confirmed') {
        const due = appointmentTime(next.date, next.confirmedTime, config.timezone) - 24 * 60 * 60 * 1000;
        if (due > now) queueEvent(db, next, 'reminder', config, mode, now, due);
      }
    }
    return next;
  });
}
