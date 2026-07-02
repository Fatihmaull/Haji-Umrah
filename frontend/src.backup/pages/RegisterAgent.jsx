import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const RegisterAgent = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [identityNumber, setIdentityNumber] = useState('');
  const [localError, setLocalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { registerAgent } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const data = await registerAgent(email, password, fullName, identityNumber);
      setSuccessMsg(data.message || 'Pendaftaran berhasil! Mengalihkan ke login...');
      
      // Bersihkan input
      setFullName('');
      setEmail('');
      setPassword('');
      setIdentityNumber('');

      // Arahkan ke login setelah 3 detik
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setLocalError(err.message || 'Pendaftaran gagal. Periksa data Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <h2>Registrasi Mitra Agen</h2>
          <p>Bergabunglah bersama kami dan dapatkan komisi per-closing jamaah</p>
        </div>

        {localError && (
          <div className="toast-msg toast-error">
            {localError}
          </div>
        )}

        {successMsg && (
          <div className="toast-msg toast-success">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="fullName">Nama Lengkap (Sesuai KTP)</label>
            <input
              type="text"
              id="fullName"
              className="form-control"
              placeholder="Budi Santoso"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Alamat Email</label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="budi@email.com"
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

          <div className="form-group">
            <label htmlFor="identityNumber">Nomor KTP / Paspor (KYC Awal)</label>
            <input
              type="text"
              id="identityNumber"
              className="form-control"
              placeholder="3273xxxxxxxxxxxx"
              value={identityNumber}
              onChange={(e) => setIdentityNumber(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Mendaftarkan...' : 'Daftar Sebagai Agen'}
          </button>
        </form>

        <div className="auth-footer">
          Sudah terdaftar? <Link to="/login">Masuk ke Dashboard</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterAgent;
