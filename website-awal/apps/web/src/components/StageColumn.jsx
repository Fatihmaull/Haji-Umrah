import React from 'react';

const StageColumn = ({ title, count, colorClass, children, onDrop, onDragOver }) => {
  return (
    <div 
      className="flex flex-col h-full min-w-[280px] max-w-[320px] bg-[hsl(var(--muted))]/30 rounded-2xl border border-[hsl(var(--border))] overflow-hidden"
      onDrop={onDrop}
      onDragOver={onDragOver}
    >
      <div className={`p-4 border-b border-[hsl(var(--border))] flex justify-between items-center bg-white`}>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${colorClass}`}></div>
          <h3 className="font-bold text-[hsl(var(--secondary))]">{title}</h3>
        </div>
        <span className="bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] text-xs font-bold px-2 py-1 rounded-full">
          {count}
        </span>
      </div>
      
      <div className="p-3 flex-1 overflow-y-auto space-y-3 custom-scrollbar">
        {children}
      </div>
    </div>
  );
};

export default StageColumn;