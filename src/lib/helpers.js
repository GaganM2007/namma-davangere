export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatEntryFee(fee, freeLabel = 'Free Entry') {
  const num = Number(fee ?? 0);
  if (!num || num <= 0) return freeLabel;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function getDateStatus(dateStr) {
  if (!dateStr) return 'upcoming';
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = dateStr.split('-').map(Number);
  const eventDate = new Date(year, month - 1, day);
  eventDate.setHours(0, 0, 0, 0);

  const diffDays = Math.round((eventDate - today) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'today';
  if (diffDays === 1) return 'tomorrow';
  if (diffDays > 1) return 'upcoming';
  return 'past';
}

export function isWithinNextDays(dateStr, days) {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [year, month, day] = dateStr.split('-').map(Number);
  const eventDate = new Date(year, month - 1, day);
  eventDate.setHours(0, 0, 0, 0);
  const diffDays = Math.round((eventDate - today) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= days;
}

export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function buildGoogleMapsUrl(venue, area) {
  const query = encodeURIComponent(`${venue}, ${area || 'Davangere'}, Karnataka, India`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function buildWhatsAppShareUrl(event) {
  const feeText = Number(event.entry_fee) > 0 ? `₹${event.entry_fee}` : 'Free Entry';
  const text = [
    `*${event.title}* (${event.category})`,
    `📅 ${formatDisplayDate(event.event_date)} • ⏰ ${event.event_time}`,
    `📍 ${event.venue}, ${event.area || 'Davangere'}`,
    `🎟️ ${feeText}`,
    `📞 ${event.contact_number}`,
    '',
    `Check it on Namma Davangere Portal: ${window.location.origin}`,
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function downloadCalendarIcs(event) {
  const cleanDate = (event.event_date || '').replaceAll('-', '');
  if (!cleanDate) return;

  const nextDayDate = new Date(event.event_date);
  nextDayDate.setDate(nextDayDate.getDate() + 1);
  const endCleanDate = nextDayDate.toISOString().slice(0, 10).replaceAll('-', '');

  const escapeIcs = (str = '') =>
    String(str).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Namma Davangere//Events Portal//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@nammadavangere.local`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART;VALUE=DATE:${cleanDate}`,
    `DTEND;VALUE=DATE:${endCleanDate}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `LOCATION:${escapeIcs(`${event.venue}, ${event.area || 'Davangere'}, Karnataka`)}`,
    `DESCRIPTION:${escapeIcs(`${event.description}\nTime: ${event.event_time}\nContact: ${event.contact_number}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getCategoryAccent(category) {
  switch (category) {
    case 'Festivals':
      return { bg: 'var(--cat-festivals-bg)', text: 'var(--cat-festivals-text)', emoji: '🪔' };
    case 'Movies':
      return { bg: 'var(--cat-movies-bg)', text: 'var(--cat-movies-text)', emoji: '🎬' };
    case 'Sports':
      return { bg: 'var(--cat-sports-bg)', text: 'var(--cat-sports-text)', emoji: '🏆' };
    default:
      return { bg: 'var(--cat-events-bg)', text: 'var(--cat-events-text)', emoji: '🎉' };
  }
}
