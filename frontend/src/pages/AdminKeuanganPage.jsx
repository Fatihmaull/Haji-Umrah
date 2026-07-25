import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { 
  TrendingUp, TrendingDown, DollarSign, Wallet, FileText, ArrowUpRight, ArrowDownRight, 
  Calendar, Building, Percent, RefreshCw, Layers, ShieldCheck
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell
} from 'recharts';
import { toast } from 'sonner';

const formatRp = (value) => {
  return new Intl.NumberFormat('id-ID', { 
    style: 'currency', 
    currency: 'IDR', 
    minimumFractionDigits: 0 
  }).format(value || 0);
};

const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6'];

const AdminKeuanganPage = () => {
  const [payments, setPayments] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Stats
  const [stats, setStats] = useState({
    totalInflow: 0,
    totalOutflow: 0,
    netProfit: 0,
    receivables: 0,
    commissionPaid: 0,
    refundPaid: 0,
    pendingPayments: 0,
    pendingRefunds: 0,
    pendingCommissions: 0
  });

  const [monthlyFlowData, setMonthlyFlowData] = useState([]);
  const [paymentMethodData, setPaymentMethodData] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [pendingApprovalsList, setPendingApprovalsList] = useState([]);
  const [approvalFilter, setApprovalFilter] = useState('Semua');

  const fetchFinancialData = async () => {
    setLoading(true);
    try {
      // 1. Fetch verified/all payments
      // expand jamaah_id supaya tabel "Validasi Pembayaran Pending" bisa
      // menampilkan NAMA jamaah, bukan UUID mentah (render-nya memang sudah
      // membaca p.expand.jamaah_id.nama, tapi expand-nya tidak pernah diminta).
      const paymentList = await pb.collection('nwh_pembayaran').getFullList({
        sort: '-created',
        expand: 'jamaah_id',
        $autoCancel: false
      });
      setPayments(paymentList);

      // 2. Fetch commissions
      const commList = await pb.collection('nwh_komisi').getFullList({
        sort: '-created',
        $autoCancel: false
      });
      setCommissions(commList);

      // 3. Fetch invoices
      let invoiceList = [];
      try {
        invoiceList = await pb.collection('nwh_invoice').getFullList({
          $autoCancel: false
        });
      } catch (err) {
        console.warn('nwh_invoice collection not available');
      }
      setInvoices(invoiceList);

      // 4. Fetch refund requests via API
      let refundList = [];
      try {
        const res = await fetch('/api/refund/list', {
          headers: { 'Authorization': `Bearer ${pb.authStore.token}` }
        });
        if (res.ok) {
          const data = await res.json();
          refundList = data.items || [];
        }
      } catch (err) {
        console.error('Failed to fetch refunds:', err);
      }
      setRefunds(refundList);

      // 5. Fetch pengajuan pencairan komisi (nwh_komisi_pencairan_history via API).
      // Ini BEDA dari komisi yang "belum dicairkan": ini adalah pengajuan yang
      // benar-benar disubmit agen dan menunggu diproses admin. Notifikasi
      // "antrean perlu diproses" + tombol "Proses Komisi" harus mengacu ke SINI,
      // bukan ke total komisi earned -- kalau tidak, notifikasi muncul padahal
      // tidak ada pengajuan apa pun untuk diproses (tombolnya mengarah ke halaman
      // yang kosong).
      let pencairanRequests = [];
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/pencairan/all`, {
          headers: { 'Authorization': `Bearer ${pb.authStore.token}` }
        });
        if (res.ok) pencairanRequests = await res.json();
      } catch (err) {
        console.error('Failed to fetch pencairan requests:', err);
      }

      // --- CALCULATE STATS ---
      // Revenue Inflow: uang yang benar-benar sudah masuk.
      // CATATAN: sebelumnya filter ini memakai status 'Terverifikasi'/'Selesai'
      // yang TIDAK PERNAH dipakai sistem -- status nwh_pembayaran yang valid
      // adalah 'Lunas' | 'Sebagian' | 'Pending' | 'Overdue'. Akibatnya
      // approvedPayments selalu kosong dan Total Pendapatan, grafik arus kas,
      // serta Saluran Pembayaran selalu menampilkan Rp 0 walau pembayaran
      // sudah masuk. 'Sebagian' ikut dihitung karena dananya memang sudah
      // diterima, hanya belum melunasi seluruh tagihan.
      const LUNAS_STATUSES = ['Lunas', 'Sebagian', 'Terverifikasi', 'Selesai'];
      const approvedPayments = paymentList.filter(p => LUNAS_STATUSES.includes(p.status));
      const totalInflow = approvedPayments.reduce((sum, p) => sum + (p.jumlah || 0), 0);
      
      const pendingList = paymentList.filter(p => p.status === 'pending' || p.status === 'Pending');
      const totalPendingPayments = pendingList.reduce((sum, p) => sum + (p.jumlah || 0), 0);
      setPendingApprovalsList(pendingList);

      // Outflow 1: Commission paid out (status_pencairan = 'Dicairkan')
      const paidCommissions = commList.filter(c => c.status_pencairan === 'Dicairkan');
      const totalCommPaid = paidCommissions.reduce((sum, c) => sum + (c.nominal_komisi || 0), 0);
      // "Antrean perlu diproses" = pengajuan pencairan yang MENUNGGU persetujuan
      // admin (status 'Menunggu'), bukan total komisi yang belum dicairkan.
      const pendingCommissions = (pencairanRequests || [])
        .filter(r => r.status === 'Menunggu')
        .reduce((sum, r) => sum + (r.nominal_komisi || r.jumlah || 0), 0);

      // Outflow 2: Approved refunds (status = 'Disetujui')
      const approvedRefunds = refundList.filter(r => r.status === 'Disetujui');
      const totalRefundPaid = approvedRefunds.reduce((sum, r) => sum + (r.jumlah || 0), 0);
      const pendingRefunds = refundList.filter(r => r.status === 'Menunggu Review').reduce((sum, r) => sum + (r.jumlah || 0), 0);

      const totalOutflow = totalCommPaid + totalRefundPaid;
      const netProfit = totalInflow - totalOutflow;

      // Accounts Receivable (Piutang): total_tagihan - dibayar (for unpaid invoices)
      const totalReceivables = invoiceList
        .filter(i => i.status !== 'paid' && i.status !== 'Lunas')
        .reduce((sum, i) => sum + ((i.total_tagihan || 0) - (i.dibayar || 0)), 0);

      setStats({
        totalInflow,
        totalOutflow,
        netProfit,
        receivables: totalReceivables,
        commissionPaid: totalCommPaid,
        refundPaid: totalRefundPaid,
        pendingPayments: totalPendingPayments,
        pendingRefunds,
        pendingCommissions
      });

      // --- MONTHLY DATA FOR CHARTS ---
      // Generate last 6 months data
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const monthlyMap = {};

      // Initialize last 6 months
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        monthlyMap[key] = {
          name: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
          inflow: 0,
          outflow: 0,
          profit: 0
        };
      }

      // Add inflows
      approvedPayments.forEach(p => {
        const dateStr = p.tanggal_pembayaran || p.created;
        if (!dateStr) return;
        const key = dateStr.slice(0, 7); // YYYY-MM
        if (monthlyMap[key]) {
          monthlyMap[key].inflow += p.jumlah || 0;
        }
      });

      // Add outflows (commissions)
      paidCommissions.forEach(c => {
        const dateStr = c.tanggal_pencairan || c.created;
        if (!dateStr) return;
        const key = dateStr.slice(0, 7);
        if (monthlyMap[key]) {
          monthlyMap[key].outflow += c.nominal_komisi || 0;
        }
      });

      // Add outflows (refunds)
      approvedRefunds.forEach(r => {
        const dateStr = r.tanggal_diproses || r.created_at || r.created;
        if (!dateStr) return;
        const key = dateStr.slice(0, 7);
        if (monthlyMap[key]) {
          monthlyMap[key].outflow += r.jumlah || 0;
        }
      });

      // Calculate profit per month
      Object.keys(monthlyMap).forEach(k => {
        monthlyMap[k].profit = monthlyMap[k].inflow - monthlyMap[k].outflow;
      });

      setMonthlyFlowData(Object.values(monthlyMap));

      // --- PAYMENT METHODS PIE CHART ---
      const methods = {};
      approvedPayments.forEach(p => {
        const m = p.metode || 'Transfer';
        methods[m] = (methods[m] || 0) + (p.jumlah || 0);
      });
      setPaymentMethodData(Object.keys(methods).map(k => ({
        name: k,
        value: methods[k]
      })));

      // --- RECENT TRANSACTIONS ---
      const combined = [];
      
      approvedPayments.forEach(p => {
        combined.push({
          id: p.id,
          type: 'inflow',
          title: `Pembayaran Jamaah`,
          subtitle: p.metode || 'Transfer',
          amount: p.jumlah,
          date: p.tanggal_pembayaran || p.created,
          status: 'Selesai'
        });
      });

      paidCommissions.forEach(c => {
        combined.push({
          id: c.id,
          type: 'outflow_comm',
          title: `Pencairan Komisi Agen`,
          subtitle: c.nama_agent || 'Agen',
          amount: c.nominal_komisi,
          date: c.tanggal_pencairan || c.created,
          status: 'Selesai'
        });
      });

      approvedRefunds.forEach(r => {
        combined.push({
          id: r.id,
          type: 'outflow_refund',
          title: `Refund Pembatalan`,
          subtitle: r.nama_jamaah || 'Jamaah',
          amount: r.jumlah,
          date: r.tanggal_diproses || r.created_at || r.created,
          status: 'Selesai'
        });
      });

      // Sort by date desc
      combined.sort((a, b) => new Date(b.date) - new Date(a.date));
      setRecentTransactions(combined.slice(0, 7));

    } catch (err) {
      console.error(err);
      toast.error('Gagal mengambil data keuangan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancialData();
  }, []);

  return (
    <AdminLayout>
      <Helmet><title>Dashboard Keuangan Perusahaan - BOM</title></Helmet>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-serif text-[hsl(var(--secondary))]">Keuangan Perusahaan</h1>
          <p className="text-gray-500 text-sm">Pemantauan arus kas masuk, pengeluaran komisi/refund, piutang, dan profitabilitas bisnis.</p>
        </div>
        <button 
          onClick={fetchFinancialData} 
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl bg-white hover:bg-gray-50 text-gray-700 font-medium transition-colors text-sm shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-100 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : (
        <>
          {/* KPI CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Total Inflow */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
              <div className="absolute right-4 top-4 w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500">
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Pendapatan (Inflow)</p>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{formatRp(stats.totalInflow)}</h3>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-2">
                <span className="font-semibold text-emerald-600">Pending:</span> {formatRp(stats.pendingPayments)}
              </div>
            </div>

            {/* Total Outflow */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
              <div className="absolute right-4 top-4 w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500">
                <TrendingDown className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Pengeluaran (Outflow)</p>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{formatRp(stats.totalOutflow)}</h3>
              <div className="flex items-center gap-3 text-xs text-gray-500 mt-2">
                <div><span className="font-semibold text-red-500">Komisi:</span> {formatRp(stats.commissionPaid)}</div>
                <div><span className="font-semibold text-red-500">Refund:</span> {formatRp(stats.refundPaid)}</div>
              </div>
            </div>

            {/* Net Profit */}
            <div className="bg-gradient-to-br from-[hsl(var(--secondary))] to-slate-800 text-white p-6 rounded-3xl shadow-md relative overflow-hidden group">
              <div className="absolute right-4 top-4 w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-[hsl(var(--primary))]">
                <DollarSign className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-white/60 uppercase tracking-wider mb-2">Kas Bersih (Net Profit)</p>
              <h3 className="text-2xl font-bold mb-1 text-[hsl(var(--primary))]">{formatRp(stats.netProfit)}</h3>
              <div className="flex items-center gap-1.5 text-xs text-white/70 mt-2">
                <span className="font-semibold text-white">Kas saat ini terkelola di sistem</span>
              </div>
            </div>

            {/* Accounts Receivable (Piutang) */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
              <div className="absolute right-4 top-4 w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500">
                <Wallet className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Piutang (Receivables)</p>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{formatRp(stats.receivables)}</h3>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-2">
                <span className="font-semibold text-blue-600">Dari tagihan invoice tertunda</span>
              </div>
            </div>
          </div>

          {/* Pending / Queue Alerts */}
          {(stats.pendingRefunds > 0 || stats.pendingCommissions > 0) && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
                <span className="text-sm font-medium">
                  Ada antrean pencairan/refund tertunda yang perlu diproses:
                  {stats.pendingCommissions > 0 && ` Komisi pending ${formatRp(stats.pendingCommissions)}`}
                  {stats.pendingRefunds > 0 && ` | Refund pending ${formatRp(stats.pendingRefunds)}`}
                </span>
              </div>
              <div className="flex gap-2">
                {stats.pendingRefunds > 0 && (
                  <a href="/admin/refund" className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors">
                    Proses Refund
                  </a>
                )}
                {stats.pendingCommissions > 0 && (
                  <a href="/admin/komisi-laporan" className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors">
                    Proses Komisi
                  </a>
                )}
              </div>
            </div>
          )}

          {/* APPROVAL WIDGET */}
          {pendingApprovalsList.length > 0 && (
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm mb-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Validasi Pembayaran Pending</h3>
                  <p className="text-xs text-gray-500">Daftar pembayaran jamaah yang menunggu verifikasi Finance</p>
                </div>
                <div className="flex gap-2 mt-4 sm:mt-0">
                  {['Semua', '1x24 Jam', '2x24 Jam', '7 Hari'].map(filter => (
                    <button
                      key={filter}
                      onClick={() => setApprovalFilter(filter)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${approvalFilter === filter ? 'bg-[hsl(var(--primary))] text-black' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead className="bg-gray-50 text-gray-700 font-semibold border-b text-xs uppercase tracking-wider">
                    <tr>
                      <th className="p-4">Tanggal</th>
                      <th className="p-4">Jamaah</th>
                      <th className="p-4">Nominal</th>
                      <th className="p-4">Bank Tujuan</th>
                      <th className="p-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-gray-600 text-sm">
                    {pendingApprovalsList
                      .filter(p => {
                        if (approvalFilter === 'Semua') return true;
                        const pDate = new Date(p.tanggal_pembayaran || p.created).getTime();
                        const now = new Date().getTime();
                        const diffHours = (now - pDate) / (1000 * 60 * 60);
                        if (approvalFilter === '1x24 Jam') return diffHours <= 24;
                        if (approvalFilter === '2x24 Jam') return diffHours <= 48;
                        if (approvalFilter === '7 Hari') return diffHours <= 24 * 7;
                        return true;
                      })
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50/50">
                          <td className="p-4">{new Date(p.tanggal_pembayaran || p.created).toLocaleDateString('id-ID')}</td>
                          <td className="p-4 font-medium text-gray-900">{p.expand?.jamaah_id?.nama || p.jamaah_id}</td>
                          <td className="p-4 font-bold text-blue-600">{formatRp(p.jumlah)}</td>
                          <td className="p-4">{p.bank_tujuan || '-'}</td>
                          <td className="p-4 text-center">
                            <a href="/admin/jamaah" className="text-[hsl(var(--primary))] hover:underline font-semibold text-xs">
                              Review & Verifikasi
                            </a>
                          </td>
                        </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CHARTS CONTAINER */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Monthly Trend Area Chart */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm lg:col-span-2 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Arus Kas Perusahaan (6 Bulan Terakhir)</h3>
                  <p className="text-xs text-gray-500">Perbandingan per bulan antara pendapatan masuk dengan biaya keluar</p>
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyFlowData}>
                    <defs>
                      <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorOutflow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                    <YAxis 
                      stroke="#9CA3AF" 
                      fontSize={11} 
                      tickLine={false} 
                      tickFormatter={(v) => `Rp ${v >= 1e9 ? (v/1e9).toFixed(1) + 'M' : v >= 1e6 ? (v/1e6).toFixed(0) + 'Jt' : v}`} 
                    />
                    <Tooltip 
                      formatter={(value) => [formatRp(value), '']}
                      contentStyle={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    <Area name="Pendapatan (Inflow)" type="monotone" dataKey="inflow" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorInflow)" />
                    <Area name="Biaya Komisi/Refund (Outflow)" type="monotone" dataKey="outflow" stroke="#EF4444" strokeWidth={3} fillOpacity={1} fill="url(#colorOutflow)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pie Chart: Revenue breakdown by Payment Method */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Saluran Pembayaran</h3>
                <p className="text-xs text-gray-500 mb-6">Sumber dana masuk berdasarkan metode transaksi</p>
              </div>
              <div className="h-56 relative flex items-center justify-center">
                {paymentMethodData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={paymentMethodData}
                        cx="50%"
                        cy="50%"
                        innerRadius="60%"
                        outerRadius="80%"
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {paymentMethodData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatRp(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <span className="text-sm text-gray-400">Tidak ada data metode pembayaran</span>
                )}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 justify-center">
                {paymentMethodData.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-xs text-gray-600">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span>{item.name}: <strong>{formatRp(item.value)}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* LOWER GRID: TRANSACTIONS & REVENUE SPLIT */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* General Ledger Table */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm lg:col-span-2">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Buku Kas (Arus Kas Terbaru)</h3>
                  <p className="text-xs text-gray-500">Mutasi keuangan terverifikasi di dalam sistem</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[500px]">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase font-semibold">
                      <th className="pb-3 font-medium">Transaksi</th>
                      <th className="pb-3 font-medium">Metode/Target</th>
                      <th className="pb-3 font-medium">Tanggal</th>
                      <th className="pb-3 font-medium text-right">Nominal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {recentTransactions.map((tx, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              tx.type === 'inflow' 
                                ? 'bg-emerald-50 text-emerald-600' 
                                : tx.type === 'outflow_comm' 
                                  ? 'bg-amber-50 text-amber-600' 
                                  : 'bg-red-50 text-red-600'
                            }`}>
                              {tx.type === 'inflow' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                            </div>
                            <div>
                              <span className="font-bold text-gray-800 block">{tx.title}</span>
                              <span className="text-xs text-gray-400">ID: {tx.id.slice(0, 8)}...</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 text-gray-500 font-medium">{tx.subtitle}</td>
                        <td className="py-4 text-gray-400 text-xs font-semibold">
                          {tx.date ? new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                        </td>
                        <td className={`py-4 text-right font-bold ${tx.type === 'inflow' ? 'text-emerald-600' : 'text-red-500'}`}>
                          {tx.type === 'inflow' ? '+' : '-'} {formatRp(tx.amount)}
                        </td>
                      </tr>
                    ))}
                    {recentTransactions.length === 0 && (
                      <tr>
                        <td colSpan="4" className="py-8 text-center text-gray-400">Belum ada mutasi keuangan terverifikasi</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Budget & Target Card */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Distribusi Margin & SLA</h3>
                <p className="text-xs text-gray-500 mb-6">Analisis pembagian keuntungan kotor dan performa operasional</p>
              </div>

              <div className="space-y-6 flex-1">
                {/* Commission vs Inflow split progress bar */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-gray-700 mb-2">
                    <span>Komisi dari Omset ({stats.totalInflow > 0 ? ((stats.commissionPaid / stats.totalInflow) * 100).toFixed(1) : 0}%)</span>
                    <span>{formatRp(stats.commissionPaid)}</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-500 h-full transition-all duration-500" 
                      style={{ width: `${stats.totalInflow > 0 ? Math.min(100, (stats.commissionPaid / stats.totalInflow) * 100) : 0}%` }}
                    />
                  </div>
                </div>

                {/* Refund vs Inflow split progress bar */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-gray-700 mb-2">
                    <span>Refund Dikeluarkan ({stats.totalInflow > 0 ? ((stats.refundPaid / stats.totalInflow) * 100).toFixed(1) : 0}%)</span>
                    <span>{formatRp(stats.refundPaid)}</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-red-500 h-full transition-all duration-500" 
                      style={{ width: `${stats.totalInflow > 0 ? Math.min(100, (stats.refundPaid / stats.totalInflow) * 100) : 0}%` }}
                    />
                  </div>
                </div>

                {/* Net Margin split progress bar */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-gray-700 mb-2">
                    <span>Margin Bersih / Profit Margin ({stats.totalInflow > 0 ? ((stats.netProfit / stats.totalInflow) * 100).toFixed(1) : 0}%)</span>
                    <span>{formatRp(stats.netProfit)}</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-500" 
                      style={{ width: `${stats.totalInflow > 0 ? Math.min(100, (stats.netProfit / stats.totalInflow) * 100) : 0}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100 text-xs text-gray-400">
                <p className="leading-relaxed">
                  * Margin dihitung secara kotor berdasarkan pendapatan terverifikasi dikurangi pencairan komisi resmi yang sudah dicairkan kepada mitra agen dan pemenuhan refund.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminKeuanganPage;
