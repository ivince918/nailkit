import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Phone, Plus } from 'lucide-react';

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
    <div className="eb-editorial-photo"><Photo photo={c.photos[c.homepage.heroPhoto]} priority sizes="(max-width: 700px) 100vw, 65vw"/></div>
    <div className="eb-editorial-copy"><p className="eb-hero-location">Westminster, California</p><h1 id="home-title">Skin care.<br/><em>Brow artistry.</em></h1><p>Facials and permanent makeup<br/>by Truc Le.</p><a className="eb-button" href="/book/">Request an appointment</a></div>
    <div className="eb-hero-bottom"><a href="/services/">Treatments & prices <ArrowRight size={18} aria-hidden="true"/></a><span>At Bolsa Mini Mall<br/>Mon–Sat · 9:30 AM–6 PM</span></div>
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
  return <section className="eb-faq eb-section" aria-labelledby="faq-title"><div><p className="eb-eyebrow">Questions</p><h2 id="faq-title">Before your appointment.</h2><a className="eb-text-link" href={`tel:${config.phone}`}>Call {config.phoneDisplay}<ArrowUpRight size={17} aria-hidden="true"/></a></div><div className="eb-faq-list">{config.appointmentFaqs.map(item => <details key={item.question}><summary>{item.question}<Plus size={18} strokeWidth={1.3} aria-hidden="true"/></summary><p>{item.answer}</p></details>)}</div></section>;
}

export function CalmServices({ config: c }) {
  const categories = ['Advanced Skincare', 'Permanent Makeup'];
  const [filter, setFilter] = useState('All treatments');
  useEffect(() => {
    const update = () => setFilter(location.hash === '#skincare' ? categories[0] : location.hash === '#makeup' ? categories[1] : 'All treatments');
    update(); window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const count = c.services.filter(s => filter === 'All treatments' || s.category === filter).length;
  return <><header className="eb-page-heading"><p className="eb-eyebrow">Services & prices</p><h1>Find your treatment.</h1><div className="eb-page-intro"><p>Skincare, brows, eyeliner and lip color. Browse the menu, then request a day that suits you.</p></div></header><section className="eb-calm-menu eb-section"><div className="eb-menu-toolbar"><div className="eb-filter-row" role="group" aria-label="Treatment categories">{['All treatments', ...categories].map(item => <button type="button" key={item} aria-pressed={filter === item} className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div><span className="eb-menu-count" role="status">{count} treatments</span></div>{categories.filter(category => filter === 'All treatments' || filter === category).map((category) => <section className="eb-calm-service-group" key={category} id={category === categories[0] ? 'skincare' : 'makeup'}><header><h2>{category}</h2><p>{category === categories[0] ? 'Facials & skin treatments' : 'Brows, eyeliner & lips'}</p></header><div className="eb-calm-service-grid">{c.services.filter(s => s.category === category).map(service => <article className="eb-calm-service-card" key={service.id}><h3>{service.name}</h3><p>{service.description}</p><div><span>{service.startingAt ? 'From ' : ''}<strong>${service.priceUsd}</strong></span><a href={`/book/?treatment=${encodeURIComponent(service.id)}`} aria-label={`Request ${service.name}`}>Request<ArrowUpRight size={17} aria-hidden="true"/></a></div></article>)}</div></section>)}<div className="eb-calm-menu-help"><div><h2>Not sure where to start?</h2><p>Call to talk through the options. Prices marked “From” vary by treatment.</p></div><a className="eb-text-link" href={`tel:${c.phone}`}><Phone size={17} aria-hidden="true"/>{c.phoneDisplay}</a></div></section></>;
}
