import React, { useState } from 'react';
import ModernCard from './ModernCard.jsx';
import { Lightbulb, TrendingUp, AlertTriangle, CheckCircle, X } from 'lucide-react';

const SmartRecommendationsWidget = () => {
  const [recommendations, setRecommendations] = useState([
    { id: 1, text: 'Paket Haji Plus paling profitable. Fokus marketing ke paket ini bulan depan.', type: 'info', icon: TrendingUp },
    { id: 2, text: 'Refund rate naik 2%. Segera investigasi penyebab utama dari tim CS.', type: 'warning', icon: AlertTriangle },
    { id: 3, text: 'Cicilan 12 bulan paling populer. Tawarkan tenor ini lebih agresif di brosur.', type: 'success', icon: Lightbulb },
    { id: 4, text: 'Cash diprediksi akan menipis bulan depan. Kurangi pengeluaran operasional.', type: 'danger', icon: AlertTriangle },
  ]);

  const dismiss = (id) => {
    setRecommendations(recommendations.filter(r => r.id !== id));
  };

  if (recommendations.length === 0) return null;

  const getTypeStyles = (type) => {
    switch(type) {
      case 'info': return 'bg-blue-50/50 text-blue-700 border-blue-100';
      case 'warning': return 'bg-amber-50/50 text-amber-700 border-amber-100';
      case 'success': return 'bg-emerald-50/50 text-emerald-700 border-emerald-100';
      case 'danger': return 'bg-rose-50/50 text-rose-700 border-rose-100';
      default: return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  return (
    <ModernCard className="bg-[hsl(var(--card-bg))]">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-[hsl(var(--gold))]" />
        <h3 className="text-lg font-bold text-[hsl(var(--navy-primary))]">Smart Recommendations</h3>
      </div>
      <div className="space-y-3">
        {recommendations.map(rec => (
          <div key={rec.id} className={`flex items-start gap-3 p-3 rounded-xl border ${getTypeStyles(rec.type)} transition-all duration-200 group`}>
            <rec.icon className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-sm flex-1">{rec.text}</p>
            <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => dismiss(rec.id)} className="p-1 hover:bg-black/5 rounded-md text-inherit" title="Tandai Selesai">
                <CheckCircle className="w-4 h-4" />
              </button>
              <button onClick={() => dismiss(rec.id)} className="p-1 hover:bg-black/5 rounded-md text-inherit" title="Abaikan">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ModernCard>
  );
};

export default SmartRecommendationsWidget;