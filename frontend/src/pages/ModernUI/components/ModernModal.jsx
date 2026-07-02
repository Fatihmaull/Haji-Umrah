import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const ModernModal = ({ isOpen, onClose, title, description, children, footer, className }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn("sm:max-w-[500px] rounded-2xl p-0 overflow-hidden border-[hsl(var(--border-light))] modern-shadow-hover gap-0 bg-[hsl(var(--card-bg))] transition-all duration-250", className)}>
        <DialogHeader className="px-6 py-5 border-b border-[hsl(var(--border-light))] bg-[hsl(var(--bg-light))]">
          <DialogTitle className="text-lg font-bold text-[hsl(var(--navy-primary))]">{title}</DialogTitle>
          {description && <DialogDescription className="text-sm text-[hsl(var(--text-secondary))]">{description}</DialogDescription>}
        </DialogHeader>
        <div className="px-6 py-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {children}
        </div>
        {footer && (
          <DialogFooter className="px-6 py-4 border-t border-[hsl(var(--border-light))] bg-[hsl(var(--bg-light))] sm:justify-end gap-2">
            {footer}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ModernModal;