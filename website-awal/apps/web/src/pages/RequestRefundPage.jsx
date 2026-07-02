import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import FilterBar from '@/components/FilterBar.jsx';
import DataTable from '@/components/DataTable.jsx';
import DashboardCardComponent from '@/components/DashboardCardComponent.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Clock, CheckCircle2, XCircle } from 'lucide-react';

const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value || 0);

const RequestRefundPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ jamaah_id: '', jumlah: 0, alasan: '' });
  const [jamaahList, setJamaahList] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [refunds, jamaahs] = await Promise.all([
        pb.collection('refund_requests').getFullList({ expand: 'jamaah_id', sort: '-created', $autoCancel: false }),
        pb.collection('nwh_jamaah').getFullList({ $autoCancel: false })
      ]);
      setData(refunds);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = pb.authStore.model;
      await pb.collection('refund_requests').create({
        ...formData,
        agen_id: user.id,
        tanggal_request: new Date().toISOString()
      }, { $autoCancel: false });
      toast.success('Request refund berhasil diajukan');
      setIsModalOpen(false);
      setFormData({ jamaah_id: '', jumlah: 0, alasan: '' });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengajukan refund');
    }
  };

  const filteredData = data.filter(item => {
    const matchSearch = (item.expand?.jamaah_id?.nama || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter ? item.status === statusFilter : true;
    return matchSearch && matchStatus;
  });

  const stats = {
    pending: data.filter(d => d.status === 'Pending').length,
    disetujui: data.filter(d => d.status === 'Disetujui').length,
    ditolak: data.filter(d => d.status === 'Ditolak').length,
  };

  const chartData = [
    { name: 'Pending', value: stats.pending, color: '#F472B6' },
    { name: 'Disetujui', value: stats.disetujui, color: '#DB2777' },
    { name: 'Ditolak', value: stats.ditolak, color: '#9D174D' },
  ].filter(d => d.value > 0);

  const columns = [
    { 
      header: 'Tanggal Request', 
      render: (row) => new Date(row.tanggal_request || row.created).toLocaleDateString('id-ID')
    },
    { 
      header: 'Jamaah', 
      render: (row) => <div className="font-semibold">{row.expand?.jamaah_id?.nama || 'Unknown'}</div> 
    },
    { 
      header: 'Nominal Refund', 
      render: (row) => <span className="font-mono font-bold text-[hsl(var(--secondary))]">{formatRp(row.jumlah)}</span>
    },
    { 
      header: 'Status', 
      accessor: 'status',
      render: (row) => (
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
          row.status === 'Disetujui' || row.status === 'Selesai' ? 'bg-emerald-100 text-emerald-700' : 
          row.status === 'Ditolak' ? 'bg-red-100 text-red-700' : 'bg-pink-100 text-pink-700'
        }`}>
          {row.status || 'Pending'}
        </span>
      )
    },
    { 
      header: 'Aksi', 
      render: () => <button className="text-[hsl(var(--card-pink-icon))] font-semibold text-sm hover:underline" onClick={() => toast("Detail Refund")}>Detail</button> 
    }
  ];

  return (
    <Layout>
      <Helmet><title>Request Refund - BOM</title></Helmet>
      
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Pengajuan Refund</h1>
        <p className="text-[hsl(var(--muted-foreground))]">Kelola pengajuan pembatalan dan pengembalian dana jamaah.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8 animate-slide-up">
        {/* KPI Cards */}
        <DashboardCardComponent title="Pending Review" value={stats.pending} icon={Clock} variant="pink" />
        <DashboardCardComponent title="Disetujui" value={stats.disetujui} icon={CheckCircle2} variant="pink" />
        <DashboardCardComponent title="Ditolak" value={stats.ditolak} icon={XCircle} variant="pink" />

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
            <p className="text-[hsl(var(--muted-foreground))]">Belum ada data refund</p>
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
              { label: 'Pending', value: 'Pending' },
              { label: 'Disetujui', value: 'Disetujui' },
              { label: 'Ditolak', value: 'Ditolak' },
            ]
          }
        ]}
        actionButton={
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <button className="bom-btn-primary w-full md:w-auto text-sm bg-[hsl(var(--card-pink-icon))] hover:brightness-110">
                <Plus className="w-4 h-4 mr-2" /> Ajukan Refund
              </button>
            </DialogTrigger>
            <DialogContent className="bg-white rounded-3xl max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl font-serif text-[hsl(var(--secondary))]">Form Request Refund</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                <div>
                  <label className="bom-label">Pilih Jamaah (Pembatalan)</label>
                  <select 
                    required 
                    value={formData.jamaah_id} 
                    onChange={e=>setFormData({...formData, jamaah_id: e.target.value})} 
                    className="bom-input"
                  >
                    <option value="">Pilih Jamaah...</option>
                    {jamaahList.map(j => <option key={j.id} value={j.id}>{j.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="bom-label">Nominal Pengembalian</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] font-medium">Rp</span>
                    <input 
                      type="number" 
                      required 
                      value={formData.jumlah} 
                      onChange={e=>setFormData({...formData, jumlah: Number(e.target.value)})} 
                      className="bom-input pl-12 font-mono" 
                    />
                  </div>
                </div>
                <div>
                  <label className="bom-label">Alasan Refund</label>
                  <textarea 
                    required 
                    rows="3" 
                    value={formData.alasan} 
                    onChange={e=>setFormData({...formData, alasan: e.target.value})} 
                    className="bom-input h-auto resize-none"
                    placeholder="Contoh: Batal berangkat karena alasan kesehatan..."
                  ></textarea>
                </div>
                <button type="submit" className="w-full bom-btn-primary py-3 bg-[hsl(var(--card-pink-icon))] hover:brightness-110">Submit Pengajuan</button>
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