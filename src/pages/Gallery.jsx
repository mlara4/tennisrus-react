import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPublishedPhotos } from '../services/photoService';

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(null);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      setPhotos(await getPublishedPhotos());
    } catch (error) {
      setErrorMessage(error.message || 'Unable to load photos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadPhotos(); }, [loadPhotos]);
  useEffect(() => {
    document.body.style.overflow = selectedIndex === null ? '' : 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [selectedIndex]);

  const close = useCallback(() => setSelectedIndex(null), []);
  const previous = useCallback(() => {
    setSelectedIndex((current) => current === null || !photos.length
      ? current : (current - 1 + photos.length) % photos.length);
  }, [photos.length]);
  const next = useCallback(() => {
    setSelectedIndex((current) => current === null || !photos.length
      ? current : (current + 1) % photos.length);
  }, [photos.length]);

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') previous();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, close, next, previous]);

  return <div className="gallery-page">
    <header className="gallery-header">
      <div className="header-inner">
        <div className="brand-block"><span className="brand-name">TennisRus</span><span className="brand-tagline">Our Tennis Community</span></div>
        <Link to="/admin/login" className="admin-link">Administrator</Link>
      </div>
    </header>
    <main className="gallery-content">
      <section className="gallery-intro">
        <span className="eyebrow">TENNISRUS COMMUNITY</span>
        <h1>Moments on and off the court.</h1>
        <p>Capturing our tennis moments, matches, and friendships.</p>
      </section>

      {loading && <div className="status-message">Loading photos…</div>}
      {errorMessage && <div className="error-message"><p>{errorMessage}</p><button onClick={loadPhotos}>Try Again</button></div>}
      {!loading && !errorMessage && photos.length === 0 && <div className="empty-gallery"><h2>Your next tennis memory starts here.</h2><p>No photos have been published yet.</p></div>}

      {!loading && !errorMessage && photos.length > 0 && <section className="gallery-section">
        <div className="gallery-section-heading"><h2>Photo Gallery</h2><span>{photos.length} photos</span></div>
        <div className="photo-grid">
          {photos.map((photo, index) => <button className="photo-card" key={photo.id} onClick={() => setSelectedIndex(index)} aria-label={`View ${photo.title}`}>
            <div className="photo-image"><img src={photo.image_url} alt={photo.title} loading="lazy" /></div>
            <div className="photo-info"><h3>{photo.title}</h3>{photo.description && <p>{photo.description}</p>}</div>
          </button>)}
        </div>
      </section>}
    </main>
    <footer className="gallery-footer"><p>© 2026 TennisRus. All rights reserved.</p><p>Built for the love of tennis.</p></footer>

    {selectedIndex !== null && photos[selectedIndex] && <div className="lightbox-overlay" onClick={close} role="presentation">
      <button className="lightbox-close" aria-label="Close image" onClick={close}>×</button>
      <button className="lightbox-nav lightbox-prev" aria-label="Previous photo" onClick={(event) => { event.stopPropagation(); previous(); }}>❮</button>
      <div className="lightbox-content" onClick={(event) => event.stopPropagation()}>
        <img src={photos[selectedIndex].image_url} alt={photos[selectedIndex].title} />
        <div className="lightbox-caption"><h3>{photos[selectedIndex].title}</h3>{photos[selectedIndex].description && <p>{photos[selectedIndex].description}</p>}<span>{selectedIndex + 1} / {photos.length}</span></div>
      </div>
      <button className="lightbox-nav lightbox-next" aria-label="Next photo" onClick={(event) => { event.stopPropagation(); next(); }}>❯</button>
    </div>}
  </div>;
}
