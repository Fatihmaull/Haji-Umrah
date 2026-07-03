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

  // Bulk payout states
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [bulkCatatan, setBulkCatatan] = useState('');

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

  const handleBulkSubmit = async () => {
    setBulkProcessing(true);
    try {
      const res = await fetch('/api/pencairan/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pb.authStore.token}`
        },
        body: JSON.stringify({ catatan: bulkCatatan })
      });
      
      const data = await res.json();
      if (res.ok) {
        toast.success(`Berhasil mencairkan komisi ${data.jumlahRecord} transaksi untuk ${data.totalAgen} agen.`);
        setIsBulkModalOpen(false);
        setBulkCatatan('');
        fetchKomisi();
      } else {
        toast.error(data.message || 'Gagal memproses bulk pencairan');
      }
    } catch (e) {
      toast.error('Gagal memproses bulk pencairan. Silakan periksa koneksi.');
    } finally {
      setBulkProcessing(false);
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
          <Button 
            onClick={() => setIsBulkModalOpen(true)} 
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
          >
            💸 Cairkan Semua Komisi
          </Button>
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

      {/* Individual Payout Modal */}
      <WithdrawalProspekModal 
        isOpen={isWithdrawalModalOpen} 
        onClose={() => { setIsWithdrawalModalOpen(false); setSelectedKomisi(null); }} 
        prospek={selectedKomisi} 
        onSubmit={handleWithdrawalSubmit} 
        isProcessing={isProcessing} 
      />

      {/* Bulk Payout Modal */}
      <Dialog open={isBulkModalOpen} onOpenChange={setIsBulkModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6 border-none">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-serif text-[hsl(var(--secondary))]">
              💸 Bulk Pencairan Komisi
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-gray-600 leading-relaxed">
              Anda akan mencairkan seluruh komisi agen dengan status <strong>Belum Dicairkan</strong>. Pastikan Anda telah mentransfer dana ke rekening masing-masing agen.
            </p>
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-sm text-amber-900 font-medium">
              <div>Total Pending Pencairan: {formatRp(stats.pending)}</div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bulk-catatan" className="text-xs text-gray-500 font-semibold uppercase">Catatan Pencairan (Opsional)</Label>
              <Input
                id="bulk-catatan"
                value={bulkCatatan}
                onChange={(e) => setBulkCatatan(e.target.value)}
                placeholder="Misal: Pencairan bulanan rutin tanggal 20"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsBulkModalOpen(false)}>Batal</Button>
            <Button 
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold" 
              onClick={handleBulkSubmit}
              disabled={bulkProcessing}
            >
              {bulkProcessing ? 'Memproses...' : 'Ya, Cairkan Semua'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminKomisiLaporanPage;