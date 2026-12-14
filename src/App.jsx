import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { isAdmin } from './services/authService';
import Gallery from './pages/Gallery.jsx';
import Contact from './pages/Contact.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function SiteLayout({ children }) {
  return <>
    <header className="site-header">
      <Link to="/" className="brand">TennisRus</Link>
      <nav className="main-nav">
        <NavLink to="/" end>Gallery</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>
    </header>
    <main className="site-content">{children}</main>
  </>;
}

function AdminRoute() {
  const location = useLocation();
  const [status, setStatus] = useState('checking');
  useEffect(() => {
    let active = true;
    isAdmin().then((allowed) => {
      if (active) setStatus(allowed ? 'allowed' : 'denied');
    }).catch(() => {
      if (active) setStatus('denied');
    });
    return () => { active = false; };
  }, []);
  if (status === 'checking') return <div className="center-state">Checking administrator access…</div>;
  if (status !== 'allowed') return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <AdminDashboard />;
}

export default function App() {
  useEffect(() => {
    if (!supabase) return undefined;
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      // AdminRoute performs a fresh role check when its route is entered.
    });
    return () => subscription.unsubscribe();
  }, []);

  return <Routes>
    <Route path="/" element={<SiteLayout><Gallery /></SiteLayout>} />
    <Route path="/contact" element={<SiteLayout><Contact /></SiteLayout>} />
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin/dashboard" element={<AdminRoute />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
