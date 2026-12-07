// Apple-style fluid behaviour for the Ebrows copy (apple-design skill).
// - Critically damped springs (damping 1.0, response 0.35s) that always start
//   from the live on-screen value and carry velocity when re-targeted, so every
//   animation can be interrupted and reversed mid-flight.
// - Feedback on press, translucent header that reacts to scroll, FAQ drawers and
//   the treatment filter indicator driven by springs.
// - Honours prefers-reduced-motion by snapping instead of springing.
import './apple.css';

const root = document.documentElement;
root.classList.add('eb-apple');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------------------
// Spring: critically damped (Apple's default UI spring). Closed form:
//   x(t) = (A + B t) e^(-wt),  A = x0, B = v0 + w x0,  w = 2π / response
// x is the displacement from target. Re-targeting reads the live position and
// velocity, so a reversal never hits a "brick wall".
// ---------------------------------------------------------------------------
class Spring {
  constructor(value, onUpdate, { response = 0.35 } = {}) {
    this.target = value;
    this.value = value;
    this.velocity = 0;
    this.onUpdate = onUpdate;
    this.omega = (2 * Math.PI) / response;
    this.frame = 0;
    this.onRest = null;
  }
  sample(t) {
    const w = this.omega;
    const A = this.x0;
    const B = this.v0 + w * A;
    const e = Math.exp(-w * t);
    return { x: (A + B * t) * e, v: (B - w * (A + B * t)) * e };
  }
  set(value) {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.target = this.value = value;
    this.velocity = 0;
    this.onUpdate(value);
  }
  to(target, onRest) {
    this.onRest = onRest || null;
    if (reducedMotion.matches) { this.set(target); this.onRest?.(); return; }
    this.target = target;
    this.x0 = this.value - target; // start from the presentation value
    this.v0 = this.velocity;       // and inherit the current velocity
    this.start = performance.now();
    if (!this.frame) this.frame = requestAnimationFrame(this.tick);
  }
  tick = (now) => {
    const { x, v } = this.sample((now - this.start) / 1000);
    this.value = this.target + x;
    this.velocity = v;
    if (Math.abs(x) < 0.25 && Math.abs(v) < 2) {
      this.value = this.target;
      this.velocity = 0;
      this.frame = 0;
      this.onUpdate(this.value);
      const done = this.onRest; this.onRest = null; done?.();
      return;
    }
    this.onUpdate(this.value);
    this.frame = requestAnimationFrame(this.tick);
  };
  get moving() { return this.frame !== 0; }
}

// ---------------------------------------------------------------------------
// 1. Response: let :active fire on touch-down in iOS Safari.
// ---------------------------------------------------------------------------
document.addEventListener('touchstart', () => {}, { passive: true });

// ---------------------------------------------------------------------------
// 2. Translucent header: scroll-edge shadow appears only once content passes
//    beneath it.
// ---------------------------------------------------------------------------
let scrollQueued = false;
function syncScrollEdge() {
  scrollQueued = false;
  root.classList.toggle('eb-scrolled', window.scrollY > 4);
}
window.addEventListener('scroll', () => {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(syncScrollEdge); }
}, { passive: true });
syncScrollEdge();

// ---------------------------------------------------------------------------
// 3. FAQ drawers: height follows a spring; a second tap mid-animation reverses
//    from wherever the drawer is right now.
// ---------------------------------------------------------------------------
const drawers = new WeakMap();
function drawerFor(details) {
  let d = drawers.get(details);
  if (d) return d;
  const summary = details.querySelector('summary');
  d = {
    wantOpen: details.open,
    spring: new Spring(details.getBoundingClientRect().height, (h) => {
      details.style.height = `${h}px`;
    }),
    closedHeight: () => summary.getBoundingClientRect().height,
    openHeight: () => {
      const prev = details.style.height;
      details.style.height = 'auto';
      const h = details.getBoundingClientRect().height;
      details.style.height = prev;
      return h;
    },
  };
  drawers.set(details, d);
  return d;
}
document.addEventListener('click', (event) => {
  const summary = event.target.closest('.eb-faq-list summary');
  if (!summary || event.defaultPrevented) return;
  const details = summary.parentElement;
  event.preventDefault();
  const d = drawerFor(details);
  if (!d.spring.moving) d.spring.set(details.getBoundingClientRect().height);
  details.style.overflow = 'hidden';
  d.wantOpen = !d.wantOpen;
  if (d.wantOpen) {
    details.open = true; // content must exist to measure and to be read
    details.classList.add('is-opening');
    d.spring.to(d.openHeight(), () => { details.style.height = ''; details.style.overflow = ''; });
  } else {
    details.classList.remove('is-opening');
    d.spring.to(d.closedHeight(), () => {
      if (!d.wantOpen) details.open = false;
      details.style.height = ''; details.style.overflow = '';
    });
  }
});

// ---------------------------------------------------------------------------
// 4. Treatment filter: one indicator that travels between options. X and
//    width are independent springs (decomposed 2D motion).
// ---------------------------------------------------------------------------
function setupFilter(row) {
  if (row.querySelector('.eb-filter-indicator')) return;
  const ind = document.createElement('span');
  ind.className = 'eb-filter-indicator';
  ind.setAttribute('aria-hidden', 'true');
  row.prepend(ind);
  row.classList.add('has-indicator');
  const x = new Spring(0, (v) => { ind.style.transform = `translateX(${v}px)`; });
  const w = new Spring(0, (v) => { ind.style.width = `${v}px`; });
  let placed = false;
  const follow = () => {
    const active = row.querySelector('button.is-active') || row.querySelector('button');
    if (!active) return;
    const left = active.offsetLeft;
    const width = active.offsetWidth;
    ind.style.top = `${active.offsetTop}px`;
    ind.style.height = `${active.offsetHeight}px`;
    if (!placed) { x.set(left); w.set(width); placed = true; return; }
    x.to(left); w.to(width);
  };
  follow();
  new MutationObserver(() => requestAnimationFrame(follow))
    .observe(row, { subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', () => { placed = false; follow(); });
}

// React renders after this module runs; watch for the pieces to appear.
function scan() {
  document.querySelectorAll('.eb-filter-row').forEach(setupFilter);
}
new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
scan();
