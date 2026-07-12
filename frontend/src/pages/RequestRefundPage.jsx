import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import FilterBar from '@/components/FilterBar.jsx';
import DataTable from '@/components/DataTable.jsx';
import DashboardCardComponent from '@/components/DashboardCardComponent.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Clock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0);

const RequestRefundPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    jamaah_id: '',
    alasan: '',
    nama_rekening_tujuan: '',
    no_rekening_tujuan: '',
    nama_bank_tujuan: '',
    visa_sudah_diterbitkan: false
  });
  const [jamaahList, setJamaahList] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = pb.authStore.token;
      // Fetch refund requests via custom API
      const res = await fetch('/api/refund/list', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const refunds = res.ok ? await res.json() : { items: [] };

      // Fetch jamaah list
      const jamaahs = await pb.collection('nwh_jamaah').getFullList({ $autoCancel: false });
      
      setData(refunds.items || []);
      setJamaahList(jamaahs);
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengambil data refund');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectedJamaahObj = jamaahList.find(j => j.id === formData.jamaah_id);

  // Frontend Live Calculation Preview Matching Backend Engine
  const getRefundPreview = () => {
    if (!formData.jamaah_id) return null;
    const j = selectedJamaahObj;
    if (!j) return null;

    const terbayar = j.total_terbayar || 0;
    if (terbayar <= 1000000) {
      return { jumlah: 0, persentase: 0, alasan: 'Total pembayaran ≤ Rp 1.000.000 — 100% hangus sesuai kebijakan' };
    }
    if (formData.visa_sudah_diterbitkan) {
      return { jumlah: 0, persentase: 0, alasan: 'Visa sudah diterbitkan — tidak ada pengembalian' };
    }

    const tglBerangkat = j.tanggal_keberangkatan ? new Date(j.tanggal_keberangkatan) : null;
    const tglRequest = new Date();
    let hariSebelumBerangkat = null;
    if (tglBerangkat) {
      const msPerDay = 1000 * 60 * 60 * 24;
      hariSebelumBerangkat = Math.floor((tglBerangkat - tglRequest) / msPerDay);
    }

    if (hariSebelumBerangkat === null || hariSebelumBerangkat > 30) {
      let potongan = Math.round(terbayar * 0.1);
      let alasan = `Potongan admin 10% (Rp ${formatRp(potongan)})`;
      
      if (j.status_logistik === 'Sudah Diambil') {
        potongan += 1500000;
        alasan += ' + Biaya Logistik (Rp 1.500.000)';
      }
      
      let jumlah = terbayar - potongan;
      if (jumlah < 0) jumlah = 0;
      
      return { jumlah, persentase: Math.round((jumlah / terbayar) * 100), alasan: `Pembatalan > 30 hari: ${alasan}.` };
    }
    if (hariSebelumBerangkat >= 15) {
      return { jumlah: Math.round(terbayar * 0.5), persentase: 50, alasan: `Pembatalan ${hariSebelumBerangkat} hari sebelum keberangkatan (dikembalikan 50%)` };
    }
    return { jumlah: Math.round(terbayar * 0.25), persentase: 25, alasan: `Pembatalan ${hariSebelumBerangkat} hari sebelum keberangkatan (dikembalikan 25%)` };
  };

  const preview = getRefundPreview();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = pb.authStore.token;
      const res = await fetch('/api/refund/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          jamaah_id: formData.jamaah_id,
          alasan: formData.alasan,
          visa_sudah_diterbitkan: formData.visa_sudah_diterbitkan,
          nama_rekening_tujuan: formData.nama_rekening_tujuan,
          no_rekening_tujuan: formData.no_rekening_tujuan,
          nama_bank_tujuan: formData.nama_bank_tujuan,
          tanggal_keberangkatan: selectedJamaahObj?.tanggal_keberangkatan || null
        })
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || 'Gagal mengajukan refund');
      }

      if (result.status === 'Ditolak Otomatis') {
        toast.error(`Pengajuan Ditolak Otomatis: ${result.fraud_check?.notes || ''}`);
      } else {
        toast.success(result.message || 'Request refund berhasil diajukan');
      }
      setIsModalOpen(false);
      setFormData({
        jamaah_id: '',
        alasan: '',
        nama_rekening_tujuan: '',
        no_rekening_tujuan: '',
        nama_bank_tujuan: '',
        visa_sudah_diterbitkan: false
      });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Gagal mengajukan refund');
    }
  };

  const filteredData = data.filter(item => {
    const namaJamaah = item.nama_jamaah || '';
    const matchSearch = namaJamaah.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter ? item.status === statusFilter : true;
    return matchSearch && matchStatus;
  });

  const stats = {
    pending: data.filter(d => ['Pending', 'Menunggu Review'].includes(d.status)).length,
    disetujui: data.filter(d => ['Disetujui', 'Selesai'].includes(d.status)).length,
    ditolak: data.filter(d => ['Ditolak', 'Ditolak Otomatis'].includes(d.status)).length,
  };

  const chartData = [
    { name: 'Pending', value: stats.pending, color: '#F59E0B' },
    { name: 'Disetujui', value: stats.disetujui, color: '#10B981' },
    { name: 'Ditolak', value: stats.ditolak, color: '#EF4444' },
  ].filter(d => d.value > 0);

  const columns = [
    { 
      header: 'Tanggal Request', 
      render: (row) => new Date(row.tanggal_request || row.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    },
    { 
      header: 'Jamaah', 
      render: (row) => (
        <div>
          <div className="font-semibold text-gray-900">{row.nama_jamaah || 'Tidak Diketahui'}</div>
          <div className="text-xs text-gray-500">{row.paket_jamaah || ''}</div>
        </div>
      )
    },
    { 
      header: 'Kalkulasi Refund', 
      render: (row) => (
        <div>
          <span className="font-mono font-bold text-gray-800">{formatRp(row.jumlah)}</span>
          <div className="text-[10px] text-gray-500">Dari {formatRp(row.total_terbayar)} ({row.persentase_refund}%)</div>
        </div>
      )
    },
    {
      header: 'Verifikasi Anti-Fraud',
      render: (row) => (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
          row.fraud_check_passed === 1 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {row.fraud_check_passed === 1 ? 'Lolos (Strict Name Match)' : 'Gagal Verifikasi'}
        </span>
      )
    },
    {
      header: 'SLA Deadline',
      render: (row) => {
        if (!row.sla_deadline) return '-';
        const deadline = new Date(row.sla_deadline);
        const today = new Date();
        const diffTime = deadline - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const isOverdue = diffDays < 0;
        
        return (
          <div className="flex flex-col">
            <span className={`text-xs ${isOverdue ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
              {deadline.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <span className="text-[10px] text-gray-400">
              {isOverdue ? 'Overdue!' : `${diffDays} hari tersisa`}
            </span>
          </div>
        );
      }
    },
    { 
      header: 'Status', 
      accessor: 'status',
      render: (row) => (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
          ['Disetujui', 'Selesai'].includes(row.status) ? 'bg-emerald-100 text-emerald-700' : 
          ['Ditolak', 'Ditolak Otomatis'].includes(row.status) ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
        }`}>
          {row.status || 'Pending'}
        </span>
      )
    }
  ];

  return (
    <Layout>
      <Helmet><title>Request Refund - NWH Portal</title></Helmet>
      
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Pengajuan Refund</h1>
        <p className="text-gray-600">Kelola pengajuan pembatalan dan kalkulasi pengembalian dana otomatis dengan SLA 30 Hari Kerja.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8 animate-slide-up">
        {/* KPI Cards */}
        <DashboardCardComponent title="Pending Review" value={stats.pending} icon={Clock} variant="blue" />
        <DashboardCardComponent title="Disetujui" value={stats.disetujui} icon={CheckCircle2} variant="green" />
        <DashboardCardComponent title="Ditolak" value={stats.ditolak} icon={XCircle} variant="red" />

        {/* Chart */}
        <div className="bg-white p-6 rounded-3xl border border-[hsl(var(--border))] shadow-sm flex items-center justify-center min-h-[200px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '12px'}} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400">Belum ada data refund</p>
          )}
        </div>
      </div>

      <FilterBar 
        searchPlaceholder="Cari nama jamaah..."
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          {
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { label: 'Semua Status', value: '' },
              { label: 'Menunggu Review', value: 'Menunggu Review' },
              { label: 'Disetujui', value: 'Disetujui' },
              { label: 'Ditolak', value: 'Ditolak' },
              { label: 'Ditolak Otomatis', value: 'Ditolak Otomatis' },
            ]
          }
        ]}
        actionButton={
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <button className="bom-btn-primary w-full md:w-auto text-sm bg-blue-500 text-white hover:bg-blue-600">
                <Plus className="w-4 h-4 mr-2" /> Ajukan Refund
              </button>
            </DialogTrigger>
            <DialogContent className="bg-white rounded-3xl max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-serif text-gray-900">Form Request Refund</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                <div>
                  <label className="bom-label font-semibold">Pilih Jamaah (Pembatalan)</label>
                  <select 
                    required 
                    value={formData.jamaah_id} 
                    onChange={e=>setFormData({...formData, jamaah_id: e.target.value})} 
                    className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900"
                  >
                    <option value="">Pilih Jamaah...</option>
                    {jamaahList.map(j => (
                      <option key={j.id} value={j.id}>
                        {j.nama} (Terbayar: {formatRp(j.total_terbayar || 0)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-lg">
                  <input
                    type="checkbox"
                    id="visa"
                    checked={formData.visa_sudah_diterbitkan}
                    onChange={e=>setFormData({...formData, visa_sudah_diterbitkan: e.target.checked})}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor="visa" className="text-xs text-gray-700 font-semibold cursor-pointer">
                    Visa perjalanan sudah diterbitkan
                  </label>
                </div>

                {/* Live Preview Box */}
                {preview && (
                  <div className="bg-blue-50/50 border border-blue-200 p-4 rounded-xl space-y-2">
                    <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider">Estimasi Hasil Kalkulasi</h4>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-mono font-bold text-blue-700">{formatRp(preview.jumlah)}</span>
                      <span className="text-xs text-blue-500">({preview.persentase}% Refund)</span>
                    </div>
                    <p className="text-xs text-blue-600 leading-normal">{preview.alasan}</p>
                    <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" /> SLA Penyelesaian: 30 Hari Kerja
                    </div>
                  </div>
                )}

                {/* Section Rekening Refund */}
                <div className="border-t border-gray-100 pt-4 space-y-4">
                  <h4 className="text-sm font-bold text-gray-800">Detail Rekening Pengembalian</h4>
                  
                  <div className="bg-amber-50 text-amber-800 p-3 rounded-lg text-xs leading-normal flex items-start gap-2 border border-amber-100">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                    <span><strong>Ketentuan Keamanan:</strong> Atas nama rekening tujuan harus cocok dengan atas nama pada profil kemitraan agen Anda untuk verifikasi anti-fraud.</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="bom-label text-xs">Nama Bank</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Contoh: BSI"
                        value={formData.nama_bank_tujuan} 
                        onChange={e=>setFormData({...formData, nama_bank_tujuan: e.target.value})} 
                        className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900" 
                      />
                    </div>
                    <div>
                      <label className="bom-label text-xs">Nomor Rekening</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Contoh: 709122..."
                        value={formData.no_rekening_tujuan} 
                        onChange={e=>setFormData({...formData, no_rekening_tujuan: e.target.value})} 
                        className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="bom-label text-xs">Nama Atas Nama Rekening</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="Wajib sama dengan atas nama agen"
                      value={formData.nama_rekening_tujuan} 
                      onChange={e=>setFormData({...formData, nama_rekening_tujuan: e.target.value})} 
                      className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900" 
                    />
                  </div>
                </div>

                <div>
                  <label className="bom-label font-semibold">Alasan Pembatalan</label>
                  <textarea 
                    required 
                    rows="3" 
                    value={formData.alasan} 
                    onChange={e=>setFormData({...formData, alasan: e.target.value})} 
                    className="bom-input w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 h-20 resize-none"
                    placeholder="Contoh: Batal berangkat karena alasan kesehatan..."
                  ></textarea>
                </div>
                <button type="submit" className="w-full bom-btn-primary py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-semibold">
                  Submit Pengajuan Refund
                </button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="mt-6">
        <DataTable 
          columns={columns}
          data={filteredData}
          loading={loading}
          emptyMessage="Belum ada pengajuan refund"
        />
      </div>
    </Layout>
  );
};

export default RequestRefundPage;