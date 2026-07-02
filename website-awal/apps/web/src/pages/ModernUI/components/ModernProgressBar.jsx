import React from 'react';
import { cn } from '@/lib/utils';

const ModernProgressBar = ({ progress = 0, className, showLabel = false }) => {
  // 0-30% red, 31-79% yellow, 80-99% blue, 100% green
  const getColor = (val) => {
    if (val <= 30) return 'hsl(var(--ui-danger))';
    if (val <= 79) return 'hsl(var(--ui-warning))';
    if (val < 100) return 'hsl(var(--ui-info))';
    return 'hsl(var(--ui-success))';
  };

  const safeProgress = Math.min(Math.max(progress, 0), 100);
  const color = getColor(safeProgress);

  return (
    <div className={cn("w-full flex flex-col gap-1.5", className)}>
      <div className="relative h-2.5 w-full bg-[hsl(var(--border-light))] rounded-full overflow-hidden">
        <div 
          className="absolute top-0 left-0 h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${safeProgress}%`, backgroundColor: color }}
        />
        {/* Shimmer effect over the progress bar */}
        <div className="absolute top-0 left-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
      </div>
      {showLabel && (
        <div className="flex justify-end">
          <span className="text-xs font-medium text-[hsl(var(--text-secondary))]" style={{ color }}>
            {safeProgress}%
          </span>
        </div>
      )}
    </div>
  );
};

export default ModernProgressBar;