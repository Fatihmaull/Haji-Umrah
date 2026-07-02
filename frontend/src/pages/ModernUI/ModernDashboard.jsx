import React, { useState } from 'react';
import ModernSidebar from './components/ModernSidebar.jsx';
import ModernHeader from './components/ModernHeader.jsx';
import WelcomeCard from './components/WelcomeCard.jsx';
import QuickActionCard from './components/QuickActionCard.jsx';
import BentoGrid from './components/BentoGrid.jsx';
import StatCard from './components/StatCard.jsx';
import ActivityTimeline from './components/ActivityTimeline.jsx';
import ModernCard from './components/ModernCard.jsx';
import ModernProgressBar from './components/ModernProgressBar.jsx';
import { Wallet, CreditCard, Users, Receipt, AlertCircle, CheckCircle2 } from 'lucide-react';

const ModernDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Dummy activities for Task 3
  const dummyActivities = [
    { type: 'payment', desc: 'Pembayaran Ahmad Fauzi (Rp 10.000.000) berhasil diverifikasi', time: '2 jam lalu' },
    { type: 'invoice', desc: 'Invoice INV-NWH-2026-0045 dibuat untuk Siti Nurhaliza', time: '4 jam lalu' },
    { type: 'user', desc: 'Jamaah baru Budi Santoso ditambahkan ke sistem', time: '1 hari lalu' },
    { type: 'commission', desc: 'Komisi marketing Rina Wijaya siap diproses (Rp 1.400.000)', time: '2 hari lalu' },
    { type: 'expense', desc: 'Pengeluaran hotel Makkah dicatat (Rp 50.000.000)', time: '3 hari lalu' },
  ];

  return (
    <div className="flex h-screen bg-[hsl(var(--bg-light))] font-sans overflow-hidden">
      <ModernSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <ModernHeader 
          toggleSidebar={() => setSidebarOpen(true)}
          title="Finance Portal PT. Nur Wisata Haramain"
          subtitle="Dashboard Keuangan Modern"
          greeting="Assalamu'alaikum, Finance Admin"
          date="Rabu, 17 Juni 2026"
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6 md:space-y-8 custom-scrollbar scroll-smooth pb-24">
          <WelcomeCard 
            greeting="Assalamu'alaikum, Finance Admin"
            subtitle="Berikut ringkasan keuangan jamaah PT. Nur Wisata Haramain hari ini."
          />
          
          <QuickActionCard />

          <BentoGrid>
            {/* Card 1 (2x1) */}
            <StatCard 
              colSpan={2}
              title="Pembayaran Masuk"
              value="Rp 125.000.000"
              icon={Wallet}
              progress={65}
              className="bg-gradient-to-br from-emerald-50/50 to-white"
            />
            {/* Card 2 (2x1) */}
            <StatCard 
              colSpan={2}
              title="Tagihan Belum Lunas"
              value="Rp 280.000.000"
              icon={CreditCard}
              progress={35}
              className="bg-gradient-to-br from-amber-50/50 to-white"
            />
            {/* Card 3 (1x1) */}
            <StatCard 
              title="Komisi Marketing"
              value="Rp 45.000.000"
              badge={{ variant: 'success', text: 'Siap Dibayar' }}
            />
            {/* Card 4 (1x1) */}
            <StatCard 
              title="Pengeluaran"
              value="Rp 85.000.000"
              trend={12}
            />
            {/* Card 5 (1x1) */}
            <StatCard 
              title="Jamaah Lunas"
              value="12 dari 35"
              icon={Users}
              progress={34}
            />
            {/* Card 6 (1x1) */}
            <StatCard 
              title="Invoice Pending"
              value="8"
              icon={Receipt}
              badge={{ variant: 'danger', text: 'Urgent' }}
            />
          </BentoGrid>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            <div className="lg:col-span-1">
              <ModernCard className="h-full">
                <h3 className="text-lg font-bold text-[hsl(var(--text-primary))] mb-6">Ringkasan Pelunasan</h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-[hsl(var(--text-secondary))] flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[hsl(var(--ui-success))]" /> Pembayaran Masuk
                      </span>
                      <span className="text-[hsl(var(--text-primary))]">65%</span>
                    </div>
                    <ModernProgressBar progress={65} />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-[hsl(var(--text-secondary))] flex items-center gap-2">
                        <Users className="w-4 h-4 text-[hsl(var(--ui-info))]" /> Jamaah Lunas
                      </span>
                      <span className="text-[hsl(var(--text-primary))]">34%</span>
                    </div>
                    {/* Hardcoding specific blue color for this instance based on requirements */}
                    <div className="h-2 w-full bg-[hsl(var(--border-light))] rounded-full overflow-hidden">
                      <div className="h-full bg-[hsl(var(--ui-info))] rounded-full transition-all duration-1000" style={{ width: '34%' }} />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-[hsl(var(--text-secondary))] flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-[hsl(var(--ui-warning))]" /> Tagihan Belum Lunas
                      </span>
                      <span className="text-[hsl(var(--text-primary))]">66%</span>
                    </div>
                    <div className="h-2 w-full bg-[hsl(var(--border-light))] rounded-full overflow-hidden">
                      <div className="h-full bg-[hsl(var(--ui-warning))] rounded-full transition-all duration-1000" style={{ width: '66%' }} />
                    </div>
                  </div>
                </div>
              </ModernCard>
            </div>
            
            <div className="lg:col-span-2">
              <ActivityTimeline activities={dummyActivities} />
            </div>
          </div>
          
        </main>
      </div>
    </div>
  );
};

export default ModernDashboard;