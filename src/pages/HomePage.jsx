import { useEffect, useMemo, useState } from 'react';
import { CalendarX, Database } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { CATEGORIES } from '../lib/translations';
import { getDateStatus, isWithinNextDays } from '../lib/helpers';
import HeroSection from '../components/HeroSection';
import SearchFilterBar from '../components/SearchFilterBar';
import EventCard from '../components/EventCard';
import LatestUpdates from '../components/LatestUpdates';
import EventDetailModal from '../components/EventDetailModal';
import SavedDrawer from '../components/SavedDrawer';

export default function HomePage({ t, savedIds, onToggleSave, isSavedOpen, onCloseSaved }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [area, setArea] = useState('All Areas');
  const [feeFilter, setFeeFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPublishedEvents() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      // Public query: RLS enforces is_published = true; we also filter explicitly.
      const { data, error: fetchError } = await supabase
        .from('events')
        .select('*')
        .eq('is_published', true)
        .order('event_date', { ascending: true });

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setEvents(data || []);
      }
      setLoading(false);
    }

    loadPublishedEvents();
    return () => {
      active = false;
    };
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = { All: events.length };
    for (const cat of CATEGORIES) {
      if (cat !== 'All') {
        counts[cat] = events.filter((e) => e.category === cat).length;
      }
    }
    return counts;
  }, [events]);

  const featuredEvent = useMemo(() => {
    return (
      events.find((e) => e.is_featured) ||
      events.find((e) => getDateStatus(e.event_date) !== 'past') ||
      events[0] ||
      null
    );
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();

    return events.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (area !== 'All Areas' && item.area !== area) return false;

      const fee = Number(item.entry_fee ?? 0);
      if (feeFilter === 'free' && fee > 0) return false;
      if (feeFilter === 'paid' && fee === 0) return false;

      if (timeFilter === 'today' && getDateStatus(item.event_date) !== 'today') return false;
      if (timeFilter === 'week' && !isWithinNextDays(item.event_date, 7)) return false;
      if (timeFilter === 'upcoming' && getDateStatus(item.event_date) === 'past') return false;

      if (q) {
        const haystack = [
          item.title,
          item.description,
          item.venue,
          item.area,
          item.category,
          item.extra_info,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [events, search, category, area, feeFilter, timeFilter]);

  const savedEvents = useMemo(
    () => events.filter((e) => savedIds.includes(e.id)),
    [events, savedIds]
  );

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setArea('All Areas');
    setFeeFilter('all');
    setTimeFilter('all');
  };

  return (
    <>
      <HeroSection
        t={t}
        events={events}
        featuredEvent={featuredEvent}
        onSelectEvent={setSelectedEvent}
      />

      <main className="container">
        <SearchFilterBar
          t={t}
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          area={area}
          onAreaChange={setArea}
          feeFilter={feeFilter}
          onFeeFilterChange={setFeeFilter}
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
          categoryCounts={categoryCounts}
        />

        {!isSupabaseConfigured ? (
          <div className="empty-box">
            <Database size={40} color="var(--primary)" style={{ margin: '0 auto' }} />
            <h3>{t.setupTitle}</h3>
            <p>{t.setupDesc}</p>
          </div>
        ) : error ? (
          <div className="alert-banner error">
            <span>Unable to load events: {error}</span>
          </div>
        ) : loading ? (
          <div className="events-grid">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="event-card"
                style={{ height: 360, background: 'var(--surface-muted)', opacity: 0.7 }}
              />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="empty-box">
            <CalendarX size={40} color="var(--text-subtle)" style={{ margin: '0 auto' }} />
            <h3>{t.emptyTitle}</h3>
            <p>{t.emptyDesc}</p>
            <button type="button" className="btn-primary" onClick={resetFilters}>
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                t={t}
                event={event}
                isSaved={savedIds.includes(event.id)}
                onToggleSave={onToggleSave}
                onSelect={setSelectedEvent}
              />
            ))}
          </div>
        )}

        <LatestUpdates t={t} events={events} onSelectEvent={setSelectedEvent} />
      </main>

      <EventDetailModal
        t={t}
        event={selectedEvent}
        isSaved={selectedEvent ? savedIds.includes(selectedEvent.id) : false}
        onToggleSave={onToggleSave}
        onClose={() => setSelectedEvent(null)}
      />

      <SavedDrawer
        t={t}
        isOpen={isSavedOpen}
        onClose={onCloseSaved}
        savedEvents={savedEvents}
        onRemove={onToggleSave}
        onSelectEvent={setSelectedEvent}
      />
    </>
  );
}
