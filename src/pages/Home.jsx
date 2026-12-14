import { Link } from 'react-router-dom';

export default function Home() {
  return <div className="community-page">
    <section className="home-hero">
      <div className="home-hero-content">
        <span className="eyebrow">YOUR TENNIS COMMUNITY</span>
        <h1>Find your people.<br /><span>Enjoy the game.</span></h1>
        <p>Connect with local tennis players, discover upcoming events, and share your love of tennis with the TennisRus community.</p>
        <div className="hero-actions"><Link className="primary-link" to="/players">Find Tennis Players</Link><Link className="secondary-link" to="/events">Explore Events</Link></div>
      </div>
      <div className="home-hero-art">
        <img
          src="/images/tennis-court.jpg"
          alt="Tennis players on a tennis court"
          className="hero-image"
        />
      </div>
    </section>
    <section className="community-feature-grid">
      <Link to="/players" className="feature-card"><span className="feature-icon">♟</span><h2>Find Tennis Players</h2><p>Search the community by location, skill level, and playing style.</p><span className="feature-cta">Browse players →</span></Link>
      <Link to="/events" className="feature-card"><span className="feature-icon">📅</span><h2>Tennis Events</h2><p>Discover local matches, social play, clinics, and tournaments.</p><span className="feature-cta">View events →</span></Link>
      <Link to="/gallery" className="feature-card"><span className="feature-icon">📷</span><h2>Community Gallery</h2><p>Revisit moments and memories shared by TennisRus players.</p><span className="feature-cta">See the gallery →</span></Link>
    </section>
    <section className="home-callout"><div><span className="eyebrow">PLAY MORE TENNIS</span><h2>There's a place for you on the court.</h2><p>Whether you're looking for a hitting partner or your next tennis event, start here.</p></div><Link to="/contact" className="primary-link">Get in touch</Link></section>
  </div>;
}
