import React from 'react';
import { cn } from '@/lib/utils';

const BentoGrid = ({ children, className }) => {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6", className)}>
      {children}
    </div>
  );
};

export default BentoGrid;