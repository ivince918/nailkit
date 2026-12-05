import { useLanguage, LanguageProvider, LanguageSwitch } from './Language.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, MapPin, Menu, Phone, X, CheckCircle2, CircleHelp, ExternalLink, ArrowUpRight, ArrowRight, Images } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal.js';
import { dateLabel as formatDateLabel, localToday, validRequestDate } from './requests.mjs';
import { api } from './api.js';
import StaffDashboard from './StaffDashboard.jsx';
import './esthetics.css';
import './landing.css';
import './landing-polish.css';
import './inner-pages.css';
import './calm-luminous.css';
import './sunlit-editorial.css';
import './review-fixes.css';
import './brand.css';
import './editorial-spa.css';
import './language.css';
import { CalmHero, CalmServices, AppointmentFAQ, ArtistIntro, categories, categoryAnchor, fromPrice } from './CalmDesign.jsx';

const hostedPreview = import.meta.env.VITE_HOSTED_PREVIEW === 'true';

const money = service => `${service.startingAt ? 'From ' : ''}$${service.priceUsd}`;
const serviceLink = service => `/book/?treatment=${encodeURIComponent(service.id)}`;
const statusText = { pending: 'Needs review', contacted: 'Contacted', confirmed: 'Confirmed', cancelled: 'Cancelled' };
const BOOK_LABEL = 'Request an appointment';

function Photo({ photo, priority = false, className = '', sizes = '(max-width: 760px) 100vw, 50vw' }) {
  const { t } = useLanguage();
  return <img className={className} src={photo.src} srcSet={`${photo.small} 720w, ${photo.src} ${photo.width}w`} sizes={sizes} width={photo.width} height={photo.height} alt={t(photo.alt)} loading={priority ? 'eager' : 'lazy'} fetchpriority={priority ? 'high' : 'auto'} />;
}
function Brand({ config }) {
  const { t } = useLanguage();
  if (config.brand) return <a className="eb-brand eb-brand-lockup" href="/" aria-label={t(`${config.name} home`)}><img src={config.brand.mark} width="80" height="80" alt={t("")}/><span className="eb-wordmark"><span className="eb-wordmark-name">{t(config.brand.wordmark)}</span><span className="eb-wordmark-caption"><span>{t(config.brand.descriptor)}</span><span>{t(config.brand.signature)}</span></span></span></a>;
  return <a className="eb-brand" href="/" aria-label={t(`${config.name} home`)}><span>{t(config.shortName)}</span><small>{t(config.byline)}</small></a>;
}
function ButtonLink({ children, href = '/book/', secondary = false, className = '' }) {
  const { t } = useLanguage();
  return <a href={href} className={`eb-button ${secondary ? 'eb-button-outline' : ''} ${className}`}>{t(children)}</a>;
}
function PageHeading({ eyebrow, title, children }) {
  const { t } = useLanguage();
  return <header className="eb-page-heading"><p className="eb-eyebrow eb-load-rise">{t(eyebrow)}</p><h1 className="eb-load-rise" style={{'--i': 1}}>{t(title)}</h1>{children && <div className="eb-page-intro eb-load-rise" style={{'--i': 2}}>{t(children)}</div>}</header>;
}
function Header({ config, page, homeVariant }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = e => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  const editorial = config.appearance?.typography === 'editorial-spa' && (page !== 'home' || homeVariant === 'olive');
  if (editorial) return <header className="eb-header eb-spa-header">
    <Brand config={config}/>
    <nav aria-label={t("Main navigation")} id="main-navigation" className={open ? 'is-open' : ''}>
      <div className="eb-nav-links"><a href="/" aria-current={page === 'home' ? 'page' : undefined}>{t("Home")}</a><a href="/services/" aria-current={page === 'services' ? 'page' : undefined}>{t("Treatments")}</a><a href="/about/" aria-current={page === 'about' ? 'page' : undefined}>{t("About")}</a>{config.clientResults?.length > 0 && <a href="/results/" aria-current={page === 'results' ? 'page' : undefined}>{t("Results")}</a>}</div>
      <div className="eb-nav-actions"><LanguageSwitch/><a href="/contact/" aria-current={page === 'contact' ? 'page' : undefined}>{t("Visit")}</a><ButtonLink className="eb-nav-book">{t(BOOK_LABEL)}</ButtonLink></div>
    </nav>
    <a className="eb-header-call" href={`tel:${config.phone}`} aria-label={t(`Call ${config.phoneDisplay}`)}><Phone size={20} aria-hidden="true"/></a>
    <button ref={toggle} className="eb-menu-toggle" type="button" aria-label={t(open ? 'Close navigation' : 'Open navigation')} aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={23}/> : <Menu size={23}/>}</button>
  </header>;
  // Results stays reachable by URL but leaves the menus until real client photos exist.
  const nav = [['services', 'Treatments'], ['about', 'About'], ...(config.clientResults?.length ? [['results', 'Results']] : []), ['contact', 'Visit']];
  return <>{(page === 'home' && homeVariant === 'espresso') && <div className="eb-topline"><span>{t("Westminster, California")}</span><a href={`tel:${config.phone}`}>{t(config.phoneDisplay)}</a></div>}<header className="eb-header"><Brand config={config} />{config.brand?.specialties && <div className="eb-brand-specialties" aria-hidden="true">{config.brand.specialties.map(line => <span key={line}>{t(line)}</span>)}</div>}<nav aria-label={t("Main navigation")} id="main-navigation" className={open ? 'is-open' : ''}>{nav.map(([route,label]) => <a key={route} aria-current={page === route ? 'page' : undefined} href={`/${route}/`}>{t(label)}</a>)}<ButtonLink className="eb-nav-book">{t(BOOK_LABEL)}</ButtonLink><LanguageSwitch/></nav><a className="eb-header-call" href={`tel:${config.phone}`} aria-label={t(`Call ${config.phoneDisplay}`)}><Phone size={20} aria-hidden="true"/></a><button ref={toggle} className="eb-menu-toggle" type="button" aria-label={t(open ? 'Close navigation' : 'Open navigation')} aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={23}/> : <Menu size={23}/>}</button></header></>;
}
function Footer({ config }) {
  const { t } = useLanguage();
  return <footer className="eb-footer"><div className="eb-footer-main"><div><Brand config={config}/><p>{t("Brows, permanent makeup and skincare in Westminster, California.")}</p></div><nav aria-label={t("Footer navigation")}><a href="/services/">{t("Services & prices")}</a><a href="/about/">{t("About")}</a>{config.clientResults?.length ? <a href="/results/">{t("Client results")}</a> : null}{config.artist?.instagram && <a href={config.artist.instagram} target="_blank" rel="noreferrer">{t("Instagram")}</a>}<a href="/book/">{t(BOOK_LABEL)}</a></nav><div><h2>{t("Come by")}</h2><p>{t(config.streetAddress)}<br/>{t(config.city)}{t(", ")}{t(config.region)} {t(config.postalCode)}</p><a href={config.mapUrl} target="_blank" rel="noreferrer">{t("Get directions ")}<ExternalLink size={13} aria-hidden="true"/></a></div><div><h2>{t("Get in touch")}</h2><a href={`tel:${config.phone}`}>{t(config.phoneDisplay)}</a><p>{t("Mon–Sat · 9:30 AM–6 PM")}<br/>{t("Sunday · Closed")}</p></div></div><div className="eb-footer-bottom"><span>{t("© ")}{t(new Date().getFullYear())} {t(config.shortName)}</span><a href="/privacy/#photography">{t("Editorial photography · not client results")}</a><a href="/privacy/">{t("Privacy")}</a>{!hostedPreview && <a href="/staff/">{t("Staff sign-in")}</a>}</div></footer>;
}
function VisitStrip({ config }) {
  const { t } = useLanguage();
  return <div className="eb-visit-strip"><span><MapPin size={18} aria-hidden="true"/>{t("Bolsa Mini Mall, Westminster")}</span><span><Clock3 size={18} aria-hidden="true"/>{t("Mon–Sat · 9:30 AM–6 PM")}</span><a href={`tel:${config.phone}`}><Phone size={18} aria-hidden="true"/>{t(config.phoneDisplay)}</a></div>;
}
function CTA({ config }) {
  const { t } = useLanguage();
  return <section className="eb-cta"><div className="reveal"><p className="eb-eyebrow">{t("Your next visit")}</p><h2>{t("Let’s find a day")}<br/>{t("that works for you.")}</h2></div><div><p>{t("Choose your treatment and preferred date.")}<br/>{t("We’ll contact you to arrange a time.")}</p><ButtonLink>{t(BOOK_LABEL)}</ButtonLink><a className="eb-text-link" href={`tel:${config.phone}`}>{t("Or call ")}{t(config.phoneDisplay)}</a></div></section>;
}
function Home({ config: c, homeVariant }) {
  const { t } = useLanguage();
  const content = c.homepage;
  const calm = c.appearance?.direction === 'calm-luminous' && homeVariant === 'olive';
  const polished = homeVariant === 'olive' && content.visualEnhancements !== false;
  const reveal = polished ? ' reveal eb-home-reveal' : '';
  const skincarePrice = fromPrice(c, 'Advanced Skincare');
  const makeupPrice = fromPrice(c, 'Permanent Makeup');
  return <>
    {calm ? <CalmHero config={c} Photo={Photo}/> : <section className="eb-cover" aria-labelledby="home-title">
      <div className="eb-cover-photo"><Photo photo={c.photos[content.heroPhoto]} priority sizes="100vw" /></div>
      <div className="eb-cover-shade" aria-hidden="true" />
      {polished && <><div className="eb-cover-light" aria-hidden="true"/><svg className="eb-portrait-lines" viewBox="0 0 600 760" fill="none" aria-hidden="true" focusable="false"><path d="M640 24H336C174 24 50 153 50 320V800"/><path d="M640 47H338C190 47 74 166 74 320V800"/></svg></>}
      <div className="eb-cover-content">
        <p className="eb-eyebrow">{t(content.eyebrow)}</p>
        <h1 id="home-title">{polished?<><span className="eb-title-line">{t(content.headline[0])}</span><span className="eb-title-line">{t(content.headline[1])}</span></>:<>{t(content.headline[0])}<br/><span>{t(content.headline[1])}</span></>}</h1>
        <p className="eb-cover-description">{t(content.description)}</p>
        <div className="eb-cover-actions">
          <ButtonLink>{t(BOOK_LABEL)} <ArrowUpRight size={19} aria-hidden="true"/></ButtonLink>
          <a className="eb-cover-menu" href="/services/">{t("Services & prices ")}<ArrowRight size={18} aria-hidden="true"/></a>
        </div>
        <p className="eb-cover-note">{t("Choose a day. Our staff will arrange a time with you.")}</p>
      </div>
      {polished && <a className="eb-cover-explore" href="#treatments"><span className="eb-explore-icon"><ArrowRight size={17} aria-hidden="true"/></span>{t("Explore treatments")}</a>}
      {homeVariant === 'espresso' && <div className="eb-cover-bottom">
        <a href="/services/#skincare"><span className="eb-cover-number">{t("01")}</span><span>{t("Advanced skincare")}<small>{t("Facials & skin treatments · from $")}{t(skincarePrice)}</small></span><ArrowUpRight size={23} aria-hidden="true"/></a>
        <a href="/services/#makeup"><span className="eb-cover-number">{t("02")}</span><span>{t("Permanent makeup")}<small>{t("Brows, eyeliner & lips · from $")}{t(makeupPrice)}</small></span><ArrowUpRight size={23} aria-hidden="true"/></a>
        <div className="eb-cover-location"><MapPin size={20} aria-hidden="true"/><span>{t(c.locatedIn)}<small>{t(c.city)}{t(", ")}{t(c.region)}</small></span></div>
      </div>}
    </section>}
    <section id="treatments" className="eb-treatment-edit eb-section" aria-labelledby="treatments-title">
      <div className={`eb-edit-heading${reveal}`}><div><p className="eb-eyebrow">{t("The treatment menu")}</p><h2 id="treatments-title">{t(content.treatmentsHeading)}</h2></div><a href="/services/" className="eb-text-link">{t("View all treatments ")}<ArrowUpRight size={18} aria-hidden="true"/></a></div>
      <div className="eb-treatment-pair">
        <a className={`eb-treatment-tile eb-brow-tile${reveal}`} href="/services/#makeup">
          <Photo photo={c.photos.brows}/>
          <div className="eb-tile-top"><span>{t("01 / Brows & PMU")}</span><span className="eb-tile-price">{t("From $")}{t(makeupPrice)}</span></div>
          <div className="eb-tile-bottom"><div><h3>{t("Permanent makeup")}</h3><p>{t("3D hair-stroke brows, eyeliner & lip color")}</p></div><span className="eb-tile-arrow"><ArrowUpRight size={25} aria-hidden="true"/></span></div>
        </a>
        <a className={`eb-treatment-tile eb-skin-tile${reveal}`} style={{"--i": 1}} href="/services/#skincare">
          <Photo photo={c.photos.facial}/>
          <div className="eb-tile-top"><span>{t("02 / Skin")}</span><span className="eb-tile-price">{t("From $")}{t(skincarePrice)}</span></div>
          <div className="eb-tile-bottom"><div><h3>{t("Advanced skincare")}</h3><p>{t("Facials, exfoliation & skin treatments")}</p></div><span className="eb-tile-arrow"><ArrowUpRight size={25} aria-hidden="true"/></span></div>
        </a>
      </div>
      <p className="eb-menu-footnote">{t("All treatments and current prices are on the menu. Unsure what to choose? ")}<a href={`tel:${c.phone}`}>{t("Give us a call.")}</a></p>
    </section>
    <ArtistIntro config={c}/>
    <section className="eb-studio-edit">
      <div className={`eb-studio-image${reveal}`}><Photo photo={c.photos.skin}/></div>
      <div className={`eb-studio-copy${reveal}`}><p className="eb-eyebrow">{t(c.name)}</p><h2>{t(content.studioHeading)}</h2><p>{t(content.studioDescription)}</p><div className="eb-studio-address"><MapPin size={21} aria-hidden="true"/><span>{t(c.streetAddress)}<br/>{t(c.city)}{t(", ")}{t(c.region)} {t(c.postalCode)}</span></div><a className="eb-text-link" href="/contact/">{t("Plan your visit ")}<ArrowUpRight size={19} aria-hidden="true"/></a></div>
    </section>
    <section className="eb-visit-edit eb-section">
      <div className={reveal.trim()}><p className="eb-eyebrow">{t("Appointments, made simple")}</p><h2>{t("A treatment.")}<br/>{t("A day that suits you.")}</h2><p>{t("Request a preferred date. Staff will contact you to arrange a time and confirm your appointment.")}</p><ButtonLink>{t(BOOK_LABEL)} <ArrowUpRight size={19} aria-hidden="true"/></ButtonLink></div>
      <ol className="eb-visit-steps"><li className={reveal.trim()}><span>{t("01")}</span><div><h3>{t("Find your treatment")}</h3><p>{t("Browse the full menu, with prices listed.")}</p></div></li><li className={reveal.trim()}><span>{t("02")}</span><div><h3>{t("Choose a preferred day")}</h3><p>{t("Monday through Saturday. No online payment.")}</p></div></li><li className={reveal.trim()}><span>{t("03")}</span><div><h3>{t("We’ll confirm with you")}</h3><p>{t("Your request is reviewed by staff before an appointment is confirmed.")}</p></div></li></ol>
    </section>
    {calm && <AppointmentFAQ config={c}/>}
  </>;
}
function Services({ config: c }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('All treatments');
  useEffect(() => { const match = categories.find(category => `#${categoryAnchor(category)}` === location.hash); if (match) setFilter(match); }, []);
  const visibleCategories = categories.filter(category => filter === 'All treatments' || category === filter);
  const count = c.services.filter(service => filter === 'All treatments' || service.category === filter).length;
  return <><PageHeading eyebrow={t("Services & prices")} title={t("Find your treatment.")}><p>{t("Skincare, brows, eyeliner and lip color. Explore the menu, then choose a preferred day for your visit.")}</p></PageHeading>
    <section className="eb-menu-section eb-section">
      <div className="eb-menu-toolbar"><div className="eb-filter-row" role="group" aria-label={t("Treatment categories")}>{['All treatments', ...categories].map(item => <button key={item} type="button" className={filter === item ? 'is-active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{t(item)}</button>)}</div><span className="eb-menu-count" role="status">{t(count)}{t(" treatments")}</span></div>
      <div className="eb-menu-layout"><aside><div className="eb-menu-photo"><Photo photo={filter === 'Advanced Skincare' ? c.photos.facial : c.photos.brows}/></div><div className="eb-menu-help"><p className="eb-eyebrow">{t("A little guidance")}</p><h2>{t("Not sure where to start?")}</h2><p>{t("Call to talk through the options. Prices marked “From” vary by treatment.")}</p><a href={`tel:${c.phone}`} className="eb-text-link"><Phone size={16} aria-hidden="true"/>{t(c.phoneDisplay)}</a></div></aside>
        <div>{visibleCategories.map(category => <section key={category} id={categoryAnchor(category)} className="eb-menu-group"><header className="eb-menu-group-heading"><p className="eb-eyebrow">{t(category === 'Advanced Skincare' ? 'Facials & skin treatments' : 'Brows, eyeliner & lips')}</p><h2>{t(category)}</h2></header>{c.services.filter(s => s.category === category).map(service => <div className="eb-service-row" key={service.id}><div><h3>{t(service.name)}</h3><p>{t(service.description)}</p></div><div className="eb-service-action"><span>{t(money(service))}</span><a href={serviceLink(service)} aria-label={t(`Request ${service.name}`)}>{t("Request ")}<ArrowUpRight size={15} aria-hidden="true"/></a></div></div>)}</section>)}</div>
      </div>
    </section><CTA config={c}/></>;
}
function About({ config: c }) {
  const { t } = useLanguage();
  return <><PageHeading eyebrow={t("About the studio")} title={<>{t(c.shortName)}<span className="eb-heading-byline">{t(c.byline)}</span></>}><p>{t("Brows, permanent makeup and advanced skincare at Bolsa Mini Mall in Westminster.")}</p></PageHeading>
    <ArtistIntro config={c}/>
    <section className="eb-about-detail eb-section"><div className="eb-about-portrait reveal"><div className="eb-about-photo-placeholder" role="img" aria-label={t("Photo placeholder")}><Images size={38} strokeWidth={1} aria-hidden="true"/><p>{t("Photo placeholder")}</p></div></div><div className="eb-about-copy-inner reveal"><p className="eb-eyebrow">{t("Brows, lips & skin")}</p><h2>{t("Care for brows,")}<br/>{t("lips and skin.")}</h2><p>{t("Permanent makeup for brows, eyeliner and lips, alongside facials, microdermabrasion, LED light therapy and other skincare treatments.")}</p><p>{t("Choose a treatment and a preferred day. Staff will contact you to agree on a time before confirming your appointment.")}</p><div className="eb-about-facts"><div><MapPin size={20} aria-hidden="true"/><span>{t(c.locatedIn)}<small>{t(c.streetAddress)}{t(", ")}{t(c.city)}</small></span></div><div><Clock3 size={20} aria-hidden="true"/><span>{t("Monday–Saturday")}<small>{t("9:30 AM–6 PM · Sunday closed")}</small></span></div></div><ButtonLink href="/services/">{t("View services & prices ")}<ArrowUpRight size={17} aria-hidden="true"/></ButtonLink></div></section><CTA config={c}/></>;
}
function Results({ config: c }) {
  const { t } = useLanguage();
  return <><PageHeading eyebrow={t("Client results")} title={t("A closer look before you decide.")}><p>{t("Have a result in mind? Talk to us about the treatment and ask to see examples.")}</p></PageHeading><section className="eb-results-empty eb-section"><div className="eb-results-placeholder reveal"><div className="eb-empty-frame" aria-hidden="true"><Images size={44} strokeWidth={1}/></div><p className="eb-eyebrow">{t("Client photo gallery")}</p><p>{t("Photos haven’t been added yet.")}</p></div><div className="reveal"><p className="eb-eyebrow">{t("Ask about the work")}</p><h2>{t("Let’s talk about")}<br/>{t("what you’re looking for.")}</h2><p>{t("Client before-and-after photos aren’t available on this website yet. Call to ask about examples and discuss your treatment.")}</p><div className="eb-results-disclosure"><CircleHelp size={18} aria-hidden="true"/><p>{t("The photographs elsewhere on this site are illustrative. They do not show client results.")}</p></div><ButtonLink href={`tel:${c.phone}`}><Phone size={17} aria-hidden="true"/>{t("Call ")}{t(c.phoneDisplay)}</ButtonLink></div></section><CTA config={c}/></>;
}
function Contact({ config: c }) {
  const { t } = useLanguage();
  return <><PageHeading eyebrow={t("Visit us")} title={t("Find us on Bolsa Avenue.")}><p>{t("Inside ")}{t(c.locatedIn)}{t(", ")}{t(c.city)}{t(". Stop by Monday through Saturday, or call to plan your visit.")}</p></PageHeading><section className="eb-contact-layout eb-section"><div className="eb-address-panel reveal"><span className="eb-address-icon"><MapPin size={28} strokeWidth={1.4} aria-hidden="true"/></span><p className="eb-eyebrow">{t(c.locatedIn)}</p><h2>{t(c.shortName)}<small>{t(c.byline)}</small></h2><address>{t(c.streetAddress)}<br/>{t(c.city)}{t(", ")}{t(c.region)} {t(c.postalCode)}</address><ButtonLink href={c.mapUrl}>{t("Get directions ")}<ArrowUpRight size={17} aria-hidden="true"/></ButtonLink><p className="eb-address-caption">{t("Opens in Google Maps")}</p></div><div className="eb-contact-details"><section className="reveal" style={{'--i': 1}}><p className="eb-eyebrow">{t("Call us")}</p><a className="eb-large-phone" href={`tel:${c.phone}`}>{t(c.phoneDisplay)}</a><p>{t("Questions about treatments or an appointment? Give us a call during opening hours.")}</p></section><section className="reveal" style={{'--i': 2}}><p className="eb-eyebrow">{t("Opening hours")}</p><dl className="eb-hours"><div><dt>{t("Monday–Saturday")}</dt><dd>{t("9:30 AM–6:00 PM")}</dd></div><div><dt>{t("Sunday")}</dt><dd>{t("Closed")}</dd></div></dl></section><section className="reveal" style={{'--i': 3}}><p className="eb-eyebrow">{t("Plan ahead")}</p><p>{t("Request a preferred day online. Staff will arrange a time and confirm with you.")}</p><a className="eb-text-link" href="/book/">{t("Request an appointment ")}<ArrowUpRight size={17} aria-hidden="true"/></a></section></div></section></>;
}
function Calendar({ config, value, onChange, error }) {
  const { t, locale } = useLanguage();
  const dateLabel = (value, options = {}) => formatDateLabel(value, options, locale);
  const today = localToday(config.timezone);
  // Late in a month, open on the next one so visitors don't land on a grid of disabled days.
  const [month, setMonth] = useState(() => {
    const anchor = new Date(`${value || today}T12:00:00Z`);
    if (value) return anchor;
    const y = anchor.getUTCFullYear(), mo = anchor.getUTCMonth(), last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    let open = 0;
    for (let d = anchor.getUTCDate(); d <= last; d++) if (validRequestDate(`${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, config)) open++;
    return open < 7 ? new Date(Date.UTC(y, mo + 1, 1, 12)) : anchor;
  });
  const year=month.getUTCFullYear(), m=month.getUTCMonth();
  const start=(new Date(Date.UTC(year,m,1)).getUTCDay()+6)%7;
  const count=new Date(Date.UTC(year,m+1,0)).getUTCDate();
  const monthKey=`${year}-${String(m+1).padStart(2,'0')}`;
  const go=delta=>setMonth(new Date(Date.UTC(year,m+delta,1,12)));
  const prefix=today.slice(0,7);
  const nextYear=new Date(`${today}T12:00:00Z`);nextYear.setUTCFullYear(nextYear.getUTCFullYear()+1);
  return <div className={`eb-calendar ${error?'has-error':''}`} role="group" aria-labelledby="date-title" aria-describedby="date-help date-error"><div className="eb-calendar-top"><button type="button" aria-label={t("Previous month")} disabled={monthKey<=prefix} onClick={()=>go(-1)}><ChevronLeft size={18}/></button><strong aria-live="polite">{t(new Intl.DateTimeFormat(locale,{month:'long',year:'numeric',timeZone:'UTC'}).format(month))}</strong><button type="button" aria-label={t("Next month")} disabled={monthKey>=nextYear.toISOString().slice(0,7)} onClick={()=>go(1)}><ChevronRight size={18}/></button></div><div className="eb-calendar-grid">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=><span className="eb-weekday" key={day} aria-hidden="true">{locale === 'vi-VN' ? ['T2','T3','T4','T5','T6','T7','CN'][['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(day)] : day[0]}</span>)}{Array.from({length:start},(_,i)=><span key={`blank-${i}`} aria-hidden="true"/>)}{Array.from({length:count},(_,i)=>{const date=`${monthKey}-${String(i+1).padStart(2,'0')}`;return <button key={date} type="button" aria-label={t(dateLabel(date,{weekday:'long'}))} aria-pressed={value===date} disabled={!validRequestDate(date,config)} className={value===date?'is-selected':date===today?'is-today':''} onClick={()=>onChange(date)}>{t(i+1)}</button>;})}</div><p id="date-help" className="eb-calendar-caption">{t("Closed Sundays. Dates are preferences, not confirmed availability.")}</p><p id="date-error" className="eb-field-error">{t(error||'')}</p></div>;
}
function RequestForm({ config: c }) {
  const { t, locale } = useLanguage();
  const dateLabel = (value, options = {}) => formatDateLabel(value, options, locale);
  const preselect=new URLSearchParams(location.search).get('treatment');
  const [form,setForm]=useState({serviceId:c.services.some(s=>s.id===preselect)?preselect:'',date:'',name:'',phone:'',email:'',contact:'phone',note:'',smsConsent:false,emailConsent:false,website:''});
  const [step,setStep]=useState(1);
  const [errors,setErrors]=useState({});
  const [saved,setSaved]=useState(null);
  const [busy,setBusy]=useState(false);
  const summary=useRef(null);
  const heading=useRef(null);
  const [bookingInfo,setBookingInfo]=useState(null);
  const [connectionError,setConnectionError]=useState('');
  const submitKey=useRef(crypto.randomUUID());
  const loadBookingInfo=()=>api('/booking-info').then(info=>{setBookingInfo(info);setConnectionError('');}).catch(error=>setConnectionError(error.message));
  useEffect(()=>{loadBookingInfo();},[]);
  const service=c.services.find(s=>s.id===form.serviceId);
  const set=(name,value)=>{setForm(old=>({...old,[name]:value}));setErrors(old=>({...old,[name]:null}));};
  useEffect(()=>{if(step>1||saved)heading.current?.focus();},[step,saved]);
  function validateStep() {
    const issues={};
    if(!service)issues.serviceId='Choose a treatment.';
    if(!validRequestDate(form.date,c))issues.date='Choose today or a future day from Monday to Saturday.';
    setErrors(issues);
    if(Object.keys(issues).length){requestAnimationFrame(()=>summary.current?.focus());return false;}
    return true;
  }
  async function submit(e) {
    e.preventDefault();
    if(step===1){if(validateStep())setStep(2);return;}
    if(!validateStep()){setStep(1);return;}
    setBusy(true);
    try {
      if(!bookingInfo)throw new Error('The booking server is unavailable. Try again shortly.');
      const request=await api('/requests',{method:'POST',body:form,key:submitKey.current});
      setSaved(request);
    } catch (e) {setErrors({form:e.message});requestAnimationFrame(()=>summary.current?.focus());}
    finally {setBusy(false);}
  }
  if(saved)return <section className="eb-success"><CheckCircle2 size={42} strokeWidth={1.2} aria-hidden="true"/><p className="eb-eyebrow">{t(saved.demo?'Website test':'Request received')}</p><h2 tabIndex="-1" ref={heading}>{t(saved.demo?'Your test request is saved.':'Your request is received.')}</h2><p>{t(saved.demo?'It’s ready to review in the staff dashboard. The studio has not been contacted, and no email or text was sent.':'Staff will review your preferred date and contact you to arrange a time. Your appointment is not confirmed yet.')}</p><dl><div><dt>{t("Treatment")}</dt><dd>{t(saved.serviceName)}</dd></div><div><dt>{t("Preferred date")}</dt><dd>{t(dateLabel(saved.date))}</dd></div><div><dt>{t("Menu price")}</dt><dd>{t(money(saved))}</dd></div><div><dt>{t("Next step")}</dt><dd>{t("Staff review and appointment confirmation")}</dd></div></dl><div className="eb-button-row">{saved.demo&&<ButtonLink href="/staff/">{t("Open staff dashboard")}</ButtonLink>}<ButtonLink href={`tel:${c.phone}`} secondary>{t("Call for a real appointment")}</ButtonLink></div><p className="eb-small">{t("Reference: ")}{t(saved.id.slice(0,8))}{t(" · Staff confirmation required.")}</p></section>;
  return <form className="eb-book-form" onSubmit={submit}><div className="eb-stepper" aria-label={t(`Step ${step} of 2`)}><span className={step===1?'is-current':'is-complete'}>{t("Treatment & date")}</span><span className="eb-step-line"/><span className={step===2?'is-current':''}>{t("Your details")}</span></div>{bookingInfo?.preview&&<div className="eb-preview-notice"><CircleHelp size={18} aria-hidden="true"/><p><strong>{t("Try the request flow.")}</strong>{t(" Use fictional details. Requests are saved to the shared test database; no email or text is sent.")}</p></div>}{!bookingInfo&&!connectionError&&<p role="status">{t("Connecting to the booking server…")}</p>}{connectionError&&<p className="eb-error-summary" role="alert">{t(connectionError)} <button type="button" className="eb-link-button" onClick={loadBookingInfo}>{t("Retry connection")}</button></p>}{Object.values(errors).some(Boolean)&&<div className="eb-error-summary" ref={summary} tabIndex="-1" role="alert">{Object.values(errors).filter(Boolean).map(error=><p key={error}>{t(error)}</p>)}</div>}
    {step===1?<><div className="eb-field"><label htmlFor="treatment">{t("Choose a treatment")}</label><div className="eb-select-wrap"><select id="treatment" name="treatment" value={form.serviceId} aria-invalid={Boolean(errors.serviceId)} aria-describedby="treatment-error" onChange={e=>set('serviceId',e.target.value)}><option value="">{t("Select a treatment")}</option>{categories.map(category=><optgroup label={t(category)} key={category}>{c.services.filter(s=>s.category===category).map(s=><option key={s.id} value={s.id}>{t(s.name)}{t(" · ")}{t(money(s))}</option>)}</optgroup>)}</select><ChevronDown size={17} aria-hidden="true"/></div><p id="treatment-error" className="eb-field-error">{t(errors.serviceId||'')}</p></div>{service&&<div className="eb-selected-service"><span>{t(service.category)}</span><strong>{t(money(service))}</strong><p>{t(service.description)}</p></div>}<h2 id="date-title" className="eb-field-title">{t("Choose a preferred date")}</h2><Calendar config={c} value={form.date} onChange={value=>set('date',value)} error={errors.date}/><div className="eb-book-next"><span>{t(form.date?dateLabel(form.date,{weekday:'short',year:undefined}):service?'Select a day to continue':'Choose a treatment and a day to continue')}</span><button className={`eb-button${service&&form.date?'':' is-waiting'}`} type="submit">{t("Continue to details")}</button></div></>:<><h2 ref={heading} tabIndex="-1" className="eb-form-title">{t("How can we reach you?")}</h2><div className="eb-request-summary"><div><strong>{t(service?.name)}</strong><span>{t(money(service))}{t(" · ")}{t(dateLabel(form.date))}</span></div><button type="button" onClick={()=>setStep(1)} className="eb-link-button">{t("Change")}</button></div><div className="eb-field"><label htmlFor="request-name">{t("Name")}</label><input required maxLength={100} id="request-name" name="name" autoComplete="name" value={form.name} onChange={e=>set('name',e.target.value)}/></div><div className="eb-field"><label htmlFor="request-phone">{t("Phone number")}</label><input required maxLength={30} id="request-phone" name="phone" type="tel" autoComplete="tel" placeholder={t("(714) 555-0100")} value={form.phone} onChange={e=>set('phone',e.target.value)}/></div><div className="eb-field"><label htmlFor="request-email">{t("Email ")}<span>{t(form.contact==='email'||form.emailConsent?'':'(optional)')}</span></label><input required={form.contact==='email'||form.emailConsent} maxLength={254} id="request-email" name="email" type="email" autoComplete="email" value={form.email} onChange={e=>set('email',e.target.value)}/></div><fieldset className="eb-contact-choice"><legend>{t("Preferred way to reach you")}</legend>{[['phone','Phone'],['email','Email']].map(([value,label])=><label key={value}><input name="contact" type="radio" value={value} checked={form.contact===value} onChange={()=>set('contact',value)}/>{t(label)}</label>)}</fieldset><div className="eb-field"><label htmlFor="request-note">{t("Anything to add? ")}<span>{t("(optional)")}</span></label><textarea id="request-note" name="note" rows={3} maxLength={500} value={form.note} onChange={e=>set('note',e.target.value)} placeholder={t("For example, mornings work best.")}/><p className="eb-small">{t("Please leave out private health information.")}</p></div><fieldset className="eb-book-updates"><legend>{t("Appointment updates ")}<span>{t("(optional)")}</span></legend><label><input type="checkbox" checked={form.emailConsent} onChange={e=>set('emailConsent',e.target.checked)}/>{t("Email me updates about this appointment.")}</label><label><input type="checkbox" checked={form.smsConsent} onChange={e=>set('smsConsent',e.target.checked)}/>{t("Text me updates about this appointment.")}</label><p className="eb-small">{t("Updates cover your request, confirmation, changes and reminders. No marketing. Text frequency varies; message and data rates may apply. Reply STOP to stop texts or HELP for help. You can request an appointment without opting in.")}</p></fieldset><div className="eb-honeypot" aria-hidden="true"><label>{t("Website")}<input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>set('website',e.target.value)}/></label></div><p className="eb-book-policy">{t("An appointment is confirmed only after staff contact you. No payment is collected.")}</p><button className="eb-button eb-full" type="submit" disabled={busy||!bookingInfo}>{t(busy?'Submitting…':bookingInfo?.preview?'Submit test request':'Request appointment')}</button><a href="/privacy/" className="eb-small eb-privacy-link">{t("How your information is used")}</a></>}
  </form>;
}
function Book({ config: c }) {
  const { t } = useLanguage();
  return <><PageHeading eyebrow={t("Appointment request")} title={t("Make time for your next visit.")}><p>{t("Choose a treatment and a preferred day. Staff will contact you to arrange a time. No online payment.")}</p></PageHeading><section className="eb-book-layout eb-section"><aside className="eb-book-aside reveal"><div className="eb-book-photo"><Photo photo={c.photos.brows}/></div><h2>{t("Before you choose a day.")}</h2><ul><li><Check size={17} aria-hidden="true"/>{t("Every request is reviewed by staff.")}</li><li><Check size={17} aria-hidden="true"/>{t("Dates don’t represent live availability.")}</li><li><Check size={17} aria-hidden="true"/>{t("No payment is collected online.")}</li></ul><div className="eb-book-help"><span>{t("Prefer to talk?")}</span><a href={`tel:${c.phone}`}>{t(c.phoneDisplay)}</a><p>{t("Mon–Sat · 9:30 AM–6 PM")}</p></div></aside><RequestForm config={c}/></section></>;
}
function Privacy({ config: c }) {
  const { t } = useLanguage();
  return <><PageHeading eyebrow={t("Your information")} title={t("Requests, updates and privacy.")}><p>{t("How appointment details are used, what’s stored, and how optional updates work.")}</p></PageHeading><nav className="eb-privacy-nav" aria-label={t("Privacy sections")}><a href="#request-details">{t("Request details")}</a><a href="#appointment-updates">{t("Updates")}</a><a href="#staff-access">{t("Staff access")}</a><a href="#photography">{t("Photography")}</a></nav><article className="eb-prose eb-section"><h2>{t("Website test")}</h2><p>{t("This site is being prepared for ")}{t(c.name)}{t(". Use fictional details while testing. Test requests are stored in a private server database and are visible to signed-in staff accounts. They do not contact the studio or send email or text messages. For a real appointment, call ")}<a href={`tel:${c.phone}`}>{t(c.phoneDisplay)}</a>{t(".")}</p><h2 id="request-details">{t("Appointment details")}</h2><p>{t("The request form collects your chosen treatment, preferred date, name, phone number, optional email and note. Staff use these details to review requests, agree on a time and keep appointment history. Please do not include private health information.")}</p><h2 id="appointment-updates">{t("Optional updates")}</h2><p>{t("Email and text updates are optional and limited to appointment requests, confirmations, changes, cancellations and reminders. They do not include marketing. Test mode keeps a message preview in the dashboard instead of sending it. Before live delivery starts, the studio’s sending accounts will need to be connected.")}</p><p>{t("When text delivery is enabled, reply STOP to stop texts or HELP for help. You can also call the studio to ask staff to stop updates. Message and data rates may apply; frequency depends on your appointments.")}</p><h2 id="staff-access">{t("Staff access")}</h2><p>{t("Staff sign in with a password. A session cookie keeps staff signed in for up to eight hours; signing out ends that session. Customer requests are no longer stored in this browser.")}</p><h2>{t("Language preference")}</h2><p>{t("Your language choice is saved in this browser so it carries across pages and future visits. It is not sent to a translation service.")}</p><h2 id="photography">{t("Photography")}</h2><p>{t("These images illustrate skincare and beauty. They do not show the studio, its staff, or results achieved for its clients.")}</p><ul>{Object.entries(c.photos).map(([name,p])=><li key={name}><a href={p.sourceUrl} target="_blank" rel="noreferrer">{t("Photography by ")}{t(p.creator)}</a>{t(" · ")}<a href={p.license || "https://unsplash.com/license"} target="_blank" rel="noreferrer">{t(p.licenseLabel || "Unsplash License")}</a></li>)}</ul>{c.homepage.ambientVideo && <p>{t("Atmospheric water footage from ")}<a href={c.homepage.ambientVideo.sourceUrl} target="_blank" rel="noreferrer">{t("Mixkit")}</a>{t(", used under the ")}<a href={c.homepage.ambientVideo.license} target="_blank" rel="noreferrer">{t("Mixkit Stock Video Free License")}</a>{t(". It does not show the studio.")}</p>}<h2>{t("Before launch")}</h2><p>{t("This test notice will be replaced with the studio’s approved privacy information, including its data-retention and deletion process, before real customer requests are accepted. Online payments are not part of this version.")}</p></article></>;
}
function HostedPreview({ config: c }) {
  const { t } = useLanguage();
  return <><PageHeading eyebrow={t("Website preview")} title={t("Online requests aren’t live yet.")}><p>{t("For an appointment or treatment questions, call ")}{t(c.shortName)}{t(".")}</p></PageHeading><section className="eb-section eb-hosted-preview"><p>{t("This preview doesn’t collect appointment details. The online request form and staff dashboard will be connected before launch.")}</p><div className="eb-button-row"><ButtonLink href={`tel:${c.phone}`}><Phone size={17} aria-hidden="true"/>{t("Call ")}{t(c.phoneDisplay)}</ButtonLink><a className="eb-text-link" href="/services/">{t("View treatments & prices ")}<ArrowUpRight size={17} aria-hidden="true"/></a></div><p>{t("Monday–Saturday · 9:30 AM–6 PM")}</p></section></>;
}
function HostedPrivacy({ config: c }) {
  const { t } = useLanguage();
  return <><PageHeading eyebrow={t("Website preview")} title={t("About this preview.")}><p>{t("This website is being prepared for ")}{t(c.name)}{t(".")}</p></PageHeading><article className="eb-prose eb-section"><h2>{t("Appointments and personal details")}</h2><p>{t("This preview has no active appointment form or staff sign-in. It does not collect or store appointment requests, or send automated emails or texts. For an appointment, call ")}<a href={`tel:${c.phone}`}>{t(c.phoneDisplay)}</a>{t(".")}</p><h2>{t("Website hosting")}</h2><p>{t("Cloudflare serves this website and processes connection information to deliver and protect it. No advertising or analytics scripts have been added to this preview.")}</p><h2>{t("Language preference")}</h2><p>{t("Your language choice is saved in this browser so it carries across pages and future visits. It is not sent to a translation service.")}</p><h2 id="photography">{t("Photography")}</h2><p>{t("These images illustrate skincare and beauty. They do not show the studio, its staff, or client results.")}</p><ul>{Object.entries(c.photos).map(([name,p])=><li key={name}><a href={p.sourceUrl} target="_blank" rel="noreferrer">{t("Photography by ")}{t(p.creator)}</a>{t(" · ")}<a href={p.license || 'https://unsplash.com/license'} target="_blank" rel="noreferrer">{t(p.licenseLabel || 'Unsplash License')}</a></li>)}</ul>{c.homepage.ambientVideo && <p>{t("Atmospheric water footage from ")}<a href={c.homepage.ambientVideo.sourceUrl}>{t("Mixkit")}</a>{t(", used under the ")}<a href={c.homepage.ambientVideo.license}>{t("Mixkit Stock Video Free License")}</a>{t(".")}</p>}</article></>;
}
function LocalizedEstheticsSite({ config, page='home', homeVariant='olive' }) {
  const { t } = useLanguage();
  useScrollReveal();
  const components={home:Home,services:config.appearance?.direction === 'calm-luminous' ? CalmServices : Services,about:About,results:Results,book:Book,contact:Contact,privacy:Privacy};
  const Page=hostedPreview && ['book','staff'].includes(page) ? HostedPreview : hostedPreview && page==='privacy' ? HostedPrivacy : components[page]||Home;
  return <div className={`eb-site ${config.appearance?.typography === 'editorial-spa' && page !== 'staff' && (page !== 'home' || homeVariant === 'olive') ? 'eb-spa' : ''} eb-page-${page} ${config.appearance?.direction === 'calm-luminous' && (page !== 'home' || homeVariant === 'olive') ? 'eb-calm' : ''} ${page !== 'home' ? 'eb-inner' : ''} ${page === 'home' ? `eb-home-${homeVariant}${homeVariant === 'olive' && config.homepage.visualEnhancements !== false ? ' eb-home-polished' : ''}` : ''}`}><a className="eb-skip" href="#main">{t("Skip to content")}</a>{page==='staff'&&!hostedPreview?<StaffDashboard config={config}/>:<><Header config={config} page={page} homeVariant={homeVariant}/><main id="main"><Page config={config} homeVariant={homeVariant}/></main><Footer config={config}/></>}</div>;
}

export default function EstheticsSite(props) {
  return <LanguageProvider config={props.config} staff={props.page === 'staff'}><LocalizedEstheticsSite {...props}/></LanguageProvider>;
}
