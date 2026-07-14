import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Banknote, Wallet, ArrowUpCircle, History, Filter, Download, Search, X, BarChart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import Layout from '@/components/Layout.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import pb from '@/lib/pocketbaseClient.js';
import { useAuth } from '@/contexts/AuthContext.jsx';
import useAgentId from '@/hooks/useAgentId.js';

const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value).replace('Rp', 'Rp ');
const formatDate = (dateStr) => !dateStr ? '-' : new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

const StatusBadge = ({ status }) => {
  if (status === 'Dicairkan') return <span className="badge-success">Dicairkan</span>;
  return <span className="badge-warning">Belum Dicairkan</span>;
};

const KomisiPage = () => {
  const { currentUser } = useAuth();
  const { agentId, loading: agentLoading } = useAgentId();
  const [komisiData, setKomisiData] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isSimulasiModalOpen, setIsSimulasiModalOpen] = useState(false);
  const [isRiwayatModalOpen, setIsRiwayatModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawNominal, setWithdrawNominal] = useState('');
  const [selectedSimulasi, setSelectedSimulasi] = useState(null);
  const [riwayatData, setRiwayatData] = useState([]);
  const [isSubmittingWD, setIsSubmittingWD] = useState(false);

  const fetchRiwayatData = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/pencairan/my-requests`, {
        headers: { 'Authorization': `Bearer ${pb.authStore.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRiwayatData(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchKomisiData = async () => {
    if (!agentId) return;
    setLoading(true);
    try {
      const records = await pb.collection('nwh_komisi').getFullList({
        filter: `agen_id = "${agentId}"`,
        sort: '-created',
        expand: 'jamaah_id',
        $autoCancel: false
      });
      setKomisiData(records);

      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/commissions/my/summary`, {
        headers: {
          'Authorization': `Bearer ${pb.authStore.token}`
        }
      });
      if (response.ok) {
        const sumResult = await response.json();
        setSummaryData(sumResult);
      }
    } catch (error) {
      toast.error('Gagal memuat data komisi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (!agentLoading) {
      fetchKomisiData();
      fetchRiwayatData();
    }
  }, [currentUser, agentId, agentLoading]);

  const filteredData = komisiData.filter(item => {
    if (selectedMonth) {
      const date = new Date(item.tanggal_uang_masuk);
      if (date.toLocaleString('id-ID', { month: 'long' }).toLowerCase() !== selectedMonth.toLowerCase()) return false;
    }
    if (statusFilter && (item.status_pencairan || 'Pending') !== statusFilter) {
      if (statusFilter === 'Belum Dicairkan' && item.status_pencairan === 'Dicairkan') return false;
      if (statusFilter === 'Dicairkan' && item.status_pencairan !== 'Dicairkan') return false;
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (!(item.nama_agent || '').toLowerCase().includes(query) && !(item.expand?.jamaah_id?.nama || '').toLowerCase().includes(query)) return false;
    }
    return true;
  });

  const totalKomisi = filteredData.reduce((sum, item) => sum + (item.nominal_komisi || 0), 0);
  const totalDicairkan = filteredData.reduce((sum, item) => sum + (item.jumlah_tercairkan || 0), 0);
  const totalBelumDicairkan = filteredData.reduce((sum, item) => {
     if (item.status_pencairan === 'Batal') return sum;
     return sum + Math.max(0, (item.nominal_komisi || 0) - (item.jumlah_tercairkan || 0));
  }, 0);

  const handleSimulasiClick = (komisi) => {
    setSelectedSimulasi(komisi);
    setIsSimulasiModalOpen(true);
  };

  const handleAjukanPencairan = async () => {
    const nominal = parseInt(withdrawNominal.replace(/\D/g, ''), 10);
    if (!nominal || isNaN(nominal) || nominal <= 0) {
      toast.error('Nominal tidak valid');
      return;
    }
    if (nominal > totalBelumDicairkan) {
      toast.error('Nominal melebihi saldo yang bisa dicairkan');
      return;
    }

    setIsSubmittingWD(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/pencairan/request`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${pb.authStore.token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ nominal })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Pengajuan pencairan berhasil.');
        setIsWithdrawModalOpen(false);
        setWithdrawNominal('');
        fetchKomisiData();
        fetchRiwayatData();
      } else {
        toast.error(data.message || 'Gagal mengajukan pencairan.');
      }
    } catch (e) {
      toast.error('Terjadi kesalahan jaringan.');
    } finally {
      setIsSubmittingWD(false);
    }
  };

  return (
    <Layout>
      <Helmet><title>Komisi & Pencairan - NWH</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Komisi & Pencairan</h1>
          <p className="text-[hsl(var(--muted-foreground))]">Kelola, simulasikan, dan cairkan komisi penjualan Anda dengan mudah.</p>
        </div>
      </div>

      {summaryData && (
        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm mb-8 animate-slide-up">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span className="text-2xl">🏆</span> Status Kemitraan: <span className="text-blue-600 font-serif font-bold">{summaryData.current_tier}</span>
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Tingkat Komisi Anda saat ini: <span className="font-bold text-gray-800">{(summaryData.current_rate * 100).toFixed(1)}%</span> dari setiap pembayaran masuk.
              </p>
            </div>
            <div className="text-left md:text-right">
              <span className="text-xs font-semibold text-gray-400 block uppercase tracking-wider">Total Omzet Terkumpul</span>
              <span className="text-2xl font-extrabold text-slate-900">{formatRp(summaryData.total_omzet)}</span>
            </div>
          </div>
          {summaryData.next_tier !== 'Maksimum' ? (
            <div>
              <div className="flex justify-between text-xs font-bold text-gray-700 mb-1.5">
                <span>Progress ke {summaryData.next_tier} (Target: {formatRp(summaryData.next_tier_target)})</span>
                <span className="text-blue-600">{summaryData.progress}%</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
                  style={{ width: `${summaryData.progress}%` }}
                ></div>
              </div>
              <p className="text-[11px] text-gray-500 mt-2">
                * Kumpulkan omzet sebesar <span className="font-semibold text-gray-700">{formatRp(summaryData.next_tier_target - summaryData.total_omzet)}</span> lagi untuk naik ke {summaryData.next_tier} (Rate Komisi {(summaryData.next_tier === 'Tier 2' ? 2.5 : summaryData.next_tier === 'Tier 3' ? 2.8 : 3.0)}%).
              </p>
            </div>
          ) : (
            <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 p-3.5 rounded-2xl text-xs font-medium">
              🎉 Selamat! Anda telah mencapai Tier Komisi tertinggi (Tier 4 - 3.0%). Pertahankan performa luar biasa Anda!
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="bg-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10 flex justify-between items-start mb-6">
            <div><h3 className="font-semibold text-lg opacity-100 text-yellow-300">Total Komisi</h3><p className="text-xs font-medium text-blue-900 bg-white/35 inline-block px-2.5 py-1 rounded-full mt-1">Semua Transaksi</p></div>
            <div className="p-2.5 bg-white/35 rounded-xl"><Banknote className="w-6 h-6 text-white" /></div>
          </div>
          <div className="relative z-10">
            <p className="text-3xl font-bold mb-1 tracking-tight text-yellow-300">{formatRp(totalKomisi)}</p>
            <p className="text-sm font-medium opacity-100 text-yellow-200">{filteredData.length} Transaksi</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="bg-[hsl(var(--komisi-dicairkan))] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10 flex justify-between items-start mb-6">
            <div><h3 className="font-semibold text-lg opacity-90 text-white">Sudah Dicairkan</h3><p className="text-xs font-medium text-white bg-white/20 inline-block px-2.5 py-1 rounded-full mt-1">Terbayar</p></div>
            <div className="p-2.5 bg-white/20 rounded-xl"><Wallet className="w-6 h-6 text-white" /></div>
          </div>
          <div className="relative z-10 mt-auto"><p className="text-3xl font-bold tracking-tight text-white">{formatRp(totalDicairkan)}</p></div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="bg-[hsl(var(--komisi-belum))] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden flex flex-col justify-between">
          <div className="relative z-10 flex justify-between items-start mb-6">
            <div><h3 className="font-semibold text-lg opacity-90 text-white">Belum Dicairkan</h3><p className="text-xs font-medium text-white bg-white/20 inline-block px-2.5 py-1 rounded-full mt-1">Siap Cairkan</p></div>
            <div className="p-2.5 bg-white/20 rounded-xl"><ArrowUpCircle className="w-6 h-6 text-white" /></div>
          </div>
          <div className="relative z-10">
            <p className="text-3xl font-bold tracking-tight mb-4 text-white">{formatRp(totalBelumDicairkan)}</p>
            <div className="flex gap-2">
              <Button onClick={() => setIsWithdrawModalOpen(true)} disabled={totalBelumDicairkan <= 0} className="flex-1 bg-white text-[#B45309] hover:bg-white/90 font-bold">
                <Wallet className="w-4 h-4 mr-2" /> Ajukan
              </Button>
              <Button onClick={() => setIsRiwayatModalOpen(true)} className="flex-1 bg-white/20 text-white hover:bg-white/30 font-bold border-0">
                <History className="w-4 h-4 mr-2" /> Riwayat
              </Button>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="bg-white rounded-2xl border shadow-sm p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input type="text" placeholder="Cari nama prospek..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
            {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><X className="w-4 h-4" /></button>}
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setStatusFilter('')} variant={statusFilter === '' ? 'default' : 'outline'}>Semua</Button>
            <Button onClick={() => setStatusFilter('Belum Dicairkan')} variant={statusFilter === 'Belum Dicairkan' ? 'default' : 'outline'}>Belum Dicairkan</Button>
            <Button onClick={() => setStatusFilter('Dicairkan')} variant={statusFilter === 'Dicairkan' ? 'default' : 'outline'}>Sudah Dicairkan</Button>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 }} className="bg-white rounded-3xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b bg-gray-50/50"><h2 className="text-xl font-bold text-gray-800">Daftar Prospek & Pencairan</h2></div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow>
                <TableHead>Nama Prospek</TableHead>
                <TableHead className="text-right">Nominal Komisi</TableHead>
                <TableHead className="text-center">Status Pencairan</TableHead>
                <TableHead>Tanggal Pencairan</TableHead>
                <TableHead>Info Rekening</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? <TableRow><TableCell colSpan={5} className="text-center py-8">Memuat...</TableCell></TableRow>
              : filteredData.length > 0 ? filteredData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.expand?.jamaah_id?.nama || '-'}</TableCell>
                  <TableCell className="text-right font-bold text-gray-800">{formatRp(item.nominal_komisi || 0)}</TableCell>
                  <TableCell className="text-center"><StatusBadge status={item.status_pencairan} /></TableCell>
                  <TableCell>{formatDate(item.tanggal_pencairan)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col"><span className="font-mono text-sm">{item.no_rekening || '-'}</span><span className="text-xs text-gray-500">{item.nama_bank || '-'}</span></div>
                  </TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={5} className="text-center py-8">Tidak ada data.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </motion.div>

      <Dialog open={isWithdrawModalOpen} onOpenChange={setIsWithdrawModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Ajukan Pencairan</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label>Saldo Tersedia</Label>
              <p className="text-2xl font-bold text-gray-900">{formatRp(totalBelumDicairkan)}</p>
            </div>
            <div>
              <Label>Nominal Pencairan</Label>
              <Input 
                type="text" 
                value={withdrawNominal} 
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  setWithdrawNominal(val ? formatRp(parseInt(val, 10)) : '');
                }} 
                placeholder="Masukkan nominal" 
              />
            </div>
            <Button onClick={handleAjukanPencairan} disabled={isSubmittingWD} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
              {isSubmittingWD ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Konfirmasi Pencairan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isSimulasiModalOpen} onOpenChange={setIsSimulasiModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-xl font-serif text-[hsl(var(--secondary))]"><BarChart className="w-5 h-5 text-blue-500"/> Simulasi Pencairan</DialogTitle></DialogHeader>
          {selectedSimulasi && (
            <div className="space-y-5 mt-4 bg-gray-50/50 p-5 rounded-xl border border-gray-100">
              <div><Label className="text-gray-500 text-xs block mb-1">Nama Prospek</Label><p className="font-semibold text-gray-900">{selectedSimulasi.expand?.jamaah_id?.nama || '-'}</p></div>
              <div><Label className="text-gray-500 text-xs block mb-1">Nominal Komisi</Label><p className="font-bold text-2xl text-blue-600">{formatRp(selectedSimulasi.nominal_komisi || 0)}</p></div>
              <div><Label className="text-gray-500 text-xs block mb-1">Estimasi Tanggal</Label><p className="font-medium text-gray-900">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
              <div><Label className="text-gray-500 text-xs block mb-1">Detail Fasilitas</Label><p className="font-medium text-gray-900 bg-white p-3 rounded-lg text-sm border shadow-sm">Transfer via Bank. Proses 1-3 hari kerja.</p></div>
            </div>
          )}
          <DialogFooter><Button onClick={() => setIsSimulasiModalOpen(false)} className="w-full" variant="outline">Tutup</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isRiwayatModalOpen} onOpenChange={setIsRiwayatModalOpen}>
        <DialogContent className="sm:max-w-3xl rounded-2xl">
          <DialogHeader><DialogTitle>Riwayat Pencairan</DialogTitle></DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto mt-4 rounded-xl border">
            <Table>
              <TableHeader className="bg-gray-50 sticky top-0">
                <TableRow>
                  <TableHead>Tgl Pengajuan</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tgl Cair</TableHead>
                  <TableHead>Bank</TableHead>
                  <TableHead>Rekening</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {riwayatData.map(item => (
                  <TableRow key={item.id}>
                    <TableCell>{formatDate(item.created_at)}</TableCell>
                    <TableCell className="font-bold">{formatRp(item.nominal_komisi)}</TableCell>
                    <TableCell>
                      {item.status === 'Menunggu' ? <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full font-medium">Menunggu</span> : 
                       item.status === 'Dicairkan' ? <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">Dicairkan</span> : 
                       <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">Ditolak</span>}
                    </TableCell>
                    <TableCell>{formatDate(item.tanggal_pencairan)}</TableCell>
                    <TableCell>{item.nama_bank}</TableCell>
                    <TableCell className="font-mono text-sm">{item.atas_nama}</TableCell>
                  </TableRow>
                ))}
                {riwayatData.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8">Belum ada riwayat.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
          <DialogFooter><Button onClick={() => setIsRiwayatModalOpen(false)}>Tutup</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default KomisiPage;