import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './preview-worker.mjs';

test('HTTP keeps the path and query when redirecting to HTTPS', async () => {
  const response = await worker.fetch(new Request('http://ebrows.buildtempest.com/services/?category=brows'), {});
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('Location'), 'https://ebrows.buildtempest.com/services/?category=brows');
});
test('hosted preview rejects appointment submissions and staff API calls before asset handling', async () => {
  let assetCalls = 0;
  const env = { ASSETS: { fetch() { assetCalls++; throw new Error('Unexpected asset request'); } } };
  for (const path of ['/api', '/api/requests', '/api/staff/login']) {
    const response = await worker.fetch(new Request(`https://ebrows.buildtempest.com${path}`, { method: 'POST', body: '{}' }), env);
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    assert.match((await response.json()).error, /preview only/);
  }
  assert.equal(assetCalls, 0);
});
test('static pages preserve their content and status with preview headers', async () => {
  const response = await worker.fetch(new Request('https://ebrows.buildtempest.com/about/'), { ASSETS: { fetch: async () => new Response('<h1>About</h1>', { status: 200, headers: { 'Content-Type': 'text/html' } }) } });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), '<h1>About</h1>');
  assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal(response.headers.get('Content-Type'), 'text/html');
});
