import React, { useState, useEffect } from 'react';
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
  AlertCircle,
  Users,
  DollarSign,
  CheckCircle,
  Clock,
  ChevronRight,
  Star,
  Copy,
  Shield
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext.jsx';
import pb from '@/lib/pocketbaseClient.js';

const API = import.meta.env.VITE_API_URL || '';

const DashboardAgenPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentJamaah, setRecentJamaah] = useState([]);
  const [loading, setLoading] = useState(true);
  const [referralCode, setReferralCode] = useState(currentUser?.referral_code || '');

  useEffect(() => {
    // (H2) Token JWT ada di pb.authStore.token, bukan di useAuth() — sebelumnya
    // `token` selalu undefined sehingga fetchData tak pernah jalan (dashboard kosong).
    const token = pb.authStore.token;
    const headers = { Authorization: `Bearer ${token}` };

    const fetchData = async () => {
      try {
        const [jamaahRes, komisiRes, prospekRes, agentRes] = await Promise.all([
          fetch(`${API}/api/collections/nwh_jamaah/records?perPage=5&sort=-created`, { headers }),
          fetch(`${API}/api/collections/nwh_komisi/records?perPage=100`, { headers }),
          fetch(`${API}/api/collections/prospek_akad/records?perPage=100`, { headers }),
          fetch(`${API}/api/collections/nwh_agents/records?filter=(user_id="${currentUser?.id}")`, { headers }),
        ]);

        const jamaahData = jamaahRes.ok ? await jamaahRes.json() : { items: [] };
        const komisiData = komisiRes.ok ? await komisiRes.json() : { items: [] };
        const prospekData = prospekRes.ok ? await prospekRes.json() : { items: [] };
        const agentData = agentRes.ok ? await agentRes.json() : { items: [] };

        const jamaahItems = jamaahData.items || [];
        const komisiItems = komisiData.items || [];
        const prospekItems = prospekData.items || [];
        
        if (agentData.items && agentData.items.length > 0) {
          setReferralCode(agentData.items[0].referral_code);
        }

        const totalKomisi = komisiItems.reduce((s, k) => s + (k.jumlah_komisi || k.estimated_komisi || 0), 0);
        const komisiCair = komisiItems
          .filter(k => k.status_pencairan === 'Dicairkan')
          .reduce((s, k) => s + (k.jumlah_komisi || k.estimated_komisi || 0), 0);
        const jamaahLunas = jamaahItems.filter ? jamaahData.totalItems || jamaahItems.length : 0;

        setStats({
          totalJamaah: jamaahData.totalItems ?? jamaahItems.length,
          totalKomisi,
          komisiCair,
          prospekAktif: prospekItems.filter(p => p.status === 'Prospek baru').length,
          totalProspek: prospekItems.length,
          jamaahLunas: jamaahItems.filter(j => j.status_pembayaran === 'Lunas').length,
        });

        setRecentJamaah(jamaahItems.slice(0, 5));
      } catch (e) {
        // (Memo 2) Bedakan "gagal memuat" dari "data kosong" — beri sinyal jelas ke user.
        console.error('Dashboard fetch error:', e);
        toast.error('Gagal memuat data dashboard. Periksa koneksi Anda lalu muat ulang.');
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
    else setLoading(false);
  }, [currentUser?.id]);

  const menuItems = [
    { title: 'Manajemen Jamaah', description: 'Data & status jamaah Anda', icon: Users, path: '/manajemen-jamaah', color: 'from-emerald-500 to-teal-600' },
    { title: 'Progress Komisi', description: 'Estimasi & riwayat pencairan', icon: TrendingUp, path: '/komisi-finance', color: 'from-blue-500 to-indigo-600' },
    { title: 'Capaian Sales', description: 'Laporan penjualan & performa', icon: BarChart3, path: '/capaian-sales', color: 'from-violet-500 to-purple-600' },
    { title: 'Prospek & Akad', description: 'Kelola pipeline calon jamaah', icon: Target, path: '/prospek-akad', color: 'from-orange-500 to-amber-600' },
    { title: 'Manajemen Pembayaran', description: 'Status & tagihan jamaah', icon: DollarSign, path: '/manajemen-pembayaran', color: 'from-cyan-500 to-sky-600' },
    { title: 'Simulasi Angsuran', description: 'Hitung cicilan paket umrah', icon: Calculator, path: '/simulasi-angsuran', color: 'from-lime-500 to-green-600' },
    { title: 'Request Refund', description: 'Pengajuan pembatalan jamaah', icon: AlertCircle, path: '/request-refund', color: 'from-red-500 to-rose-700' },
    { title: 'Pipeline Penjualan', description: 'Kanban prospek ke closing', icon: Package, path: '/pipeline-penjualan', color: 'from-slate-500 to-gray-600' },
  ];

  const kpiCards = stats ? [
    { label: 'Total Jamaah', value: stats.totalJamaah, icon: Users, color: 'bg-emerald-50 text-emerald-700 border-emerald-200', iconColor: 'text-emerald-500' },
    { label: 'Jamaah Lunas', value: stats.jamaahLunas, icon: CheckCircle, color: 'bg-teal-50 text-teal-700 border-teal-200', iconColor: 'text-teal-500' },
    { label: 'Est. Total Komisi', value: `Rp ${(stats.totalKomisi / 1e6).toFixed(1)}jt`, icon: TrendingUp, color: 'bg-blue-50 text-blue-700 border-blue-200', iconColor: 'text-blue-500' },
    { label: 'Komisi Cair', value: `Rp ${(stats.komisiCair / 1e6).toFixed(1)}jt`, icon: DollarSign, color: 'bg-violet-50 text-violet-700 border-violet-200', iconColor: 'text-violet-500' },
    { label: 'Prospek Aktif', value: stats.prospekAktif, icon: Target, color: 'bg-orange-50 text-orange-700 border-orange-200', iconColor: 'text-orange-500' },
    { label: 'Total Prospek', value: stats.totalProspek, icon: Star, color: 'bg-amber-50 text-amber-700 border-amber-200', iconColor: 'text-amber-500' },
  ] : [];

  const statusColor = (status) => {
    const m = { Lunas: 'bg-emerald-100 text-emerald-700', Cicilan: 'bg-amber-100 text-amber-700', Pending: 'bg-red-100 text-red-700' };
    return m[status] || 'bg-gray-100 text-gray-600';
  };

  const handleCopyReferral = () => {
    if (referralCode) {
      const link = `${window.location.origin}/daftar?ref=${referralCode}`;
      navigator.clipboard.writeText(link);
      toast.success('Link referral berhasil disalin!');
    } else {
      toast.error('Kode referral tidak ditemukan.');
    }
  };

  return (
    <Layout>
      <Helmet><title>Dashboard Agen - NWH</title></Helmet>

      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[hsl(var(--primary))] to-[hsl(var(--secondary))] flex items-center justify-center text-white font-bold text-lg">
              {(currentUser?.nama || currentUser?.name || 'A')[0].toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold text-[hsl(var(--secondary))]">
                Selamat datang, {currentUser?.nama || currentUser?.name || 'Agen'}!
              </h1>
              <p className="text-[hsl(var(--muted-foreground))] text-sm">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
          {referralCode && (
            <div className="flex items-center justify-between sm:justify-start gap-2 bg-white px-4 py-2 rounded-xl border shadow-sm w-full sm:w-auto">
              <span className="text-sm text-[hsl(var(--muted-foreground))]">Referral Anda:</span>
              <code className="font-bold text-[hsl(var(--primary))]">{referralCode}</code>
              <button 
                onClick={handleCopyReferral}
                className="ml-2 p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg transition-colors"
                title="Salin Link Referral"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8 animate-slide-up">
          {kpiCards.map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <div key={i} className={`rounded-2xl border p-4 ${kpi.color} flex flex-col gap-1`}>
                <Icon className={`w-5 h-5 ${kpi.iconColor}`} strokeWidth={1.8} />
                <p className="text-2xl font-bold mt-1">{kpi.value}</p>
                <p className="text-xs opacity-70 leading-tight">{kpi.label}</p>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Menu Grid */}
        <div className="lg:col-span-2">
          <h2 className="text-sm font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-4">Menu Utama</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  onClick={() => navigate(item.path)}
                  className="group relative bg-white rounded-2xl border border-[hsl(var(--border))] p-5 cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-3 shadow-sm`}>
                    <Icon className="w-5 h-5 text-white" strokeWidth={1.8} />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-0.5 leading-tight">{item.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.description}</p>
                  <ChevronRight className="absolute bottom-4 right-4 w-4 h-4 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Jamaah */}
        <div>
          <h2 className="text-sm font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-4">Jamaah Terbaru</h2>
          <div className="bg-white rounded-2xl border border-[hsl(var(--border))] overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3">
                {[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />)}
              </div>
            ) : recentJamaah.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-400">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                Belum ada data jamaah
              </div>
            ) : (
              <ul className="divide-y divide-[hsl(var(--border))]">
                {recentJamaah.map((j, i) => (
                  <li key={i} className="px-4 py-3 flex items-center justify-between gap-2 hover:bg-gray-50 cursor-pointer" onClick={() => navigate('/manajemen-jamaah')}>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{j.nama || j.full_name || '-'}</p>
                      <p className="text-xs text-gray-400 truncate">{j.paket || j.nama_paket || 'Paket tidak diketahui'}</p>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${statusColor(j.status_pembayaran)}`}>
                      {j.status_pembayaran || 'Pending'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div
              onClick={() => navigate('/manajemen-jamaah')}
              className="px-4 py-3 text-center text-xs text-[hsl(var(--primary))] font-medium cursor-pointer hover:bg-gray-50 border-t border-[hsl(var(--border))] flex items-center justify-center gap-1"
            >
              Lihat semua jamaah <ChevronRight className="w-3 h-3" />
            </div>
          </div>

          {/* Quick Links */}
          <h2 className="text-sm font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mt-6 mb-3">Akses Cepat</h2>
          <div className="space-y-2">
            {[
              { label: 'Tracker Perjalanan', path: '/tracker-perjalanan', icon: Clock },
              { label: 'Papan Peringkat', path: '/papan-peringkat', icon: Star },
              { label: 'Monitoring Kesiapan', path: '/monitoring-kesiapan-jamaah', icon: CheckCircle },
              { label: 'Profil Agen', path: '/profil-agen', icon: Users },
              { label: 'Ubah Kata Sandi', path: '/profil-agen?tab=keamanan', icon: Shield },
            ].map((link, i) => {
              const Icon = link.icon;
              return (
                <button
                  key={i}
                  onClick={() => navigate(link.path)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 bg-white rounded-xl border border-[hsl(var(--border))] text-sm text-gray-700 hover:bg-gray-50 hover:border-[hsl(var(--primary))] transition-all text-left"
                >
                  <Icon className="w-4 h-4 text-[hsl(var(--primary))]" strokeWidth={1.8} />
                  {link.label}
                  <ChevronRight className="w-3.5 h-3.5 text-gray-300 ml-auto" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardAgenPage;