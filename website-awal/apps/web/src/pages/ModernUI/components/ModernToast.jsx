import React from 'react';
import { CheckCircle2, AlertCircle, Info, XCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// Note: In a real app, this would be managed by a context or state manager.
// This is a presentational component for the showcase.
const ModernToast = ({ type = 'success', message, title, onClose, visible = true }) => {
  if (!visible) return null;

  const config = {
    success: { icon: CheckCircle2, color: 'text-[hsl(var(--ui-success))]', bg: 'bg-[hsl(var(--ui-success))]/10' },
    error: { icon: XCircle, color: 'text-[hsl(var(--ui-danger))]', bg: 'bg-[hsl(var(--ui-danger))]/10' },
    warning: { icon: AlertCircle, color: 'text-[hsl(var(--ui-warning))]', bg: 'bg-[hsl(var(--ui-warning))]/10' },
    info: { icon: Info, color: 'text-[hsl(var(--ui-info))]', bg: 'bg-[hsl(var(--ui-info))]/10' }
  };

  const { icon: Icon, color, bg } = config[type] || config.info;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className="glass-panel rounded-xl p-4 shadow-lg flex items-start gap-4 max-w-sm w-full border-[hsl(var(--border-light))]">
        <div className={cn("p-2 rounded-full", bg)}>
          <Icon className={cn("w-5 h-5", color)} />
        </div>
        <div className="flex-1 pt-1">
          {title && <h4 className="text-sm font-semibold text-[hsl(var(--text-primary))]">{title}</h4>}
          <p className="text-sm text-[hsl(var(--text-secondary))]">{message}</p>
        </div>
        <button onClick={onClose} className="p-1 text-[hsl(var(--text-secondary))] hover:bg-black/5 rounded-lg transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ModernToast;