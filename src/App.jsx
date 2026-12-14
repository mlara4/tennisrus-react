import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { isAdmin } from './services/authService';
import Home from './pages/Home.jsx';
import Players from './pages/Players.jsx';
import PlayerProfile from './pages/PlayerProfile.jsx';
import Events from './pages/Events.jsx';
import Gallery from './pages/Gallery.jsx';
import Contact from './pages/Contact.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function SiteLayout({ children }) {
  return <>
    <header className="site-header">
      <Link to="/" className="brand">TennisRus</Link>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/players">Find Players</NavLink>
        <NavLink to="/events">Events</NavLink>
        <NavLink to="/gallery">Gallery</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>
    </header>
    <main className="site-content">{children}</main>
    <footer className="site-footer"><span>© {new Date().getFullYear()} TennisRus</span><span>Built for the love of tennis.</span><Link to="/admin/login">Administrator</Link></footer>
  </>;
}

function AdminRoute() {
  const location = useLocation();
  const [status, setStatus] = useState('checking');
  useEffect(() => {
    let active = true;
    isAdmin().then((allowed) => { if (active) setStatus(allowed ? 'allowed' : 'denied'); })
      .catch(() => { if (active) setStatus('denied'); });
    return () => { active = false; };
  }, []);
  if (status === 'checking') return <div className="center-state">Checking administrator access…</div>;
  if (status !== 'allowed') return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <AdminDashboard />;
}

export default function App() {
  useEffect(() => {
    if (!supabase) return undefined;
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {});
    return () => subscription.unsubscribe();
  }, []);

  return <Routes>
    <Route path="/" element={<SiteLayout><Home /></SiteLayout>} />
    <Route path="/players" element={<SiteLayout><Players /></SiteLayout>} />
    <Route path="/players/:id" element={<SiteLayout><PlayerProfile /></SiteLayout>} />
    <Route path="/events" element={<SiteLayout><Events /></SiteLayout>} />
    <Route path="/gallery" element={<SiteLayout><Gallery /></SiteLayout>} />
    <Route path="/contact" element={<SiteLayout><Contact /></SiteLayout>} />
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin/dashboard" element={<AdminRoute />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
