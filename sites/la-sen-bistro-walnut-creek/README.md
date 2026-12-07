# La Sen Bistro — restaurant preview

Creative direction: a French bistro evening, with wine-red ink, warm ivory, a lotus-leaf mark drawn for the preview, and the restaurant’s own food photography. Libre Caslon Display echoes printed bistro menus; DM Sans keeps navigation and practical details readable. All fonts are local, with licenses included.

From `webdesign/`:

```sh
npm run dev -- la-sen-bistro-walnut-creek
npm run build -- la-sen-bistro-walnut-creek
```

Local preview: http://127.0.0.1:5183/

Pages: `/`, `/menu/`, `/reserve/`. The menu supports lunch/dinner tabs and arrow-key navigation. Home includes a keyboard-accessible photo dialog, story, directions, and hours. Reservations continue to the verified existing OpenTable restaurant profile; no reservation is created by this preview. The wine list links to the restaurant’s original site.

Shared implementation is in `packages/template/src/designs/bistro/`. Business content lives in this site’s `business.config.json` to follow the workspace convention. Existing salon templates are unaffected.

## Sources and launch notes

`import-report.json` records fact and photo sources. Original photos and menu images are retained in `source-images/`; optimized WebP variants are in `public/photos/`. Smaller originals are not upscaled. Photos come from the official restaurant’s menu gallery; the site footer credits that source. The unused mussels original has a device overlay and is excluded from the site.

This is an independent noindex design preview. Public availability does not establish reproduction rights; confirm permission with the restaurant before public launch. Confirm menu prices, hours, and contacts before launch. The official homepage specifies a separate reservation phone and email; the general number is also corroborated by OpenTable. OpenTable’s hours differ from the restaurant’s homepage, which is the chosen source here.

The production build outputs all three HTML routes to `dist/`. Serve that folder with a static host; do not open its HTML directly from disk. No external fonts, image hotlinks, API keys, or booking backend are required.
