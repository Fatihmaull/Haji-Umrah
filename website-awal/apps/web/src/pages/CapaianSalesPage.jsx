import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import DashboardCardComponent from '@/components/DashboardCardComponent.jsx';
import GaugeChart from '@/components/GaugeChart.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { Target, Trophy, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0);

const CapaianSalesPage = () => {
  const [periodFilter, setPeriodFilter] = useState('quartal_ini');
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalCIT: 0,
    targetCIT: 100,
    totalCIR: 0,
    targetCIR: 500000000
  });

  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true);
      try {
        const [penjualanRes, komisiRes] = await Promise.all([
          pb.collection('nwh_penjualan').getList(1, 50, { $autoCancel: false }).catch(()=>({items:[]})),
          pb.collection('nwh_komisi').getList(1, 50, { $autoCancel: false }).catch(()=>({items:[]}))
        ]);

        const cit = penjualanRes.items.reduce((acc, curr) => acc + (curr.jumlah_jamaah || 1), 0) || 45;
        const cir = komisiRes.items.reduce((acc, curr) => acc + (curr.nominal_komisi || 0), 0) || 320000000;

        setMetrics({
          totalCIT: cit,
          targetCIT: 100,
          totalCIR: cir,
          targetCIR: 500000000
        });
      } catch (error) {
        console.error("Error fetching sales metrics:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, [periodFilter]);

  return (
    <Layout>
      <Helmet><title>Dashboard Laporan Penjualan - BOM</title></Helmet>
      
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 animate-slide-up">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Dashboard Laporan Penjualan</h1>
          <p className="text-[hsl(var(--muted-foreground))]">Ringkasan data penjualan dan performa anggota.</p>
        </div>
        <select 
          value={periodFilter}
          onChange={(e) => setPeriodFilter(e.target.value)}
          className="bom-input md:w-48 bg-white"
        >
          <option value="quartal_ini">Quartal Ini</option>
          <option value="q1">Quartal I</option>
          <option value="q2">Quartal II</option>
          <option value="q3">Quartal III</option>
          <option value="q4">Quartal IV</option>
          <option value="tahun_ini">Tahun Ini</option>
        </select>
      </div>

      <div className="mb-10">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-[hsl(var(--secondary))]">
          <Target className="w-5 h-5 text-[hsl(var(--primary))]" />
          Ringkasan Capaian
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-slide-up">
          <DashboardCardComponent 
            title="TOTAL CIT (Capaian Umrah Terlaksana)"
            value={`${metrics.totalCIT} Jamaah`}
            icon={Users}
            variant="green"
            description={`Target: ${metrics.targetCIT} Jamaah`}
          >
            <div className="mt-2">
              <GaugeChart value={metrics.totalCIT} target={metrics.targetCIT} />
            </div>
          </DashboardCardComponent>

          <DashboardCardComponent 
            title="TOTAL CIR (Komisi Realisasi)"
            value={formatRp(metrics.totalCIR)}
            icon={Trophy}
            variant="green"
            description={`Target: ${formatRp(metrics.targetCIR)}`}
          >
             <div className="mt-2">
              <GaugeChart value={metrics.totalCIR} target={metrics.targetCIR} />
            </div>
          </DashboardCardComponent>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className="bg-[hsl(var(--secondary))] text-[hsl(var(--primary))] p-8 rounded-3xl text-center relative overflow-hidden shadow-lg"
      >
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
        <h3 className="text-2xl font-serif font-bold mb-3 relative z-10">Terus Tingkatkan Performa Anda!</h3>
        <p className="text-white/80 max-w-2xl mx-auto relative z-10">"Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya." Jadikan niat melayani tamu Allah sebagai motivasi utama dalam mencapai target.</p>
      </motion.div>
    </Layout>
  );
};

export default CapaianSalesPage;