# First-review QA — 2026-11-25

- Production build passes; six public pages are prerendered, with preview indexing disabled.
- Six Node tests pass: studio timezone, closed/past/impossible dates, required contact data, catalog pricing, pending state, confirmation time/open hours, changed-date validation, local persistence, and storage failure propagation.
- All eight routes render at 1440px desktop and 375px mobile widths without document overflow; no missing loaded images found.
- Homepage, services, booking, and staff controls also checked at 320px with no clipped headings, images, or form controls detected.
- Desktop and mobile compositions visually inspected. Homepage desktop capture saved as `home-desktop.jpg`.
- Service link preselects Signature Facial ($80). Missing date produces a focused error summary. Sundays and past dates disabled. Calendar dates are explicitly preferences.
- Contact details and selected treatment/date survive returning to the first form step.
- Fictional request saves locally, shows an explicit demo receipt, and appears in staff review.
- Staff confirmation without a time is prevented. Native time entry then saves confirmation; reloading preserves the record.
- Customer history shows the confirmed request. Message draft changes to confirmation wording and remains clearly unsent.
- Mobile navigation opens and Escape closes it, restoring toggle focus.
- Browser error/warning log empty in the final route pass.
- Mobile select/search text raised to 16px, date controls raised to 44px height, and input borders darkened for visibility.
- Reduced-motion CSS and focus styles present; OS reduced-motion and full screen-reader/zoom audits were not performed.
- Live storage, sign-in, availability, SMS/email delivery, reminders, and payments are not connected or claimed as live.

## Landing page revision — 2026-11-25

- Added full-width photographic hero, Manrope variable font, brown/clay palette, larger category links, image-based treatment tiles, and rewritten homepage copy.
- Production build and six-page prerender pass after the revision.
- All eight routes checked at 1440px and 390px: no horizontal document overflow or clipped headings/form controls found. Homepage also checked at 320px.
- Visually reviewed full desktop homepage, phone hero, and booking screen. Captures: `home-redesign-desktop.jpg` and `home-redesign-mobile.jpg`.
- Mobile menu opens and Escape restores toggle focus. Hero skincare link opens the selected skincare category. Signature Facial link still preselects the $80 treatment in booking.
- Shared font and palette changes leave booking/CRM behavior unchanged; no live messages or customer requests sent in this review.

## Homepage cream/olive refinement

- Removed the location/phone strip only on the homepage and removed the redundant hero-bottom category bar.
- Homepage surfaces use #F7F3EB / #FAF6F0, with #5C6B53 olive hero and accents; all palette overrides are scoped to `.eb-page-home`.
- Desktop (1440px), phone (390px), and narrow phone (320px) checked. No horizontal overflow; mobile menu opens and Escape restores focus.
- Services page retains its original strip, cream/brown colors, and button styling. Booking behavior unchanged.
- Build and prerender pass. Desktop capture: `home-cream-olive.jpg`.

## Three-version comparison

- Added `/compare/`, `/versions/brown/`, and `/versions/mixed/`; build passes.
- Restored previous brown header, top strip, hero links, colors and responsive rules through a shared variant.
- Inspected live three-column previews and the complete mixed page. The mixed version has brown navigation/studio section and olive hero/footer.
- Mixed mobile layout checked at 390px with no horizontal overflow; menu opens and Escape restores focus.
- Screenshot: `three-versions.jpg`. Current `/` remains cream and olive.

## 2026-11-25 — server-backed booking and appointment updates

Replaced the browser-local workflow with SQLite, password-protected staff access,
and a durable appointment-message queue. No providers are connected. Local
DELIVERY_MODE remains preview; no external messages or salon requests were sent.

- 19 automated tests pass: existing booking rules plus server validation,
  duplicate protection, opt-ins, optimistic concurrency, approval/rescheduling/
  cancellation, Pacific DST, 24-hour reminders, late-reminder expiry, post-visit
  notes, persistent disk records, restart recovery, preview isolation, email
  retry idempotency, SMS uncertainty, opt-out/bounce suppression, missing-provider
  handling, authentication, origin protection, session logout and rate limits.
- Production build passes, six public pages prerendered. Indexing stays disabled.
- Browser test: choose Signature Facial, November 30, 2026; submit fictional
  Website Test / 714-555-0100 / preview@example.com with both update checkboxes.
  Receipt accurately says saved for testing and no message sent.
- Verified signed-out staff route requires login. Signed in, reviewed the shared
  request, confirmed at 11 AM, saw customer history, confirmation previews and
  queued test reminders for November 29 at 11 AM. Native time input handling was
  corrected after the first browser run exposed a stale controlled input value.
- Logout remains logged out after reload. Sign out is available on mobile too.
- Desktop message view inspected; 390px mobile booking/message views and 320px
  settings view fit without horizontal overflow. Error summary and step-two
  heading receive focus; input values survive changing steps.
- Restarted the combined dev command successfully; the saved test record persists.
- Unauthenticated /api/staff returns 401. Vite returns 403 for .local credential
  file, SQLite database, and .env.local. Git ignores all three.
- Screenshot: message-dashboard.jpg. Older screenshots/review notes above describe
  earlier design and local-storage iterations; current source and README supersede
  their functionality claims.

Limits: provider network responses are mocked in tests. No real sender accounts,
public deployment, production email/SMS delivery, operational backups, account
recovery, calendar capacity validation, or full assistive-technology audit verified.

Final browser check: rescheduled the fixture from 11 AM to 11:30 AM; the dashboard shows new rescheduling previews and 11:30 AM reminders, with old reminders marked replaced. The staff dashboard is left open and signed in for local review.

## 2026-11-26 — landing-page visuals and fades

Updated only the selected cream/olive homepage. Added a finite portrait/headline
entrance, soft image blend, fine-line portrait framing, curved cream section edge,
normal Explore treatments anchor, staggered treatment cards, inset image frames,
an arched studio photo and one-time section reveals using the existing hook.
No image downloads, extra runtime dependencies, looping animation, or changes to
the booking/backend flows.

- Inspected entrance and settled states at desktop and 375px phone width. Checked
  the 1093px and 1440px desktop layouts, and 320px narrow reflow; no horizontal
  document overflow. Both primary hero links remain opaque during the entrance.
- Tested mobile navigation open/Escape, keyboard activation of the treatment
  anchor and photo link, and successful navigation to the skincare service list.
- Fixed the hero's focus-induced internal scrolling by using overflow:clip.
  The hero scrollTop remains zero after the section anchor is activated.
- Verified section reveals settle at opacity 1, treatment labels remain legible,
  and the studio section's arched photo has a complete static composition.
- Reduced-motion CSS disables the new animations/transitions/hover transforms;
  existing reduced-motion hook immediately reveals content. Checked the source
  paths; did not change the operating system's motion preference or perform a
  full assistive-technology audit.
- Six public pages prerender and the production build passes cleanly. Disabled
  unnecessary dependency scanning in the prerender-only Vite server to eliminate
  its background optimizer cancellation message at shutdown.
- Saved home-polished-desktop.jpg and home-polished-mobile.jpg. Viewport overrides
  were reset and the selected main homepage remains open for review.


## 2026-11-26 — inner-page refinement

- Applied scoped cream/olive styles to Services, About, Results, Visit, booking,
  privacy and staff. Removed the brown top strip from inner pages; homepage
  comparison variants retain their existing styling.
- Inspected public layouts at 1093px desktop and 375px phone width. Service filters
  show all 15 treatments or the six permanent-makeup treatments. A treatment's
  Request link preselects it in booking; selecting November 30 progresses to the
  details step with the correct service and price. No request was submitted.
- Mobile navigation opens and closes with Escape. The booking calendar fits at
  320px (32.6px-wide, 44px-high day buttons); no horizontal document overflow at
  320px booking or the checked 375px public pages.
- Inspected the staff sign-in and authenticated appointment dashboard with the
  existing local test account. Signed out afterward; fixture data was unchanged.
- Reduced-motion and no-JavaScript visibility were checked in CSS/hook source.
  No full assistive-technology audit was performed.
- Production build and six public-page prerenders pass. Screenshots:
  inner-services-desktop.jpg and inner-services-mobile.jpg.
