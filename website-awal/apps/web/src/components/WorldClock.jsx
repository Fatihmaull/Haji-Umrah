import React, { useState, useEffect } from 'react';

const WorldClock = () => {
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

  return (
    <div className="flex flex-col md:flex-row md:gap-6 items-center justify-center font-medium text-[12px] text-[#1F2933]">
      <div className="flex justify-between w-full md:w-auto gap-2">
        <span className="opacity-70 font-semibold tracking-wider">JAKARTA</span>
        <span className="tabular-nums font-bold text-primary">{times.jakarta}</span>
      </div>
      <div className="hidden md:block w-px h-4 bg-muted"></div>
      <div className="flex justify-between w-full md:w-auto gap-2">
        <span className="opacity-70 font-semibold tracking-wider">MAKKAH</span>
        <span className="tabular-nums font-bold text-primary">{times.makkah}</span>
      </div>
      <div className="hidden md:block w-px h-4 bg-muted"></div>
      <div className="flex justify-between w-full md:w-auto gap-2">
        <span className="opacity-70 font-semibold tracking-wider">MADINAH</span>
        <span className="tabular-nums font-bold text-primary">{times.madinah}</span>
      </div>
    </div>
  );
};

export default WorldClock;