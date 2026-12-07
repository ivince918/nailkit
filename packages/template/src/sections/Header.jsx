import React, { useState, useEffect } from 'react'
import { Phone, MapPin, Menu, X, Instagram, Facebook, Star } from 'lucide-react'
import { Masthead } from '../components/Masthead.jsx'
import { hasGallery } from './Gallery.jsx'
import { linksFor, usePage } from '../page.jsx'

/* Page order, page words. The request button beside the nav covers booking,
   so it is not repeated as a text link. */
const NAV = [
  { label: 'Gallery', key: 'gallery' },
  { label: 'Menu', key: 'services' },
  { label: 'Reviews', key: 'reviews' },
  { label: 'Visit', key: 'visit' },
]

/** Links only to sections that will actually render for this salon, resolved for the current page. */
export function navFor(config, page = 'home') {
  const links = linksFor(config, page)
  const present = {
    gallery: hasGallery(config),
    reviews: (config.reviews || []).length > 0,
    book: (config.hours || []).length > 0 && (config.services || []).length > 0,
  }
  return NAV.filter((n) => present[n.key] !== false).map((n) => ({ ...n, label: n.key === 'visit' && config.locations?.length > 1 ? 'Locations' : n.label, href: links[n.key] }))
}

/** Utility strip above the nav: socials on the left, Google rating + call on the right. */
export function TopBar({ config }) {
  const { social = {}, rating, reviewCount, phoneDisplay, phone, mapsUrl, showRating = true } = config
  if (config.locations?.length > 1) return <div className="multi-topbar"><div><span>{config.topbarLabel || 'YOUR MOMENT, CLOSER TO HOME'}</span>{config.locations.map(location => <a key={location.id} href={`tel:${location.phone}`}>{location.address.city} <span>{location.phoneDisplay}</span></a>)}</div></div>
  return (
    <div className="hidden md:block border-b" style={{ background: 'var(--invert-bg)', borderColor: 'rgba(255,255,255,0.10)' }}>
      <div className="mx-auto flex max-w-shell items-center justify-between px-8 py-2 text-[12px]" style={{ color: 'var(--invert-fg)' }}>
        <div className="flex items-center gap-4 opacity-80">
          {social.instagram && (
            <a href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:opacity-100 opacity-70 transition">
              <Instagram size={15} />
            </a>
          )}
          {social.facebook && (
            <a href={social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:opacity-100 opacity-70 transition">
              <Facebook size={15} />
            </a>
          )}
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 opacity-70 hover:opacity-100 transition">
            <MapPin size={14} />
            {config.address?.city}, {config.address?.state}
          </a>
        </div>

        <div className="flex items-center gap-5">
          {rating && showRating ? (
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 opacity-80 hover:opacity-100 transition">
              <Star size={13} className="fill-current" style={{ color: '#F4B400' }} />
              <span className="font-semibold">{rating.toFixed(1)}</span>
              <span className="opacity-70">on Google ({reviewCount?.toLocaleString()} reviews)</span>
            </a>
          ) : null}
          <a href={`tel:${phone}`} className="inline-flex items-center gap-1.5 font-semibold" style={{ color: 'var(--accent)' }}>
            <Phone size={13} /> {phoneDisplay}
          </a>
        </div>
      </div>
    </div>
  )
}

export function Nav({ config }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { name, phone, phoneDisplay, bookingUrl } = config
  const { page, links: pageLinks } = usePage()
  const links = navFor(config, page)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const bookHref = pageLinks.book
  const multi = config.locations?.length > 1

  return (
    <header
      className="sticky top-0 z-[60] transition-all duration-300"
      style={{
        background: scrolled ? 'color-mix(in srgb, var(--bg) 88%, transparent)' : 'var(--bg)',
        backdropFilter: scrolled ? 'saturate(180%) blur(14px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'saturate(180%) blur(14px)' : 'none',
        borderBottom: `1px solid ${scrolled ? 'var(--line)' : 'transparent'}`,
      }}
    >
      <div className="mx-auto flex max-w-shell items-center justify-between px-5 sm:px-8 py-4">
        <Masthead config={config} className="pr-3" />

        <nav className="hidden lg:flex items-center gap-8" aria-label="Main">
          {links.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="text-[14px] font-medium transition-colors hover:opacity-100 opacity-75"
              style={{ color: 'var(--ink)' }}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {!multi && <a href={`tel:${phone}`} className="btn btn-ghost hidden sm:inline-flex !py-2.5 !px-4">
            <Phone size={14} /> <span className="hidden xl:inline">{phoneDisplay}</span><span className="xl:hidden">Call</span>
          </a>}
          <a href={bookHref} className="btn btn-primary hidden sm:inline-flex !py-2.5 !px-5">{multi ? 'Choose a salon' : bookingUrl ? 'Book online' : 'Request a time'}</a>
          <button
            className="lg:hidden ml-1 p-2 -mr-2"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t" style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}>
          <nav className="mx-auto max-w-shell px-5 py-3" aria-label="Mobile">
            {links.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="block border-b py-4 text-[16px] font-medium last:border-0"
                style={{ borderColor: 'var(--line)' }}
              >
                {n.label}
              </a>
            ))}
            <a href={multi ? bookHref : `tel:${phone}`} className="btn btn-ghost mt-4 w-full">
              <Phone size={15} /> {multi ? 'Choose a salon' : phoneDisplay}
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
