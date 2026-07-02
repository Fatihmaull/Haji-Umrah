import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const TimeDisplay = () => {
  const [times, setTimes] = useState({
    jakarta: '',
    makkah: '',
    madinah: ''
  });

  useEffect(() => {
    const updateTimes = () => {
      const now = new Date();
      
      const options = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
      
      setTimes({
        jakarta: new Intl.DateTimeFormat('id-ID', { ...options, timeZone: 'Asia/Jakarta' }).format(now),
        makkah: new Intl.DateTimeFormat('en-SA', { ...options, timeZone: 'Asia/Riyadh' }).format(now),
        madinah: new Intl.DateTimeFormat('en-SA', { ...options, timeZone: 'Asia/Riyadh' }).format(now)
      });
    };

    updateTimes();
    const interval = setInterval(updateTimes, 1000);
    return () => clearInterval(interval);
  }, []);

  const TimeBlock = ({ label, time }) => (
    <div className="flex flex-col items-center justify-center px-3 border-r border-[hsl(var(--gold))/0.2] last:border-0">
      <span className="text-[10px] text-[hsl(var(--gold))/0.8] uppercase tracking-wider font-semibold">{label}</span>
      <div className="flex items-center gap-1.5 text-[hsl(var(--cream))] font-medium">
        <Clock className="w-3 h-3 text-[hsl(var(--gold))]" />
        <span className="tabular-nums tracking-wide">{time}</span>
      </div>
    </div>
  );

  return (
    <div className="hidden md:flex items-center bg-[hsl(var(--dark-brown))/0.5] rounded-xl border border-[hsl(var(--gold))/0.2] py-1 shadow-inner">
      <TimeBlock label="Jakarta" time={times.jakarta} />
      <TimeBlock label="Makkah" time={times.makkah} />
      <TimeBlock label="Madinah" time={times.madinah} />
    </div>
  );
};

export default TimeDisplay;