#!/usr/bin/env node
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { scaffoldSite, sitesDir } from './scaffold.mjs'
import { THEMES } from '../packages/template/src/themes.js'

export async function createBusiness({ name, industry = '', city = '', theme = 'paper-ink' }) {
  if (typeof name !== 'string' || !name.trim()) throw new Error('Provide --name="Business name".')
  if (!THEMES[theme]) throw new Error(`Unknown theme: ${theme}`)
  const base = [name.trim(), city].filter(Boolean).join('-').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') || 'business'
  await fs.mkdir(sitesDir, { recursive: true })
  let slug = base, dir
  for (let n = 2; ; n++) {
    dir = path.join(sitesDir, slug)
    try { await fs.mkdir(dir); break } catch (error) {
      if (error.code !== 'EEXIST') throw error
      slug = `${base}-${n}`
    }
  }
  const config = {
    slug, name: name.trim(), industry, design: 'blank', theme,
    preview: true, schemaType: 'Organization', description: '',
    primaryAction: null, pages: {}, phone: '', phoneDisplay: '', email: '',
    address: { line1: '', city, state: '', zip: '', country: '', full: '' },
    hours: [], services: [], photos: [], photoSource: 'blank', reviews: [],
    social: {}, seo: { title: name.trim(), description: '' },
  }
  try {
    await scaffoldSite(config)
    await fs.mkdir(path.join(dir, 'public'), { recursive: true })
    await fs.writeFile(path.join(dir, 'public/_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n')
    await fs.writeFile(path.join(dir, 'BRIEF.md'), `# Business brief\n\n` +
      `- Business: ${config.name}\n- Industry: ${industry || 'To establish'}\n` +
      '- Audience:\n- Primary visitor action:\n- Required pages:\n- Verified offerings:\n' +
      '- Brand direction and references:\n- Owner-supplied photos and source records:\n' +
      '- Integrations and delivery requirements:\n- Launch destination:\n\n' +
      'This is a blank starter. Choose a design in the shared template and fill only verified facts.\n')
    return { slug, dir, config }
  } catch (error) {
    await fs.rm(dir, { recursive: true, force: true })
    throw error
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { values } = parseArgs({ options: {
      name: { type: 'string' }, industry: { type: 'string' }, city: { type: 'string' },
      theme: { type: 'string' }, help: { type: 'boolean' }, blank: { type: 'boolean' },
    } })
    if (values.help || !values.name) console.log('Webdesign — start a website for any business.\n\nnpm run new -- --name="Business" [--industry="Industry"] [--city="City"] [--theme=paper-ink]\n\nCreates a blank design starter and business brief. No services or business facts are inferred.\nThe old Maps/salon workflow is available explicitly through npm run new:salon.')
    else {
      const result = await createBusiness(values)
      console.log(`Created sites/${result.slug}\nComplete BRIEF.md, then design the site.\nPreview: npm run dev -- ${result.slug}`)
    }
  } catch (error) { console.error(error.message); process.exitCode = 1 }
}
