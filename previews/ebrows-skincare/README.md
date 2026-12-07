# E Brows skincare preview

Approved English/Vietnamese redesign, published at https://ebrows.buildtempest.com/ on December 5, 2026 at the user’s request. This folder is now the source of the hosted design; the older esthetics implementation remains available separately.

## Open

```sh
cd /Users/vincentle/waterstorewebsite/webdesign/previews/ebrows-skincare
npm run dev
```

Open http://127.0.0.1:5196. `npm run build` produces `dist/` with prerendered home, treatments, appointment draft, about, contact and privacy pages. `npm run preview` serves that build. Dependencies resolve from the existing Webdesign installation; no production package manifests were changed.

- Entry: `index.html` and `main.jsx`.
- Content, business facts, prices and full English/Vietnamese strings: `business.config.json`.
- Reusable design: `../../packages/template/src/designs/esthetics-skincare/`.
- New logo mark: `skincare-mark.svg`. The wordmark/mark lockup lives in the shared Brand component.
- Photos, font files and the existing water video are read from the original site's public folder and copied into the isolated build. Source/license records remain in the original config/import report. The three used photos are explicitly illustrative, not client results; creator links are available in the footer.

## Design and scope

Preserves the original sunlit portrait, Brow artistry / Skin care headline, landing-page hero, all 15 treatment names/prices, address, phone and business hours. New botanical mark, equally sized framed treatment photographs, About-page artist section with a portrait placeholder, embedded Google map, and deep olive appointment section. The treatments page restores the previous card grid, filters, pricing, help band and photo gallery in coordinated warm cream and sage. About has its own page with the artist, studio details and source-linked client excerpts. The original supplied 20-year experience statement is retained in the artist biography; its source and pre-launch verification note remain in `artist.source`.

The EN/VI slider translates every page, treatment description, FAQ, image alternative, form label, validation message and draft summary. It updates the document language and remembers the selection locally. Proper names, addresses, phone numbers and USD prices retain their original values. Review excerpts retain their original English wording and are explicitly labelled. This is a curated Vietnamese translation, not a remote machine-translation widget.

Appointments are **preview drafts only**. No data is sent, no time is reserved and no payment is collected. Form details stay in component memory. A telephone link is available to arrange a real appointment. This preview intentionally does not connect to or change the original appointment backend.

## Motion

- On arrival, the existing portrait settles from 1.035× in 1.6 seconds. Main actions remain visible.
- Existing water footage plays once for at most four seconds, with feathered edges. It pauses offscreen and in hidden tabs, and is omitted with reduced motion or Save-Data.
- Existing shared `useScrollReveal` hook triggers one finite fade/rise as sections enter view. Resting content is visible by default and prerendered for no JavaScript.
- The language thumb slides in 300ms on selection; state/text changes immediately. Treatment hover moves only the arrow; keyboard and touch retain direct links.
- Reduced motion disables all CSS animation/transitions and leaves a complete static composition.

## Design sources

- Design and Webdesign Motion & 3D skills: shared project design, interaction and accessibility conventions.
- Unslop by Damir Sokolovsky / @heydamir, CC BY 4.0: https://github.com/heydamir/unslop. Adapted spacing, content hierarchy, restrained chrome and review guidance.
- Hallmark by Together AI: https://github.com/nutlope/hallmark. Brand restyle scaffold, tokens, linter and independent finish review.
- 21st / SmoothUI Animated Toggle by educalvolpz: https://21st.dev/@educalvolpz/components/animated-toggle. Fetched and reviewed the source and demo video. Adapted its controlled switch, ARIA semantics, sliding thumb and reduced-motion behavior to existing React/CSS; no Tailwind or motion dependency added.
- Astryx skill was read and its CLI build workflow attempted. CLI 0.7.19 failed because its required Core 0.7.19 was unavailable from the package registry. No Astryx components are claimed or installed in this preview.

## Verification

`qa/check-preview.mjs` checks 6 routes in both languages at 320, 375, 1280 and 1920 pixels, filters, all 15 treatments, preselection, date validation, translated draft, language persistence, preservation of form values on language change, keyboard menu/Escape focus restoration, keyboard switch, reduced motion, no-JavaScript content and browser errors. Results: `qa/check-results.json`. Screenshots: `qa/` and `.hallmark/shots/`. Hallmark findings: `qa/hallmark-report.txt`.

The initial original-file hashes were recorded for isolation checks. Other work changed five original files while this task ran; those are listed in `qa/concurrent-changes.json` and were not reverted. This task writes the new preview and `esthetics-skincare` design folders only. The approved build replaced the hosted site on December 5, 2026; older source files were retained.

## Review sources and placeholders

The Real reviews section uses Tiffany Phan and phuong to’s Google review screenshots supplied by the user on December 5, 2026. Names and excerpt wording are transcribed as displayed; screenshot provenance is recorded in business.config.json. These are screenshot-verified excerpts, not a live Google reviews feed. Links open the business listing rather than individual review permalinks.

The artist portrait, About studio photo, and three treatment-gallery slots remain explicit placeholders for approved business photos. The visit section uses the exact location embed supplied by the user, with a language parameter and an external-map fallback link.

Latest refinement checks: `qa/refinement-results.json` covers matching framed treatment-image dimensions, 15 treatment cards, category filters, booking preselection, About navigation and placeholders, review source links, and English/Vietnamese layouts at 320, 375, 768, 1280 and 1920 pixels. Browser runtime errors: zero. Map loading is recorded separately in `qa/map-check.json`.

The homepage now ends with the studio/map section above the footer; Meet your artist appears only on About. Review cards show screenshot-confirmed five-star ratings, expandable full quotations, and Google listing links. The visible source-note line has been removed; provenance remains in config.

Navigation refinement: the mobile/tablet menu uses a native full-screen dialog with a 480 ms downward entrance, 360 ms upward dismissal, keyboard focus containment, Escape close, scroll locking and reduced-motion support. Treatment features use one outer frame with edge-to-edge images. Appointment steps and request buttons have larger type and targets. Focused verification: `qa/menu-check-results.json`.

## Published deployment

Cloudflare Worker: `ebrows-preview`; custom domain: https://ebrows.buildtempest.com/. `wrangler.jsonc` targets the existing worker and serves only `dist/`. Build with `npm run build`, then publish with `npx wrangler@4.171.0 deploy --config wrangler.jsonc`. The worker retains the previous noindex headers and disabled booking/staff API.

Release and rollback version IDs: `deployment/release.json`. To restore the preceding hosted version, run `npx wrangler@4.171.0 rollback 44520695-cc2d-481a-8ab3-a4608837a265 --config wrangler.jsonc`. Live checks are recorded in `qa/live-deployment-checks.json`.

Readability pass (December 5, 2026): supporting copy uses medium weight; treatment captions are 20px desktop / 18px mobile; footer links are 18px; price badges are 17px semibold; mobile logo subtitle is 11px. Section headings use weight 500. Hero headline and primary button sizes are preserved. All six routes checked in both languages at 320, 375, 1123, 1440 and 1920 pixels (`qa/readability-after-checks.json`).
