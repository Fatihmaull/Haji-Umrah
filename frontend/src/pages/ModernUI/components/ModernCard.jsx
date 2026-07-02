import React from 'react';
import { cn } from '@/lib/utils';

const ModernCard = ({ children, className, hover = true, padding = "p-6", variant = "default", ...props }) => {
  const isProfile = variant === 'profile';
  
  return (
    <div 
      className={cn(
        "relative rounded-[16px] overflow-hidden transition-all duration-300",
        
        // Base variants
        isProfile 
          ? "bg-[hsl(var(--profile-bg))] border-2 border-[hsl(var(--profile-border))] shadow-lg text-[hsl(var(--profile-heading))]" 
          : "bg-[hsl(var(--card))] border border-[hsl(var(--border))] shadow-sm text-[hsl(var(--card-foreground))]",
        
        // Hover variants
        hover && isProfile && "hover:-translate-y-1 hover:shadow-xl hover:border-[hsl(var(--profile-heading))]/80",
        hover && !isProfile && "hover:-translate-y-1 hover:shadow-md hover:border-[hsl(var(--border))]/80",
        
        padding,
        className
      )}
      {...props}
    >
      {/* Subtle top border gradient for extra modern feel (hidden on profile variant to ensure high contrast solid border) */}
      {!isProfile && (
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[hsl(var(--border))]/50 to-transparent" />
      )}
      {children}
    </div>
  );
};

export default ModernCard;