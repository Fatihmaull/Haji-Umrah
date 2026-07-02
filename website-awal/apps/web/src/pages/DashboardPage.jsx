import React from 'react';
import AppLayout from '@/components/AppLayout.jsx';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Users, DollarSign, Trophy } from 'lucide-react';

const DashboardPage = () => {
  const { currentUser } = useAuth();

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-poppins font-bold text-[hsl(var(--secondary))]">Dashboard Agen</h1>
        <p className="text-[hsl(var(--muted-foreground))] mt-2">Ringkasan performa kemitraan Anda.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Total Jamaah</p>
            <p className="text-2xl font-bold font-poppins">0</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Total Omzet</p>
            <p className="text-2xl font-bold font-poppins">Rp 0</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[hsl(var(--primary))]/10 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-[hsl(var(--primary))]" />
          </div>
          <div>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Tier Saat Ini</p>
            <p className="text-2xl font-bold font-poppins">Tier 1</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <h2 className="text-xl font-poppins font-semibold mb-2">Selamat Datang di Portal Agen</h2>
        <p className="text-[hsl(var(--muted-foreground))]">Gunakan menu di sebelah kiri untuk mengelola jamaah, penjualan, dan komisi Anda.</p>
      </div>
    </AppLayout>
  );
};

export default DashboardPage;