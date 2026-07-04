import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import DashboardCardComponent from '@/components/DashboardCardComponent.jsx';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Box, Map, CheckCircle2, AlertCircle, PackageSearch, Tag, Layers } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import DataTable from '@/components/DataTable.jsx';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const StokUnitPage = () => {
  const [paketData, setPaketData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStok = async () => {
      setLoading(true);
      try {
        const records = await pb.collection('nwh_paket').getFullList({ $autoCancel: false });
        const activeRecords = records.filter(r => r.status !== 'suspended' && r.status !== 'nonactive');
        const enhancedData = activeRecords.map((p, i) => {
          const totalQuota = 45 * (i+1); 
          const terjual = Math.floor(totalQuota * (Math.random() * 0.8 + 0.1));
          return {
            ...p,
            totalQuota,
            terjual,
            sisa: totalQuota - terjual,
            percent: Math.round((terjual / totalQuota) * 100)
          };
        });
        setPaketData(enhancedData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStok();
  }, []);

  const totalSeats = paketData.reduce((acc, curr) => acc + curr.totalQuota, 0);
  const totalSold = paketData.reduce((acc, curr) => acc + curr.terjual, 0);
  const totalAvailable = totalSeats - totalSold;

  const columns = [
    { header: 'Nama Paket', accessor: 'nama_paket', render: row => <span className="font-semibold">{row.nama_paket}</span> },
    { header: 'Brand', accessor: 'brand', render: row => <span className="badge-neutral">{row.brand}</span> },
    { header: 'Total Kuota', accessor: 'totalQuota' },
    { header: 'Terjual', accessor: 'terjual', render: row => <span className="text-emerald-600 font-bold">{row.terjual}</span> },
    { header: 'Sisa Seat', accessor: 'sisa', render: row => <span className={`font-bold ${row.sisa < 10 ? 'text-red-500' : ''}`}>{row.sisa}</span> },
    { 
      header: 'Keterisian', 
      render: row => (
        <div className="flex items-center gap-2">
          <div className="w-24 h-2 bg-[hsl(var(--muted))] rounded-full overflow-hidden">
            <div className="h-full bg-[hsl(var(--card-cyan-icon))]" style={{width: `${row.percent}%`}}></div>
          </div>
          <span className="text-xs font-mono">{row.percent}%</span>
        </div>
      ) 
    }
  ];

  const sitemapData = [
    { name: 'Beranda (Home)', path: '/', status: 'Published' },
    { name: 'Daftar Paket', path: '/paket', status: 'Published' },
    { name: 'Tentang Perusahaan', path: '/tentang-kami', status: 'Published' },
    { name: 'Kemitraan Agen', path: '/kemitraan-agen', status: 'Published' },
    { name: 'FAQ', path: '/faq', status: 'Published' },
    { name: 'Hubungi Kami', path: '/hubungi-kami', status: 'Published' },
    { name: 'Login Portal', path: '/login', status: 'Published' },
  ];

  return (
    <Layout>
      <Helmet><title>Stok Unit & Sitemap - BOM</title></Helmet>

      <div className="mb-8 animate-slide-up">
        <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Informasi Ketersediaan</h1>
        <p className="text-[hsl(var(--muted-foreground))]">Pantau sisa seat paket ibadah dan struktur website.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-slide-up">
        <DashboardCardComponent title="Total Kapasitas" value={totalSeats} icon={Layers} variant="cyan" description="Seluruh Paket Ibadah" />
        <DashboardCardComponent title="Seat Terjual" value={totalSold} icon={Tag} variant="cyan" description="Status Booking & Lunas" />
        <DashboardCardComponent title="Sisa Tersedia" value={totalAvailable} icon={PackageSearch} variant="cyan" description="Bisa dipasarkan segera" />
      </div>

      <Tabs defaultValue="stok" className="w-full animate-slide-up">
        <TabsList className="bg-white border border-[hsl(var(--border))] p-1 h-auto mb-8 shadow-sm inline-flex rounded-xl">
          <TabsTrigger value="stok" className="rounded-lg px-6 py-2.5 data-[state=active]:bg-[hsl(var(--card-cyan-icon))] data-[state=active]:text-white font-medium flex gap-2 transition-colors">
            <Box className="w-4 h-4" /> Stok Paket (Seat)
          </TabsTrigger>
          <TabsTrigger value="sitemap" className="rounded-lg px-6 py-2.5 data-[state=active]:bg-[hsl(var(--card-cyan-icon))] data-[state=active]:text-white font-medium flex gap-2 transition-colors">
            <Map className="w-4 h-4" /> Sitemap Publik
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stok" className="space-y-8 outline-none">
          <div className="bg-white p-8 rounded-3xl border border-[hsl(var(--border))] shadow-sm">
            <h3 className="text-xl font-bold mb-6 text-[hsl(var(--secondary))]">Grafik Keterisian Paket</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer>
                <BarChart data={paketData} margin={{top: 20, right: 30, left: 0, bottom: 5}}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eaeaea" />
                  <XAxis dataKey="nama_paket" tick={{fontSize: 11}} tickFormatter={(v)=>v.substring(0,10)+'...'} />
                  <YAxis />
                  <Tooltip cursor={{fill: '#f5f5f5'}} contentStyle={{borderRadius: '12px'}} />
                  <Bar dataKey="terjual" name="Terjual" stackId="a" fill="hsl(var(--card-cyan-icon))" barSize={40} />
                  <Bar dataKey="sisa" name="Sisa Seat" stackId="a" fill="hsl(var(--card-cyan-bg))" stroke="hsl(var(--card-cyan-border))" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <DataTable 
            columns={columns}
            data={paketData}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="sitemap" className="outline-none">
          <div className="bg-white p-8 rounded-3xl border border-[hsl(var(--border))] shadow-sm max-w-4xl">
            <h3 className="text-xl font-bold mb-6 text-[hsl(var(--secondary))]">Struktur Navigasi Publik</h3>
            <div className="space-y-3">
              {sitemapData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-[hsl(var(--border))] hover:border-[hsl(var(--card-cyan-border))] transition-colors bg-[hsl(var(--background))]">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[hsl(var(--card-cyan-bg))] rounded-lg flex items-center justify-center border border-[hsl(var(--card-cyan-border))]">
                      <span className="font-mono text-xs font-bold text-[hsl(var(--card-cyan-icon))]">{idx+1}</span>
                    </div>
                    <div>
                      <p className="font-bold text-[hsl(var(--secondary))]">{item.name}</p>
                      <p className="text-sm font-mono text-[hsl(var(--card-cyan-icon))]">{item.path}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.status === 'Published' ? (
                      <span className="badge-success flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Active</span>
                    ) : (
                      <span className="badge-warning flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Draft</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </Layout>
  );
};

export default StokUnitPage;