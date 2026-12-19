export default function AdminStats({ events }) {
  const total = events.length;
  const published = events.filter((e) => e.is_published).length;
  const drafts = total - published;
  const freeCount = events.filter((e) => Number(e.entry_fee) === 0).length;

  const byCategory = {
    Events: events.filter((e) => e.category === 'Events').length,
    Festivals: events.filter((e) => e.category === 'Festivals').length,
    Movies: events.filter((e) => e.category === 'Movies').length,
    Sports: events.filter((e) => e.category === 'Sports').length,
  };

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-label">Total Listings</div>
        <div className="stat-value">{total}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Published (Live)</div>
        <div className="stat-value" style={{ color: 'var(--success)' }}>
          {published}
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Drafts (Hidden)</div>
        <div className="stat-value" style={{ color: 'var(--warning)' }}>
          {drafts}
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Free Entry Events</div>
        <div className="stat-value">{freeCount}</div>
      </div>
      <div className="stat-card" style={{ gridColumn: 'span 1' }}>
        <div className="stat-label">Category Split</div>
        <div style={{ marginTop: 8, fontSize: '0.82rem', display: 'grid', gap: 3 }}>
          <span>🎉 Events: {byCategory.Events} • 🪔 Festivals: {byCategory.Festivals}</span>
          <span>🎬 Movies: {byCategory.Movies} • 🏆 Sports: {byCategory.Sports}</span>
        </div>
      </div>
    </div>
  );
}
