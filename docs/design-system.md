# Design workflow and stack

## Skill ownership

Choose one lead workflow:

- **Design:** default for structure, typography, accessibility, copy, and art direction.
- **Theme-led Design:** lead when the user explicitly requests a visual concept.
- **Hallmark:** an alternative for a new direction; use on existing designs only
  when explicitly requested.

Add specialists for concrete needs:

- **Unslop:** refine an existing screen while preserving approved brand choices.
- **Antialgorithm:** explore less predictable choices while the direction is open.
- **Webdesign Motion & 3D:** implement motion, media, performance, and fallbacks.
- **Apple Design:** interaction guidance for sheets, gestures, and physical motion.
- **Imagegen:** decorative assets and illustrations; real business imagery stays real.
- **21st.dev:** reference and component discovery; adapt pieces to our system.
- **Astryx:** consult its library guidance; do not automatically migrate this stack.
- **Codex Council:** explicitly requested multi-agent review of significant changes.

Design, Theme-led Design, and Hallmark overlap as lead workflows. Unslop and
Antialgorithm address refinement and ideation respectively. Apple Design guides
interaction feel; the motion skill owns implementation. Shared local components
remain authoritative when consulting outside libraries.

## Technical stack

React 18, Vite 5, Tailwind 3, custom CSS/CSS variables, Lucide React, and SVG.
Node.js handles tooling, Sharp prepares responsive images, and Puppeteer supports
the legacy importer and browser checks. Three.js exists in an isolated experiment;
it is not a default site dependency. CSS and the existing scroll-reveal hook
handle ordinary motion.

Reuse tokens and components while keeping different compositions in design-specific
modules. Restaurants, shops, and professional services do not inherit salon flows.
Avoid copying the whole template for each client. Existing Cloudflare and Vercel
configurations are client-specific; determine backend needs from the project.
