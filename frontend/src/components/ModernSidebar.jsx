import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Users, ShoppingCart, CreditCard, DollarSign, FileText, User, Cone as Funnel, Trophy, MapPin, Heart, LogOut, X, ShieldAlert, Package, Gift } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext.jsx';

const ModernSidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  
  const role = currentUser?.role || 'agent';

  const agentCoreMenuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: BarChart3 },
    { name: 'Manajemen Jamaah', path: '/manajemen-jamaah', icon: Users },
    { name: 'Manajemen Penjualan', path: '/manajemen-penjualan', icon: ShoppingCart },
    { name: 'Manajemen Pembayaran', path: '/manajemen-pembayaran', icon: CreditCard },
    { name: 'Komisi & Finance', path: '/komisi-finance', icon: DollarSign },
    { name: 'Dokumen', path: '/dokumen', icon: FileText },
    { name: 'Rekomendasi Paspor', path: '/rekomendasi-paspor', icon: FileText },
    { name: 'Profil Agen', path: '/profil-agen', icon: User },
  ];

  const jamaahCoreMenuItems = [
    { name: 'Dashboard', path: '/jamaah-dashboard', icon: BarChart3 },
    { name: 'Pengajuan Dokumen', path: '/jamaah/rekomendasi-paspor', icon: FileText },
  ];

  const coreMenuItems = role === 'jamaah' ? jamaahCoreMenuItems : agentCoreMenuItems;

  const growthMenuItems = [
    { name: 'Pipeline Penjualan', path: '/pipeline-penjualan', icon: Funnel, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { name: 'Papan Peringkat', path: '/papan-peringkat', icon: Trophy, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
    { name: 'Tracker Perjalanan', path: '/tracker-perjalanan', icon: MapPin, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { name: 'Monitoring Jamaah', path: '/monitoring-jamaah', icon: Heart, color: 'text-rose-400', bg: 'bg-rose-400/10' },
    { name: 'Klaim Reward', path: '/reward', icon: Gift, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { name: 'Simulasi Angsuran', path: '/simulasi-angsuran', icon: DollarSign, color: 'text-teal-400', bg: 'bg-teal-400/10' },
  ];

  const handleClose = () => {
    if (setIsOpen) setIsOpen(false);
  };

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={handleClose}
        />
      )}
      
      <div className={`
        fixed inset-y-0 left-0 z-50 w-[280px] bg-[hsl(var(--secondary))] text-white flex flex-col border-r border-white/10
        transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 shadow-2xl lg:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 flex items-center justify-between">
          <Link to="/" onClick={handleClose} className="inline-block hover:opacity-90 transition-opacity">
            <img 
              src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/ce980975cd1b879b5f1ba6e09a5dfd47.png" 
              alt="Nur Wisata" 
              className="h-[35px] lg:h-[45px] w-auto object-contain"
            />
          </Link>
          <button onClick={handleClose} className="lg:hidden text-white/70 hover:text-white transition-colors p-2 -mr-2 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-8 overflow-y-auto custom-scrollbar">
          
          <div className="space-y-1">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3">Core Menu</p>
            {coreMenuItems.map(item => {
              const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={handleClose}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                    isActive 
                      ? 'bg-[#D4AF37] text-white shadow-md' 
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-white/70'}`} />
                  <span className="text-sm">{item.name}</span>
                </Link>
              )
            })}
          </div>

          {role !== 'jamaah' && (
            <div>
              <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3">Growth Features</p>
              <div className="grid grid-cols-2 gap-3 px-2">
                {growthMenuItems.map(item => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={handleClose}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-200 text-center gap-2 group ${
                        isActive 
                          ? `border-[#D4AF37] bg-[#D4AF37] text-white shadow-md scale-[1.02]` 
                          : `border-white/5 bg-white/5 text-white/70 hover:border-white/20 hover:text-white hover:bg-white/10 hover:-translate-y-0.5`
                      }`}
                    >
                      <div className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-white/20' : item.bg}`}>
                        <item.icon className={`w-6 h-6 ${isActive ? 'text-white' : item.color}`} />
                      </div>
                      <span className="text-[10px] font-semibold leading-tight">{item.name}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          {['admin', 'super_admin'].includes(currentUser?.role) && (
            <>
              <Link 
                to="/admin-dashboard"
                onClick={handleClose}
                className="flex items-center gap-3 w-full px-4 py-3 text-[hsl(var(--admin-accent))] hover:bg-[hsl(var(--admin-accent))]/10 rounded-xl transition-colors font-semibold text-sm"
              >
                <ShieldAlert className="w-5 h-5" />
                Admin Dashboard
              </Link>
              <div className="h-px bg-white/10 my-2 mx-2"></div>
            </>
          )}
          
          <button 
            onClick={() => {
              handleClose();
              logout();
            }}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:bg-red-400/10 hover:text-red-300 rounded-xl transition-colors font-semibold text-sm"
          >
            <LogOut className="w-5 h-5" />
            Keluar Akun
          </button>
        </div>
      </div>
    </>
  );
};

export default ModernSidebar;