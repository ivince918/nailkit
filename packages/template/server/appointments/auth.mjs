import { scrypt, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const derive = promisify(scrypt);
export const hashToken = value => createHash('sha256').update(value).digest('hex');

export async function passwordHash(password) {
  if (typeof password !== 'string' || password.length < 14 || password.length > 256) throw new Error('Use a password with 14–256 characters.');
  const salt = randomBytes(16).toString('hex');
  const hash = await derive(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}

export async function passwordMatches(password, encoded) {
  const [salt, hex] = (encoded || '00000000000000000000000000000000:' + '0'.repeat(128)).split(':');
  const computed = await derive(password, salt, 64);
  return timingSafeEqual(computed, Buffer.from(hex, 'hex'));
}

export function sessionUser(db, cookie = '', now = Date.now()) {
  const token = cookie.split(';').map(part => part.trim()).find(part => part.startsWith('eb_session='))?.slice(11);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return db.prepare('SELECT email FROM sessions WHERE token_hash=? AND expires>?').get(hashToken(token), now)?.email || null;
}

export function newSession(db, email, now = Date.now()) {
  db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);
  const token = randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hashToken(token), email, now + 8 * 60 * 60 * 1000);
  return token;
}

export function endSession(db, cookie = '') {
  const token = cookie.split(';').map(p => p.trim()).find(p => p.startsWith('eb_session='))?.slice(11);
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hashToken(token));
}
