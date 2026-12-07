import { useLanguage } from './Language.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Phone, Plus, Images } from 'lucide-react';
import { prefersReducedMotion } from '../../hooks/useScrollReveal.js';

// Counts 1 → `to` once the number is half in view. Renders the final value for
// no-JS/prerender and reduced motion, so the still state is always correct.
function CountUp({ to, duration = 1700 }) {
  const { t } = useLanguage();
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
  return <span ref={ref} className="eb-count">{t(value)}</span>;
}

// Brows are the studio's specialty, so permanent makeup leads every list.
export const categories = ['Permanent Makeup', 'Advanced Skincare'];
export const categoryAnchor = category => category === 'Advanced Skincare' ? 'skincare' : 'makeup';
export const fromPrice = (config, category) => Math.min(...config.services.filter(s => s.category === category).map(s => s.priceUsd));

export function ArtistIntro({ config: c, className = '', headingLevel = 'h2' }) {
  const { t } = useLanguage();
  const a = c.artist;
  if (!a) return null;
  const Heading = headingLevel;
  return <section className={`eb-artist eb-section ${className}`.trim()} aria-labelledby="artist-title">
    {a.yearsExperience ? <div className="eb-artist-mark reveal" aria-hidden="true"><CountUp to={a.yearsExperience}/><small>{t("years of")}<br/>{t("experience")}</small></div> : null}
    <div className="eb-artist-copy reveal" style={{'--i': 1}}>
      <p className="eb-eyebrow">{t("Meet your artist")}</p>
      <Heading id="artist-title">{t(a.name)}</Heading>
      <p>{t(a.bio)}</p>
      <div className="eb-artist-links">
        {a.instagram && <a className="eb-text-link" href={a.instagram} target="_blank" rel="noreferrer">{t("See recent work on Instagram ")}<ArrowUpRight size={18} aria-hidden="true"/></a>}
        <a className="eb-text-link" href={`tel:${c.phone}`}>{t("Ask Truc about your brows ")}<Phone size={16} aria-hidden="true"/></a>
      </div>
    </div>
  </section>;
}

function AmbientVideo({ media }) {
  const { t } = useLanguage();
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
    <img src={media.poster} alt={t("")} width="960" height="540"/>
    {enabled && <video ref={video} src={media.src} poster={media.poster} muted playsInline preload="metadata" onEnded={() => { finished.current = true; }} onTimeUpdate={() => { if (video.current?.currentTime >= 4) { finished.current = true; video.current.pause(); } }} onError={() => setEnabled(false)}/>}
  </div>;
}

export function CalmHero({ config: c, Photo }) {
  const { t } = useLanguage();
  return <section className="eb-editorial-hero" aria-labelledby="home-title">
    {c.brand && <div className="eb-hero-signature" aria-hidden="true"><img src={c.brand.markLight} width="80" height="80" alt={t("")}/><span>{t(c.brand.signature)}</span></div>}
    <div className="eb-editorial-photo"><Photo photo={c.photos[c.homepage.heroPhoto]} priority sizes="(max-width: 700px) 100vw, 65vw"/></div>
    <div className="eb-editorial-copy"><p className="eb-hero-location">{t("Westminster, California")}</p><h1 id="home-title"><span className="eb-hero-line"><em>{t("Brow artistry.")}</em></span><span className="eb-hero-line">{t("Skin care.")}</span></h1><p>{t("3D hair-stroke brows, permanent makeup")}<br/>{t(" and facials by Truc Le.")}</p><a className="eb-button" href="/book/">{t("Request an appointment")}</a></div>
    <div className="eb-hero-bottom"><a href="/services/">{t("Treatments & prices ")}<ArrowRight size={18} aria-hidden="true"/></a><span className="eb-hero-hours">{t("At Bolsa Mini Mall")}<br/>{t("Mon–Sat · 9:30 AM–6 PM")}</span></div>
    {c.homepage.ambientVideo && <AmbientVideo media={c.homepage.ambientVideo}/>}
  </section>;
}

export function CalmHome({ config: c, Photo }) {
  const { t } = useLanguage();
  const skin = c.services.filter(s => s.category === 'Advanced Skincare');
  const makeup = c.services.filter(s => s.category === 'Permanent Makeup');
  return <><CalmHero config={c} Photo={Photo}/>
    <section className="eb-editorial-menu eb-section" aria-labelledby="treatment-heading">
      <header><p>{t("Treatments")}</p><h2 id="treatment-heading">{t("Facials, brows,")}<br/>{t("eyeliner ")}<em>{t("& lips.")}</em></h2></header>
      <div className="eb-editorial-menu-body"><figure><Photo photo={c.photos.facial} sizes="(max-width: 700px) 100vw, 35vw"/><figcaption>{t("Facials · exfoliation · skin treatments")}</figcaption></figure><div className="eb-editorial-menu-list"><a href="/services/#skincare"><span className="eb-menu-index">{t("01")}</span><div><h3>{t("Advanced skincare")}</h3><p>{t("Facials, microdermabrasion, LED light therapy and more.")}</p><span>{t("From $")}{t(Math.min(...skin.map(s => s.priceUsd)))}</span></div><ArrowUpRight aria-hidden="true" size={24}/></a><a href="/services/#makeup"><span className="eb-menu-index">{t("02")}</span><div><h3>{t("Permanent makeup")}</h3><p>{t("Brow color and hair-stroke detailing, eyeliner and lips.")}</p><span>{t("From $")}{t(Math.min(...makeup.map(s => s.priceUsd)))}</span></div><ArrowUpRight aria-hidden="true" size={24}/></a><p className="eb-editorial-menu-note">{t("See all ")}{t(c.services.length)}{t(" treatments and current prices on the menu.")}</p></div></div>
    </section>
    <section className="eb-editorial-visit"><div><p>{t("Visit Ebrows Artistry")}</p><h2>{t("Find us")}<br/>{t("on ")}<em>{t("Bolsa Avenue.")}</em></h2></div><div className="eb-editorial-visit-details"><address>{t(c.streetAddress)}<br/>{t(c.city)}{t(", ")}{t(c.region)} {t(c.postalCode)}</address><p>{t("Inside ")}{t(c.locatedIn)}<br/>{t("Monday–Saturday, 9:30 AM–6 PM")}</p><div><a href={c.mapUrl} className="eb-text-link">{t("Get directions ")}<ArrowUpRight size={18} aria-hidden="true"/></a><a href={`tel:${c.phone}`}>{t(c.phoneDisplay)}</a></div></div></section>
    <AppointmentFAQ config={c}/>
  </>;
}

export function AppointmentFAQ({ config }) {
  const { t } = useLanguage();
  if (!config.appointmentFaqs?.length) return null;
  return <section className="eb-faq eb-section" aria-labelledby="faq-title"><div className="reveal"><p className="eb-eyebrow">{t("Questions")}</p><h2 id="faq-title">{t("Before your appointment.")}</h2><a className="eb-text-link" href={`tel:${config.phone}`}>{t("Call ")}{t(config.phoneDisplay)}<ArrowUpRight size={17} aria-hidden="true"/></a></div><div className="eb-faq-list">{config.appointmentFaqs.map((item, i) => <details key={item.question} className="reveal" style={{'--i': i + 1}}><summary>{t(item.question)}<Plus size={18} strokeWidth={1.3} aria-hidden="true"/></summary><p>{t(item.answer)}</p></details>)}</div></section>;
}

function TreatmentGallery({ gallery }) {
  const { t } = useLanguage();
  if (!gallery?.items?.length) return null;
  return <section className="eb-treatment-gallery eb-section" id="treatment-gallery" aria-labelledby="gallery-title">
    <header className="eb-gallery-heading reveal"><div><p className="eb-eyebrow">{t("Photo gallery")}</p><h2 id="gallery-title">{t(gallery.title)}</h2></div><p>{t(gallery.description)}</p></header>
    <div className="eb-gallery-grid">{gallery.items.map((item, i) => <figure className={`eb-gallery-item eb-gallery-${item.tone || 'sand'} reveal`} style={{'--i': i}} key={item.id}>
      <div className="eb-gallery-frame">{item.photo?.src ? <img src={item.photo.src} alt={t(item.photo.alt)} width={item.photo.width} height={item.photo.height} loading="lazy"/> : <div className="eb-gallery-placeholder"><Images size={34} strokeWidth={1} aria-hidden="true"/><span>{t("Photo coming soon")}</span></div>}</div>
      <figcaption><span>{t(item.label)}</span><span className="eb-gallery-index" aria-hidden="true">{t(String(i + 1).padStart(2, '0'))}</span></figcaption>
    </figure>)}</div>
  </section>;
}

export function CalmServices({ config: c }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('All treatments');
  useEffect(() => {
    const update = () => setFilter(categories.find(category => `#${categoryAnchor(category)}` === location.hash) || 'All treatments');
    update(); window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const count = c.services.filter(s => filter === 'All treatments' || s.category === filter).length;
  return <><header className="eb-page-heading"><p className="eb-eyebrow eb-load-rise">{t("Services & prices")}</p><h1 className="eb-load-rise" style={{'--i': 1}}>{t("Find your treatment.")}</h1><div className="eb-page-intro eb-load-rise" style={{'--i': 2}}><p>{t("Brows, eyeliner, lip color and skincare. Browse the menu, then request a day that suits you.")}</p></div></header><section className="eb-calm-menu eb-section"><div className="eb-menu-toolbar"><div className="eb-filter-row" role="group" aria-label={t("Treatment categories")}>{['All treatments', ...categories].map(item => <button type="button" key={item} aria-pressed={filter === item} className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>{t(item)}</button>)}</div><div className="eb-menu-meta"><span className="eb-menu-count" role="status">{t(count)}{t(" treatments")}</span>{c.treatmentGallery?.items?.length > 0 && <a className="eb-gallery-jump" href="#treatment-gallery">{t("Photo gallery ")}<ArrowRight size={16} aria-hidden="true"/></a>}</div></div>{categories.filter(category => filter === 'All treatments' || filter === category).map((category) => <section className="eb-calm-service-group" key={category} id={categoryAnchor(category)}><header className="reveal"><h2>{t(category)}</h2><p>{t(category === 'Advanced Skincare' ? 'Facials & skin treatments' : 'Brows, eyeliner & lips')}</p></header><div className="eb-calm-service-grid">{c.services.filter(s => s.category === category).map((service, i) => <article className="eb-calm-service-card reveal" style={{'--i': i % 3}} key={service.id}><h3>{t(service.name)}</h3><p>{t(service.description)}</p><div><span>{t(service.startingAt ? 'From ' : '')}<strong>{t("$")}{t(service.priceUsd)}</strong></span><a href={`/book/?treatment=${encodeURIComponent(service.id)}`} aria-label={t(`Request ${service.name}`)}>{t("Request")}<ArrowUpRight size={17} aria-hidden="true"/></a></div></article>)}</div></section>)}<div className="eb-calm-menu-help reveal"><div><h2>{t("Not sure where to start?")}</h2><p>{t("Call to talk through the options. Prices marked “From” vary by treatment.")}</p></div><a className="eb-text-link" href={`tel:${c.phone}`}><Phone size={17} aria-hidden="true"/>{t(c.phoneDisplay)}</a></div></section><TreatmentGallery gallery={c.treatmentGallery}/></>;
}
