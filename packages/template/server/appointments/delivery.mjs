export function deliveryConfig(env = process.env) {
  const mode = env.DELIVERY_MODE || 'preview';
  if (!['preview', 'live'].includes(mode)) throw new Error('DELIVERY_MODE must be preview or live.');
  return { mode, resendKey: env.RESEND_API_KEY, emailFrom: env.EMAIL_FROM, replyTo: env.EMAIL_REPLY_TO,
    twilioSid: env.TWILIO_ACCOUNT_SID, twilioToken: env.TWILIO_AUTH_TOKEN, messagingSid: env.TWILIO_MESSAGING_SERVICE_SID };
}
export function connectionStatus(config) {
  return { mode: config.mode, email: Boolean(config.resendKey && config.emailFrom), sms: Boolean(config.twilioSid && config.twilioToken && config.messagingSid) };
}
function twilio(config, id = '') {
  return { url: `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(config.twilioSid)}/Messages${id ? '/' + encodeURIComponent(id) : ''}.json`,
    authorization: `Basic ${Buffer.from(`${config.twilioSid}:${config.twilioToken}`).toString('base64')}` };
}
async function providerSend(message, config, fetcher) {
  if (message.channel === 'email') {
    return fetcher('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { Authorization: `Bearer ${config.resendKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': message.id },
      body: JSON.stringify({ from: config.emailFrom, to: [message.recipient], subject: message.subject, text: message.body, ...(config.replyTo ? { reply_to: config.replyTo } : {}) }) });
  }
  const { url, authorization } = twilio(config);
  return fetcher(url, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { Authorization: authorization, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ To: message.recipient, MessagingServiceSid: config.messagingSid, Body: message.body }) });
}

export function recoverInterrupted(db, now = Date.now()) {
  // Email retries reuse the same provider idempotency key within its 24h window.
  db.prepare("UPDATE messages SET state='retry',due=? WHERE state='sending' AND channel='email' AND first_attempt>?").run(now, now - 23 * 3600000);
  db.prepare("UPDATE messages SET state='unknown',error='Delivery was interrupted. Check the provider log before contacting the customer.' WHERE state='sending'").run();
}
function suppress(db, message) {
  db.prepare('INSERT OR IGNORE INTO suppressions VALUES (?,?)').run(message.channel, message.recipient);
  db.prepare("UPDATE messages SET state='suppressed' WHERE channel=? AND recipient=? AND state IN ('queued','retry')").run(message.channel, message.recipient);
}

// One job per tick bounds provider traffic and keeps the event loop available.
export async function deliverNext(db, config, { now = Date.now(), fetcher = fetch } = {}) {
  db.prepare("UPDATE messages SET state='expired',error='The update is too old to send.' WHERE state IN ('queued','retry') AND expires<=?").run(now);
  const message = db.prepare("SELECT * FROM messages WHERE state IN ('queued','retry') AND due<=? ORDER BY due,rowid LIMIT 1").get(now);
  if (!message) return false;
  if (message.delivery_mode === 'preview' || config.mode === 'preview') {
    db.prepare("UPDATE messages SET state='preview',error='' WHERE id=?").run(message.id);
    return true;
  }
  if (!connectionStatus(config)[message.channel]) {
    db.prepare("UPDATE messages SET state='blocked',error='Sending account is not configured. Contact this customer manually.' WHERE id=?").run(message.id);
    return true;
  }
  if (db.prepare('SELECT 1 FROM suppressions WHERE channel=? AND recipient=?').get(message.channel, message.recipient)) {
    db.prepare("UPDATE messages SET state='suppressed' WHERE id=?").run(message.id);
    return true;
  }
  const claimed = db.prepare("UPDATE messages SET state='sending',attempts=attempts+1,first_attempt=COALESCE(first_attempt,?) WHERE id=? AND state IN ('queued','retry')").run(now, message.id);
  if (!claimed.changes) return false;
  const retry = reason => {
    // No retries beyond the provider's idempotency window, or endless retry loops.
    const safe = message.attempts < 5 && now - (message.first_attempt || now) < 22 * 3600000;
    db.prepare('UPDATE messages SET state=?,due=?,error=? WHERE id=?').run(safe ? 'retry' : 'unknown', now + 60000 * 2 ** message.attempts, reason, message.id);
  };
  try {
    const response = await providerSend(message, config, fetcher);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 429 || (response.status >= 500 && message.channel === 'email')) retry('Provider temporarily unavailable. An automatic retry is scheduled.');
      else if (response.status >= 500) db.prepare("UPDATE messages SET state='unknown',error='Provider response was uncertain. Check its log before sending again.' WHERE id=?").run(message.id);
      else {
        db.prepare("UPDATE messages SET state='failed',error=? WHERE id=?").run(`Provider rejected the update (HTTP ${response.status}${Number.isInteger(data.code) ? ', code ' + data.code : ''}). Contact the customer manually.`, message.id);
        if (data.code === 21610) suppress(db, message);
      }
      return true;
    }
    const providerId = message.channel === 'email' ? data.id : data.sid;
    if (!providerId) throw new Error('Missing provider receipt');
    db.prepare("UPDATE messages SET state='accepted',provider_id=?,checked=?,error='' WHERE id=?").run(providerId, now, message.id);
  } catch {
    if (message.channel === 'email') retry('Email delivery is uncertain. Retrying with the same delivery key.');
    else db.prepare("UPDATE messages SET state='unknown',error='Text delivery is uncertain. Check the Twilio log before sending again.' WHERE id=?").run(message.id);
  }
  return true;
}

export async function checkNextDelivery(db, config, { now = Date.now(), fetcher = fetch } = {}) {
  if (config.mode !== 'live') return;
  const message = db.prepare("SELECT * FROM messages WHERE state='accepted' AND checked<? ORDER BY checked LIMIT 1").get(now - 60000);
  if (!message) return;
  db.prepare('UPDATE messages SET checked=? WHERE id=?').run(now, message.id);
  if (now - message.created > 3 * 86400000) {
    db.prepare("UPDATE messages SET state='unverified',error='Provider accepted the update but delivery could not be confirmed.' WHERE id=?").run(message.id);
    return;
  }
  try {
    const isEmail = message.channel === 'email';
    const endpoint = isEmail ? { url: `https://api.resend.com/emails/${encodeURIComponent(message.provider_id)}`, authorization: `Bearer ${config.resendKey}` } : twilio(config, message.provider_id);
    const response = await fetcher(endpoint.url, { headers: { Authorization: endpoint.authorization }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) {
      db.prepare("UPDATE messages SET error='Delivery status is unavailable. Check provider access and logs.' WHERE id=?").run(message.id);
      return;
    }
    const data = await response.json();
    const event = isEmail ? data.last_event : data.status;
    if (['delivered', 'opened', 'clicked', 'read'].includes(event)) db.prepare("UPDATE messages SET state='delivered',error='' WHERE id=?").run(message.id);
    if (['bounced', 'complained', 'failed', 'undelivered', 'canceled', 'suppressed'].includes(event)) {
      db.prepare("UPDATE messages SET state='failed',error=? WHERE id=?").run(`Provider reported ${event}. Contact the customer manually.`, message.id);
      if (['bounced', 'complained', 'suppressed'].includes(event) || data.error_code === 21610) suppress(db, message);
    }
  } catch {
    db.prepare("UPDATE messages SET error='Delivery status could not be checked. Checking again shortly.' WHERE id=?").run(message.id);
  }
}

export function startWorker(db, config) {
  recoverInterrupted(db);
  let running = false;
  const timer = setInterval(async () => {
    if (running) return;
    running = true;
    try { await deliverNext(db, config); await checkNextDelivery(db, config); }
    catch { console.error('Message worker failed; inspect database health.'); }
    finally { running = false; }
  }, 2000);
  timer.unref();
  return () => clearInterval(timer);
}
