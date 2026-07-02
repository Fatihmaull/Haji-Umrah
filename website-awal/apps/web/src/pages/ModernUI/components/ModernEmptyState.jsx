import React from 'react';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

const ModernEmptyState = ({ 
  icon: Icon = Search, 
  title = "Tidak ada data", 
  description = "Belum ada data yang dapat ditampilkan saat ini.",
  actionButton = null,
  className 
}) => {
  return (
    <div className={cn("flex flex-col items-center justify-center p-12 text-center", className)}>
      <div className="w-16 h-16 bg-[hsl(var(--border-light))]/50 rounded-2xl flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-[hsl(var(--text-secondary))]" />
      </div>
      <h3 className="text-lg font-semibold text-[hsl(var(--text-primary))] mb-2">{title}</h3>
      <p className="text-[hsl(var(--text-secondary))] max-w-sm mb-6">{description}</p>
      {actionButton}
    </div>
  );
};

export default ModernEmptyState;