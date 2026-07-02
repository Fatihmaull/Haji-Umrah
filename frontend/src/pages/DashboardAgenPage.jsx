import React from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  BarChart3, 
  Target, 
  MapPin, 
  Calculator, 
  Package, 
  AlertCircle 
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext.jsx';

const DashboardAgenPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const menuItems = [
    {
      title: "Progress Komisi",
      description: "Pantau estimasi dan riwayat pencairan",
      icon: TrendingUp,
      path: "/komisi-finance",
      variant: "blue"
    },
    {
      title: "Capaian Sales",
      description: "Laporan penjualan dan performa",
      icon: BarChart3,
      path: "/capaian-sales",
      variant: "green"
    },
    {
      title: "Prospek Akad",
      description: "Kelola pipeline calon jamaah",
      icon: Target,
      path: "/prospek-akad",
      variant: "purple"
    },
    {
      title: "Kunjungan Site",
      description: "Laporan tatap muka prospek",
      icon: MapPin,
      path: "/kunjungan-site",
      variant: "orange"
    },
    {
      title: "Simulasi Angsuran",
      description: "Hitung cicilan paket umrah",
      icon: Calculator,
      path: "/simulasi-angsuran",
      variant: "red"
    },
    {
      title: "Stok Unit & Sitemap",
      description: "Cek ketersediaan sisa seat",
      icon: Package,
      path: "/stok-unit",
      variant: "cyan"
    },
    {
      title: "Request Refund",
      description: "Pengajuan pembatalan jamaah",
      icon: AlertCircle,
      path: "/request-refund",
      variant: "pink"
    }
  ];

  return (
    <Layout>
      <Helmet><title>Dashboard Agen - BOM</title></Helmet>

      <div className="mb-10 animate-fade-in">
        <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">
          Selamat datang, {currentUser?.nama || currentUser?.name || 'Agen'}!
        </h1>
        <p className="text-[hsl(var(--muted-foreground))] text-lg">
          Pilih menu di bawah ini untuk mengelola aktivitas keagenan Anda.
        </p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-[hsl(var(--border))] shadow-sm animate-slide-up">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div 
                key={index}
                onClick={() => navigate(item.path)}
                className={`dashboard-card dashboard-card-${item.variant}`}
              >
                <div className="mb-4">
                  <Icon className="dashboard-icon w-12 h-12" strokeWidth={1.5} />
                </div>
                <h3 className="text-[18px] font-semibold text-gray-900 mb-1 leading-tight">
                  {item.title}
                </h3>
                <p className="text-[14px] text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
          
        </div>
      </div>
    </Layout>
  );
};

export default DashboardAgenPage;