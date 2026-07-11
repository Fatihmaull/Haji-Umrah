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
import { Plus, Users, Target, PhoneForwarded, CheckCircle2 } from 'lucide-react';
import useAgentId from '@/hooks/useAgentId.js';

const ProspekAkadPage = () => {
  const { agentId, loading: agentLoading } = useAgentId();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ nama: '', email: '', telepon: '', paket: '', catatan: '', status: 'Prospek baru' });
  const [packages, setPackages] = useState([]);

  const fetchData = async () => {
    if (agentLoading) return;
    setLoading(true);
    try {
      const user = pb.authStore.model;
      const isAdmin = ['admin', 'super_admin', 'operasional', 'finance'].includes(user?.role);
      const filter = isAdmin ? '' : (agentId ? `agen_id = "${agentId}"` : 'id = "none"');

      const records = await pb.collection('prospek_akad').getFullList({
        filter,
        sort: '-created',
        $autoCancel: false
      });
      setData(records);
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengambil data prospek');
    } finally {
      setLoading(false);
    }
  };

  const fetchPackages = async () => {
    try {
      const records = await pb.collection('nwh_paket').getFullList({
        sort: 'nama',
        $autoCancel: false
      });
      const activePakets = records.filter(p => p.status !== 'suspended' && p.status !== 'nonactive');
      setPackages(activePakets);
    } catch (err) {
      console.error('Gagal mengambil data paket:', err);
    }
  };

  useEffect(() => {
    if (!agentLoading) {
      fetchData();
      fetchPackages();
    }
  }, [agentId, agentLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await pb.collection('prospek_akad').create({
        ...formData,
        agen_id: agentId || pb.authStore.model?.id
      }, { $autoCancel: false });
      toast.success('Prospek berhasil ditambahkan');
      setIsModalOpen(false);
      setFormData({ nama: '', email: '', telepon: '', paket: '', catatan: '', status: 'Prospek baru' });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Gagal menyimpan prospek');
    }
  };

  const filteredData = data.filter(item => {
    const matchSearch = (item.nama || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter ? item.status === statusFilter : true;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: data.length,
    baru: data.filter(d => d.status === 'Prospek baru' || d.status === 'Prospek').length,
    followUp: data.filter(d => d.status === 'Follow-up').length,
    akad: data.filter(d => d.status === 'Akad').length,
  };

  const chartData = [
    { name: 'Prospek Baru', value: stats.baru, color: '#A855F7' },
    { name: 'Follow-up', value: stats.followUp, color: '#D8B4FE' },
    { name: 'Akad', value: stats.akad, color: '#7E22CE' },
  ].filter(d => d.value > 0);

  const columns = [
    { header: 'Nama Jamaah', accessor: 'nama', render: (row) => <div className="font-semibold">{row.nama}</div> },
    { header: 'Telepon', accessor: 'telepon' },
    { header: 'Paket Diminati', accessor: 'paket' },
    { 
      header: 'Status', 
      accessor: 'status',
      render: (row) => (
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
          row.status === 'Akad' ? 'bg-emerald-100 text-emerald-700' :
          row.status === 'Batal' ? 'bg-red-100 text-red-700' :
          'bg-purple-100 text-purple-700'
        }`}>
          {row.status}
        </span>
      )
    },
    { 
      header: 'Tgl Follow-up', 
      accessor: 'tgl_follow_up',
      render: (row) => row.tgl_follow_up ? new Date(row.tgl_follow_up).toLocaleDateString('id-ID') : '-'
    },
    { 
      header: 'Aksi', 
      render: () => <button className="text-[hsl(var(--primary))] font-semibold text-sm hover:underline" onClick={() => toast("Fitur edit segera hadir")}>Edit Status</button> 
    }
  ];

  return (
    <Layout>
      <Helmet><title>Prospek Akad - BOM</title></Helmet>
      
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Manajemen Prospek Akad</h1>
        <p className="text-[hsl(var(--muted-foreground))]">Pantau dan kelola pipeline calon jamaah Anda.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8 animate-slide-up">
        {/* KPI Cards */}
        <DashboardCardComponent title="Total Prospek" value={stats.total} icon={Users} variant="purple" />
        <DashboardCardComponent title="Prospek Baru" value={stats.baru} icon={Target} variant="purple" />
        <DashboardCardComponent title="Perlu Follow-up" value={stats.followUp} icon={PhoneForwarded} variant="purple" />
        <DashboardCardComponent title="Berhasil Akad" value={stats.akad} icon={CheckCircle2} variant="purple" />

        {/* Chart */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-[hsl(var(--border))] shadow-sm flex items-center justify-center min-h-[250px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={chartData} innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                  {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '12px'}} />
                <Legend verticalAlign="middle" align="right" layout="vertical" />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[hsl(var(--muted-foreground))]">Belum ada data visual</p>
          )}
        </div>
      </div>

      <FilterBar 
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          {
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { label: 'Semua Status', value: '' },
              { label: 'Prospek Baru', value: 'Prospek baru' },
              { label: 'Follow-up', value: 'Follow-up' },
              { label: 'Akad', value: 'Akad' },
            ]
          }
        ]}
        actionButton={
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <button className="bom-btn-primary w-full md:w-auto text-sm">
                <Plus className="w-4 h-4 mr-2" /> Tambah Prospek
              </button>
            </DialogTrigger>
            <DialogContent className="bg-white rounded-3xl max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl font-serif text-[hsl(var(--secondary))]">Tambah Prospek Baru</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <label className="bom-label">Nama Lengkap *</label>
                  <input type="text" required value={formData.nama} onChange={e=>setFormData({...formData, nama: e.target.value})} className="bom-input" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="bom-label">Telepon/WA (Opsional)</label>
                    <input type="tel" value={formData.telepon} onChange={e=>setFormData({...formData, telepon: e.target.value})} className="bom-input" />
                  </div>
                  <div>
                    <label className="bom-label">Paket Diminati (Opsional)</label>
                    <select 
                      value={formData.paket} 
                      onChange={e=>setFormData({...formData, paket: e.target.value})} 
                      className="bom-input bg-white"
                    >
                      <option value="">Pilih Paket...</option>
                      {packages.map(p => (
                        <option key={p.id} value={p.nama_paket || p.nama}>{p.nama_paket || p.nama}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="bom-label">Catatan Awal (Opsional)</label>
                  <textarea rows="3" value={formData.catatan} onChange={e=>setFormData({...formData, catatan: e.target.value})} className="bom-input h-auto resize-none"></textarea>
                </div>
                <button type="submit" className="w-full bom-btn-primary">Simpan Prospek</button>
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
          emptyMessage="Belum ada data prospek"
        />
      </div>
    </Layout>
  );
};

export default ProspekAkadPage;