import React, { useEffect, useRef, useState } from 'react';
import { Plus, Menu, X, MapPin, Clock3, Star, Check, ChevronDown, Pause, Play, Phone, CalendarDays, Languages } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal.js';
import { ICONS } from './icons.js';
import './skincare.css';

// Controlled switch adapted from SmoothUI's Animated Toggle via 21st.dev.
// Same switch semantics and thumb translation; CSS replaces the motion dependency.
function LanguageSwitch({ language, onChange }) {
  return <button type="button" role="switch" aria-checked={language === 'vi'} aria-label="Tiếng Việt / English" className="sk-language" onClick={() => onChange(language === 'en' ? 'vi' : 'en')}>
    <span className="sk-language-thumb" aria-hidden="true"/><span lang="en">EN</span><span lang="vi">VI</span>
  </button>;
}
function Mark({ paths }) {
  // The studio's own logo, traced to two fill paths (crescent + letters).
  return <svg className="sk-mark" viewBox={paths.viewBox} aria-hidden="true"><g transform={paths.transform}><path className="sk-mark-crescent" d={paths.crescent}/><path className="sk-mark-letters" d={paths.letters}/></g></svg>;
}
function Brand({ c, t, caption = false }) {
  const p = c.brand.markPaths;
  return <a className="sk-brand" href="/" aria-label={c.name} style={{ '--mark-crescent': p.crescentColor, '--mark-letters': p.lettersColor }}>
    <Mark paths={p}/><span className="sk-brand-text"><span className="sk-wordmark">{c.brand.wordmark}</span>{caption && <span className="sk-brand-caption">{t.brandDescriptor}</span>}</span>
  </a>;
}
// Mood imagery (atmosphere only, never captioned as the studio's work) and real photos, as web-optimised copies.
const IMG=name=>`/web/${name}.webp`;
// Her flyer icon style: a thin gold line drawing inside a thin gold ring, with a small-caps label.
function Icon({name}) { return <svg className="sk-ic" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{__html:ICONS[name]}}/>; }
function Ring({name}) { return <span className="sk-ring"><Icon name={name}/></span>; }
function IconRow({names,t,compact=false}) { return <ul className={`sk-icon-row ${compact?'sk-icon-row-compact':''}`}>{names.map(n=><li key={n}><Ring name={n}/><span>{t.icons[n]}</span></li>)}</ul>; }
const MENUS=[['makeup','Permanent Makeup',['natural','hairstroke','lasting','safe']],['skin','Advanced Skincare',['cleanse','hydrate','brighten','soothe']]];
const fromPrice=(c,t,category)=>`${t.from} $${Math.min(...c.services.filter(s=>s.category===category).map(s=>s.priceUsd))}`;
// Icons per treatment follow each treatment's own description and the labels on the studio's flyers.
const SERVICE_ICONS={'treatment-1':['cleanse','hydrate','soothe'],'treatment-2':['texture','brighten'],'treatment-3':['hydrate','brighten'],'treatment-4':['hydrate','custom'],'treatment-5':['hydrate','brighten'],'treatment-6':['soothe','eventone'],'treatment-7':['cleanse','oil','prevent'],'treatment-8':['cleanse','texture'],'treatment-9':['texture','custom'],'treatment-10':['natural','custom','lasting'],'treatment-11':['hairstroke','natural','precise'],'treatment-12':['eventone','custom'],'treatment-13':['lash','precise','lasting'],'treatment-14':['lips','precise','lasting'],'treatment-15':['lips','healing','confidence']};
// Three link styles: a solid button, an outlined button, and an underlined text link.
function Link({ href, children, quiet = false, outline = false, className = '', ...rest }) {
  const base = quiet ? 'sk-text-link' : outline ? 'sk-button sk-button-outline' : 'sk-button';
  return <a className={`${base} ${className}`.trim()} href={href} {...rest}>{children}</a>;
}
function Stars({ n = 5, size = 18 }) { return <span className="sk-stars" aria-hidden="true">{Array.from({ length: n }, (_, i) => <Star key={i} size={size} fill="currentColor" strokeWidth={0}/>)}</span>; }

function Header({ c, t, language, onLanguage, home }) {
  const [open,setOpen]=useState(false);const [closing,setClosing]=useState(false);
  const toggle=useRef(null);const panel=useRef(null);
  const closeMenu=()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)panel.current?.close();else setClosing(true);};
  useEffect(()=>{
    if(!open)return;
    const dialog=panel.current;if(!dialog.open)dialog.showModal();dialog.querySelector('.sk-menu-close')?.focus({preventScroll:true});
    const bodyOverflow=document.body.style.overflowY;const rootOverflow=document.documentElement.style.overflowY;
    document.body.style.overflowY='hidden';document.documentElement.style.overflowY='hidden';
    const resize=()=>{if(innerWidth>1200)dialog.close();};window.addEventListener('resize',resize);
    return()=>{document.body.style.overflowY=bodyOverflow;document.documentElement.style.overflowY=rootOverflow;window.removeEventListener('resize',resize);};
  },[open]);
  useEffect(()=>{if(!closing)return;const timer=setTimeout(()=>panel.current?.close(),360);return()=>clearTimeout(timer);},[closing]);
  return <header className={`sk-header ${home ? 'sk-header-hero' : ''}`}>
    <a className="sk-skip" href="#main">{t.skip}</a>
    <nav className="sk-desktop-nav" aria-label={t.menu}><a href="/services/">{t.treatments}</a><a href="/about/">{t.about}</a><a href="/#visit">{t.visit}</a></nav>
    <Brand c={c} t={t}/>
    <div className="sk-header-actions"><LanguageSwitch language={language} onChange={onLanguage}/><a className="sk-button sk-header-book" href="/book/">{t.request}</a><button className="sk-menu-button" ref={toggle} onClick={()=>{setClosing(false);setOpen(true);}} aria-expanded={open} aria-controls="mobile-menu" aria-haspopup="dialog" aria-label={t.menu}><Menu size={26}/></button></div>
    <dialog ref={panel} id="mobile-menu" className={`sk-menu-dialog ${closing?'is-closing':''}`} aria-label={t.menu} onCancel={e=>{e.preventDefault();closeMenu();}} onClose={()=>{setOpen(false);setClosing(false);toggle.current?.focus();}}>
      <div className="sk-menu-shell">
        <div className="sk-menu-top"><Brand c={c} t={t}/><div><LanguageSwitch language={language} onChange={onLanguage}/><button type="button" className="sk-menu-close" onClick={closeMenu} aria-label={t.close}><X size={28}/></button></div></div>
        <nav className="sk-mobile-nav" id="mobile-nav" aria-label={t.menu}>{[['/',t.home],['/services/',t.treatments],['/about/',t.about],['/#visit',t.visit],['/book/',t.request]].map(([href,label])=><a key={href} href={href} onClick={()=>panel.current?.close()}>{label}</a>)}</nav>
        <div className="sk-menu-bottom"><span>{t.location}</span><a href={`tel:${c.phone}`}>{c.phoneDisplay}</a></div>
      </div>
    </dialog>
  </header>;
}

// Hero: the promise, both specialties, Book and Call, the rating, and the proof. The before/after wipes on its own;
// with reduced motion it rests as a still half-and-half split. The crescent behind the photo is the studio's logo mark.
function Hero({ c,t }) {
  const ba=c.heroBeforeAfter;
  return <section className="sk-hero"><div className="sk-container sk-hero-grid">
    <div className="sk-hero-copy"><h1>{t.heroTitle}</h1><p>{t.heroLine}</p><div className="sk-actions"><Link href="/book/">{t.request}</Link><Link href={`tel:${c.phone}`} outline><Phone size={20} aria-hidden="true"/>{t.call} {c.phoneDisplay}</Link></div><a className="sk-hero-rating" href="#reviews"><Stars size={18}/><span>{t.ratingLine}</span></a></div>
    <figure className="sk-ba-hero"><div className="sk-ba-wrap"><div className="sk-ba-stage" role="img" aria-label={t.heroPhotoAlt}>
      <img className="sk-ba-after" src={ba.after} alt="" width={ba.width} height={ba.height} fetchpriority="high"/><span className="sk-ba-tag sk-ba-tag-after" aria-hidden="true">{t.after}</span>
      <div className="sk-ba-before" aria-hidden="true"><img src={ba.before} alt="" width={ba.width} height={ba.height}/><span className="sk-ba-tag sk-ba-tag-before">{t.before}</span></div>
      <span className="sk-ba-line" aria-hidden="true"/>
    </div><img className="sk-hero-tile" src={IMG('brows-shading-1')} alt={t.galleryShading} width="740" height="740"/></div><figcaption>{t.heroCaption}</figcaption></figure>
  </div></section>;
}
// Band under the hero: her two menus with their starting prices, then the two facts a new visitor asks about.
function Band({c,t}) {
  return <section className="sk-band" aria-label={t.treatments}><ul className="sk-container sk-band-list">
    {MENUS.map(([key,category,icons])=><li key={key}><a href={`/services/#${key}`}><Ring name={icons[1]}/><span><strong>{t[key]}</strong><span>{fromPrice(c,t,category)}</span></span></a></li>)}
    <li><div><Ring name="certified"/><span><strong>{t.bandLicensed}</strong><span>{t.bandYears}</span></span></div></li>
    <li><a href={`tel:${c.phone}`}><Ring name="language"/><span><strong>{t.bandLanguage}</strong><span>{t.call} {c.phoneDisplay}</span></span></a></li>
  </ul></section>;
}
function SectionHeading({ title, desc, children, id }) {
  return <div className="sk-section-heading"><div><h2 id={id}>{title}</h2>{desc&&<p>{desc}</p>}</div>{children}</div>;
}
// Her two menus, in her words. The photos are mood imagery, so they carry no caption and an empty alt.
function TreatmentsIntro({c,t}) {
  return <section className="sk-treatments" id="treatments"><div className="sk-container"><SectionHeading title={t.whatBrings} desc={t.treatmentsDesc}><Link quiet href="/services/">{t.allTreatments}</Link></SectionHeading><div className="sk-treatment-pair">
  {MENUS.map(([key,category,icons])=><a className={`sk-treatment-feature sk-feature-${key} reveal`} href={`/services/#${key}`} key={key}><div className="sk-treatment-image"><img src={IMG(key==='makeup'?'tools-tray':'serum-glass')} alt="" width="1448" height="1086" loading="lazy" decoding="async"/><span className="sk-photo-price">{fromPrice(c,t,category)}</span></div><div className="sk-treatment-caption"><h3>{t[key]}</h3><p>{t[`${key}Desc`]}</p><IconRow names={icons} t={t}/><span className="sk-text-link">{t.menuLink}</span></div></a>)}
  </div></div></section>;
}
const galleryItems=c=>c.treatmentGallery.items.filter(item=>item.photo?.src);
// Justified rows: each photo's width follows its own aspect ratio, so every row shares one height
// and side-by-side before/after pairs are never cropped.
function BeforeAfterGrid({ items, t }) {
  return <div className="sk-ba-grid">{items.map(item=>{const ratio=item.photo.width/item.photo.height;return <figure className="sk-gallery-item" key={item.id} style={{'--ratio':ratio.toFixed(3)}}><div className="sk-ba-frame"><img src={item.photo.src} alt={item.photo.alt} width={item.photo.width} height={item.photo.height} loading="lazy" decoding="async"/></div><figcaption>{t[item.labelKey]}</figcaption></figure>;})}</div>;
}
// Home shows four real pairs, brows, lips and skin mixed, two to a row.
const HOME_RESULTS=['brows-before-after','lip-blush','acne-treatment','brows-before-after-2'];
function BeforeAfterStrip({c,t}) {
  const all=galleryItems(c);const items=HOME_RESULTS.map(id=>all.find(i=>i.id===id)).filter(Boolean);if(!items.length)return null;
  return <section className="sk-before-after" id="results"><div className="sk-container"><SectionHeading title={t.beforeAfterTitle} desc={t.beforeAfterDesc}><Link quiet href="/services/#treatment-gallery">{t.seeGallery}</Link></SectionHeading><div className="sk-ba-home reveal"><BeforeAfterGrid items={items} t={t}/></div></div></section>;
}
function PhotoPlaceholder({photo}) {
  return <div className="sk-photo-placeholder"><img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async"/></div>;
}
// Photo slots render only once a real photo is in the config; empty frames never ship.
function Artist({c,t}) {const photo=c.artist.photo?.src;return <section className="sk-artist" id="artist"><div className={`sk-container sk-artist-grid ${photo?'':'sk-no-photo'}`}>{photo&&<div className="sk-artist-portrait reveal"><PhotoPlaceholder photo={c.artist.photo}/></div>}<div className="sk-artist-copy reveal"><h1 className="sk-artist-heading">{t.artistTitle}</h1><p>{t.artistBio}</p><div className="sk-actions"><Link href={`tel:${c.phone}`}>{t.call} {c.phoneDisplay}</Link><Link href={c.artist.instagram} outline target="_blank" rel="noreferrer">{t.instagram}</Link></div></div></div></section>;}
// On /contact/ the studio section is the page's main heading.
function Visit({c,t,language,main=false}) {const Heading=main?'h1':'h2';return <section className="sk-visit" id="visit"><div className="sk-container sk-visit-grid"><div className="sk-map-frame"><iframe src={`${c.mapEmbedUrl}&hl=${language||'en'}`} width="600" height="450" title={t.mapTitle} allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin"/><a href={c.mapUrl} target="_blank" rel="noreferrer">{t.mapHelp}</a></div><div className="sk-visit-copy reveal"><Heading>{t.studioTitle}</Heading><p>{t.studioDescription}</p><ul className="sk-visit-facts"><li><MapPin size={24} aria-hidden="true"/><address><strong>{c.locatedIn}</strong><br/>{c.streetAddress}, {c.city}, {c.region} {c.postalCode}</address></li><li><Clock3 size={24} aria-hidden="true"/><span>{t.hours}<br/>{t.sunday}</span></li><li><Phone size={24} aria-hidden="true"/><a href={`tel:${c.phone}`}>{c.phoneDisplay}</a></li><li><Languages size={24} aria-hidden="true"/><span>{t.bandLanguage}</span></li></ul><div className="sk-actions"><Link href="/book/">{t.request}</Link><Link href={c.mapUrl} outline target="_blank" rel="noreferrer">{t.directions}</Link></div></div></div></section>;}
// Home: a short introduction with the studio's one real team photo. The full story lives on /about/.
function Meet({c,t}) {return <section className="sk-meet" id="meet"><div className="sk-container sk-meet-grid">{c.aboutPhoto?.src&&<figure className="sk-meet-photo reveal"><div><img src={IMG('studio-front-desk')} alt={c.aboutPhoto.alt} width={c.aboutPhoto.width} height={c.aboutPhoto.height} loading="lazy" decoding="async"/></div><figcaption>{t.meetCaption}</figcaption></figure>}<div className="sk-meet-copy reveal"><h2>{t.artistTitle}</h2><p>{t.meetBio}</p><div className="sk-actions"><Link href="/about/" outline>{t.meetMore}</Link><Link href={c.artist.instagram} quiet target="_blank" rel="noreferrer">{t.instagram}</Link></div></div></div></section>;}
function ReviewCard({review:r,t,dup=false}) {
  return <li className={`sk-rcard ${dup?'':'sk-client-review'}`} aria-hidden={dup||undefined}>
    <span role="img" aria-label={t.reviewRating.replace('{rating}',r.rating)}><Stars n={r.rating} size={18}/></span>
    <blockquote lang={r.originalLanguage}>{r.fullText||r.text}</blockquote>
    <div className="sk-rcard-by"><strong>{r.author}</strong>{dup?<span>Google</span>:<a href={r.sourceUrl} target="_blank" rel="noreferrer" aria-label={`${t.googleReviews}: ${r.author}`}>Google</a>}</div>
  </li>;
}
// Reviews: ported from the Dream Exotics review wall. Two columns of cards drift upward on a seamless loop
// (each column repeats its cards three times so four reviews never run short); hover, focus or Pause stops it,
// and reduced motion shows a still list.
function Reviews({c,t}) {
  const wall=useRef(null);const [held,setHeld]=useState(false);const [still,setStill]=useState(false);
  useEffect(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)setStill(true);},[]);
  useEffect(()=>{const el=wall.current;if(!el||still)return;const pace=()=>el.querySelectorAll('.sk-rw-list').forEach(l=>{const shift=(l.scrollHeight+16)/3;if(shift)l.style.animationDuration=(shift/24).toFixed(1)+'s';});pace();document.fonts?.ready.then(pace);addEventListener('resize',pace);return()=>removeEventListener('resize',pace);},[still,t]);
  if(!c.reviews?.length)return null;
  const cols=[c.reviews.filter((_,k)=>k%2===0),c.reviews.filter((_,k)=>k%2===1)];
  return <section className="sk-reviews" id="reviews"><div className="sk-container sk-reviews-grid">
    <div className="sk-reviews-head"><h2>{t.reviewsTitle}</h2><p className="sk-reviews-score"><Stars size={22}/><span>{t.ratingLine}</span></p><div className="sk-actions"><Link href={c.googleReviewsUrl} quiet target="_blank" rel="noreferrer">{t.googleReviews}</Link></div>{!still&&<button type="button" className="sk-rw-pause" aria-pressed={held} onClick={()=>setHeld(!held)}>{held?<Play size={18}/>:<Pause size={18}/>}{held?t.playReviews:t.pauseReviews}</button>}</div>
    <div className={`sk-rwall ${still?'is-still':'is-auto'} ${held?'is-held':''}`} ref={wall} role="region" aria-label={t.reviewsTitle}>
      {cols.map((list,k)=><div className="sk-rw-col" key={k}><ul className="sk-rw-list">{list.map(r=><ReviewCard review={r} t={t} key={r.author}/>)}{!still&&[1,2].flatMap(n=>list.map(r=><ReviewCard review={r} t={t} dup key={r.author+n}/>))}</ul></div>)}
    </div>
  </div></section>;
}

function About({c,t}) {const photo=c.aboutPhoto?.src;return <><Artist c={c} t={t}/><section className={`sk-about-detail sk-container ${photo?'':'sk-no-photo'}`}>{photo&&<PhotoPlaceholder photo={c.aboutPhoto}/>}<div><h2>{t.careTitle}</h2><p>{t.careDescription}</p><p>{t.careAppointment}</p><div className="sk-about-facts"><div><MapPin size={24} aria-hidden="true"/><div><strong>{c.locatedIn}</strong><address>{c.streetAddress}, {c.city}</address></div></div><div><Clock3 size={24} aria-hidden="true"/><div><strong>{t.hours}</strong><p>{t.sunday}</p></div></div></div><Link href="/services/" quiet>{t.treatmentPrices}</Link></div></section><Reviews c={c} t={t}/><Appointment t={t}/></>;}
function Appointment({t}) {return <section className="sk-appointment"><div className="sk-container sk-appointment-grid"><div className="reveal"><h2>{t.appointmentTitle}</h2><p>{t.appointmentDesc}</p><Link href="/book/">{t.request}</Link></div><ol>{[1,2,3].map(n=><li key={n} className="reveal"><span aria-hidden="true">{n}</span><div><h3>{t[`step${n}`]}</h3><p>{t[`step${n}desc`]}</p></div></li>)}</ol></div></section>;}
function FAQ({c,t}) {return <section className="sk-faq sk-container"><div><h2>{t.faqTitle}</h2><Link href={`tel:${c.phone}`} quiet>{t.call} {c.phoneDisplay}</Link></div><div>{t.faqs.map((f,i)=><details key={i}><summary>{f.question}<Plus size={22} aria-hidden="true"/></summary><p>{f.answer}</p></details>)}</div></section>;}
function Footer({c,t}) {return <footer className="sk-footer"><div className="sk-container"><div className="sk-footer-main"><div><Brand c={c} t={t} caption/><p>{t.footerLine}</p></div><div><a href="/services/">{t.treatmentPrices}</a><a href="/about/">{t.about}</a><a href={c.artist.instagram} target="_blank" rel="noreferrer">Instagram</a></div><div><a href={`tel:${c.phone}`}>{c.phoneDisplay}</a><a href={c.mapUrl} target="_blank" rel="noreferrer">{c.address}</a><a href="/book/">{t.request}</a></div></div><div className="sk-footer-bottom"><span>© 2026 {c.shortName}</span><a href="/privacy/">{t.privacy}</a></div></div></footer>;}

function TreatmentGallery({c,t}) {const items=galleryItems(c);if(!items.length)return null;return <section className="sk-treatment-gallery" id="treatment-gallery"><div className="sk-container"><SectionHeading title={t.galleryTitle} desc={t.galleryDesc}/><BeforeAfterGrid items={items} t={t}/></div></section>;}
// What the drawings teach: the three ways a brow is drawn, and the difference between lip liner and full lip.
function Guide({t}) {
  return <div className="sk-guide reveal"><div className="sk-guide-head"><h3>{t.techTitle}</h3><p>{t.techIntro}</p></div>
    <div className="sk-guide-grid">{['hairstroke','powder','combo'].map(k=><figure key={k}><div><img src={`/art/brow-${k}.svg`} alt="" width="300" height="150" loading="lazy"/></div><figcaption><strong>{t.tech[k].name}</strong><span>{t.tech[k].desc}</span></figcaption></figure>)}</div>
    <div className="sk-guide-head sk-guide-lips-head"><h3>{t.lipsTitle}</h3></div>
    <div className="sk-guide-grid sk-guide-lips">{['natural','blush'].map(k=><figure key={k}><div><img src={`/art/lips-${k}.svg`} alt="" width="190" height="100" loading="lazy"/></div><figcaption><span>{t.lipsGuide[k]}</span></figcaption></figure>)}</div>
    <p className="sk-guide-note">{t.illustrationNote}</p></div>;
}
function Services({c,t,language}) {
  const [filter,setFilter]=useState('all');
  useEffect(()=>{const sync=()=>{let hash=location.hash.slice(1);if(hash==='skincare')hash='skin';setFilter(['skin','makeup'].includes(hash)?hash:'all');};sync();window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync);},[]);
  const count=c.services.filter(s=>filter==='all'||s.category===(filter==='skin'?'Advanced Skincare':'Permanent Makeup')).length;
  return <><section className="sk-page-heading sk-services-heading"><div className="sk-container sk-services-heading-grid"><h1>{t.servicesTitle}</h1><p>{t.servicesDesc}</p></div></section><section className="sk-restored-menu sk-container"><div className="sk-filter-wrap"><div className="sk-filter" role="group" aria-label={t.treatments}>{['all','makeup','skin'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>{setFilter(f);history.replaceState(null,'',f==='all'?'#all':`#${f}`);}}>{t[f]}</button>)}</div><div className="sk-menu-meta"><span role="status">{count} {t.treatmentCount}</span>{galleryItems(c).length>0&&<Link href="#treatment-gallery" quiet>{t.galleryJump}</Link>}</div></div>
  {MENUS.filter(([key])=>filter==='all'||filter===key).map(([key,category,icons])=><section className={`sk-menu-group sk-menu-${key}`} key={key} id={`${key}-list`}><header className="sk-menu-head"><div className="sk-menu-head-copy"><h2>{t[key]}</h2><p>{t[`${key}Desc`]}</p><IconRow names={icons} t={t}/></div><div className="sk-menu-head-image"><img src={IMG(key==='makeup'?'lip-pigment':'facial-hands')} alt="" width="1448" height="1086" loading="lazy" decoding="async"/></div></header><div className="sk-service-cards">{c.services.filter(s=>s.category===category).map(s=>{const local=language==='vi'?s.vi:s;return <article className="sk-service-card" key={s.id} data-service-id={s.id}><h3>{local.name}</h3><p>{local.description}</p><IconRow compact names={SERVICE_ICONS[s.id]||[]} t={t}/><div><span className="sk-price">{s.startingAt&&<small>{t.from} </small>}${s.priceUsd}</span><Link href={`/book/?treatment=${s.id}`} quiet className="sk-card-request" aria-label={`${t.choose}: ${local.name}`}>{t.requestShort}</Link></div></article>;})}</div>{key==='makeup'&&<Guide t={t}/>}</section>)}
  <div className="sk-menu-help"><div><h2>{t.helpTitle}</h2><p>{t.priceNote}</p></div><Link href={`tel:${c.phone}`} outline>{t.call} {c.phoneDisplay}</Link></div></section><TreatmentGallery c={c} t={t}/><FAQ c={c} t={t}/></>;
}
// Booking days: the next twelve open days (Monday to Saturday) in the studio's time zone.
function openDays(c,language,count=12){
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:c.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const [y,m,d]=today.split('-').map(Number);const days=[];
  const weekday=new Intl.DateTimeFormat(language,{weekday:'short',timeZone:'UTC'});const date=new Intl.DateTimeFormat(language,{month:'short',day:'numeric',timeZone:'UTC'});
  for(let i=0;days.length<count&&i<30;i++){const dt=new Date(Date.UTC(y,m-1,d+i));if(dt.getUTCDay()===0)continue;days.push({value:dt.toISOString().slice(0,10),weekday:weekday.format(dt),date:date.format(dt)});}
  return days;
}
function longDate(value,language){return new Intl.DateTimeFormat(language,{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));}
function Step({n,done,title,children}) {return <fieldset className={`sk-step ${done?'is-done':''}`}><legend><span className="sk-step-num" aria-hidden="true">{done?<Check size={18} strokeWidth={2.5}/>:n}</span>{title}</legend>{children}</fieldset>;}
function Booking({c,t,language}) {
  const [form,setForm]=useState({treatment:'',date:'',name:'',phone:'',email:''});const [error,setError]=useState('');const [invalidField,setInvalidField]=useState('');const [review,setReview]=useState(false);const summary=useRef(null);
  useEffect(()=>{const id=new URLSearchParams(location.search).get('treatment');if(c.services.some(s=>s.id===id))setForm(f=>({...f,treatment:id}));},[c]);
  useEffect(()=>{if(review)summary.current?.focus();},[review]);
  const days=openDays(c,language);
  const set=(name,value)=>{setError('');setInvalidField('');setReview(false);setForm(f=>({...f,[name]:value}));};
  const update=e=>set(e.target.name,e.target.value);
  const submit=e=>{e.preventDefault();let issue='';let field=['treatment','date','name','phone'].find(key=>!form[key].trim())||'';if(field)issue='requiredError';else if(!days.some(d=>d.value===form.date)){issue='dateError';field='date';}else if(form.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)){issue='emailError';field='email';}setError(issue);setInvalidField(field);if(!issue)setReview(true);else (field==='date'?document.querySelector('.sk-days input'):document.getElementById(field))?.focus();};
  const selected=c.services.find(s=>s.id===form.treatment);
  const name=s=>language==='vi'?s.vi.name:s.name;
  const groups=[['makeup','Permanent Makeup'],['skin','Advanced Skincare']];
  return <section className="sk-booking sk-container">
    <div className="sk-booking-intro"><h1>{t.bookTitle}</h1><p>{t.appointmentDesc}</p><div className="sk-preview-notice"><p>{t.previewNotice}</p><Link href={`tel:${c.phone}`}>{t.call} {c.phoneDisplay}</Link></div></div>
    <div className="sk-booking-panel">{!review?<form onSubmit={submit} noValidate data-endpoint="">
      <Step n={1} done={!!form.treatment} title={t.stepTreatment}><label htmlFor="treatment" className="sk-sr-only">{t.treatmentLabel}</label><div className="sk-select"><select id="treatment" name="treatment" aria-invalid={invalidField==='treatment'} aria-describedby="booking-error" value={form.treatment} onChange={update} required><option value="">{t.choose}</option>{groups.map(([key,category])=><optgroup key={key} label={t[key]}>{c.services.filter(s=>s.category===category).map(s=><option value={s.id} key={s.id}>{name(s)}: {s.startingAt?`${t.from} `:''}${s.priceUsd}</option>)}</optgroup>)}</select><ChevronDown size={22} aria-hidden="true"/></div></Step>
      <Step n={2} done={!!form.date} title={t.stepDay}><div className="sk-days" role="radiogroup" aria-label={t.dateLabel} aria-describedby="date-help booking-error">{days.map(d=><label key={d.value} className="sk-day"><input type="radio" name="date" value={d.value} checked={form.date===d.value} onChange={update} aria-invalid={invalidField==='date'}/><span><small>{d.weekday}</small>{d.date}</span></label>)}</div><p id="date-help" className="sk-field-help">{t.dateHelp} {t.moreDays}</p></Step>
      <Step n={3} done={!!(form.name.trim()&&form.phone.trim())} title={t.stepDetails}><div className="sk-fields"><div><label htmlFor="name">{t.nameLabel}</label><input id="name" name="name" aria-invalid={invalidField==='name'} aria-describedby="booking-error" autoComplete="name" value={form.name} onChange={update} required/></div><div><label htmlFor="phone">{t.phoneLabel}</label><input id="phone" name="phone" aria-invalid={invalidField==='phone'} aria-describedby="booking-error" type="tel" autoComplete="tel" value={form.phone} onChange={update} required/></div><div className="sk-field-wide"><label htmlFor="email">{t.emailLabel}</label><input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={update} aria-describedby="booking-error" aria-invalid={invalidField==='email'}/></div></div></Step>
      <p role="alert" id="booking-error">{error?t[error]:''}</p><button className="sk-button sk-submit" type="submit">{t.review}</button>
    </form>:<div className="sk-review"><h2 ref={summary} tabIndex="-1">{t.reviewTitle}</h2><dl>{[[t.treatmentLabel,selected&&name(selected)],[t.dateLabel,longDate(form.date,language)],[t.nameLabel,form.name],[t.phoneLabel,form.phone],...(form.email?[[t.emailLabel,form.email]]:[])].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p role="status">{t.previewNotice}</p><div className="sk-actions"><Link href={`tel:${c.phone}`}>{t.call} {c.phoneDisplay}</Link><button className="sk-button sk-button-outline" type="button" onClick={()=>setReview(false)}>{t.edit}</button></div></div>}</div>
  </section>;
}
export default function SkincarePreview({config:c,page='home'}) {
  const [language,setLanguage]=useState('en');const t=c.translations[language];useScrollReveal();
  useEffect(()=>{try{const stored=localStorage.getItem('ebrows-preview-language');if(stored==='vi')setLanguage('vi');}catch{}},[]);
  useEffect(()=>{document.documentElement.lang=language;document.title=c.seo?.[page]?.title||c.name;try{localStorage.setItem('ebrows-preview-language',language);}catch{}},[language,page,t,c]);
  return <div className={`sk-site sk-page-${page}`}><Header c={c} t={t} language={language} onLanguage={setLanguage} home={false}/><span className="sk-sr-only" role="status">{t.languageStatus}</span><main id="main">{page==='home'?<><Hero c={c} t={t}/><Band c={c} t={t}/><BeforeAfterStrip c={c} t={t}/><TreatmentsIntro c={c} t={t}/><Reviews c={c} t={t}/><Meet c={c} t={t}/><Visit c={c} t={t} language={language}/></>:page==='services'?<Services c={c} t={t} language={language}/>:page==='book'?<Booking c={c} t={t} language={language}/>:page==='privacy'?<section className="sk-container sk-privacy"><h1>{t.privacy}</h1><p>{t.privacyText}</p></section>:page==='about'?<About c={c} t={t}/>:page==='notfound'?<section className="sk-container sk-privacy sk-not-found"><h1>{t.notFoundTitle}</h1><p>{t.notFoundText}</p><div className="sk-actions"><Link href="/services/">{t.treatmentPrices}</Link><Link href="/" outline>{t.home}</Link></div></section>:<><Visit c={c} t={t} language={language} main/><FAQ c={c} t={t}/></>}</main><Footer c={c} t={t}/>{page!=='book'&&<div className="sk-sticky-bar"><a className="sk-button" href="/book/"><CalendarDays size={20} aria-hidden="true"/>{t.bookShort}</a><a className="sk-button sk-button-outline" href={`tel:${c.phone}`}><Phone size={20} aria-hidden="true"/>{t.call}</a></div>}</div>;
}
