import { Heart, Trash2, X } from 'lucide-react';
import { formatDisplayDate, formatEntryFee } from '../lib/helpers';

export default function SavedDrawer({
  t,
  isOpen,
  onClose,
  savedEvents,
  onRemove,
  onSelectEvent,
}) {
  if (!isOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()} aria-label={t.savedTitle}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--border)',
            paddingBottom: 12,
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Heart size={18} color="#ef4444" fill="#ef4444" />
            <span>{t.savedTitle}</span>
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close saved drawer">
            <X size={16} />
          </button>
        </div>

        {savedEvents.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{t.savedEmpty}</p>
        ) : (
          savedEvents.map((event) => (
            <div
              key={event.id}
              style={{
                background: 'var(--surface-muted)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 12,
                display: 'flex',
                justifyContent: 'space-between',
                gap: 10,
                alignItems: 'center',
              }}
            >
              <div
                style={{ cursor: 'pointer', flex: 1 }}
                onClick={() => {
                  onSelectEvent(event);
                  onClose();
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{event.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                  {formatDisplayDate(event.event_date)} •{' '}
                  {formatEntryFee(event.entry_fee, t.freeEntry)}
                </div>
              </div>
              <button
                type="button"
                className="btn-danger"
                onClick={() => onRemove(event.id)}
                aria-label={`Remove ${event.title}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </aside>
    </div>
  );
}
