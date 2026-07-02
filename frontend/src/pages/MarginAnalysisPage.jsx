import React from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import ModernTable from '@/pages/ModernUI/components/ModernTable.jsx';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

const MarginAnalysisPage = () => {
  const marginData = [
    { paket: 'VIP', harga: 45000000, biaya: 32000000, profit: 13000000, margin: 28.8 },
    { paket: 'Plus', harga: 35000000, biaya: 28000000, profit: 7000000, margin: 20.0 },
    { paket: 'Reguler', harga: 28000000, biaya: 24000000, profit: 4000000, margin: 14.2 },
    { paket: 'Ekonomi', harga: 24000000, biaya: 22000000, profit: 2000000, margin: 8.3 },
  ];

  const columns = [
    { header: 'Nama Paket', cell: (r) => <span className="font-semibold">{r.paket}</span> },
    { header: 'Harga Jual', cell: (r) => formatCurrency(r.harga) },
    { header: 'Total Biaya', cell: (r) => formatCurrency(r.biaya) },
    { header: 'Net Profit', cell: (r) => <span className="font-bold text-[hsl(var(--navy-primary))]">{formatCurrency(r.profit)}</span> },
    { header: 'Margin (%)', cell: (r) => (
      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
        r.margin > 20 ? 'bg-emerald-100 text-emerald-700' : 
        r.margin > 10 ? 'bg-amber-100 text-amber-700' : 
        'bg-rose-100 text-rose-700'
      }`}>
        {r.margin}%
      </span>
    )}
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Profit Margin Analysis</h2>
          <p className="text-[hsl(var(--text-secondary))] text-sm">Evaluasi profitabilitas setiap paket layanan.</p>
        </div>
      </div>

      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center gap-3 mb-6">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p className="text-sm font-medium">Rekomendasi: Paket Umrah Ekonomi memiliki margin terendah (8.3%). Pertimbangkan untuk menaikkan harga atau mengurangi biaya komponen.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <ModernCard className="lg:col-span-1">
          <h3 className="text-lg font-bold mb-6">Perbandingan Margin (%)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marginData} layout="vertical" margin={{top: 0, right: 30, left: 0, bottom: 0}}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border-light))" />
                <XAxis type="number" fontSize={12} stroke="hsl(var(--text-secondary))" />
                <YAxis dataKey="paket" type="category" fontSize={12} stroke="hsl(var(--text-secondary))" />
                <Tooltip />
                <Bar dataKey="margin" fill="hsl(var(--emerald-dark))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ModernCard>
        <ModernCard className="lg:col-span-2">
          <h3 className="text-lg font-bold mb-4">Detail Pricing & Costing</h3>
          <ModernTable columns={columns} data={marginData} />
        </ModernCard>
      </div>
    </Layout>
  );
};

export default MarginAnalysisPage;