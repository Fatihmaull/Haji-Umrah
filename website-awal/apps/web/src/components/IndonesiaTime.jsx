
import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const IndonesiaTime = () => {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = { 
        timeZone: 'Asia/Jakarta', 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit', 
        hour12: false 
      };
      setTime(new Intl.DateTimeFormat('id-ID', options).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-start bg-white/5 border border-white/10 rounded-xl px-4 py-2 backdrop-blur-sm min-w-[140px]">
      <span className="text-[10px] text-white/50 uppercase tracking-widest font-bold mb-0.5">Waktu Indonesia</span>
      <div className="flex items-center gap-2">
        <Clock className="w-3.5 h-3.5 text-[hsl(var(--primary))]" />
        <span className="text-white font-mono font-medium tabular-nums tracking-wide">{time}</span>
      </div>
    </div>
  );
};

export default IndonesiaTime;
