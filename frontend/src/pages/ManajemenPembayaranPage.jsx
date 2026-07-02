import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import { Search, Plus, Filter, Wallet, Users, FileCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getInstallmentSchedule, PAKET_PRICES } from '@/lib/installmentData.js';

// Format currency
const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0);

// Mock Data
const MOCK_PAYMENTS = [
  { id: '1', nama: 'Budi Santoso', paket: 'Umrah Standar', tgl_daftar: '2026-01-15', total_biaya: 30000000, sudah_bayar: 30000000, sisa: 0, status: 'Lunas' },
  { id: '2', nama: 'Siti Aminah', paket: 'Umrah Plus', tgl_daftar: '2026-02-10', total_biaya: 40000000, sudah_bayar: 21250000, sisa: 18750000, status: 'Sebagian' },
  { id: '3', nama: 'Andi Wijaya', paket: 'Umrah Eksklusif', tgl_daftar: '2026-06-15', total_biaya: 50000000, sudah_bayar: 0, sisa: 50000000, status: 'Pending' },
  { id: '4', nama: 'Dewi Lestari', paket: 'Umrah Standar', tgl_daftar: '2026-03-12', total_biaya: 30000000, sudah_bayar: 30000000, sisa: 0, status: 'Lunas' },
  { id: '5', nama: 'Rudi Hermawan', paket: 'Umrah Plus', tgl_daftar: '2026-04-20', total_biaya: 40000000, sudah_bayar: 15000000, sisa: 25000000, status: 'Sebagian' },
  { id: '6', nama: 'Sri Rahayu', paket: 'Umrah Standar', tgl_daftar: '2026-01-02', total_biaya: 30000000, sudah_bayar: 10000000, sisa: 20000000, status: 'Overdue' },
  { id: '7', nama: 'Hendro Siswanto', paket: 'Umrah Eksklusif', tgl_daftar: '2026-04-15', total_biaya: 50000000, sudah_bayar: 50000000, sisa: 0, status: 'Lunas' },
  { id: '8', nama: 'Yuni Astuti', paket: 'Umrah Plus', tgl_daftar: '2026-05-18', total_biaya: 40000000, sudah_bayar: 15000000, sisa: 25000000, status: 'Sebagian' },
  { id: '9', nama: 'Bambang Supriyanto', paket: 'Umrah Standar', tgl_daftar: '2026-05-01', total_biaya: 30000000, sudah_bayar: 30000000, sisa: 0, status: 'Lunas' },
  { id: '10', nama: 'Nina Marlina', paket: 'Umrah Eksklusif', tgl_daftar: '2026-05-05', total_biaya: 50000000, sudah_bayar: 27500000, sisa: 22500000, status: 'Sebagian' },
  { id: '11', nama: 'Iwan Setiawan', paket: 'Umrah Standar', tgl_daftar: '2026-05-10', total_biaya: 30000000, sudah_bayar: 30000000, sisa: 0, status: 'Lunas' },
  { id: '12', nama: 'Lina Marlina', paket: 'Umrah Plus', tgl_daftar: '2026-06-10', total_biaya: 40000000, sudah_bayar: 0, sisa: 40000000, status: 'Pending' },
  { id: '13', nama: 'Joko Widodo', paket: 'Umrah Eksklusif', tgl_daftar: '2026-05-20', total_biaya: 50000000, sudah_bayar: 20000000, sisa: 30000000, status: 'Sebagian' },
  { id: '14', nama: 'Rina Nose', paket: 'Umrah Standar', tgl_daftar: '2026-02-25', total_biaya: 30000000, sudah_bayar: 30000000, sisa: 0, status: 'Lunas' },
  { id: '15', nama: 'Ahmad Dhani', paket: 'Umrah Plus', tgl_daftar: '2026-06-01', total_biaya: 40000000, sudah_bayar: 0, sisa: 40000000, status: 'Pending' },
  { id: '16', nama: 'Maya Sari', paket: 'Umrah Standar', tgl_daftar: '2026-03-10', total_biaya: 30000000, sudah_bayar: 15000000, sisa: 15000000, status: 'Overdue' },
];

const TREND_DATA = [
  { name: 'Jan', total: 60000000 },
  { name: 'Feb', total: 90000000 },
  { name: 'Mar', total: 75000000 },
  { name: 'Apr', total: 110000000 },
  { name: 'Mei', total: 150000000 },
  { name: 'Jun', total: 45000000 },
];

const STATUS_COLORS = {
  'Lunas': 'hsl(var(--success))',
  'Sebagian': 'hsl(var(--primary))',
  'Pending': 'hsl(var(--warning))',
  'Overdue': 'hsl(var(--destructive))'
};

const ManajemenPembayaranPage = () => {
  const [payments, setPayments] = useState(MOCK_PAYMENTS);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');
  
  // Modals state
  const [selectedJamaah, setSelectedJamaah] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    jamaahId: '', jumlah: '', tanggal: new Date().toISOString().split('T')[0], metode: 'Transfer', catatan: ''
  });

  // Derived Data & Filtering
  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const matchSearch = p.nama.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === 'Semua' || p.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [payments, search, filterStatus]);

  const stats = useMemo(() => {
    const totalJamaah = payments.length;
    const totalBayar = payments.reduce((sum, p) => sum + p.sudah_bayar, 0);
    const lunasCount = payments.filter(p => p.status === 'Lunas').length;
    const pendingCount = payments.filter(p => p.status === 'Pending' || p.status === 'Overdue').length;
    
    // Pie Data
    const statusCounts = { 'Lunas': 0, 'Sebagian': 0, 'Pending': 0, 'Overdue': 0 };
    payments.forEach(p => statusCounts[p.status]++);
    const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);

    return { totalJamaah, totalBayar, lunasCount, pendingCount, pieData };
  }, [payments]);

  // Handlers
  const handleOpenDetail = (jamaah) => {
    const schedule = getInstallmentSchedule(jamaah.paket, jamaah.tgl_daftar);
    
    // Simulate current payment status based on "sudah_bayar"
    let remainingPaid = jamaah.sudah_bayar;
    const simulatedSchedule = schedule.map(installment => {
      let status = 'Pending';
      if (remainingPaid >= installment.jumlah) {
        status = 'Lunas';
        remainingPaid -= installment.jumlah;
      } else if (remainingPaid > 0) {
        status = 'Sebagian';
        remainingPaid = 0;
      } else if (new Date(installment.tgl_jatuh_tempo) < new Date('2026-06-19')) {
        status = 'Overdue';
      }
      return { ...installment, status };
    });

    setSelectedJamaah({ ...jamaah, schedule: simulatedSchedule });
    setIsDetailOpen(true);
  };

  const handleAddPayment = () => {
    if (!formData.jamaahId || !formData.jumlah) {
      toast.error('Pilih jamaah dan masukkan jumlah pembayaran');
      return;
    }
    
    const amount = parseInt(formData.jumlah, 10);
    setPayments(prev => prev.map(p => {
      if (p.id === formData.jamaahId) {
        const newPaid = p.sudah_bayar + amount;
        const newSisa = Math.max(0, p.total_biaya - newPaid);
        let newStatus = p.status;
        if (newSisa === 0) newStatus = 'Lunas';
        else if (newPaid > 0) newStatus = 'Sebagian';
        
        return { ...p, sudah_bayar: newPaid, sisa: newSisa, status: newStatus };
      }
      return p;
    }));
    
    toast.success('Pembayaran berhasil ditambahkan');
    setIsAddPaymentOpen(false);
    setFormData({ jamaahId: '', jumlah: '', tanggal: new Date().toISOString().split('T')[0], metode: 'Transfer', catatan: '' });
  };

  return (
    <Layout>
      <Helmet><title>Manajemen Pembayaran - BOM Portal</title></Helmet>

      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Manajemen Pembayaran</h1>
          <p className="text-[hsl(var(--muted-foreground))]">Pantau transaksi masuk, cicilan jamaah, dan status kelunasan.</p>
        </div>
        <button className="bom-btn-primary" onClick={() => setIsAddPaymentOpen(true)}>
          <Plus className="w-5 h-5 mr-2" /> Tambah Pembayaran
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-slide-up">
        <div className="bom-card border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider">Total Jamaah</h3>
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><Users className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-[hsl(var(--secondary))]">{stats.totalJamaah}</p>
        </div>
        
        <div className="bom-card border-l-4 border-l-[hsl(var(--primary))]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider">Total Terkumpul</h3>
            <div className="p-2 bg-[hsl(var(--primary))]/10 rounded-lg text-[hsl(var(--primary))]"><Wallet className="w-5 h-5" /></div>
          </div>
          <p className="text-2xl font-bold text-[hsl(var(--secondary))]">{formatRp(stats.totalBayar)}</p>
        </div>

        <div className="bom-card border-l-4 border-l-[hsl(var(--success))]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider">Lunas</h3>
            <div className="p-2 bg-green-100 rounded-lg text-green-600"><FileCheck className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-[hsl(var(--secondary))]">{stats.lunasCount}</p>
        </div>

        <div className="bom-card border-l-4 border-l-[hsl(var(--destructive))]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider">Tertunda / Pending</h3>
            <div className="p-2 bg-red-100 rounded-lg text-red-600"><AlertCircle className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-[hsl(var(--secondary))]">{stats.pendingCount}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="bom-card lg:col-span-1">
          <h3 className="text-lg font-bold text-[hsl(var(--secondary))] mb-6">Distribusi Status</h3>
          <div className="h-[250px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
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
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {stats.pieData.map(entry => (
              <div key={entry.name} className="flex items-center gap-1.5 text-sm font-medium">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS[entry.name] }}></span>
                {entry.name}
              </div>
            ))}
          </div>
        </div>

        <div className="bom-card lg:col-span-2">
          <h3 className="text-lg font-bold text-[hsl(var(--secondary))] mb-6">Tren Pembayaran (2026)</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={TREND_DATA} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `${v/1000000}Jt`} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <RechartsTooltip 
                  formatter={(value) => [formatRp(value), 'Total Masuk']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={3} dot={{r: 4, fill: 'white', strokeWidth: 2}} activeDot={{r: 6, fill: 'hsl(var(--primary))'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bom-card p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="p-5 border-b border-[hsl(var(--border))] bg-[hsl(var(--accent))]/30 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <input 
              type="text" 
              placeholder="Cari jamaah..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bom-input pl-9"
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bom-input h-11 w-full md:w-40 bg-white"
            >
              <option value="Semua">Semua Status</option>
              <option value="Lunas">Lunas</option>
              <option value="Sebagian">Sebagian</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-[hsl(var(--muted))]/50 text-[hsl(var(--muted-foreground))] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">Nama Jamaah</th>
                <th className="px-6 py-4 font-bold">Paket</th>
                <th className="px-6 py-4 font-bold text-right">Total Biaya</th>
                <th className="px-6 py-4 font-bold text-right">Sudah Bayar</th>
                <th className="px-6 py-4 font-bold text-right">Sisa</th>
                <th className="px-6 py-4 font-bold text-center">Status</th>
                <th className="px-6 py-4 font-bold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {filteredPayments.map(item => (
                <tr key={item.id} className="hover:bg-[hsl(var(--accent))]/20 transition-colors">
                  <td className="px-6 py-4 font-bold text-[hsl(var(--secondary))]">{item.nama}</td>
                  <td className="px-6 py-4 text-sm font-medium">{item.paket}</td>
                  <td className="px-6 py-4 text-sm font-medium text-right">{formatRp(item.total_biaya)}</td>
                  <td className="px-6 py-4 text-sm font-medium text-right text-emerald-600">{formatRp(item.sudah_bayar)}</td>
                  <td className="px-6 py-4 text-sm font-medium text-right text-red-600">{formatRp(item.sisa)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`
                      ${item.status === 'Lunas' ? 'badge-success' : 
                        item.status === 'Sebagian' ? 'badge-info' : 
                        item.status === 'Pending' ? 'badge-warning' : 'badge-danger'}
                    `}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleOpenDetail(item)}
                      className="text-xs font-bold text-[hsl(var(--primary))] hover:text-[hsl(var(--primary-foreground))] bg-[hsl(var(--primary))]/10 hover:bg-[hsl(var(--primary))] px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-[hsl(var(--muted-foreground))]">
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
              <div className="p-6 border-b border-[hsl(var(--border))] bg-[hsl(var(--secondary))] text-white">
                <DialogTitle className="text-xl font-serif text-[#D4AF37] mb-1">Detail Pembayaran Jamaah</DialogTitle>
                <p className="text-sm text-white/70">ID Transaksi: TRX-{selectedJamaah.id.padStart(4, '0')}-2026</p>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Summary Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 bg-[hsl(var(--muted))]/50 rounded-2xl">
                    <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1">Nama</p>
                    <p className="font-bold text-sm truncate">{selectedJamaah.nama}</p>
                  </div>
                  <div className="p-4 bg-[hsl(var(--muted))]/50 rounded-2xl">
                    <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1">Paket</p>
                    <p className="font-bold text-sm truncate">{selectedJamaah.paket}</p>
                  </div>
                  <div className="p-4 bg-[hsl(var(--muted))]/50 rounded-2xl">
                    <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1">Total Biaya</p>
                    <p className="font-bold text-sm text-[hsl(var(--primary))] truncate">{formatRp(selectedJamaah.total_biaya)}</p>
                  </div>
                  <div className="p-4 bg-[hsl(var(--muted))]/50 rounded-2xl">
                    <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1">Sisa Tagihan</p>
                    <p className="font-bold text-sm text-red-600 truncate">{formatRp(selectedJamaah.sisa)}</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-bold text-[hsl(var(--secondary))]">Progress Pelunasan</span>
                    <span className="text-sm font-bold text-[hsl(var(--primary))]">
                      {Math.round((selectedJamaah.sudah_bayar / selectedJamaah.total_biaya) * 100)}%
                    </span>
                  </div>
                  <div className="h-3 w-full bg-[hsl(var(--muted))] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[hsl(var(--primary))] transition-all duration-1000"
                      style={{ width: `${(selectedJamaah.sudah_bayar / selectedJamaah.total_biaya) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Installment Table */}
                <div>
                  <h4 className="font-bold text-[hsl(var(--secondary))] mb-3">Jadwal Cicilan</h4>
                  <div className="border border-[hsl(var(--border))] rounded-2xl overflow-hidden">
                    <table className="w-full text-left whitespace-nowrap text-sm">
                      <thead className="bg-[hsl(var(--muted))]/50 text-[hsl(var(--muted-foreground))]">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Tipe</th>
                          <th className="px-4 py-3 font-semibold text-right">Jumlah</th>
                          <th className="px-4 py-3 font-semibold">Jatuh Tempo</th>
                          <th className="px-4 py-3 font-semibold text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[hsl(var(--border))]">
                        {selectedJamaah.schedule.map((item, idx) => (
                          <tr key={idx} className={item.status === 'Lunas' ? 'bg-green-50/30' : ''}>
                            <td className="px-4 py-3 font-medium">{item.tipe}</td>
                            <td className="px-4 py-3 text-right font-medium">{formatRp(item.jumlah)}</td>
                            <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">
                              {new Date(item.tgl_jatuh_tempo).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {item.status === 'Lunas' ? (
                                <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs"><CheckCircle2 className="w-3.5 h-3.5" /> Lunas</span>
                              ) : item.status === 'Overdue' ? (
                                <span className="text-red-600 font-bold text-xs">Jatuh Tempo</span>
                              ) : item.status === 'Sebagian' ? (
                                <span className="text-blue-600 font-bold text-xs">Parsial</span>
                              ) : (
                                <span className="text-amber-600 font-bold text-xs">Menunggu</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <DialogFooter className="p-6 border-t border-[hsl(var(--border))] bg-gray-50 flex sm:justify-end">
                <button className="bom-btn-outline" onClick={() => setIsDetailOpen(false)}>Tutup</button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Add Payment */}
      <Dialog open={isAddPaymentOpen} onOpenChange={setIsAddPaymentOpen}>
        <DialogContent className="sm:max-w-md bg-white border-0 shadow-2xl rounded-3xl p-0 overflow-hidden">
          <DialogHeader className="p-6 border-b border-[hsl(var(--border))] bg-[hsl(var(--accent))]/20">
            <DialogTitle className="text-xl font-serif text-[hsl(var(--secondary))]">Catat Pembayaran Baru</DialogTitle>
          </DialogHeader>
          <div className="p-6 space-y-4">
            <div>
              <label className="bom-label">Pilih Jamaah <span className="text-red-500">*</span></label>
              <select 
                className="bom-input"
                value={formData.jamaahId}
                onChange={e => setFormData({...formData, jamaahId: e.target.value})}
              >
                <option value="" disabled>-- Pilih Jamaah (Yang belum lunas) --</option>
                {payments.filter(p => p.status !== 'Lunas').map(p => (
                  <option key={p.id} value={p.id}>{p.nama} - Sisa {formatRp(p.sisa)}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="bom-label">Jumlah Pembayaran (Rp) <span className="text-red-500">*</span></label>
              <input 
                type="number" 
                className="bom-input font-mono" 
                placeholder="Contoh: 5000000"
                value={formData.jumlah}
                onChange={e => setFormData({...formData, jumlah: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="bom-label">Tanggal <span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  className="bom-input" 
                  value={formData.tanggal}
                  onChange={e => setFormData({...formData, tanggal: e.target.value})}
                />
              </div>
              <div>
                <label className="bom-label">Metode</label>
                <select 
                  className="bom-input"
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
              <label className="bom-label">Catatan</label>
              <textarea 
                className="bom-input min-h-[80px] resize-none" 
                placeholder="Catatan tambahan..."
                value={formData.catatan}
                onChange={e => setFormData({...formData, catatan: e.target.value})}
              ></textarea>
            </div>
          </div>
          <DialogFooter className="p-6 border-t border-[hsl(var(--border))] bg-gray-50 flex gap-2 sm:justify-end">
            <button className="bom-btn-outline" onClick={() => setIsAddPaymentOpen(false)}>Batal</button>
            <button className="bom-btn-primary" onClick={handleAddPayment}>Simpan Transaksi</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </Layout>
  );
};

export default ManajemenPembayaranPage;