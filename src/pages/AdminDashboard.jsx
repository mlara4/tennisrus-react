import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logoutAdmin } from '../services/authService';
import { deletePhoto, getAdminPhotos, updatePhotoPublication, uploadPhoto } from '../services/photoService';
import AdminCommunityManager from './AdminCommunityManager.jsx';
import AdminVideoManager from './AdminVideoManager.jsx';

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function AdminDashboard() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [updatingPhotoId, setUpdatingPhotoId] = useState(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState('photos');
  const fileInput = useRef(null);
  const navigate = useNavigate();

  const loadPhotos = useCallback(async () => {
    setLoadingPhotos(true);
    setErrorMessage('');
    try {
      setPhotos(await getAdminPhotos());
    } catch (error) {
      setErrorMessage(error.message || 'Unable to load administrator photos.');
    } finally {
      setLoadingPhotos(false);
    }
  }, []);

  useEffect(() => { loadPhotos(); }, [loadPhotos]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  function onFileSelected(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMessage('Please select JPEG, PNG, or WebP.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_SIZE) {
      setErrorMessage('Image must not exceed 5 MB.');
      event.target.value = '';
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrorMessage('');
    setMessage('');
  }

  async function handleUpload(event) {
    event.preventDefault();
    if (!selectedFile || !title.trim()) {
      setErrorMessage('Please select an image and enter a title.');
      return;
    }
    setUploading(true);
    setErrorMessage('');
    setMessage('');
    try {
      await uploadPhoto(selectedFile, title.trim(), description.trim());
      setMessage('Photo uploaded successfully!');
      setTitle('');
      setDescription('');
      setSelectedFile(null);
      setPreviewUrl('');
      if (fileInput.current) fileInput.current.value = '';
      await loadPhotos();
    } catch (error) {
      setErrorMessage(error.message || 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function togglePublication(photo) {
    setUpdatingPhotoId(photo.id);
    setMessage('');
    setErrorMessage('');
    try {
      await updatePhotoPublication(photo.id, !photo.is_published);
      setMessage(photo.is_published ? 'Photo unpublished successfully.' : 'Photo published successfully.');
      await loadPhotos();
    } catch (error) {
      setErrorMessage(error.message || 'Unable to update photo.');
    } finally {
      setUpdatingPhotoId(null);
    }
  }

  async function handleDelete(photo) {
    if (!window.confirm(`Are you sure you want to delete "${photo.title}"?`)) return;
    setDeletingPhotoId(photo.id);
    setMessage('');
    setErrorMessage('');
    try {
      await deletePhoto(photo);
      setMessage('Photo deleted successfully.');
      await loadPhotos();
    } catch (error) {
      setErrorMessage(error.message || 'Unable to delete photo.');
    } finally {
      setDeletingPhotoId(null);
    }
  }

  async function handleLogout() {
    try {
      await logoutAdmin();
      navigate('/admin/login', { replace: true });
    } catch {
      setErrorMessage('Unable to log out. Please try again.');
    }
  }

  return <div className="dashboard-container">
    <header className="dashboard-header"><div><h1>TennisRus</h1><p>Administrator Dashboard</p></div><button className="logout-button" onClick={handleLogout}>Sign Out</button></header>
    <main className="dashboard-content">
      <nav className="admin-tabs" aria-label="Administrator sections">
        <button className={activeTab === 'photos' ? 'active' : ''} onClick={() => setActiveTab('photos')}>Photos</button>
        <button className={activeTab === 'videos' ? 'active' : ''} onClick={() => setActiveTab('videos')}>Videos</button>
        <button className={activeTab === 'players' ? 'active' : ''} onClick={() => setActiveTab('players')}>Player Profiles</button>
        <button className={activeTab === 'events' ? 'active' : ''} onClick={() => setActiveTab('events')}>Tennis Events</button>
      </nav>
      {activeTab === 'players' && <AdminCommunityManager kind="players" />}
      {activeTab === 'events' && <AdminCommunityManager kind="events" />}
      {activeTab === 'videos' && <AdminVideoManager />}
      {activeTab === 'photos' && <>
      <section className="upload-card">
        <h2>Upload Tennis Photos</h2><p>Add new photos to the TennisRus gallery.</p>
        <form onSubmit={handleUpload}>
          <div className="form-group"><label htmlFor="title">Photo Title</label><input id="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Weekend Tennis Match" required /></div>
          <div className="form-group"><label htmlFor="description">Description</label><textarea id="description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Enter photo description…" rows={3} /></div>
          <div className="form-group"><label htmlFor="photo">Select Photo</label><input ref={fileInput} id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={onFileSelected} /><small>JPEG, PNG, or WebP. Maximum 5 MB.</small></div>
          {previewUrl && <div className="preview-container"><h3>Image Preview</h3><img src={previewUrl} alt="Selected tennis photo preview" /></div>}
          {message && <div className="success-message">{message}</div>}
          {errorMessage && <div className="error-message">{errorMessage}</div>}
          <button type="submit" disabled={uploading || !selectedFile || !title.trim()}>{uploading ? 'Uploading…' : 'Upload Photo'}</button>
        </form>
      </section>

      <section className="management-card">
        <div className="management-heading"><div><h2>Manage Photos</h2><p>Publish, hide, or delete your uploaded photos.</p></div><button className="refresh-button" onClick={loadPhotos} disabled={loadingPhotos}>{loadingPhotos ? 'Refreshing…' : 'Refresh Photos'}</button></div>
        {loadingPhotos && <p className="status-message">Loading photos…</p>}
        {!loadingPhotos && photos.length === 0 && <p className="status-message">No uploaded photos found.</p>}
        {!loadingPhotos && photos.length > 0 && <div className="admin-photo-grid">{photos.map((photo) => <article className="admin-photo-card" key={photo.id}>
          <img src={photo.image_url} alt={photo.title} />
          <div className="admin-photo-info"><h3>{photo.title}</h3><p>{photo.description}</p>
            <span className={`publication-status ${photo.is_published ? 'published' : 'unpublished'}`}>{photo.is_published ? 'Published' : 'Unpublished'}</span>
            <div className="photo-actions"><button className="publish-button" onClick={() => togglePublication(photo)} disabled={updatingPhotoId === photo.id || deletingPhotoId === photo.id}>{updatingPhotoId === photo.id ? 'Updating…' : photo.is_published ? 'Unpublish' : 'Publish'}</button><button className="delete-button" onClick={() => handleDelete(photo)} disabled={deletingPhotoId === photo.id || updatingPhotoId === photo.id}>{deletingPhotoId === photo.id ? 'Deleting…' : 'Delete'}</button></div>
          </div>
        </article>)}</div>}
      </section>
      </>}
    </main>
  </div>;
}
