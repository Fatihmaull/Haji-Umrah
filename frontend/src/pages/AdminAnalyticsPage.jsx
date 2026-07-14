import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { Users, MousePointerClick, Globe, ArrowUpRight, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import pb from '@/lib/pocketbaseClient.js';

const AdminAnalyticsPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalVisitors: 12450,
    activeAgents: 0,
    totalJamaah: 0,
    conversionRate: 0
  });

  const trafficData = [
    { name: 'Senin', visitors: 4000, pageViews: 2400 },
    { name: 'Selasa', visitors: 3000, pageViews: 1398 },
    { name: 'Rabu', visitors: 2000, pageViews: 9800 },
    { name: 'Kamis', visitors: 2780, pageViews: 3908 },
    { name: 'Jumat', visitors: 1890, pageViews: 4800 },
    { name: 'Sabtu', visitors: 2390, pageViews: 3800 },
    { name: 'Minggu', visitors: 3490, pageViews: 4300 },
  ];

  const conversionData = [
    { name: 'Jan', rate: 2.4 },
    { name: 'Feb', rate: 2.8 },
    { name: 'Mar', rate: 3.2 },
    { name: 'Apr', rate: 3.1 },
    { name: 'Mei', rate: 3.5 },
    { name: 'Jun', rate: 4.1 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const API = import.meta.env.VITE_API_URL || '';
        const [agents, jamaahs, visitRes] = await Promise.all([
          pb.collection('nwh_agents').getFullList({ $autoCancel: false }),
          pb.collection('nwh_jamaah').getFullList({ $autoCancel: false }),
          fetch(`${API}/api/analytics/visit`, { headers: { Authorization: `Bearer ${pb.authStore.token}` } })
        ]);

        // (M8) Pakai data kunjungan nyata dari nwh_site_visits, bukan angka mock 12450.
        const visits = visitRes.ok ? await visitRes.json() : [];
        const totalVisitors = Array.isArray(visits) ? visits.length : 0;

        setStats({
          totalVisitors,
          activeAgents: agents.length,
          totalJamaah: jamaahs.length,
          conversionRate: totalVisitors > 0 ? ((jamaahs.length / totalVisitors) * 100).toFixed(2) : '0.00'
        });
      } catch (err) {
        console.error("Error loading analytics data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <AdminLayout>
      <Helmet><title>Analytics & Traffic - Admin BOM</title></Helmet>

      <div className="mb-8">
        <h1 className="text-3xl font-bold font-serif text-[hsl(var(--secondary))]">Analytics & Traffic</h1>
        <p className="text-gray-500 text-sm">Pantau statistik pengunjung website dan tingkat konversi pendaftaran.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="admin-card overflow-hidden relative group">
          <div className="absolute right-4 top-4 w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500">
            <Globe className="w-6 h-6" />
          </div>
          <CardContent className="p-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Visitors</p>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.totalVisitors.toLocaleString()}</h3>
            <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium mt-2">
              <ArrowUpRight className="w-3 h-3" />
              <span>+12% dari bulan lalu</span>
            </div>
          </CardContent>
        </Card>

        <Card className="admin-card overflow-hidden relative group">
          <div className="absolute right-4 top-4 w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500">
            <Users className="w-6 h-6" />
          </div>
          <CardContent className="p-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Jamaah Mendaftar</p>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.totalJamaah}</h3>
            <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium mt-2">
              <ArrowUpRight className="w-3 h-3" />
              <span>Conversion Rate: {stats.conversionRate}%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="admin-card overflow-hidden relative group">
          <div className="absolute right-4 top-4 w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-500">
            <TrendingUp className="w-6 h-6" />
          </div>
          <CardContent className="p-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Active Agents</p>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.activeAgents}</h3>
            <div className="flex items-center gap-1 text-xs text-gray-500 font-medium mt-2">
              <span>Agen terdaftar di sistem</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-[hsl(var(--secondary))] to-slate-800 text-white overflow-hidden relative group rounded-3xl shadow-md">
          <div className="absolute right-4 top-4 w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-[hsl(var(--primary))]">
            <MousePointerClick className="w-6 h-6" />
          </div>
          <CardContent className="p-6">
            <p className="text-xs font-bold text-white/60 uppercase tracking-wider mb-2">Avg. Conversion Rate</p>
            <h3 className="text-2xl font-bold text-[hsl(var(--primary))] mb-1">{stats.conversionRate}%</h3>
            <div className="flex items-center gap-1 text-xs text-white/70 font-medium mt-2">
              <span>Traffic to Registration</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <Card className="admin-card">
          <CardHeader>
            <CardTitle className="text-lg">Traffic Pengunjung (Minggu Ini)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficData}>
                  <defs>
                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} />
                  <YAxis stroke="#9CA3AF" fontSize={11} />
                  <Tooltip />
                  <Area type="monotone" dataKey="visitors" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="admin-card">
          <CardHeader>
            <CardTitle className="text-lg">Tren Konversi (6 Bulan Terakhir)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={conversionData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} />
                  <YAxis stroke="#9CA3AF" fontSize={11} unit="%" />
                  <Tooltip />
                  <Line type="monotone" dataKey="rate" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalyticsPage;
