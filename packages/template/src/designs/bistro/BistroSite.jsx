import React, { useEffect, useRef, useState } from "react";
import "./bistro.css";

const Arrow = ({ diagonal = false }) => (
  <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>
);
function Lotus({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 90 70"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
    >
      <path d="M45 59C25 45 30 20 45 5c15 15 20 40 0 54Z" />
      <path d="M45 59C19 60 9 39 9 21c23 1 40 16 36 38Zm0 0C71 60 81 39 81 21 58 22 41 37 45 59Z" />
      <path d="M45 59C20 67 5 55 2 41c17-4 34 3 43 18Zm0 0c25 8 40-4 43-18-17-4-34 3-43 18ZM20 66h50" />
    </svg>
  );
}
function Photo({ photo, priority = false, className = "", onClick }) {
  const img = (
    <img
      src={photo.src}
      srcSet={
        photo.width > 700
          ? `${photo.small} 700w, ${photo.src} ${photo.width}w`
          : undefined
      }
      sizes="(max-width: 700px) 90vw, 50vw"
      alt={photo.alt}
      loading={priority ? "eager" : "lazy"}
      fetchpriority={priority ? "high" : "auto"}
      className={className}
    />
  );
  return onClick ? (
    <button
      className="photo-button"
      onClick={onClick}
      aria-label={`View photograph: ${photo.title}`}
    >
      {img}
      <span className="photo-expand" aria-hidden="true">
        ↗
      </span>
    </button>
  ) : (
    img
  );
}
function GalleryDialog({ photo, close }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="photo-dialog"
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      aria-label={photo.title}
    >
      <button
        autoFocus
        className="close-dialog"
        aria-label="Close photograph"
        onClick={close}
      >
        ×
      </button>
      <img src={photo.src} alt={photo.alt} />
      <div>
        <h2>{photo.title}</h2>
        <a
          href="https://www.lasenbistro.com/menu.html"
          target="_blank"
          rel="noreferrer"
        >
          Photo: La Sen Bistro’s published menu gallery <Arrow diagonal />
        </a>
      </div>
    </dialog>
  );
}
function MenuList({ sections }) {
  return (
    <div className="menu-columns">
      {sections.map((section) => (
        <section key={section.title} className="menu-category">
          <h2>{section.title}</h2>
          {section.items.map((item) => (
            <div className="menu-item" key={item.name}>
              <div>
                <h3>{item.name}</h3>
                <span>${item.price}</span>
              </div>
              <p>{item.description}</p>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
export default function BistroSite({ config: c, page = "home" }) {
  const [mobile, setMobile] = useState(false);
  const [meal, setMeal] = useState("dinner");
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [page]);
  useEffect(() => {
    if (!mobile) return;
    const close = (e) => {
      if (e.key === "Escape") {
        setMobile(false);
        document.querySelector(".nav-toggle")?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [mobile]);
  const reserve = (
    <a className="button" href="/reserve/">
      Reserve a table <Arrow />
    </a>
  );
  return (
    <div className="bistro-site">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label={`${c.name} home`}>
          <Lotus />
          <span>
            La Sen<small>B I S T R O</small>
          </span>
        </a>
        <button
          className="nav-toggle"
          aria-expanded={mobile}
          aria-controls="navigation"
          onClick={() => setMobile(!mobile)}
        >
          {mobile ? "Close −" : "Menu +"}
        </button>
        <nav
          id="navigation"
          className={mobile ? "navigation open" : "navigation"}
          aria-label="Main navigation"
        >
          <a aria-current={page === "menu" ? "page" : undefined} href="/menu/">
            The menu
          </a>
          <a onClick={() => setMobile(false)} href="/#story">
            Our story
          </a>
          <a onClick={() => setMobile(false)} href="/#visit">
            Find us
          </a>
          <a
            className="nav-reserve"
            aria-current={page === "reserve" ? "page" : undefined}
            href="/reserve/"
          >
            Reserve a table <Arrow diagonal />
          </a>
        </nav>
      </header>
      <main id="main">
        {page === "home" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <p className="eyebrow">A French bistro in Walnut Creek</p>
                <h1>
                  French roots.
                  <br />
                  California
                  <br />
                  <em>soul.</em>
                </h1>
                <p className="hero-description">
                  A little French tradition. A touch of Vietnam.
                  <br className="desktop-break" /> And a place for you at our
                  table.
                </p>
                <div className="hero-actions">
                  {reserve}
                  <a className="text-link" href="/menu/">
                    Explore the menu <Arrow />
                  </a>
                </div>
                <div className="hero-foot">
                  <span>1606 North Main Street</span>
                  <span>Bon appétit, Walnut Creek.</span>
                </div>
              </div>
              <div className="hero-visual">
                <Photo photo={c.photos[0]} priority />
                <div className="hero-photo-label">
                  <span>From our kitchen</span>
                  <span>Magret de Canard Rôti</span>
                </div>
                <a className="round-note" href="/menu/">
                  <span>
                    GOOD FOOD.
                    <br />
                    GREAT COMPANY.
                  </span>
                  <Lotus />
                  <span>LA SEN BISTRO</span>
                </a>
              </div>
            </section>
            <div className="welcome-strip">
              <span>French classics</span>
              <Lotus />
              <span>California spirit</span>
              <Lotus />
              <span>Vietnamese roots</span>
              <Lotus />
              <span>Always good company</span>
            </div>
            <section className="table-section section-wrap" data-reveal>
              <div className="section-heading">
                <div>
                  <p className="eyebrow">À la carte</p>
                  <h2>Make an evening of it.</h2>
                </div>
                <a className="text-link" href="/menu/">
                  View our menus <Arrow />
                </a>
              </div>
              <div className="dish-grid">
                {[c.photos[1], c.photos[0], c.photos[2]].map((p, i) => (
                  <article className={`dish dish-${i}`} key={p.src}>
                    <Photo photo={p} onClick={() => setPhoto(p)} />
                    <div className="dish-caption">
                      <span className="dish-number">0{i + 1}</span>
                      <div>
                        <h3>{p.title}</h3>
                        <p>{p.caption}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
            <section
              id="story"
              className="story-section section-wrap"
              data-reveal
            >
              <div className="story-mark">
                <Lotus />
                <p>
                  LA SEN
                  <br />
                  <small>THE LOTUS LEAF</small>
                </p>
              </div>
              <div className="story-copy">
                <p className="eyebrow">
                  Rooted in tradition. Open to the world.
                </p>
                <h2>
                  A meeting of cultures.
                  <br />A table to come back to.
                </h2>
                <p>{c.story}</p>
                <p>
                  Come for a familiar French favorite. Stay for the
                  conversation, the next course, and the pleasure of sharing a
                  good meal.
                </p>
                <a className="text-link" href="/reserve/">
                  Join us at the table <Arrow />
                </a>
              </div>
              <span className="story-side" aria-hidden="true">
                FRENCH · VIETNAMESE · CALIFORNIAN
              </span>
            </section>
            <section
              id="visit"
              className="visit-section section-wrap"
              data-reveal
            >
              <div>
                <p className="eyebrow">We’ll save you a place</p>
                <h2>
                  Your next
                  <br />
                  <em>good evening.</em>
                </h2>
                <p>
                  {c.address.street}
                  <br />
                  {c.address.city}
                </p>
                <a
                  className="text-link"
                  href={c.maps}
                  target="_blank"
                  rel="noreferrer"
                >
                  Get directions <Arrow diagonal />
                </a>
              </div>
              <div className="hours-card">
                <div className="hours-title">
                  <h3>Come on in.</h3>
                  <Lotus />
                </div>
                <Hours c={c} />
                <p className="fine-print">
                  Closed Mondays. Kitchen closes 15 minutes before closing.
                  <br />
                  Hours can change; please confirm with the restaurant.
                </p>
                <div className="hours-actions">
                  {reserve}
                  <a href={`tel:${c.phoneRaw}`}>{c.phone}</a>
                </div>
              </div>
            </section>
          </>
        )}
        {page === "menu" && (
          <div className="menu-page section-wrap">
            <div className="page-heading">
              <p className="eyebrow">La Sen Bistro · Walnut Creek</p>
              <h1>
                A taste of <em>La Sen.</em>
              </h1>
              <p>
                French classics, a California sensibility, and something worth
                lingering over.
              </p>
            </div>
            <div className="menu-toolbar">
              <div
                role="tablist"
                aria-label="Choose a menu"
                className="menu-tabs"
              >
                {["dinner", "lunch"].map((m, i) => (
                  <button
                    key={m}
                    id={`tab-${m}`}
                    role="tab"
                    aria-selected={meal === m}
                    aria-controls={`panel-${m}`}
                    tabIndex={meal === m ? 0 : -1}
                    onClick={() => setMeal(m)}
                    onKeyDown={(e) => {
                      if (
                        ["ArrowRight", "ArrowLeft", "Home", "End"].includes(
                          e.key,
                        )
                      ) {
                        e.preventDefault();
                        const next =
                          e.key === "Home"
                            ? "dinner"
                            : e.key === "End"
                              ? "lunch"
                              : i
                                ? "dinner"
                                : "lunch";
                        setMeal(next);
                        document.getElementById(`tab-${next}`).focus();
                      }
                    }}
                  >
                    {m === "dinner" ? "Dinner" : "Lunch"}
                  </button>
                ))}
              </div>
              <a
                className="text-link"
                href="https://www.lasenbistro.com/wines.html"
                target="_blank"
                rel="noreferrer"
              >
                Wine list <Arrow diagonal />
              </a>
            </div>
            <div
              id={`panel-${meal}`}
              role="tabpanel"
              aria-labelledby={`tab-${meal}`}
              tabIndex={0}
              key={meal}
              className="menu-panel"
            >
              <p className="menu-hours">
                {meal === "dinner"
                  ? "Tuesday–Sunday from 5 pm"
                  : "Wednesday–Sunday · 11:30 am–2:30 pm"}
              </p>
              <MenuList sections={c.menus[meal]} />
              <div className="menu-notes">
                <p>
                  Split salad $2 · Split entrée $6. Parties of 6 or more: 20%
                  service fee.
                  <br />
                  Consuming raw or undercooked meats, poultry, seafood,
                  shellfish, or eggs may increase your risk of foodborne
                  illness.
                </p>
                <p>
                  Prices and dishes follow the restaurant’s published menu and
                  may change. Please tell the restaurant about allergies.
                </p>
                <a
                  className="text-link"
                  href={
                    meal === "dinner" ? "/dinner-menu.jpg" : "/lunch-menu.png"
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  See original {meal} menu <Arrow diagonal />
                </a>
              </div>
            </div>
            <div className="menu-ending">
              <Lotus />
              <h2>A good meal starts with a table.</h2>
              {reserve}
            </div>
          </div>
        )}
        {page === "reserve" && (
          <section className="reservation-page section-wrap">
            <div className="reservation-copy">
              <p className="eyebrow">An invitation to linger</p>
              <h1>
                There’s a place
                <br />
                for <em>you.</em>
              </h1>
              <p>
                Lunch with an old friend. Dinner with someone special.
                <br />
                Make your next visit to La Sen Bistro.
              </p>
              <a
                className="button"
                href={c.bookingUrl}
                target="_blank"
                rel="noreferrer"
              >
                Find a table on OpenTable <Arrow diagonal />
              </a>
              <p className="booking-note">
                You’ll continue to OpenTable to see available times and complete
                your reservation.
              </p>
              <div className="reservation-contact">
                <h2>Prefer to get in touch?</h2>
                <a href={`tel:${c.reservationPhoneRaw}`}>
                  {c.reservationPhone} <Arrow diagonal />
                </a>
                <a href={`mailto:${c.email}`}>
                  {c.email} <Arrow diagonal />
                </a>
                <p>
                  Call during opening hours. Email requests are confirmed by the
                  restaurant.
                </p>
              </div>
            </div>
            <div className="reservation-details">
              <Photo photo={c.photos[1]} priority />
              <div className="reservation-hours">
                <h2>At your leisure.</h2>
                <Hours c={c} />
                <p>
                  {c.address.street}
                  <br />
                  {c.address.city}
                </p>
                <a
                  className="text-link"
                  href={c.maps}
                  target="_blank"
                  rel="noreferrer"
                >
                  Get directions <Arrow diagonal />
                </a>
              </div>
            </div>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <div className="footer-top">
          <a className="footer-wordmark" href="/">
            La Sen <span>BISTRO</span>
          </a>
          <p>
            French roots. California soul.
            <br />
            Good company, always.
          </p>
          <div>
            <a href="/menu/">
              The menu <Arrow />
            </a>
            <a href="/reserve/">
              Reservations <Arrow />
            </a>
            <a href={c.yelp} target="_blank" rel="noreferrer">
              Find us on Yelp <Arrow diagonal />
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {c.name}
          </span>
          <a
            href="https://www.lasenbistro.com/menu.html"
            target="_blank"
            rel="noreferrer"
          >
            Photography: La Sen Bistro
          </a>
          <span>Independent design preview</span>
        </div>
      </footer>
      {photo && <GalleryDialog photo={photo} close={() => setPhoto(null)} />}
    </div>
  );
}
function Hours({ c }) {
  return (
    <dl className="hours">
      <div>
        <dt>Lunch</dt>
        <dd>
          {c.hours.lunch.days}
          <br />
          {c.hours.lunch.time}
        </dd>
      </div>
      <div>
        <dt>Dinner</dt>
        <dd>
          {c.hours.dinner.days}
          <br />
          {c.hours.dinner.time}
          <small>Friday & Saturday until 8:30 pm</small>
        </dd>
      </div>
    </dl>
  );
}
