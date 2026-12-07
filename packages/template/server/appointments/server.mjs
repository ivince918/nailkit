import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { rateLimit } from './store.mjs';
import { passwordMatches, sessionUser, newSession, endSession } from './auth.mjs';
import { HttpError, submitRequest, changeRequest, listRequests, listMessages } from './service.mjs';
import { connectionStatus } from './delivery.mjs';

const mutation = method => ['POST', 'PATCH', 'DELETE'].includes(method);
async function jsonBody(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'Send JSON data.');
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > 16384) throw new HttpError(413, 'Request too large.');
  }
  try { const parsed = JSON.parse(body); if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(); return parsed; }
  catch { throw new HttpError(400, 'Check the request data.'); }
}
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.txt': 'text/plain' };

export function createAppointmentServer({ db, config, delivery, origin, dist, secure = false }) {
  const allowedOrigin = new URL(origin).origin;
  const cookie = (token, age = 28800) => `eb_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure ? '; Secure' : ''}`;
  return createServer(async (req, res) => {
    const send = (code, value) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(value)); };
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    try {
      const path = new URL(req.url, allowedOrigin).pathname;
      if (!path.startsWith('/api/')) {
        if (!dist || !['GET', 'HEAD'].includes(req.method)) throw new HttpError(404, 'Not found.');
        const file = resolve(dist, '.' + decodeURIComponent(path) + (path.endsWith('/') ? 'index.html' : ''));
        if (!file.startsWith(resolve(dist) + sep)) throw new HttpError(404, 'Not found.');
        const content = await readFile(file).catch(() => { throw new HttpError(404, 'Not found.'); });
        res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream', 'Cache-Control': path.includes('/assets/') ? 'public,max-age=31536000,immutable' : 'no-cache' });
        return res.end(req.method === 'HEAD' ? undefined : content);
      }
      res.setHeader('Cache-Control', 'no-store');
      // Do not trust forwarded addresses from arbitrary clients. Use one process behind a controlled proxy.
      const ip = req.socket.remoteAddress || 'unknown';
      if (!rateLimit(db, `all:${ip}`, 600, 60000)) throw new HttpError(429, 'Too many requests. Please wait a minute.');
      if (mutation(req.method) && req.headers.origin !== allowedOrigin) throw new HttpError(403, 'Open this form from the website and try again.');
      const user = sessionUser(db, req.headers.cookie);
      if (path === '/api/health' && req.method === 'GET') return send(200, { ok: true });
      if (path === '/api/booking-info' && req.method === 'GET') return send(200, { preview: delivery.mode === 'preview', ...connectionStatus(delivery) });
      if (path === '/api/session' && req.method === 'GET') return send(200, { user });
      if (path === '/api/session' && req.method === 'POST') {
        if (!rateLimit(db, `login:${ip}`, 10, 15 * 60000)) throw new HttpError(429, 'Too many sign-in attempts. Try again in 15 minutes.');
        const body = await jsonBody(req);
        if (typeof body.email !== 'string' || body.email.length > 254 || typeof body.password !== 'string' || body.password.length > 256) throw new HttpError(400, 'Enter your staff email and password.');
        const email = body.email.trim().toLowerCase();
        const staff = db.prepare('SELECT password_hash FROM staff WHERE email=?').get(email);
        const valid = await passwordMatches(body.password, staff?.password_hash);
        if (!valid || !staff) throw new HttpError(401, 'Email or password is incorrect.');
        res.setHeader('Set-Cookie', cookie(newSession(db, email)));
        return send(200, { user: email });
      }
      if (path === '/api/session' && req.method === 'DELETE') {
        endSession(db, req.headers.cookie);
        res.setHeader('Set-Cookie', cookie('', 0));
        return send(200, { ok: true });
      }
      if (path === '/api/requests' && req.method === 'POST') {
        if (!rateLimit(db, `book:${ip}`, 10, 3600000)) throw new HttpError(429, 'Too many requests. Please call the studio or try again later.');
        const body = await jsonBody(req);
        if (body.website) throw new HttpError(400, 'Unable to accept this request.');
        return send(201, submitRequest(db, body, req.headers['idempotency-key'], config, delivery));
      }
      if (!user) throw new HttpError(401, 'Sign in to view staff information.');
      if (path === '/api/staff' && req.method === 'GET') return send(200, { requests: listRequests(db), messages: listMessages(db), connections: connectionStatus(delivery) });
      const match = path.match(/^\/api\/requests\/([a-f0-9-]{36})$/);
      if (match && req.method === 'PATCH') return send(200, changeRequest(db, match[1], await jsonBody(req), user, config, delivery));
      throw new HttpError(404, 'Not found.');
    } catch (error) {
      if (!error.status) console.error('Appointment API error:', error.code || error.name);
      send(error.status || 500, error.status ? { error: error.message } : { error: 'The server could not complete that action. Please try again.' });
    }
  });
}
