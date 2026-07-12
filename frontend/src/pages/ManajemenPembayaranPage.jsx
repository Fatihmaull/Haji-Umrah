import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import { Search, Plus, Filter, Wallet, Users, FileCheck, Clock, CheckCircle2, FileText } from 'lucide-react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import pb from '@/lib/pocketbaseClient.js';
import { useAuth } from '@/contexts/AuthContext.jsx';
import useAgentId from '@/hooks/useAgentId.js';

// Format currency
const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0);

const STATUS_COLORS = {
  'Lunas': 'hsl(var(--success))',
  'Sebagian': 'hsl(var(--primary))',
  'Pending': 'hsl(var(--warning))'
};

const ManajemenPembayaranPage = () => {
  const { currentUser } = useAuth();
  const { agentId } = useAgentId();
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [jamaahList, setJamaahList] = useState([]);
  const [paymentList, setPaymentList] = useState([]);
  
  // Modals state
  const [selectedJamaah, setSelectedJamaah] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    jamaahId: '', jumlah: '', tanggal: new Date().toISOString().split('T')[0], metode: 'Transfer', catatan: ''
  });
  const [buktiFile, setBuktiFile] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const isAdmin = ['admin', 'super_admin', 'operasional', 'finance'].includes(currentUser?.role);
      const filter = isAdmin ? '' : (agentId ? `agen_id = "${agentId}"` : '');

      const [jamaahs, payments] = await Promise.all([
        pb.collection('nwh_jamaah').getFullList({ filter, sort: '-created', $autoCancel: false }),
        pb.collection('nwh_pembayaran').getFullList({ filter, sort: '-created', $autoCancel: false })
      ]);

      setJamaahList(jamaahs);
      setPaymentList(payments);
    } catch (e) {
      console.error(e);
      toast.error('Gagal mengambil data pembayaran');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [agentId]);

  // Transform jamaah into payment summaries
  const processedPayments = useMemo(() => {
    return jamaahList.map(j => {
      const totalBiaya = j.harga_paket || j.nominal || 30000000; // fallback default
      const sudahBayar = j.total_terbayar || 0;
      const sisa = Math.max(0, totalBiaya - sudahBayar);
      
      let status = 'Pending';
      if (sudahBayar >= totalBiaya) status = 'Lunas';
      else if (sudahBayar > 0) status = 'Sebagian';

      return {
        id: j.id,
        nama: j.nama,
        paket: j.paket || 'Umrah Standar',
        tgl_daftar: j.tanggal_pendaftaran || j.created,
        total_biaya: totalBiaya,
        sudah_bayar: sudahBayar,
        sisa,
        status,
        status_logistik: j.status_logistik || 'Belum Siap'
      };
    });
  }, [jamaahList]);

  // Derived Data & Filtering
  const filteredPayments = useMemo(() => {
    return processedPayments.filter(p => {
      const matchSearch = p.nama.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === 'Semua' || p.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [processedPayments, search, filterStatus]);

  const stats = useMemo(() => {
    const totalJamaah = processedPayments.length;
    const totalBayar = processedPayments.reduce((sum, p) => sum + p.sudah_bayar, 0);
    const lunasCount = processedPayments.filter(p => p.status === 'Lunas').length;
    const pendingCount = processedPayments.filter(p => p.status === 'Pending').length;
    
    // Pie Data
    const statusCounts = { 'Lunas': 0, 'Sebagian': 0, 'Pending': 0 };
    processedPayments.forEach(p => {
      if (statusCounts[p.status] !== undefined) statusCounts[p.status]++;
    });
    const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);

    return { totalJamaah, totalBayar, lunasCount, pendingCount, pieData };
  }, [processedPayments]);

  // Line Chart Trend Data based on real payment list
  const trendData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthlyTotals = Array(12).fill(0);

    paymentList.forEach(p => {
      if (p.status === 'Gagal') return;
      const date = new Date(p.tanggal_pembayaran || p.created);
      const monthIdx = date.getMonth();
      monthlyTotals[monthIdx] += (p.jumlah || 0);
    });

    // Return the current & past 6 months only to make it clean
    const currentMonth = new Date().getMonth();
    return Array.from({ length: 6 }).map((_, i) => {
      const idx = (currentMonth - 5 + i + 12) % 12;
      return {
        name: months[idx],
        total: monthlyTotals[idx]
      };
    });
  }, [paymentList]);

  // Handlers
  const handleOpenDetail = (jamaahSummary) => {
    // Get all payment history for this jamaah
    const history = paymentList.filter(p => p.jamaah_id === jamaahSummary.id);
    setSelectedJamaah({
      ...jamaahSummary,
      history
    });
    setIsDetailOpen(true);
  };

  const handleGenerateInvoice = async (pembayaranId) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/invoices/generate/${pembayaranId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${pb.authStore.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message);
        window.open(`${import.meta.env.VITE_API_URL || ''}/api/invoices/download/${data.fileName}`, '_blank');
      } else {
        toast.error(data.message || 'Gagal generate invoice');
      }
    } catch (e) {
      toast.error('Gagal menghubungi server');
    }
  };

  const handleAddPayment = async () => {
    if (!formData.jamaahId || !formData.jumlah) {
      toast.error('Pilih jamaah dan masukkan jumlah pembayaran');
      return;
    }
    
    const amount = parseFloat(formData.jumlah);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Jumlah pembayaran harus valid');
      return;
    }

    try {
      const data = new FormData();
      data.append('jamaah_id', formData.jamaahId);
      data.append('jumlah', amount);
      data.append('tanggal_pembayaran', `${formData.tanggal} 12:00:00.000Z`);
      data.append('metode', formData.metode);
      data.append('catatan', formData.catatan);
      data.append('status', 'Lunas'); // default confirmed
      data.append('agen_id', agentId || currentUser?.id || '');
      if (buktiFile) {
        data.append('bukti_transfer', buktiFile);
      }

      // Create new payment record
      await pb.collection('nwh_pembayaran').create(data, { $autoCancel: false });
      
      toast.success('Pembayaran berhasil ditambahkan');
      setIsAddPaymentOpen(false);
      setFormData({ jamaahId: '', jumlah: '', tanggal: new Date().toISOString().split('T')[0], metode: 'Transfer', catatan: '' });
      setBuktiFile(null);
      fetchData();
    } catch (e) {
      console.error(e);
      toast.error('Gagal memproses pembayaran');
    }
  };

  return (
    <Layout>
      <Helmet><title>Manajemen Pembayaran - BOM Portal</title></Helmet>

      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Manajemen Pembayaran</h1>
          <p className="text-gray-600">Pantau transaksi masuk, cicilan jamaah, status logistik, dan booking fee.</p>
        </div>
        <button className="bom-btn-primary bg-blue-500 text-white hover:bg-blue-600 flex items-center px-4 py-2.5 rounded-lg" onClick={() => setIsAddPaymentOpen(true)}>
          <Plus className="w-5 h-5 mr-2" /> Tambah Pembayaran
        </button>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8 animate-slide-up">
        <div className="bom-card flex items-center gap-4 bg-white p-6 rounded-2xl border border-gray-200">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Total Pembayaran Masuk</p>
            <p className="text-2xl font-bold text-gray-900">{formatRp(stats.totalBayar)}</p>
          </div>
        </div>

        <div className="bom-card flex items-center gap-4 bg-white p-6 rounded-2xl border border-gray-200">
          <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-500">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Jamaah Lunas</p>
            <p className="text-2xl font-bold text-gray-900">{stats.lunasCount} <span className="text-sm font-normal text-gray-400">/ {stats.totalJamaah}</span></p>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex flex-col items-center justify-center">
          <div className="h-[120px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={stats.pieData} 
                  innerRadius={35} 
                  outerRadius={50} 
                  paddingAngle={5} 
                  dataKey="value"
                >
                  {stats.pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value, name) => [`${value} Jamaah`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {stats.pieData.map(entry => (
              <div key={entry.name} className="flex items-center gap-1 text-xs font-semibold text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[entry.name] }}></span>
                {entry.name}
              </div>
            ))}
          </div>
        </div>

        {/* Line Chart */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex flex-col justify-center">
          <h4 className="text-xs font-bold text-gray-400 mb-2 uppercase">Tren Penerimaan</h4>
          <div className="h-[120px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 10}} />
                <RechartsTooltip 
                  formatter={(value) => [formatRp(value), 'Total Masuk']}
                  contentStyle={{ borderRadius: '8px', fontSize: 11 }}
                />
                <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bom-card p-0 overflow-hidden animate-slide-up bg-white rounded-2xl border border-gray-200">
        <div className="p-5 border-b border-gray-200 bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Cari nama jamaah..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bom-input pl-9 w-full bg-white border border-gray-300 rounded-md py-2 px-3 text-sm"
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-gray-400" />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bom-input h-10 w-full md:w-40 bg-white border border-gray-300 rounded-md text-sm cursor-pointer"
            >
              <option value="Semua">Semua Status</option>
              <option value="Lunas">Lunas</option>
              <option value="Sebagian">Sebagian</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">Nama Jamaah</th>
                <th className="px-6 py-4 font-bold">Paket</th>
                <th className="px-6 py-4 font-bold text-right">Total Biaya</th>
                <th className="px-6 py-4 font-bold text-right">Sudah Bayar</th>
                <th className="px-6 py-4 font-bold text-right">Sisa Tagihan</th>
                <th className="px-6 py-4 font-bold text-center">Status</th>
                <th className="px-6 py-4 font-bold text-center">Logistik</th>
                <th className="px-6 py-4 font-bold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPayments.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-gray-900">{item.nama}</td>
                  <td className="px-6 py-4 text-sm font-medium">{item.paket}</td>
                  <td className="px-6 py-4 text-sm font-medium text-right">{formatRp(item.total_biaya)}</td>
                  <td className="px-6 py-4 text-sm font-medium text-right text-emerald-600">{formatRp(item.sudah_bayar)}</td>
                  <td className="px-6 py-4 text-sm font-medium text-right text-red-600">{formatRp(item.sisa)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`
                      ${item.status === 'Lunas' ? 'badge-success' : 
                        item.status === 'Sebagian' ? 'badge-info' : 'badge-warning'}
                    `}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center text-xs">
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${
                      item.status_logistik === 'Siap Diambil' ? 'bg-green-100 text-green-700' :
                      item.status_logistik === 'Sudah Diambil' ? 'bg-gray-100 text-gray-600' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {item.status_logistik}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleOpenDetail(item)}
                      className="text-xs font-bold text-blue-500 hover:text-white bg-blue-50 hover:bg-blue-500 px-3 py-1.5 rounded-lg transition-colors border border-blue-100"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-400">
                    Tidak ada transaksi ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Pembayaran */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-2xl bg-white border-0 shadow-2xl rounded-3xl p-0 overflow-hidden">
          {selectedJamaah && (
            <>
              <div className="p-6 border-b border-gray-100 bg-slate-900 text-white">
                <DialogTitle className="text-xl font-serif text-amber-400 mb-1">Riwayat Transaksi Jamaah</DialogTitle>
                <p className="text-xs text-slate-400">Nama Jamaah: {selectedJamaah.nama}</p>
              </div>
              
              <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Status Pembayaran</p>
                    <p className="font-bold text-sm">{selectedJamaah.status}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Total Biaya</p>
                    <p className="font-bold text-sm text-blue-600">{formatRp(selectedJamaah.total_biaya)}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Sudah Dibayar</p>
                    <p className="font-bold text-sm text-emerald-600">{formatRp(selectedJamaah.sudah_bayar)}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Sisa Tagihan</p>
                    <p className="font-bold text-sm text-red-500">{formatRp(selectedJamaah.sisa)}</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-xs font-bold text-gray-700">Progress Pelunasan</span>
                    <span className="text-xs font-bold text-blue-600">
                      {Math.round((selectedJamaah.sudah_bayar / selectedJamaah.total_biaya) * 100)}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-500"
                      style={{ width: `${(selectedJamaah.sudah_bayar / selectedJamaah.total_biaya) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* History Table */}
                <div>
                  <h4 className="font-bold text-gray-900 text-sm mb-3">Daftar Transaksi Masuk</h4>
                  <div className="border border-gray-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left whitespace-nowrap text-xs">
                       <thead className="bg-slate-50 text-gray-600">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Tanggal</th>
                          <th className="px-4 py-3 font-semibold text-right">Jumlah</th>
                          <th className="px-4 py-3 font-semibold">Metode</th>
                          <th className="px-4 py-3 font-semibold">Status Slot</th>
                          <th className="px-4 py-3 font-semibold">Bukti</th>
                          <th className="px-4 py-3 font-semibold">Catatan</th>
                          <th className="px-4 py-3 font-semibold text-center">Invoice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedJamaah.history && selectedJamaah.history.length > 0 ? (
                          selectedJamaah.history.map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-50">
                              <td className="px-4 py-3 font-medium">
                                {new Date(item.tanggal_pembayaran || item.created).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-emerald-600">{formatRp(item.jumlah)}</td>
                              <td className="px-4 py-3 text-gray-500">{item.metode || 'Transfer'}</td>
                              <td className="px-4 py-3">
                                {item.slot_locked === 1 ? (
                                  <span className="bg-green-50 text-green-700 px-1.5 py-0.5 rounded border border-green-200 font-semibold text-[10px]">Booking Fee Verified (Locked)</span>
                                ) : (
                                  <span className="text-gray-400 text-[10px]">Normal Payment</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {item.bukti_transfer ? (
                                  <a 
                                    href={`${import.meta.env.VITE_API_URL || ''}${item.bukti_transfer}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-blue-500 hover:underline font-semibold"
                                  >
                                    Lihat Bukti
                                  </a>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-gray-400 truncate max-w-[120px]">{item.catatan || '-'}</td>
                              <td className="px-4 py-3 text-center">
                                <button 
                                  onClick={() => handleGenerateInvoice(item.id)}
                                  className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 hover:bg-amber-100 px-2 py-1 rounded border border-amber-200 transition-colors"
                                >
                                  <FileText className="w-3 h-3" /> PDF
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="7" className="px-4 py-8 text-center text-gray-400">Belum ada riwayat transaksi pembayaran.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <DialogFooter className="p-6 border-t border-gray-100 bg-gray-50 flex sm:justify-end">
                <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50" onClick={() => setIsDetailOpen(false)}>Tutup</button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Add Payment */}
      <Dialog open={isAddPaymentOpen} onOpenChange={setIsAddPaymentOpen}>
        <DialogContent className="sm:max-w-md bg-white border-0 shadow-2xl rounded-3xl p-0 overflow-hidden">
          <DialogHeader className="p-6 border-b border-gray-100 bg-slate-50">
            <DialogTitle className="text-xl font-serif text-gray-900">Catat Pembayaran Baru</DialogTitle>
          </DialogHeader>
          <div className="p-6 space-y-4">
            <div>
              <label className="bom-label font-semibold text-gray-700 block mb-1">Pilih Jamaah <span className="text-red-500">*</span></label>
              <select 
                className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900"
                value={formData.jamaahId}
                onChange={e => setFormData({...formData, jamaahId: e.target.value})}
              >
                <option value="">-- Pilih Jamaah --</option>
                {processedPayments.filter(p => p.status !== 'Lunas').map(p => (
                  <option key={p.id} value={p.id}>{p.nama} (Sisa: {formatRp(p.sisa)})</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="bom-label font-semibold text-gray-700 block mb-1">Jumlah Pembayaran (Rp) <span className="text-red-500">*</span></label>
              <input 
                type="number" 
                className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 font-mono" 
                placeholder="Contoh: 5000000"
                value={formData.jumlah}
                onChange={e => setFormData({...formData, jumlah: e.target.value})}
              />
              <p className="text-[10px] text-blue-600 mt-1">Pembayaran &ge; Rp 200.000 otomatis mengaktifkan status Booking Fee (Mengunci Kuota Paket).</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="bom-label font-semibold text-gray-700 block mb-1">Tanggal <span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900" 
                  value={formData.tanggal}
                  onChange={e => setFormData({...formData, tanggal: e.target.value})}
                />
              </div>
              <div>
                <label className="bom-label font-semibold text-gray-700 block mb-1">Metode</label>
                <select 
                  className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900"
                  value={formData.metode}
                  onChange={e => setFormData({...formData, metode: e.target.value})}
                >
                  <option value="Transfer">Transfer Bank</option>
                  <option value="Tunai">Tunai</option>
                  <option value="Kartu Kredit">Kartu Kredit</option>
                </select>
              </div>
            </div>

            <div>
              <label className="bom-label font-semibold text-gray-700 block mb-1">Catatan</label>
              <textarea 
                className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 min-h-[60px] resize-none" 
                placeholder="Catatan tambahan..."
                value={formData.catatan}
                onChange={e => setFormData({...formData, catatan: e.target.value})}
              ></textarea>
            </div>

            <div>
              <label className="bom-label font-semibold text-gray-700 block mb-1">Bukti Transfer (JPG/PNG/PDF)</label>
              <input 
                type="file" 
                className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900" 
                accept="image/*,application/pdf"
                onChange={e => setBuktiFile(e.target.files[0])}
              />
            </div>
          </div>
          <DialogFooter className="p-6 border-t border-gray-100 bg-gray-50 flex gap-2 sm:justify-end">
            <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50" onClick={() => setIsAddPaymentOpen(false)}>Batal</button>
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded-md text-sm font-medium transition-colors shadow-sm" onClick={handleAddPayment}>Simpan Transaksi</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </Layout>
  );
};

export default ManajemenPembayaranPage;