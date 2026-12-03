import React, { useEffect, useRef, useState } from 'react';
import { ClipboardList, Users, MessageSquare, Settings, Search, X, CalendarDays } from 'lucide-react';
import { api } from './api.js';
import { dateLabel, localToday } from './requests.mjs';
import './staff.css';

const statuses = { pending: 'Needs review', contacted: 'Contacted', confirmed: 'Confirmed', cancelled: 'Cancelled' };
const messageStates = { preview: 'Test only · not sent', queued: 'Scheduled', sending: 'Sending', retry: 'Retry scheduled', accepted: 'Provider accepted', delivered: 'Delivered', failed: 'Failed', blocked: 'Not connected', unknown: 'Needs checking', unverified: 'Delivery unverified', expired: 'Expired', superseded: 'Replaced by a newer update', suppressed: 'Updates stopped' };
const price = r => `${r.startingAt ? 'From ' : ''}$${r.priceUsd}`;
const tabs = [['Appointments', ClipboardList], ['Customers', Users], ['Messages', MessageSquare], ['Settings', Settings]];

function SignIn({ config, onSignedIn }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { const result = await api('/session', { method: 'POST', body: form }); onSignedIn(result.user); }
    catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }
  return <main id="main" className="eb-login"><a href="/" className="eb-text-link">← Back to website</a><form onSubmit={submit}><p className="eb-eyebrow">{config.shortName}</p><h1>Staff sign-in</h1><p>Review appointment requests and customer updates.</p><div className="eb-field"><label htmlFor="staff-email">Email</label><input id="staff-email" type="email" required autoComplete="username" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></div><div className="eb-field"><label htmlFor="staff-password">Password</label><input id="staff-password" type="password" required autoComplete="current-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}/></div>{error && <p role="alert" className="eb-error-summary">{error}</p>}<button disabled={busy} className="eb-button eb-full">{busy ? 'Signing in…' : 'Sign in'}</button><p className="eb-small">Need access? Ask the person managing this website for a staff account.</p></form></main>;
}

export default function StaffDashboard({ config: c }) {
  const [user, setUser] = useState(undefined);
  const [view, setView] = useState('Appointments');
  const [data, setData] = useState({ requests: [], messages: [], connections: null });
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [change, setChange] = useState({});
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; api('/session').then(r => setUser(r.user)).catch(e => { setError(e.message); setUser(null); }); return () => { mounted.current = false; }; }, []);
  async function refresh() {
    try {
      const result = await api('/staff');
      if (mounted.current) { setData(result); setLoaded(true); setError(''); }
    } catch (error) {
      if (error.status === 401) { setUser(null); setData({ requests: [], messages: [], connections: null }); setLoaded(false); setSelected(null); }
      setError(error.message);
    }
  }
  useEffect(() => {
    if (!user) return;
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => clearInterval(timer);
  }, [user]);
  const records = data.requests;
  const active = records.find(r => r.id === selected);
  function pick(record) {
    setSelected(record.id); setFeedback('');
    setChange({ version: record.version, status: record.status, date: record.date, confirmedTime: record.confirmedTime, staffNote: record.staffNote, smsConsent: record.smsConsent, emailConsent: record.emailConsent });
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setFeedback(''); setError('');
    try {
      const updated = await api(`/requests/${active.id}`, { method: 'PATCH', body: change });
      pick(updated);
      setFeedback('Changes saved. Check Messages for update status.');
      await refresh();
    } catch (error) { setError(error.message); if (error.status === 409) await refresh(); }
    finally { setBusy(false); }
  }
  async function signOut() {
    try { await api('/session', { method: 'DELETE' }); setUser(null); setData({ requests: [], messages: [], connections: null }); setSelected(null); setLoaded(false); }
    catch (error) { setError(error.message); }
  }
  const filtered = records.filter(r => (filter === 'all' || r.status === filter) && `${r.name} ${r.serviceName} ${r.phone} ${r.email}`.toLowerCase().includes(query.toLowerCase()));
  const clients = Object.values(records.reduce((all, r) => { if (!all[r.phone]) all[r.phone] = { ...r, requests: [] }; all[r.phone].requests.push(r); return all; }, {}));
  const timestamp = value => new Date(value).toLocaleString('en-US', { timeZone: c.timezone, dateStyle: 'medium', timeStyle: 'short' });
  const connected = channel => data.connections?.mode === 'preview' ? 'Test mode · no delivery' : data.connections?.[channel] ? 'Configured' : 'Not connected';
  if (user === undefined) return <main className="eb-login" id="main"><p role="status">Checking staff access…</p></main>;
  if (!user) return <SignIn config={c} onSignedIn={setUser}/>;
  return <div className="eb-staff"><aside className="eb-staff-sidebar"><a className="eb-dashboard-brand" href="/">{c.shortName}<small>{c.byline}</small></a><span className="eb-staff-tag">Staff dashboard</span><nav aria-label="Staff dashboard">{tabs.map(([label, Icon]) => <button key={label} onClick={() => { setView(label); setFeedback(''); }} aria-current={view === label ? 'page' : undefined}><Icon size={19} aria-hidden="true"/>{label}</button>)}</nav><a href="/" className="eb-text-link">View website</a><div className="eb-staff-sidebar-note"><p>{user}</p></div></aside><main className="eb-staff-main" id="main"><div className="eb-staff-top"><span>{c.shortName} / Staff</span><div className="eb-staff-actions"><button className="eb-link-button" onClick={refresh}>Refresh</button><button className="eb-link-button" onClick={signOut}>Sign out</button></div></div><header className="eb-staff-heading"><div><p className="eb-eyebrow">Your workspace</p><h1>{view}</h1></div><span>{dateLabel(localToday(c.timezone), { weekday: 'long' })}</span></header>{data.connections?.mode === 'preview' && <div className="eb-preview-notice"><p><strong>Test mode.</strong> Requests are saved in the shared test database. Email and text messages are previewed here; nothing is sent. Use fictional customer details.</p></div>}{error && <p role="alert" className="eb-error-summary">{error}</p>}{!loaded && <p role="status">Loading your workspace…</p>}
    {loaded && view === 'Appointments' && <><div className="eb-stats"><div><span>Needs review</span><strong>{records.filter(r => r.status === 'pending').length}</strong></div><div><span>Confirmed</span><strong>{records.filter(r => r.status === 'confirmed').length}</strong></div><div><span>Total requests</span><strong>{records.length}</strong></div></div><div className="eb-dashboard-tools"><label className="eb-search"><Search size={18} aria-hidden="true"/><input aria-label="Search requests" placeholder="Search name or treatment" value={query} onChange={e => setQuery(e.target.value)}/></label><select aria-label="Filter by request status" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All requests</option>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div className={`eb-request-workspace ${active ? 'has-detail' : ''}`}><section className="eb-request-list" aria-label="Appointment requests">{filtered.length ? filtered.map(r => <button key={r.id} className={`eb-request-card ${selected === r.id ? 'is-active' : ''}`} onClick={() => pick(r)}><div><strong>{r.name}</strong><span className={`eb-status ${r.status}`}>{statuses[r.status]}</span></div><p>{r.serviceName}</p><small>{dateLabel(r.date)} · {price(r)}</small>{r.demo && <small>Test request</small>}</button>) : <div className="eb-empty"><CalendarDays size={30}/><h2>{records.length ? 'No matching requests.' : 'Your requests will appear here.'}</h2><a className="eb-text-link" href="/book/">Open booking form</a></div>}</section>{active && <form className="eb-request-detail" onSubmit={save}><div className="eb-detail-heading"><h2>{active.name}</h2><button type="button" aria-label="Close request details" onClick={() => setSelected(null)}><X size={20}/></button></div><p>{active.serviceName} · {price(active)}</p><dl><div><dt>Phone</dt><dd><a href={`tel:${active.phone}`}>{active.phone}</a></dd></div><div><dt>Email</dt><dd>{active.email || 'Not provided'}</dd></div><div><dt>Preferred contact</dt><dd>{active.contact}</dd></div><div><dt>Customer note</dt><dd>{active.note || 'None'}</dd></div></dl>{active.version !== change.version && <p className="eb-error-summary">This request has changed. <button type="button" className="eb-link-button" onClick={() => pick(active)}>Load latest details</button></p>}<div className="eb-field"><label htmlFor="staff-status">Request status</label><select id="staff-status" value={change.status} onChange={e => setChange({ ...change, status: e.target.value })}>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div className="eb-field"><label htmlFor="staff-date">Appointment date</label><input id="staff-date" type="date" required min={change.date===active.date?undefined:localToday(c.timezone)} value={change.date} onInput={e => setChange(previous => ({ ...previous, date: e.target.value }))}/></div>{change.status === 'confirmed' && <div className="eb-field"><label htmlFor="staff-time">Agreed time (Pacific)</label><input id="staff-time" type="time" required value={change.confirmedTime} onInput={e => setChange(previous => ({ ...previous, confirmedTime: e.target.value }))}/><p className="eb-small">Agree on a time with the customer first. Staff capacity and treatment lengths are not configured.</p></div>}<div className="eb-field"><label htmlFor="staff-note">Staff note</label><textarea id="staff-note" maxLength={1000} rows={3} value={change.staffNote} onChange={e => setChange({ ...change, staffNote: e.target.value })}/><p className="eb-small">Visible to staff only. Leave out private health information.</p></div><fieldset className="eb-update-preferences"><legend>Appointment updates</legend>{[['smsConsent', 'Text messages'], ['emailConsent', 'Email updates']].map(([key, label]) => <label key={key}><input type="checkbox" checked={Boolean(change[key])} disabled={!active[key]} onChange={e => setChange({ ...change, [key]: e.target.checked })}/>{label}{!active[key] && ' · not opted in'}</label>)}<p className="eb-small">Turn off updates on this request if the customer asks.</p></fieldset><button className="eb-button" disabled={busy || active.version !== change.version}>{busy ? 'Saving…' : 'Save changes'}</button><p role="status" className="eb-feedback">{feedback}</p><details><summary>Request history</summary><ul>{[...active.history].reverse().map((h, i) => <li key={i}>{statuses[h.status]} · {timestamp(h.at)}{h.actor && ` · ${h.actor}`}{h.time && ` · ${h.date}, ${h.time}`}</li>)}</ul></details></form>}</div></>}
    {loaded && view === 'Customers' && <section className="eb-customers">{clients.length ? clients.map(client => <article key={client.phone}><div className="eb-customer-heading"><span className="eb-avatar">{client.name.slice(0, 1).toUpperCase()}</span><div><h2>{client.name}</h2><p>{client.phone} {client.email && `· ${client.email}`}</p></div></div><h3>Request history</h3>{client.requests.map(r => <button key={r.id} className="eb-client-history" onClick={() => { setView('Appointments'); pick(r); }}><span>{r.serviceName}<small>{dateLabel(r.date)}</small></span><span className={`eb-status ${r.status}`}>{statuses[r.status]}</span></button>)}</article>) : <div className="eb-empty"><h2>No customers yet.</h2><p>Customer records appear when a request is submitted.</p></div>}</section>}
    {loaded && view === 'Messages' && <><div className="eb-messages-intro"><h2>Appointment updates</h2><p>Requests, confirmations, changes, cancellations and reminders. A reminder is scheduled 24 hours before appointments confirmed more than a day ahead. All times are Pacific.</p><div className="eb-connection"><span>Text messages</span><strong>{connected('sms')}</strong></div><div className="eb-connection"><span>Email updates</span><strong>{connected('email')}</strong></div></div><section className="eb-message-list">{data.messages.length ? data.messages.map(m => <article key={m.id}><div><h3>{records.find(r => r.id === m.request_id)?.name || 'Appointment update'}</h3><span className={`eb-status ${m.state}`}>{m.state==='queued'&&m.delivery_mode==='preview'?'Scheduled test':messageStates[m.state] || m.state}</span></div><small>{m.channel === 'sms' ? 'Text' : 'Email'} · {m.recipient} · {m.kind}{m.delivery_mode === 'preview' && ' · test only'}</small><p>{m.body}</p><small>{m.state === 'queued' || m.state === 'retry' ? 'Scheduled for' : 'Created'} {timestamp(m.state === 'queued' || m.state === 'retry' ? m.due : m.created)}</small>{m.error && <p className="eb-message-error">{m.error}</p>}</article>) : <div className="eb-empty"><MessageSquare size={30}/><h2>No updates yet.</h2><p>Choose email or text updates on a test request to preview them here.</p></div>}</section></>}
    {loaded && view === 'Settings' && <section className="eb-settings"><article><h2>Appointment rules</h2><dl><div><dt>Approval</dt><dd>Staff approval required</dd></div><div><dt>Opening hours</dt><dd>{c.hoursDisplay}</dd></div><div><dt>Staff & durations</dt><dd>Not configured</dd></div><div><dt>Payments</dt><dd>Not collected online</dd></div><div><dt>Reminder</dt><dd>24 hours before the agreed appointment</dd></div><div><dt>Message scope</dt><dd>Appointment updates only</dd></div></dl></article><article><h2>Connections</h2><dl><div><dt>Storage</dt><dd>Shared server database</dd></div><div><dt>Staff access</dt><dd>Password-protected · 8-hour sessions</dd></div><div><dt>Email</dt><dd>{connected('email')}</dd></div><div><dt>Text messages</dt><dd>{connected('sms')}</dd></div></dl><p>{data.connections?.mode === 'preview' ? 'Test requests never send messages, including after live delivery is enabled. Sending accounts will be connected after the salon approves the website.' : 'Check Messages for individual delivery results. Configured accounts may still need sender verification.'}</p></article></section>}
  </main></div>;
}
