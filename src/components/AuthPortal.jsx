import React, { useState } from 'react';
import { Activity, KeyRound, Lock, Mail, Phone, User, UserPlus } from 'lucide-react';

export default function AuthPortal({ onAuthenticated, subtitle = 'Sign in or register to access Mysuru Traffic Pulse' }) {
  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed.');
        return;
      }
      onAuthenticated(data.user, data.redirectTo);
    } catch {
      setError('Unable to reach authentication server.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: regName,
          phone: regPhone,
          email: regEmail,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        return;
      }
      onAuthenticated(data.user, data.redirectTo);
    } catch {
      setError('Unable to reach registration server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: '470px' }}>
        <div className="card-header" style={{ justifyContent: 'center', textAlign: 'center', padding: '22px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
            <div className="brand-mark">
              <Activity size={22} />
            </div>
            <div className="brand-title" style={{ justifyContent: 'center' }}>
              Traffic Pulse — Mysuru
            </div>
            <div className="brand-sub">{subtitle}</div>
          </div>
        </div>

        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px 24px 24px' }}>
          <div className="nav-tabs" style={{ width: '100%', justifyContent: 'center' }}>
            <button
              type="button"
              className={`nav-tab ${mode === 'login' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              <KeyRound size={14} /> Sign In (User / Admin)
            </button>
            <button
              type="button"
              className={`nav-tab ${mode === 'register' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              <UserPlus size={14} /> User Register
            </button>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                background: 'rgba(251, 113, 133, 0.14)',
                border: '1px solid rgba(251, 113, 133, 0.45)',
                color: '#fda4af',
                padding: '9px 12px',
                borderRadius: '9px',
                fontSize: '0.82rem',
              }}
            >
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-field">
                <label className="form-label" htmlFor="login-id">
                  Email, Phone Number, or Admin ID
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="login-id"
                    className="input"
                    type="text"
                    required
                    placeholder="Enter email, phone number, or ID"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  className="input"
                  type="password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '4px' }} disabled={loading}>
                <Lock size={14} />
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-name">
                  <User size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Full Name
                </label>
                <input
                  id="reg-name"
                  className="input"
                  type="text"
                  required
                  placeholder="e.g., Ananya Rao"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-phone">
                  <Phone size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Contact Phone Number
                </label>
                <input
                  id="reg-phone"
                  className="input"
                  type="tel"
                  required
                  placeholder="e.g., 9876543210"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-email">
                  <Mail size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Email Address
                </label>
                <input
                  id="reg-email"
                  className="input"
                  type="email"
                  required
                  placeholder="e.g., ananya@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-password">
                  <Lock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Password (min 6 characters)
                </label>
                <input
                  id="reg-password"
                  className="input"
                  type="password"
                  minLength={6}
                  required
                  placeholder="Create a password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '4px' }} disabled={loading}>
                <UserPlus size={14} />
                {loading ? 'Creating Account...' : 'Register & Enter User Portal'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
