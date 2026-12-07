#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { sitesDir } from './scaffold.mjs'

const slug = process.argv[2]
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run check -- <slug>'); process.exit(1)
}
const dir = path.join(sitesDir, slug)
try {
  const config = JSON.parse(fs.readFileSync(path.join(dir, 'business.config.json'), 'utf8'))
  const blockers = []
  if (!config.name) blockers.push('Business name missing.')
  if (config.design === 'blank') blockers.push('Blank starter: complete the business brief and design.')
  if (config.preview) blockers.push('Configuration is still marked as a preview.')
  for (const file of ['public/_headers', 'index.html']) {
    const target = path.join(dir, file)
    if (fs.existsSync(target) && /noindex/i.test(fs.readFileSync(target, 'utf8'))) blockers.push(`${file} still contains noindex.`)
  }
  if (!config.seo?.title || !config.seo?.description) blockers.push('SEO title or description missing.')
  console.log(`${config.name}\n${blockers.map(item => `FAIL: ${item}`).join('\n')}`)
  console.log('This checks configuration only. Review content, image rights, responsive UI, accessibility, primary actions, and integrations before launch.')
  process.exitCode = blockers.length ? 1 : 0
} catch (error) { console.error(error.message); process.exitCode = 1 }
