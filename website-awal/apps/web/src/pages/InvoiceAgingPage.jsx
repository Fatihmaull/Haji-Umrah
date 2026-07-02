import React from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import ModernTable from '@/pages/ModernUI/components/ModernTable.jsx';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { AlertTriangle, Send } from 'lucide-react';
import { toast } from 'sonner';

const InvoiceAgingPage = () => {
  const agingData = [
    { name: 'Current (0-30)', amount: 150000000 },
    { name: '31-60 Hari', amount: 85000000 },
    { name: '61-90 Hari', amount: 30000000 },
    { name: 'Lebih 90 Hari', amount: 20000000 },
  ];

  const overdueInvoices = [
    { inv: 'INV-2026-0012', jamaah: 'Siti Badriah', amount: 15000000, days: 95 },
    { inv: 'INV-2026-0015', jamaah: 'H. Lulung', amount: 5000000, days: 65 },
  ];

  const columns = [
    { header: 'No. Invoice', cell: (r) => <span className="font-semibold text-[hsl(var(--navy-primary))]">{r.inv}</span> },
    { header: 'Jamaah', cell: (r) => r.jamaah },
    { header: 'Nominal', cell: (r) => formatCurrency(r.amount) },
    { header: 'Keterlambatan', cell: (r) => <span className="text-[hsl(var(--ui-danger))] font-bold">{r.days} Hari</span> },
    { 
      header: 'Aksi', 
      cell: (r) => (
        <button 
          onClick={() => toast.success('Reminder email terkirim!')} 
          className="flex items-center gap-1 px-3 py-1.5 bg-[hsl(var(--navy-primary))] text-white rounded-lg text-xs hover:bg-[hsl(var(--navy-secondary))] transition-colors"
        >
          <Send className="w-3 h-3" /> Reminder
        </button>
      )
    }
  ];

  // Color mapping for aging buckets
  const getAgingColor = (index) => {
    const colors = [
      'hsl(var(--ui-success))',
      'hsl(var(--ui-warning))',
      '#ea580c',
      'hsl(var(--ui-danger))'
    ];
    return colors[index] || 'hsl(var(--ui-danger))';
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Invoice Aging Report</h2>
          <p className="text-[hsl(var(--text-secondary))] text-sm">Analisis umur piutang jamaah.</p>
        </div>
      </div>

      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center gap-3 mb-6">
        <AlertTriangle className="w-5 h-5 shrink-0" />
        <p className="text-sm font-medium">Rp 50.000.000 invoice belum dibayar lebih dari 60 hari. Butuh follow-up segera ke jamaah terkait.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ModernCard>
          <h3 className="text-lg font-bold mb-6">Distribusi Umur Piutang</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agingData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border-light))" />
                <XAxis dataKey="name" fontSize={12} stroke="hsl(var(--text-secondary))" />
                <YAxis fontSize={12} stroke="hsl(var(--text-secondary))" tickFormatter={(v) => `Rp ${v / 1000000}M`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {agingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getAgingColor(index)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ModernCard>
        
        <ModernCard>
          <h3 className="text-lg font-bold mb-4">Daftar Invoice Overdue (lebih dari 60 hari)</h3>
          <ModernTable columns={columns} data={overdueInvoices} />
        </ModernCard>
      </div>
    </Layout>
  );
};

export default InvoiceAgingPage;