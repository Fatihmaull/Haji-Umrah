import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { Lightbulb, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const PredictiveAnalyticsPage = () => {
  // Mock Data for UI implementation
  const predictionData = [
    { month: 'Apr', actual: 120, predicted: 120 },
    { month: 'Mei', actual: 145, predicted: 140 },
    { month: 'Jun', actual: 130, predicted: 135 },
    { month: 'Jul', actual: null, predicted: 160 },
    { month: 'Ags', actual: null, predicted: 180 },
    { month: 'Sep', actual: null, predicted: 150 },
  ];

  const trendData = [
    { name: 'Reguler', value: 45 },
    { name: 'Plus', value: 35 },
    { name: 'VIP', value: 20 },
  ];

  const churnRiskData = [
    { id: 1, nama: 'Bapak Ahmad', paket: 'VIP', risk: 85, alasan: 'Keterlambatan cicilan 2x', rekomendasi: 'Tawarkan restrukturisasi' },
    { id: 2, nama: 'Ibu Siti', paket: 'Reguler', risk: 60, alasan: 'Tidak merespon WA', rekomendasi: 'Hubungi via telepon' },
    { id: 3, nama: 'Bapak Budi', paket: 'Plus', risk: 15, alasan: 'Dokumen belum lengkap', rekomendasi: 'Kirim reminder otomatis' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1>Analitik Prediktif</h1>
        <p className="text-muted-foreground mt-2">Prediksi penjualan, tren, dan rekomendasi berbasis AI.</p>
      </div>

      {/* Section 1: Prediksi Penjualan */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="nwh-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-2">Prediksi Jamaah Bulan Depan</p>
            <h3 className="text-3xl font-bold text-primary">160 <span className="text-sm font-normal text-emerald-600">+15%</span></h3>
          </CardContent>
        </Card>
        <Card className="nwh-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-2">Prediksi Pendapatan</p>
            <h3 className="text-3xl font-bold text-primary">{formatCurrency(4800000000)}</h3>
          </CardContent>
        </Card>
        <Card className="nwh-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-2">Prediksi Komisi Cair</p>
            <h3 className="text-3xl font-bold text-primary">{formatCurrency(240000000)}</h3>
          </CardContent>
        </Card>
        <Card className="nwh-card bg-primary text-primary-foreground">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-primary-foreground/80 mb-2">Confidence Level AI</p>
            <h3 className="text-3xl font-bold">92%</h3>
          </CardContent>
        </Card>
      </div>

      <Card className="nwh-card">
        <CardHeader>
          <CardTitle>Prediksi Penjualan 3 Bulan ke Depan</CardTitle>
        </CardHeader>
        <CardContent className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={predictionData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="actual" name="Aktual" stroke="hsl(var(--chart-1))" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="predicted" name="Prediksi AI" stroke="hsl(var(--chart-2))" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Section 2 & 3: Trend & Churn */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="nwh-card lg:col-span-1">
          <CardHeader>
            <CardTitle>Tren Paket Bulan Ini</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={trendData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {trendData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="nwh-card lg:col-span-2">
          <CardHeader>
            <CardTitle>Prediksi Churn (Risiko Batal)</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="nwh-table">
              <thead>
                <tr>
                  <th>Jamaah</th>
                  <th>Risiko</th>
                  <th>Alasan Potensial</th>
                  <th>Rekomendasi AI</th>
                </tr>
              </thead>
              <tbody>
                {churnRiskData.map((row) => (
                  <tr key={row.id}>
                    <td className="font-medium">{row.nama}</td>
                    <td>
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-bold",
                        row.risk > 70 ? "bg-red-100 text-red-700" : row.risk > 40 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                      )}>
                        {row.risk}%
                      </span>
                    </td>
                    <td className="text-muted-foreground">{row.alasan}</td>
                    <td className="font-medium text-primary">{row.rekomendasi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Section 4: Smart Recommendations */}
      <Card className="nwh-card bg-gradient-to-br from-primary/5 to-accent/10 border-accent/20">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-accent/20 text-accent-foreground rounded-xl">
              <Lightbulb className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-foreground mb-2">Rekomendasi Cerdas AI</h3>
              <p className="text-muted-foreground mb-4">Berdasarkan tren historis, bulan Juli akan mengalami lonjakan permintaan untuk Paket Plus. Disarankan untuk meningkatkan alokasi marketing budget sebesar 20% pada minggu pertama Juli.</p>
              <button className="nwh-button-primary">Terapkan Rekomendasi</button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PredictiveAnalyticsPage;