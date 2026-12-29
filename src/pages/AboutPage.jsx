import { Link } from 'react-router-dom';
import { Compass, Info, Mail, MapPin, Phone, Sparkles } from 'lucide-react';

/**
 * Official contact details for Namma Davangere.
 * Replace the empty strings below with your verified official phone number,
 * Gmail address, and postal address when ready.
 */
const OFFICIAL_CONTACT = {
  phone: '1243567098',
  email: 'LOC_EVE@gmail.com',
  address: 'Hadadi Road, Post Box No. 304, Davanagere, Karnataka 577004',
};

export default function AboutPage() {
  const phoneDisplay = OFFICIAL_CONTACT.phone || '[Official Phone Number — Placeholder]';
  const emailDisplay = OFFICIAL_CONTACT.email || '[Official Gmail Address — Placeholder]';
  const addressDisplay =
    OFFICIAL_CONTACT.address || '[Official Postal Address, Davangere — Placeholder]';

  return (
    <>
      <section className="about-hero">
        <div className="container">
          <div className="hero-badge">
            <Info size={15} />
            <span>About Namma Davangere</span>
          </div>
          <h1 className="hero-title">Namma Davangere</h1>
          <p className="hero-subtitle" style={{ maxWidth: 740, marginBottom: 14 }}>
            <strong>Namma Davangere — Local Event &amp; Festival Information Portal</strong> is a
            public community guide built for the people of Davangere District, Karnataka, India.
            Anyone can open the portal with zero login required to explore everything happening
            nearby.
          </p>
          <p style={{ color: 'var(--text-muted)', maxWidth: 740, margin: '0 0 14px' }}>
            <strong>Purpose of the Portal:</strong> To bring reliable, up-to-date local information
            together in one clean, searchable place—with verified dates, timings, venue locations,
            contact numbers, and transparent entry fee details (Free or Paid).
          </p>
          <p style={{ color: 'var(--text-muted)', maxWidth: 740, margin: '0 0 22px' }}>
            <strong>How It Helps Local People:</strong> Residents, students, and families can filter
            by category, search by venue or keyword, filter across Davangere City and taluks
            (Harihar, Channagiri, Honnali, Jagalur, Harapanahalli, Nyamati), save favorite events,
            add reminders to their calendar, share details on WhatsApp, and open Google Maps
            directions in one tap.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/" className="btn-primary">
              <Sparkles size={16} />
              <span>Browse Live Events</span>
            </Link>
            <a href="#contact-us" className="btn-secondary">
              <Compass size={16} />
              <span>Contact Us</span>
            </a>
          </div>
        </div>
      </section>

      <main className="container" style={{ paddingTop: 18 }}>
        <section>
          <div className="section-header">
            <div>
              <h2 className="section-title">What You Can Discover in Davangere</h2>
              <p className="section-sub">
                Four dedicated categories covering cultural, entertainment, and sporting life across
                the district
              </p>
            </div>
          </div>

          <div className="about-grid">
            <article className="about-card">
              <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>🎉</div>
              <h3 style={{ margin: '0 0 8px' }}>Local Events</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                College fests, cultural programs, exhibitions, seminars, food melas, and community
                gatherings happening across Davangere City and nearby areas.
              </p>
            </article>

            <article className="about-card">
              <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>🪔</div>
              <h3 style={{ margin: '0 0 8px' }}>Public Festivals</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Traditional temple jatres, rathotsavas, public celebrations, and cultural
                processions with clear dates, timings, and venue guidance.
              </p>
            </article>

            <article className="about-card">
              <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>🎬</div>
              <h3 style={{ margin: '0 0 8px' }}>Movies &amp; Theatres</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Latest movie listings, theatre locations across Davangere, showtimes, screen/sound
                highlights, and ticket rates.
              </p>
            </article>

            <article className="about-card">
              <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>🏆</div>
              <h3 style={{ margin: '0 0 8px' }}>Sports</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                District cricket tournaments, kabaddi, athletics, marathons, and stadium fixtures
                with ground locations and entry details.
              </p>
            </article>
          </div>
        </section>

        <section id="contact-us" className="updates-section" style={{ marginTop: 12 }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">Contact Us</h2>
              <p className="section-sub">
                Official contact information for the Namma Davangere portal
              </p>
            </div>
          </div>

          <div className="contact-card-grid">
            <div className="detail-tile">
              <div
                className="detail-tile-label"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Phone size={14} color="var(--primary)" />
                <span>Official Contact Phone Number</span>
              </div>
              <div className="detail-tile-value" style={{ marginTop: 8 }}>
                <a
                  href={OFFICIAL_CONTACT.phone ? `tel:${OFFICIAL_CONTACT.phone}` : 'tel:'}
                  className={OFFICIAL_CONTACT.phone ? 'contact-link' : 'contact-link placeholder-note'}
                >
                  {phoneDisplay}
                </a>
              </div>
            </div>

            <div className="detail-tile">
              <div
                className="detail-tile-label"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Mail size={14} color="var(--primary)" />
                <span>Official Gmail Address</span>
              </div>
              <div className="detail-tile-value" style={{ marginTop: 8 }}>
                <a
                  href={OFFICIAL_CONTACT.email ? `mailto:${OFFICIAL_CONTACT.email}` : 'mailto:'}
                  className={OFFICIAL_CONTACT.email ? 'contact-link' : 'contact-link placeholder-note'}
                >
                  {emailDisplay}
                </a>
              </div>
            </div>

            <div className="detail-tile">
              <div
                className="detail-tile-label"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <MapPin size={14} color="var(--primary)" />
                <span>Official Address</span>
              </div>
              <div className="detail-tile-value" style={{ marginTop: 8 }}>
                <span className={OFFICIAL_CONTACT.address ? '' : 'placeholder-note'}>
                  {addressDisplay}
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
