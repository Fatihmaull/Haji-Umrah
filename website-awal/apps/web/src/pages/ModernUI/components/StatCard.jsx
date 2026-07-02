import React from 'react';
import ModernCard from './ModernCard.jsx';
import ModernBadge from './ModernBadge.jsx';
import ModernProgressBar from './ModernProgressBar.jsx';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  progress, 
  badge, 
  trend, 
  colSpan = 1,
  className 
}) => {
  return (
    <ModernCard 
      className={cn(
        "flex flex-col h-full justify-between gap-4",
        colSpan === 2 && "md:col-span-2",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[hsl(var(--text-secondary))]">{title}</p>
          <h3 className="text-2xl font-bold text-[hsl(var(--text-primary))]" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {value}
          </h3>
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-[hsl(var(--bg-light))] border border-[hsl(var(--border-light))] flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-[hsl(var(--navy-primary))]" />
          </div>
        )}
      </div>

      <div className="mt-auto pt-2 flex items-center justify-between">
        {progress !== undefined && (
          <div className="w-full">
            <ModernProgressBar progress={progress} showLabel />
          </div>
        )}
        
        {badge && (
          <ModernBadge variant={badge.variant}>{badge.text}</ModernBadge>
        )}

        {trend !== undefined && (
          <div className={cn(
            "flex items-center gap-1 text-sm font-medium",
            trend > 0 ? "text-[hsl(var(--ui-danger))]" : "text-[hsl(var(--ui-success))]"
          )}>
            {trend > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
    </ModernCard>
  );
};

export default StatCard;