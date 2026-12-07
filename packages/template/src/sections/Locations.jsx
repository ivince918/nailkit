import React, { useState } from 'react'
import { ArrowUpRight, MapPin, Phone } from 'lucide-react'
import { Section, SectionHead } from '../components/Primitives.jsx'
import { fmtTime, DAYS } from '../hooks/useOpenNow.js'
import { PageProvider } from '../page.jsx'
import { Services } from './Services.jsx'
import { Booking } from './Booking.jsx'

export const locationBookLink = (config, location) => location.bookingUrl || `${config.pages?.book || '/book/'}?location=${encodeURIComponent(location.id)}`

function LocationPicker({ locations, active, onChange, label }) {
  return <div className="location-picker" role="group" aria-label={label}>
    {locations.map(location => <button key={location.id} type="button" aria-pressed={active === location.id} onClick={() => onChange(location.id)}>
      <span>{location.address.city}</span><strong>{location.name}</strong><ArrowUpRight size={18} aria-hidden="true" />
    </button>)}
  </div>
}

export function Locations({ config }) {
  return <Section id="visit" band>
    <SectionHead title={config.locationCopy?.visitTitle || 'Two places to make time for you.'} blurb={config.locationCopy?.visitBlurb || 'Find your neighborhood salon. We’ll take it from here.'} />
    <div className="locations-grid">
      {config.locations.map((location, index) => <article className="location-card reveal" key={location.id} id={`location-${location.id}`}>
        {location.image && <div className="location-photo"><img src={location.image.src} alt={location.image.alt} width={location.image.width} height={location.image.height} loading="lazy" /><span>0{index + 1} / {location.address.city}</span></div>}
        <div className="location-details">
          <p className="eyebrow">{location.address.city}, California</p>
          <h3 className="display">{location.name}</h3>
          <a className="location-address" href={location.directionsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={16} /><span>{location.address.line1}<br />{location.address.city}, CA {location.address.zip}</span></a>
          <a className="location-phone" href={`tel:${location.phone}`}><Phone size={15} />{location.phoneDisplay}</a>
          <details className="location-hours"><summary>Opening hours <span>View week +</span></summary><dl>{[1,2,3,4,5,6,0].map(day => {
            const h = location.hours.find(item => item.day === day)
            return <div key={day}><dt>{DAYS[day]}</dt><dd>{!h ? 'Call to confirm' : h.closed ? 'Closed' : `${fmtTime(h.open)} – ${fmtTime(h.close)}`}</dd></div>
          })}</dl></details>
          <div className="location-actions"><a className="btn btn-primary" href={locationBookLink(config, location)}>{location.bookingUrl ? location.bookingProvider ? `Book on ${location.bookingProvider}` : 'Book online' : 'Request a time'}<ArrowUpRight size={16} /></a><a className="location-directions" href={location.directionsUrl} target="_blank" rel="noopener noreferrer">Directions ↗</a></div>
          {config.showImageCredits !== false && location.image?.sourceUrl && <a className="story-photo-credit" href={location.image.sourceUrl} target="_blank" rel="noopener noreferrer">Photo: {location.image.attribution}</a>}
        </div>
      </article>)}
    </div>
  </Section>
}

export function LocationServices({ config }) {
  const [active, setActive] = useState(config.locations[0].id)
  const location = config.locations.find(item => item.id === active)
  const localConfig = { ...config, ...location, locationId: location.id }
  return <div className="location-services">
    <div className="location-menu-heading" id="services"><p className="eyebrow">{config.locationCopy?.menuEyebrow || 'THE TREATMENT MENU'}</p><h2 className="display">{config.locationCopy?.menuTitle || 'A little care. Your kind of style.'}</h2><p>{config.locationCopy?.menuBlurb || 'Choose a salon to explore its treatments.'}</p><LocationPicker locations={config.locations} active={active} onChange={setActive} label="Menu location" /></div>
    <PageProvider config={localConfig} page="home"><Services key={active} config={{...localConfig, serviceSectionId: 'location-menu', serviceTitle: location.name, serviceBlurb: location.bookingUrl ? `Explore treatments below. View current prices and available times on ${location.bookingProvider || 'our booking page'}.` : 'Select a category below. Contact the salon for current prices.'}} /></PageProvider>
  </div>
}

export function LocationBooking({ config }) {
  const [active, setActive] = useState(() => {
    const id = new URLSearchParams(window.location.search).get('location')
    return config.locations.some(location => location.id === id) ? id : config.locations[0].id
  })
  const location = config.locations.find(item => item.id === active)
  function choose(id) {
    setActive(id)
    const url = new URL(window.location.href)
    url.searchParams.set('location', id)
    url.searchParams.delete('service')
    window.history.replaceState(null, '', url)
  }
  return <>
    <div className="location-book-heading"><p className="eyebrow">{config.locationCopy?.bookEyebrow || 'YOUR NEXT LITTLE RESET'}</p><h1 className="display">{config.locationCopy?.bookTitle || 'Choose your salon.'}</h1><p>{config.locationCopy?.bookBlurb || 'Two locations. A moment that’s all yours.'}</p><LocationPicker locations={config.locations} active={active} onChange={choose} label="Appointment location" /><p className="selected-location" aria-live="polite">{location.name} · {location.address.full}</p></div>
    {location.bookingUrl ? <Section id="booking" band><div className="external-booking card">
      <span className="eyebrow">{location.name} · {location.address.city}</span><h2 className="display">Your next visit starts here.</h2><p>Choose your treatment and view available appointment times on {location.name}’s {location.bookingProvider || 'online booking'} page.</p><a className="btn btn-primary" href={location.bookingUrl} target="_blank" rel="noopener noreferrer">Continue to {location.bookingProvider || 'online booking'} <ArrowUpRight size={17} /></a><a className="location-phone" href={`tel:${location.phone}`}><Phone size={15} />{location.phoneDisplay}</a><p className="booking-provider-note">Your booking is handled and confirmed through {location.bookingProvider || 'the booking provider'}.</p>
    </div></Section> : <Booking key={active} config={{...config, ...location, locationId: location.id}} />}
  </>
}
