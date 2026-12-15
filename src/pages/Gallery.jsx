import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPublishedPhotos } from '../services/photoService';
import { getPublishedVideos, getYouTubeEmbedUrl } from '../services/videoService';

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [videos, setVideos] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(null);

  const loadGallery = useCallback(async () => {
    setLoading(true); setErrorMessage('');
    try {
      const [photoRows, videoRows] = await Promise.all([getPublishedPhotos(), getPublishedVideos()]);
      setPhotos(photoRows); setVideos(videoRows);
    } catch (error) {
      setErrorMessage(error.message || 'Unable to load the gallery.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadGallery(); }, [loadGallery]);
  useEffect(() => {
    document.body.style.overflow = selectedIndex === null ? '' : 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [selectedIndex]);

  const items = useMemo(() => [
    ...photos.map(item => ({ ...item, mediaKind: 'photo' })),
    ...videos.map(item => ({ ...item, mediaKind: 'video' })),
  ].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)), [photos, videos]);
  const visibleItems = items.filter(item => filter === 'all' || item.mediaKind === (filter === 'photos' ? 'photo' : 'video'));
  const photoItems = visibleItems.filter(item => item.mediaKind === 'photo');

  const close = useCallback(() => setSelectedIndex(null), []);
  const previous = useCallback(() => setSelectedIndex(current => current === null || !photoItems.length ? current : (current - 1 + photoItems.length) % photoItems.length), [photoItems.length]);
  const next = useCallback(() => setSelectedIndex(current => current === null || !photoItems.length ? current : (current + 1) % photoItems.length), [photoItems.length]);

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const onKeyDown = event => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') previous();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, close, next, previous]);

  return <div className="gallery-page">
    <header className="gallery-header"><div className="header-inner">
      <div className="brand-block"><span className="brand-name">TennisRus</span><span className="brand-tagline">Our Tennis Community</span></div>
      <Link to="/admin/login" className="admin-link">Administrator</Link>
    </div></header>
    <main className="gallery-content">
      <section className="gallery-intro"><span className="eyebrow">TENNISRUS COMMUNITY</span>
        <h1>Moments on and off the court.</h1><p>Capturing our tennis moments, matches, videos, and friendships.</p>
      </section>

      <div className="gallery-filters" aria-label="Gallery filters">
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All ({items.length})</button>
        <button className={filter === 'photos' ? 'active' : ''} onClick={() => setFilter('photos')}>Photos ({photos.length})</button>
        <button className={filter === 'videos' ? 'active' : ''} onClick={() => setFilter('videos')}>Videos ({videos.length})</button>
      </div>

      {loading && <div className="status-message">Loading gallery…</div>}
      {errorMessage && <div className="error-message"><p>{errorMessage}</p><button onClick={loadGallery}>Try Again</button></div>}
      {!loading && !errorMessage && visibleItems.length === 0 && <div className="empty-gallery"><h2>Your next tennis memory starts here.</h2><p>{filter === 'photos' ? 'No photos have been published yet.' : filter === 'videos' ? 'No videos have been published yet.' : 'No photos or videos have been published yet.'}</p></div>}

      {!loading && !errorMessage && visibleItems.length > 0 && <section className="gallery-section">
        <div className="gallery-section-heading"><h2>{filter === 'photos' ? 'Photo Gallery' : filter === 'videos' ? 'Video Gallery' : 'Community Gallery'}</h2><span>{visibleItems.length} items</span></div>
        <div className="photo-grid">
          {visibleItems.map(item => item.mediaKind === 'photo' ? (
            <button className="photo-card" key={`photo-${item.id}`} onClick={() => setSelectedIndex(photoItems.findIndex(p => p.id === item.id))} aria-label={`View ${item.title}`}>
              <div className="photo-image"><img src={item.image_url} alt={item.title} loading="lazy" /></div>
              <div className="photo-info"><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}</div>
            </button>
          ) : (
            <article className="photo-card video-gallery-card" key={`video-${item.id}`}>
              <div className="gallery-video-frame">
                {item.video_type === 'youtube' ? <iframe src={getYouTubeEmbedUrl(item.video_url)} title={item.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" /> : <video src={item.video_url} controls preload="metadata" />}
              </div>
              <div className="photo-info"><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}</div>
            </article>
          ))}
        </div>
      </section>}
    </main>
    <footer className="gallery-footer"><p>© {new Date().getFullYear()} TennisRus. All rights reserved.</p><p>Built for the love of tennis.</p></footer>

    {selectedIndex !== null && photoItems[selectedIndex] && <div className="lightbox-overlay" onClick={close} role="presentation">
      <button className="lightbox-close" aria-label="Close image" onClick={close}>×</button>
      <button className="lightbox-nav lightbox-prev" aria-label="Previous photo" onClick={event => { event.stopPropagation(); previous(); }}>❮</button>
      <div className="lightbox-content" onClick={event => event.stopPropagation()}>
        <img src={photoItems[selectedIndex].image_url} alt={photoItems[selectedIndex].title} />
        <div className="lightbox-caption"><h3>{photoItems[selectedIndex].title}</h3>{photoItems[selectedIndex].description && <p>{photoItems[selectedIndex].description}</p>}<span>{selectedIndex + 1} / {photoItems.length}</span></div>
      </div>
      <button className="lightbox-nav lightbox-next" aria-label="Next photo" onClick={event => { event.stopPropagation(); next(); }}>❯</button>
    </div>}
  </div>;
}
