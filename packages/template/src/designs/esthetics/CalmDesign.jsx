import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Phone, Plus, Images } from 'lucide-react';
import { prefersReducedMotion } from '../../hooks/useScrollReveal.js';

// Counts 1 → `to` once the number is half in view. Renders the final value for
// no-JS/prerender and reduced motion, so the still state is always correct.
function CountUp({ to, duration = 1700 }) {
  const [value, setValue] = useState(to);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
    let frame;
    setValue(1);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = now => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3); // ease-out: quick start, gentle landing
        setValue(Math.max(1, Math.round(1 + (to - 1) * eased)));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [to, duration]);
  return <span ref={ref} className="eb-count">{value}</span>;
}

// Brows are the studio's specialty, so permanent makeup leads every list.
export const categories = ['Permanent Makeup', 'Advanced Skincare'];
export const categoryAnchor = category => category === 'Advanced Skincare' ? 'skincare' : 'makeup';
export const fromPrice = (config, category) => Math.min(...config.services.filter(s => s.category === category).map(s => s.priceUsd));

export function ArtistIntro({ config: c, className = '', headingLevel = 'h2' }) {
  const a = c.artist;
  if (!a) return null;
  const Heading = headingLevel;
  return <section className={`eb-artist eb-section ${className}`.trim()} aria-labelledby="artist-title">
    {a.yearsExperience ? <div className="eb-artist-mark reveal" aria-hidden="true"><CountUp to={a.yearsExperience}/><small>years of<br/>experience</small></div> : null}
    <div className="eb-artist-copy reveal" style={{'--i': 1}}>
      <p className="eb-eyebrow">Meet your artist</p>
      <Heading id="artist-title">{a.name}</Heading>
      <p>{a.bio}</p>
      <div className="eb-artist-links">
        {a.instagram && <a className="eb-text-link" href={a.instagram} target="_blank" rel="noreferrer">See recent work on Instagram <ArrowUpRight size={18} aria-hidden="true"/></a>}
        <a className="eb-text-link" href={`tel:${c.phone}`}>Ask Truc about your brows <Phone size={16} aria-hidden="true"/></a>
      </div>
    </div>
  </section>;
}

function AmbientVideo({ media }) {
  const video = useRef(null);
  const finished = useRef(false);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(!preference.matches && !navigator.connection?.saveData && location.protocol !== 'file:');
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    const element = video.current;
    if (!element || !enabled) return;
    let inView = false;
    const sync = () => {
      if (!inView || document.hidden || finished.current) element.pause();
      else element.play().catch(() => setEnabled(false));
    };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync); element.pause(); };
  }, [enabled]);
  return <div className="eb-water-texture" aria-hidden="true">
    <img src={media.poster} alt="" width="960" height="540"/>
    {enabled && <video ref={video} src={media.src} poster={media.poster} muted playsInline preload="metadata" onEnded={() => { finished.current = true; }} onTimeUpdate={() => { if (video.current?.currentTime >= 4) { finished.current = true; video.current.pause(); } }} onError={() => setEnabled(false)}/>}
  </div>;
}

export function CalmHero({ config: c, Photo }) {
  return <section className="eb-editorial-hero" aria-labelledby="home-title">
    {c.brand && <div className="eb-hero-signature" aria-hidden="true"><img src={c.brand.markLight} width="80" height="80" alt=""/><span>{c.brand.signature}</span></div>}
    <div className="eb-editorial-photo"><Photo photo={c.photos[c.homepage.heroPhoto]} priority sizes="(max-width: 700px) 100vw, 65vw"/></div>
    <div className="eb-editorial-copy"><p className="eb-hero-location">Westminster, California</p><h1 id="home-title"><span className="eb-hero-line"><em>Brow artistry.</em></span><span className="eb-hero-line">Skin care.</span></h1><p>3D hair-stroke brows, permanent makeup<br/> and facials by Truc Le.</p><a className="eb-button" href="/book/">Request an appointment</a></div>
    <div className="eb-hero-bottom"><a href="/services/">Treatments & prices <ArrowRight size={18} aria-hidden="true"/></a><span className="eb-hero-hours">At Bolsa Mini Mall<br/>Mon–Sat · 9:30 AM–6 PM</span></div>
    {c.homepage.ambientVideo && <AmbientVideo media={c.homepage.ambientVideo}/>}
  </section>;
}

export function CalmHome({ config: c, Photo }) {
  const skin = c.services.filter(s => s.category === 'Advanced Skincare');
  const makeup = c.services.filter(s => s.category === 'Permanent Makeup');
  return <><CalmHero config={c} Photo={Photo}/>
    <section className="eb-editorial-menu eb-section" aria-labelledby="treatment-heading">
      <header><p>Treatments</p><h2 id="treatment-heading">Facials, brows,<br/>eyeliner <em>& lips.</em></h2></header>
      <div className="eb-editorial-menu-body"><figure><Photo photo={c.photos.facial} sizes="(max-width: 700px) 100vw, 35vw"/><figcaption>Facials · exfoliation · skin treatments</figcaption></figure><div className="eb-editorial-menu-list"><a href="/services/#skincare"><span className="eb-menu-index">01</span><div><h3>Advanced skincare</h3><p>Facials, microdermabrasion, LED light therapy and more.</p><span>From ${Math.min(...skin.map(s => s.priceUsd))}</span></div><ArrowUpRight aria-hidden="true" size={24}/></a><a href="/services/#makeup"><span className="eb-menu-index">02</span><div><h3>Permanent makeup</h3><p>Brow color and hair-stroke detailing, eyeliner and lips.</p><span>From ${Math.min(...makeup.map(s => s.priceUsd))}</span></div><ArrowUpRight aria-hidden="true" size={24}/></a><p className="eb-editorial-menu-note">See all {c.services.length} treatments and current prices on the menu.</p></div></div>
    </section>
    <section className="eb-editorial-visit"><div><p>Visit Ebrows Artistry</p><h2>Find us<br/>on <em>Bolsa Avenue.</em></h2></div><div className="eb-editorial-visit-details"><address>{c.streetAddress}<br/>{c.city}, {c.region} {c.postalCode}</address><p>Inside {c.locatedIn}<br/>Monday–Saturday, 9:30 AM–6 PM</p><div><a href={c.mapUrl} className="eb-text-link">Get directions <ArrowUpRight size={18} aria-hidden="true"/></a><a href={`tel:${c.phone}`}>{c.phoneDisplay}</a></div></div></section>
    <AppointmentFAQ config={c}/>
  </>;
}

export function AppointmentFAQ({ config }) {
  if (!config.appointmentFaqs?.length) return null;
  return <section className="eb-faq eb-section" aria-labelledby="faq-title"><div className="reveal"><p className="eb-eyebrow">Questions</p><h2 id="faq-title">Before your appointment.</h2><a className="eb-text-link" href={`tel:${config.phone}`}>Call {config.phoneDisplay}<ArrowUpRight size={17} aria-hidden="true"/></a></div><div className="eb-faq-list">{config.appointmentFaqs.map((item, i) => <details key={item.question} className="reveal" style={{'--i': i + 1}}><summary>{item.question}<Plus size={18} strokeWidth={1.3} aria-hidden="true"/></summary><p>{item.answer}</p></details>)}</div></section>;
}

function TreatmentGallery({ gallery }) {
  if (!gallery?.items?.length) return null;
  return <section className="eb-treatment-gallery eb-section" id="treatment-gallery" aria-labelledby="gallery-title">
    <header className="eb-gallery-heading reveal"><div><p className="eb-eyebrow">Photo gallery</p><h2 id="gallery-title">{gallery.title}</h2></div><p>{gallery.description}</p></header>
    <div className="eb-gallery-grid">{gallery.items.map((item, i) => <figure className={`eb-gallery-item eb-gallery-${item.tone || 'sand'} reveal`} style={{'--i': i}} key={item.id}>
      <div className="eb-gallery-frame">{item.photo?.src ? <img src={item.photo.src} alt={item.photo.alt} width={item.photo.width} height={item.photo.height} loading="lazy"/> : <div className="eb-gallery-placeholder"><Images size={34} strokeWidth={1} aria-hidden="true"/><span>Photo coming soon</span></div>}</div>
      <figcaption><span>{item.label}</span><span className="eb-gallery-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span></figcaption>
    </figure>)}</div>
  </section>;
}

export function CalmServices({ config: c }) {
  const [filter, setFilter] = useState('All treatments');
  useEffect(() => {
    const update = () => setFilter(categories.find(category => `#${categoryAnchor(category)}` === location.hash) || 'All treatments');
    update(); window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const count = c.services.filter(s => filter === 'All treatments' || s.category === filter).length;
  return <><header className="eb-page-heading"><p className="eb-eyebrow eb-load-rise">Services & prices</p><h1 className="eb-load-rise" style={{'--i': 1}}>Find your treatment.</h1><div className="eb-page-intro eb-load-rise" style={{'--i': 2}}><p>Brows, eyeliner, lip color and skincare. Browse the menu, then request a day that suits you.</p></div></header><section className="eb-calm-menu eb-section"><div className="eb-menu-toolbar"><div className="eb-filter-row" role="group" aria-label="Treatment categories">{['All treatments', ...categories].map(item => <button type="button" key={item} aria-pressed={filter === item} className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div><div className="eb-menu-meta"><span className="eb-menu-count" role="status">{count} treatments</span>{c.treatmentGallery?.items?.length > 0 && <a className="eb-gallery-jump" href="#treatment-gallery">Photo gallery <ArrowRight size={16} aria-hidden="true"/></a>}</div></div>{categories.filter(category => filter === 'All treatments' || filter === category).map((category) => <section className="eb-calm-service-group" key={category} id={categoryAnchor(category)}><header className="reveal"><h2>{category}</h2><p>{category === 'Advanced Skincare' ? 'Facials & skin treatments' : 'Brows, eyeliner & lips'}</p></header><div className="eb-calm-service-grid">{c.services.filter(s => s.category === category).map((service, i) => <article className="eb-calm-service-card reveal" style={{'--i': i % 3}} key={service.id}><h3>{service.name}</h3><p>{service.description}</p><div><span>{service.startingAt ? 'From ' : ''}<strong>${service.priceUsd}</strong></span><a href={`/book/?treatment=${encodeURIComponent(service.id)}`} aria-label={`Request ${service.name}`}>Request<ArrowUpRight size={17} aria-hidden="true"/></a></div></article>)}</div></section>)}<div className="eb-calm-menu-help reveal"><div><h2>Not sure where to start?</h2><p>Call to talk through the options. Prices marked “From” vary by treatment.</p></div><a className="eb-text-link" href={`tel:${c.phone}`}><Phone size={17} aria-hidden="true"/>{c.phoneDisplay}</a></div></section><TreatmentGallery gallery={c.treatmentGallery}/></>;
}
