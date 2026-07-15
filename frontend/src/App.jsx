
import React from 'react';
import { Route, Routes, BrowserRouter as Router, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext.jsx';
import { CartProvider } from '@/hooks/useCart.jsx';
import ProtectedRoute from '@/components/ProtectedRoute.jsx';
import ProtectedAdminRoute from '@/components/ProtectedAdminRoute.jsx';
import { Toaster } from 'sonner';

// Global Components
import BahanaAssistant from '@/components/BahanaAssistant.jsx';

// Public Pages
import HomePage from '@/pages/HomePage.jsx';
import PaketPage from '@/pages/PaketPage.jsx';
import PaketKatalogPage from '@/pages/PaketKatalogPage.jsx';
import GalleryPage from '@/pages/GalleryPage.jsx';
import TentangKamiPage from '@/pages/TentangKamiPage.jsx';
import HubungiKamiPage from '@/pages/HubungiKamiPage.jsx';
import FAQPage from '@/pages/FAQPage.jsx';
import KemitraanAgenPage from '@/pages/KemitraanAgenPage.jsx';
import PendaftaranJamaahPage from '@/pages/PendaftaranJamaahPage.jsx';
import LoginPage from '@/pages/LoginPage.jsx';
import AdminLoginPage from '@/pages/AdminLoginPage.jsx';
import SyaratKetentuanPage from '@/pages/SyaratKetentuanPage.jsx';

// Core Dashboard Pages (Agent)
import DashboardAgenPage from '@/pages/DashboardAgenPage.jsx';
import ManajemenJamaahPage from '@/pages/ManajemenJamaahPage.jsx';
import ProspekAkadPage from '@/pages/ProspekAkadPage.jsx';
import ManajemenPembayaranPage from '@/pages/ManajemenPembayaranPage.jsx';
import KomisiPage from '@/pages/KomisiPage.jsx';
import DocumentUploadPage from '@/pages/DocumentUploadPage.jsx';
import ProfilePage from '@/pages/ProfilePage.jsx';
import MonitoringKesiapanJamaahPage from '@/pages/MonitoringKesiapanJamaahPage.jsx';

// Admin Pages
import AdminDashboard from '@/pages/AdminDashboard.jsx';
import AdminAgenPage from '@/pages/AdminAgenPage.jsx';
import AdminJamaahPage from '@/pages/AdminJamaahPage.jsx';
import AdminProspekPage from '@/pages/AdminProspekPage.jsx';
import AdminKomisiLaporanPage from '@/pages/AdminKomisiLaporanPage.jsx';
import AdminReviewKesehatanPage from '@/pages/AdminReviewKesehatanPage.jsx';
import AdminReviewDokumenPage from '@/pages/AdminReviewDokumenPage.jsx';
import AdminSettingsPage from '@/pages/AdminSettingsPage.jsx';
import AdminRefundManagementPage from '@/pages/AdminRefundManagementPage.jsx';
import LogistikManifesPage from '@/pages/LogistikManifesPage.jsx';
import ManifesMedisPage from '@/pages/ManifesMedisPage.jsx';
import ManajemenPaketPage from '@/pages/ManajemenPaketPage.jsx';
import AdminKeuanganPage from '@/pages/AdminKeuanganPage.jsx';
import AdminAnalyticsPage from '@/pages/AdminAnalyticsPage.jsx';
import JamaahLoginPage from '@/pages/JamaahLoginPage.jsx';
import JamaahDashboard from '@/pages/JamaahDashboard.jsx';
import RekomendasiPasporPage from '@/pages/RekomendasiPasporPage.jsx';

// New Admin Monitoring Pages
import AdminAgentMonitoringPage from '@/pages/AdminAgentMonitoringPage.jsx';
import AdminAgentDetailPage from '@/pages/AdminAgentDetailPage.jsx';
import AdminFinancialReportPage from '@/pages/AdminFinancialReportPage.jsx';
import AdminFeeManagementPage from '@/pages/AdminFeeManagementPage.jsx';
import AdminJamaahCompletenessPage from '@/pages/AdminJamaahCompletenessPage.jsx';
import AdminAgentPerformanceMetricsPage from '@/pages/AdminAgentPerformanceMetricsPage.jsx';
import RiwayatRekomPasporPage from '@/pages/RiwayatRekomPasporPage.jsx';

// Phase 1 Growth Pages
import PipelinePenjualanPage from '@/pages/PipelinePenjualanPage.jsx';
import PapanPeringkatPage from '@/pages/PapanPeringkatPage.jsx';
import TrackerPerjalananPage from '@/pages/TrackerPerjalananPage.jsx';
import MonitoringJamaahPage from '@/pages/MonitoringJamaahPage.jsx';
import RewardAgenPage from '@/pages/RewardAgenPage.jsx';
import AdminRewardManagementPage from '@/pages/AdminRewardManagementPage.jsx';

// Additional Sub-Pages
import CapaianSalesPage from '@/pages/CapaianSalesPage.jsx';
import KunjunganSitePage from '@/pages/KunjunganSitePage.jsx';
import SimulasiAngsuranPage from '@/pages/SimulasiAngsuranPage.jsx';
import StokUnitPage from '@/pages/StokUnitPage.jsx';
import RequestRefundPage from '@/pages/RequestRefundPage.jsx';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))] flex-col text-center p-4">
    <h1 className="text-7xl font-serif font-bold text-[hsl(var(--primary))] mb-4">404</h1>
    <h2 className="text-2xl font-bold text-[hsl(var(--secondary))] mb-6">Halaman Tidak Ditemukan</h2>
    <a href="/" className="bom-btn-primary px-8">Kembali ke Beranda</a>
  </div>
);

const AppContent = () => {
  const location = useLocation();
  // Hide global Bahana Assistant on admin dashboard because it is explicitly rendered inside AdminDashboard with admin layout requirements
  const isHidden = location.pathname.startsWith('/admin');

  React.useEffect(() => {
    // (Memo 5) Hanya lacak kunjungan di halaman PUBLIK (marketing). Jangan jalankan
    // di dalam portal admin/agen/jamaah — buang ketergantungan eksternal (ipapi.co)
    // & latensi di setiap navigasi internal, dan tak perlu melacak IP staf sendiri.
    const privatePrefixes = ['/admin', '/dashboard', '/jamaah-dashboard', '/manajemen-', '/komisi', '/pipeline', '/prospek', '/tracker', '/monitoring', '/reward', '/capaian', '/stok', '/simulasi', '/request-refund', '/dokumen', '/profil'];
    const isPrivate = privatePrefixes.some((p) => location.pathname.startsWith(p));
    if (isPrivate) return;

    const logVisit = async () => {
      try {
        const ipRes = await fetch('https://ipapi.co/json/');
        const ipData = await ipRes.json();

        // IP sebenarnya diambil server dari koneksi; body hanya kirim lokasi + halaman.
        await fetch(`${import.meta.env.VITE_API_URL || ''}/api/analytics/visit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kota: ipData.city,
            negara: ipData.country_name,
            halaman: location.pathname
          })
        });
      } catch (err) {
        // Diam-diam gagal — jangan ganggu pengalaman pengguna.
      }
    };

    logVisit();
  }, [location.pathname]);

  return (
    <>
      <Routes>
        <Route path="/jamaah-login" element={<JamaahLoginPage />} />
        {/* Protected Routes for Jamaah */}
        <Route path="/jamaah-dashboard" element={<ProtectedRoute roleRequired="jamaah"><JamaahDashboard /></ProtectedRoute>} />
        <Route path="/jamaah/rekomendasi-paspor" element={<ProtectedRoute roleRequired="jamaah"><RekomendasiPasporPage /></ProtectedRoute>} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/tentang-kami" element={<TentangKamiPage />} />
        <Route path="/hubungi-kami" element={<HubungiKamiPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/kemitraan-agen" element={<KemitraanAgenPage />} />

        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/paket" element={<PaketPage />} />
        <Route path="/paket-katalog" element={<PaketKatalogPage />} />
        <Route path="/daftar" element={<PendaftaranJamaahPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin-login" element={<AdminLoginPage />} />
        <Route path="/syarat-ketentuan" element={<SyaratKetentuanPage />} />
        
        {/* Admin Protected Routes */}
        <Route path="/admin-dashboard" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
        <Route path="/admin/analytics" element={<ProtectedAdminRoute><AdminAnalyticsPage /></ProtectedAdminRoute>} />
        <Route path="/admin/agen" element={<ProtectedAdminRoute><AdminAgenPage /></ProtectedAdminRoute>} />
        <Route path="/admin/jamaah" element={<ProtectedAdminRoute><AdminJamaahPage /></ProtectedAdminRoute>} />
        <Route path="/admin/prospek" element={<ProtectedAdminRoute><AdminProspekPage /></ProtectedAdminRoute>} />
        <Route path="/admin/komisi-laporan" element={<ProtectedAdminRoute><AdminKomisiLaporanPage /></ProtectedAdminRoute>} />
        <Route path="/admin/keuangan" element={<ProtectedAdminRoute><AdminKeuanganPage /></ProtectedAdminRoute>} />
        <Route path="/admin/review-kesehatan" element={<ProtectedAdminRoute><AdminReviewKesehatanPage /></ProtectedAdminRoute>} />
        <Route path="/admin/review-dokumen" element={<ProtectedAdminRoute><AdminReviewDokumenPage /></ProtectedAdminRoute>} />
        <Route path="/admin/settings" element={<ProtectedAdminRoute><AdminSettingsPage /></ProtectedAdminRoute>} />
        <Route path="/admin/refund" element={<ProtectedAdminRoute><AdminRefundManagementPage /></ProtectedAdminRoute>} />
        <Route path="/admin/logistik-manifes" element={<ProtectedAdminRoute><LogistikManifesPage /></ProtectedAdminRoute>} />
        <Route path="/admin/manifes-medis" element={<ProtectedAdminRoute><ManifesMedisPage /></ProtectedAdminRoute>} />
        <Route path="/admin/paket" element={<ProtectedAdminRoute><ManajemenPaketPage /></ProtectedAdminRoute>} />

        
        {/* New Admin Monitoring Routes */}
        <Route path="/admin/agents" element={<ProtectedAdminRoute><AdminAgentMonitoringPage /></ProtectedAdminRoute>} />
        <Route path="/admin/agents/:agentId" element={<ProtectedAdminRoute><AdminAgentDetailPage /></ProtectedAdminRoute>} />
        <Route path="/admin/financial" element={<ProtectedAdminRoute><AdminFinancialReportPage /></ProtectedAdminRoute>} />
        <Route path="/admin/fee-management" element={<ProtectedAdminRoute><AdminFeeManagementPage /></ProtectedAdminRoute>} />
        <Route path="/admin/jamaah-completeness" element={<ProtectedAdminRoute><AdminJamaahCompletenessPage /></ProtectedAdminRoute>} />
        <Route path="/admin/agent-performance" element={<ProtectedAdminRoute><AdminAgentPerformanceMetricsPage /></ProtectedAdminRoute>} />
        <Route path="/admin/reward" element={<ProtectedAdminRoute><AdminRewardManagementPage /></ProtectedAdminRoute>} />
        <Route path="/admin/rekomendasi-paspor" element={<ProtectedAdminRoute><RiwayatRekomPasporPage /></ProtectedAdminRoute>} />
        <Route path="/admin/kunjungan-site" element={<ProtectedAdminRoute><KunjunganSitePage /></ProtectedAdminRoute>} />
        
        {/* Shared Route */}
        <Route path="/monitoring-kesiapan-jamaah" element={<ProtectedRoute roleRequired="agent"><MonitoringKesiapanJamaahPage /></ProtectedRoute>} />

        {/* Core Dashboard Protected Routes (Agent) */}
        <Route path="/dashboard" element={<ProtectedRoute roleRequired="agent"><DashboardAgenPage /></ProtectedRoute>} />
        <Route path="/manajemen-jamaah" element={<ProtectedRoute roleRequired="agent"><ManajemenJamaahPage /></ProtectedRoute>} />
        <Route path="/manajemen-penjualan" element={<ProtectedRoute roleRequired="agent"><ProspekAkadPage /></ProtectedRoute>} />
        <Route path="/manajemen-pembayaran" element={<ProtectedRoute roleRequired="agent"><ManajemenPembayaranPage /></ProtectedRoute>} />
        <Route path="/komisi-finance" element={<ProtectedRoute roleRequired="agent"><KomisiPage /></ProtectedRoute>} />
        <Route path="/dokumen" element={<ProtectedRoute roleRequired="agent"><DocumentUploadPage /></ProtectedRoute>} />
        <Route path="/rekomendasi-paspor" element={<ProtectedRoute roleRequired="agent"><RiwayatRekomPasporPage /></ProtectedRoute>} />
        <Route path="/profil-agen" element={<ProtectedRoute roleRequired="agent"><ProfilePage /></ProtectedRoute>} />
        
        {/* Phase 1 Growth Routes */}
        <Route path="/pipeline-penjualan" element={<ProtectedRoute roleRequired="agent"><PipelinePenjualanPage /></ProtectedRoute>} />
        <Route path="/papan-peringkat" element={<ProtectedRoute roleRequired="agent"><PapanPeringkatPage /></ProtectedRoute>} />
        <Route path="/tracker-perjalanan" element={<ProtectedRoute roleRequired="agent"><TrackerPerjalananPage /></ProtectedRoute>} />
        <Route path="/monitoring-jamaah" element={<ProtectedRoute roleRequired="agent"><MonitoringJamaahPage /></ProtectedRoute>} />
        <Route path="/reward" element={<ProtectedRoute roleRequired="agent"><RewardAgenPage /></ProtectedRoute>} />

        {/* Additional Sub-pages */}
        <Route path="/capaian-sales" element={<ProtectedRoute roleRequired="agent"><CapaianSalesPage /></ProtectedRoute>} />
        <Route path="/prospek-akad" element={<ProtectedRoute roleRequired="agent"><ProspekAkadPage /></ProtectedRoute>} />
        <Route path="/simulasi-angsuran" element={<ProtectedRoute roleRequired="agent"><SimulasiAngsuranPage /></ProtectedRoute>} />
        <Route path="/stok-unit" element={<ProtectedRoute roleRequired="agent"><StokUnitPage /></ProtectedRoute>} />
        <Route path="/request-refund" element={<ProtectedRoute roleRequired="agent"><RequestRefundPage /></ProtectedRoute>} />
        
        {/* Catch All */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      
      {/* Global AI Assistant */}
      <BahanaAssistant isHidden={isHidden} />
    </>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AppContent />
          <Toaster position="top-right" richColors />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
