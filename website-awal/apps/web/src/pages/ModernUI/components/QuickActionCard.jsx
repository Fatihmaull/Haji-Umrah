import React from 'react';
import ModernCard from './ModernCard.jsx';
import { UserPlus, CreditCard, FileText, BarChart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QuickActionCard = () => {
  const navigate = useNavigate();
  const actions = [
    { icon: UserPlus, label: 'Data Jamaah', path: '/jamaah', color: 'text-blue-600', bg: 'bg-blue-100/50', border: 'hover:border-blue-200' },
    { icon: CreditCard, label: 'Pembayaran', path: '/pembayaran', color: 'text-emerald-600', bg: 'bg-emerald-100/50', border: 'hover:border-emerald-200' },
    { icon: FileText, label: 'Invoice', path: '/invoice', color: 'text-amber-600', bg: 'bg-amber-100/50', border: 'hover:border-amber-200' },
    { icon: BarChart, label: 'Laporan', path: '/laporan', color: 'text-rose-600', bg: 'bg-rose-100/50', border: 'hover:border-rose-200' },
  ];

  return (
    <ModernCard padding="p-4" className="bg-[hsl(var(--card-bg))]">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {actions.map((action, i) => (
          <button 
            key={i}
            onClick={() => navigate(action.path)}
            className={`flex flex-col items-center justify-center gap-3 p-4 rounded-xl border border-[hsl(var(--border-light))] transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${action.border} bg-[hsl(var(--card-bg))] group`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${action.bg}`}>
              <action.icon className={`w-6 h-6 ${action.color}`} />
            </div>
            <span className="text-sm font-semibold text-[hsl(var(--text-primary))]">{action.label}</span>
          </button>
        ))}
      </div>
    </ModernCard>
  );
};

export default QuickActionCard;