import React from 'react';
import { cn } from '@/lib/utils';
import { Settings, HelpCircle, ChevronLeft, BarChart3, Kanban, Trophy, MapPin, Eye, LineChart, MessageSquare as MessageSquareHeart, Mail, Users, FileText, MessageCircle, ShieldCheck, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ModernSidebar = ({ isOpen, setIsOpen, menuItems, currentPath }) => {
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(path);
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  const phase1Items = [
    { name: 'Dasbor Penjualan', path: '/sales-dashboard', icon: BarChart3 },
    { name: 'Pipeline Penjualan', path: '/sales-pipeline', icon: Kanban },
    { name: 'Papan Peringkat', path: '/agent-leaderboard', icon: Trophy },
    { name: 'Tracker Perjalanan', path: '/jamaah-journey', icon: MapPin },
    { name: 'Monitoring Jamaah', path: '/jamaah-monitoring', icon: Eye },
  ];

  const phase2Items = [
    { name: 'Analitik Prediktif', path: '/predictive-analytics', icon: LineChart },
    { name: 'Feedback Pelanggan', path: '/customer-feedback', icon: MessageSquareHeart },
    { name: 'Kampanye Marketing', path: '/marketing-campaigns', icon: Mail },
  ];

  const phase3Items = [
    { name: 'Manajemen Dokumen', path: '/document-management', icon: FileText },
    { name: 'Hub Komunikasi', path: '/communication-hub', icon: MessageCircle },
    { name: 'Kepatuhan & Audit', path: '/compliance', icon: ShieldCheck },
  ];

  const helpItems = [
    { name: 'Pusat Bantuan', path: '/help-center', icon: BookOpen },
    { name: 'FAQ', path: '/faq', icon: HelpCircle },
  ];

  const mainItems = menuItems.filter(item => !['/kalkulator', '/forecast', '/analytics', '/target-tracking', '/margin-analysis', '/refund-tracker', '/invoice-aging', '/leaderboard'].includes(item.path));

  const renderMenuGroup = (title, items) => (
    <div className="space-y-1 mb-6">
      <p className="px-4 text-[10px] font-bold text-[hsl(var(--text-light))] uppercase tracking-widest mb-3">{title}</p>
      {items.map((item, i) => {
        const isActive = currentPath === item.path;
        return (
          <button
            key={i}
            onClick={() => handleNavigation(item.path)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold transition-all duration-300 group",
              isActive 
                ? "bg-[hsl(var(--gold))] text-[hsl(var(--dark-brown))] shadow-[0_4px_12px_rgba(212,175,55,0.2)]" 
                : "text-[hsl(var(--dark-brown))] hover:bg-[hsl(var(--light-gold))]/50"
            )}
          >
            <item.icon className={cn("w-5 h-5 transition-transform duration-300", isActive ? "text-[hsl(var(--dark-brown))]" : "text-[hsl(var(--gold))] group-hover:scale-110")} />
            {item.name}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-[hsl(var(--dark-brown))]/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside 
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-50 w-72 bg-[hsl(var(--cream))] border-r border-[hsl(var(--gold))/0.3] flex flex-col transition-transform duration-300 ease-in-out shadow-[4px_0_24px_rgba(62,39,35,0.05)] lg:shadow-none",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="h-[60px] flex items-center px-6 border-b border-[hsl(var(--gold))/0.3] shrink-0 lg:hidden">
          <div className="w-8 h-8 rounded-lg bg-[hsl(var(--gold))] flex items-center justify-center mr-3">
             <span className="text-[hsl(var(--dark-brown))] font-bold text-sm">NH</span>
          </div>
          <h1 className="text-[hsl(var(--dark-brown))] font-bold text-lg">Menu</h1>
          <button 
            className="absolute right-4 p-2 text-[hsl(var(--text-light))] hover:text-[hsl(var(--dark-brown))]"
            onClick={() => setIsOpen(false)}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 custom-scrollbar">
          {renderMenuGroup("Phase 1: Sales", phase1Items)}
          {renderMenuGroup("Phase 2: Growth", phase2Items)}
          {renderMenuGroup("Phase 3: Operation", phase3Items)}
          
          <div className="space-y-1 mt-6">
            <p className="px-4 text-[10px] font-bold text-[hsl(var(--text-light))] uppercase tracking-widest mb-3">Finance & Ops</p>
            {mainItems.map((item, i) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={i}
                  onClick={() => handleNavigation(item.path)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold transition-all duration-300 group",
                    isActive 
                      ? "bg-[hsl(var(--gold))] text-[hsl(var(--dark-brown))] shadow-[0_4px_12px_rgba(212,175,55,0.2)]" 
                      : "text-[hsl(var(--dark-brown))] hover:bg-[hsl(var(--light-gold))]/50"
                  )}
                >
                  <item.icon className={cn("w-5 h-5 transition-transform duration-300", isActive ? "text-[hsl(var(--dark-brown))]" : "text-[hsl(var(--gold))] group-hover:scale-110")} />
                  {item.name}
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-[hsl(var(--gold))/0.3]">
             {renderMenuGroup("Help & Support", helpItems)}
          </div>
        </div>
      </aside>
    </>
  );
};

export default ModernSidebar;