import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPlayerById } from '../services/communityService';

export default function PlayerProfile() {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getPlayerById(id).then((row) => { if (active) setPlayer(row); })
      .catch((err) => { if (active) setError(err.message || 'Unable to load this profile.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="community-page"><p className="status-message">Loading player profile…</p></div>;
  if (error || !player) return <div className="community-page"><div className="empty-state"><h1>Player profile unavailable</h1><p>{error || 'This profile may have been removed or made private.'}</p><Link className="text-link" to="/players">Back to players</Link></div></div>;
  return <section className="community-page profile-page"><Link className="text-link" to="/players">← Back to players</Link><article className="profile-card">
    {player.photo_url ? <img className="profile-photo" src={player.photo_url} alt={player.display_name} /> : <div className="profile-photo avatar-placeholder">{player.display_name?.charAt(0)?.toUpperCase() || 'T'}</div>}
    <div className="profile-details"><span className="eyebrow">TENNISRUS PLAYER</span><h1>{player.display_name}</h1><p className="player-location">{[player.city, player.state, player.zip_code].filter(Boolean).join(', ')}</p>
      <div className="profile-facts">{player.ntrp_rating && <div><small>SKILL LEVEL</small><strong>NTRP {Number(player.ntrp_rating).toFixed(1)}</strong></div>}{player.playing_style && <div><small>PLAYING STYLE</small><strong>{player.playing_style}</strong></div>}{player.preferred_format && <div><small>PREFERRED PLAY</small><strong>{player.preferred_format}</strong></div>}</div>
      {player.bio && <div className="profile-bio"><h2>About</h2><p>{player.bio}</p></div>}
      <Link className="primary-link" to={`/contact?subject=${encodeURIComponent(`Connecting with ${player.display_name}`)}`}>Contact TennisRus about this player</Link>
    </div>
  </article></section>;
}
