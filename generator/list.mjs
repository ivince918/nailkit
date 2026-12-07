#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { sitesDir } from './scaffold.mjs'

if (!fs.existsSync(sitesDir)) { console.log('No sites yet.'); process.exit(0) }
const rows = fs.readdirSync(sitesDir)
  .filter((d) => fs.existsSync(path.join(sitesDir, d, 'business.config.json')))
  .map((d) => ({ ...JSON.parse(fs.readFileSync(path.join(sitesDir, d, 'business.config.json'), 'utf8')), slug: d }))

if (!rows.length) { console.log('No sites yet.'); process.exit(0) }
console.log(`\n${rows.length} site${rows.length === 1 ? '' : 's'}\n`)
for (const r of rows) {
  const status = r.preview || r.design === 'blank' ? 'preview' : 'review needed'
  console.log(`  ${status.padEnd(14)} ${r.slug.padEnd(38)} ${String(r.industry || 'unspecified').padEnd(22)} ${r.design || r.theme || 'custom'}`)
}
console.log()
