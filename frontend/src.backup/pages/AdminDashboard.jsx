import React, { useState, useEffect, useCallback } from 'react';
import { useAuth, API_URL } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, logout, getAuthHeaders } = useAuth();
  const [activeTab, setActiveTab] = useState('crm');
  const [jamaahList, setJamaahList] = useState([]);
  const [agentsList, setAgentsList] = useState([]);
  const [commissionsList, setCommissionsList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const fetchCrmData = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/jamaah/list`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal mengambil data jamaah');
      setJamaahList(data);
    } catch (err) {
      setError(err.message);
    }
  }, [getAuthHeaders]);

  const fetchAgentsData = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/jamaah/agents/list`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal mengambil data agen');
      setAgentsList(data);
    } catch (err) {
      setError(err.message);
    }
  }, [getAuthHeaders]);

  const fetchCommissionsData = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/commissions`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal mengambil data komisi');
      setCommissionsList(data);
    } catch (err) {
      setError(err.message);
    }
  }, [getAuthHeaders]);

  const fetchAuditLogs = useCallback(async () => {
    if (user?.role !== 'super_admin') return;
    try {
      const response = await fetch(`${API_URL}/jamaah/audit-logs`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal mengambil log audit');
      setAuditLogs(data);
    } catch (err) {
      setError(err.message);
    }
  }, [user, getAuthHeaders]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await fetchCrmData();
      if (['super_admin', 'operasional'].includes(user.role)) {
        await fetchAgentsData();
      }
      if (['super_admin', 'finance'].includes(user.role)) {
        await fetchCommissionsData();
      }
      if (user.role === 'super_admin') {
        await fetchAuditLogs();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, navigate, fetchCrmData, fetchAgentsData, fetchCommissionsData, fetchAuditLogs]);

  useEffect(() => {
    loadData();
    // Default tab settings based on role permissions
    if (user?.role === 'finance') {
      setActiveTab('commissions');
    }
  }, [user, loadData]);

  const handleStatusChange = async (jamaahId, newStatus) => {
    setSuccessMsg('');
    try {
      const response = await fetch(`${API_URL}/jamaah/${jamaahId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal memperbarui status');
      
      setSuccessMsg(data.message);
      fetchCrmData(); // Refresh list jamaah
      
      // Jika statusnya closed, komisi otomatis terhitung, mari kita refresh list agent, commissions & log audit juga
      if (newStatus === 'closed') {
        fetchAgentsData();
        fetchCommissionsData();
        fetchAuditLogs();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleKycVerify = async (agentId, status) => {
    setSuccessMsg('');
    try {
      const response = await fetch(`${API_URL}/jamaah/agents/${agentId}/kyc-verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ kyc_status: status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal mengubah status KYC');

      setSuccessMsg(data.message);
      fetchAgentsData();
      fetchAuditLogs();
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePayCommission = async (commissionId) => {
    setSuccessMsg('');
    setError(null);
    try {
      const response = await fetch(`${API_URL}/commissions/${commissionId}/pay`, {
        method: 'PUT',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Gagal merekonsiliasi pembayaran');

      setSuccessMsg(data.message);
      fetchCommissionsData();
      fetchAgentsData();
      fetchAuditLogs();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Memuat Panel Admin...</div>;
  }

  const commissions = commissionsList;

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
          <div className="logo-text">HajiUmrah<span>Enterprise</span></div>
        </a>
        <div className="nav-links">
          <div className="nav-user-info">
            <span>Login: <strong>{user?.full_name}</strong></span>
            <span className="nav-role-badge">{user?.role.replace('_', ' ')}</span>
          </div>
          <button onClick={handleLogout} className="btn btn-outline-danger btn-small">Keluar</button>
        </div>
      </nav>

      <div className="dashboard-layout">
        <div className="dashboard-header">
          <div className="dashboard-title">
            <h2>Dashboard Manajemen Internal</h2>
            <p>Akses tata kelola operasional, keuangan, keagenan, dan compliance audit trail.</p>
          </div>
          <button onClick={loadData} className="btn btn-secondary btn-small">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
              <path d="M16 16h5v5"/>
            </svg>
            Refresh Data
          </button>
        </div>

        {/* Notifikasi Toast */}
        {successMsg && (
          <div className="toast-msg toast-success" style={{ marginBottom: '1rem' }}>
            {successMsg}
          </div>
        )}
        {error && (
          <div className="toast-msg toast-error" style={{ marginBottom: '1rem' }}>
            Error: {error}
          </div>
        )}

        {/* Tab Header berdasarkan RBAC */}
        <div className="tabs-header">
          {['super_admin', 'operasional', 'finance'].includes(user?.role) && (
            <button 
              className={`tab-btn ${activeTab === 'crm' ? 'active' : ''}`}
              onClick={() => setActiveTab('crm')}
            >
              CRM Pipeline Leads
            </button>
          )}

          {['super_admin', 'operasional'].includes(user?.role) && (
            <button 
              className={`tab-btn ${activeTab === 'kyc' ? 'active' : ''}`}
              onClick={() => setActiveTab('kyc')}
            >
              Verifikasi KYC Agen ({agentsList.filter(a => a.kyc_status === 'pending').length})
            </button>
          )}

          {['super_admin', 'finance'].includes(user?.role) && (
            <button 
              className={`tab-btn ${activeTab === 'commissions' ? 'active' : ''}`}
              onClick={() => setActiveTab('commissions')}
            >
              Rekonsiliasi Komisi ({commissions.filter(c => c.payout_status === 'unpaid').length})
            </button>
          )}

          {user?.role === 'super_admin' && (
            <button 
              className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
              onClick={() => setActiveTab('audit')}
            >
              GRC Audit Trail Logs
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          
          {/* TAB CRM PIPELINE LEADS */}
          {activeTab === 'crm' && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Pelacakan Pipeline Jamaah</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Berikut adalah daftar jamaah yang masuk ke sistem. Anda dapat memajukan status progress jamaah (Pipeline).
                *Perubahan ke status <strong>Closed</strong> akan secara otomatis menghasilkan komisi untuk Agen yang merujuk.
              </p>
              
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nama Jamaah</th>
                      <th>Kontak</th>
                      <th>Nomor NIK (PII)</th>
                      <th>Referral Agen</th>
                      <th>Status Saat Ini</th>
                      <th>Aksi Update Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jamaahList.map((jam) => (
                      <tr key={jam.id}>
                        <td>
                          <strong>{jam.full_name}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Daftar: {new Date(jam.created_at).toLocaleDateString('id-ID')}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                            </svg>
                            {jam.phone_number}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect width="20" height="16" x="2" y="4" rx="2"/>
                              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                            </svg>
                            {jam.email || '-'}
                          </div>
                        </td>
                        <td>
                          <span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                            {jam.identity_number || 'Tidak Ada'}
                          </span>
                          {jam.identity_number_masked && user?.role === 'finance' && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--color-warning)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                              </svg>
                              Terenkripsi (Masking Keuangan)
                            </div>
                          )}
                        </td>
                        <td>
                          {jam.referred_by_agent_id ? (
                            <div>
                              <div style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--primary-green)' }}>
                                {jam.agent_name}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                Code: {jam.referral_code}
                              </div>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Langsung (No Agent)</span>
                          )}
                        </td>
                        <td>
                          <span className={`badge badge-${jam.status}`}>
                            {jam.status === 'new' ? 'Baru' : 
                             jam.status === 'contacted' ? 'Dihubungi' : 
                             jam.status === 'doc_review' ? 'Review Dokumen' : 
                             jam.status === 'payment' ? 'Pembayaran' : 
                             jam.status === 'closed' ? 'Closed (Sukses)' : 'Batal'}
                          </span>
                        </td>
                        <td>
                          {['super_admin', 'operasional'].includes(user?.role) ? (
                            <select
                              className="form-control form-select btn-small"
                              style={{ width: '160px', padding: '0.25rem 0.5rem' }}
                              value={jam.status}
                              onChange={(e) => handleStatusChange(jam.id, e.target.value)}
                            >
                              <option value="new">Baru</option>
                              <option value="contacted">Dihubungi</option>
                              <option value="doc_review">Review Dokumen</option>
                              <option value="payment">Pembayaran</option>
                              <option value="closed">Closed (Closing)</option>
                              <option value="canceled">Batalkan</option>
                            </select>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Hanya Ops/Admin</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB VERIFIKASI KYC AGEN */}
          {activeTab === 'kyc' && (
            <div className="card">
              <h3 style={{ marginBottom: '1.5rem' }}>Persetujuan KYC Agen Mitra</h3>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nama Agen</th>
                      <th>Email</th>
                      <th>No KTP (KYC)</th>
                      <th>Referral Code</th>
                      <th>Status KYC</th>
                      <th>Persetujuan (GRC)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agentsList.map((agent) => (
                      <tr key={agent.id}>
                        <td><strong>{agent.full_name}</strong></td>
                        <td>{agent.email}</td>
                        <td><span style={{ fontFamily: 'monospace' }}>{agent.identity_number || 'Belum Diinput'}</span></td>
                        <td><code style={{ color: 'var(--primary-green)' }}>{agent.referral_code}</code></td>
                        <td>
                          <span className={`badge badge-${agent.kyc_status}`}>
                            {agent.kyc_status === 'verified' ? 'Terverifikasi' : agent.kyc_status === 'rejected' ? 'Ditolak' : 'Pending Review'}
                          </span>
                        </td>
                        <td>
                          {agent.kyc_status === 'pending' && agent.identity_number ? (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button 
                                onClick={() => handleKycVerify(agent.id, 'verified')} 
                                className="btn btn-primary btn-small"
                              >
                                Setujui
                              </button>
                              <button 
                                onClick={() => handleKycVerify(agent.id, 'rejected')} 
                                className="btn btn-outline-danger btn-small"
                              >
                                Tolak
                              </button>
                            </div>
                          ) : agent.kyc_status === 'verified' ? (
                            <span style={{ color: 'var(--color-success)', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 6 9 17l-5-5"/>
                              </svg>
                              KYC Clear
                            </span>
                          ) : !agent.identity_number ? (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Menunggu Input Agen</span>
                          ) : (
                            <button 
                              onClick={() => handleKycVerify(agent.id, 'verified')} 
                              className="btn btn-secondary btn-small"
                            >
                              Aktifkan Kembali
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB REKONSILIASI KOMISI */}
          {activeTab === 'commissions' && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Laporan Komisi Penjualan Agen</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Komisi di bawah ini dihitung secara real-time berdasarkan keberhasilan closing jamaah yang direferensikan oleh masing-masing agen.
              </p>
              
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nama Agen</th>
                      <th>Kode Ref</th>
                      <th>Nama Jamaah (Closing)</th>
                      <th>Nominal Komisi</th>
                      <th>Status Payout</th>
                      <th>Aksi Keuangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commissions.map((comm) => (
                      <tr key={comm.id}>
                        <td><strong>{comm.agent_name}</strong></td>
                        <td><code>{comm.referral_code}</code></td>
                        <td>{comm.jamaah_name}</td>
                        <td style={{ fontWeight: '700', color: 'var(--primary-green)' }}>
                          Rp {comm.amount.toLocaleString('id-ID')}
                        </td>
                        <td>
                          <span className={`badge badge-${comm.payout_status === 'paid' ? 'verified' : 'pending'}`}>
                            {comm.payout_status === 'paid' ? 'Sudah Dibayar' : 'Belum Dibayar'}
                          </span>
                        </td>
                        <td>
                          {comm.payout_status === 'paid' ? (
                            <span style={{ color: 'var(--color-success)', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 6 9 17l-5-5"/>
                              </svg>
                              Payout Sukses
                            </span>
                          ) : (user?.role === 'finance' || user?.role === 'super_admin') ? (
                            <button 
                              onClick={() => handlePayCommission(comm.id)} 
                              className="btn btn-gold btn-small"
                            >
                              Bayar Komisi
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Hanya Finance/Admin</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {commissions.length === 0 && (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                          Belum ada data closing ber-referral agen untuk dihitung komisinya.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB GRC AUDIT TRAIL LOGS */}
          {activeTab === 'audit' && user?.role === 'super_admin' && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Immutable Audit Trail (Log Keamanan & GRC)</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-success)', background: 'rgba(16, 185, 129, 0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                  Anti-Manipulasi
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Log audit mencatat seluruh tindakan administratif, perubahan status leads, penyerahan identitas KYC, login pengguna, dan kalkulasi finansial. Log ini bersifat permanen untuk transparansi audit.
              </p>
              
              <div className="table-container">
                <table className="data-table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th>Waktu Kejadian</th>
                      <th>Pelaku Aksi (User)</th>
                      <th>Role</th>
                      <th>Kategori Tindakan</th>
                      <th>Detail Log Aksi</th>
                      <th>IP Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td style={{ color: 'var(--text-muted)' }}>
                          {new Date(log.created_at).toLocaleString('id-ID')}
                        </td>
                        <td>
                          <strong>{log.full_name || 'Guest/Sistem'}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.email || '-'}</div>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--primary-green)' }}>
                            {log.role || 'system'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{log.action}</span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{log.details}</td>
                        <td><code>{log.ip_address}</code></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
