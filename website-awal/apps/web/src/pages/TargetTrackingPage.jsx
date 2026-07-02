import React from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import ModernBadge from '@/pages/ModernUI/components/ModernBadge.jsx';
import { Button } from '@/components/ui/button';
import { Target, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const CircularProgress = ({ value, max, color, label }) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24 mb-3">
        <svg className="w-24 h-24 transform -rotate-90">
          <circle cx="48" cy="48" r={radius} stroke="hsl(var(--border-light))" strokeWidth="8" fill="transparent" />
          <circle cx="48" cy="48" r={radius} stroke={color} strokeWidth="8" fill="transparent" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-all duration-1000 ease-out" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-bold text-lg">{Math.round(percentage)}%</span>
        </div>
      </div>
      <p className="text-sm font-medium text-[hsl(var(--text-secondary))] text-center">{label}</p>
    </div>
  );
};

const TargetTrackingPage = () => {
  const marketingData = [
    { name: 'Rina', Target: 10, Realisasi: 12 },
    { name: 'Budi', Target: 10, Realisasi: 7 },
    { name: 'Andi', Target: 8, Realisasi: 8 },
    { name: 'Siti', Target: 5, Realisasi: 2 },
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Target & Realisasi</h2>
          <p className="text-[hsl(var(--text-secondary))] text-sm">Monitoring pencapaian KPI bulanan.</p>
        </div>
        <Button className="bg-[hsl(var(--navy-primary))]"><Target className="w-4 h-4 mr-2"/> Set Target Custom</Button>
      </div>

      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-center gap-3 mb-6">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p className="text-sm font-medium">Anda 20% di bawah target jamaah bulan ini. Butuh 5 closing lagi untuk mencapai milestone.</p>
      </div>

      <ModernCard className="mb-6">
        <h3 className="text-lg font-bold mb-6">Pencapaian KPI Utama</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <CircularProgress value={850000000} max={1000000000} color="hsl(var(--ui-success))" label="Target Penjualan" />
          <CircularProgress value={20} max={25} color="hsl(var(--ui-warning))" label="Target Jamaah" />
          <CircularProgress value={45000000} max={50000000} color="hsl(var(--navy-primary))" label="Target Komisi" />
          <CircularProgress value={65} max={100} color="hsl(var(--ui-danger))" label="Persentase Pelunasan" />
        </div>
      </ModernCard>

      <ModernCard>
        <h3 className="text-lg font-bold mb-6">Kinerja per Marketing (Jamaah)</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={marketingData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border-light))" />
              <XAxis dataKey="name" fontSize={12} stroke="hsl(var(--text-secondary))" />
              <YAxis fontSize={12} stroke="hsl(var(--text-secondary))" />
              <Tooltip />
              <Legend />
              <Bar dataKey="Target" fill="hsl(var(--border-light))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Realisasi" fill="hsl(var(--gold))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ModernCard>
    </Layout>
  );
};

export default TargetTrackingPage;