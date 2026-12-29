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
  const [authorization, setAuthorization] = useState({ userId: '', status: '', error: '' });
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const authUserId = session?.user.id || '';
  const currentAuthorization =
    authorization.userId === authUserId ? authorization : { status: 'checking', error: '' };
  const adminStatus = authUserId ? currentAuthorization.status : '';
  const authorizationError = currentAuthorization.error;

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let active = true;
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (!active) return;
        setSession(data.session ?? null);
        setCheckingAuth(false);
      })
      .catch((error) => {
        if (!active) return;
        setBanner({ type: 'error', text: `Could not check the admin session: ${error.message}` });
        setCheckingAuth(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authUserId || !supabase) return;

    let active = true;
    supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', authUserId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAuthorization({ userId: authUserId, status: 'error', error: error.message });
        } else {
          setAuthorization({
            userId: authUserId,
            status: data ? 'authorized' : 'unauthorized',
            error: '',
          });
        }
      })
      .catch((error) => {
        if (!active) return;
        setAuthorization({ userId: authUserId, status: 'error', error: error.message });
      });

    return () => {
      active = false;
    };
  }, [authUserId]);

  const fetchAllEvents = useCallback(async () => {
    if (!supabase || adminStatus !== 'authorized') return false;
    setLoadingEvents(true);
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setBanner({ type: 'error', text: `Failed to fetch records: ${error.message}` });
        return false;
      }

      setEvents(data || []);
      return true;
    } catch (error) {
      setBanner({ type: 'error', text: `Failed to fetch records: ${error.message}` });
      return false;
    } finally {
      setLoadingEvents(false);
    }
  }, [adminStatus]);

  useEffect(() => {
    if (adminStatus !== 'authorized') return;

    let active = true;
    Promise.resolve().then(() => {
      if (active) fetchAllEvents();
    });

    return () => {
      active = false;
    };
  }, [adminStatus, fetchAllEvents]);

  const handleLogout = async () => {
    const { error } = await supabase?.auth.signOut() ?? {};
    if (error) {
      setBanner({ type: 'error', text: `Logout failed: ${error.message}` });
      return;
    }
    setEvents([]);
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(`Delete "${item.title}"? This action cannot be undone.`);
    if (!confirmed) return;

    const { data, error } = await supabase
      .from('events')
      .delete()
      .eq('id', item.id)
      .select('id')
      .maybeSingle();
    if (error) {
      setBanner({ type: 'error', text: `Delete failed: ${error.message}` });
      return;
    }
    if (!data) {
      setBanner({ type: 'error', text: 'No event was deleted. Refresh the dashboard and try again.' });
      return;
    }

    let cleanupWarning = '';
    if (item.image_path) {
      const { error: storageError } = await supabase.storage
        .from('event-images')
        .remove([item.image_path]);
      if (storageError) cleanupWarning = ` Event photo cleanup failed: ${storageError.message}`;
    }

    const refreshed = await fetchAllEvents();
    if (refreshed) {
      setBanner({
        type: cleanupWarning ? 'error' : 'success',
        text: `"${item.title}" deleted successfully.${cleanupWarning}`,
      });
    }
  };

  const handleTogglePublish = async (item) => {
    const { error } = await supabase
      .from('events')
      .update({ is_published: !item.is_published })
      .eq('id', item.id)
      .select('id')
      .maybeSingle();

    if (error) {
      setBanner({ type: 'error', text: `Status update failed: ${error.message}` });
    } else if (!data) {
      setBanner({ type: 'error', text: 'No event was updated. Refresh the dashboard and try again.' });
    } else {
      const refreshed = await fetchAllEvents();
      if (refreshed) {
        setBanner({
          type: 'success',
          text: `"${item.title}" is now ${!item.is_published ? 'Published' : 'Draft'}.`,
        });
      }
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

  if (adminStatus === 'checking') {
    return (
      <div className="container admin-shell">
        <p>Verifying administrator access...</p>
      </div>
    );
  }

  if (adminStatus !== 'authorized') {
    return (
      <main className="container admin-shell">
        <div className="empty-box">
          <h1>Administrator access required</h1>
          <p>
            This signed-in account is not authorized to manage listings. Add its user ID to
            <code> public.admin_users </code> using the instructions in README.md.
          </p>
          {authorizationError && (
            <div className="alert-banner error">Could not verify access: {authorizationError}</div>
          )}
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </main>
    );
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
          onSaved={async (cleanupWarning) => {
            const refreshed = await fetchAllEvents();
            if (refreshed) {
              setBanner({
                type: cleanupWarning ? 'error' : 'success',
                text: `${editingEvent ? 'Listing updated successfully.' : 'New listing created successfully.'}${cleanupWarning ? ` ${cleanupWarning}` : ''}`,
              });
            }
          }}
        />
      )}
    </main>
  );
}
