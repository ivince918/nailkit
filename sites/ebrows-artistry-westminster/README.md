# Ebrows Artistry by Truc Le

Cream-and-olive website with server-backed appointment requests, a staff dashboard,
customer history, and a persistent appointment-update queue. **Local test mode**:
no studio contact, live emails, or texts. The salon has not been contacted and
sending accounts have not been provided.

## Run and review

Use Node **24.14+ within 24.x** for built-in `node:sqlite` (experimental in this
runtime). No new external backend dependencies are required.

From the Webdesign root:

```sh
npm run dev -- ebrows-artistry-westminster
npm run build -- ebrows-artistry-westminster
npm run test -w site-ebrows-artistry-westminster
```

`dev` starts Vite on 5184 and the API/worker on 5185. If Vite is already running,
start only the backend with `npm run api -w site-ebrows-artistry-westminster`.
The `/api` Vite proxy keeps requests and staff cookies on the same origin.
`vite preview` alone only serves the static build; use the backend for booking.

- Website: http://127.0.0.1:5184/
- Request form: http://127.0.0.1:5184/book/
- Staff sign-in: http://127.0.0.1:5184/staff/
- Comparisons: http://127.0.0.1:5184/compare/

First local startup creates `staff@ebrows.local` with a random password in
`.local/staff-login.txt`. The credential file and SQLite database are ignored by
git, restricted to the local user, and denied by Vite's file-serving rules.
The password is hashed with scrypt in the database, not stored there in plaintext.
Delete the credential note yourself after storing it securely. Additional staff
accounts can be created with:

```sh
npm run staff:create -w site-ebrows-artistry-westminster -- person@example.com
```

This creates a new random password and replaces the private credential note.
There is no public signup or password-reset endpoint. Account recovery/rotation
and staff offboarding UI remain future work before operational handoff.

## Implemented behavior

- All 15 brochure treatments and prices; treatment → preferred date → contact
  details. Prices and allowed days are validated again by the server.
- A request is **pending**, never a booked appointment. Staff enter the agreed
  time to confirm. No invented staff availability, durations, or conflict checks.
- Shared SQLite records, persisted across browser sessions and process restarts.
  No automatic import of old browser-local demo records.
- Staff login, 8-hour server-side sessions, HttpOnly/SameSite cookies, logout,
  origin checks on mutations, request-size limits, rate limits and a honeypot.
- Duplicate-submit protection using a stable client key. Concurrent staff edits
  use a version check so stale changes cannot overwrite newer ones.
- Customer history grouped by normalized phone number; staff-only notes and an
  audit history of status/date/time changes and their staff author.
- Separate, unchecked email/SMS opt-ins with a consent timestamp and wording
  version. Staff can stop updates on a request but cannot opt a customer in.
- A transactional outbox for request acknowledgments, follow-up, confirmation,
  rescheduling and cancellation. Note-only edits do not create extra messages.
- A reminder 24 hours before a confirmed appointment, scheduled only when
  confirmation is more than 24 hours ahead. Pacific daylight saving is handled.
  Rescheduling/cancellation supersedes old queued updates/reminders. Late
  reminders expire instead of arriving after the appointment.
- Provider adapters for Resend email and Twilio Messaging Service SMS. The worker
  checks provider status; “accepted” and “delivered” remain separate states.
  Errors/blocked delivery appear in the staff Messages screen.
- Email retries reuse the provider idempotency key within its 24-hour window.
  Uncertain SMS sends are flagged for manual checking, not blindly retried.
  Bounces/complaints and provider-reported SMS opt-outs suppress future sends.
- The worker runs every 2 seconds with bounded provider traffic. It must remain
  running for scheduled work. Jobs and retries survive restarts; interrupted
  SMS sends are marked uncertain to prevent accidental duplicate texts.

**Test mode never calls sending providers.** Test requests/events stay marked as
test even if delivery is enabled later. Blocked/expired/preview messages are not
replayed automatically after provider setup. Use fictional details. A confirmed
“Website Test” fixture is retained for reviewing customer history and messages.

## Configuration and later launch

Copy `.env.example` to `.env.local` if needed. Never put keys in VITE variables or
`business.config.json`. Default `DELIVERY_MODE=preview` remains in effect.

After the business approves the website, obtain its sender address/domain,
email/SMS accounts, sending authorization and hosting choice. Provider setup is
still unverified: sender/domain approval, SMS registration and opt-out behavior
must be tested with owner-authorized recipients. Resend status lookup requires
API access to retrieve sent emails, not just a sending-only key.

Deployment is **one continuously running Node process on persistent storage**,
behind an HTTPS reverse proxy, serving the built `dist` and API from one origin.
Run `npm run start -w site-ebrows-artistry-westminster` with HTTPS `APP_ORIGIN`.
Production adds Secure cookies and requires an existing staff account. Do not
publish the Vite dev server, deploy this SQLite file onto an ephemeral serverless
filesystem, or run multiple copies of the worker against the same file. Keep the
configured database outside `dist`, encrypted at rest by the host, with tested
backups and restoration. These hosting/operations steps are not provisioned.

The API currently uses the socket IP for rate limiting and intentionally ignores
forwarded headers. Behind a proxy this is a shared limit: configure trusted proxy
IP handling/edge abuse protection before accepting public traffic. Staff access
management, retention/deletion procedures, and the studio's final privacy notice
also need to be agreed before real customer use. Server backup automation,
password recovery, MFA, calendar capacity checks and salon-side notification
emails are not implemented. New requests are visible in the dashboard (15-second
refresh); the salon must monitor it when live.

No online payments, deposits, marketing or aftercare campaigns.

## Source ownership and facts

Shared UI: `packages/template/src/designs/esthetics/` (relative to Webdesign).
Shared backend: `packages/template/server/appointments/`.
Business facts: this site's `business.config.json`.

English and Vietnamese public pages, with a remembered language switch. Staff tools and outgoing appointment messages remain in English. Monday–Saturday 9:30 AM–6 PM; Sunday closed. Bolsa Mini Mall,
9613 Bolsa Ave, Westminster CA 92683; (714) 775-8745. Services/prices are from the
user-confirmed CamScanner brochure. Staff names and treatment lengths are unknown.

Routes: `/`, `/services/`, `/about/`, `/results/`, `/contact/`, `/book/`,
`/staff/`, `/privacy/`. Client-results photos remain empty until supplied.

## SEO and photography

Page titles, descriptions, Open Graph text, semantic headings, local business
markup and priced services are included. Six public information pages are
prerendered. Preview `noindex,nofollow` and disallowing robots.txt remain active.
A domain, canonical URLs, sitemap, final privacy notice and indexing launch are
still pending; keep staff/private routes excluded.

The four stock photographs are illustrative, not client work, staff or premises.
Sources and Unsplash attribution are in `import-report.json`, `business.config.json`
and `/privacy/#photography`. Originals remain in `source-images/`; responsive
WebP files are in `public/photos/`. Manrope is self-hosted with its license.

The selected homepage is cream and olive. `/versions/brown/` restores espresso;
`/versions/mixed/` combines brown and olive. `/compare/` shows all three using the
same shared template. Inner pages now share the selected cream and olive palette.

## Verification and provider references

19 automated tests cover request rules, durable storage, duplicates, consent,
concurrent edits, cancellation/rescheduling, timezone-aware reminders, test-mode
isolation, provider failure/retry/status handling, staff access, CSRF and logout.
Provider responses are mocked; no live messages have been sent. The build passes.
See `qa/review.md` for browser checks and screenshots.

Provider contracts checked against official documentation:
- https://resend.com/docs/api-reference/emails/send-email
- https://resend.com/docs/dashboard/emails/idempotency-keys
- https://resend.com/docs/api-reference/emails/retrieve-email
- https://www.twilio.com/docs/messaging/api/message-resource
- https://www.twilio.com/docs/messaging/tutorials/advanced-opt-out

## Homepage visual refinement — November 26, 2026

Enabled by `homepage.visualEnhancements` on the selected olive homepage only.
Shared homepage styles live in `landing-polish.css`; brown/mixed comparisons
retain their existing appearance. Inner-page refinements are described below. No new images, video, libraries or network
requests were added.

- Arrival: portrait settles from 1.045× over 1.9 seconds; headline lines and
  supporting text fade up 22px with a 60–200ms stagger. Fine portrait framing and
  a soft light wash settle once. The main actions stay visible from the first
  frame. The final composition is entirely still, with a curved cream edge.
- Scroll: the existing `useScrollReveal` hook reveals treatment cards, studio
  details and visit steps once, over 850ms. Staggers stay below 120ms. No additional
  scroll listener or animation library is introduced. The Explore link uses a
  normal section anchor; the hero clips without becoming a focus-scroll container.
- Interaction: treatment imagery gently enlarges and the arrow responds on fine
  pointers; keyboard focus receives a visible outline with immediate content.
- Reduced motion: CSS disables all added animations/transitions and hover motion;
  the existing hook immediately reveals content. The regular static layout is the
  fallback. With JavaScript unavailable, prerendered content remains visible.


## Inner-page refinement — November 26, 2026

Services, About, Results, Visit, booking, privacy and staff pages use the approved
cream/olive palette through shared `inner-pages.css`. Compact headings, clearer
service prices and request links, arched photographs, a dedicated address panel,
and improved mobile forms replace the old brown styling. Results stays explicit
about missing client photographs; no client work or studio facts were invented.
Public editorial sections use the existing finite reveal system. Booking controls
and dashboard content remain still, and reduced-motion fallbacks are retained.
No booking, payment, or message-delivery behavior changed.


## Calm & Luminous — November 30, 2026

Enabled only for Ebrows by `appearance.direction: "calm-luminous"`. Shared
implementation lives in `CalmDesign.jsx` and `calm-luminous.css` under the
esthetics design. The general design and theme-led skills are unchanged.

- Warm cream canvas, charcoal copy, sage surfaces and olive booking actions.
- Self-hosted Newsreader headings and DM Sans body/UI; licenses in public/fonts.
- Asymmetric homepage preserves the original portrait and adds a four-second
  sunlit-water texture from Mixkit (source/license in import-report.json and the
  public photography credit). Local MP4 is approximately 542 KiB, without audio.
- Video pauses offscreen, in hidden tabs, and via its visible control. Reduced
  motion, data-saving preference, video errors and file previews use a still.
- Fifteen brochure treatments become filterable cards with original prices and
  treatment-specific request links. Confirmed booking facts supply FAQ drawers.
- Existing page structures and staff-approval booking behavior remain. Actual
  client photos are still needed before adding before/after comparisons.

Validation: production build passes. Browser checks cover desktop hero, video
pause, keyboard FAQ opening, category filtering (six permanent-makeup services),
and treatment preselection in booking. Home, services, about, results, contact,
booking and privacy fit a 320px viewport without horizontal overflow; mobile
home and service layouts were visually inspected. Reduced-motion behavior was
reviewed in source, not tested with an OS preference change.


## Sunlit editorial revision — November 30, 2026

Supersedes the Calm & Luminous visual treatment above, using the user's supplied
Dribbble reference and screenshot as composition references. The config still
selects the Ebrows-specific calm appearance; `sunlit-editorial.css` refines its
shared tokens and public components.

- Homepage: a rectangular sunlit portrait, simpler navigation and actions, one
  supporting treatment photograph, a text menu, address section and FAQs.
- Warm sand, brown and cream replace green accents. Repeated image arches and
  pill buttons are removed across the active public pages.
- The water texture plays once for four seconds, then stays still. It has no
  loop or pause button, respects reduced motion/data saving, and pauses while
  offscreen or in a hidden tab. Browser verification confirmed ended=true,
  paused=true, loop=false at 4.004 seconds.
- The new hero portrait is Daria's Pexels photo 10187257. Attribution and its
  license are recorded in the import report, config and photography credits.
- Homepage desktop/mobile composition, mobile navigation including Escape,
  treatments link and 320px public-page reflow checked in browser. No backend
  behavior changed.

Reference: https://dribbble.com/shots/27561316-SC-Skincare-Beauty-Clinic-Modern-Clean-Elegant-Website-Design


The water-reflections experiment was reverted at the user’s request. The sunlit
editorial revision above is active again.

## Treatments gallery and icon — November 30, 2026

Treatments now includes a photo gallery below the menu, linked from its toolbar.
All three slots are explicitly empty; they do not represent client results.
Fill `treatmentGallery.items[].photo` in `business.config.json` with an approved
`{ "src": "/photos/filename.webp", "alt": "Accurate description", "width": 1200,
"height": 1500 }` object to replace a placeholder. Labels, order and color tones
also come from that config. Keep consent and photo-source records with new photos.
This is a config-backed gallery, not a staff upload interface.

The favicon is a custom vector lowercase e, cream on the existing brown.
Treatment cards use clay and pale sage surfaces to separate the two categories.
Gallery panels use the existing one-time scroll reveal with an 80ms stagger;
card hover lifts 3px, and request arrows shift 3px on hover or keyboard focus.
Photos gently enlarge on hover once provided. Reduced motion disables these
movements; static placeholders remain visible without JavaScript. Hero and
button styling are unchanged by this pass.


### Favicon refinement

The active mark is an original outlined italic lowercase e in cream (#F5F0E7)
on warm brown (#6D4835), matching the editorial lettering and button palette.
Its SVG uses paths, so it needs no font download. Browser sizes (16/32 PNG and
ICO), a 180px Apple touch icon and a 192px icon are in public/. All preview
routes reference the SVG/ICO and touch icon with a cache revision. The size
review is saved in qa/favicon-sizes.png. No page layout changed.

## Ebrows brand lockup — December 1, 2026

The header/footer now pair the existing sculpted e with a tapered brow stroke,
a Newsreader wordmark, and the Artistry/by Truc Le signature. A cream mark sits
in the desktop hero's upper-right corner; it is hidden on small screens to keep
the portrait and booking action clear. Desktop header specialties come from
`brand.specialties`. Logo text and asset paths live in `business.config.json` under
`brand`; reusable layout is in `brand.css` and the existing Brand component.
Original vector marks: `public/brand/ebrows-mark.svg` and
`public/brand/ebrows-mark-cream.svg`. The prior favicon remains in the same family.
No new fonts, image dependencies or motion were added.

Verified production build, desktop appearance, 375px and 320px header reflow,
keyboard menu opening/Escape dismissal, and the About page's compact logo.
Screenshot: `qa/brand-home-desktop.png`.

## Readability and editorial header — December 3, 2026

`appearance.typography: "editorial-spa"` enables this Ebrows-only refinement.
Cormorant Garamond headings use medium/semibold weights; Lato body copy is 18px
on desktop and 17px on mobile, with 20px desktop hero copy. Navigation, controls,
prices, descriptions, FAQs and footer text are enlarged. Existing photos, warm
colors, rounded buttons, and appointment behavior are retained.

The desktop header centers the existing logo between navigation and the booking
action, overlaying the homepage hero. Below 1101px it switches to a compact
header and keyboard-operable menu. Other pages keep a cream header background.
The duplicated hero signature is omitted for this header arrangement.

Fonts are self-hosted with SIL licenses in public/fonts. Sources:
- https://github.com/google/fonts/tree/main/ofl/cormorantgaramond
- https://github.com/google/fonts/tree/main/ofl/lato

Verified all seven public pages on desktop and at 320px without horizontal
overflow, mobile menu Enter/Escape and focus restoration, and treatment filters.
Cloudflare continues to serve the static preview with booking/staff submissions
disabled. The Apple version and comparison homepages keep their existing design.

### Typeface adjustment

Restored DM Sans throughout the public UI and Newsreader for the first hero
headline line. The centered header remains. Body copy is now 20px on desktop
and 18px on mobile; controls and supporting details retain their larger sizes.
This supersedes the Cormorant/Lato pairing described above.

### Section readability and color refinement

Original DM Sans/Newsreader styling is retained. Public section paragraphs now
use 22px on desktop and 20px on mobile. Address spans, experience captions and
step numbers previously inheriting 11–14px rules are explicitly 20px desktop /
18px mobile. Supporting text is darker, with medium-weight body copy.

Pale sage artist and skincare surfaces, a warm clay studio panel, and a deep
olive appointment section break up the cream canvas. An original, static SVG
paper grain adds subtle texture without a runtime animation or external request.
New foreground/background pairs were measured above 6.4:1 before the subtle
texture. Desktop and 320px checks cover all seven public routes without overflow.
The mobile menu opens with Enter and closes with Escape, restoring focus.

## English / Vietnamese interface

The public language control uses a sliding selection indicator, radio-group keyboard
controls, and reduced-motion support. Choice is saved only in localStorage under
`ebrows-artistry-westminster:language`. Translations are bundled locally; no visitor
content is sent to an external translation service. Switching preserves the current
treatment filter and in-progress form fields. Dates use `vi-VN` for Vietnamese.

Shared interface text is in `translations.vi.json`; studio-specific translations
are in `business.config.json` under `translations.vi`. `languages: ["en", "vi"]` opts
this site in without changing other salons. Service IDs, prices, and request data
remain canonical. Staff tools and outgoing notifications remain English.

Control adapted from [Halaska Segmented Control](https://21st.dev/community/components/halaska-studio/segmented-control/two-segments)
(MIT, Halaska UI, https://ui.halaska.com), using the existing React/CSS stack.
