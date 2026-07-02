import React from 'react';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

const TimelineItem = ({ title, date, status, isLast }) => {
  const isCompleted = status === 'completed';
  const isActive = status === 'active';

  return (
    <div className="flex gap-4 relative">
      {!isLast && (
        <div className={`absolute left-3 top-8 bottom-[-16px] w-0.5 ${isCompleted ? 'bg-emerald-500' : 'bg-[hsl(var(--border))]'}`}></div>
      )}
      
      <div className="relative z-10 mt-1">
        {isCompleted ? (
          <CheckCircle2 className="w-6 h-6 text-emerald-500 bg-white rounded-full" />
        ) : isActive ? (
          <Clock className="w-6 h-6 text-amber-500 bg-white rounded-full" />
        ) : (
          <Circle className="w-6 h-6 text-[hsl(var(--muted-foreground))] bg-white rounded-full" />
        )}
      </div>
      
      <div className="pb-8">
        <h4 className={`font-bold ${isCompleted || isActive ? 'text-[hsl(var(--secondary))]' : 'text-[hsl(var(--muted-foreground))]'}`}>
          {title}
        </h4>
        {date && (
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{date}</p>
        )}
      </div>
    </div>
  );
};

export default TimelineItem;