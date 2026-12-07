# Webdesign — Tempest

A shared workspace for designing and building websites for any business.
Each client gets a design based on their audience, content, and intended action.
Salon projects are retained as existing client work, not the default template.

## Start a business project

```sh
cd /Users/vincentle/waterstorewebsite/webdesign
npm run new -- --name="Your Business" --industry="professional services"
npm run dev -- your-business
```

`new` creates a blank, buildable React starter, `business.config.json`, and a
`BRIEF.md` for the audience, pages, content, visual direction, and primary action.
It does not invent services, photos, contact details, hours, or reviews. No address
or Google Maps listing is required. This is a starting canvas for client-specific
design, not a finished website generated from a name. Repeated names receive a
numeric suffix rather than overwriting work.

Optional flags: `--industry=`, `--city=`, `--theme=`. See `npm run new -- --help`.

## Structure

```text
packages/template/       Shared components, styles, themes, specialized designs
sites/<slug>/            Client entry points, business.config.json, real assets
previews/                Isolated explorations and standalone previews
generator/              Scaffolding, build, preview, and deployment utilities
builder/                Legacy salon Maps importer and Studio
docs/design-system.md   Skill roles, stack, and reuse rules
docs/salon-workflow.md  Previous salon-specific workflow and reference material
```

The package is `@webdesign/template`. The neutral starter is exported as
`@webdesign/template/starter`; the default export remains the specialized salon
renderer for existing clients. Choose or create an appropriate design under
`packages/template/src/designs/` for each new project.

## Commands

| Command | Purpose |
|---|---|
| `npm run new -- --name="Business"` | Create a blank business project |
| `npm run dev -- <slug>` | Preview a client locally |
| `npm run build -- <slug\|all>` | Build one or all client sites |
| `npm run list` | List client projects and preview status |
| `npm run check -- <slug>` | Check generic preview/configuration blockers; not a full launch audit |
| `npm test` | Check general scaffolding and legacy builder regressions |
| `npm run inline -- <slug>` | Export the home page as one HTML file |
| `npm run deploy -- <slug>` | Existing deployment tooling; use when deployment is requested |

For existing salon workflows only: `new:salon`, `generate:salon`, `studio:salon`,
`check:salon`, and `test:builder`. These still assume salon content and must not be
used as a general business generator. See [the legacy guide](docs/salon-workflow.md).

## Existing work

- Precious Nails: animated salon template, gallery, and request flow.
- Signature & Bellagio: multi-location lacquer design and external Booksy handoff.
- Ebrows: current skincare preview in `previews/ebrows-skincare/`; its README
  describes the published design. Appointment drafts do not send.
- La Sen Bistro: restaurant design with menu and external reservation handoff.
- Fresh Set, lacquer study, and polish bottle: specialized experiments, not defaults.

## Content and delivery

Supply or verify facts. Keep unknown fields blank, preserve image originals and
sources, and use owner-supplied or appropriately licensed images for launch.
An imported listing is research, not permission to reuse every asset. Identify
generated decorative artwork as concept art.

Define the primary action per business. Scheduling, payments, message delivery,
reservations, and inventory require working integrations before being sold or
presented as live capabilities. Previews remain noindex until launch review.

## Naming migration

`nailkit/` became `webdesign/`, `@nailkit/template` became `@webdesign/template`,
and `salon.config.json` became `business.config.json`. Restart local servers from
the new directory. Existing client names and specialized salon component names
remain meaningful and were preserved. No live deployment was changed. Historical
exports and deployment records may retain their old branding or identifiers.
