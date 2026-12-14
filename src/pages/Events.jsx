import { useEffect, useState } from 'react';
import { getUpcomingEvents } from '../services/communityService';

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}
function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getUpcomingEvents().then((rows) => { if (active) setEvents(rows); })
      .catch((err) => { if (active) setError(err.message || 'Unable to load events.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return <section className="community-page events-page">
    <header className="page-heading"><span className="eyebrow">GET OUT AND PLAY</span><h1>Tennis Events</h1><p>Find upcoming tennis meetups, clinics, social matches, and tournaments.</p></header>
    {loading && <p className="status-message">Loading events…</p>}
    {error && <div className="error-message">{error}<p>Check that the Supabase events table and its public-read policy have been created.</p></div>}
    {!loading && !error && events.length === 0 && <div className="empty-state"><h2>New events are coming</h2><p>There are no published upcoming events right now. Please check back soon.</p></div>}
    {!loading && !error && events.length > 0 && <div className="event-list">{events.map((event) => <article className="event-card" key={event.id}>
      <div className="event-date"><strong>{new Date(event.starts_at).getDate()}</strong><span>{new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(event.starts_at))}</span></div>
      <div className="event-info"><span className="event-type">{event.event_type || 'Tennis event'}</span><h2>{event.title}</h2><p>{event.description}</p><div className="event-meta"><span>📍 {[event.venue_name, event.city, event.state].filter(Boolean).join(', ')}</span><span>🕒 {formatDate(event.starts_at)} · {formatTime(event.starts_at)}</span>{event.skill_level && <span>🎾 {event.skill_level}</span>}</div>
      {event.registration_url && <a className="text-link" href={event.registration_url} target="_blank" rel="noreferrer">Event details / registration →</a>}</div>
    </article>)}</div>}
  </section>;
}
