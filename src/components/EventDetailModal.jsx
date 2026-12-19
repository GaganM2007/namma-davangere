import { useState } from 'react';
import {
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  Phone,
  Share2,
  X,
} from 'lucide-react';
import {
  buildGoogleMapsUrl,
  buildWhatsAppShareUrl,
  downloadCalendarIcs,
  formatDisplayDate,
  formatEntryFee,
  getCategoryAccent,
} from '../lib/helpers';

export default function EventDetailModal({ t, event, isSaved, onToggleSave, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!event) return null;

  const accent = getCategoryAccent(event.category);
  const isPaid = Number(event.entry_fee) > 0;

  const handleCopy = async () => {
    const summary = `${event.title} (${event.category})\nDate: ${formatDisplayDate(
      event.event_date
    )} at ${event.event_time}\nVenue: ${event.venue}, ${event.area}\nFee: ${formatEntryFee(
      event.entry_fee,
      t.freeEntry
    )}\nContact: ${event.contact_number}`;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close details">
          <X size={18} />
        </button>

        {event.image_url ? (
          <img className="modal-hero-img" src={event.image_url} alt={event.title} />
        ) : (
          <div
            className="modal-hero-img"
            style={{ display: 'grid', placeItems: 'center', fontSize: '4rem' }}
          >
            {accent.emoji}
          </div>
        )}

        <div className="modal-content">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 10,
            }}
          >
            <span
              className="cat-badge"
              style={{ background: accent.bg, color: accent.text }}
            >
              {accent.emoji} {t[event.category] || event.category}
            </span>
            <span className={`fee-chip ${isPaid ? 'paid' : 'free'}`}>
              {formatEntryFee(event.entry_fee, t.freeEntry)}
            </span>
          </div>

          <h2 style={{ margin: '0 0 12px', fontSize: '1.55rem', lineHeight: 1.25 }}>
            {event.title}
          </h2>

          <p style={{ margin: 0, color: 'var(--text-muted)', whiteSpace: 'pre-line' }}>
            {event.description}
          </p>

          {event.extra_info && (
            <div
              className="detail-tile"
              style={{ marginTop: 16, borderColor: 'var(--primary)', background: 'var(--primary-soft)' }}
            >
              <div className="detail-tile-label" style={{ color: 'var(--primary)' }}>
                {t.extraInfoLabel}
              </div>
              <div className="detail-tile-value">{event.extra_info}</div>
            </div>
          )}

          <div className="detail-grid">
            <div className="detail-tile">
              <div className="detail-tile-label">{t.dateLabel}</div>
              <div className="detail-tile-value">{formatDisplayDate(event.event_date)}</div>
            </div>
            <div className="detail-tile">
              <div className="detail-tile-label">{t.timeLabel}</div>
              <div className="detail-tile-value">{event.event_time}</div>
            </div>
            <div className="detail-tile">
              <div className="detail-tile-label">{t.venueLabel}</div>
              <div className="detail-tile-value">
                {event.venue}
                {event.area ? `, ${event.area}` : ''}
              </div>
            </div>
            <div className="detail-tile">
              <div className="detail-tile-label">{t.contactLabel}</div>
              <div className="detail-tile-value">{event.contact_number}</div>
            </div>
          </div>

          <div className="action-row">
            <a
              href={buildGoogleMapsUrl(event.venue, event.area)}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
            >
              <MapPin size={16} />
              <span>{t.openMaps}</span>
              <ExternalLink size={14} />
            </a>

            <a href={`tel:${event.contact_number}`} className="btn-secondary">
              <Phone size={16} />
              <span>{t.callNow}</span>
            </a>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => downloadCalendarIcs(event)}
            >
              <CalendarPlus size={16} />
              <span>{t.addToCalendar}</span>
            </button>

            <a
              href={buildWhatsAppShareUrl(event)}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              <Share2 size={16} />
              <span>{t.shareWhatsApp}</span>
            </a>

            <button type="button" className="btn-secondary" onClick={handleCopy}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? t.copied : t.copyLink}</span>
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => onToggleSave(event.id)}
            >
              <Heart size={16} fill={isSaved ? '#ef4444' : 'none'} color={isSaved ? '#ef4444' : 'currentColor'} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
