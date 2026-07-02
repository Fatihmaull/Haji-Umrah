import React, { useState } from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import StatCard from '@/pages/ModernUI/components/StatCard.jsx';
import { Button } from '@/components/ui/button';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { Users, TrendingUp, RefreshCw, Coins as HandCoins, ArrowUpRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const AnalyticsPage = () => {
  const [filter, setFilter] = useState('3m');

  const salesData = [
    { name: 'Jan', sales: 400 },
    { name: 'Feb', sales: 300 },
    { name: 'Mar', sales: 550 },
    { name: 'Apr', sales: 450 },
    { name: 'May', sales: 700 },
    { name: 'Jun', sales: 650 },
  ];

  const packetData = [
    { name: 'VIP', value: 15 },
    { name: 'Plus', value: 30 },
    { name: 'Reguler', value: 45 },
    { name: 'Ekonomi', value: 10 },
  ];
  const COLORS = ['#F2B705', '#064E3B', '#001F35', '#6B7280'];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Smart Analytics</h2>
          <p className="text-[hsl(var(--text-secondary))] text-sm">Insight performa bisnis & marketing.</p>
        </div>
        <div className="flex gap-2">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="h-10 px-3 bg-white border border-[hsl(var(--border-light))] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[hsl(var(--gold))]/40"
          >
            <option value="1m">1 Bulan Terakhir</option>
            <option value="3m">3 Bulan Terakhir</option>
            <option value="6m">6 Bulan Terakhir</option>
            <option value="1y">1 Tahun Terakhir</option>
          </select>
          <Button className="bg-[hsl(var(--navy-primary))] shadow-md">Export Report</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard title="Total Jamaah Aktif" value="142" icon={Users} trend={12} />
        <StatCard title="Conversion Rate" value="34.5%" icon={RefreshCw} trend={5} />
        <StatCard title="Average Ticket Size" value="Rp 32M" icon={HandCoins} trend={-2} />
        <StatCard title="Customer LTV" value="Rp 45M" icon={TrendingUp} trend={8} />
      </div>

      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 mb-6">
        <ArrowUpRight className="w-5 h-5 shrink-0" />
        <p className="text-sm font-medium">Penjualan naik 15% dibanding bulan lalu. Momentum yang baik untuk push iklan paket VIP.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ModernCard className="lg:col-span-2">
          <h3 className="text-lg font-bold mb-6">Trend Penjualan Bulanan</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--navy-primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--navy-primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border-light))" />
                <XAxis dataKey="name" fontSize={12} stroke="hsl(var(--text-secondary))" />
                <YAxis fontSize={12} stroke="hsl(var(--text-secondary))" />
                <Tooltip />
                <Area type="monotone" dataKey="sales" stroke="hsl(var(--navy-primary))" fillOpacity={1} fill="url(#colorSales)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ModernCard>

        <ModernCard className="lg:col-span-1">
          <h3 className="text-lg font-bold mb-6">Distribusi Paket Populer</h3>
          <div className="h-[250px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={packetData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                  {packetData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `${val}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {packetData.map((entry, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i]}}></div>
                  <span className="text-[hsl(var(--text-secondary))]">{entry.name}</span>
                </div>
                <span className="font-semibold">{entry.value}%</span>
              </div>
            ))}
          </div>
        </ModernCard>
      </div>
    </Layout>
  );
};

export default AnalyticsPage;