import React, { useRef } from 'react'
import { ArrowUpRight, ArrowDown } from 'lucide-react'
import { usePage } from '../page.jsx'

/** Photo-led alternative, following the type and restraint of Tempest's Sweetii site. */
export function EditorialHero({ config }) {
  const ref = useRef(null)
  const { links } = usePage()
  const photo = config.heroImage || config.photos?.[0]
  const locations = config.locations || []
  const lines = (config.hero?.headline || 'Beautiful nails.\nYour kind of style.').split('\n')
  const locality = locations.length > 1
    ? locations.map(location => location.address.city).join(' · ')
    : [config.address?.city, config.address?.state].filter(Boolean).join(', ')

  function move(event) {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    ref.current?.style.setProperty('--hero-x', `${(event.clientX - box.left - box.width / 2) * .006}px`)
    ref.current?.style.setProperty('--hero-y', `${(event.clientY - box.top - box.height / 2) * .006}px`)
  }

  return (
    <section id="top" ref={ref} tabIndex={-1} className="editorial-hero" onPointerMove={move} onPointerLeave={() => {
      ref.current?.style.setProperty('--hero-x', '0px')
      ref.current?.style.setProperty('--hero-y', '0px')
    }}>
      <div className="editorial-inner">
        <div className="editorial-copy">
          {config.hero?.showEyebrow !== false && <p className="editorial-locality hero-enter">{locality}</p>}
          <h1 className="editorial-title">
            {lines.map((line, index) => <span className="hero-line" key={index}><span style={{ animationDelay: `${index * 110}ms` }}>{line}</span></span>)}
          </h1>
          <p className="editorial-description hero-enter">{config.hero?.sub || 'Manicures, pedicures, and a set that feels like you.'}</p>
          <div className="editorial-actions hero-enter">
            <a className="btn btn-primary" href={links.book}>{locations.length > 1 ? 'Choose a salon' : 'Request a time'} <ArrowUpRight size={17} /></a>
            <a className="btn btn-ghost" href={links.services}>See the menu <ArrowDown size={15} /></a>
          </div>
        </div>
      </div>
      <div className={`editorial-photo ${photo?.src ? '' : 'editorial-photo-blank'}`}>
        {photo?.src ? <img
          src={photo.src}
          srcSet={photo.srcSm ? `${photo.srcSm} ${photo.smallWidth || 800}w, ${photo.src} ${photo.width || 1600}w` : undefined}
          sizes="(max-width: 700px) 100vw, 62vw"
          width={photo.width}
          height={photo.height}
          alt={photo.alt || `${config.name} nail work`}
          fetchpriority="high"
          decoding="async"
        /> : <span>Your signature image</span>}
        {config.hero?.showPhotoCredit !== false && photo?.sourceUrl && <a className="editorial-photo-credit" href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">Photo: {photo.attribution || 'Google Maps'}</a>}
      </div>
    </section>
  )
}
