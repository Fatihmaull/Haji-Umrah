import React from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import ModernTable from '@/pages/ModernUI/components/ModernTable.jsx';
import { formatCurrency } from '@/lib/utils';
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const LeaderboardPage = () => {
  const performers = [
    { rank: 1, name: 'Rina Wijaya', sales: 250000000, count: 12, conv: 45, comm: 12500000, trend: 'up' },
    { rank: 2, name: 'Budi Santoso', sales: 180000000, count: 8, conv: 38, comm: 9000000, trend: 'up' },
    { rank: 3, name: 'Andi Darmawan', sales: 125000000, count: 5, conv: 25, comm: 6250000, trend: 'down' },
    { rank: 4, name: 'Siti Nurhaliza', sales: 75000000, count: 3, conv: 15, comm: 3750000, trend: 'up' },
  ];

  const getRankBadge = (rank) => {
    if (rank === 1) return <div className="w-8 h-8 rounded-full bg-[hsl(var(--gold))]/20 text-[hsl(var(--gold))] flex items-center justify-center"><Trophy className="w-4 h-4"/></div>;
    if (rank === 2) return <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center"><Medal className="w-4 h-4"/></div>;
    if (rank === 3) return <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center"><Award className="w-4 h-4"/></div>;
    return <div className="w-8 h-8 rounded-full bg-[hsl(var(--bg-light))] text-[hsl(var(--text-secondary))] flex items-center justify-center font-bold text-sm">{rank}</div>;
  };

  const columns = [
    { header: 'Rank', cell: (r) => getRankBadge(r.rank) },
    { header: 'Marketing', cell: (r) => <span className="font-bold text-[hsl(var(--text-primary))]">{r.name}</span> },
    { header: 'Total Penjualan', cell: (r) => formatCurrency(r.sales) },
    { header: 'Closing (Jamaah)', cell: (r) => r.count },
    { header: 'Conv. Rate', cell: (r) => `${r.conv}%` },
    { header: 'Komisi (Rp)', cell: (r) => <span className="text-[hsl(var(--emerald-dark))] font-semibold">{formatCurrency(r.comm)}</span> },
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Leaderboard Marketing</h2>
          <p className="text-[hsl(var(--text-secondary))] text-sm">Peringkat performa sales dan marketing.</p>
        </div>
        <Button onClick={() => toast.success('Mengekspor peringkat...')} className="bg-[hsl(var(--navy-primary))] shadow-md">Export Ranking</Button>
      </div>

      <div className="bg-[hsl(var(--gold))]/10 border border-[hsl(var(--gold))]/20 text-[hsl(var(--navy-primary))] p-4 rounded-xl flex items-center gap-3 mb-6 shadow-sm">
        <TrendingUp className="w-5 h-5 shrink-0 text-[hsl(var(--gold))]" />
        <p className="text-sm font-medium">Rina Wijaya memimpin klasemen dengan Rp 250.000.000 penjualan bulan ini! Disusul Budi di posisi kedua.</p>
      </div>

      <ModernCard>
        <h3 className="text-lg font-bold mb-4">Top Performers - Bulan Ini</h3>
        <ModernTable columns={columns} data={performers} />
      </ModernCard>
    </Layout>
  );
};

export default LeaderboardPage;