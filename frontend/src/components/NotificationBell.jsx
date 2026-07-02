import React, { useState } from 'react';
import { Bell, AlertTriangle, Info, CheckCircle2, FileWarning, Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const NotificationBell = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(5);

  const notifications = [
    { id: 1, type: 'danger', icon: AlertTriangle, message: '8 jamaah belum lunas', time: '2 jam lalu', path: '/jamaah' },
    { id: 2, type: 'warning', icon: FileWarning, message: '5 pembayaran menunggu verifikasi', time: '3 jam lalu', path: '/pembayaran' },
    { id: 3, type: 'danger', icon: AlertTriangle, message: '3 invoice jatuh tempo', time: '5 jam lalu', path: '/invoice' },
    { id: 4, type: 'info', icon: Info, message: '4 dokumen belum lengkap', time: '1 hari lalu', path: '/document-management' },
    { id: 5, type: 'success', icon: CheckCircle2, message: 'Komisi agen siap diproses', time: '2 hari lalu', path: '/komisi' },
  ];

  const handleMarkAllRead = () => {
    setUnreadCount(0);
  };

  const handleNotificationClick = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button className="relative p-2 rounded-full hover:bg-muted/50 transition-colors outline-none">
          <Bell className="w-6 h-6 text-foreground" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C2410C] text-[10px] font-bold text-white border-2 border-white">
              {unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[350px] p-0 bg-white border border-[#DDE7DF] shadow-lg rounded-xl overflow-hidden" align="end">
        <div className="flex justify-between items-center p-4 border-b border-[#DDE7DF] bg-[#F9FAF9]">
          <h4 className="font-bold text-foreground">Notifikasi</h4>
          {unreadCount > 0 && (
            <button 
              onClick={handleMarkAllRead}
              className="text-xs font-semibold text-primary hover:text-primary/80 flex items-center gap-1"
            >
              <Check className="w-3 h-3" /> Tandai dibaca
            </button>
          )}
        </div>
        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
          {notifications.map((notif) => (
            <div 
              key={notif.id}
              onClick={() => handleNotificationClick(notif.path)}
              className={cn(
                "flex items-start gap-3 p-4 border-b border-[#DDE7DF]/50 hover:bg-muted/30 cursor-pointer transition-colors",
                unreadCount > 0 ? "bg-white" : "opacity-70"
              )}
            >
              <div className={cn(
                "p-2 rounded-full shrink-0",
                notif.type === 'danger' ? "bg-red-50 text-[#C2410C]" :
                notif.type === 'warning' ? "bg-amber-50 text-[#D97706]" :
                notif.type === 'success' ? "bg-green-50 text-[#15803D]" :
                "bg-blue-50 text-[#2563EB]"
              )}>
                <notif.icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground leading-tight">{notif.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{notif.time}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="p-3 bg-[#F9FAF9] text-center border-t border-[#DDE7DF]">
          <button className="text-sm font-bold text-primary hover:underline">
            Lihat semua notifikasi
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;