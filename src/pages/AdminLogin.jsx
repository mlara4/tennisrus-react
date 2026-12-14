import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginAdmin } from '../services/authService';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  async function onLogin(event) {
    event.preventDefault();
    setLoading(true);
    setErrorMessage('');
    try {
      await loginAdmin(email, password);
      navigate(location.state?.from || '/admin/dashboard', { replace: true });
    } catch (error) {
      setErrorMessage(error.message || 'Unable to log in.');
    } finally {
      setLoading(false);
    }
  }

  return <div className="login-container"><div className="login-card">
    <div className="logo"><Link to="/" className="login-brand">TennisRus</Link><p>Administrator Portal</p></div>
    <h2>Welcome Back</h2><p className="subtitle">Sign in to manage your tennis gallery.</p>
    <form onSubmit={onLogin}>
      <div className="form-group"><label htmlFor="email">Email Address</label><input id="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" required /></div>
      <div className="form-group"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required /></div>
      {errorMessage && <div className="error-message">{errorMessage}</div>}
      <button type="submit" disabled={loading || !email || !password}>{loading ? 'Signing in…' : 'Sign In'}</button>
    </form>
    <p className="footer-text">TennisRus © 2026</p>
  </div></div>;
}
