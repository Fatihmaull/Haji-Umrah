import React from 'react';
import { cn } from '@/lib/utils';

const ModernLoadingSkeleton = ({ type = 'card', className }) => {
  if (type === 'table') {
    return (
      <div className={cn("w-full space-y-4", className)}>
        <div className="h-10 w-full rounded-lg animate-shimmer" />
        <div className="h-16 w-full rounded-xl animate-shimmer" />
        <div className="h-16 w-full rounded-xl animate-shimmer" />
        <div className="h-16 w-full rounded-xl animate-shimmer" />
      </div>
    );
  }

  return (
    <div className={cn("w-full p-6 rounded-2xl border border-[hsl(var(--border-light))] bg-white space-y-4", className)}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl animate-shimmer" />
        <div className="space-y-2 flex-1">
          <div className="h-4 w-1/3 rounded animate-shimmer" />
          <div className="h-3 w-1/4 rounded animate-shimmer" />
        </div>
      </div>
      <div className="space-y-2 pt-4">
        <div className="h-8 w-full rounded-lg animate-shimmer" />
        <div className="h-3 w-2/3 rounded animate-shimmer" />
      </div>
    </div>
  );
};

export default ModernLoadingSkeleton;