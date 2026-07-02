import React from 'react';
import { cn } from '@/lib/utils';

const ModernBadge = ({ children, variant = 'info', className, ...props }) => {
  const variants = {
    success: 'bg-[hsl(var(--ui-success))]/10 text-[hsl(var(--ui-success))] border-[hsl(var(--ui-success))]/20',
    warning: 'bg-[hsl(var(--ui-warning))]/10 text-[hsl(var(--ui-warning))] border-[hsl(var(--ui-warning))]/20',
    danger: 'bg-[hsl(var(--ui-danger))]/10 text-[hsl(var(--ui-danger))] border-[hsl(var(--ui-danger))]/20',
    info: 'bg-[hsl(var(--ui-info))]/10 text-[hsl(var(--ui-info))] border-[hsl(var(--ui-info))]/20',
    pending: 'bg-[hsl(var(--text-secondary))]/10 text-[hsl(var(--text-secondary))] border-[hsl(var(--text-secondary))]/20',
  };

  return (
    <span 
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border transition-all duration-200",
        variants[variant] || variants.info,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

export default ModernBadge;