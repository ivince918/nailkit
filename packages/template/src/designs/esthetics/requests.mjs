export const REQUEST_STATUSES = ['pending', 'contacted', 'confirmed', 'cancelled'];

export function localToday(timezone = 'America/Los_Angeles', now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  return ['year', 'month', 'day'].map(type => parts.find(p => p.type === type).value).join('-');
}

export function dateLabel(value, options = {}, locale = 'en-US') {
  if (!value) return 'No date selected';
  return new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC', ...options }).format(new Date(`${value}T12:00:00Z`));
}

export function validRequestDate(value, config, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return false;
  if (value < localToday(config.timezone, now)) return false;
  const day = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][parsed.getUTCDay()];
  return Boolean(config.hours[day] && config.hours[day] !== 'closed');
}

export function validateRequest(form, config, now = new Date()) {
  const errors = {};
  if (!config.services.some(s => s.id === form.serviceId)) errors.serviceId = 'Choose a treatment.';
  if (!validRequestDate(form.date, config, now)) errors.date = 'Choose today or a future day from Monday to Saturday.';
  if (!form.name?.trim()) errors.name = 'Enter your name.';
  const digits = (form.phone || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) errors.phone = 'Enter a phone number with 10 to 15 digits.';
  if ((form.email || form.contact === 'email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email || '')) errors.email = 'Enter a valid email address.';
  if (!['phone', 'email'].includes(form.contact)) errors.contact = 'Choose phone or email.';
  return errors;
}

export function createRequest(form, config, now = new Date()) {
  const errors = validateRequest(form, config, now);
  if (Object.keys(errors).length) throw new Error(Object.values(errors)[0]);
  const service = config.services.find(s => s.id === form.serviceId);
  return { id: crypto.randomUUID(), createdAt: now.toISOString(), status: 'pending', name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), contact: form.contact, serviceId: service.id, serviceName: service.name, priceUsd: service.priceUsd, startingAt: service.startingAt, date: form.date, note: (form.note || '').trim(), staffNote: '', confirmedTime: '', history: [{ at: now.toISOString(), status: 'pending' }], demo: true };
}

export function updateRequest(request, change, config, now = new Date()) {
  if (!REQUEST_STATUSES.includes(change.status)) throw new Error('Choose a valid request status.');
  const next = { ...request, ...change };
  if (next.date !== request.date && !validRequestDate(next.date, config, now)) throw new Error('Choose an open date today or later.');
  if (next.status === 'confirmed') {
    if (!validRequestDate(next.date, config, now)) throw new Error('Choose an open date today or later.');
    if (!/^\d{2}:\d{2}$/.test(next.confirmedTime)) throw new Error('Enter the agreed appointment time.');
    const [hour, minute] = next.confirmedTime.split(':').map(Number);
    if (hour > 23 || minute > 59) throw new Error('Enter a valid time.');
    const day = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date(`${next.date}T12:00:00Z`).getUTCDay()];
    const [open, close] = config.hours[day].split('-');
    if (next.confirmedTime < open || next.confirmedTime >= close) throw new Error('Choose a time within opening hours.');
  }
  next.history = [...request.history, { at: now.toISOString(), status: next.status }];
  return next;
}

export function readRequests(storage, key) {
  const raw = storage.getItem(key);
  if (!raw) return [];
  const records = JSON.parse(raw);
  if (!Array.isArray(records) || records.some(r => !r.id || !REQUEST_STATUSES.includes(r.status) || !Array.isArray(r.history))) throw new Error('Saved preview data could not be read.');
  return records;
}

export function saveRequests(storage, key, records) {
  storage.setItem(key, JSON.stringify(records));
}

export function timeLabel(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`;
}

export function messageDraft(request, config) {
  const date = dateLabel(request.date);
  if (request.status === 'confirmed') return `Hi ${request.name}, your ${request.serviceName} appointment at ${config.shortName} is confirmed for ${date} at ${timeLabel(request.confirmedTime)} (Pacific time). Visit us at ${config.address}. To make a change, call ${config.phoneDisplay}.`;
  if (request.status === 'cancelled') return `Hi ${request.name}, your ${request.serviceName} appointment request for ${date} at ${config.shortName} has been cancelled. To request another day, call ${config.phoneDisplay}.`;
  if (request.status === 'contacted') return `Hi ${request.name}, we're following up on your ${request.serviceName} request for ${date}. Please call ${config.phoneDisplay} to arrange a time. Your appointment still needs confirmation.`;
  return `Hi ${request.name}, we received your ${request.serviceName} request for ${date}. Your appointment is not confirmed yet. Our staff will contact you to arrange a time. ${config.shortName}, ${config.phoneDisplay}.`;
}
