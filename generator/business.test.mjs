import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createBusiness } from './new.mjs'
import { ROOT } from './scaffold.mjs'
import { buildJsonLd } from '../packages/template/src/seo.js'

test('business starter needs no physical address, invents no offerings, and preserves existing work', async () => {
  const created = []
  try {
    const input = { name: `Webdesign Test ${Date.now()}`, industry: 'consulting' }
    const first = await createBusiness(input); created.push(first.dir)
    const marker = path.join(first.dir, 'keep.txt'); await fs.writeFile(marker, 'client work')
    const second = await createBusiness(input); created.push(second.dir)
    assert.notEqual(first.slug, second.slug)
    assert.equal(await fs.readFile(marker, 'utf8'), 'client work')
    const config = JSON.parse(await fs.readFile(path.join(first.dir, 'business.config.json'), 'utf8'))
    assert.deepEqual(config.services, []); assert.deepEqual(config.photos, [])
    assert.deepEqual(config.hours, []); assert.equal(config.primaryAction, null)
    assert.equal(config.industry, 'consulting'); assert.equal(config.preview, true)
    await assert.rejects(fs.access(path.join(first.dir, 'api/book.js')))
    execFileSync('npm', ['run', 'build', '--', first.slug], { cwd: ROOT, stdio: 'pipe' })
    const html = await fs.readFile(path.join(first.dir, 'dist/index.html'), 'utf8')
    assert.match(html, /noindex/); assert.doesNotMatch(html, /NailSalon/)
    const ld = buildJsonLd(config)
    assert.equal(ld['@type'], 'Organization'); assert.equal(ld.address, undefined)
    assert.equal(ld.priceRange, undefined)
  } finally { for (const dir of created) await fs.rm(dir, { recursive: true, force: true }) }
})

test('business type is preserved for multi-location metadata', () => {
  const ld = buildJsonLd({ schemaType: 'Restaurant', locations: [{ id: 'one', name: 'One' }, { id: 'two', name: 'Two' }] })
  assert.ok(ld['@graph'].every(node => node['@type'] === 'Restaurant'))
})
