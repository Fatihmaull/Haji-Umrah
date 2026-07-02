import React, { useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from '@/lib/formatters';
import { useRealTimeData } from '@/hooks/useRealTimeData';
import { useAuth } from '@/contexts/AuthContext.jsx';
import pb from '@/lib/pocketbaseClient';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ArrowUpRight, ArrowDownRight, Activity, Users, Wallet, Target, CreditCard, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const SalesDashboardPage = () => {
  const { currentUser } = useAuth();
  
  const fetchDashboardData = useCallback(async () => {
    const jamaahRes = await pb.collection('nwh_jamaah').getList(1, 5, { sort: '-created', $autoCancel: false });
    
    return {
      kpis: {
        totalPenjualan: 4500000000,
        totalJamaah: 142,
        totalAkad: 120,
        totalCair: 3800000000,
        conversionRate: 68.5,
        avgTicket: 31690000
      },
      qtr: [
        { name: 'Q1', value: 1200000000, growth: 12, trend: 'up' },
        { name: 'Q2', value: 1500000000, growth: 25, trend: 'up' },
        { name: 'Q3', value: 1100000000, growth: -5, trend: 'down' },
        { name: 'Q4', value: 700000000, growth: null, trend: 'neutral' },
      ],
      target: { current: 4500000000, goal: 5000000000, daysLeft: 14 },
      paketData: [
        { name: 'Reguler', value: 65 },
        { name: 'Plus', value: 25 },
        { name: 'VIP', value: 10 },
      ],
      topAgents: [
        { name: 'Ahmad H', value: 1200000000 },
        { name: 'Siti N', value: 950000000 },
        { name: 'Budi S', value: 800000000 },
      ],
      recentTx: jamaahRes.items.map(item => ({
        id: item.id,
        nama: item.nama,
        paket: item.paket || 'Reguler',
        nominal: item.tagihan || 30000000,
        metode: 'Transfer',
        status: item.status || 'Pending',
        tanggal: item.created
      }))
    };
  }, []);

  const { data, loading } = useRealTimeData(fetchDashboardData, 5000);

  if (loading && !data) {
    return (
      <div className="space-y-6 p-scale-3">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-scale-3">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
        <Skeleton className="h-[400px] w-full rounded-xl" />
      </div>
    );
  }

  const progress = (data.target.current / data.target.goal) * 100;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div>
        <h1>Dasbor Performa Penjualan</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Assalamu'alaikum, <span className="font-semibold text-primary">{currentUser?.name || 'Agen'}</span>
        </p>
      </div>

      {/* Target vs Realisasi Banner */}
      <Card className="bg-primary text-primary-foreground border-none shadow-lg rounded-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Target className="w-48 h-48" />
        </div>
        <CardContent className="p-6 md:p-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="w-full md:w-1/2">
            <h3 className="text-xl font-medium text-primary-foreground/80 mb-2">Target vs Realisasi Q4 2026</h3>
            <div className="flex items-end gap-4">
              <span className="text-4xl md:text-5xl font-bold">{formatCurrency(data.target.current)}</span>
              <span className="text-lg text-primary-foreground/60 mb-1">/ {formatCurrency(data.target.goal)}</span>
            </div>
          </div>
          <div className="w-full md:w-1/2">
            <div className="flex justify-between text-sm mb-2 font-medium">
              <span>Sesuai Target {progress.toFixed(1)}%</span>
              <span className="text-accent">{data.target.daysLeft} Hari Tersisa</span>
            </div>
            <div className="h-4 w-full bg-primary-foreground/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <MetricCard title="Total Penjualan" value={formatCurrency(data.kpis.totalPenjualan)} icon={Wallet} trend="+12.5%" />
        <MetricCard title="Total Jamaah Terdaftar" value={data.kpis.totalJamaah} icon={Users} trend="+8" />
        <MetricCard title="Total Akad" value={data.kpis.totalAkad} icon={Activity} />
        <MetricCard title="Total Komisi Cair" value={formatCurrency(data.kpis.totalCair)} icon={CreditCard} />
        <MetricCard title="Tingkat Konversi" value={`${data.kpis.conversionRate}%`} icon={Layers} trend="+2.1%" />
        <MetricCard title="Rata-rata Nilai Transaksi" value={formatCurrency(data.kpis.avgTicket)} icon={Target} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="nwh-card">
          <CardHeader>
            <CardTitle>Berdasarkan Paket</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.paketData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {data.paketData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="nwh-card">
          <CardHeader>
            <CardTitle>Berdasarkan Agen (Top 5)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topAgents} layout="vertical" margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <div className="nwh-table-container">
        <div className="p-4 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]">
          <h3 className="font-bold">Transaksi Terbaru</h3>
        </div>
        <table className="nwh-table">
          <thead>
            <tr>
              <th>Jamaah</th>
              <th>Paket</th>
              <th>Nominal</th>
              <th>Metode Pembayaran</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.recentTx.map((tx) => (
              <tr key={tx.id} className="cursor-pointer">
                <td className="font-medium">{tx.nama}</td>
                <td>{tx.paket}</td>
                <td className="font-medium">{formatCurrency(tx.nominal)}</td>
                <td>{tx.metode}</td>
                <td>
                  <Badge variant={tx.status === 'Done' ? 'default' : 'secondary'}>
                    {tx.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, icon: Icon, trend }) => (
  <Card className="nwh-card">
    <CardContent className="p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-primary/5 text-primary rounded-xl">
          <Icon className="w-6 h-6" />
        </div>
        {trend && (
          <span className={cn(
            "flex items-center text-xs font-medium px-2 py-1 rounded-full",
            trend.startsWith('+') ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
          )}>
            {trend.startsWith('+') ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
            {trend}
          </span>
        )}
      </div>
      <p className="text-muted-foreground text-sm font-medium mb-1">{title}</p>
      <h4 className="text-2xl font-bold text-foreground">{value}</h4>
    </CardContent>
  </Card>
);

export default SalesDashboardPage;