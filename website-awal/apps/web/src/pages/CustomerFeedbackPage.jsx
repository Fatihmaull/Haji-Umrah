import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Star, MessageSquare as MessageSquareHeart, Award, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';

const CustomerFeedbackPage = () => {
  const ratingData = [
    { name: '5 Bintang', count: 120 },
    { name: '4 Bintang', count: 45 },
    { name: '3 Bintang', count: 15 },
    { name: '2 Bintang', count: 5 },
    { name: '1 Bintang', count: 2 },
  ];

  const loyalCustomers = [
    { id: 1, nama: 'H. Abdullah', trips: 4, status: 'VIP Gold', lastTrip: 'Umroh Plus 2025' },
    { id: 2, nama: 'Hj. Siti Aminah', trips: 3, status: 'VIP Silver', lastTrip: 'Umroh Reguler 2026' },
    { id: 3, nama: 'Keluarga Budi', trips: 2, status: 'Member', lastTrip: 'Umroh VIP 2026' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1>Feedback & Kepuasan Pelanggan</h1>
        <p className="text-muted-foreground mt-2">Survei, rating, dan NPS tracking.</p>
      </div>

      {/* Section 2: Feedback Analytics (Top Level) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="nwh-card">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-amber-100 text-amber-600 rounded-xl">
              <Star className="w-8 h-8 fill-current" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Rata-rata Rating</p>
              <h3 className="text-3xl font-bold text-foreground">4.8 <span className="text-lg text-muted-foreground font-normal">/ 5.0</span></h3>
            </div>
          </CardContent>
        </Card>
        <Card className="nwh-card">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-emerald-100 text-emerald-600 rounded-xl">
              <MessageSquareHeart className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Net Promoter Score (NPS)</p>
              <h3 className="text-3xl font-bold text-foreground">72 <span className="text-sm text-emerald-600 font-normal">Excellent</span></h3>
            </div>
          </CardContent>
        </Card>
        <Card className="nwh-card">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-blue-100 text-blue-600 rounded-xl">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Responden</p>
              <h3 className="text-3xl font-bold text-foreground">187</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <Card className="nwh-card">
          <CardHeader>
            <CardTitle>Distribusi Rating</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingData} layout="vertical" margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Section 1: Post-Journey Survey Form Preview */}
        <Card className="nwh-card">
          <CardHeader>
            <CardTitle>Kirim Survei Baru</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Pilih Rombongan / Jamaah</label>
              <select className="w-full bg-card border border-border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
                <option>Rombongan Umroh Plus - Mei 2026</option>
                <option>Rombongan VIP - Juni 2026</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Template Survei</label>
              <select className="w-full bg-card border border-border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
                <option>Standar Kepuasan Pasca Umroh</option>
                <option>Survei Fasilitas Hotel</option>
              </select>
            </div>
            <button className="nwh-button-primary w-full mt-2">Kirim Survei Sekarang</button>
          </CardContent>
        </Card>
      </div>

      {/* Section 3: Loyalty Program */}
      <Card className="nwh-card overflow-hidden">
        <div className="p-6 border-b border-border bg-muted/30 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Gift className="w-6 h-6 text-primary" />
            <CardTitle>Program Loyalitas & VIP</CardTitle>
          </div>
          <button className="nwh-button-secondary text-xs h-8">Kirim Penawaran Loyalitas</button>
        </div>
        <div className="overflow-x-auto">
          <table className="nwh-table">
            <thead>
              <tr>
                <th>Nama Jamaah</th>
                <th>Total Keberangkatan</th>
                <th>Status Tier</th>
                <th>Perjalanan Terakhir</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loyalCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td className="font-bold">{customer.nama}</td>
                  <td>{customer.trips} Kali</td>
                  <td>
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-bold",
                      customer.status.includes('Gold') ? "bg-amber-100 text-amber-700" : 
                      customer.status.includes('Silver') ? "bg-slate-200 text-slate-700" : "bg-primary/10 text-primary"
                    )}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="text-muted-foreground">{customer.lastTrip}</td>
                  <td>
                    <button className="text-primary text-sm font-semibold hover:underline">Beri Diskon</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default CustomerFeedbackPage;