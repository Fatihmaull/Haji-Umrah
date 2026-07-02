import React, { useCallback } from 'react';
import { useRealTimeData } from '@/hooks/useRealTimeData';
import pb from '@/lib/pocketbaseClient';
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Bell, CheckCircle2, MessageCircle, Mail, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const JamaahMonitoringPage = () => {
  const fetchMonitoring = useCallback(async () => {
    const res = await pb.collection('nwh_jamaah').getList(1, 20, { $autoCancel: false });
    
    return res.items.map((item, i) => ({
      id: item.id,
      nama: item.nama,
      nup: item.nup,
      paket: item.paket,
      agent: 'Ahmad H',
      status: i % 4 === 0 ? 'Tertinggal' : 'Sesuai Target',
      progress: Math.floor(Math.random() * 100),
      daysInStage: Math.floor(Math.random() * 15),
      lastUpdate: new Date().toISOString()
    }));
  }, []);

  const { data, loading } = useRealTimeData(fetchMonitoring, 10000);

  if (loading && !data) return <Skeleton className="w-full h-[600px] rounded-xl" />;

  const alerts = [
    { type: 'danger', icon: AlertTriangle, text: '3 Jamaah tertinggal cicilan lebih dari 7 hari.', action: 'Tindak Lanjuti' },
    { type: 'warning', icon: Bell, text: 'Dokumen visa 5 jamaah belum lengkap (H-14).', action: 'Lihat Detail' },
    { type: 'success', icon: CheckCircle2, text: '20 Jamaah telah lunas minggu ini.', action: 'Tutup' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1>Monitoring Status Jamaah</h1>
        <p className="text-muted-foreground mt-2">Pantau status, peringatan cerdas, dan progres seluruh jamaah.</p>
      </div>

      {/* Smart Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {alerts.map((alert, i) => {
          const isDanger = alert.type === 'danger';
          const isWarning = alert.type === 'warning';
          return (
            <Card key={i} className={cn(
              "border-none shadow-md rounded-xl",
              isDanger ? "bg-red-50 text-red-900" : 
              isWarning ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"
            )}>
              <CardContent className="p-4 flex items-start gap-3">
                <alert.icon className={cn("w-5 h-5 shrink-0 mt-0.5", 
                  isDanger ? "text-red-600" : isWarning ? "text-amber-600" : "text-emerald-600"
                )} />
                <div className="flex-1">
                  <p className="text-sm font-medium leading-snug">{alert.text}</p>
                  <button className="text-xs font-bold underline mt-2 hover:opacity-80">
                    {alert.action}
                  </button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Monitoring Table */}
      <div className="nwh-table-container">
        <div className="p-4 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] flex justify-between items-center">
          <h3 className="font-bold">Daftar Jamaah</h3>
        </div>
        <table className="nwh-table">
          <thead>
            <tr>
              <th>Jamaah</th>
              <th>Paket</th>
              <th className="text-center">Status Saat Ini</th>
              <th>Progres</th>
              <th>Hari di Tahap</th>
              <th className="text-right">Aksi Berikutnya</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((item) => (
              <tr key={item.id} className="group">
                <td>
                  <p className="font-bold text-foreground">{item.nama}</p>
                  <p className="text-xs text-muted-foreground">{item.nup}</p>
                </td>
                <td className="font-medium">{item.paket}</td>
                <td className="text-center">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold border",
                    item.status === 'Tertinggal' ? "bg-red-50 text-red-600 border-red-200" : "bg-emerald-50 text-emerald-600 border-emerald-200"
                  )}>
                    {item.status}
                  </span>
                </td>
                <td className="w-48">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full rounded-full", item.status === 'Tertinggal' ? "bg-red-500" : "bg-primary")}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-muted-foreground w-8">{item.progress}%</span>
                  </div>
                </td>
                <td className="font-medium text-muted-foreground">
                  <span className={item.daysInStage > 10 ? 'text-red-500 font-bold' : ''}>{item.daysInStage} Hari</span>
                </td>
                <td>
                  <div className="flex justify-end gap-2 opacity-10 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => toast.success('Kirim WhatsApp')} className="p-1.5 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors" aria-label="Kirim WhatsApp">
                      <MessageCircle className="w-4 h-4" />
                    </button>
                    <button onClick={() => toast.success('Kirim Email')} className="p-1.5 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors" aria-label="Kirim Email">
                      <Mail className="w-4 h-4" />
                    </button>
                    <button onClick={() => toast.success('Hubungi')} className="p-1.5 bg-muted text-foreground rounded hover:bg-muted/80 transition-colors" aria-label="Hubungi">
                      <Phone className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default JamaahMonitoringPage;