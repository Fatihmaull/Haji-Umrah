import React from 'react';
import { AlertTriangle, ChevronRight } from 'lucide-react';

const AlertCard = ({ title, description, type = 'warning', onClick }) => {
  const styles = {
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    danger: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded-2xl border ${styles[type]} flex items-start gap-4 cursor-pointer hover:shadow-md transition-all`}
    >
      <div className="mt-1">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-sm mb-1">{title}</h4>
        <p className="text-xs opacity-80">{description}</p>
      </div>
      <ChevronRight className="w-5 h-5 opacity-50" />
    </div>
  );
};

export default AlertCard;