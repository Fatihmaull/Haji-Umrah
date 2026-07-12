import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Search, Download, Banknote, Wallet, ArrowUpCircle, History } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import WithdrawalProspekModal from '@/components/WithdrawalProspekModal.jsx';

const AdminKomisiLaporanPage = () => {
  const [komisis, setKomisis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ month: 0, year: 0, dicairkan: 0, pending: 0 });

  const [selectedKomisi, setSelectedKomisi] = useState(null);
  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [viewMode, setViewMode] = useState('request'); // 'request', 'transaksi', 'omzet'
  const [agentsOmzet, setAgentsOmzet] = useState([]);
  const [loadingOmzet, setLoadingOmzet] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const fetchRequests = async () => {
    setLoadingRequests(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/pencairan/all`, {
        headers: { 'Authorization': `Bearer ${pb.authStore.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (e) {
      toast.error('Gagal memuat pengajuan pencairan');
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleApproveRequest = async (id, action) => {
    if (!window.confirm(`Yakin ingin ${action === 'approve' ? 'menyetujui' : 'menolak'} pengajuan ini?`)) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/pencairan/${id}/approve`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pb.authStore.token}`
        },
        body: JSON.stringify({ action, catatan: `Admin ${action} via dashboard` })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message);
        fetchRequests();
        fetchKomisi();
      } else {
        toast.error(data.message || 'Gagal memproses pengajuan');
      }
    } catch (e) {
      toast.error('Terjadi kesalahan jaringan');
    }
  };

  const fetchAgentsOmzet = async () => {
    setLoadingOmzet(true);
    try {
      const [agents, omzets] = await Promise.all([
        pb.collection('nwh_agents').getFullList({ sort: '-created', $autoCancel: false }),
        pb.collection('nwh_agen_omzet').getFullList({ $autoCancel: false })
      ]);

      const omzetMap = {};
      omzets.forEach(o => {
        omzetMap[o.agen_id] = o;
      });

      const merged = agents.map(a => ({
        ...a,
        omzet: omzetMap[a.id] || { total_omzet: 0, current_tier: 'Tier 1', current_rate: 0.02 }
      }));

      setAgentsOmzet(merged);
    } catch (e) {
      console.error(e);
      toast.error('Gagal memuat data omzet agen');
    } finally {
      setLoadingOmzet(false);
    }
  };

  const handleResetOmzet = async (agenId) => {
    if (!window.confirm('Apakah Anda yakin ingin mereset omzet agen ini ke Rp 0?')) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/commissions/reset-omzet/${agenId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pb.authStore.token}`
        }
      });
      const result = await res.json();
      if (res.ok) {
        toast.success(result.message || 'Omzet berhasil direset');
        fetchAgentsOmzet();
      } else {
        toast.error(result.message || 'Gagal mereset omzet');
      }
    } catch (err) {
      toast.error('Gagal mereset omzet');
    }
  };



  const fetchKomisi = async () => {
    setLoading(true);
    try {
      const records = await pb.collection('nwh_komisi').getFullList({ 
        sort: '-created', 
        expand: 'jamaah_id,agen_id',
        $autoCancel: false 
      });
      setKomisis(records);

      const currMonth = new Date().getMonth();
      const currYear = new Date().getFullYear();

      let m = 0, y = 0, dic = 0, pen = 0;
      records.forEach(r => {
        const val = r.nominal_komisi || 0;
        const d = new Date(r.created);
        if (d.getFullYear() === currYear) {
          y += val;
          if (d.getMonth() === currMonth) m += val;
        }
        if (r.status_pencairan === 'Dicairkan') dic += val;
        else pen += val;
      });
      setStats({ month: m, year: y, dicairkan: dic, pending: pen });
    } catch (error) {
      toast.error('Gagal mengambil data laporan komisi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchKomisi(); fetchRequests(); }, []);

  const formatRp = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val).replace('Rp', 'Rp ');

  const exportCSV = () => {
    const headers = ['Nama Agent', 'Nominal', 'Status', 'Tanggal Komisi'];
    const csvRows = komisis.map(k => `${k.nama_agent || 'Unknown'},${k.nominal_komisi},${k.status_pencairan || 'Pending'},${k.tanggal_komisi ? k.tanggal_komisi.split(' ')[0] : ''}`);
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Komisi_${new Date().getTime()}.csv`;
    a.click();
  };

  const handleCairkanClick = (komisi) => {
    setSelectedKomisi({
      ...komisi,
      // Auto-fill from agent profile
      nama_agent: komisi.nama_agent || komisi.expand?.agen_id?.nama || '',
      nama_bank: komisi.nama_bank || komisi.expand?.agen_id?.nama_bank || '',
      no_rekening: komisi.no_rekening || komisi.expand?.agen_id?.rekening || '',
      atas_nama: komisi.atas_nama || komisi.expand?.agen_id?.atas_nama || komisi.expand?.agen_id?.nama || ''
    });
    setIsWithdrawalModalOpen(true);
  };

  const handleWithdrawalSubmit = async (formData) => {
    setIsProcessing(true);
    try {
      // 1. Update komisi status
      await pb.collection('nwh_komisi').update(selectedKomisi.id, {
        nama_agent: formData.nama_agent, 
        no_rekening: formData.no_rekening,
        nama_bank: formData.nama_bank, 
        atas_nama: formData.atas_nama,
        status_pencairan: 'Dicairkan', 
        tanggal_pencairan: formData.tanggal_pencairan,
        catatan: formData.catatan, 
        updated: new Date().toISOString()
      }, { $autoCancel: false });

      // 2. Create payout history log
      await pb.collection('nwh_komisi_pencairan_history').create({
        agen_id: selectedKomisi.agen_id,
        tanggal_pencairan: formData.tanggal_pencairan,
        jumlah: selectedKomisi.nominal_komisi,
        status: 'Berhasil',
        metode: formData.nama_bank,
        no_rekening: formData.no_rekening,
        catatan: formData.catatan
      }, { $autoCancel: false });

      toast.success('Komisi berhasil dicairkan');
      setIsWithdrawalModalOpen(false);
      setSelectedKomisi(null);
      fetchKomisi();
    } catch (error) {
      toast.error('Gagal mencairkan komisi. Silakan coba lagi.');
    } finally {
      setIsProcessing(false);
    }
  };



  const filtered = komisis.filter(k => {
    const st = k.status_pencairan || 'Pending';
    const matchFilter = filter ? st === filter : true;
    const matchSearch = (k.nama_agent||'').toLowerCase().includes(search.toLowerCase()) || 
                        (k.expand?.jamaah_id?.nama||'').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <AdminLayout>
      <Helmet><title>Manajemen & Laporan Komisi - NWH Admin</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen & Laporan Komisi</h1>
          <p className="text-gray-500 text-sm mt-1">Kelola pencairan komisi penjualan agen dan lihat laporan rekapitulasi.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors bg-white">
            <Download className="w-4 h-4" /> CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-xl"><Banknote className="w-6 h-6 text-blue-600" /></div>
          <div>
            <p className="text-sm font-medium text-gray-500">Komisi Bulan Ini</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">{formatRp(stats.month)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 rounded-xl"><Banknote className="w-6 h-6 text-purple-600" /></div>
          <div>
            <p className="text-sm font-medium text-gray-500">Komisi Tahun Ini</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">{formatRp(stats.year)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 rounded-xl"><Wallet className="w-6 h-6 text-green-600" /></div>
          <div>
            <p className="text-sm font-medium text-gray-500">Sudah Dicairkan</p>
            <p className="text-xl font-bold text-green-600 mt-0.5">{formatRp(stats.dicairkan)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-orange-50 rounded-xl"><ArrowUpCircle className="w-6 h-6 text-orange-600" /></div>
          <div>
            <p className="text-sm font-medium text-gray-500">Pending Pencairan</p>
            <p className="text-xl font-bold text-orange-600 mt-0.5">{formatRp(stats.pending)}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <Button 
          variant={viewMode === 'request' ? 'default' : 'outline'} 
          onClick={() => { setViewMode('request'); fetchRequests(); }}
        >
          Pengajuan Pencairan Agen
        </Button>
        <Button 
          variant={viewMode === 'transaksi' ? 'default' : 'outline'} 
          onClick={() => setViewMode('transaksi')}
        >
          Daftar Transaksi Komisi
        </Button>
        <Button 
          variant={viewMode === 'omzet' ? 'default' : 'outline'} 
          onClick={() => { setViewMode('omzet'); fetchAgentsOmzet(); }}
        >
          Tier & Omzet Agen
        </Button>
      </div>

      {viewMode === 'request' ? (
        <div className="admin-table-container">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Tgl Pengajuan</th>
                  <th>Nama Agen</th>
                  <th>Nominal</th>
                  <th>Info Rekening</th>
                  <th className="text-center">Status</th>
                  <th className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loadingRequests ? (
                  <tr><td colSpan={6} className="text-center py-8">Memuat data...</td></tr>
                ) : requests.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8">Tidak ada pengajuan pencairan</td></tr>
                ) : (
                  requests.map(req => (
                    <tr key={req.id}>
                      <td>{new Date(req.created_at).toLocaleDateString('id-ID')}</td>
                      <td className="font-medium">{req.nama_agent}</td>
                      <td className="font-bold text-gray-900">{formatRp(req.nominal_komisi)}</td>
                      <td>
                        <div className="flex flex-col text-xs">
                          <span className="font-mono">{req.no_rekening || '-'}</span>
                          <span className="text-gray-500">{req.nama_bank} (a.n. {req.atas_nama})</span>
                        </div>
                      </td>
                      <td className="text-center">
                         {req.status === 'Menunggu' ? <span className="admin-badge-orange">Menunggu</span> : 
                          req.status === 'Dicairkan' ? <span className="admin-badge-green">Dicairkan</span> : 
                          <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">Ditolak</span>}
                      </td>
                      <td className="text-center space-x-2">
                        {req.status === 'Menunggu' ? (
                          <div className="flex justify-center gap-2">
                            <Button onClick={() => handleApproveRequest(req.id, 'approve')} size="sm" className="bg-green-600 hover:bg-green-700 text-white h-8">Approve</Button>
                            <Button onClick={() => handleApproveRequest(req.id, 'reject')} size="sm" variant="destructive" className="h-8">Tolak</Button>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs italic">Selesai</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : viewMode === 'transaksi' ? (
        <>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Cari nama agen atau prospek..." value={search} onChange={e => setSearch(e.target.value)} className="admin-input pl-9" />
            </div>
            <select value={filter} onChange={e => setFilter(e.target.value)} className="admin-input md:w-[200px]">
              <option value="">Semua Status</option>
              <option value="Belum Dicairkan">Belum Dicairkan</option>
              <option value="Dicairkan">Dicairkan</option>
            </select>
          </div>

          <div className="admin-table-container">
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nama Agen</th>
                    <th>Nama Prospek</th>
                    <th>Info Rekening</th>
                    <th className="text-right">Nominal</th>
                    <th className="text-center">Status</th>
                    <th className="text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="text-center py-8">Memuat data...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-8">Tidak ada data komisi</td></tr>
                  ) : (
                    filtered.map(k => {
                      const rekBank = k.nama_bank || k.expand?.agen_id?.nama_bank || '-';
                      const rekNo = k.no_rekening || k.expand?.agen_id?.rekening || '-';
                      const rekNama = k.atas_nama || k.expand?.agen_id?.atas_nama || k.expand?.agen_id?.nama || '-';

                      return (
                        <tr key={k.id}>
                          <td className="font-medium">{k.nama_agent || k.expand?.agen_id?.nama || 'Unknown'}</td>
                          <td>{k.expand?.jamaah_id?.nama || '-'}</td>
                          <td>
                            <div className="flex flex-col text-xs">
                              <span className="font-mono">{rekNo}</span>
                              <span className="text-gray-500">{rekBank} (a.n. {rekNama})</span>
                            </div>
                          </td>
                          <td className="text-right font-bold text-gray-700">{formatRp(k.nominal_komisi)}</td>
                          <td className="text-center">
                            {k.status_pencairan === 'Dicairkan' ? (
                              <span className="admin-badge-green">Dicairkan</span>
                            ) : (
                              <span className="admin-badge-orange">Pending</span>
                            )}
                          </td>
                          <td className="text-center">
                            {k.status_pencairan === 'Dicairkan' ? (
                              <Button disabled className="bg-gray-100 text-gray-400 h-8 text-xs cursor-not-allowed">
                                Selesai
                              </Button>
                            ) : (
                              <Button 
                                onClick={() => handleCairkanClick(k)}
                                className="bg-green-600 hover:bg-green-700 text-white h-8 text-xs font-bold"
                              >
                                💰 Cairkan
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="admin-table-container">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nama Agen</th>
                  <th>Kode Referral</th>
                  <th>Total Omzet</th>
                  <th>Tier Saat Ini</th>
                  <th>Rate Komisi</th>
                  <th className="text-center">Reset Omzet</th>
                </tr>
              </thead>
              <tbody>
                {loadingOmzet ? (
                  <tr><td colSpan={6} className="text-center py-8">Memuat data omzet...</td></tr>
                ) : agentsOmzet.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8">Tidak ada data agen</td></tr>
                ) : (
                  agentsOmzet.map(agent => (
                    <tr key={agent.id}>
                      <td className="font-medium">{agent.nama}</td>
                      <td><code className="bg-slate-100 px-2 py-0.5 rounded font-mono font-bold text-blue-600 text-xs">{agent.referral_code}</code></td>
                      <td className="font-bold text-gray-900">{formatRp(agent.omzet.total_omzet)}</td>
                      <td>
                        <span className="bg-blue-50 border border-blue-200 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                          {agent.omzet.current_tier}
                        </span>
                      </td>
                      <td className="font-semibold text-gray-600">{(agent.omzet.current_rate * 100).toFixed(1)}%</td>
                      <td className="text-center">
                        <Button 
                          onClick={() => handleResetOmzet(agent.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 h-8 text-xs font-bold"
                        >
                          Reset Ke Rp 0
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Individual Payout Modal */}
      <WithdrawalProspekModal 
        isOpen={isWithdrawalModalOpen} 
        onClose={() => { setIsWithdrawalModalOpen(false); setSelectedKomisi(null); }} 
        prospek={selectedKomisi} 
        onSubmit={handleWithdrawalSubmit} 
        isProcessing={isProcessing} 
      />


    </AdminLayout>
  );
};

export default AdminKomisiLaporanPage;