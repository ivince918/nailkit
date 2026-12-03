import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, chmodSync } from 'node:fs';
import { dirname } from 'node:path';

export function openStore(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  if (path !== ':memory:') chmodSync(path, 0o600);
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY, submit_key TEXT UNIQUE NOT NULL, fingerprint TEXT NOT NULL,
      version INTEGER NOT NULL, data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS staff (
      email TEXT PRIMARY KEY, password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, email TEXT NOT NULL REFERENCES staff(email), expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY, request_id TEXT NOT NULL REFERENCES requests(id),
      event_key TEXT NOT NULL, kind TEXT NOT NULL, channel TEXT NOT NULL,
      recipient TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL,
      state TEXT NOT NULL, delivery_mode TEXT NOT NULL, due INTEGER NOT NULL, expires INTEGER NOT NULL,
      created INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
      first_attempt INTEGER, provider_id TEXT, error TEXT NOT NULL DEFAULT '',
      checked INTEGER NOT NULL DEFAULT 0,
      UNIQUE(event_key, channel)
    );
    CREATE INDEX IF NOT EXISTS messages_due ON messages(state, due);
    CREATE TABLE IF NOT EXISTS suppressions (channel TEXT NOT NULL, recipient TEXT NOT NULL, PRIMARY KEY(channel,recipient));
  `);
  return db;
}

// Keep each request change and its message events in one durable transaction.
export function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try { const result = fn(); db.exec('COMMIT'); return result; }
  catch (error) { db.exec('ROLLBACK'); throw error; }
}

export function rateLimit(db, key, maximum, windowMs, now = Date.now()) {
  db.prepare('DELETE FROM limits WHERE reset < ?').run(now);
  const row = db.prepare('SELECT * FROM limits WHERE key=?').get(key);
  if (row && row.count >= maximum) return false;
  db.prepare('INSERT INTO limits VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1').run(key, now + windowMs);
  return true;
}
