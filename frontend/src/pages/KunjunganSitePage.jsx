import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import FilterBar from '@/components/FilterBar.jsx';
import DataTable from '@/components/DataTable.jsx';
import DashboardCardComponent from '@/components/DashboardCardComponent.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { toast } from 'sonner';
import { MapPin, Plus, Clock, Users } from 'lucide-react';

const KunjunganSitePage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const records = await pb.collection('kunjungan_site').getFullList({
        expand: 'jamaah_id',
        sort: '-tgl_kunjungan',
        $autoCancel: false
      });
      setData(records);
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengambil data kunjungan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredData = data.filter(item => {
    const jamaahName = item.expand?.jamaah_id?.nama || '';
    return jamaahName.toLowerCase().includes(search.toLowerCase());
  });

  const columns = [
    { 
      header: 'Tanggal', 
      accessor: 'tgl_kunjungan',
      render: (row) => new Date(row.tgl_kunjungan).toLocaleDateString('id-ID', {day: 'numeric', month:'short', year:'numeric'})
    },
    { 
      header: 'Jamaah', 
      render: (row) => <div className="font-semibold">{row.expand?.jamaah_id?.nama || 'Unknown'}</div> 
    },
    { header: 'Paket', accessor: 'paket' },
    { header: 'Lokasi', accessor: 'lokasi' },
    {
      header: 'Durasi',
      render: (row) => (Number(row.durasi) ? `${Number(row.durasi)} menit` : '-')
    },
    { 
      header: 'Aksi', 
      render: () => <button className="text-[hsl(var(--primary))] font-semibold text-sm hover:underline" onClick={() => toast("Detail kunjungan")}>Lihat Detail</button> 
    }
  ];

  const chartData = [
    { name: 'Jan', kunjungan: 12 }, { name: 'Feb', kunjungan: 19 }, { name: 'Mar', kunjungan: 15 },
    { name: 'Apr', kunjungan: 22 }, { name: 'Mei', kunjungan: 28 }, { name: 'Jun', kunjungan: 10 }
  ];

  const avgDuration = data.length ? Math.round(data.reduce((a, c) => a + (Number(c.durasi) || 0), 0) / data.length) : 0;

  return (
    <Layout>
      <Helmet><title>Kunjungan Site - BOM</title></Helmet>

      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Riwayat Kunjungan Site</h1>
        <p className="text-[hsl(var(--muted-foreground))]">Dokumentasi dan laporan kunjungan tatap muka dengan calon jamaah.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8 animate-slide-up">
        <div className="lg:col-span-1 space-y-6">
          <DashboardCardComponent
            title="Total Kunjungan"
            value={data.length}
            icon={Users}
            variant="orange"
            description="Sepanjang waktu"
          />
          <DashboardCardComponent
            title="Rata-rata Durasi"
            value={`${avgDuration} menit`}
            icon={Clock}
            variant="orange"
            description="Per pertemuan"
          />
        </div>

        <div className="lg:col-span-3 bg-white p-6 rounded-3xl border border-[hsl(var(--border))] shadow-sm min-h-[300px]">
          <h3 className="text-lg font-bold text-[hsl(var(--secondary))] mb-6">Tren Kunjungan 6 Bulan Terakhir</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <RechartsTooltip cursor={{fill: '#f5f5f5'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Bar dataKey="kunjungan" fill="hsl(var(--card-orange-icon))" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <FilterBar 
        searchPlaceholder="Cari nama jamaah..."
        searchValue={search}
        onSearchChange={setSearch}
        actionButton={
          <button className="bom-btn-primary w-full md:w-auto text-sm" onClick={() => toast("Fitur tambah kunjungan segera hadir")}>
            <Plus className="w-4 h-4 mr-2" /> Log Kunjungan
          </button>
        }
      />

      <div className="mt-6">
        <DataTable 
          columns={columns}
          data={filteredData}
          loading={loading}
          emptyMessage="Belum ada log kunjungan site"
        />
      </div>
    </Layout>
  );
};

export default KunjunganSitePage;