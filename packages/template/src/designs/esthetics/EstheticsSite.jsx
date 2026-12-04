import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, MapPin, Menu, Phone, X, CheckCircle2, CircleHelp, ExternalLink, ArrowUpRight, ArrowRight, Images } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal.js';
import { dateLabel, localToday, validRequestDate } from './requests.mjs';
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
import { CalmHero, CalmServices, AppointmentFAQ, ArtistIntro, categories, categoryAnchor, fromPrice } from './CalmDesign.jsx';

const hostedPreview = import.meta.env.VITE_HOSTED_PREVIEW === 'true';

const money = service => `${service.startingAt ? 'From ' : ''}$${service.priceUsd}`;
const serviceLink = service => `/book/?treatment=${encodeURIComponent(service.id)}`;
const statusText = { pending: 'Needs review', contacted: 'Contacted', confirmed: 'Confirmed', cancelled: 'Cancelled' };
const BOOK_LABEL = 'Request an appointment';

function Photo({ photo, priority = false, className = '', sizes = '(max-width: 760px) 100vw, 50vw' }) {
  return <img className={className} src={photo.src} srcSet={`${photo.small} 720w, ${photo.src} ${photo.width}w`} sizes={sizes} width={photo.width} height={photo.height} alt={photo.alt} loading={priority ? 'eager' : 'lazy'} fetchpriority={priority ? 'high' : 'auto'} />;
}
function Brand({ config }) {
  if (config.brand) return <a className="eb-brand eb-brand-lockup" href="/" aria-label={`${config.name} home`}><img src={config.brand.mark} width="80" height="80" alt=""/><span className="eb-wordmark"><span className="eb-wordmark-name">{config.brand.wordmark}</span><span className="eb-wordmark-caption"><span>{config.brand.descriptor}</span><span>{config.brand.signature}</span></span></span></a>;
  return <a className="eb-brand" href="/" aria-label={`${config.name} home`}><span>{config.shortName}</span><small>{config.byline}</small></a>;
}
function ButtonLink({ children, href = '/book/', secondary = false, className = '' }) {
  return <a href={href} className={`eb-button ${secondary ? 'eb-button-outline' : ''} ${className}`}>{children}</a>;
}
function PageHeading({ eyebrow, title, children }) {
  return <header className="eb-page-heading"><p className="eb-eyebrow eb-load-rise">{eyebrow}</p><h1 className="eb-load-rise" style={{'--i': 1}}>{title}</h1>{children && <div className="eb-page-intro eb-load-rise" style={{'--i': 2}}>{children}</div>}</header>;
}
function Header({ config, page, homeVariant }) {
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
    <nav aria-label="Main navigation" id="main-navigation" className={open ? 'is-open' : ''}>
      <div className="eb-nav-links"><a href="/" aria-current={page === 'home' ? 'page' : undefined}>Home</a><a href="/services/" aria-current={page === 'services' ? 'page' : undefined}>Treatments</a><a href="/about/" aria-current={page === 'about' ? 'page' : undefined}>About</a>{config.clientResults?.length > 0 && <a href="/results/" aria-current={page === 'results' ? 'page' : undefined}>Results</a>}</div>
      <div className="eb-nav-actions"><a href="/contact/" aria-current={page === 'contact' ? 'page' : undefined}>Visit</a><ButtonLink className="eb-nav-book">{BOOK_LABEL}</ButtonLink></div>
    </nav>
    <a className="eb-header-call" href={`tel:${config.phone}`} aria-label={`Call ${config.phoneDisplay}`}><Phone size={20} aria-hidden="true"/></a>
    <button ref={toggle} className="eb-menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={23}/> : <Menu size={23}/>}</button>
  </header>;
  // Results stays reachable by URL but leaves the menus until real client photos exist.
  const nav = [['services', 'Treatments'], ['about', 'About'], ...(config.clientResults?.length ? [['results', 'Results']] : []), ['contact', 'Visit']];
  return <>{(page === 'home' && homeVariant === 'espresso') && <div className="eb-topline"><span>Westminster, California</span><a href={`tel:${config.phone}`}>{config.phoneDisplay}</a></div>}<header className="eb-header"><Brand config={config} />{config.brand?.specialties && <div className="eb-brand-specialties" aria-hidden="true">{config.brand.specialties.map(line => <span key={line}>{line}</span>)}</div>}<nav aria-label="Main navigation" id="main-navigation" className={open ? 'is-open' : ''}>{nav.map(([route,label]) => <a key={route} aria-current={page === route ? 'page' : undefined} href={`/${route}/`}>{label}</a>)}<ButtonLink className="eb-nav-book">{BOOK_LABEL}</ButtonLink></nav><a className="eb-header-call" href={`tel:${config.phone}`} aria-label={`Call ${config.phoneDisplay}`}><Phone size={20} aria-hidden="true"/></a><button ref={toggle} className="eb-menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={23}/> : <Menu size={23}/>}</button></header></>;
}
function Footer({ config }) {
  return <footer className="eb-footer"><div className="eb-footer-main"><div><Brand config={config}/><p>Brows, permanent makeup and skincare in Westminster, California.</p></div><nav aria-label="Footer navigation"><a href="/services/">Services & prices</a><a href="/about/">About</a>{config.clientResults?.length ? <a href="/results/">Client results</a> : null}{config.artist?.instagram && <a href={config.artist.instagram} target="_blank" rel="noreferrer">Instagram</a>}<a href="/book/">{BOOK_LABEL}</a></nav><div><h2>Come by</h2><p>{config.streetAddress}<br/>{config.city}, {config.region} {config.postalCode}</p><a href={config.mapUrl} target="_blank" rel="noreferrer">Get directions <ExternalLink size={13} aria-hidden="true"/></a></div><div><h2>Get in touch</h2><a href={`tel:${config.phone}`}>{config.phoneDisplay}</a><p>Mon–Sat · 9:30 AM–6 PM<br/>Sunday · Closed</p></div></div><div className="eb-footer-bottom"><span>© {new Date().getFullYear()} {config.shortName}</span><a href="/privacy/#photography">Editorial photography · not client results</a><a href="/privacy/">Privacy</a>{!hostedPreview && <a href="/staff/">Staff sign-in</a>}</div></footer>;
}
function VisitStrip({ config }) {
  return <div className="eb-visit-strip"><span><MapPin size={18} aria-hidden="true"/>Bolsa Mini Mall, Westminster</span><span><Clock3 size={18} aria-hidden="true"/>Mon–Sat · 9:30 AM–6 PM</span><a href={`tel:${config.phone}`}><Phone size={18} aria-hidden="true"/>{config.phoneDisplay}</a></div>;
}
function CTA({ config }) {
  return <section className="eb-cta"><div className="reveal"><p className="eb-eyebrow">Your next visit</p><h2>Let’s find a day<br/>that works for you.</h2></div><div><p>Choose your treatment and preferred date.<br/>We’ll contact you to arrange a time.</p><ButtonLink>{BOOK_LABEL}</ButtonLink><a className="eb-text-link" href={`tel:${config.phone}`}>Or call {config.phoneDisplay}</a></div></section>;
}
function Home({ config: c, homeVariant }) {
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
        <p className="eb-eyebrow">{content.eyebrow}</p>
        <h1 id="home-title">{polished?<><span className="eb-title-line">{content.headline[0]}</span><span className="eb-title-line">{content.headline[1]}</span></>:<>{content.headline[0]}<br/><span>{content.headline[1]}</span></>}</h1>
        <p className="eb-cover-description">{content.description}</p>
        <div className="eb-cover-actions">
          <ButtonLink>{BOOK_LABEL} <ArrowUpRight size={19} aria-hidden="true"/></ButtonLink>
          <a className="eb-cover-menu" href="/services/">Services & prices <ArrowRight size={18} aria-hidden="true"/></a>
        </div>
        <p className="eb-cover-note">Choose a day. Our staff will arrange a time with you.</p>
      </div>
      {polished && <a className="eb-cover-explore" href="#treatments"><span className="eb-explore-icon"><ArrowRight size={17} aria-hidden="true"/></span>Explore treatments</a>}
      {homeVariant === 'espresso' && <div className="eb-cover-bottom">
        <a href="/services/#skincare"><span className="eb-cover-number">01</span><span>Advanced skincare<small>Facials & skin treatments · from ${skincarePrice}</small></span><ArrowUpRight size={23} aria-hidden="true"/></a>
        <a href="/services/#makeup"><span className="eb-cover-number">02</span><span>Permanent makeup<small>Brows, eyeliner & lips · from ${makeupPrice}</small></span><ArrowUpRight size={23} aria-hidden="true"/></a>
        <div className="eb-cover-location"><MapPin size={20} aria-hidden="true"/><span>{c.locatedIn}<small>{c.city}, {c.region}</small></span></div>
      </div>}
    </section>}
    <section id="treatments" className="eb-treatment-edit eb-section" aria-labelledby="treatments-title">
      <div className={`eb-edit-heading${reveal}`}><div><p className="eb-eyebrow">The treatment menu</p><h2 id="treatments-title">{content.treatmentsHeading}</h2></div><a href="/services/" className="eb-text-link">View all treatments <ArrowUpRight size={18} aria-hidden="true"/></a></div>
      <div className="eb-treatment-pair">
        <a className={`eb-treatment-tile eb-brow-tile${reveal}`} href="/services/#makeup">
          <Photo photo={c.photos.brows}/>
          <div className="eb-tile-top"><span>01 / Brows & PMU</span><span className="eb-tile-price">From ${makeupPrice}</span></div>
          <div className="eb-tile-bottom"><div><h3>Permanent makeup</h3><p>3D hair-stroke brows, eyeliner & lip color</p></div><span className="eb-tile-arrow"><ArrowUpRight size={25} aria-hidden="true"/></span></div>
        </a>
        <a className={`eb-treatment-tile eb-skin-tile${reveal}`} style={{"--i": 1}} href="/services/#skincare">
          <Photo photo={c.photos.facial}/>
          <div className="eb-tile-top"><span>02 / Skin</span><span className="eb-tile-price">From ${skincarePrice}</span></div>
          <div className="eb-tile-bottom"><div><h3>Advanced skincare</h3><p>Facials, exfoliation & skin treatments</p></div><span className="eb-tile-arrow"><ArrowUpRight size={25} aria-hidden="true"/></span></div>
        </a>
      </div>
      <p className="eb-menu-footnote">All treatments and current prices are on the menu. Unsure what to choose? <a href={`tel:${c.phone}`}>Give us a call.</a></p>
    </section>
    <ArtistIntro config={c}/>
    <section className="eb-studio-edit">
      <div className={`eb-studio-image${reveal}`}><Photo photo={c.photos.skin}/></div>
      <div className={`eb-studio-copy${reveal}`}><p className="eb-eyebrow">{c.name}</p><h2>{content.studioHeading}</h2><p>{content.studioDescription}</p><div className="eb-studio-address"><MapPin size={21} aria-hidden="true"/><span>{c.streetAddress}<br/>{c.city}, {c.region} {c.postalCode}</span></div><a className="eb-text-link" href="/contact/">Plan your visit <ArrowUpRight size={19} aria-hidden="true"/></a></div>
    </section>
    <section className="eb-visit-edit eb-section">
      <div className={reveal.trim()}><p className="eb-eyebrow">Appointments, made simple</p><h2>A treatment.<br/>A day that suits you.</h2><p>Request a preferred date. Staff will contact you to arrange a time and confirm your appointment.</p><ButtonLink>{BOOK_LABEL} <ArrowUpRight size={19} aria-hidden="true"/></ButtonLink></div>
      <ol className="eb-visit-steps"><li className={reveal.trim()}><span>01</span><div><h3>Find your treatment</h3><p>Browse the full menu, with prices listed.</p></div></li><li className={reveal.trim()}><span>02</span><div><h3>Choose a preferred day</h3><p>Monday through Saturday. No online payment.</p></div></li><li className={reveal.trim()}><span>03</span><div><h3>We’ll confirm with you</h3><p>Your request is reviewed by staff before an appointment is confirmed.</p></div></li></ol>
    </section>
    {calm && <AppointmentFAQ config={c}/>}
  </>;
}
function Services({ config: c }) {
  const [filter, setFilter] = useState('All treatments');
  useEffect(() => { const match = categories.find(category => `#${categoryAnchor(category)}` === location.hash); if (match) setFilter(match); }, []);
  const visibleCategories = categories.filter(category => filter === 'All treatments' || category === filter);
  const count = c.services.filter(service => filter === 'All treatments' || service.category === filter).length;
  return <><PageHeading eyebrow="Services & prices" title="Find your treatment."><p>Skincare, brows, eyeliner and lip color. Explore the menu, then choose a preferred day for your visit.</p></PageHeading>
    <section className="eb-menu-section eb-section">
      <div className="eb-menu-toolbar"><div className="eb-filter-row" role="group" aria-label="Treatment categories">{['All treatments', ...categories].map(item => <button key={item} type="button" className={filter === item ? 'is-active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div><span className="eb-menu-count" role="status">{count} treatments</span></div>
      <div className="eb-menu-layout"><aside><div className="eb-menu-photo"><Photo photo={filter === 'Advanced Skincare' ? c.photos.facial : c.photos.brows}/></div><div className="eb-menu-help"><p className="eb-eyebrow">A little guidance</p><h2>Not sure where to start?</h2><p>Call to talk through the options. Prices marked “From” vary by treatment.</p><a href={`tel:${c.phone}`} className="eb-text-link"><Phone size={16} aria-hidden="true"/>{c.phoneDisplay}</a></div></aside>
        <div>{visibleCategories.map(category => <section key={category} id={categoryAnchor(category)} className="eb-menu-group"><header className="eb-menu-group-heading"><p className="eb-eyebrow">{category === 'Advanced Skincare' ? 'Facials & skin treatments' : 'Brows, eyeliner & lips'}</p><h2>{category}</h2></header>{c.services.filter(s => s.category === category).map(service => <div className="eb-service-row" key={service.id}><div><h3>{service.name}</h3><p>{service.description}</p></div><div className="eb-service-action"><span>{money(service)}</span><a href={serviceLink(service)} aria-label={`Request ${service.name}`}>Request <ArrowUpRight size={15} aria-hidden="true"/></a></div></div>)}</section>)}</div>
      </div>
    </section><CTA config={c}/></>;
}
function About({ config: c }) {
  return <><PageHeading eyebrow="About the studio" title={<>{c.shortName}<span className="eb-heading-byline">{c.byline}</span></>}><p>Brows, permanent makeup and advanced skincare at Bolsa Mini Mall in Westminster.</p></PageHeading>
    <ArtistIntro config={c}/>
    <section className="eb-about-detail eb-section"><div className="eb-about-portrait reveal"><div className="eb-about-photo-placeholder" role="img" aria-label="Photo placeholder"><Images size={38} strokeWidth={1} aria-hidden="true"/><p>Photo placeholder</p></div></div><div className="eb-about-copy-inner reveal"><p className="eb-eyebrow">Brows, lips & skin</p><h2>Care for brows,<br/>lips and skin.</h2><p>Permanent makeup for brows, eyeliner and lips, alongside facials, microdermabrasion, LED light therapy and other skincare treatments.</p><p>Choose a treatment and a preferred day. Staff will contact you to agree on a time before confirming your appointment.</p><div className="eb-about-facts"><div><MapPin size={20} aria-hidden="true"/><span>{c.locatedIn}<small>{c.streetAddress}, {c.city}</small></span></div><div><Clock3 size={20} aria-hidden="true"/><span>Monday–Saturday<small>9:30 AM–6 PM · Sunday closed</small></span></div></div><ButtonLink href="/services/">View services & prices <ArrowUpRight size={17} aria-hidden="true"/></ButtonLink></div></section><CTA config={c}/></>;
}
function Results({ config: c }) {
  return <><PageHeading eyebrow="Client results" title="A closer look before you decide."><p>Have a result in mind? Talk to us about the treatment and ask to see examples.</p></PageHeading><section className="eb-results-empty eb-section"><div className="eb-results-placeholder reveal"><div className="eb-empty-frame" aria-hidden="true"><Images size={44} strokeWidth={1}/></div><p className="eb-eyebrow">Client photo gallery</p><p>Photos haven’t been added yet.</p></div><div className="reveal"><p className="eb-eyebrow">Ask about the work</p><h2>Let’s talk about<br/>what you’re looking for.</h2><p>Client before-and-after photos aren’t available on this website yet. Call to ask about examples and discuss your treatment.</p><div className="eb-results-disclosure"><CircleHelp size={18} aria-hidden="true"/><p>The photographs elsewhere on this site are illustrative. They do not show client results.</p></div><ButtonLink href={`tel:${c.phone}`}><Phone size={17} aria-hidden="true"/>Call {c.phoneDisplay}</ButtonLink></div></section><CTA config={c}/></>;
}
function Contact({ config: c }) {
  return <><PageHeading eyebrow="Visit us" title="Find us on Bolsa Avenue."><p>Inside {c.locatedIn}, {c.city}. Stop by Monday through Saturday, or call to plan your visit.</p></PageHeading><section className="eb-contact-layout eb-section"><div className="eb-address-panel reveal"><span className="eb-address-icon"><MapPin size={28} strokeWidth={1.4} aria-hidden="true"/></span><p className="eb-eyebrow">{c.locatedIn}</p><h2>{c.shortName}<small>{c.byline}</small></h2><address>{c.streetAddress}<br/>{c.city}, {c.region} {c.postalCode}</address><ButtonLink href={c.mapUrl}>Get directions <ArrowUpRight size={17} aria-hidden="true"/></ButtonLink><p className="eb-address-caption">Opens in Google Maps</p></div><div className="eb-contact-details"><section className="reveal" style={{'--i': 1}}><p className="eb-eyebrow">Call us</p><a className="eb-large-phone" href={`tel:${c.phone}`}>{c.phoneDisplay}</a><p>Questions about treatments or an appointment? Give us a call during opening hours.</p></section><section className="reveal" style={{'--i': 2}}><p className="eb-eyebrow">Opening hours</p><dl className="eb-hours"><div><dt>Monday–Saturday</dt><dd>9:30 AM–6:00 PM</dd></div><div><dt>Sunday</dt><dd>Closed</dd></div></dl></section><section className="reveal" style={{'--i': 3}}><p className="eb-eyebrow">Plan ahead</p><p>Request a preferred day online. Staff will arrange a time and confirm with you.</p><a className="eb-text-link" href="/book/">Request an appointment <ArrowUpRight size={17} aria-hidden="true"/></a></section></div></section></>;
}
function Calendar({ config, value, onChange, error }) {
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
  return <div className={`eb-calendar ${error?'has-error':''}`} role="group" aria-labelledby="date-title" aria-describedby="date-help date-error"><div className="eb-calendar-top"><button type="button" aria-label="Previous month" disabled={monthKey<=prefix} onClick={()=>go(-1)}><ChevronLeft size={18}/></button><strong aria-live="polite">{new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'}).format(month)}</strong><button type="button" aria-label="Next month" disabled={monthKey>=nextYear.toISOString().slice(0,7)} onClick={()=>go(1)}><ChevronRight size={18}/></button></div><div className="eb-calendar-grid">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=><span className="eb-weekday" key={day} aria-hidden="true">{day[0]}</span>)}{Array.from({length:start},(_,i)=><span key={`blank-${i}`} aria-hidden="true"/>)}{Array.from({length:count},(_,i)=>{const date=`${monthKey}-${String(i+1).padStart(2,'0')}`;return <button key={date} type="button" aria-label={dateLabel(date,{weekday:'long'})} aria-pressed={value===date} disabled={!validRequestDate(date,config)} className={value===date?'is-selected':date===today?'is-today':''} onClick={()=>onChange(date)}>{i+1}</button>;})}</div><p id="date-help" className="eb-calendar-caption">Closed Sundays. Dates are preferences, not confirmed availability.</p><p id="date-error" className="eb-field-error">{error||''}</p></div>;
}
function RequestForm({ config: c }) {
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
  if(saved)return <section className="eb-success"><CheckCircle2 size={42} strokeWidth={1.2} aria-hidden="true"/><p className="eb-eyebrow">{saved.demo?'Website test':'Request received'}</p><h2 tabIndex="-1" ref={heading}>{saved.demo?'Your test request is saved.':'Your request is received.'}</h2><p>{saved.demo?'It’s ready to review in the staff dashboard. The studio has not been contacted, and no email or text was sent.':'Staff will review your preferred date and contact you to arrange a time. Your appointment is not confirmed yet.'}</p><dl><div><dt>Treatment</dt><dd>{saved.serviceName}</dd></div><div><dt>Preferred date</dt><dd>{dateLabel(saved.date)}</dd></div><div><dt>Menu price</dt><dd>{money(saved)}</dd></div><div><dt>Next step</dt><dd>Staff review and appointment confirmation</dd></div></dl><div className="eb-button-row">{saved.demo&&<ButtonLink href="/staff/">Open staff dashboard</ButtonLink>}<ButtonLink href={`tel:${c.phone}`} secondary>Call for a real appointment</ButtonLink></div><p className="eb-small">Reference: {saved.id.slice(0,8)} · Staff confirmation required.</p></section>;
  return <form className="eb-book-form" onSubmit={submit}><div className="eb-stepper" aria-label={`Step ${step} of 2`}><span className={step===1?'is-current':'is-complete'}>Treatment & date</span><span className="eb-step-line"/><span className={step===2?'is-current':''}>Your details</span></div>{bookingInfo?.preview&&<div className="eb-preview-notice"><CircleHelp size={18} aria-hidden="true"/><p><strong>Try the request flow.</strong> Use fictional details. Requests are saved to the shared test database; no email or text is sent.</p></div>}{!bookingInfo&&!connectionError&&<p role="status">Connecting to the booking server…</p>}{connectionError&&<p className="eb-error-summary" role="alert">{connectionError} <button type="button" className="eb-link-button" onClick={loadBookingInfo}>Retry connection</button></p>}{Object.values(errors).some(Boolean)&&<div className="eb-error-summary" ref={summary} tabIndex="-1" role="alert">{Object.values(errors).filter(Boolean).map(error=><p key={error}>{error}</p>)}</div>}
    {step===1?<><div className="eb-field"><label htmlFor="treatment">Choose a treatment</label><div className="eb-select-wrap"><select id="treatment" name="treatment" value={form.serviceId} aria-invalid={Boolean(errors.serviceId)} aria-describedby="treatment-error" onChange={e=>set('serviceId',e.target.value)}><option value="">Select a treatment</option>{categories.map(category=><optgroup label={category} key={category}>{c.services.filter(s=>s.category===category).map(s=><option key={s.id} value={s.id}>{s.name} · {money(s)}</option>)}</optgroup>)}</select><ChevronDown size={17} aria-hidden="true"/></div><p id="treatment-error" className="eb-field-error">{errors.serviceId||''}</p></div>{service&&<div className="eb-selected-service"><span>{service.category}</span><strong>{money(service)}</strong><p>{service.description}</p></div>}<h2 id="date-title" className="eb-field-title">Choose a preferred date</h2><Calendar config={c} value={form.date} onChange={value=>set('date',value)} error={errors.date}/><div className="eb-book-next"><span>{form.date?dateLabel(form.date,{weekday:'short',year:undefined}):service?'Select a day to continue':'Choose a treatment and a day to continue'}</span><button className={`eb-button${service&&form.date?'':' is-waiting'}`} type="submit">Continue to details</button></div></>:<><h2 ref={heading} tabIndex="-1" className="eb-form-title">How can we reach you?</h2><div className="eb-request-summary"><div><strong>{service?.name}</strong><span>{money(service)} · {dateLabel(form.date)}</span></div><button type="button" onClick={()=>setStep(1)} className="eb-link-button">Change</button></div><div className="eb-field"><label htmlFor="request-name">Name</label><input required maxLength={100} id="request-name" name="name" autoComplete="name" value={form.name} onChange={e=>set('name',e.target.value)}/></div><div className="eb-field"><label htmlFor="request-phone">Phone number</label><input required maxLength={30} id="request-phone" name="phone" type="tel" autoComplete="tel" placeholder="(714) 555-0100" value={form.phone} onChange={e=>set('phone',e.target.value)}/></div><div className="eb-field"><label htmlFor="request-email">Email <span>{form.contact==='email'||form.emailConsent?'':'(optional)'}</span></label><input required={form.contact==='email'||form.emailConsent} maxLength={254} id="request-email" name="email" type="email" autoComplete="email" value={form.email} onChange={e=>set('email',e.target.value)}/></div><fieldset className="eb-contact-choice"><legend>Preferred way to reach you</legend>{[['phone','Phone'],['email','Email']].map(([value,label])=><label key={value}><input name="contact" type="radio" value={value} checked={form.contact===value} onChange={()=>set('contact',value)}/>{label}</label>)}</fieldset><div className="eb-field"><label htmlFor="request-note">Anything to add? <span>(optional)</span></label><textarea id="request-note" name="note" rows={3} maxLength={500} value={form.note} onChange={e=>set('note',e.target.value)} placeholder="For example, mornings work best."/><p className="eb-small">Please leave out private health information.</p></div><fieldset className="eb-book-updates"><legend>Appointment updates <span>(optional)</span></legend><label><input type="checkbox" checked={form.emailConsent} onChange={e=>set('emailConsent',e.target.checked)}/>Email me updates about this appointment.</label><label><input type="checkbox" checked={form.smsConsent} onChange={e=>set('smsConsent',e.target.checked)}/>Text me updates about this appointment.</label><p className="eb-small">Updates cover your request, confirmation, changes and reminders. No marketing. Text frequency varies; message and data rates may apply. Reply STOP to stop texts or HELP for help. You can request an appointment without opting in.</p></fieldset><div className="eb-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>set('website',e.target.value)}/></label></div><p className="eb-book-policy">An appointment is confirmed only after staff contact you. No payment is collected.</p><button className="eb-button eb-full" type="submit" disabled={busy||!bookingInfo}>{busy?'Submitting…':bookingInfo?.preview?'Submit test request':'Request appointment'}</button><a href="/privacy/" className="eb-small eb-privacy-link">How your information is used</a></>}
  </form>;
}
function Book({ config: c }) {
  return <><PageHeading eyebrow="Appointment request" title="Make time for your next visit."><p>Choose a treatment and a preferred day. Staff will contact you to arrange a time. No online payment.</p></PageHeading><section className="eb-book-layout eb-section"><aside className="eb-book-aside reveal"><div className="eb-book-photo"><Photo photo={c.photos.brows}/></div><h2>Before you choose a day.</h2><ul><li><Check size={17} aria-hidden="true"/>Every request is reviewed by staff.</li><li><Check size={17} aria-hidden="true"/>Dates don’t represent live availability.</li><li><Check size={17} aria-hidden="true"/>No payment is collected online.</li></ul><div className="eb-book-help"><span>Prefer to talk?</span><a href={`tel:${c.phone}`}>{c.phoneDisplay}</a><p>Mon–Sat · 9:30 AM–6 PM</p></div></aside><RequestForm config={c}/></section></>;
}
function Privacy({ config: c }) {
  return <><PageHeading eyebrow="Your information" title="Requests, updates and privacy."><p>How appointment details are used, what’s stored, and how optional updates work.</p></PageHeading><nav className="eb-privacy-nav" aria-label="Privacy sections"><a href="#request-details">Request details</a><a href="#appointment-updates">Updates</a><a href="#staff-access">Staff access</a><a href="#photography">Photography</a></nav><article className="eb-prose eb-section"><h2>Website test</h2><p>This site is being prepared for {c.name}. Use fictional details while testing. Test requests are stored in a private server database and are visible to signed-in staff accounts. They do not contact the studio or send email or text messages. For a real appointment, call <a href={`tel:${c.phone}`}>{c.phoneDisplay}</a>.</p><h2 id="request-details">Appointment details</h2><p>The request form collects your chosen treatment, preferred date, name, phone number, optional email and note. Staff use these details to review requests, agree on a time and keep appointment history. Please do not include private health information.</p><h2 id="appointment-updates">Optional updates</h2><p>Email and text updates are optional and limited to appointment requests, confirmations, changes, cancellations and reminders. They do not include marketing. Test mode keeps a message preview in the dashboard instead of sending it. Before live delivery starts, the studio’s sending accounts will need to be connected.</p><p>When text delivery is enabled, reply STOP to stop texts or HELP for help. You can also call the studio to ask staff to stop updates. Message and data rates may apply; frequency depends on your appointments.</p><h2 id="staff-access">Staff access</h2><p>Staff sign in with a password. A session cookie keeps staff signed in for up to eight hours; signing out ends that session. Customer requests are no longer stored in this browser.</p><h2 id="photography">Photography</h2><p>These images illustrate skincare and beauty. They do not show the studio, its staff, or results achieved for its clients.</p><ul>{Object.entries(c.photos).map(([name,p])=><li key={name}><a href={p.sourceUrl} target="_blank" rel="noreferrer">Photography by {p.creator}</a> · <a href={p.license || "https://unsplash.com/license"} target="_blank" rel="noreferrer">{p.licenseLabel || "Unsplash License"}</a></li>)}</ul>{c.homepage.ambientVideo && <p>Atmospheric water footage from <a href={c.homepage.ambientVideo.sourceUrl} target="_blank" rel="noreferrer">Mixkit</a>, used under the <a href={c.homepage.ambientVideo.license} target="_blank" rel="noreferrer">Mixkit Stock Video Free License</a>. It does not show the studio.</p>}<h2>Before launch</h2><p>This test notice will be replaced with the studio’s approved privacy information, including its data-retention and deletion process, before real customer requests are accepted. Online payments are not part of this version.</p></article></>;
}
function HostedPreview({ config: c }) {
  return <><PageHeading eyebrow="Website preview" title="Online requests aren’t live yet."><p>For an appointment or treatment questions, call {c.shortName}.</p></PageHeading><section className="eb-section eb-hosted-preview"><p>This preview doesn’t collect appointment details. The online request form and staff dashboard will be connected before launch.</p><div className="eb-button-row"><ButtonLink href={`tel:${c.phone}`}><Phone size={17} aria-hidden="true"/>Call {c.phoneDisplay}</ButtonLink><a className="eb-text-link" href="/services/">View treatments & prices <ArrowUpRight size={17} aria-hidden="true"/></a></div><p>Monday–Saturday · 9:30 AM–6 PM</p></section></>;
}
function HostedPrivacy({ config: c }) {
  return <><PageHeading eyebrow="Website preview" title="About this preview."><p>This website is being prepared for {c.name}.</p></PageHeading><article className="eb-prose eb-section"><h2>Appointments and personal details</h2><p>This preview has no active appointment form or staff sign-in. It does not collect or store appointment requests, or send automated emails or texts. For an appointment, call <a href={`tel:${c.phone}`}>{c.phoneDisplay}</a>.</p><h2>Website hosting</h2><p>Cloudflare serves this website and processes connection information to deliver and protect it. No advertising or analytics scripts have been added to this preview.</p><h2 id="photography">Photography</h2><p>These images illustrate skincare and beauty. They do not show the studio, its staff, or client results.</p><ul>{Object.entries(c.photos).map(([name,p])=><li key={name}><a href={p.sourceUrl} target="_blank" rel="noreferrer">Photography by {p.creator}</a> · <a href={p.license || 'https://unsplash.com/license'} target="_blank" rel="noreferrer">{p.licenseLabel || 'Unsplash License'}</a></li>)}</ul>{c.homepage.ambientVideo && <p>Atmospheric water footage from <a href={c.homepage.ambientVideo.sourceUrl}>Mixkit</a>, used under the <a href={c.homepage.ambientVideo.license}>Mixkit Stock Video Free License</a>.</p>}</article></>;
}
export default function EstheticsSite({ config, page='home', homeVariant='olive' }) {
  useScrollReveal();
  const components={home:Home,services:config.appearance?.direction === 'calm-luminous' ? CalmServices : Services,about:About,results:Results,book:Book,contact:Contact,privacy:Privacy};
  const Page=hostedPreview && ['book','staff'].includes(page) ? HostedPreview : hostedPreview && page==='privacy' ? HostedPrivacy : components[page]||Home;
  return <div className={`eb-site ${config.appearance?.typography === 'editorial-spa' && page !== 'staff' && (page !== 'home' || homeVariant === 'olive') ? 'eb-spa' : ''} eb-page-${page} ${config.appearance?.direction === 'calm-luminous' && (page !== 'home' || homeVariant === 'olive') ? 'eb-calm' : ''} ${page !== 'home' ? 'eb-inner' : ''} ${page === 'home' ? `eb-home-${homeVariant}${homeVariant === 'olive' && config.homepage.visualEnhancements !== false ? ' eb-home-polished' : ''}` : ''}`}><a className="eb-skip" href="#main">Skip to content</a>{page==='staff'&&!hostedPreview?<StaffDashboard config={config}/>:<><Header config={config} page={page} homeVariant={homeVariant}/><main id="main"><Page config={config} homeVariant={homeVariant}/></main><Footer config={config}/></>}</div>;
}
