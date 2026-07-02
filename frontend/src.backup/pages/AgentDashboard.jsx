import React, { useState, useEffect, useCallback } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AgentDashboard = () => {
  const { user, logout, getAuthHeaders } = useAuth();
  const [data, setData] = useState(null);
  const [commissions, setCommissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newKycId, setNewKycId] = useState('');
  const [kycSuccess, setKycSuccess] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  const navigate = useNavigate();

  const fetchCommissions = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/commissions/my`, {
        headers: getAuthHeaders()
      });
      const commData = await response.json();
      if (response.ok) {
        setCommissions(commData);
      }
    } catch (err) {
      console.error('Gagal mengambil data komisi agen:', err);
    }
  }, [getAuthHeaders]);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const headers = getAuthHeaders();
      const response = await fetch(`${API_URL}/agents/dashboard`, {
        headers
      });
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || 'Gagal memuat dashboard');
      }

      setData(resData);
      await fetchCommissions();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders, fetchCommissions]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (user.role !== 'agent') {
      navigate('/admin-dashboard');
    } else {
      fetchDashboardData();
    }
  }, [user, navigate, fetchDashboardData]);

  const handleKycSubmit = async (e) => {
    e.preventDefault();
    setKycSuccess('');
    if (!newKycId) return;

    try {
      const headers = {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      };
      const response = await fetch(`${API_URL}/agents/kyc`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ identity_number: newKycId })
      });
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || 'Gagal mengirim KYC');
      }

      setKycSuccess(resData.message);
      setNewKycId('');
      fetchDashboardData(); // Refresh data dashboard
    } catch (err) {
      setError(err.message);
    }
  };

  const copyReferralLink = () => {
    if (!data?.agent_info?.referral_code) return;
    const refLink = `${window.location.origin}/register-jamaah?ref=${data.agent_info.referral_code}`;
    navigator.clipboard.writeText(refLink);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Memuat Dashboard Agen...</div>;
  }

  if (error && !data) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <p className="toast-msg toast-error">Terjadi Kesalahan: {error}</p>
        <button onClick={fetchDashboardData} className="btn btn-primary" style={{ marginTop: '1rem' }}>Coba Lagi</button>
      </div>
    );
  }

  const { agent_info, metrics, recent_leads } = data || {};
  const refUrl = agent_info ? `${window.location.origin}/register-jamaah?ref=${agent_info.referral_code}` : '';

  return (
    <div className="app-container">
      <nav className="navbar">
        <a className="nav-logo" href="#">
          <div className="logo-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="4" width="16" height="16" fill="currentColor"/>
              <path d="M4 8h16M4 12h16" stroke="#76b900" strokeWidth="2"/>
            </svg>
          </div>
          <div className="logo-text">HajiUmrah<span>Agent</span></div>
        </a>
        <div className="nav-links">
          <div className="nav-user-info">
            <span>Salam, <strong>{user?.full_name}</strong></span>
            <span className="nav-role-badge">Agent Panel</span>
          </div>
          <button onClick={handleLogout} className="btn btn-outline-danger btn-small">Keluar</button>
        </div>
      </nav>

      <div className="dashboard-layout">
        {/* Info & Referral Header Card */}
        <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', alignItems: 'center' }}>
          <div>
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--primary-green)' }}>Link Referral Anda</h3>
            <p style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>Sebarkan link ini ke calon jamaah. Jamaah yang mendaftar via link akan otomatis terkunci ke komisi Anda.</p>
            <div className="ref-link-box">
              <input type="text" className="form-control ref-link-input" readOnly value={refUrl} />
              <button onClick={copyReferralLink} className="btn btn-gold btn-small">
                {copySuccess ? 'Copied!' : 'Salin'}
              </button>
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '1.5rem' }}>
            <div>
              <span className="text-muted" style={{ fontSize: '0.8rem' }}>KODE REFERRAL:</span>
              <h4 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', fontFamily: 'monospace' }}>{agent_info?.referral_code}</h4>
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.8rem' }}>STATUS KYC VERIFIKASI:</span>
              <div>
                <span className={`badge badge-${agent_info?.kyc_status}`}>
                  {agent_info?.kyc_status === 'verified' ? 'Terverifikasi (Aktif)' : agent_info?.kyc_status === 'rejected' ? 'Ditolak' : 'Menunggu Peninjauan'}
                </span>
              </div>
            </div>
            {agent_info?.identity_number && (
              <div>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>NO IDENTITAS:</span>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{agent_info?.identity_number}</p>
              </div>
            )}
          </div>
        </div>

        {/* KYC Verification Form if Agent KYC is pending/rejected or has no Identity Number */}
        {(agent_info?.kyc_status === 'rejected' || !agent_info?.identity_number) && (
          <div className="card alert-warning">
            <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-warning)' }}>
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              Lengkapi Verifikasi Identitas (KYC) Anda
            </h4>
            <p style={{ marginBottom: '1rem', fontSize: '0.85rem' }}>Untuk dapat melakukan pencairan dana komisi, Anda wajib mengunggah/menginput NIK KTP atau Paspor yang valid.</p>
            {kycSuccess && <p className="toast-msg toast-success">{kycSuccess}</p>}
            <form onSubmit={handleKycSubmit} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Masukkan 16 Digit NIK KTP Anda" 
                style={{ flex: '1', minWidth: '200px' }}
                value={newKycId}
                onChange={(e) => setNewKycId(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary">Submit KYC</button>
            </form>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="metrics-grid">
          <div className="card metric-card">
            <span className="metric-label">Total Leads Jamaah</span>
            <span className="metric-value">{metrics?.total_leads} Orang</span>
          </div>
          <div className="card metric-card info">
            <span className="metric-label">Closed / Closing</span>
            <span className="metric-value">{metrics?.closing_leads} Orang</span>
          </div>
          <div className="card metric-card gold">
            <span className="metric-label">Estimasi Komisi Pending</span>
            <span className="metric-value">Rp {metrics?.pending_commission?.toLocaleString('id-ID')}</span>
          </div>
          <div className="card metric-card gold" style={{ borderLeftColor: 'var(--primary-green)' }}>
            <span className="metric-label">Komisi Telah Dibayar</span>
            <span className="metric-value">Rp {metrics?.paid_commission?.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Leads Table */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Daftar Calon Jamaah (Leads) Anda</h3>
            <button onClick={fetchDashboardData} className="btn btn-secondary btn-small">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                <path d="M3 3v5h5"/>
                <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
                <path d="M16 16h5v5"/>
              </svg>
              Refresh
            </button>
          </div>
          
          {recent_leads?.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Belum ada jamaah yang terdaftar menggunakan link referral Anda.</p>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Jamaah</th>
                    <th>Nomor Telepon</th>
                    <th>Email</th>
                    <th>Status Progress</th>
                    <th>Tanggal Daftar</th>
                  </tr>
                </thead>
                <tbody>
                  {recent_leads?.map((jamaah) => (
                    <tr key={jamaah.id}>
                      <td><strong>{jamaah.full_name}</strong></td>
                      <td>{jamaah.phone_number}</td>
                      <td>{jamaah.email || '-'}</td>
                      <td>
                        <span className={`badge badge-${jamaah.status}`}>
                          {jamaah.status === 'new' ? 'Baru' : 
                           jamaah.status === 'contacted' ? 'Dihubungi' : 
                           jamaah.status === 'doc_review' ? 'Review Dokumen' : 
                           jamaah.status === 'payment' ? 'Pembayaran' : 
                           jamaah.status === 'closed' ? 'Closed (Sukses)' : 'Dibatalkan'}
                        </span>
                      </td>
                      <td>{new Date(jamaah.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Laporan Rincian Komisi */}
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Riwayat Pembayaran Komisi Anda</h3>
          </div>
          {commissions.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Belum ada data riwayat komisi.</p>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Jamaah</th>
                    <th>Nominal Komisi</th>
                    <th>Status Payout</th>
                    <th>Tanggal Transaksi</th>
                  </tr>
                </thead>
                <tbody>
                  {commissions.map((comm) => (
                    <tr key={comm.id}>
                      <td><strong>{comm.jamaah_name}</strong></td>
                      <td style={{ fontWeight: '600', color: 'var(--primary-green)' }}>
                        Rp {comm.amount.toLocaleString('id-ID')}
                      </td>
                      <td>
                        <span className={`badge badge-${comm.payout_status === 'paid' ? 'verified' : 'pending'}`}>
                          {comm.payout_status === 'paid' ? 'Sudah Dibayar' : 'Menunggu Transfer'}
                        </span>
                      </td>
                      <td>{new Date(comm.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
