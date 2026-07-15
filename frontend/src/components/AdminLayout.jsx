import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';
import NotificationBell from '@/components/NotificationBell.jsx';
import {
  LayoutDashboard, Users, UserCog, Target, FileSpreadsheet, Activity, FileCheck, Settings, LogOut, Menu, X, ChevronDown, Bell, Package, Stethoscope, RotateCcw, Coins, Gift
} from 'lucide-react';

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // (H6) Visibilitas menu per-role. Selaras dengan kebijakan akses backend:
  // finance → keuangan/komisi/refund; operasional → jamaah/dokumen/kesehatan/logistik;
  // pengaturan sistem & manajemen agen → hanya super_admin/admin.
  const ALL_ADMIN = ['super_admin', 'admin', 'operasional', 'finance'];
  const allMenuItems = [
    { name: 'Dashboard Admin', path: '/admin-dashboard', icon: LayoutDashboard, roles: ALL_ADMIN },
    { name: 'Website Analytics', path: '/admin/analytics', icon: Activity, roles: ['super_admin', 'admin'] },
    { name: 'Manajemen Agen', path: '/admin/agen', icon: UserCog, roles: ['super_admin', 'admin'] },
    { name: 'Manajemen Jamaah', path: '/admin/jamaah', icon: Users, roles: ['super_admin', 'admin', 'operasional'] },
    { name: 'Manajemen Prospek', path: '/admin/prospek', icon: Target, roles: ['super_admin', 'admin', 'operasional'] },
    { name: 'Laporan Komisi', path: '/admin/komisi-laporan', icon: FileSpreadsheet, roles: ['super_admin', 'admin', 'finance'] },
    { name: 'Keuangan Perusahaan', path: '/admin/keuangan', icon: Coins, roles: ['super_admin', 'admin', 'finance'] },
    { name: 'Review Kesehatan', path: '/admin/review-kesehatan', icon: Activity, roles: ['super_admin', 'admin', 'operasional'] },
    { name: 'Review Dokumen', path: '/admin/review-dokumen', icon: FileCheck, roles: ['super_admin', 'admin', 'operasional'] },
    { name: 'Rekomendasi Paspor', path: '/admin/rekomendasi-paspor', icon: FileCheck, roles: ['super_admin', 'admin', 'operasional'] },
    { name: 'Refund & Pembatalan', path: '/admin/refund', icon: RotateCcw, roles: ['super_admin', 'admin', 'finance'] },
    { name: 'Manajemen Reward', path: '/admin/reward', icon: Gift, roles: ['super_admin', 'admin'] },
    { name: 'Logistik Manifes', path: '/admin/logistik-manifes', icon: Package, roles: ['super_admin', 'admin', 'operasional'] },
    { name: 'Manifes Medis', path: '/admin/manifes-medis', icon: Stethoscope, roles: ['super_admin', 'admin', 'operasional'] },
    { name: 'Master Paket', path: '/admin/paket', icon: Package, roles: ['super_admin', 'admin'] },
    { name: 'Settings Admin', path: '/admin/settings', icon: Settings, roles: ['super_admin'] },
  ];
  const role = currentUser?.role;
  const menuItems = allMenuItems.filter(i => i.roles.includes(role));

  // Preview fitur agen hanya untuk super_admin & admin.
  const agentMenuItems = ['super_admin', 'admin'].includes(role) ? [
    { name: 'Dashboard Agen', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Pipeline Penjualan', path: '/pipeline-penjualan', icon: Target },
    { name: 'Stok Unit', path: '/stok-unit', icon: FileSpreadsheet },
    { name: 'Simulasi Angsuran', path: '/simulasi-angsuran', icon: Settings },
  ] : [];

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  const isActivePath = (path) => {
    if (path.includes('?')) {
      const [base, query] = path.split('?');
      return location.pathname === base && location.search.includes(query);
    }
    return location.pathname === path;
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--admin-main-bg))] flex flex-col md:flex-row overflow-hidden">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 left-0 z-50 h-[100dvh] w-[280px] bg-[hsl(var(--sidebar-bg))] text-[hsl(var(--sidebar-text))]
        transform transition-transform duration-300 ease-out flex flex-col shadow-xl
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/10 shrink-0">
          <Link to="/admin-dashboard" className="flex items-center gap-3">
            <img 
              src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/ce980975cd1b879b5f1ba6e09a5dfd47.png" 
              alt="Nur Wisata Admin" 
              className="h-[32px] md:h-[40px] w-auto object-contain"
            />
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/50 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto custom-scrollbar">
          <p className="px-4 text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">Main Menu</p>
          {menuItems.map((item) => {
            const active = isActivePath(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                  active 
                    ? 'bg-[hsl(var(--primary))] text-black shadow-lg shadow-primary/20' 
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon className={`w-5 h-5 ${active ? 'text-black' : 'opacity-70'}`} />
                {item.name}
              </Link>
            )
          })}

          {agentMenuItems.length > 0 && (
          <div className="pt-6 mt-6 border-t border-white/10">
            <p className="px-4 text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">Akses Fitur Agen</p>
            {agentMenuItems.map((item) => {
              const active = isActivePath(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                    active 
                      ? 'bg-[hsl(var(--primary))] text-black shadow-lg shadow-primary/20' 
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${active ? 'text-black' : 'opacity-70'}`} />
                  {item.name}
                </Link>
              )
            })}
          </div>
          )}
        </nav>

        <div className="p-4 border-t border-white/10 shrink-0">
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-xl transition-colors font-medium text-sm"
          >
            <LogOut className="w-4 h-4" />
            Logout Session
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden bg-[hsl(var(--admin-main-bg))]">
        
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-[#111] border-b border-[hsl(var(--border))] flex items-center justify-between px-4 sm:px-6 lg:px-8 z-30 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-gray-900 dark:text-white hidden sm:block">
              {menuItems.find(i => isActivePath(i.path))?.name || 'Admin Area'}
            </h1>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-5">
            <NotificationBell />

            <div className="h-6 w-px bg-gray-200 dark:bg-gray-800 hidden sm:block"></div>
            
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm border border-blue-200">
                {currentUser?.nama?.charAt(0) || 'A'}
              </div>
              <div className="hidden sm:block text-sm">
                <p className="font-bold text-gray-900 dark:text-white leading-tight">{currentUser?.nama || 'Administrator'}</p>
                <p className="text-xs text-gray-500 capitalize">{currentUser?.role || 'System Admin'}</p>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-gray-600 hidden sm:block" />
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;