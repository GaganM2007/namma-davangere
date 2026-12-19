import { Calendar, Clock, Heart, MapPin, Phone } from 'lucide-react';
import {
  formatDisplayDate,
  formatEntryFee,
  getCategoryAccent,
  getDateStatus,
} from '../lib/helpers';

export default function EventCard({ t, event, isSaved, onToggleSave, onSelect }) {
  const accent = getCategoryAccent(event.category);
  const status = getDateStatus(event.event_date);
  const isPaid = Number(event.entry_fee) > 0;

  const statusText =
    status === 'today'
      ? t.liveToday
      : status === 'tomorrow'
      ? t.tomorrow
      : status === 'past'
      ? t.completed
      : t.upcoming;

  return (
    <article className="event-card">
      <div className="card-media" onClick={() => onSelect(event)} style={{ cursor: 'pointer' }}>
        {event.image_url ? (
          <img src={event.image_url} alt={event.title} loading="lazy" />
        ) : (
          <div className="card-placeholder">{accent.emoji}</div>
        )}

        <div className="card-badges-top">
          <span
            className="cat-badge"
            style={{ background: accent.bg, color: accent.text }}
          >
            <span>{accent.emoji}</span>
            <span>{t[event.category] || event.category}</span>
          </span>

          <button
            type="button"
            className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(event.id);
            }}
            aria-label={isSaved ? 'Remove bookmark' : 'Save event'}
          >
            <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <span className={`status-pill ${status}`}>{statusText}</span>
      </div>

      <div className="card-body">
        <h3
          className="card-title"
          onClick={() => onSelect(event)}
          style={{ cursor: 'pointer' }}
        >
          {event.title}
        </h3>
        <p className="card-desc">{event.description}</p>

        <div className="card-meta">
          <div className="meta-row">
            <Calendar size={15} />
            <span>{formatDisplayDate(event.event_date)}</span>
            <Clock size={15} style={{ marginLeft: 6 }} />
            <span>{event.event_time}</span>
          </div>
          <div className="meta-row">
            <MapPin size={15} />
            <span>
              {event.venue}
              {event.area ? `, ${event.area}` : ''}
            </span>
          </div>
          <div className="meta-row">
            <Phone size={15} />
            <span>{event.contact_number}</span>
          </div>
        </div>

        <div className="card-footer">
          <span className={`fee-chip ${isPaid ? 'paid' : 'free'}`}>
            {formatEntryFee(event.entry_fee, t.freeEntry)}
          </span>
          <button type="button" className="btn-primary" onClick={() => onSelect(event)}>
            {t.viewDetails}
          </button>
        </div>
      </div>
    </article>
  );
}
