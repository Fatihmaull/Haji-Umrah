import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const StatusBadge = ({ status, className }) => {
  const variants = {
    'Lunas': 'bg-[hsl(var(--success))] text-white hover:bg-[hsl(var(--success))/90]',
    'Cicilan': 'bg-[hsl(var(--warning))] text-white hover:bg-[hsl(var(--warning))/90]',
    'Belum Bayar': 'bg-[hsl(var(--danger))] text-white hover:bg-[hsl(var(--danger))/90]',
    'Terverifikasi': 'bg-[hsl(var(--success))] text-white hover:bg-[hsl(var(--success))/90]',
    'Menunggu Verifikasi': 'bg-[hsl(var(--warning))] text-white hover:bg-[hsl(var(--warning))/90]',
    'Ditolak': 'bg-[hsl(var(--danger))] text-white hover:bg-[hsl(var(--danger))/90]',
    'Sebagian Dibayar': 'bg-[hsl(var(--warning))] text-white hover:bg-[hsl(var(--warning))/90]',
    'Siap Dibayar': 'bg-[hsl(var(--success))] text-white hover:bg-[hsl(var(--success))/90]',
    'Belum Diproses': 'bg-[hsl(var(--muted))] text-white hover:bg-[hsl(var(--muted))/90]',
    'Sudah Dibayar': 'bg-[hsl(var(--primary))] text-white hover:bg-[hsl(var(--primary))/90]',
  };

  return (
    <Badge className={cn("font-medium", variants[status] || "bg-muted text-white", className)}>
      {status}
    </Badge>
  );
};

export default StatusBadge;