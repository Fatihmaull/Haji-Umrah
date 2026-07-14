import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import FilterBar from '@/components/FilterBar.jsx';
import DataTable from '@/components/DataTable.jsx';
import DashboardCardComponent from '@/components/DashboardCardComponent.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { toast } from 'sonner';
import { MapPin, Globe, Clock, Users } from 'lucide-react';

const KunjunganSitePage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/analytics/visit`);
      if (res.ok) {
        const records = await res.json();
        setData(records);
      }
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengambil data kunjungan website');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredData = data.filter(item => {
    const ip = item.ip_address || '';
    const kota = item.kota || '';
    return ip.toLowerCase().includes(search.toLowerCase()) || kota.toLowerCase().includes(search.toLowerCase());
  });

  const columns = [
    { 
      header: 'Waktu', 
      accessor: 'waktu',
      render: (row) => new Date(row.waktu).toLocaleString('id-ID', {day: 'numeric', month:'short', year:'numeric', hour: '2-digit', minute: '2-digit'})
    },
    { 
      header: 'IP Address', 
      render: (row) => <div className="font-semibold font-mono">{row.ip_address || 'Unknown'}</div> 
    },
    { header: 'Halaman', accessor: 'halaman' },
    { 
      header: 'Lokasi', 
      render: (row) => <span>{row.kota}, {row.negara}</span> 
    }
  ];

  // Group by date for chart
  const visitsByDate = data.reduce((acc, curr) => {
    const date = new Date(curr.waktu).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.keys(visitsByDate).slice(0, 7).reverse().map(date => ({
    name: date,
    kunjungan: visitsByDate[date]
  }));

  const uniqueVisitors = new Set(data.map(d => d.ip_address)).size;

  return (
    <AdminLayout>
      <Helmet><title>Statistik Pengunjung Website - BOM</title></Helmet>

      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Statistik Pengunjung Website</h1>
        <p className="text-[hsl(var(--muted-foreground))]">Laporan realtime kunjungan berdasarkan IP Address pengunjung.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8 animate-slide-up">
        <div className="lg:col-span-1 space-y-6">
          <DashboardCardComponent
            title="Total Halaman Dikunjungi"
            value={data.length}
            icon={Globe}
            variant="blue"
            description="Sepanjang waktu"
          />
          <DashboardCardComponent
            title="Pengunjung Unik"
            value={uniqueVisitors}
            icon={Users}
            variant="emerald"
            description="Berdasarkan IP unik"
          />
        </div>

        <div className="lg:col-span-3 bg-white p-6 rounded-3xl border border-[hsl(var(--border))] shadow-sm min-h-[300px]">
          <h3 className="text-lg font-bold text-[hsl(var(--secondary))] mb-6">Tren Kunjungan Harian</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <RechartsTooltip cursor={{fill: '#f5f5f5'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Bar dataKey="kunjungan" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <FilterBar 
        searchPlaceholder="Cari berdasarkan IP atau Kota..."
        searchValue={search}
        onSearchChange={setSearch}
      />

      <div className="mt-6">
        <DataTable 
          columns={columns}
          data={filteredData}
          loading={loading}
          emptyMessage="Belum ada log kunjungan website"
        />
      </div>
    </AdminLayout>
  );
};

export default KunjunganSitePage;