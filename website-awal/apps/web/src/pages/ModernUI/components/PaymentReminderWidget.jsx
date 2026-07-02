import React from 'react';
import ModernCard from './ModernCard.jsx';
import ModernBadge from './ModernBadge.jsx';
import { MessageCircle, BellRing, Clock } from 'lucide-react';
import { toast } from 'sonner';

const PaymentReminderWidget = () => {
  // Dummy data for upcoming payments
  const upcomingPayments = [
    { id: 1, name: 'Ahmad Fauzi', amount: 5000000, date: '15 Mar 2026', days: 2, status: 'Mendesak' },
    { id: 2, name: 'Siti Aminah', amount: 3500000, date: '18 Mar 2026', days: 5, status: 'Mendekati' },
    { id: 3, name: 'Budi Santoso', amount: 10000000, date: '12 Mar 2026', days: -1, status: 'Terlambat' },
  ];

  const handleRemind = (name) => {
    toast.success(`Pengingat WhatsApp terkirim ke ${name}`);
  };

  const getStatusBadge = (status) => {
    if (status === 'Terlambat') return 'danger';
    if (status === 'Mendesak') return 'warning';
    return 'info';
  };

  return (
    <ModernCard className="bg-[hsl(var(--card-bg))]">
      <div className="flex items-center gap-2 mb-6">
        <BellRing className="w-5 h-5 text-[hsl(var(--navy-primary))]" />
        <h3 className="text-lg font-bold text-[hsl(var(--navy-primary))]">Cicilan Jatuh Tempo</h3>
      </div>
      
      <div className="space-y-4">
        {upcomingPayments.map(payment => (
          <div key={payment.id} className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200 hover:shadow-md ${payment.status === 'Terlambat' ? 'bg-rose-50/30 border-rose-100' : 'bg-white border-[hsl(var(--border-light))]'}`}>
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${payment.status === 'Terlambat' ? 'bg-rose-100 text-rose-600' : 'bg-[hsl(var(--bg-light))] text-[hsl(var(--navy-primary))]'}`}>
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-[hsl(var(--text-primary))]">{payment.name}</h4>
                <p className="text-sm text-[hsl(var(--text-secondary))]">Rp {payment.amount.toLocaleString('id-ID')} • {payment.date}</p>
                {payment.status === 'Terlambat' && (
                  <p className="text-xs text-[hsl(var(--ui-danger))] font-medium mt-1">Terlambat {Math.abs(payment.days)} hari</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
              <ModernBadge variant={getStatusBadge(payment.status)}>{payment.status}</ModernBadge>
              <button 
                onClick={() => handleRemind(payment.name)}
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-[hsl(var(--ui-success))]/10 text-[hsl(var(--ui-success))] hover:bg-[hsl(var(--ui-success))] hover:text-white transition-colors"
                title="Kirim WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ModernCard>
  );
};

export default PaymentReminderWidget;