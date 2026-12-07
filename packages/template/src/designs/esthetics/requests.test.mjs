import test from 'node:test';
import assert from 'node:assert/strict';
import { localToday, validRequestDate, validateRequest, createRequest, updateRequest, readRequests, saveRequests, messageDraft } from './requests.mjs';

const config = { timezone: 'America/Los_Angeles', shortName: 'Test Studio', address: 'Test address', phoneDisplay: '(202) 555-0123', hours: Object.fromEntries(['mon','tue','wed','thu','fri','sat'].map(d=>[d,'09:30-18:00']).concat([['sun','closed']])), services: [{ id: 'facial', name: 'Facial', priceUsd: 80, startingAt: false }] };
const now = new Date('2026-11-25T18:00:00Z');
const form = {serviceId:'facial',date:'2026-11-27',name:' Preview Test ',phone:'2025550123',email:'preview@example.com',contact:'phone',note:''};

test('dates use the studio timezone and reject closed, past, or impossible days',()=>{
  assert.equal(localToday(config.timezone,new Date('2026-11-26T02:00:00Z')),'2026-11-25');
  assert.equal(validRequestDate('2026-11-25',config,now),true);
  for(const date of ['2026-11-24','2026-11-29','2027-02-30','', 'not-a-date']) assert.equal(validRequestDate(date,config,now),false);
});
test('request validation requires a known treatment, phone, and the selected contact method',()=>{
  assert.deepEqual(validateRequest(form,config,now),{});
  assert.ok(validateRequest({...form,serviceId:'invented'},config,now).serviceId);
  assert.ok(validateRequest({...form,phone:'123'},config,now).phone);
  assert.ok(validateRequest({...form,contact:'email',email:''},config,now).email);
});
test('requests start pending and prices come from the service catalog',()=>{
  const request=createRequest({...form,priceUsd:1},config,now);
  assert.equal(request.status,'pending');
  assert.equal(request.priceUsd,80);
  assert.equal(request.name,'Preview Test');
  assert.equal(request.demo,true);
  assert.match(messageDraft(request,config),/not confirmed yet/);
});
test('confirmation requires an agreed time inside open hours',()=>{
  const request=createRequest(form,config,now);
  for(const confirmedTime of ['', '09:29', '18:00', '25:00']) assert.throws(()=>updateRequest(request,{status:'confirmed',confirmedTime},config,now));
  const confirmed=updateRequest(request,{status:'confirmed',confirmedTime:'10:30'},config,now);
  assert.equal(confirmed.history.length,2);
  assert.equal(request.history.length,1);
  assert.match(messageDraft(confirmed,config),/confirmed for November 27, 2026 at 10:30 AM/);
});
test('staff cannot save an invalid changed date, even before confirming',()=>{
  const request=createRequest(form,config,now);
  for(const date of ['', '2026-11-29','2026-11-24']) assert.throws(()=>updateRequest(request,{status:'contacted',date},config,now));
  assert.equal(updateRequest(request,{status:'contacted',date:'2026-11-30'},config,now).date,'2026-11-30');
});
test('local persistence round-trips and exposes storage failures',()=>{
  const values=new Map();
  const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
  const records=[createRequest(form,config,now)];
  saveRequests(storage,'test',records);
  assert.deepEqual(readRequests(storage,'test'),records);
  values.set('test','{}');
  assert.throws(()=>readRequests(storage,'test'));
  assert.throws(()=>saveRequests({setItem(){throw new Error('Storage full');}},'test',records),/Storage full/);
});
