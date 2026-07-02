import React from 'react';
import { cn } from '@/lib/utils';

export const FormGroup = ({ children, className }) => (
  <div className={cn("space-y-6", className)}>{children}</div>
);

export const FormField = ({ label, error, children, required }) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-sm font-medium text-[hsl(var(--text-primary))]">
        {label} {required && <span className="text-[hsl(var(--ui-danger))]">*</span>}
      </label>
    )}
    {children}
    {error && <span className="text-xs text-[hsl(var(--ui-danger))] mt-1">{error}</span>}
  </div>
);

export const ModernInput = React.forwardRef(({ className, error, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border border-[hsl(var(--border-light))] bg-white px-3 py-2 text-sm text-[hsl(var(--text-primary))] transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-[hsl(var(--navy-primary))]/20 focus:border-[hsl(var(--navy-primary))]",
        "placeholder:text-[hsl(var(--text-secondary))]/60",
        error && "border-[hsl(var(--ui-danger))] focus:ring-[hsl(var(--ui-danger))]/20 focus:border-[hsl(var(--ui-danger))]",
        className
      )}
      {...props}
    />
  );
});

ModernInput.displayName = 'ModernInput';

const ModernForm = ({ children, onSubmit, className }) => {
  return (
    <form onSubmit={onSubmit} className={cn("w-full", className)}>
      {children}
    </form>
  );
};

export default ModernForm;