# Lacquer study — parked preview

An isolated hero and color interaction study for Signature & Bellagio. The user prefers the original site; this experiment is not selected for integration.

Run from the Webdesign root:

```sh
node_modules/.bin/vite --config previews/lacquer-study/vite.config.js
node_modules/.bin/vite build --config previews/lacquer-study/vite.config.js
```

Preview: http://127.0.0.1:4185/
Original: http://127.0.0.1:5174/

The reusable component and scoped styles live in `packages/template/src/experiments/lacquer-study/`. Preview-specific copy and color choices are in this directory's `business.config.json`. The original site's configuration and all existing source files remain unchanged. Gallery and visit links open the original site in another tab.

The decorative lacquer sculpture was generated with the built-in image generation tool; its exact prompt is in `art-direction.json`. It is not a real product or salon work. Real nail photos are unmodified copies of the original site's attributed images. Captions and source links come from its existing configuration. Color filters affect only decorative artwork.

Production build passed. Full desktop/mobile and keyboard review was stopped when the user preferred the original; this is a parked experiment, not a release candidate.
