import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="landing-page">
      {/* Hero Banner Section (Black Canvas) */}
      <header className="hero-section">
        <div className="hero-content">
          <span className="hero-eyebrow">Enterprise Portal</span>
          <h1 className="hero-title">
            Sistem Manajemen <span>Haji & Umrah</span>
          </h1>
          <p className="hero-desc">
            Portal terintegrasi untuk pengelolaan data jamaah secara real-time, 
            verifikasi dokumen KYC instan, serta kalkulasi dan rekonsiliasi komisi keagenan otomatis.
          </p>
          <div className="hero-actions">
            <Link to="/login" className="btn btn-primary">
              Masuk Portal
            </Link>
            <Link to="/register-agent" className="btn btn-secondary">
              Daftar Mitra Agen
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Section (White Canvas) */}
      <main className="landing-body">
        <div className="section-header">
          <span className="section-eyebrow">Akses Peran</span>
          <h2 className="section-title">Tata Kelola & Keagenan Terpadu</h2>
        </div>

        {/* Portal Grid */}
        <div className="portal-grid">
          {/* Card: Super Admin */}
          <div className="card portal-card">
            <div className="portal-card-header">
              <div className="portal-icon">
                {/* Shield SVG */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <h3>Super Admin</h3>
              <p>Akses tata kelola penuh, audit trail keamanan (GRC), manajemen pengguna, dan peninjauan seluruh operasional sistem.</p>
            </div>
            <Link to="/login" className="btn btn-secondary btn-small">
              Akses Admin
            </Link>
          </div>

          {/* Card: Operasional */}
          <div className="card portal-card">
            <div className="portal-card-header">
              <div className="portal-icon">
                {/* Users/Ops SVG */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <h3>Operasional</h3>
              <p>Mengelola pipeline CRM leads jamaah, verifikasi dokumen KYC agen mitra, dan memproses status kemajuan keberangkatan.</p>
            </div>
            <Link to="/login" className="btn btn-secondary btn-small">
              Akses Operasional
            </Link>
          </div>

          {/* Card: Finance */}
          <div className="card portal-card">
            <div className="portal-card-header">
              <div className="portal-icon">
                {/* Finance/Dollar SVG */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23"/>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                </svg>
              </div>
              <h3>Keuangan (Finance)</h3>
              <p>Melakukan pengawasan, rekonsiliasi data, dan otorisasi pembayaran komisi penjualan agen atas leads yang sukses (Closed).</p>
            </div>
            <Link to="/login" className="btn btn-secondary btn-small">
              Akses Keuangan
            </Link>
          </div>

          {/* Card: Agen Mitra */}
          <div className="card portal-card">
            <div className="portal-card-header">
              <div className="portal-icon">
                {/* Agent Handshake SVG */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <h3>Mitra Agen</h3>
              <p>Mendapatkan link referral personal, mendaftarkan leads jamaah secara mandiri, melengkapi KYC, dan memantau rincian payout komisi.</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-secondary btn-small" style={{ flex: 1 }}>
                Dashboard
              </Link>
              <Link to="/register-agent" className="btn btn-primary btn-small" style={{ flex: 1 }}>
                Daftar Agen
              </Link>
            </div>
          </div>
        </div>

        {/* Statistics Ribbon */}
        <div className="stats-ribbon">
          <div className="stat-item">
            <div className="stat-num">10k<span>+</span></div>
            <div className="stat-label">Jamaah Terdaftar</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">500<span>+</span></div>
            <div className="stat-label">Mitra Agen Aktif</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">100<span>%</span></div>
            <div className="stat-label">Data NIK Terenkripsi</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">Real-Time</div>
            <div className="stat-label">Rekonsiliasi Komisi</div>
          </div>
        </div>

        {/* Public Action Card */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', padding: '32px' }}>
          <div>
            <h3 style={{ marginBottom: '0.5rem' }}>Mendaftar Sebagai Jamaah Mandiri?</h3>
            <p>Jika Anda adalah calon jamaah dan ingin mendaftarkan data perjalanan Anda langsung ke sistem kami.</p>
          </div>
          <Link to="/register-jamaah" className="btn btn-primary">
            Daftar Jamaah Sekarang
          </Link>
        </div>
      </main>

      {/* Landing Footer (Black Canvas) */}
      <footer className="landing-footer">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="nav-logo" style={{ padding: 0, height: 'auto' }}>
              <div className="logo-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="4" y="4" width="16" height="16" fill="currentColor"/>
                  <path d="M4 8h16M4 12h16" stroke="#76b900" strokeWidth="2"/>
                </svg>
              </div>
              <div className="logo-text">HajiUmrah<span>Portal</span></div>
            </div>
            <p style={{ color: 'var(--text-on-dark-mute)', fontSize: '0.85rem' }}>
              Sistem manajemen haji & umrah terenkripsi tingkat tinggi dengan standarisasi tata kelola GRC terintegrasi.
            </p>
          </div>
          <div className="footer-col">
            <h4>Tautan Cepat</h4>
            <ul className="footer-links">
              <li><Link to="/login">Masuk Portal Keanggotaan</Link></li>
              <li><Link to="/register-agent">Pendaftaran Mitra Keagenan</Link></li>
              <li><Link to="/register-jamaah">Portal Pendaftaran Jamaah</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Kebijakan Privasi & Keamanan</h4>
            <ul className="footer-links">
              <li><a href="#security">Vault Enkripsi AES-256</a></li>
              <li><a href="#compliance">Audit Trail Kepatuhan GRC</a></li>
              <li><a href="#kyc">Pedoman Verifikasi KYC</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} HajiUmrah Portal. Seluruh Hak Cipta Dilindungi.</p>
          <div className="footer-bottom-links">
            <a href="#terms">Syarat & Ketentuan</a>
            <a href="#privacy">Kebijakan Privasi</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
