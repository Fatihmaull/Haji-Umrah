import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Search, Package, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient.js';

// (H5) Gunakan base URL dari env (bukan hardcoded localhost:5000 yang gagal di production).
const API_BASE = (import.meta.env.VITE_API_URL || '') + '/api';
const formatRp = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val || 0);
const formatDate = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-';

const STATUS_CONFIG = {
  'Siap Diambil': { badge: 'bg-amber-100 text-amber-700 border border-amber-300', icon: '📦' },
  'Sudah Diambil': { badge: 'bg-green-100 text-green-700 border border-green-300', icon: '✅' },
  'Belum Siap': { badge: 'bg-gray-100 text-gray-500 border border-gray-200', icon: '⏳' },
};

const LogistikManifesPage = () => {
  const [jamaahList, setJamaahList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('Siap Diambil');
  const [selectedJamaah, setSelectedJamaah] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [stats, setStats] = useState({ siap: 0, sudah: 0, belum: 0 });

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = pb.authStore.token;
      const res = await fetch(`${API_BASE}/collections/nwh_jamaah/records`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      const list = data.items || [];
      setJamaahList(list);
      const siap = list.filter(j => j.status_logistik === 'Siap Diambil').length;
      const sudah = list.filter(j => j.status_logistik === 'Sudah Diambil').length;
      const belum = list.filter(j => !j.status_logistik || j.status_logistik === 'Belum Siap').length;
      setStats({ siap, sudah, belum });
    } catch (e) {
      toast.error('Gagal memuat data logistik');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleMarkAmbil = async () => {
    if (!selectedJamaah) return;
    setIsUpdating(true);
    try {
      const token = pb.authStore.token;
      const now = new Date().toISOString();
      const res = await fetch(`${API_BASE}/collections/nwh_jamaah/records/${selectedJamaah.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ status_logistik: 'Sudah Diambil', tanggal_ambil_logistik: now })
      });
      if (!res.ok) throw new Error('Gagal update');
      toast.success(`Jamaah ${selectedJamaah.nama} ditandai Sudah Diambil`);
      setIsModalOpen(false);
      fetchData();
    } catch (e) {
      toast.error('Gagal update status logistik');
    } finally {
      setIsUpdating(false);
    }
  };

  const filtered = jamaahList.filter(j => {
    const matchSearch = !search ||
      (j.nama && j.nama.toLowerCase().includes(search.toLowerCase())) ||
      (j.nup && j.nup.includes(search));
    const statusVal = j.status_logistik || 'Belum Siap';
    const matchStatus = filterStatus === 'Semua' || statusVal === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <AdminLayout>
      <Helmet><title>Logistik Manifes — Admin NWH</title></Helmet>

      <div className="mb-6">
        <h1 className="text-3xl font-bold font-serif text-[hsl(var(--secondary))]">Manifes Logistik Jamaah</h1>
        <p className="text-gray-500 mt-1">Kelola pengambilan perlengkapan umrah berdasarkan status pembayaran.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="kpi-card-orange flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h3 className="kpi-title">Siap Diambil</h3>
            <div className="text-[28px]">📦</div>
          </div>
          <div className="mt-auto">
            <p className="kpi-nominal">{stats.siap}</p>
            <p className="kpi-subtitle mt-2">Jamaah Menunggu</p>
          </div>
        </div>
        <div className="kpi-card-blue flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h3 className="kpi-title">Sudah Diambil</h3>
            <div className="text-[28px]">✅</div>
          </div>
          <div className="mt-auto">
            <p className="kpi-nominal">{stats.sudah}</p>
            <p className="kpi-subtitle mt-2">Selesai</p>
          </div>
        </div>
        <div className="kpi-card-gold flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h3 className="kpi-title">Belum Siap</h3>
            <div className="text-[28px]">⏳</div>
          </div>
          <div className="mt-auto">
            <p className="kpi-nominal">{stats.belum}</p>
            <p className="kpi-subtitle mt-2">Menunggu Pembayaran Cukup</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="admin-card p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input className="pl-10" placeholder="Cari NUP atau Nama Jamaah..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua">Semua Status</SelectItem>
              <SelectItem value="Siap Diambil">Siap Diambil</SelectItem>
              <SelectItem value="Sudah Diambil">Sudah Diambil</SelectItem>
              <SelectItem value="Belum Siap">Belum Siap</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="overflow-x-auto rounded-[var(--radius-md)] border">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>NUP</TableHead>
                <TableHead>Nama Jamaah</TableHead>
                <TableHead>Paket</TableHead>
                <TableHead>Total Terbayar</TableHead>
                <TableHead>Status Logistik</TableHead>
                <TableHead>Tgl Diambil</TableHead>
                <TableHead className="text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-400">Memuat data...</TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-400">Tidak ada data untuk filter ini.</TableCell>
                </TableRow>
              ) : filtered.map(j => {
                const st = j.status_logistik || 'Belum Siap';
                const cfg = STATUS_CONFIG[st] || STATUS_CONFIG['Belum Siap'];
                return (
                  <TableRow key={j.id}>
                    <TableCell className="font-mono text-sm">{j.nup}</TableCell>
                    <TableCell className="font-medium">{j.nama}</TableCell>
                    <TableCell className="text-sm text-gray-600">{j.paket || '-'}</TableCell>
                    <TableCell className="text-sm font-semibold text-green-700">{formatRp(j.total_terbayar)}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.badge}`}>
                        {cfg.icon} {st}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {j.tanggal_ambil_logistik ? formatDate(j.tanggal_ambil_logistik) : '-'}
                    </TableCell>
                    <TableCell className="text-center">
                      {st === 'Siap Diambil' ? (
                        <Button
                          size="sm"
                          className="bom-btn-success text-xs"
                          onClick={() => { setSelectedJamaah(j); setIsModalOpen(true); }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Tandai Diambil
                        </Button>
                      ) : (
                        <span className="text-xs text-gray-400 italic">
                          {st === 'Sudah Diambil' ? 'Selesai' : 'Belum siap'}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Confirm Pickup Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md rounded-[var(--radius-lg)]">
          <DialogHeader>
            <DialogTitle className="text-xl font-serif flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-500" /> Konfirmasi Pengambilan
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <p className="text-gray-600 text-sm">
              Tandai bahwa jamaah berikut{' '}
              <span className="font-bold text-gray-900">telah mengambil perlengkapan umrah</span>?
            </p>
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Nama</span>
                <span className="font-semibold text-sm">{selectedJamaah?.nama}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">NUP</span>
                <span className="font-mono text-sm">{selectedJamaah?.nup}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Paket</span>
                <span className="text-sm">{selectedJamaah?.paket || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Total Terbayar</span>
                <span className="font-semibold text-green-700 text-sm">{formatRp(selectedJamaah?.total_terbayar)}</span>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              Aksi ini akan mencatat tanggal pengambilan dan mengubah status menjadi{' '}
              <strong>Sudah Diambil</strong>.
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button className="bom-btn-success" onClick={handleMarkAmbil} disabled={isUpdating}>
              {isUpdating ? 'Menyimpan...' : 'Ya, Sudah Diambil'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default LogistikManifesPage;
