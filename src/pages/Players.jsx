import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPlayers } from '../services/communityService';

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [skillLevel, setSkillLevel] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    getPlayers({ search, city, skillLevel })
      .then((rows) => { if (active) setPlayers(rows); })
      .catch((err) => { if (active) setError(err.message || 'Unable to load players.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, city, skillLevel]);

  return <section className="community-page directory-page">
    <header className="page-heading"><span className="eyebrow">MEET THE COMMUNITY</span><h1>Find Tennis Players</h1><p>Find a hitting partner and connect with players in your area.</p></header>
    <div className="filter-panel">
      <label>Search players<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, playing style, or keyword" /></label>
      <label>City<input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. San Diego" /></label>
      <label> NTRP level<select value={skillLevel} onChange={(e) => setSkillLevel(e.target.value)}><option value="all">All levels</option>{['2.0','2.5','3.0','3.5','4.0','4.5','5.0'].map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
    </div>
    {loading && <p className="status-message">Loading players…</p>}
    {error && <div className="error-message">{error}<p>Check that the Supabase players table and its public-read policy have been created.</p></div>}
    {!loading && !error && players.length === 0 && <div className="empty-state"><h2>No players found yet</h2><p>Try changing your search, or add the first player record in your Supabase dashboard.</p></div>}
    {!loading && !error && players.length > 0 && <div className="player-grid">{players.map((player) => <article className="player-card" key={player.id}>
      {player.photo_url ? <img className="player-avatar" src={player.photo_url} alt={`${player.display_name}`} /> : <div className="player-avatar avatar-placeholder">{player.display_name?.charAt(0)?.toUpperCase() || 'T'}</div>}
      <div className="player-card-body"><h2>{player.display_name}</h2><p className="player-location">{[player.city, player.state].filter(Boolean).join(', ') || 'Location not listed'}</p>
        <div className="player-tags">{player.ntrp_rating && <span>NTRP {Number(player.ntrp_rating).toFixed(1)}</span>}{player.preferred_format && <span>{player.preferred_format}</span>}</div>
        {player.bio && <p className="player-bio">{player.bio}</p>}<Link className="text-link" to={`/players/${player.id}`}>View profile →</Link></div>
    </article>)}</div>}
  </section>;
}
