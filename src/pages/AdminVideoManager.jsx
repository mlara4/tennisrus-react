import { useCallback, useEffect, useState } from 'react';
import {
  createVideo, deleteVideo, getAdminVideos, getYouTubeEmbedUrl, updateVideoPublication,
} from '../services/videoService';

export default function AdminVideoManager() {
  const [videos, setVideos] = useState([]);
  const [videoType, setVideoType] = useState('mp4');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setVideos(await getAdminVideos()); }
    catch (e) { setError(e.message || 'Unable to load videos.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  function chooseFile(event) {
    const selected = event.target.files?.[0] || null;
    if (selected && (selected.type !== 'video/mp4' || selected.size > 100 * 1024 * 1024)) {
      setError(selected.type !== 'video/mp4' ? 'Please select an MP4 file.' : 'MP4 files must not exceed 100 MB.');
      event.target.value = ''; setFile(null); setPreviewUrl(''); return;
    }
    setFile(selected); setPreviewUrl(selected ? URL.createObjectURL(selected) : '');
    setError(''); setMessage('');
  }

  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(''); setMessage('');
    try {
      await createVideo({ title, description, videoType, youtubeUrl, file });
      setMessage('Video added successfully.'); setTitle(''); setDescription('');
      setYoutubeUrl(''); setFile(null); setPreviewUrl('');
      const input = document.getElementById('video-file'); if (input) input.value = '';
      await load();
    } catch (e) { setError(e.message || 'Unable to add video.'); }
    finally { setSaving(false); }
  }

  async function toggle(video) {
    setBusyId(video.id); setError(''); setMessage('');
    try { await updateVideoPublication(video.id, !video.is_published); setMessage('Video publication status updated.'); await load(); }
    catch (e) { setError(e.message || 'Unable to update video.'); }
    finally { setBusyId(null); }
  }

  async function remove(video) {
    if (!window.confirm(`Delete "${video.title}"? This cannot be undone.`)) return;
    setBusyId(video.id); setError(''); setMessage('');
    try { await deleteVideo(video); setMessage('Video deleted.'); await load(); }
    catch (e) { setError(e.message || 'Unable to delete video.'); }
    finally { setBusyId(null); }
  }

  return <div className="video-admin">
    <section className="upload-card">
      <h2>Add a Gallery Video</h2>
      <p>Upload an MP4 file or embed a YouTube video. Videos are published when added.</p>
      <form onSubmit={submit}>
        <div className="form-group"><label htmlFor="video-title">Video title *</label><input id="video-title" value={title} onChange={e => setTitle(e.target.value)} required maxLength={150} /></div>
        <div className="form-group"><label htmlFor="video-description">Description</label><textarea id="video-description" rows={3} value={description} onChange={e => setDescription(e.target.value)} /></div>
        <div className="form-group"><label htmlFor="video-type">Video source</label><select id="video-type" value={videoType} onChange={e => { setVideoType(e.target.value); setError(''); }}><option value="mp4">Upload MP4 from computer</option><option value="youtube">YouTube URL</option></select></div>
        {videoType === 'mp4' ? <div className="form-group"><label htmlFor="video-file">Select MP4 video *</label><input id="video-file" type="file" accept="video/mp4,.mp4" onChange={chooseFile} /><small>MP4 only. Maximum file size: 100 MB.</small></div> : <div className="form-group"><label htmlFor="youtube-url">YouTube video URL *</label><input id="youtube-url" type="url" value={youtubeUrl} onChange={e => setYoutubeUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" required /></div>}
        {previewUrl && <div className="video-preview"><video src={previewUrl} controls preload="metadata" /></div>}
        {error && <p className="error-message">{error}</p>}{message && <p className="success-message">{message}</p>}
        <button type="submit" disabled={saving || !title.trim() || (videoType === 'mp4' ? !file : !youtubeUrl.trim())}>{saving ? 'Saving…' : 'Add Video'}</button>
      </form>
    </section>
    <section className="management-card">
      <div className="management-heading"><div><h2>Manage Videos</h2><p>Publish, hide, or delete gallery videos.</p></div><button className="refresh-button" onClick={load} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh Videos'}</button></div>
      {loading && <p className="status-message">Loading videos…</p>}
      {!loading && !videos.length && <p className="status-message">No videos have been added.</p>}
      {!loading && videos.length > 0 && <div className="admin-record-list">{videos.map(video => <article className="admin-record" key={video.id}>
        <div className="admin-record-main"><strong>{video.title}</strong><span>{video.video_type === 'youtube' ? 'YouTube' : 'MP4 upload'}</span><span className={`publication-status ${video.is_published ? 'published' : 'unpublished'}`}>{video.is_published ? 'Published' : 'Unpublished'}</span></div>
        <div className="photo-actions"><button className="publish-button" onClick={() => toggle(video)} disabled={busyId === video.id}>{video.is_published ? 'Unpublish' : 'Publish'}</button><button className="delete-button" onClick={() => remove(video)} disabled={busyId === video.id}>{busyId === video.id ? 'Working…' : 'Delete'}</button></div>
      </article>)}</div>}
    </section>
  </div>;
}
