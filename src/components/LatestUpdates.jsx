import { Bell } from 'lucide-react';
import { formatDisplayDate, formatRelativeTime, getCategoryAccent } from '../lib/helpers';

export default function LatestUpdates({ t, events, onSelectEvent }) {
  const latest = [...events]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4);

  if (latest.length === 0) return null;

  return (
    <section className="updates-section" id="latest-updates">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Bell size={20} color="var(--primary)" />
            <span>{t.latestUpdatesTitle}</span>
          </h2>
          <p className="section-sub">{t.latestUpdatesSub}</p>
        </div>
      </div>

      <div className="updates-list">
        {latest.map((item) => {
          const accent = getCategoryAccent(item.category);
          return (
            <div
              key={item.id}
              className="update-item"
              onClick={() => onSelectEvent(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSelectEvent(item);
              }}
            >
              <div className="update-top">
                <span
                  className="cat-badge"
                  style={{
                    background: accent.bg,
                    color: accent.text,
                    padding: '3px 9px',
                    fontSize: '0.72rem',
                  }}
                >
                  {accent.emoji} {t[item.category] || item.category}
                </span>
                <span>{formatRelativeTime(item.created_at)}</span>
              </div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{item.title}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-subtle)' }}>
                {formatDisplayDate(item.event_date)} • {item.venue}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
