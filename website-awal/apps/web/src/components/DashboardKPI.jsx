import React, { useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';
import { formatRupiah } from '@/lib/utils';
import { 
  Users, UserCheck, UserMinus, CreditCard, 
  FileWarning, FileText, BadgeCheck, Wallet, 
  TrendingDown, TrendingUp, AlertTriangle
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const DashboardKPI = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [kpi, setKpi] = useState({
    totalJamaah: 0,
    jamaahSudahBayar: 0,
    jamaahBelumBayar: 0,
    pembayaranMasuk: 0,
    tagihanBelumLunas: 0,
    invoiceAktif: 0,
    jamaahLunas: 0,
    komisiAgen: 0,
    pengeluaran: 0,
    labaBersih: 0
  });

  useEffect(() => {
    const fetchKPIData = async () => {
      try {
        setLoading(true);
        // Fetch from PocketBase
        const [jamaah, pembayaran, invoices, komisi, pengeluaran] = await Promise.all([
          pb.collection('nwh_jamaah').getFullList({ $autoCancel: false }),
          pb.collection('nwh_pembayaran').getFullList({ filter: 'status="Terverifikasi" || status="Selesai"', $autoCancel: false }).catch(() => []),
          pb.collection('nwh_invoice').getFullList({ filter: 'status="Belum Dibayar" || status="Pending"', $autoCancel: false }).catch(() => []),
          pb.collection('nwh_komisi').getFullList({ $autoCancel: false }).catch(() => []),
          pb.collection('nwh_pengeluaran').getFullList({ $autoCancel: false }).catch(() => [])
        ]);

        // Calculate Metrics
        const totalJamaah = jamaah.length;
        const jamaahSudahBayar = jamaah.filter(j => j.dibayar > 0).length;
        const jamaahBelumBayar = jamaah.filter(j => !j.dibayar || j.dibayar === 0).length;
        const jamaahLunas = jamaah.filter(j => j.dibayar >= j.tagihan && j.tagihan > 0).length;
        const tagihanBelumLunas = jamaah.reduce((acc, j) => {
          const sisa = (j.tagihan || 0) - (j.dibayar || 0);
          return acc + (sisa > 0 ? sisa : 0);
        }, 0);
        
        const pembayaranMasuk = pembayaran.reduce((acc, p) => acc + (p.nominal || 0), 0);
        const invoiceAktif = invoices.length;
        const komisiAgen = komisi.reduce((acc, k) => acc + (k.nominal || 0), 0);
        const pengeluaranOp = pengeluaran.reduce((acc, p) => acc + (p.nominal || 0), 0);
        const labaBersih = pembayaranMasuk - pengeluaranOp - komisiAgen;

        const newKpi = {
          totalJamaah,
          jamaahSudahBayar,
          jamaahBelumBayar,
          pembayaranMasuk,
          tagihanBelumLunas,
          invoiceAktif,
          jamaahLunas,
          komisiAgen,
          pengeluaran: pengeluaranOp,
          labaBersih
        };

        setKpi(newKpi);
        // Sync to local storage as fallback/cache
        localStorage.setItem('nwh_dashboard_kpi', JSON.stringify(newKpi));
        setError(null);
      } catch (err) {
        console.error("Failed fetching PB data, falling back to local storage", err);
        const cached = localStorage.getItem('nwh_dashboard_kpi');
        if (cached) {
          setKpi(JSON.parse(cached));
          setError('Menampilkan data offline terakhir.');
        } else {
          setError('Gagal memuat data KPI. Periksa koneksi Anda.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchKPIData();
  }, []);

  const cards = [
    { title: 'Total Jamaah', value: kpi.totalJamaah, icon: Users, type: 'number', color: 'text-primary', bg: 'bg-primary/10' },
    { title: 'Jamaah Sudah Bayar', value: kpi.jamaahSudahBayar, icon: UserCheck, type: 'number', color: 'text-[#15803D]', bg: 'bg-[#15803D]/10' },
    { title: 'Jamaah Belum Bayar', value: kpi.jamaahBelumBayar, icon: UserMinus, type: 'number', color: 'text-[#C2410C]', bg: 'bg-[#C2410C]/10' },
    { title: 'Jamaah Lunas', value: kpi.jamaahLunas, icon: BadgeCheck, type: 'number', color: 'text-[#2563EB]', bg: 'bg-[#2563EB]/10' },
    { title: 'Pembayaran Masuk', value: kpi.pembayaranMasuk, icon: CreditCard, type: 'currency', color: 'text-primary', bg: 'bg-primary/10' },
    { title: 'Tagihan Belum Lunas', value: kpi.tagihanBelumLunas, icon: FileWarning, type: 'currency', color: 'text-[#D97706]', bg: 'bg-[#D97706]/10' },
    { title: 'Invoice Aktif', value: kpi.invoiceAktif, icon: FileText, type: 'number', color: 'text-[#15803D]', bg: 'bg-[#15803D]/10' },
    { title: 'Komisi Agen', value: kpi.komisiAgen, icon: Wallet, type: 'currency', color: 'text-[#2563EB]', bg: 'bg-[#2563EB]/10' },
    { title: 'Pengeluaran Ops', value: kpi.pengeluaran, icon: TrendingDown, type: 'currency', color: 'text-[#C2410C]', bg: 'bg-[#C2410C]/10' },
    { title: 'Estimasi Laba Bersih', value: kpi.labaBersih, icon: TrendingUp, type: 'currency', color: 'text-primary', bg: 'bg-primary/10', highlight: true },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(10)].map((_, i) => (
          <Skeleton key={i} className="h-[120px] rounded-xl bg-muted/50" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl flex items-center gap-2 text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span className="font-semibold">{error}</span>
        </div>
      )}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
        {cards.map((card, idx) => (
          <div 
            key={idx} 
            className={cn(
              "bg-white border border-[#DDE7DF] rounded-xl p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300",
              card.highlight && "ring-2 ring-primary border-transparent shadow-md xl:col-span-3 sm:col-span-2 bg-gradient-to-r from-white to-primary/5"
            )}
          >
            <div className="flex justify-between items-start mb-4">
              <p className="text-[12px] font-bold text-muted-foreground uppercase tracking-wider">{card.title}</p>
              <div className={cn("p-2.5 rounded-xl", card.bg)}>
                <card.icon className={cn("w-5 h-5", card.color)} />
              </div>
            </div>
            <h3 
              className={cn(
                "font-bold leading-none tracking-tight", 
                card.type === 'currency' ? "text-[24px]" : "text-[28px]",
                card.highlight ? "text-[28px] text-primary" : "text-foreground"
              )}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {card.type === 'currency' ? formatRupiah(card.value) : card.value}
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardKPI;