import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setLoading(true);

    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === 'agent') {
        navigate('/agent-dashboard');
      } else {
        navigate('/admin-dashboard');
      }
    } catch (err) {
      setLocalError(err.message || 'Login gagal, periksa email & password Anda.');
    } finally {
      setLoading(false);
    }
  };

  // Helper untuk testing memudahkan user
  const handleQuickLogin = (roleEmail, rolePass) => {
    setEmail(roleEmail);
    setPassword(rolePass);
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="4" width="16" height="16" fill="currentColor"/>
              <path d="M4 8h16M4 12h16" stroke="#76b900" strokeWidth="2"/>
            </svg>
          </div>
          <h2>Haji & Umrah Portal</h2>
          <p>Silakan masuk ke akun Anda</p>
        </div>

        {localError && (
          <div className="toast-msg toast-error">
            {localError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Alamat Email</label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Kata Sandi</label>
            <input
              type="password"
              id="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Menghubungkan...' : 'Masuk Sistem'}
          </button>
        </form>

        <div style={{ margin: '1rem 0 0.5rem 0', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textAlign: 'center' }}>
            Akses Cepat Penguji (Demo Account):
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button 
              className="btn btn-secondary btn-small"
              onClick={() => handleQuickLogin('admin@haji-umrah.com', 'admin123')}
            >
              Super Admin
            </button>
            <button 
              className="btn btn-secondary btn-small"
              onClick={() => handleQuickLogin('finance@haji-umrah.com', 'finance123')}
            >
              Finance (Demo)
            </button>
            <button 
              className="btn btn-secondary btn-small"
              onClick={() => handleQuickLogin('ops@haji-umrah.com', 'ops123')}
            >
              Ops (Demo)
            </button>
            <button 
              className="btn btn-secondary btn-small"
              onClick={() => handleQuickLogin('agen_budi@email.com', 'budi123')}
            >
              Agen (Demo)
            </button>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'center' }}>
            *Catatan: Akun selain Super Admin di atas akan aktif secara otomatis saat Anda mendaftar atau melakukan simulasi.
          </p>
        </div>

        <div className="auth-footer">
          Belum punya akun agen? <Link to="/register-agent">Daftar Agen Baru</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
