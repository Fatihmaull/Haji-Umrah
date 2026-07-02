import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MessageCircle, Users, BarChart2, Play, Pause, Edit } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const MarketingCampaignsPage = () => {
  const emailSequences = [
    { id: 1, name: 'Welcome Series', trigger: 'Pendaftaran Baru', status: 'Active', sent: 1240, openRate: '68%' },
    { id: 2, name: 'Reminder Cicilan', trigger: 'H-7 Jatuh Tempo', status: 'Active', sent: 850, openRate: '82%' },
    { id: 3, name: 'Pre-Departure Briefing', trigger: 'H-14 Keberangkatan', status: 'Inactive', sent: 320, openRate: '95%' },
  ];

  const waAutomations = [
    { id: 1, name: 'Notifikasi Pembayaran Diterima', recipients: 450, status: 'Active', clickRate: '12%' },
    { id: 2, name: 'Promo Umroh Plus Ramadhan', recipients: 2100, status: 'Active', clickRate: '8%' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1>Kampanye Marketing Otomatis</h1>
          <p className="text-muted-foreground mt-2">Email, WhatsApp, dan SMS automation.</p>
        </div>
        <button className="nwh-button-primary">Buat Kampanye Baru</button>
      </div>

      {/* Section 4: Campaign Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="nwh-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Total Kampanye Aktif</p>
            <h3 className="text-3xl font-bold text-foreground">12</h3>
          </CardContent>
        </Card>
        <Card className="nwh-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Total Penerima (Bulan Ini)</p>
            <h3 className="text-3xl font-bold text-foreground">4,520</h3>
          </CardContent>
        </Card>
        <Card className="nwh-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Rata-rata Open Rate</p>
            <h3 className="text-3xl font-bold text-emerald-600">74.5%</h3>
          </CardContent>
        </Card>
        <Card className="nwh-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Konversi dari Kampanye</p>
            <h3 className="text-3xl font-bold text-primary">8.2%</h3>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 1: Email Sequences */}
        <Card className="nwh-card overflow-hidden">
          <div className="p-6 border-b border-border bg-muted/30 flex items-center gap-3">
            <Mail className="w-5 h-5 text-primary" />
            <CardTitle>Email Sequences</CardTitle>
          </div>
          <div className="overflow-x-auto">
            <table className="nwh-table">
              <thead>
                <tr>
                  <th>Nama Sequence</th>
                  <th>Trigger</th>
                  <th>Status</th>
                  <th>Open Rate</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {emailSequences.map((seq) => (
                  <tr key={seq.id}>
                    <td className="font-bold">{seq.name}</td>
                    <td className="text-muted-foreground text-sm">{seq.trigger}</td>
                    <td>
                      <Badge variant={seq.status === 'Active' ? 'default' : 'secondary'}>{seq.status}</Badge>
                    </td>
                    <td className="font-medium">{seq.openRate}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="p-1.5 text-muted-foreground hover:text-primary"><Edit className="w-4 h-4"/></button>
                        <button className="p-1.5 text-muted-foreground hover:text-primary">
                          {seq.status === 'Active' ? <Pause className="w-4 h-4"/> : <Play className="w-4 h-4"/>}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Section 2: WhatsApp Automation */}
        <Card className="nwh-card overflow-hidden">
          <div className="p-6 border-b border-border bg-muted/30 flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-emerald-600" />
            <CardTitle>WhatsApp Automation</CardTitle>
          </div>
          <div className="overflow-x-auto">
            <table className="nwh-table">
              <thead>
                <tr>
                  <th>Nama Kampanye</th>
                  <th>Penerima</th>
                  <th>Status</th>
                  <th>Click Rate</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {waAutomations.map((wa) => (
                  <tr key={wa.id}>
                    <td className="font-bold">{wa.name}</td>
                    <td className="text-muted-foreground text-sm">{wa.recipients}</td>
                    <td>
                      <Badge variant={wa.status === 'Active' ? 'default' : 'secondary'} className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200">{wa.status}</Badge>
                    </td>
                    <td className="font-medium">{wa.clickRate}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="p-1.5 text-muted-foreground hover:text-primary"><Edit className="w-4 h-4"/></button>
                        <button className="p-1.5 text-muted-foreground hover:text-primary"><Pause className="w-4 h-4"/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Section 3: Segmentation */}
      <Card className="nwh-card overflow-hidden">
        <div className="p-6 border-b border-border bg-muted/30 flex items-center gap-3">
          <Users className="w-5 h-5 text-primary" />
          <CardTitle>Segmentasi Audiens</CardTitle>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-border rounded-xl hover:border-primary transition-colors cursor-pointer">
            <h4 className="font-bold mb-1">Jamaah Lunas (Bulan Ini)</h4>
            <p className="text-sm text-muted-foreground mb-3">Kriteria: Status = Lunas, Tanggal = Bulan Ini</p>
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold text-primary">142</span>
              <button className="text-xs font-semibold text-primary hover:underline">Kirim Kampanye</button>
            </div>
          </div>
          <div className="p-4 border border-border rounded-xl hover:border-primary transition-colors cursor-pointer">
            <h4 className="font-bold mb-1">Prospek VIP</h4>
            <p className="text-sm text-muted-foreground mb-3">Kriteria: Paket = VIP, Status = Prospek/Penawaran</p>
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold text-primary">56</span>
              <button className="text-xs font-semibold text-primary hover:underline">Kirim Kampanye</button>
            </div>
          </div>
          <div className="p-4 border border-border rounded-xl hover:border-primary transition-colors cursor-pointer flex items-center justify-center bg-muted/20">
            <button className="flex items-center gap-2 text-primary font-semibold">
              <span className="text-xl">+</span> Buat Segmen Baru
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default MarketingCampaignsPage;