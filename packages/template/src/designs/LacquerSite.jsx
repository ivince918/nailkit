import React, { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowRight, Menu, X, Plus, Minus } from 'lucide-react'
import { Lightbox } from '../components/Primitives.jsx'
import { LocationBooking, locationBookLink } from '../sections/Locations.jsx'
import { DAYS, fmtTime } from '../hooks/useOpenNow.js'
import { linksFor } from '../page.jsx'
import './lacquer.css'

function Photo({ photo, className = '', eager = false, sizes = '50vw' }) {
  if (!photo) return null
  return <img className={className} src={photo.src} srcSet={photo.srcSm ? `${photo.srcSm} ${photo.smallWidth || 800}w, ${photo.src} ${photo.width}w` : undefined} sizes={sizes} width={photo.width} height={photo.height} alt={photo.alt} loading={eager ? 'eager' : 'lazy'} fetchpriority={eager ? 'high' : undefined} decoding="async" />
}

function Wordmark({ config, href = '/' }) {
  const names = config.studio?.wordmark || [config.name]
  return <a className="lacquer-wordmark" href={href} aria-label={`${config.name} home`}><span>{names[0]}</span>{names[1] && <span><i>&</i> {names[1]}</span>}</a>
}

function Header({ config, page }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const links = linksFor(config, page)
  useEffect(() => {
    const close = event => { if (event.key === 'Escape' && open) { setOpen(false); toggle.current?.focus() } }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])
  return <>
    <div className="lacquer-topline"><span>{config.studio.localityLine}</span><a href={links.visit}>{config.studio.topbarLink} <ArrowUpRight size={11} aria-hidden="true" /></a></div>
    <header className="lacquer-header" id="top" tabIndex={-1}>
      <Wordmark config={config} href={links.home} />
      <nav className={`lacquer-nav ${open ? 'is-open' : ''}`} id="lacquer-nav" aria-label="Main navigation">
        <a href={links.services} onClick={() => setOpen(false)}>The treatments</a><a href={links.gallery} aria-current={page === 'gallery' ? 'page' : undefined} onClick={() => setOpen(false)}>The lookbook</a><a href={links.visit} onClick={() => setOpen(false)}>Our salons</a>
      </nav>
      <a className="lacquer-button lacquer-header-cta" href={links.book}>Plan your visit <ArrowUpRight size={15} aria-hidden="true" /></a>
      <button className="lacquer-menu-toggle" ref={toggle} onClick={() => setOpen(!open)} aria-controls="lacquer-nav" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X size={22} /> : <Menu size={22} />}</button>
    </header>
  </>
}

function Hero({ config, onView }) {
  const studio = config.studio
  const moods = studio.moods.filter(mood => config.photos.some(photo => photo.src === mood.photo))
  const [active, setActive] = useState(0)
  const selected = moods[active]
  const photo = config.photos.find(item => item.src === selected?.photo) || config.heroImage
  const location = config.locations.find(item => item.id === photo?.locationId)
  const swatches = useRef([])
  function handleKey(event, index) {
    let next
    if (event.key === 'ArrowRight') next = (index + 1) % moods.length
    if (event.key === 'ArrowLeft') next = (index - 1 + moods.length) % moods.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = moods.length - 1
    if (next !== undefined) { event.preventDefault(); setActive(next); swatches.current[next]?.focus() }
  }
  return <section className="lacquer-hero" aria-labelledby="lacquer-title" style={{'--mood-surface': selected?.surface || '#d8c8e6'}}>
    <div className="lacquer-hero-copy">
      <p className="lacquer-eyebrow lacquer-enter">{studio.heroEyebrow}</p>
      <h1 id="lacquer-title" className="lacquer-enter">{studio.headline[0]}<br /><em>{studio.headline[1]}</em></h1>
      <p className="lacquer-hero-sub lacquer-enter">{studio.heroDescription}</p>
      <div className="lacquer-hero-actions lacquer-enter"><a className="lacquer-button" href={config.pages.book}>Find your salon <ArrowUpRight size={17} aria-hidden="true" /></a><a className="lacquer-text-link" href={config.pages.gallery}>Explore the looks <ArrowRight size={15} aria-hidden="true" /></a></div>
      <div className="lacquer-swatch-picker lacquer-enter"><p className="lacquer-eyebrow">{studio.swatchPrompt}</p><div className="lacquer-swatches" role="group" aria-label="Nail inspiration colors">{moods.map((mood,index) => <button ref={element => { swatches.current[index] = element }} key={mood.label} className={active === index ? 'is-active' : ''} style={{ '--swatch': mood.color }} onClick={() => setActive(index)} onKeyDown={event => handleKey(event,index)} aria-pressed={active === index} aria-controls="lacquer-featured-look" aria-label={`View ${mood.label} nails`}><span className="lacquer-nail-swatch" aria-hidden="true" /><span className="lacquer-swatch-number">0{index + 1}</span></button>)}</div><span className="lacquer-selected-shade" aria-live="polite">{selected?.label} <span>— {selected?.note}</span></span></div>
    </div>
    <div className="lacquer-hero-art" data-counter-tint={studio.counterArtwork?.tint === false ? 'none' : undefined}>
      {studio.counterArtwork && <><img className="lacquer-counter-backdrop" src={studio.counterArtwork.src} alt="" aria-hidden="true" fetchpriority="high" />{studio.counterArtwork.tint !== false && <div className="lacquer-counter-wash" aria-hidden="true" />}</>}
      <div className="lacquer-counter-label" aria-hidden="true"><span>{studio.counterLabel}</span><strong>{studio.counterLabelSub}</strong></div>
      <div className="lacquer-photo-index"><span>THE COLOR EDIT</span><span>NO. 0{active + 1}</span></div>
      <figure className="lacquer-main-photo" id="lacquer-featured-look"><button onClick={() => onView(photo)} aria-label={`Enlarge ${photo.alt}`}><Photo key={photo.src} photo={photo} eager sizes="(max-width: 700px) 85vw, 42vw" /><span className="lacquer-photo-open"><ArrowUpRight size={20} aria-hidden="true" /></span></button><figcaption><span>{selected?.label}</span><span>{location?.name}</span></figcaption></figure>
      <span className="lacquer-vertical-note">{studio.heroMarginNote}</span>
      <div className="lacquer-counter-seal" aria-hidden="true"><span>{studio.sealTop}</span><strong>{studio.sealMain}</strong><span>{studio.sealBottom}</span></div>
    </div>
  </section>
}

function Lookbook({ config, onView }) {
  const studio = config.studio
  const photos = studio.lookbookPhotos.map(src => config.photos.find(photo => photo.src === src)).filter(Boolean)
  return <section className="lacquer-lookbook lacquer-section" aria-labelledby="lacquer-lookbook-title"><div className="lacquer-section-heading reveal"><div><p className="lacquer-eyebrow">{studio.lookbookEyebrow}</p><h2 id="lacquer-lookbook-title">{studio.lookbookTitle}</h2></div><div className="lacquer-section-aside"><p>{studio.lookbookDescription}</p><a className="lacquer-text-link" href={config.pages.gallery}>The full lookbook <ArrowUpRight size={16} aria-hidden="true" /></a></div></div><div className="lacquer-photo-grid">{photos.map((photo,index) => <figure className="reveal" key={photo.src} style={{ transitionDelay: `${index * 70}ms` }}><button onClick={() => onView(photo)} aria-label={`View photo: ${photo.alt}`}><Photo photo={photo} sizes="(max-width: 700px) 45vw, 24vw" /><span className="lacquer-gallery-open"><ArrowUpRight size={20} aria-hidden="true" /></span></button><figcaption><span>0{index + 1} / {studio.lookbookLabels[index]}</span><span>{config.locations.find(location => location.id === photo.locationId)?.address.city}</span></figcaption></figure>)}</div></section>
}

function PaletteMark({ config }) {
  return <div className="lacquer-palette-mark" aria-hidden="true">{config.studio.moods.map(mood => <span className="lacquer-nail-swatch" key={mood.label} style={{ '--swatch': mood.color }} />)}</div>
}

function FullLookbook({ config }) {
  const [location, setLocation] = useState('all')
  const [open, setOpen] = useState(null)
  const shown = config.photos.filter(photo => location === 'all' || photo.locationId === location)
  return <section id="gallery" className="lacquer-full-lookbook" aria-labelledby="lookbook-title">
    <div className="lacquer-page-intro lacquer-enter">
      <div><p className="lacquer-eyebrow">{config.studio.lookbookEyebrow}</p><h1 id="lookbook-title">{config.galleryTitle}</h1><p className="lacquer-page-description">{config.galleryBlurb}</p></div>
      <PaletteMark config={config} />
    </div>
    <div className="lacquer-gallery-toolbar"><div className="gallery-filters" role="group" aria-label="Gallery location">{[{ id: 'all', name: 'Both salons' }, ...config.locations].map(item => <button className={`chip ${location === item.id ? 'chip-on' : ''}`} key={item.id} aria-pressed={location === item.id} onClick={() => { setLocation(item.id); setOpen(null) }}>{item.name}</button>)}</div><span className="lacquer-eyebrow" aria-live="polite">{shown.length} looks to explore</span></div>
    <div className="lacquer-gallery-prints" key={location}>{shown.map((photo, index) => {
      const salon = config.locations.find(item => item.id === photo.locationId)
      const labelIndex = config.studio.lookbookPhotos.indexOf(photo.src)
      const label = config.studio.moods.find(item => item.photo === photo.src)?.label || (labelIndex >= 0 ? config.studio.lookbookLabels[labelIndex] : salon.name)
      return <figure className="lacquer-gallery-print" key={photo.src} style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}><button onClick={() => setOpen(index)} aria-label={`View photo: ${photo.alt}`}><Photo photo={photo} eager={index < 3} sizes="(max-width: 600px) 44vw, 30vw" /><span className="lacquer-gallery-open"><ArrowUpRight size={18} aria-hidden="true" /></span></button><figcaption><span>{String(index + 1).padStart(2, '0')} / {label}</span><span>{salon.address.city}</span></figcaption></figure>
    })}</div>
    {open !== null && <Lightbox photos={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
  </section>
}

function Treatments({ config }) {
  const [active, setActive] = useState(config.locations[0].id)
  const [category, setCategory] = useState(0)
  const location = config.locations.find(item => item.id === active)
  const links = linksFor({ ...config, ...location, locationId: location.id })
  return <section className="lacquer-treatments lacquer-section" id="services" aria-labelledby="lacquer-treatments-title"><div className="lacquer-treatment-intro reveal"><p className="lacquer-eyebrow">{config.studio.menuEyebrow}</p><h2 id="lacquer-treatments-title">{config.studio.menuTitle[0]}<br /><em>{config.studio.menuTitle[1]}</em></h2><p>{config.studio.menuDescription}</p><div className="lacquer-location-tabs" role="group" aria-label="Treatment menu location">{config.locations.map(item => <button key={item.id} aria-pressed={item.id === active} onClick={() => { setActive(item.id); setCategory(0) }}><span>{item.name}</span><small>{item.address.city}</small></button>)}</div><p className="lacquer-price-note">{location.bookingUrl ? `Current prices and booking on ${location.bookingProvider}.` : 'Contact the salon for current prices.'}</p></div><div className="lacquer-menu-list reveal" key={active}>{location.services.map((service,index) => <div className={`lacquer-menu-row ${category === index ? 'is-open' : ''}`} key={service.name}><h3><button aria-expanded={category === index} aria-controls={`lacquer-services-${active}-${index}`} id={`lacquer-category-${active}-${index}`} onClick={() => setCategory(category === index ? null : index)}><span className="lacquer-menu-number">0{index + 1}</span><span>{service.name}</span>{category === index ? <Minus size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}</button></h3><div id={`lacquer-services-${active}-${index}`} role="region" aria-labelledby={`lacquer-category-${active}-${index}`} hidden={category !== index}><ul>{service.items.map(item => { const name = typeof item === 'string' ? item : item.name; return <li key={name}><a href={links.bookService(name)}><span>{name}</span><ArrowUpRight size={14} aria-hidden="true" /></a></li> })}</ul><a className="lacquer-menu-book" href={links.book}>{location.bookingUrl ? `Book on ${location.bookingProvider}` : 'Request a time'} <ArrowRight size={14} aria-hidden="true" /></a></div></div>)}</div></section>
}

function Locations({ config }) {
  return <section className="lacquer-locations lacquer-section" id="visit" aria-labelledby="lacquer-locations-title"><div className="lacquer-section-heading reveal"><div><p className="lacquer-eyebrow">{config.studio.locationsEyebrow}</p><h2 id="lacquer-locations-title">{config.locationCopy.visitTitle}</h2></div><p className="lacquer-location-intro">{config.locationCopy.visitBlurb}</p></div><div className="lacquer-address-grid">{config.locations.map((location,index) => <article className="lacquer-address reveal" key={location.id} id={`location-${location.id}`}><div className="lacquer-address-top"><span className="lacquer-address-number">0{index + 1}</span><span className="lacquer-eyebrow">{location.address.city}, CA</span></div><h3>{location.name}</h3><a className="lacquer-street" href={location.directionsUrl} target="_blank" rel="noopener noreferrer">{location.address.line1}<br />{location.address.city}, CA {location.address.zip} <ArrowUpRight size={14} aria-hidden="true" /></a><a className="lacquer-phone" href={`tel:${location.phone}`}>{location.phoneDisplay}</a><details className="lacquer-hours"><summary>Opening hours <Plus size={14} aria-hidden="true" /></summary><dl>{[1,2,3,4,5,6,0].map(day => { const hours = location.hours.find(item => item.day === day); return <div key={day}><dt>{DAYS[day]}</dt><dd>{!hours ? 'Call to confirm' : hours.closed ? 'Closed' : `${fmtTime(hours.open)} – ${fmtTime(hours.close)}`}</dd></div> })}</dl></details><div className="lacquer-address-actions"><a className="lacquer-button" href={locationBookLink(config,location)}>{location.bookingUrl ? `Book on ${location.bookingProvider}` : 'Request a time'} <ArrowUpRight size={15} aria-hidden="true" /></a><a className="lacquer-text-link" href={location.directionsUrl} target="_blank" rel="noopener noreferrer">Directions <ArrowUpRight size={14} aria-hidden="true" /></a></div></article>)}</div></section>
}

function Closing({ config }) {
  return <section className="lacquer-closing"><span className="lacquer-eyebrow">{config.studio.closingEyebrow}</span><h2 className="reveal">{config.studio.closingTitle[0]}<br /><em>{config.studio.closingTitle[1]}</em></h2><a className="lacquer-button" href={config.pages.book}>Make time for your nails <ArrowUpRight size={17} aria-hidden="true" /></a><span className="lacquer-closing-mark" aria-hidden="true">&</span></section>
}

function Footer({ config, page }) {
  const links = linksFor(config,page)
  return <footer className="lacquer-footer"><div className="lacquer-footer-main"><Wordmark config={config} href={links.home} /><p>{config.footerTagline}</p><div><a href={links.gallery}>The lookbook</a><a href={links.services}>Treatments</a><a href={links.visit}>Our salons</a></div></div><div className="lacquer-footer-bottom"><span>{config.name} · {config.address.state}</span><span>{config.preview ? 'Salon website preview · No requests are sent from this demo.' : config.studio.footerNote}</span><a href="#top">Back to top ↑</a></div></footer>
}

/** Optional shared design. All salon-specific content and photo choices live in config. */
export function LacquerSite({ config, page }) {
  const [photo, setPhoto] = useState(null)
  const index = photo ? config.photos.findIndex(item => item.src === photo.src) : -1
  return <div className="lacquer-site" data-page={page}><a className="skip-link" href="#main-content">Skip to content</a><Header config={config} page={page} /><main id="main-content">{page === 'home' && <><Hero config={config} onView={setPhoto} /><div className="lacquer-manifesto"><span>{config.studio.manifestoLabel}</span><p>{config.studio.manifesto}</p><a href="#services" aria-label="Explore the treatment menu"><ArrowRight size={24} /></a></div><Lookbook config={config} onView={setPhoto} /><Treatments config={config} /><Locations config={config} /><Closing config={config} /></>}{page === 'gallery' && <><FullLookbook config={config} /><Closing config={config} /></>}{page === 'book' && <><div className="lacquer-book-page"><PaletteMark config={config} /><LocationBooking config={config} /></div><Locations config={config} /></>}</main><Footer config={config} page={page} />{index >= 0 && <Lightbox photos={config.photos} index={index} onIndex={next => setPhoto(config.photos[next])} onClose={() => setPhoto(null)} />}</div>
}
