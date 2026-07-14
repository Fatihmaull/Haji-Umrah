import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Beranda', path: '/' },
    { name: 'Paket', path: '/paket' },
    { name: 'Galeri', path: '/gallery' },
    { name: 'Tentang Kami', path: '/tentang-kami' },
    { name: 'FAQ', path: '/faq' },
    { name: 'Kemitraan Agen', path: '/kemitraan-agen' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-[hsl(var(--secondary))] shadow-lg py-3' : 'bg-[hsl(var(--secondary))]/95 backdrop-blur-md py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        <Link to="/" className="flex items-center gap-3 group">
          <img 
            src="https://horizons-cdn.hostinger.com/a8baaf03-3808-4912-83f4-5cdb9f3cace8/ce980975cd1b879b5f1ba6e09a5dfd47.png" 
            alt="Nur Wisata" 
            className="h-[50px] md:h-[65px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link 
                key={link.path} 
                to={link.path}
                className={`text-sm font-medium font-poppins transition-colors relative group ${isActive ? 'text-[hsl(var(--primary))]' : 'text-white/90 hover:text-[hsl(var(--primary))]'}`}
              >
                {link.name}
                {isActive && (
                  <motion.div layoutId="nav-indicator" className="absolute -bottom-2 left-0 right-0 h-0.5 bg-[hsl(var(--primary))]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          {!isAuthenticated ? (
            <>
              <Link to="/jamaah-login" className="hidden md:inline-flex text-sm font-poppins font-semibold text-white hover:text-[hsl(var(--primary))] transition-colors px-2">
                Login Jamaah
              </Link>
              <Link to="/login" className="hidden md:inline-flex text-sm font-poppins font-semibold text-[hsl(var(--primary))] hover:text-yellow-300 transition-colors px-2">
                Login Agen
              </Link>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-4">
              <Link to="/dashboard" className="text-sm font-poppins font-semibold text-[hsl(var(--primary))] hover:text-white transition-colors">
                Dashboard
              </Link>
              <button onClick={handleLogout} className="text-white/70 hover:text-white transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 text-[hsl(var(--primary))]">
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[hsl(var(--secondary))] border-t border-white/10 overflow-hidden"
          >
            <nav className="flex flex-col px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link 
                  key={link.path} 
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-white/90 hover:text-[hsl(var(--primary))] font-poppins font-medium py-3 px-4 rounded-lg hover:bg-white/5 transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              {!isAuthenticated ? (
                <>
                  <Link to="/jamaah-login" onClick={() => setMobileMenuOpen(false)} className="text-white font-poppins font-semibold py-3 px-4 rounded-lg hover:bg-white/5 transition-colors">
                    Login Jamaah
                  </Link>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-[hsl(var(--primary))] font-poppins font-semibold py-3 px-4 rounded-lg hover:bg-white/5 transition-colors">
                    Login Agen
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-[hsl(var(--primary))] font-poppins font-semibold py-3 px-4 rounded-lg hover:bg-white/5 transition-colors">
                    Dashboard
                  </Link>
                  <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="text-left text-red-400 font-poppins font-semibold py-3 px-4 rounded-lg hover:bg-white/5 transition-colors">
                    Logout
                  </button>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;