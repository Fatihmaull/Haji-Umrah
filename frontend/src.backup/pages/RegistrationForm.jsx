import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';

const RegistrationForm = () => {
  const [searchParams] = useSearchParams();
  const referralCode = searchParams.get('ref') || '';
  
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [identityNumber, setIdentityNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Cari tahu nama agen dari referral code (jika ada) untuk personalisasi kenyamanan pengguna
  useEffect(() => {
    if (referralCode) {
      // Kita bisa buat API endpoint kecil atau sekadar memverifikasi referral code.
      // Di sini kita langsung simpan kode referral ke form.
      console.log('Mendaftar menggunakan referral code:', referralCode);
    }
  }, [referralCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/jamaah/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          phone_number: phoneNumber,
          email: email || null,
          identity_number: identityNumber || null,
          referral_code: referralCode
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Pendaftaran gagal');
      }

      setSuccess(true);
      setFullName('');
      setPhoneNumber('');
      setEmail('');
      setIdentityNumber('');
    } catch (err) {
      setError(err.message || 'Koneksi ke server gagal. Harap coba beberapa saat lagi.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="public-reg-page">
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <div style={{ color: 'var(--primary-green)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5"/>
            </svg>
          </div>
          <h2 style={{ color: 'var(--color-success)', marginBottom: '1rem' }}>Pendaftaran Berhasil!</h2>
          <p style={{ marginBottom: '2rem', lineHeight: '1.6' }}>
            Data pendaftaran Anda telah aman tersimpan dalam sistem terenkripsi kami. 
            Konsultan haji/umrah kami akan segera menghubungi Anda melalui WhatsApp atau Telepon untuk verifikasi dokumen perjalanan dan pilihan paket keberangkatan.
          </p>
          <button onClick={() => setSuccess(false)} className="btn btn-primary">Daftar Jamaah Lain</button>
        </div>
      </div>
    );
  }

  return (
    <div className="public-reg-page">
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ color: 'var(--primary-green)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="4" y="4" width="16" height="16" fill="currentColor"/>
            <path d="M4 8h16M4 12h16" stroke="#76b900" strokeWidth="2"/>
          </svg>
        </div>
        <h2>Pendaftaran Jamaah Haji & Umrah</h2>
        <p>Lengkapi formulir di bawah ini untuk mengunci kuota keberangkatan Anda</p>
      </div>

      {referralCode && (
        <div className="referral-alert-gold">
          <span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle', marginRight: '6px' }}>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </span>
          <span>
            Anda mendaftar melalui referral agen <strong>{referralCode}</strong>.
            Pendaftaran Anda terkunci dengan aman di bawah mitra resmi kami.
          </span>
        </div>
      )}

      <div className="card">
        {error && (
          <div className="toast-msg toast-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="fullName">Nama Lengkap (Sesuai KTP/Paspor)</label>
            <input
              type="text"
              id="fullName"
              className="form-control"
              placeholder="Ahmad Fauzi"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phoneNumber">Nomor WhatsApp / Telepon Aktif</label>
            <input
              type="tel"
              id="phoneNumber"
              className="form-control"
              placeholder="0812xxxxxxxx"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Alamat Email (Opsional)</label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="ahmad.fauzi@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="identityNumber">Nomor KTP / NIK (Untuk Enkripsi Dokumen Vault)</label>
            <input
              type="text"
              id="identityNumber"
              className="form-control"
              placeholder="3273xxxxxxxxxxxx"
              value={identityNumber}
              onChange={(e) => setIdentityNumber(e.target.value)}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              *Data KTP dienkripsi menggunakan protokol militer AES-256 (at-rest) demi keamanan informasi pribadi Anda.
            </p>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Mengirim Data...' : 'Kirim Pendaftaran'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegistrationForm;
