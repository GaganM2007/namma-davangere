import { Edit3, Eye, EyeOff, Trash2 } from 'lucide-react';
import { formatDisplayDate, formatEntryFee, getCategoryAccent } from '../../lib/helpers';

export default function AdminTable({ events, onEdit, onDelete, onTogglePublish }) {
  if (events.length === 0) {
    return (
      <div className="empty-box">
        <h3>No records yet</h3>
        <p>Click &ldquo;Add New Event&rdquo; above to publish your first Davangere listing.</p>
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Photo</th>
              <th>Title &amp; Venue</th>
              <th>Category</th>
              <th>Date &amp; Time</th>
              <th>Entry Fee</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((item) => {
              const accent = getCategoryAccent(item.category);
              return (
                <tr key={item.id}>
                  <td>
                    {item.image_url ? (
                      <img className="thumb-sm" src={item.image_url} alt={item.title} />
                    ) : (
                      <div
                        className="thumb-sm"
                        style={{ display: 'grid', placeItems: 'center', fontSize: '1.1rem' }}
                      >
                        {accent.emoji}
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{item.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                      {item.venue} • {item.area}
                    </div>
                  </td>
                  <td>
                    <span
                      className="cat-badge"
                      style={{ background: accent.bg, color: accent.text }}
                    >
                      {accent.emoji} {item.category}
                    </span>
                  </td>
                  <td>
                    <div>{formatDisplayDate(item.event_date)}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                      {item.event_time}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`fee-chip ${Number(item.entry_fee) > 0 ? 'paid' : 'free'}`}
                    >
                      {formatEntryFee(item.entry_fee, 'Free')}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                      onClick={() => onTogglePublish(item)}
                      title="Toggle Published / Draft"
                    >
                      {item.is_published ? (
                        <>
                          <Eye size={14} color="var(--success)" />
                          <span>Published</span>
                        </>
                      ) : (
                        <>
                          <EyeOff size={14} color="var(--warning)" />
                          <span>Draft</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '7px 11px' }}
                        onClick={() => onEdit(item)}
                        aria-label={`Edit ${item.title}`}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onDelete(item)}
                        aria-label={`Delete ${item.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
