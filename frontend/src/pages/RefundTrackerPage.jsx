import React from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import StatCard from '@/pages/ModernUI/components/StatCard.jsx';
import ModernTable from '@/pages/ModernUI/components/ModernTable.jsx';
import { AlertTriangle, RefreshCcw } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

const RefundTrackerPage = () => {
  const refundData = [
    { nama: 'Bapak Ilham', amount: 20000000, reason: 'Kesehatan', status: 'Diproses', date: '2026-06-10' },
    { nama: 'Ibu Ratna', amount: 5000000, reason: 'Perubahan Pikiran', status: 'Selesai', date: '2026-06-05' },
  ];

  const reasonData = [
    { name: 'Kesehatan', value: 45 },
    { name: 'Finansial', value: 25 },
    { name: 'Perubahan Pikiran', value: 20 },
    { name: 'Lainnya', value: 10 },
  ];
  const COLORS = ['#DC2626', '#F59E0B', '#2563EB', '#6B7280'];

  const columns = [
    { header: 'Tanggal', cell: (r) => r.date },
    { header: 'Nama Jamaah', cell: (r) => <span className="font-semibold">{r.nama}</span> },
    { header: 'Nominal', cell: (r) => formatCurrency(r.amount) },
    { header: 'Alasan', cell: (r) => r.reason },
    { header: 'Status', cell: (r) => <span className={`px-2 py-1 text-xs rounded-lg ${r.status === 'Selesai' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{r.status}</span> },
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Refund & Chargeback</h2>
          <p className="text-[hsl(var(--text-secondary))] text-sm">Monitoring pembatalan dan pengembalian dana.</p>
        </div>
      </div>

      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center gap-3 mb-6">
        <AlertTriangle className="w-5 h-5 shrink-0" />
        <p className="text-sm font-medium">Refund rate mencapai 5.2% bulan ini (Rata-rata industri 3%). Perlu investigasi pada proses screening awal.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard title="Total Dana Refund" value="Rp 25.000.000" icon={RefreshCcw} className="border-l-4 border-l-rose-500" />
        <StatCard title="Refund Rate" value="5.2%" trend={1.5} className="border-l-4 border-l-amber-500" />
        <ModernCard className="flex flex-col items-center justify-center p-4">
          <h4 className="text-sm font-semibold mb-2">Distribusi Alasan Refund</h4>
          <div className="h-[120px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={reasonData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value">
                  {reasonData.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ModernCard>
      </div>

      <ModernCard>
        <h3 className="text-lg font-bold mb-4">Log Transaksi Refund</h3>
        <ModernTable columns={columns} data={refundData} />
      </ModernCard>
    </Layout>
  );
};

export default RefundTrackerPage;