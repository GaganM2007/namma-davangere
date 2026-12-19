import { useCallback, useEffect, useMemo, useState } from 'react';
import { LogOut, Plus, Search } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { CATEGORIES } from '../lib/translations';
import AdminLogin from '../components/admin/AdminLogin';
import AdminStats from '../components/admin/AdminStats';
import AdminTable from '../components/admin/AdminTable';
import EventFormModal from '../components/admin/EventFormModal';

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(() => Boolean(isSupabaseConfigured && supabase));
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setCheckingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchAllEvents = useCallback(async () => {
    if (!supabase || !session) return;
    setLoadingEvents(true);
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setBanner({ type: 'error', text: `Failed to fetch records: ${error.message}` });
    } else {
      setEvents(data || []);
    }
    setLoadingEvents(false);
  }, [session]);

  useEffect(() => {
    if (!supabase || !session) return;
    let active = true;

    supabase
      .from('events')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setBanner({ type: 'error', text: `Failed to fetch records: ${error.message}` });
        } else {
          setEvents(data || []);
        }
        setLoadingEvents(false);
      });

    return () => {
      active = false;
    };
  }, [session]);

  const handleLogout = async () => {
    await supabase?.auth.signOut();
    setEvents([]);
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(`Delete "${item.title}"? This action cannot be undone.`);
    if (!confirmed) return;

    const { error } = await supabase.from('events').delete().eq('id', item.id);
    if (error) {
      setBanner({ type: 'error', text: `Delete failed: ${error.message}` });
      return;
    }

    if (item.image_path) {
      await supabase.storage.from('event-images').remove([item.image_path]);
    }

    setBanner({ type: 'success', text: `"${item.title}" deleted successfully.` });
    fetchAllEvents();
  };

  const handleTogglePublish = async (item) => {
    const { error } = await supabase
      .from('events')
      .update({ is_published: !item.is_published })
      .eq('id', item.id);

    if (error) {
      setBanner({ type: 'error', text: `Status update failed: ${error.message}` });
    } else {
      setBanner({
        type: 'success',
        text: `"${item.title}" is now ${!item.is_published ? 'Published' : 'Draft'}.`,
      });
      fetchAllEvents();
    }
  };

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((item) => {
      if (catFilter !== 'All' && item.category !== catFilter) return false;
      if (q) {
        const match = `${item.title} ${item.venue} ${item.area}`.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [events, search, catFilter]);

  if (checkingAuth) {
    return (
      <div className="container admin-shell">
        <p>Checking admin session...</p>
      </div>
    );
  }

  if (!session) {
    return <AdminLogin />;
  }

  return (
    <main className="container admin-shell">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.65rem' }}>Admin Dashboard</h1>
          <div style={{ color: 'var(--text-subtle)', fontSize: '0.88rem' }}>
            Signed in as <strong>{session.user.email}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setEditingEvent(null);
              setModalOpen(true);
            }}
          >
            <Plus size={17} />
            <span>Add New Event</span>
          </button>
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <AdminStats events={events} />

      {banner.text && (
        <div className={`alert-banner ${banner.type}`}>
          <span>{banner.text}</span>
        </div>
      )}

      <div className="controls-panel" style={{ marginBottom: 18 }}>
        <div className="search-row">
          <div className="search-input-wrap">
            <Search size={18} />
            <input
              type="search"
              className="search-input"
              placeholder="Search admin records by title, venue, or area..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadingEvents ? (
        <p>Loading records...</p>
      ) : (
        <AdminTable
          events={filteredEvents}
          onEdit={(item) => {
            setEditingEvent(item);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
          onTogglePublish={handleTogglePublish}
        />
      )}

      {modalOpen && (
        <EventFormModal
          key={editingEvent ? editingEvent.id : 'new'}
          editingEvent={editingEvent}
          onClose={() => {
            setModalOpen(false);
            setEditingEvent(null);
          }}
          onSaved={() => {
            setBanner({
              type: 'success',
              text: editingEvent
                ? 'Listing updated successfully.'
                : 'New listing created successfully.',
            });
            fetchAllEvents();
          }}
        />
      )}
    </main>
  );
}
