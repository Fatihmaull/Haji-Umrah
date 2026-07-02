import React from 'react';
import ModernCard from './ModernCard.jsx';
import { ArrowRight, Sparkles } from 'lucide-react';

const WelcomeCard = ({ greeting, subtitle }) => {
  return (
    <ModernCard 
      hover={false} 
      padding="p-0"
      className="bg-gradient-to-r from-[hsl(var(--navy-primary))] to-[hsl(var(--emerald-dark))] text-white border-none shadow-lg relative"
    >
      {/* Subtle Islamic geometric pattern overlay via SVG */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 0l20 20-20 20L0 20z' fill='%23ffffff' fill-opacity='0.4' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          backgroundSize: '40px 40px'
        }}
      />
      
      <div className="p-8 relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm font-medium text-[hsl(var(--gold-soft))]">
            <Sparkles className="w-4 h-4" />
            <span>Sistem Terhubung</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold leading-tight">{greeting}</h2>
          <p className="text-white/80 text-sm md:text-base leading-relaxed max-w-xl">{subtitle}</p>
        </div>
        
        <button className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[hsl(var(--navy-primary))] font-semibold text-sm hover:bg-[hsl(var(--bg-light))] hover:scale-105 transition-all duration-250 shadow-md">
          Lihat Laporan Lengkap
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </ModernCard>
  );
};

export default WelcomeCard;