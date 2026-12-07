# Verification

- Production build passed with all three HTML entrypoints.
- Home, menu, and reservation pages loaded directly and inspected on desktop and at 390px mobile width.
- Local display/body fonts loaded; no horizontal overflow observed on home or reservations. Menu mobile width matched the viewport.
- All four rendered home images and the reservation image loaded successfully.
- Lunch/dinner tabs update the panel, prices, source link, and selected state. Left arrow returns from Lunch to Dinner.
- Mobile navigation opens, and Escape closes it and returns focus.
- Photo dialog opens and closes with Escape.
- Reservation handoff URL matches OpenTable restaurant ID 729187 from the restaurant’s official embed; no actual booking was submitted.
- React 18 image priority attribute warning corrected to lowercase `fetchpriority`.
- Reduced-motion styles disable all animation and smooth scrolling; inspected in source, not through OS preference switching.
- Source website and OpenTable hours differ; official homepage hours are used. Production owner review remains necessary.
