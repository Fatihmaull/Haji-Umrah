import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Search, Download } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

const AdminKomisiLaporanPage = () => {
  const [komisis, setKomisis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ month: 0, year: 0, dicairkan: 0, pending: 0 });

  const fetchKomisi = async () => {
    setLoading(true);
    try {
      const records = await pb.collection('nwh_komisi').getFullList({ sort: '-created', $autoCancel: false });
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

  useEffect(() => { fetchKomisi(); }, []);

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

  const filtered = komisis.filter(k => {
    const st = k.status_pencairan || 'Pending';
    const matchFilter = filter ? st === filter : true;
    const matchSearch = (k.nama_agent||'').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <AdminLayout>
      <Helmet><title>Laporan Komisi - NWH Admin</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Laporan Komisi</h1>
          <p className="text-gray-500 text-sm mt-1">Laporan rekapitulasi pembayaran komisi agen.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" /> CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Bulan Ini</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatRp(stats.month)}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Tahun Ini</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatRp(stats.year)}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Sudah Dicairkan</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{formatRp(stats.dicairkan)}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Pending Pencairan</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">{formatRp(stats.pending)}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Cari nama agen..." value={search} onChange={e => setSearch(e.target.value)} className="admin-input pl-9" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="admin-input md:w-[200px]">
          <option value="">Semua Status</option>
          <option value="Pending">Pending</option>
          <option value="Dicairkan">Dicairkan</option>
        </select>
      </div>

      <div className="admin-table-container">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama Agen</th>
                <th>Tanggal Rekam</th>
                <th className="text-right">Nominal</th>
                <th className="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="text-center py-8">Memuat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-8">Tidak ada data komisi</td></tr>
              ) : (
                filtered.map(k => (
                  <tr key={k.id}>
                    <td className="font-medium">{k.nama_agent || 'Unknown'}</td>
                    <td>{new Date(k.created).toLocaleDateString('id-ID')}</td>
                    <td className="text-right font-bold text-gray-700">{formatRp(k.nominal_komisi)}</td>
                    <td className="text-center">
                      {k.status_pencairan === 'Dicairkan' ? <span className="admin-badge-green">Dicairkan</span> : <span className="admin-badge-orange">Pending</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminKomisiLaporanPage;