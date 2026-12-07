# Signature & Bellagio — isolated polish-bottle preview

This harness imports the shared experimental component and original GLB from `packages/template/`, and reads existing `studio.moods` colors, surfaces and real photo references from the salon config. It does not modify or import into any existing site route. No deployment, booking changes or messages were performed.

From the `webdesign/` directory:

```sh
npm install --prefix previews/polish-bottle
node node_modules/vite/bin/vite.js build previews/polish-bottle --config previews/polish-bottle/vite.config.js
python3 -m http.server 4183 --bind 127.0.0.1 --directory previews/polish-bottle/dist
```

Preview: http://127.0.0.1:4183/

Three.js 0.180.0 is pinned only in this preview package (MIT). React and Vite are reused from the repository. The shared component accepts color, label, model URL, poster URL and activation controls; adding it to a live design is a separate reviewed integration. Optional runtime is dynamically imported. Source blend/PNG masters are excluded from the build. Generated `dist` and node_modules are gitignored.

## Checks performed, 2026-10-28 PDT

- Production build succeeded. Vite reports the expected 576.8kB optional Three.js chunk; it is deferred, not part of the initial JS entry.
- Desktop 1280px: visually checked exported model, swatch recoloring, rapid selection interruption, arrow-key swatch selection, rotation buttons and reset. No console errors on the main preview.
- 375px-wide, 700px-tall browser frame: no horizontal overflow (scrollWidth 375); real photo, selected color and 3D model render; vertical scrolling and rotation work. Swatch widths at least 47px, buttons/links at least 44px high, rotation controls 48px high.
- Forced missing-model URL (`?failModel`) retains matched posters as selection changes, with an explicit still-mode status. Tested pink and citrus.
- Alternate config (`?palette=alternate`) remaps the five color/poster pairs and uses the exact same GLB/component; verified second shade renders citrus. Real nail photos are omitted in this synthetic fixture.
- Text contrast: cream/cherry 6.44:1; muted text 6.79:1; small counter labels were darkened to #473336 for all shade surfaces, including violet. Selected/focus outline is cherry against cream. Decorative swatches are backed by labeled controls and selected outlines.
- Browser resource entries confirm initial poster/photo and no runtime/GLB until activation. Observed optional runtime 576,810 bytes + model 130,932 bytes = 691.2 KiB before HTTP compression, under 1.5 MiB. Largest delivery poster is 5,172 bytes, under 350 KiB; model under 500 KiB. Initial known asset bodies are about 303 KiB including two font files (not all gallery assets are fetched).

Limits: resource observations include cache hits; a cache-disabled cold-network transfer measurement is still required before production acceptance. This preview is not a claimed complete performance audit. Actual OS reduced-motion, Save-Data, WebGL-disabled hardware, touch-device frame rate, Safari, and hidden-tab/offscreen timing instrumentation have not been independently tested. Reduced-motion/data and render-stop paths were inspected in code. No inline/offline output or other preset integration changed.

`__mobile-qa.html` in the local build is a temporary 375px inspection fixture and disappears on rebuild. `mobile-preview.png` and `preview.png` record the visual check.
