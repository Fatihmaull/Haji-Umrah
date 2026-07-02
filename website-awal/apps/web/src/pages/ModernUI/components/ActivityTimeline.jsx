import React from 'react';
import ModernCard from './ModernCard.jsx';
import { CheckCircle2, FileText, UserPlus, Wallet, Receipt } from 'lucide-react';

const ActivityTimeline = ({ activities }) => {
  // Mapping icons for demo purposes
  const getIcon = (type) => {
    switch(type) {
      case 'payment': return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'invoice': return <FileText className="w-4 h-4 text-blue-600" />;
      case 'user': return <UserPlus className="w-4 h-4 text-indigo-600" />;
      case 'commission': return <Wallet className="w-4 h-4 text-amber-600" />;
      case 'expense': return <Receipt className="w-4 h-4 text-rose-600" />;
      default: return <div className="w-2 h-2 rounded-full bg-[hsl(var(--text-secondary))]" />;
    }
  };

  const getBg = (type) => {
    switch(type) {
      case 'payment': return 'bg-emerald-100 border-emerald-200';
      case 'invoice': return 'bg-blue-100 border-blue-200';
      case 'user': return 'bg-indigo-100 border-indigo-200';
      case 'commission': return 'bg-amber-100 border-amber-200';
      case 'expense': return 'bg-rose-100 border-rose-200';
      default: return 'bg-[hsl(var(--bg-light))] border-[hsl(var(--border-light))]';
    }
  };

  return (
    <ModernCard>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-[hsl(var(--text-primary))]">Aktivitas Terkini</h3>
        <button className="text-sm font-medium text-[hsl(var(--navy-primary))] hover:underline">Lihat Semua</button>
      </div>
      
      <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-[hsl(var(--border-light))] before:via-[hsl(var(--border-light))] before:to-transparent">
        {activities.map((activity, index) => (
          <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border bg-white shadow-sm shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${getBg(activity.type)}`}>
                {getIcon(activity.type)}
              </div>
            </div>
            
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-[hsl(var(--border-light))] bg-[hsl(var(--bg-light))]/50 hover:bg-[hsl(var(--bg-light))] hover:shadow-md transition-all duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                <span className="text-xs font-semibold text-[hsl(var(--text-secondary))]">{activity.time}</span>
              </div>
              <p className="text-sm text-[hsl(var(--text-primary))] leading-relaxed">{activity.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </ModernCard>
  );
};

export default ActivityTimeline;