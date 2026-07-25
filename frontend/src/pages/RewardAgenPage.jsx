import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import { Gift, Star, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient';
import DataTable from '@/components/DataTable.jsx';

const formatRp = (value) => new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(value || 0);

const RewardAgenPage = () => {
  const [points, setPoints] = useState({ totalPoin: 0, usedPoin: 0, sisaPoin: 0 });
  const [rewards, setRewards] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = pb.authStore.token;
      
      const [ptsRes, rewRes, histRes] = await Promise.all([
        fetch('/api/rewards/points', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/rewards', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/rewards/requests', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (ptsRes.ok) setPoints(await ptsRes.json());
      if (rewRes.ok) setRewards(await rewRes.json());
      if (histRes.ok) setHistory(await histRes.json());
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengambil data reward');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleClaim = async (rewardId) => {
    if (!window.confirm('Yakin ingin menukar poin dengan reward ini?')) return;
    try {
      const res = await fetch('/api/rewards/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pb.authStore.token}`
        },
        body: JSON.stringify({ reward_id: rewardId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Gagal klaim');
      
      toast.success(data.message);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const columns = [
    { header: 'Tanggal', render: (row) => new Date(row.tanggal_request).toLocaleDateString('id-ID') },
    { header: 'Reward', accessor: 'reward_nama' },
    { header: 'Poin Digunakan', accessor: 'poin_dibutuhkan' },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
          row.status === 'Disetujui' ? 'bg-green-100 text-green-700' :
          row.status === 'Ditolak' ? 'bg-red-100 text-red-700' :
          row.status === 'Selesai' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
        }`}>
          {row.status}
        </span>
      )
    },
    { header: 'Catatan', accessor: 'catatan', render: (row) => row.catatan || '-' }
  ];

  return (
    <Layout>
      <Helmet><title>Klaim Reward - NWH Portal</title></Helmet>
      
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Katalog & Klaim Reward</h1>
        <p className="text-gray-600">Tukarkan poin omzet Anda dengan berbagai hadiah menarik.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
          <Star className="absolute right-[-20px] bottom-[-20px] w-40 h-40 opacity-20" />
          <p className="text-blue-100 font-medium mb-1">Poin Tersedia</p>
          <h2 className="text-4xl font-bold">{formatRp(points.sisaPoin)} <span className="text-lg font-normal">Pts</span></h2>
          <p className="text-xs text-blue-100 mt-2">1 Poin = Rp 1.000.000 Omzet Penjualan</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col justify-center">
          <p className="text-gray-500 font-medium mb-1">Total Poin Terkumpul</p>
          <h2 className="text-2xl font-bold text-gray-900">{formatRp(points.totalPoin)} Pts</h2>
        </div>
        <div className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col justify-center">
          <p className="text-gray-500 font-medium mb-1">Poin Digunakan</p>
          <h2 className="text-2xl font-bold text-gray-900">{formatRp(points.usedPoin)} Pts</h2>
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><Gift className="w-5 h-5 text-blue-500" /> Katalog Reward</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {loading ? (
          <p className="text-gray-500">Memuat katalog...</p>
        ) : rewards.length === 0 ? (
          <p className="text-gray-500">Belum ada reward aktif.</p>
        ) : (
          rewards.map(r => (
            <div key={r.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow">
              <div className="h-40 bg-gray-100 flex items-center justify-center">
                {r.gambar ? <img src={`${import.meta.env.VITE_API_URL || ''}${r.gambar}`} alt={r.nama} className="w-full h-full object-cover" /> : <Gift className="w-12 h-12 text-gray-300" />}
              </div>
              <div className="p-5">
                <h4 className="font-bold text-gray-900 mb-1">{r.nama}</h4>
                <p className="text-xs text-gray-500 mb-4 h-8 overflow-hidden">{r.deskripsi || '-'}</p>
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-blue-600">{formatRp(r.poin_dibutuhkan)} Pts</span>
                  <span className="text-xs text-gray-500">Stok: {r.stok}</span>
                </div>
                <button 
                  onClick={() => handleClaim(r.id)}
                  disabled={points.sisaPoin < r.poin_dibutuhkan || r.stok <= 0}
                  className="w-full py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  {r.stok <= 0 ? 'Habis' : 'Klaim Reward'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-blue-500" /> Riwayat Klaim</h3>
      <DataTable 
        columns={columns}
        data={history}
        loading={loading}
        emptyMessage="Belum ada riwayat klaim"
      />
    </Layout>
  );
};

export default RewardAgenPage;
