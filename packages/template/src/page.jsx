import React, { createContext, useContext } from 'react'

/*
 * Which page of the site is rendering, and where every link should point from
 * it. Sites are single-page by default (every link is an anchor). A config can
 * opt into real pages with `"pages": { "gallery": "/gallery/", "book": "/book/" }`
 * and ship a matching index.html per page; the links below follow.
 */
const PageContext = createContext({ page: 'home', links: {} })

export function linksFor(config, page = 'home') {
  const base = page === 'home' ? '' : '/'
  const pages = config.pages || {}
  const localBook = pages.book && config.locationId ? `${pages.book}?location=${encodeURIComponent(config.locationId)}` : pages.book
  const book = config.bookingUrl || localBook || `${base}#booking`
  return {
    home: page === 'home' ? '#top' : '/',
    services: `${base}#services`,
    reviews: `${base}#reviews`,
    visit: `${base}#visit`,
    gallery: pages.gallery || `${base}#gallery`,
    book,
    bookExternal: !!config.bookingUrl,
    /** Deep link that preselects one service on the request form. */
    bookService: (label) =>
      config.bookingUrl ? config.bookingUrl
      : localBook ? `${localBook}${localBook.includes('?') ? '&' : '?'}service=${encodeURIComponent(label)}`
      : `${base}#booking`,
  }
}

export function PageProvider({ config, page, children }) {
  return <PageContext.Provider value={{ page, links: linksFor(config, page) }}>{children}</PageContext.Provider>
}

export const usePage = () => useContext(PageContext)
