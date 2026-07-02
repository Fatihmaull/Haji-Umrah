import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout.jsx';
import BentoGrid from '@/pages/ModernUI/components/BentoGrid.jsx';
import StatCard from '@/pages/ModernUI/components/StatCard.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import ModernProgressBar from '@/pages/ModernUI/components/ModernProgressBar.jsx';
import ModernEmptyState from '@/pages/ModernUI/components/ModernEmptyState.jsx';
import ModernLoadingSkeleton from '@/pages/ModernUI/components/ModernLoadingSkeleton.jsx';
import { Button } from '@/components/ui/button';
import { jamaahService, expenseService, komisiService } from '@/lib/services';
import { formatCurrency } from '@/lib/utils';
import { FileDown, Download, Wallet, ArrowDownRight, ArrowUpRight, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const LaporanPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pemasukan: 0,
    pengeluaran: 0,
    sisaTagihan: 0,
    komisi: 0,
    labaBersih: 0,
    marginLaba: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jamaah, expenses, komisi] = await Promise.all([
          jamaahService.getAll(),
          expenseService.getAll(),
          komisiService.getAll()
        ]);

        const pemasukan = jamaah.reduce((acc, curr) => acc + (curr.total_dibayar || 0), 0);
        const sisaTagihan = jamaah.reduce((acc, curr) => acc + (curr.sisa_tagihan || 0), 0);
        const pengeluaran = expenses.reduce((acc, curr) => acc + (curr.nominal || 0), 0);
        const totalKomisi = komisi.reduce((acc, curr) => acc + (curr.nominal || 0), 0);
        
        const labaBersih = pemasukan - pengeluaran - totalKomisi;
        const marginLaba = pemasukan > 0 ? Math.round((labaBersih / pemasukan) * 100) : 0;

        setStats({
          pemasukan,
          pengeluaran,
          sisaTagihan,
          komisi: totalKomisi,
          labaBersih,
          marginLaba
        });
      } catch (e) {
        toast.error('Gagal memuat laporan');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const hasData = stats.pemasukan > 0 || stats.pengeluaran > 0 || stats.sisaTagihan > 0;

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Laporan Keuangan</h2>
        <div className="flex gap-2">
          <Button variant="outline" className="border-[hsl(var(--border-light))] text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--navy-primary))]" onClick={() => toast.success('Mengekspor ke PDF...')}>
            <FileDown className="h-4 w-4 mr-2" /> Export PDF
          </Button>
          <Button variant="outline" className="border-[hsl(var(--border-light))] text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--navy-primary))]" onClick={() => toast.success('Mengekspor ke Excel...')}>
            <Download className="h-4 w-4 mr-2" /> Export Excel
          </Button>
        </div>
      </div>

      {loading ? (
        <BentoGrid><ModernLoadingSkeleton className="col-span-4" /></BentoGrid>
      ) : !hasData ? (
        <ModernCard>
          <ModernEmptyState 
            title="Belum ada transaksi" 
            description="Belum ada transaksi pada periode ini. Coba ubah filter periode atau tambahkan data pembayaran."
          />
        </ModernCard>
      ) : (
        <div className="space-y-6">
          <BentoGrid>
            <StatCard 
              colSpan={2}
              title="Estimasi Laba Bersih"
              value={formatCurrency(stats.labaBersih)}
              icon={TrendingUp}
              progress={stats.marginLaba > 0 ? stats.marginLaba : 0}
              className="bg-gradient-to-br from-[hsl(var(--navy-primary))] to-[hsl(var(--emerald-dark))] text-white border-none shadow-lg [&_h3]:text-white [&_p]:text-white/80 [&_.lucide]:text-[hsl(var(--gold))] [&_div.bg-\\[hsl\\(var\\(--bg-light\\)\\)\\]]:bg-white/10 [&_div.bg-\\[hsl\\(var\\(--bg-light\\)\\)\\]]:border-white/20"
            />
            <StatCard 
              colSpan={1}
              title="Total Pemasukan"
              value={formatCurrency(stats.pemasukan)}
              icon={ArrowDownRight}
              className="[&_.lucide]:text-[hsl(var(--ui-success))]"
            />
            <StatCard 
              colSpan={1}
              title="Total Pengeluaran"
              value={formatCurrency(stats.pengeluaran)}
              icon={ArrowUpRight}
              className="[&_.lucide]:text-[hsl(var(--ui-danger))]"
            />
            <StatCard 
              title="Piutang Berjalan"
              value={formatCurrency(stats.sisaTagihan)}
              icon={Wallet}
              badge={{ variant: 'warning', text: 'Menunggu' }}
            />
            <StatCard 
              title="Komisi Dibayar"
              value={formatCurrency(stats.komisi)}
              trend={0}
            />
          </BentoGrid>
          
          <ModernCard>
            <h3 className="text-lg font-bold text-[hsl(var(--navy-primary))] mb-6">Proporsi Keuangan</h3>
            <div className="space-y-6 max-w-2xl">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-[hsl(var(--text-secondary))]">Laba Bersih vs Pemasukan</span>
                  <span className="text-[hsl(var(--text-primary))]">{stats.marginLaba}%</span>
                </div>
                <ModernProgressBar progress={stats.marginLaba} />
              </div>
            </div>
          </ModernCard>
        </div>
      )}
    </Layout>
  );
};

export default LaporanPage;