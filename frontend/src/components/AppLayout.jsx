import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Users, DollarSign, CreditCard, FileText, User, LogOut, LayoutDashboard } from 'lucide-react';

const AppLayout = ({ children }) => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Users, label: 'Manajemen Jamaah', path: '/dashboard/jamaah' },
    { icon: DollarSign, label: 'Manajemen Penjualan', path: '/dashboard/penjualan' },
    { icon: CreditCard, label: 'Manajemen Pembayaran', path: '/dashboard/pembayaran' },
    { icon: FileText, label: 'Dokumen', path: '/dashboard/dokumen' },
    { icon: User, label: 'Profil Agen', path: '/dashboard/profil' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[hsl(var(--secondary))] text-white hidden md:flex flex-col fixed h-full">
        <div className="p-6 border-b border-white/10">
          <Link to="/" className="flex items-center gap-3">
            <img 
              src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/ce980975cd1b879b5f1ba6e09a5dfd47.png" 
              alt="Nur Wisata" 
              className="h-[40px] w-auto object-contain"
            />
          </Link>
        </div>
        
        <div className="p-6 border-b border-white/10">
          <p className="text-xs text-white/50 uppercase tracking-wider mb-1">Selamat Datang,</p>
          <p className="font-semibold truncate">{currentUser?.name || currentUser?.email}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive ? 'bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] font-semibold' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-400 hover:bg-red-400/10 transition-colors">
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-8">
        {children}
      </main>
    </div>
  );
};

export default AppLayout;