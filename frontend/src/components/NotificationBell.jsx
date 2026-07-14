import React, { useState, useEffect, useCallback } from 'react';
import { Bell, AlertTriangle, Info, CheckCircle2, XCircle, Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import pb from '@/lib/pocketbaseClient.js';

const API = import.meta.env.VITE_API_URL || '';

const ICONS = {
  error: { icon: XCircle, cls: 'bg-red-50 text-[#C2410C]' },
  warning: { icon: AlertTriangle, cls: 'bg-amber-50 text-[#D97706]' },
  success: { icon: CheckCircle2, cls: 'bg-green-50 text-[#15803D]' },
  info: { icon: Info, cls: 'bg-blue-50 text-[#2563EB]' },
};

const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr.replace(' ', 'T'));
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (isNaN(diff)) return '';
  if (diff < 60) return 'Baru saja';
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  return `${Math.floor(diff / 86400)} hari lalu`;
};

const NotificationBell = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const authHeaders = () => ({ Authorization: `Bearer ${pb.authStore.token}` });

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/notifications`, { headers: authHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setNotifications(data.items || []);
      setUnreadCount(data.unread || 0);
    } catch (e) {
      // Diam-diam gagal — jangan ganggu UI utama.
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const t = setInterval(fetchNotifications, 60000); // refresh tiap 1 menit
    return () => clearInterval(t);
  }, [fetchNotifications]);

  const handleMarkAllRead = async () => {
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    try {
      await fetch(`${API}/api/notifications/read-all`, { method: 'PATCH', headers: authHeaders() });
    } catch (e) { /* noop */ }
  };

  const handleClick = async (notif) => {
    setIsOpen(false);
    if (!notif.is_read) {
      setUnreadCount((c) => Math.max(0, c - 1));
      try {
        await fetch(`${API}/api/notifications/${notif.id}/read`, { method: 'PATCH', headers: authHeaders() });
      } catch (e) { /* noop */ }
    }
    if (notif.link) navigate(notif.link);
  };

  return (
    <Popover open={isOpen} onOpenChange={(o) => { setIsOpen(o); if (o) fetchNotifications(); }}>
      <PopoverTrigger asChild>
        <button className="relative p-2 rounded-full hover:bg-muted/50 transition-colors outline-none">
          <Bell className="w-5 h-5 text-gray-500" />
          {unreadCount > 0 && (
            <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-[#C2410C] text-[10px] font-bold text-white border-2 border-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[350px] p-0 bg-white border border-[#DDE7DF] shadow-lg rounded-xl overflow-hidden" align="end">
        <div className="flex justify-between items-center p-4 border-b border-[#DDE7DF] bg-[#F9FAF9]">
          <h4 className="font-bold text-foreground">Notifikasi</h4>
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} className="text-xs font-semibold text-primary hover:text-primary/80 flex items-center gap-1">
              <Check className="w-3 h-3" /> Tandai dibaca
            </button>
          )}
        </div>
        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">Belum ada notifikasi</div>
          ) : (
            notifications.map((notif) => {
              const conf = ICONS[notif.type] || ICONS.info;
              const Icon = conf.icon;
              return (
                <div
                  key={notif.id}
                  onClick={() => handleClick(notif)}
                  className={cn(
                    'flex items-start gap-3 p-4 border-b border-[#DDE7DF]/50 hover:bg-muted/30 cursor-pointer transition-colors',
                    notif.is_read ? 'opacity-60' : 'bg-white'
                  )}
                >
                  <div className={cn('p-2 rounded-full shrink-0', conf.cls)}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground leading-tight">{notif.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notif.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{timeAgo(notif.created_at)}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
