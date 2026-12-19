import { Calendar, MapPin, Sparkles, Ticket } from 'lucide-react';
import { formatDisplayDate, formatEntryFee, getCategoryAccent } from '../lib/helpers';

export default function HeroSection({ t, events, featuredEvent, onSelectEvent }) {
  const counts = {
    total: events.length,
    free: events.filter((e) => Number(e.entry_fee) === 0).length,
    festivals: events.filter((e) => e.category === 'Festivals').length,
  };

  return (
    <section className="hero" id="discover">
      <div className="container hero-grid">
        <div>
          <div className="hero-badge">
            <MapPin size={15} />
            <span>{t.heroBadge}</span>
          </div>
          <h1 className="hero-title">{t.heroTitle}</h1>
          <p className="hero-subtitle">{t.heroSubtitle}</p>

          <div className="hero-stats">
            <div className="hero-stat-pill">
              <Sparkles size={16} color="var(--primary)" />
              <span>
                {counts.total} {t.totalListings}
              </span>
            </div>
            <div className="hero-stat-pill">
              <Ticket size={16} color="var(--success)" />
              <span>
                {counts.free} {t.freeEntry}
              </span>
            </div>
            <div className="hero-stat-pill">
              <span>🪔 {counts.festivals} {t.Festivals}</span>
            </div>
          </div>
        </div>

        {featuredEvent ? (
          <article
            className="spotlight-card"
            onClick={() => onSelectEvent(featuredEvent)}
            style={{ cursor: 'pointer' }}
          >
            <div className="spotlight-img-wrap">
              {featuredEvent.image_url ? (
                <img src={featuredEvent.image_url} alt={featuredEvent.title} />
              ) : (
                <div className="card-placeholder">
                  {getCategoryAccent(featuredEvent.category).emoji}
                </div>
              )}
              <div className="spotlight-overlay-tag">
                <Sparkles size={13} />
                <span>{t.featuredTag}</span>
              </div>
            </div>
            <div className="spotlight-body">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <span
                  className="cat-badge"
                  style={{
                    background: getCategoryAccent(featuredEvent.category).bg,
                    color: getCategoryAccent(featuredEvent.category).text,
                  }}
                >
                  {getCategoryAccent(featuredEvent.category).emoji}{' '}
                  {t[featuredEvent.category] || featuredEvent.category}
                </span>
                <span
                  className={`fee-chip ${
                    Number(featuredEvent.entry_fee) > 0 ? 'paid' : 'free'
                  }`}
                >
                  {formatEntryFee(featuredEvent.entry_fee, t.freeEntry)}
                </span>
              </div>
              <h2 className="card-title">{featuredEvent.title}</h2>
              <div className="card-meta" style={{ marginBottom: 0 }}>
                <div className="meta-row">
                  <Calendar size={15} />
                  <span>
                    {formatDisplayDate(featuredEvent.event_date)} • {featuredEvent.event_time}
                  </span>
                </div>
                <div className="meta-row">
                  <MapPin size={15} />
                  <span>
                    {featuredEvent.venue}, {featuredEvent.area}
                  </span>
                </div>
              </div>
            </div>
          </article>
        ) : (
          <div className="spotlight-card" style={{ padding: 24 }}>
            <div className="hero-badge" style={{ marginBottom: 10 }}>
              <Sparkles size={14} />
              <span>Davangere District</span>
            </div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>
              Events • Festivals • Movies • Sports
            </h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Every published listing includes verified venue location, schedule, contact number,
              and entry fee transparency.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
