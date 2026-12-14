import { useCallback, useEffect, useState } from 'react';
import {
  deleteEvent, deletePlayer, getAdminEvents, getAdminPlayers,
  saveEvent, savePlayer, setPlayerPublication,
} from '../services/communityService';

const emptyPlayer = { display_name: '', city: '', state: '', zip_code: '', ntrp_rating: '', playing_style: '', preferred_format: '', bio: '', is_public: false };
const emptyEvent = { title: '', description: '', event_type: 'Social Play', starts_at: '', ends_at: '', venue_name: '', address: '', city: '', state: '', zip_code: '', skill_level: '', max_players: '', registration_url: '', status: 'draft' };
const localDateTime = (value) => value ? new Date(new Date(value).getTime() - new Date(value).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';

export default function AdminCommunityManager({ kind }) {
  const isPlayers = kind === 'players';
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(isPlayers ? emptyPlayer : emptyEvent);
  const [editing, setEditing] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setRows(isPlayers ? await getAdminPlayers() : await getAdminEvents()); }
    catch (err) { setError(err.message || `Unable to load ${kind}.`); }
    finally { setLoading(false); }
  }, [isPlayers, kind]);
  useEffect(() => { load(); }, [load]);

  function resetForm() {
    setForm(isPlayers ? emptyPlayer : emptyEvent); setEditing(null); setPhoto(null);
    const file = document.getElementById('community-photo'); if (file) file.value = '';
  }
  function startEdit(row) {
    setEditing(row);
    if (isPlayers) setForm({
      display_name: row.display_name || '', city: row.city || '', state: row.state || '', zip_code: row.zip_code || '',
      ntrp_rating: row.ntrp_rating ?? '', playing_style: row.playing_style || '', preferred_format: row.preferred_format || '',
      bio: row.bio || '', is_public: Boolean(row.is_public),
    });
    else setForm({
      title: row.title || '', description: row.description || '', event_type: row.event_type || 'Social Play',
      starts_at: localDateTime(row.starts_at), ends_at: localDateTime(row.ends_at), venue_name: row.venue_name || '',
      address: row.address || '', city: row.city || '', state: row.state || '', zip_code: row.zip_code || '',
      skill_level: row.skill_level || '', max_players: row.max_players ?? '', registration_url: row.registration_url || '', status: row.status || 'draft',
    });
    setPhoto(null); setError(''); setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));

  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(''); setMessage('');
    try {
      if (isPlayers) await savePlayer(form, photo, editing);
      else await saveEvent(form, editing);
      setMessage(`${isPlayers ? 'Player profile' : 'Event'} ${editing ? 'updated' : 'created'} successfully.`);
      resetForm(); await load();
    } catch (err) { setError(err.message || 'Unable to save.'); }
    finally { setSaving(false); }
  }
  async function togglePlayer(row) {
    setBusyId(row.id); setError(''); setMessage('');
    try { await setPlayerPublication(row.id, !row.is_public); setMessage(row.is_public ? 'Profile unpublished.' : 'Profile published.'); await load(); }
    catch (err) { setError(err.message || 'Unable to change publication status.'); }
    finally { setBusyId(null); }
  }
  async function remove(row) {
    const name = isPlayers ? row.display_name : row.title;
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setBusyId(row.id); setError(''); setMessage('');
    try {
      if (isPlayers) await deletePlayer(row); else await deleteEvent(row.id);
      setMessage(`${isPlayers ? 'Player profile' : 'Event'} deleted.`);
      if (editing?.id === row.id) resetForm();
      await load();
    } catch (err) { setError(err.message || 'Unable to delete.'); }
    finally { setBusyId(null); }
  }

  return <div className="community-admin">
    <section className="upload-card">
      <h2>{editing ? 'Edit' : 'Add'} {isPlayers ? 'Player Profile' : 'Tennis Event'}</h2>
      <p>{isPlayers ? 'Only administrators can create and maintain player listings.' : 'Create an event and choose whether it is published or kept as a draft.'}</p>
      <form onSubmit={submit}>
        {isPlayers ? <>
          <div className="admin-form-grid">
            <div className="form-group"><label htmlFor="display_name">Player name *</label><input id="display_name" name="display_name" value={form.display_name} onChange={update} required maxLength={100} /></div>
            <div className="form-group"><label htmlFor="ntrp_rating">NTRP rating</label><select id="ntrp_rating" name="ntrp_rating" value={form.ntrp_rating} onChange={update}><option value="">Not specified</option>{['1.0','1.5','2.0','2.5','3.0','3.5','4.0','4.5','5.0','5.5','6.0','6.5','7.0'].map((v) => <option key={v} value={v}>{v}</option>)}</select></div>
            <div className="form-group"><label htmlFor="city">City</label><input id="city" name="city" value={form.city} onChange={update} /></div>
            <div className="form-group"><label htmlFor="state">State</label><input id="state" name="state" value={form.state} onChange={update} /></div>
            <div className="form-group"><label htmlFor="zip_code">ZIP code</label><input id="zip_code" name="zip_code" value={form.zip_code} onChange={update} /></div>
            <div className="form-group"><label htmlFor="playing_style">Playing style</label><input id="playing_style" name="playing_style" value={form.playing_style} onChange={update} placeholder="e.g. Aggressive baseliner" /></div>
            <div className="form-group"><label htmlFor="preferred_format">Preferred play</label><select id="preferred_format" name="preferred_format" value={form.preferred_format} onChange={update}><option value="">Not specified</option><option>Singles</option><option>Doubles</option><option>Both</option></select></div>
            <div className="form-group"><label htmlFor="community-photo">Profile photo (optional)</label><input id="community-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhoto(e.target.files?.[0] || null)} /><small>JPEG, PNG, or WebP; maximum 5 MB.</small></div>
          </div>
          <div className="form-group"><label htmlFor="bio">Player bio</label><textarea id="bio" name="bio" rows={4} maxLength={1500} value={form.bio} onChange={update} /></div>
          <label className="check-row"><input type="checkbox" name="is_public" checked={form.is_public} onChange={update} /> Publish this player profile</label>
        </> : <>
          <div className="admin-form-grid">
            <div className="form-group"><label htmlFor="title">Event title *</label><input id="title" name="title" value={form.title} onChange={update} required maxLength={150} /></div>
            <div className="form-group"><label htmlFor="event_type">Event type</label><select id="event_type" name="event_type" value={form.event_type} onChange={update}><option>Social Play</option><option>Open Play</option><option>Clinic</option><option>Tournament</option><option>League</option><option>Other</option></select></div>
            <div className="form-group"><label htmlFor="starts_at">Start date and time *</label><input id="starts_at" name="starts_at" type="datetime-local" value={form.starts_at} onChange={update} required /></div>
            <div className="form-group"><label htmlFor="ends_at">End date and time</label><input id="ends_at" name="ends_at" type="datetime-local" value={form.ends_at} onChange={update} /></div>
            <div className="form-group"><label htmlFor="venue_name">Venue</label><input id="venue_name" name="venue_name" value={form.venue_name} onChange={update} /></div>
            <div className="form-group"><label htmlFor="address">Street address</label><input id="address" name="address" value={form.address} onChange={update} /></div>
            <div className="form-group"><label htmlFor="event_city">City</label><input id="event_city" name="city" value={form.city} onChange={update} /></div>
            <div className="form-group"><label htmlFor="event_state">State</label><input id="event_state" name="state" value={form.state} onChange={update} /></div>
            <div className="form-group"><label htmlFor="event_zip">ZIP code</label><input id="event_zip" name="zip_code" value={form.zip_code} onChange={update} /></div>
            <div className="form-group"><label htmlFor="skill_level">Skill level</label><input id="skill_level" name="skill_level" value={form.skill_level} onChange={update} placeholder="e.g. NTRP 3.0–4.0" /></div>
            <div className="form-group"><label htmlFor="max_players">Maximum players</label><input id="max_players" name="max_players" type="number" min="1" value={form.max_players} onChange={update} /></div>
            <div className="form-group"><label htmlFor="registration_url">Registration / details URL</label><input id="registration_url" name="registration_url" type="url" value={form.registration_url} onChange={update} placeholder="https://…" /></div>
            <div className="form-group"><label htmlFor="event_status">Publication status</label><select id="event_status" name="status" value={form.status} onChange={update}><option value="draft">Draft (hidden)</option><option value="published">Published</option><option value="cancelled">Cancelled</option></select></div>
          </div>
          <div className="form-group"><label htmlFor="event_description">Description</label><textarea id="event_description" name="description" rows={4} value={form.description} onChange={update} /></div>
        </>}
        {error && <p className="error-message">{error}</p>}{message && <p className="success-message">{message}</p>}
        <div className="form-actions"><button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save Changes' : `Create ${isPlayers ? 'Player' : 'Event'}`}</button>{editing && <button type="button" className="secondary-admin-button" onClick={resetForm}>Cancel Edit</button>}</div>
      </form>
    </section>

    <section className="management-card">
      <div className="management-heading"><div><h2>{isPlayers ? 'Player Profiles' : 'Tennis Events'}</h2><p>{isPlayers ? 'Manage which player profiles are visible to visitors.' : 'Review, edit, publish, or remove events.'}</p></div><button className="refresh-button" onClick={load} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button></div>
      {loading && <p className="status-message">Loading…</p>}
      {!loading && rows.length === 0 && <p className="status-message">No {kind} have been added yet.</p>}
      {!loading && rows.length > 0 && <div className="admin-record-list">{rows.map((row) => <article className="admin-record" key={row.id}>
        <div className="admin-record-main"><strong>{isPlayers ? row.display_name : row.title}</strong><span>{isPlayers ? [row.city, row.state].filter(Boolean).join(', ') || 'No location' : `${new Date(row.starts_at).toLocaleString()} · ${row.venue_name || row.city || 'Venue not set'}`}</span><span className={`publication-status ${(isPlayers ? row.is_public : row.status === 'published') ? 'published' : 'unpublished'}`}>{isPlayers ? (row.is_public ? 'Published' : 'Unpublished') : row.status}</span></div>
        <div className="photo-actions"><button className="publish-button" onClick={() => startEdit(row)} disabled={busyId === row.id}>Edit</button>{isPlayers && <button className="publish-button" onClick={() => togglePlayer(row)} disabled={busyId === row.id}>{row.is_public ? 'Unpublish' : 'Publish'}</button>}<button className="delete-button" onClick={() => remove(row)} disabled={busyId === row.id}>{busyId === row.id ? 'Working…' : 'Delete'}</button></div>
      </article>)}</div>}
    </section>
  </div>;
}
