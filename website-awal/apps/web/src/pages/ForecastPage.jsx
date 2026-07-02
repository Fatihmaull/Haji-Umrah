import React, { useState } from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import StatCard from '@/pages/ModernUI/components/StatCard.jsx';
import { Button } from '@/components/ui/button';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const ForecastPage = () => {
  const [scenario, setScenario] = useState('realistis');

  // Dummy Forecast Data
  const baseData = [
    { month: 'Jan', in: 120, out: 80 },
    { month: 'Feb', in: 150, out: 90 },
    { month: 'Mar', in: 90, out: 110 }, // Warning case
    { month: 'Apr', in: 200, out: 100 },
    { month: 'May', in: 250, out: 120 },
    { month: 'Jun', in: 300, out: 150 },
  ];

  const getMultiplier = () => {
    if (scenario === 'optimis') return { in: 1.2, out: 0.9 };
    if (scenario === 'pesimis') return { in: 0.8, out: 1.1 };
    return { in: 1, out: 1 };
  };

  const data = baseData.map(d => {
    const m = getMultiplier();
    const inflow = d.in * m.in * 1000000;
    const outflow = d.out * m.out * 1000000;
    return {
      month: d.month,
      Pemasukan: inflow,
      Pengeluaran: outflow,
      NetCash: inflow - outflow
    };
  });

  const totalIn = data.reduce((a, b) => a + b.Pemasukan, 0);
  const totalOut = data.reduce((a, b) => a + b.Pengeluaran, 0);
  const netCash = totalIn - totalOut;

  const hasNegativeMonth = data.some(d => d.NetCash < 0);

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Cashflow Forecast</h2>
          <p className="text-[hsl(var(--text-secondary))] text-sm">Prediksi arus kas 6 bulan ke depan.</p>
        </div>
        <div className="flex bg-[hsl(var(--bg-light))] border border-[hsl(var(--border-light))] rounded-xl p-1">
          {['pesimis', 'realistis', 'optimis'].map(s => (
            <button
              key={s}
              onClick={() => setScenario(s)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${scenario === s ? 'bg-white shadow-sm text-[hsl(var(--navy-primary))]' : 'text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--text-primary))]'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {hasNegativeMonth && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl flex items-center gap-3 mb-6">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">Peringatan: Terdapat potensi arus kas negatif pada prediksi di atas. Pertimbangkan untuk merevisi pengeluaran.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard title="Proyeksi Pemasukan" value={formatCurrency(totalIn)} className="border-l-4 border-l-[hsl(var(--ui-success))]" />
        <StatCard title="Proyeksi Pengeluaran" value={formatCurrency(totalOut)} className="border-l-4 border-l-[hsl(var(--ui-danger))]" />
        <StatCard title="Proyeksi Net Cash" value={formatCurrency(netCash)} className={`border-l-4 ${netCash > 0 ? 'border-l-[hsl(var(--navy-primary))]' : 'border-l-rose-500'}`} />
      </div>

      <ModernCard className="mb-6">
        <h3 className="text-lg font-bold mb-6">Trend Arus Kas (Net Cash)</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border-light))" />
              <XAxis dataKey="month" fontSize={12} stroke="hsl(var(--text-secondary))" />
              <YAxis fontSize={12} stroke="hsl(var(--text-secondary))" tickFormatter={(v) => `Rp ${v/1000000}M`} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Line type="monotone" dataKey="NetCash" stroke="hsl(var(--navy-primary))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ModernCard>

      <ModernCard>
        <h3 className="text-lg font-bold mb-6">Pemasukan vs Pengeluaran per Bulan</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border-light))" />
              <XAxis dataKey="month" fontSize={12} stroke="hsl(var(--text-secondary))" />
              <YAxis fontSize={12} stroke="hsl(var(--text-secondary))" tickFormatter={(v) => `Rp ${v/1000000}M`} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="Pemasukan" fill="hsl(var(--ui-success))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Pengeluaran" fill="hsl(var(--ui-danger))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ModernCard>
    </Layout>
  );
};

export default ForecastPage;