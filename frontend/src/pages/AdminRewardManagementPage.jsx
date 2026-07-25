import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Gift, CheckCircle2, XCircle, Clock, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient';
import DataTable from '@/components/DataTable.jsx';
import DashboardCardComponent from '@/components/DashboardCardComponent.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const AdminRewardManagementPage = () => {
  const [rewards, setRewards] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ nama: '', deskripsi: '', poin_dibutuhkan: '', stok: '', gambar: null });

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = pb.authStore.token;
      
      const [rewRes, reqRes] = await Promise.all([
        fetch('/api/rewards', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/rewards/requests', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (rewRes.ok) setRewards(await rewRes.json());
      if (reqRes.ok) setRequests(await reqRes.json());
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddReward = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('nama', formData.nama);
      data.append('deskripsi', formData.deskripsi);
      data.append('poin_dibutuhkan', formData.poin_dibutuhkan);
      data.append('stok', formData.stok);
      if (formData.gambar) {
        data.append('gambar', formData.gambar);
      }

      const res = await fetch('/api/rewards', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${pb.authStore.token}`
        },
        body: data
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.message || 'Gagal');
      
      toast.success('Reward berhasil ditambahkan');
      setIsModalOpen(false);
      setFormData({ nama: '', deskripsi: '', poin_dibutuhkan: '', stok: '', gambar: null });
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteReward = async (id) => {
    if (!window.confirm('Yakin ingin menghapus reward ini?')) return;
    try {
      const res = await fetch(`/api/rewards/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${pb.authStore.token}`
        }
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.message || 'Gagal menghapus reward');
      toast.success('Reward berhasil dihapus');
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleProcessRequest = async (id, status) => {
    if (!window.confirm(`Yakin ingin mengubah status menjadi ${status}?`)) return;
    
    // Optimistic Update untuk mencegah race condition
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));

    try {
      const res = await fetch(`/api/rewards/requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pb.authStore.token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Gagal');
      
      toast.success(`Berhasil mengubah status menjadi ${status}`);
      // Lakukan fetch data di background untuk rekonsiliasi
      fetchData();
    } catch (err) {
      toast.error(err.message);
      // Rollback jika gagal (bisa dengan fetch ulang)
      fetchData();
    }
  };

  const columns = [
    { header: 'Tanggal', render: (row) => new Date(row.tanggal_request).toLocaleDateString('id-ID') },
    { header: 'Agen', accessor: 'agen_nama' },
    { header: 'Reward', accessor: 'reward_nama' },
    { header: 'Poin', accessor: 'poin_dibutuhkan' },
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
    { 
      header: 'Aksi', 
      render: (row) => {
        if (row.status !== 'Menunggu') return '-';
        return (
          <div className="flex gap-2">
            <button onClick={() => handleProcessRequest(row.id, 'Disetujui')} className="text-xs bg-green-500 text-white px-2 py-1 rounded">Setujui</button>
            <button onClick={() => handleProcessRequest(row.id, 'Ditolak')} className="text-xs bg-red-500 text-white px-2 py-1 rounded">Tolak</button>
          </div>
        )
      }
    }
  ];

  const rewardColumns = [
    { 
      header: 'Gambar', 
      render: (row) => row.gambar ? <img src={`${import.meta.env.VITE_API_URL || ''}${row.gambar}`} alt={row.nama} className="w-12 h-12 rounded object-cover" /> : <div className="w-12 h-12 bg-gray-200 flex items-center justify-center rounded"><Gift className="w-6 h-6 text-gray-400" /></div>
    },
    { header: 'Nama Reward', accessor: 'nama' },
    { header: 'Deskripsi', accessor: 'deskripsi' },
    { header: 'Poin Dibutuhkan', accessor: 'poin_dibutuhkan' },
    { header: 'Stok', accessor: 'stok' },
    {
      header: 'Aksi',
      render: (row) => (
        <button onClick={() => handleDeleteReward(row.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
          <Trash2 className="w-4 h-4" />
        </button>
      )
    }
  ];

  const stats = {
    pending: requests.filter(r => r.status === 'Menunggu').length,
    approved: requests.filter(r => r.status === 'Disetujui').length,
    rejected: requests.filter(r => r.status === 'Ditolak').length,
  };

  return (
    <AdminLayout>
      <Helmet><title>Manajemen Reward - Admin</title></Helmet>
      
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Manajemen Reward</h1>
          <p className="text-gray-600">Kelola katalog reward dan klaim poin agen.</p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold text-sm">
              + Tambah Reward
            </button>
          </DialogTrigger>
          <DialogContent className="bg-white rounded-2xl">
            <DialogHeader><DialogTitle>Tambah Reward Baru</DialogTitle></DialogHeader>
            <form onSubmit={handleAddReward} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Nama Reward</label>
                <input type="text" required className="w-full border p-2 rounded" value={formData.nama} onChange={e=>setFormData({...formData, nama: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Poin Dibutuhkan</label>
                <input type="number" required className="w-full border p-2 rounded" value={formData.poin_dibutuhkan} onChange={e=>setFormData({...formData, poin_dibutuhkan: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Stok Awal</label>
                <input type="number" required className="w-full border p-2 rounded" value={formData.stok} onChange={e=>setFormData({...formData, stok: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Deskripsi Singkat</label>
                <textarea className="w-full border p-2 rounded" value={formData.deskripsi} onChange={e=>setFormData({...formData, deskripsi: e.target.value})}></textarea>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Gambar Reward</label>
                <input type="file" accept="image/*" className="w-full border p-2 rounded" onChange={e=>setFormData({...formData, gambar: e.target.files[0]})} />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-bold">Simpan</button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <DashboardCardComponent title="Klaim Menunggu" value={stats.pending} icon={Clock} variant="blue" />
        <DashboardCardComponent title="Disetujui" value={stats.approved} icon={CheckCircle2} variant="green" />
        <DashboardCardComponent title="Ditolak" value={stats.rejected} icon={XCircle} variant="red" />
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 mb-8">
        <h3 className="text-xl font-bold mb-4">Katalog Reward</h3>
        <DataTable columns={rewardColumns} data={rewards} loading={loading} emptyMessage="Katalog reward masih kosong" />
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 mb-8">
        <h3 className="text-xl font-bold mb-4">Daftar Klaim</h3>
        <DataTable columns={columns} data={requests} loading={loading} emptyMessage="Belum ada klaim" />
      </div>

    </AdminLayout>
  );
};

export default AdminRewardManagementPage;
