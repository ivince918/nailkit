import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
const useIsoLayout=typeof window!=='undefined'?useLayoutEffect:useEffect;
import { Plus, Menu, X, MapPin, Clock3, Star, Check, ChevronDown, Phone, Languages, ArrowRight } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal.js';
import { ICONS } from './icons.js';
import { FACE, DIVIDER, ULINE } from './linework.js';
import './skincare.css';

// Final design, 2026-12-07 (Brian's spec merging directions A, B and C). A supplies the React site, the bilingual
// content and the booking flow; B supplies Fraunces, the hair-stroke motif, the face map and the visit card;
// C supplies the arch, the tab labels, the menu cards, the reviews panel and the palette.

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
// Lockup as on her signage: "Ebrows Artistry" over "Advanced Skincare".
function Brand({ c }) {
  const p = c.brand.markPaths;
  return <a className="sk-brand" href="/" aria-label={`${c.brand.wordmark} ${c.brand.subtitle}`} style={{ '--mark-crescent': p.crescentColor, '--mark-letters': p.lettersColor }}>
    <Mark paths={p}/><span className="sk-brand-text"><span className="sk-wordmark">{c.brand.wordmark}</span><span className="sk-brand-caption">{c.brand.subtitle}</span></span>
  </a>;
}
const IMG=name=>`/web/${name}.webp`;
// Real photos load over a tiny blurred copy of themselves and sharpen into place (the copies live in config.imagePlaceholders).
function Photo({ c, src, alt = '', width, height, eager = false, className = '' }) {
  const img=useRef(null);const [loaded,setLoaded]=useState(false);
  useIsoLayout(()=>{if(img.current?.complete)setLoaded(true);},[]);
  const ph=c.imagePlaceholders?.[src];
  return <span className={`sk-ph ${loaded?'is-loaded':''} ${className}`.trim()} style={ph?{backgroundImage:`url(${ph})`}:undefined}>
    <img ref={img} src={src} alt={alt} width={width} height={height} loading={eager?undefined:'lazy'} decoding="async" onLoad={()=>setLoaded(true)}/>
  </span>;
}
// Her flyer icon style: a thin gold line drawing inside a thin gold ring, with a small-caps label.
function Icon({name}) { return <svg className="sk-ic" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{__html:ICONS[name]}}/>; }
function Ring({name}) { return <span className="sk-ring"><Icon name={name}/></span>; }
function IconRow({names,t,className='',label}) { return <ul className={`sk-icon-row ${className}`.trim()} aria-label={label}>{names.map(n=><li key={n}><Ring name={n}/><span>{t.icons[n]}</span></li>)}</ul>; }
// The recurring motif from direction B: a row of hair strokes, used as the divider above headings and under the hero script word.
function Strokes() { return <svg className="sk-strokes" viewBox="0 0 320 36" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{__html:DIVIDER}}/>; }
function Uline() { return <svg className="sk-uline" viewBox="0 0 300 20" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{__html:ULINE}}/>; }
function SecHead({ title, desc, center = false, as: Heading = 'h2', id }) {
  return <div className={`sk-sec-head ${center?'sk-center':''} reveal`}><Strokes/><Heading id={id}>{title}</Heading>{desc&&<p>{desc}</p>}</div>;
}
// Google's "G", shown wherever the Google rating appears.
function GoogleG({ size = 22 }) {
  return <svg className="sk-g" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M46.1 24.5c0-1.600-.1-3.100-.4-4.500H24v9h12.400c-.5 2.900-2.200 5.300-4.600 6.900l7.600 5.900c4.500-4.100 6.700-10.200 6.700-17.300z"/><path fill="#FBBC05" d="M10.500 28.600A14.500 14.500 0 0 1 9.700 24c0-1.600.3-3.100.8-4.600l-7.900-6.200A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800l7.900-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z"/></svg>;
}
// Instagram glyph in its own brand gradient.
function InstagramMark({ size = 24 }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="ig-g" cx="30%" cy="107%" r="150%"><stop offset="0" stopColor="#fdf497"/><stop offset=".05" stopColor="#fdf497"/><stop offset=".45" stopColor="#fd5949"/><stop offset=".6" stopColor="#d6249f"/><stop offset=".9" stopColor="#285AEB"/></radialGradient></defs><rect width="48" height="48" rx="12" fill="url(#ig-g)"/><rect x="11" y="11" width="26" height="26" rx="8" fill="none" stroke="#fff" strokeWidth="3"/><circle cx="24" cy="24" r="6.2" fill="none" stroke="#fff" strokeWidth="3"/><circle cx="31.6" cy="16.4" r="1.9" fill="#fff"/></svg>;
}
// Yelp source mark: a small red tile with a white burst, sized like the Google G.
function YelpMark({ size = 22 }) {
  return <svg className="sk-yelp" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="#D32323"/><g fill="#fff" transform="translate(24 25)">{[0,72,144,216,288].map(a=><ellipse key={a} cx="0" cy="-9" rx="4.2" ry="7.5" transform={`rotate(${a})`}/>)}</g></svg>;
}
// Stars filled to the real average (4.6 fills the fifth star to 60%).
function RatingStars({ value, size = 18 }) {
  return <span className="sk-stars sk-stars-part" aria-hidden="true" style={{'--fill':`${value/5*100}%`}}><span className="sk-stars-bg"><Stars size={size}/></span><span className="sk-stars-fg"><Stars size={size}/></span></span>;
}
// One rating line, Dream Exotics style: number, stars, source marks, count. Google and Yelp combined.
function Rating({ c, t, size = 20, href = '/#reviews' }) {
  const r=c.reviewSummary;
  return <a className="sk-rating" href={href} aria-label={t.ratingLine}><span className="sk-rating-n" aria-hidden="true">{r.rating.toFixed(1)}</span><RatingStars value={r.rating} size={size}/><span className="sk-rating-src" aria-hidden="true"><GoogleG size={22}/><YelpMark size={22}/></span><span aria-hidden="true">{t.ratingCount}</span></a>;
}
function Stars({ n = 5, size = 18 }) { return <span className="sk-stars" aria-hidden="true">{Array.from({ length: n }, (_, i) => <Star key={i} size={size} fill="currentColor" strokeWidth={0}/>)}</span>; }

// The one primary button: Brian's "B · Medallion" (directions/book-shapes.html), ported as drawn. A hair stroke draws
// under the label and the label lifts; the gold ring holding her crescent fills and turns. The hair strokes use the
// mockup's own seeded generator so the row is identical everywhere.
const HAIR=(()=>{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const d=[];
  for(let i=0;i<46;i++){const x=2+i*4.3+r()*1.5,y=6-Math.sin(i/45*Math.PI)*2.2,L=3+r()*3,a=-0.9+i/45*0.5;
    d.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a)*L).toFixed(1)} ${(Math.sin(a)*L).toFixed(1)}" stroke-width="1" stroke-linecap="round" fill="none" opacity="${(.6+r()*.4).toFixed(2)}"/>`);}
  return d.join('');})();
function Book({ c, label, href = '/book/', compact = false, submit = false, className = '' }) {
  const inner=<><span className="sk-lbl">{label}<svg className="sk-hs" viewBox="0 0 200 8" preserveAspectRatio="none" aria-hidden="true" dangerouslySetInnerHTML={{__html:HAIR}}/></span></>;
  const cls=`sk-book sk-medal ${compact?'sk-book-compact':''} ${className}`.trim();
  return submit?<button className={cls} type="submit">{inner}</button>:<a className={cls} href={href}>{inner}</a>;
}
// Secondary actions are quiet underlined text links.
function Link({ href, children, className = '', ...rest }) {
  return <a className={`sk-text-link ${className}`.trim()} href={href} {...rest}>{children}</a>;
}
const MENUS=[['makeup','Permanent Makeup',['natural','lips','lasting','safe'],'lip-pigment','hairstroke'],['skin','Advanced Skincare',['cleanse','hydrate','brighten','soothe'],'serum-glass','hydrate']];
// Menu order follows her brochure: brows first, then eyes and lips; skincare from the signature facial upward in price.
const ORDER={makeup:[10,11,12,13,14,15],skin:[1,6,2,5,3,7,8,9,4]};
const service=(c,n)=>c.services.find(s=>s.id===`treatment-${n}`);
const fromPrice=(c,t,category)=>`${t.from} $${Math.min(...c.services.filter(s=>s.category===category).map(s=>s.priceUsd))}`;
const price=(s,t)=>`${s.startingAt?`${t.from} `:''}$${s.priceUsd}`;

// Header: clear over the top of the page, a translucent cream material once content is underneath. It slides away
// on the way down and returns on the way up; it never hides near the top, while the menu is open, when focus is
// inside it, or under reduced motion.
function Header({ c, t, language, onLanguage }) {
  const [open,setOpen]=useState(false);const [closing,setClosing]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const toggle=useRef(null);const panel=useRef(null);
  const closeMenu=()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)panel.current?.close();else setClosing(true);};
  useEffect(()=>{
    let queued=false;
    const read=()=>{queued=false;setScrolled(Math.max(0,scrollY)>8);};
    const onScroll=()=>{if(!queued){queued=true;requestAnimationFrame(read);}};
    read();addEventListener('scroll',onScroll,{passive:true});return()=>removeEventListener('scroll',onScroll);
  },[]);
  useEffect(()=>{
    if(!open)return;
    const dialog=panel.current;if(!dialog.open)dialog.showModal();dialog.querySelector('.sk-menu-close')?.focus({preventScroll:true});
    const bodyOverflow=document.body.style.overflowY;const rootOverflow=document.documentElement.style.overflowY;
    document.body.style.overflowY='hidden';document.documentElement.style.overflowY='hidden';
    const resize=()=>{if(innerWidth>1200)dialog.close();};window.addEventListener('resize',resize);
    return()=>{document.body.style.overflowY=bodyOverflow;document.documentElement.style.overflowY=rootOverflow;window.removeEventListener('resize',resize);};
  },[open]);
  useEffect(()=>{if(!closing)return;const timer=setTimeout(()=>panel.current?.close(),360);return()=>clearTimeout(timer);},[closing]);
  return <header className={`sk-header ${scrolled?'is-scrolled':''}`}>
    <a className="sk-skip" href="#main">{t.skip}</a>
    <Brand c={c}/>
    <nav className="sk-desktop-nav" aria-label={t.menu}><a href="/services/">{t.treatments}</a><a href="/gallery/">{t.navGallery}</a><a href="/about/">{t.about}</a><a href="/contact/">{t.visit}</a></nav>
    <div className="sk-header-actions"><a className="sk-header-phone" href={`tel:${c.phone}`}><Phone size={20} aria-hidden="true"/>{c.phoneDisplay}</a><LanguageSwitch language={language} onChange={onLanguage}/><Book c={c} label={t.bookShort} compact className="sk-header-book"/><button className="sk-menu-button" ref={toggle} onClick={()=>{setClosing(false);setOpen(true);}} aria-expanded={open} aria-controls="mobile-menu" aria-haspopup="dialog" aria-label={t.menu}><Menu size={26}/></button></div>
    <dialog ref={panel} id="mobile-menu" className={`sk-menu-dialog ${closing?'is-closing':''}`} aria-label={t.menu} onCancel={e=>{e.preventDefault();closeMenu();}} onClose={()=>{setOpen(false);setClosing(false);toggle.current?.focus();}}>
      <div className="sk-menu-shell">
        <div className="sk-menu-top"><Brand c={c}/><div><LanguageSwitch language={language} onChange={onLanguage}/><button type="button" className="sk-menu-close" onClick={closeMenu} aria-label={t.close}><X size={28}/></button></div></div>
        <nav className="sk-mobile-nav" id="mobile-nav" aria-label={t.menu}>{[['/',t.home],['/services/',t.treatments],['/gallery/',t.navGallery],['/about/',t.about],['/contact/',t.visit],['/book/',t.request]].map(([href,label])=><a key={href} href={href} onClick={()=>panel.current?.close()}>{label}</a>)}</nav>
        <div className="sk-menu-bottom"><span>{t.location}</span><a href={`tel:${c.phone}`}>{c.phoneDisplay}</a></div>
      </div>
    </dialog>
  </header>;
}

// Hero: direction C's layout. The right side is A's proof (the real before/after that wipes on its own, her crescent
// behind it, a second real photo overlapping) set inside C's doorway arch. With reduced motion the wipe rests half and half.
function Hero({ c,t }) {
  const ba=c.heroBeforeAfter;
  return <section className="sk-hero"><img className="sk-hero-shadow" src={IMG('florals-shadow')} alt="" width="1600" height="900"/><div className="sk-container sk-hero-grid">
    <div className="sk-hero-copy"><h1><span className="sk-h1-lead">{t.heroTitleLead}</span>{t.heroTitleScript&&<>{' '}<span className="sk-script">{t.heroTitleScript}</span></>}</h1><p className="sk-lede">{t.heroLine}</p>
      <div className="sk-cta-row"><Book c={c} label={t.bookAppointment}/><Link href={`tel:${c.phone}`}>{t.orCall.replace('{phone}',c.phoneDisplay)}</Link></div>
      <Rating c={c} t={t} href="#reviews"/></div>
    <figure className="sk-arch-wrap"><div className="sk-arch-stack"><div className="sk-arch"><div className="sk-ba-stage" role="img" aria-label={t.heroPhotoAlt}>
      <img className="sk-ba-after" src={ba.after} alt="" width={ba.width} height={ba.height} fetchpriority="high"/><span className="sk-tab sk-tab-r sk-tab-gold" aria-hidden="true">{t.after}</span>
      <div className="sk-ba-before" aria-hidden="true"><img src={ba.before} alt="" width={ba.width} height={ba.height}/><span className="sk-tab sk-tab-l">{t.before}</span></div>
      <span className="sk-ba-line" aria-hidden="true"/>
    </div></div><Photo c={c} className="sk-hero-tile" src={IMG('brows-shading-1')} alt={t.galleryShading} width="740" height="740" eager/></div></figure>
  </div><div className="sk-container sk-hero-bar"><ContactBar c={c} t={t}/></div></section>;
}
// Band under the hero: her two menus with their starting prices, then the two facts a new visitor asks about.
function Band({c,t}) {
  return <section className="sk-band" aria-label={t.treatments}><ul className="sk-container sk-band-list">
    {MENUS.map(([key,category,,,icon])=><li key={key}><a href={`/services/#${key}`}><Ring name={icon}/><span className="sk-band-text"><strong>{t[key]}</strong><span>{fromPrice(c,t,category)}</span></span></a></li>)}
    <li><div><Ring name="certified"/><span className="sk-band-text"><strong>{t.bandYears}</strong><span>{t.bandLicensed}</span></span></div></li>
    <li><a href="/#reviews"><span className="sk-ring sk-ring-src"><GoogleG size={20}/><YelpMark size={20}/></span><span className="sk-band-text"><strong>{c.reviewSummary.rating.toFixed(1)} <RatingStars value={c.reviewSummary.rating} size={16}/></strong><span>{t.ratingCount}</span></span></a></li>
  </ul></section>;
}
// C's espresso bar, reduced to where, when and the language spoken. The phone number lives in the header and the hero.
function ContactBar({c,t}) {
  return <div className="sk-contact-bar"><a href={c.mapUrl} target="_blank" rel="noreferrer"><MapPin size={22} aria-hidden="true"/><span>{c.address}</span></a><span><Clock3 size={22} aria-hidden="true"/><span>{t.hours}</span></span><span lang="vi"><Languages size={22} aria-hidden="true"/><span>{c.translations.vi.bandLanguage}</span></span></div>;
}
// A real pair shown the way C frames it: two photos, BEFORE and AFTER tabs, her mark on the seam. Singles are one frame.
function Frames({c,t,item}) {
  const label=t.work[item.label];const mark=null;
  if(item.layout==='single')return <div className="sk-frames"><div className="sk-frame"><Photo c={c} {...item.photo} alt={label}/></div></div>;
  return <div className={`sk-frames sk-frames-${item.layout}`}>
    <div className="sk-frame"><Photo c={c} {...item.before} alt={`${label}: ${t.before}`}/><span className="sk-tab sk-tab-l">{t.before}</span></div>
    <div className="sk-frame"><Photo c={c} {...item.after} alt={`${label}: ${t.after}`}/><span className={`sk-tab ${item.layout==='split'?'sk-tab-r':'sk-tab-l'} sk-tab-${item.tone||'gold'}`}>{t.after}</span></div>{mark}</div>;
}
function Work({c,t}) {
  const p=c.brand.markPaths;
  return <section className="sk-results" id="results" style={{'--mark-crescent':p.crescentColor,'--mark-letters':p.lettersColor}}><div className="sk-container"><SecHead title={t.workTitle}/>
    <div className="sk-res-grid">{c.work.items.filter(i=>i.layout!=='single').slice(0,4).map((item,k)=><article className={`sk-res-card sk-res-${item.layout} sk-gallery-item reveal`} style={{'--i':k%4}} key={item.id}><Frames c={c} t={t} item={item}/><h3 className="sk-res-cap">{t.work[item.label]}</h3></article>)}</div>
    <p className="sk-res-more"><Link href="/gallery/">{t.seeGallery}<ArrowRight size={20} aria-hidden="true"/></Link></p>
  </div></section>;
}
// Gallery: every real pair, then healed results from the studio's own Yelp uploads.
function Gallery({c,t}) {
  return <section className="sk-results sk-gallery-page"><div className="sk-container"><SecHead title={t.galleryTitle} as="h1"/>
    <div className="sk-res-grid">{c.work.items.filter(i=>i.layout!=='single').map((item,k)=><article className={`sk-res-card sk-res-${item.layout} reveal`} style={{'--i':k%4}} key={item.id}><Frames c={c} t={t} item={item}/><h2 className="sk-res-cap">{t.work[item.label]}</h2></article>)}</div>
    <div className="sk-gal-grid">{[...c.work.items.filter(i=>i.layout==='single').map(i=>({...i.photo,id:i.id,label:i.label})),...c.gallery].map((g,k)=><figure className="sk-gal-item reveal" style={{'--i':k%4}} key={g.id}><Photo c={c} src={g.src} width={g.width} height={g.height} alt={t.work[g.label]}/><figcaption>{t.work[g.label]}</figcaption></figure>)}</div>
  </div></section>;
}
// Her two menus as C's two cards, every price listed. On /services/ (detail) each row also carries its description and a
// Request link that preselects the treatment on the booking page.
function MenuCards({c,t,language,detail=false}) {
  return <div className="sk-treatment-pair">{MENUS.map(([key,,icons,photo],k)=><article className={`sk-treatment-feature sk-menu-${key} reveal`} style={{'--i':k}} id={detail?key:undefined} key={key}>
    <header className="sk-menu-head"><div><h3 className="sk-menu-title" aria-label={t[key]}><span className="sk-mt-caps" aria-hidden="true">{t[`${key}Caps`]}</span><span className="sk-mt-script" aria-hidden="true">{t[`${key}Script`]}</span></h3><p>{t[`${key}Desc`]}</p></div><div className="sk-treatment-image"><Photo c={c} src={IMG(photo)} width="1120" height="1400"/></div></header>
    <ul className="sk-prices">{ORDER[key].map(n=>{const s=service(c,n);const local=language==='vi'?s.vi:s;return <li key={s.id} className={detail?'sk-service-card':undefined} data-service-id={detail?s.id:undefined}>
      <span className="sk-p-name">{local.name}</span><span className="sk-p-dots" aria-hidden="true"/><span className="sk-p-price">{price(s,t)}</span>
      {(detail||n===11)&&<span className="sk-p-desc">{local.description}</span>}
      {detail&&<Link href={`/book/?treatment=${s.id}`} className="sk-card-request" aria-label={`${t.requestShort}: ${local.name}`}>{t.requestShort}</Link>}
    </li>;})}</ul>
    {key==='makeup'&&<ul className="sk-styles">{['hairstroke','powder'].map(n=><li key={n}><img src={`/art/brow-${n}.svg`} alt="" width="220" height="110" loading="lazy"/><span>{t.tech[n].name}</span></li>)}</ul>}
    <IconRow names={icons} t={t} className="sk-menu-icons"/>
    {detail?<Book c={c} label={t.request}/>:<Link href={`/services/#${key}`} aria-label={`${t.menuLink}: ${t[key]}`}>{t.menuLink}<ArrowRight size={20} aria-hidden="true"/></Link>}
  </article>)}</div>;
}
function Treatments({c,t,language}) {
  return <section className="sk-treatments"><img className="sk-treat-shadow" src={IMG('shadow-leaves')} alt="" width="1600" height="900" loading="lazy"/><div className="sk-container"><SecHead title={t.servicesTitle} center id="treatments"/><MenuCards c={c} t={t} language={language}/></div></section>;
}
// Reviews: C's espresso panel. The cards drift sideways on a loop; hover, focus or Pause stops them, reduced motion
// shows a row you scroll yourself. The rating is shown without a review count.
function ReviewCard({review:r,t,dup=false}) {
  return <li className={`sk-rev ${dup?'':'sk-client-review'}`}>
    <span role="img" aria-label={t.reviewRating.replace('{rating}',r.rating)}><Stars n={r.rating} size={20}/></span>
    <blockquote lang={r.originalLanguage}>{r.text}</blockquote>
    {r.photos?.length>0&&<div className={`sk-rev-photos sk-rev-photos-${r.photos.length}`}>{r.photos.map(ph=><img key={ph.src} src={ph.src} width={ph.width} height={ph.height} alt={dup?'':t.reviewPhotoAlt.replace('{author}',r.author)} loading="lazy" decoding="async"/>)}</div>}
    <p className="sk-rev-by"><span className="sk-rev-name">{r.author}</span>{r.source==='yelp'?<span className="sk-rev-src" role="img" aria-label={t.yelpReview}><YelpMark size={22}/></span>:<span className="sk-rev-src" role="img" aria-label={t.googleReview}><GoogleG size={22}/></span>}</p>
  </li>;
}
function Reviews({c,t}) {
  const [held,setHeld]=useState(false);const [still,setStill]=useState(false);const strip=useRef(null);
  useEffect(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)setStill(true);},[]);
  // The strip drifts on its own; hovering, focusing or touching it hands control to the visitor, who can scroll it
  // freely (trackpad, wheel, swipe). It loops by wrapping one set's width.
  useEffect(()=>{const el=strip.current;if(!el||still)return;let raf,last=performance.now(),pos=el.scrollLeft,paused=false,idle;
    const stop=()=>{paused=true;clearTimeout(idle);};const go=()=>{clearTimeout(idle);idle=setTimeout(()=>{paused=false;pos=el.scrollLeft;last=performance.now();},1200);};
    const wrap=()=>{const set=el.querySelector('.sk-rev-set');if(!set)return;const w=set.getBoundingClientRect().width+parseFloat(getComputedStyle(el.firstElementChild).columnGap||0);if(el.scrollLeft>=w)el.scrollLeft-=w;else if(el.scrollLeft<=0&&paused)el.scrollLeft+=w;};
    // The position is kept as an exact number: browsers round scrollLeft to whole pixels, and reading it back each
    // frame at under a pixel per frame stalls the strip. It wraps by exactly one set, so the loop never ends.
    const setWidth=()=>{const set=el.querySelector('.sk-rev-set');return set?set.getBoundingClientRect().width+parseFloat(getComputedStyle(el.firstElementChild).columnGap||0):0;};
    const tick=t=>{const dt=Math.min(64,t-last);last=t;if(!paused&&!document.hidden){const w=setWidth();pos+=dt*0.035;if(w&&pos>=w)pos-=w;el.scrollLeft=pos;}raf=requestAnimationFrame(tick);};
    const onScroll=()=>{if(paused)wrap();};
    el.addEventListener('pointerenter',stop);el.addEventListener('pointerleave',go);el.addEventListener('focusin',stop);el.addEventListener('focusout',go);el.addEventListener('touchstart',stop,{passive:true});el.addEventListener('touchend',go);el.addEventListener('scroll',onScroll,{passive:true});
    raf=requestAnimationFrame(tick);
    return()=>{cancelAnimationFrame(raf);clearTimeout(idle);el.removeEventListener('pointerenter',stop);el.removeEventListener('pointerleave',go);el.removeEventListener('focusin',stop);el.removeEventListener('focusout',go);el.removeEventListener('touchstart',stop);el.removeEventListener('touchend',go);el.removeEventListener('scroll',onScroll);};
  },[still]);
  if(!c.reviews?.length)return null;
  return <section className="sk-reviews" id="reviews"><img className="sk-rev-crescent" src="/art/crescent.svg" alt="" width="520" height="537" loading="lazy"/>
    <div className="sk-container"><div className="sk-rev-head reveal"><div><Strokes/><h2>{t.reviewsDescription}</h2><Rating c={c} t={t} size={22} href={c.googleReviewsUrl}/></div>
      <div className="sk-rev-actions"><Link href={c.googleReviewsUrl} target="_blank" rel="noreferrer">{t.googleReviews}</Link><Link href={c.yelpUrl} target="_blank" rel="noreferrer">{t.yelpReviews}</Link></div></div></div>
    <div ref={strip} className={`sk-marquee sk-marquee-js ${still?'is-still':''}`} role="region" aria-label={t.reviewsTitle} tabIndex={0}><div className="sk-track">
      <ul className="sk-rev-set">{c.reviews.map(r=><ReviewCard review={r} t={t} key={r.author}/>)}</ul>
      {!still&&[1].map(n=><ul className="sk-rev-set" aria-hidden="true" key={n}>{c.reviews.map(r=><ReviewCard review={r} t={t} dup key={r.author}/>)}</ul>)}
    </div></div>
  </section>;
}
// Meet Truc: C's arch photo and 20 YEARS seal, B's stroke flourish and fact rows, C's signature and Instagram link.
// The photo is a studio upload whose subject is not confirmed, so its caption says only "At the studio."
function Meet({c,t}) {
  return <section className="sk-meet" id="meet"><div className="sk-container sk-meet-grid">
    <div className="sk-about-photo reveal"><img className="sk-about-sprig" src={IMG('sprig-eucalyptus')} alt="" width="1120" height="1400" loading="lazy"/><figure className="sk-tall-arch"><Photo c={c} src={c.meetPhoto.src} alt={t.meetPhotoAlt} width={c.meetPhoto.width} height={c.meetPhoto.height}/></figure>
      <div className="sk-seal" aria-hidden="true"><span className="sk-seal-n">{c.artist.yearsExperience}</span><span className="sk-seal-t">{t.sealYears}</span></div></div>
    <div className="sk-meet-copy reveal"><Strokes/><h2>{t.artistTitle}</h2><p className="sk-bio">{t.meetBio}</p>
      <ul className="sk-facts"><li><Ring name="hairstroke"/>{t.meetFactYears}</li><li><Ring name="certified"/>{t.meetFactLicensed}</li><li><Ring name="language"/><span lang="vi">{c.translations.vi.bandLanguage}</span></li></ul>
      <div className="sk-sign-row"><span className="sk-script sk-sign" aria-hidden="true">{c.artist.name}</span><a className="sk-ig" href={c.artist.instagram} target="_blank" rel="noreferrer" aria-label={`${t.instagram}: @trucle_3deyebrows`}><InstagramMark size={24}/><span>@trucle_3deyebrows</span></a></div></div>
  </div></section>;
}
// Visit: B's map card with the details card overlapping it. On /contact/ this section carries the page's main heading.
function Visit({c,t,language,main=false}) {
  return <section className="sk-visit" id="visit"><div className="sk-container"><SecHead title={t.studioTitle} as={main?'h1':'h2'}/>
    {main&&<figure className="sk-storefront reveal"><Photo c={c} src="/web/storefront.webp" width="1600" height="672" alt={t.storefrontAlt}/></figure>}
    <div className="sk-visit-grid"><div className="sk-map sk-map-frame reveal"><iframe src={`${c.mapEmbedUrl}&hl=${language||'en'}`} width="600" height="450" title={t.mapTitle} allowFullScreen loading="lazy" onLoad={e=>e.currentTarget.classList.add('is-loaded')} referrerPolicy="strict-origin-when-cross-origin"/></div>
      <div className="sk-vcard reveal" style={{'--i':1}}><dl>
        <div><dt>{t.labelAddress}</dt><dd><address>{c.address}</address>{c.locatedIn} · <a href={c.mapUrl} target="_blank" rel="noreferrer">{t.directions}</a></dd></div>
        <div><dt>{t.labelHours}</dt><dd>{t.hours}<br/>{t.sunday}</dd></div>
        <div><dt>{t.labelPhone}</dt><dd><a href={`tel:${c.phone}`}>{c.phoneDisplay}</a></dd></div></dl>
        <p className="sk-vi" lang="vi"><Icon name="language"/><span>{c.translations.vi.bandLanguage}</span></p>
        <div className="sk-panel-act"><Book c={c} label={t.request}/><Link href={`tel:${c.phone}`}>{t.call} {c.phoneDisplay}</Link></div>
        </div></div>
  </div></section>;
}

function PhotoPlaceholder({c,photo,alt}) {
  return <div className="sk-photo-placeholder"><Photo c={c} src={photo.src} alt={alt||photo.alt} width={photo.width} height={photo.height}/></div>;
}
// Photo slots render only once a real photo is in the config; empty frames never ship.
function Artist({c,t}) {const photo=c.artist.photo?.src;return <section className="sk-artist" id="artist"><div className={`sk-container sk-artist-grid ${photo?'':'sk-no-photo'}`}>{photo&&<div className="sk-artist-portrait reveal"><PhotoPlaceholder c={c} photo={c.artist.photo} alt={t.artistPhotoAlt}/></div>}<div className="sk-artist-copy reveal"><Strokes/><h1 className="sk-artist-heading">{t.artistTitle}</h1><p>{t.artistBio}</p><div className="sk-actions"><Book c={c} label={t.bookAppointment}/><a className="sk-ig" href={c.artist.instagram} target="_blank" rel="noreferrer" aria-label={`${t.instagram}: @trucle_3deyebrows`}><InstagramMark size={24}/><span>@trucle_3deyebrows</span></a></div></div></div></section>;}
function About({c,t}) {const photo=c.aboutPhoto?.src;return <><Artist c={c} t={t}/><section className={`sk-about-detail sk-container ${photo?'':'sk-no-photo'}`}>{photo&&<PhotoPlaceholder c={c} photo={{...c.aboutPhoto,src:IMG('studio-front-desk')}}/>}<div><Strokes/><h2>{t.careTitle}</h2><p>{t.careDescription}</p><div className="sk-about-facts"><div><MapPin size={24} aria-hidden="true"/><div><strong>{c.locatedIn}</strong><address>{c.streetAddress}, {c.city}</address></div></div><div><Clock3 size={24} aria-hidden="true"/><div><strong>{t.hours}</strong><p>{t.sunday}</p></div></div></div><Link href="/services/">{t.treatmentPrices}<ArrowRight size={20} aria-hidden="true"/></Link></div></section><Reviews c={c} t={t}/><Appointment c={c} t={t}/></>;}
function Appointment({c,t}) {return <section className="sk-appointment"><div className="sk-container sk-appointment-grid"><div className="reveal"><Strokes/><h2>{t.appointmentTitle}</h2><p>{t.appointmentDesc}</p><Book c={c} label={t.request}/></div><ol>{[1,2,3].map(n=><li key={n} className="reveal" style={{'--i':n-1}}><span aria-hidden="true">{n}</span><div><h3>{t[`step${n}`]}</h3><p>{t[`step${n}desc`]}</p></div></li>)}</ol></div></section>;}
function FAQ({c,t}) {return <section className="sk-faq sk-container"><div className="reveal"><Strokes/><h2>{t.faqTitle}</h2><Link href={`tel:${c.phone}`}>{t.call} {c.phoneDisplay}</Link></div><div>{t.faqs.map((f,i)=><details key={i}><summary>{f.question}<Plus size={22} aria-hidden="true"/></summary><p>{f.answer}</p></details>)}</div></section>;}
// The full botanical band runs edge to edge into the footer on every page.
function Footer({c,t}) {return <div className="sk-footer-wrap"><img className="sk-band-img" src={IMG('botanical-band')} alt="" width="1600" height="686" loading="lazy"/><footer className="sk-footer"><div className="sk-container"><div className="sk-footer-main"><div><Brand c={c}/><p>{t.footerLine}</p></div><div><a href="/services/">{t.treatmentPrices}</a><a href="/about/">{t.about}</a><a href={c.artist.instagram} target="_blank" rel="noreferrer">Instagram</a></div><div><a href={`tel:${c.phone}`}>{c.phoneDisplay}</a><a href={c.mapUrl} target="_blank" rel="noreferrer">{c.address}</a><a href="/book/">{t.request}</a></div></div><div className="sk-footer-bottom"><span>© 2026 {c.shortName}</span><a href="/privacy/">{t.privacy}</a></div></div></footer></div>;}

// Services intro: B's face map. Choosing brows, eyes, lips or skin redraws that part of the face and shows its
// treatments. Without JavaScript all four panels are listed.
const ZONES=[['brows','makeup',[11,10,12],['natural','hairstroke','lasting','custom'],'brows-1',{left:'13.5%',top:'32%'},false],
  ['eyes','makeup',[13],['precise','lasting','safe','custom'],null,{left:'88%',top:'41.5%'},false],
  ['lips','makeup',[15,14],['lips','lasting','healing','confidence'],'lip-blush',{left:'17.5%',top:'72.7%'},true],
  ['skin','skin',[1,6,2,5,3,7,8,9,4],['cleanse','hydrate','brighten','soothe'],'acne',{left:'88%',top:'61.2%'},true]];
const HITS=[['skin',{left:'34%',top:'20.5%',width:'32%',height:'11%'}],['skin',{left:'23%',top:'49.5%',width:'20%',height:'13%'}],['skin',{left:'57%',top:'49.5%',width:'20%',height:'13%'}],['brows',{left:'24%',top:'32.4%',width:'52%',height:'7.4%'}],['eyes',{left:'27%',top:'40.2%',width:'46%',height:'8.6%'}],['lips',{left:'38.5%',top:'63%',width:'23%',height:'9.4%'}]];
// /services/: her two menus with every price, the benefit icons, then the FAQ.
function Services({c,t,language}) {
  return <>
    <section className="sk-treatments sk-treatments-full"><img className="sk-treat-shadow" src={IMG('shadow-leaves')} alt="" width="1600" height="900" loading="lazy"/><div className="sk-container"><SecHead title={t.servicesTitle} center as="h1"/><MenuCards c={c} t={t} language={language} detail/>
</div></section>
    <FAQ c={c} t={t}/></>;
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
  // The day buttons depend on today's date, so they are filled in on the visitor's device, not when the page is built.
  const [days,setDays]=useState([]);useEffect(()=>setDays(openDays(c,language)),[c,language]);
  useEffect(()=>{const id=new URLSearchParams(location.search).get('treatment');if(c.services.some(s=>s.id===id))setForm(f=>({...f,treatment:id}));},[c]);
  useEffect(()=>{if(review)summary.current?.focus();},[review]);
  const set=(name,value)=>{setError('');setInvalidField('');setReview(false);setForm(f=>({...f,[name]:value}));};
  const update=e=>set(e.target.name,e.target.value);
  const submit=e=>{e.preventDefault();let issue='';let field=['treatment','date','name','phone'].find(key=>!form[key].trim())||'';if(field)issue='requiredError';else if(!days.some(d=>d.value===form.date)){issue='dateError';field='date';}else if(form.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)){issue='emailError';field='email';}setError(issue);setInvalidField(field);if(!issue)setReview(true);else (field==='date'?document.querySelector('.sk-days input'):field==='treatment'?document.querySelector('.sk-picks input'):document.getElementById(field))?.focus();};
  const selected=c.services.find(s=>s.id===form.treatment);
  const [menu,setMenu]=useState('makeup');useEffect(()=>{if(selected)setMenu(selected.category==='Advanced Skincare'?'skin':'makeup');},[selected?.id]);
  const name=s=>language==='vi'?s.vi.name:s.name;
  const groups=[['makeup','Permanent Makeup'],['skin','Advanced Skincare']];
  return <section className="sk-booking sk-container">
    <div className="sk-booking-intro"><Strokes/><h1>{t.bookTitle}</h1><p className="sk-preview-notice">{t.previewNotice} <a href={`tel:${c.phone}`}>{c.phoneDisplay}</a></p><figure className="sk-booking-arch"><Photo c={c} src={c.meetPhoto.src} width={c.meetPhoto.width} height={c.meetPhoto.height} alt={t.meetPhotoAlt}/></figure><ul className="sk-booking-facts"><li><MapPin size={20} aria-hidden="true"/><span>{c.address}</span></li><li><Clock3 size={20} aria-hidden="true"/><span>{t.hours}</span></li></ul></div>
    <div className="sk-booking-panel">{!review?<form onSubmit={submit} noValidate data-endpoint="">
      <Step n={1} done={!!form.treatment} title={t.stepTreatment}><div className="sk-menu-toggle" role="group" aria-label={t.treatmentLabel} style={{'--k':groups.findIndex(([k])=>k===menu)}}>{groups.map(([key])=><button type="button" key={key} aria-pressed={menu===key} onClick={()=>setMenu(key)}>{t[key]}</button>)}<span className="sk-menu-toggle-pill" aria-hidden="true"/></div>
        <div className="sk-picks" role="radiogroup" aria-label={t[menu]} aria-describedby="booking-error" key={menu}>{c.services.filter(s=>s.category===groups.find(([k])=>k===menu)[1]).map((s,i)=><label className="sk-pick" key={s.id} style={{'--i':i}}><input type="radio" name="treatment" value={s.id} checked={form.treatment===s.id} onChange={update} aria-invalid={invalidField==='treatment'}/><span className="sk-pick-row"><span className="sk-pick-check" aria-hidden="true"><Check size={16} strokeWidth={2.5}/></span><span className="sk-pick-name">{name(s)}</span><span className="sk-pick-price">{s.startingAt?<small>{t.from} </small>:null}${s.priceUsd}</span></span></label>)}</div></Step>
      <Step n={2} done={!!form.date} title={t.stepDay}><div className="sk-days" role="radiogroup" aria-label={t.dateLabel} aria-describedby="booking-error">{days.map(d=><label key={d.value} className="sk-day"><input type="radio" name="date" value={d.value} checked={form.date===d.value} onChange={update} aria-invalid={invalidField==='date'}/><span><small>{d.weekday}</small>{d.date}</span></label>)}</div></Step>
      <Step n={3} done={!!(form.name.trim()&&form.phone.trim())} title={t.stepDetails}><div className="sk-fields"><div><label htmlFor="name">{t.nameLabel}</label><input id="name" name="name" aria-invalid={invalidField==='name'} aria-describedby="booking-error" autoComplete="name" value={form.name} onChange={update} required/></div><div><label htmlFor="phone">{t.phoneLabel}</label><input id="phone" name="phone" aria-invalid={invalidField==='phone'} aria-describedby="booking-error" type="tel" autoComplete="tel" value={form.phone} onChange={update} required/></div><div className="sk-field-wide"><label htmlFor="email">{t.emailLabel}</label><input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={update} aria-describedby="booking-error" aria-invalid={invalidField==='email'}/></div></div></Step>
      <p role="alert" id="booking-error">{error?t[error]:''}</p>{selected&&<p className="sk-booking-sum" aria-live="polite"><span>{name(selected)}</span>{form.date&&<span>{longDate(form.date,language)}</span>}<b>{selected.startingAt?`${t.from} `:''}${selected.priceUsd}</b></p>}<Book c={c} label={t.review} submit className="sk-submit"/>
    </form>:<div className="sk-review"><h2 ref={summary} tabIndex="-1">{t.reviewTitle}</h2><dl>{[[t.treatmentLabel,selected&&name(selected)],[t.dateLabel,longDate(form.date,language)],[t.nameLabel,form.name],[t.phoneLabel,form.phone],...(form.email?[[t.emailLabel,form.email]]:[])].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p role="status">{t.previewNotice}</p><div className="sk-actions"><Link href={`tel:${c.phone}`}>{t.call} {c.phoneDisplay}</Link><button className="sk-text-link" type="button" onClick={()=>setReview(false)}>{t.edit}</button></div></div>}</div>
  </section>;
}
export default function SkincarePreview({config:c,page='home'}) {
  const [language,setLanguage]=useState('en');const t=c.translations[language];
  // The entrance pre-state is on from the first paint (an inline script in index.html adds .sk-js, and the CSS hides
  // these groups), so after hydration everything, including what is already on screen, arrives in sequence without
  // ever being shown first and hidden again. The inline script drops .sk-js if this never runs.
  useIsoLayout(()=>{
    const groups=['.sk-sec-head','.sk-res-grid>*','.sk-res-more','.sk-treatment-pair>*','.sk-prices>li','.sk-menu-icons>li','.sk-styles>li','.sk-meet-grid>*','.sk-facts>li','.sk-visit-grid>*','.sk-storefront','.sk-gal-grid>*','.sk-rev-head','.sk-faq>*','.sk-faq details','.sk-about-detail>*','.sk-artist-grid>*','.sk-booking>*'];
    groups.forEach(sel=>document.querySelectorAll(sel).forEach(el=>{if(el.closest('.sk-hero'))return;el.classList.add('reveal');if(!el.style.getPropertyValue('--i')){const sib=[...el.parentElement.children].indexOf(el);el.style.setProperty('--i',Math.min(sib,8));}}));
    document.documentElement.classList.add('sk-js');window.__skReady=true;
  },[page]);
  useScrollReveal();
  useEffect(()=>{try{const stored=localStorage.getItem('ebrows-preview-language');if(stored==='vi')setLanguage('vi');}catch{}},[]);
  useEffect(()=>{document.documentElement.lang=language;document.title=c.seo?.[page]?.title||c.shortName;try{localStorage.setItem('ebrows-preview-language',language);}catch{}},[language,page,t,c]);
  return <div className={`sk-site sk-page-${page}`}><Header c={c} t={t} language={language} onLanguage={setLanguage}/><span className="sk-sr-only" role="status">{t.languageStatus}</span><main id="main">{page==='home'?<><Hero c={c} t={t}/><Work c={c} t={t}/><Treatments c={c} t={t} language={language}/><Reviews c={c} t={t}/><Meet c={c} t={t}/><Visit c={c} t={t} language={language}/></>:page==='services'?<Services c={c} t={t} language={language}/>:page==='book'?<Booking c={c} t={t} language={language}/>:page==='privacy'?<section className="sk-container sk-privacy"><Strokes/><h1>{t.privacy}</h1><p>{t.privacyText}</p></section>:page==='gallery'?<Gallery c={c} t={t}/>:page==='about'?<About c={c} t={t}/>:page==='notfound'?<section className="sk-container sk-privacy sk-not-found"><Strokes/><h1>{t.notFoundTitle}</h1><p>{t.notFoundText}</p><div className="sk-actions"><Link href="/services/">{t.treatmentPrices}<ArrowRight size={20} aria-hidden="true"/></Link><Link href="/">{t.home}</Link></div></section>:<><Visit c={c} t={t} language={language} main/><FAQ c={c} t={t}/></>}</main><Footer c={c} t={t}/>{page!=='book'&&<div className="sk-sticky-bar"><Book c={c} label={t.bookShort} compact/><Link href={`tel:${c.phone}`}><Phone size={20} aria-hidden="true"/>{t.call}</Link></div>}</div>;
}
