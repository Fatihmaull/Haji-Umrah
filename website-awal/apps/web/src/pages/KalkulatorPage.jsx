import React, { useState } from 'react';
import Layout from '@/components/Layout.jsx';
import ModernCard from '@/pages/ModernUI/components/ModernCard.jsx';
import ModernForm, { FormGroup, FormField, ModernInput } from '@/pages/ModernUI/components/ModernForm.jsx';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { formatCurrency } from '@/lib/utils';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Calculator, Save, Download } from 'lucide-react';
import { toast } from 'sonner';

const KalkulatorPage = () => {
  // Tab 1: Cicilan
  const [cicilan, setCicilan] = useState({ harga: 35000000, dp: 20, tenor: 12 });
  const totalDp = cicilan.harga * (cicilan.dp / 100);
  const sisaBayar = cicilan.harga - totalDp;
  const perBulan = sisaBayar / cicilan.tenor;

  const cicilanData = Array.from({ length: cicilan.tenor }).map((_, i) => ({
    bulan: `Bln ${i + 1}`,
    pembayaran: perBulan,
    sisa: sisaBayar - (perBulan * (i + 1))
  }));

  // Tab 2: Profit Margin
  const [margin, setMargin] = useState({ hargaJual: 35000000, biayaOps: 25000000, komisi: 1500000 });
  const totalBiaya = margin.biayaOps + margin.komisi;
  const profit = margin.hargaJual - totalBiaya;
  const marginPersen = margin.hargaJual > 0 ? ((profit / margin.hargaJual) * 100).toFixed(2) : 0;
  
  const marginData = [
    { name: 'Biaya Operasional', value: margin.biayaOps },
    { name: 'Komisi', value: margin.komisi },
    { name: 'Profit', value: profit > 0 ? profit : 0 },
  ];
  const COLORS = ['hsl(var(--ui-info))', 'hsl(var(--ui-warning))', 'hsl(var(--ui-success))'];

  // Tab 3: Komisi Marketing
  const [komisi, setKomisi] = useState({ nilaiPaket: 35000000, persentase: 5, jumlahJamaah: 10 });
  const komisiPerJamaah = komisi.nilaiPaket * (komisi.persentase / 100);
  const totalKomisi = komisiPerJamaah * komisi.jumlahJamaah;

  return (
    <Layout>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[hsl(var(--navy-primary))] flex items-center justify-center text-white">
          <Calculator className="w-5 h-5" />
        </div>
        <h2 className="text-2xl font-bold text-[hsl(var(--navy-primary))]">Kalkulator Keuangan</h2>
      </div>

      <Tabs defaultValue="cicilan" className="w-full">
        <TabsList className="bg-[hsl(var(--bg-light))] border border-[hsl(var(--border-light))] p-1 h-auto rounded-xl flex flex-wrap lg:inline-flex mb-6">
          <TabsTrigger value="cicilan" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2">Cicilan Jamaah</TabsTrigger>
          <TabsTrigger value="margin" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2">Profit Margin</TabsTrigger>
          <TabsTrigger value="komisi" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2">Komisi Marketing</TabsTrigger>
        </TabsList>

        <TabsContent value="cicilan">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ModernCard className="lg:col-span-1">
              <h3 className="text-lg font-bold mb-4">Parameter Simulasi</h3>
              <ModernForm>
                <FormGroup>
                  <FormField label="Harga Paket (Rp)">
                    <ModernInput type="number" value={cicilan.harga} onChange={e => setCicilan({...cicilan, harga: Number(e.target.value)})} />
                  </FormField>
                  <FormField label="Uang Muka (DP %)">
                    <ModernInput type="number" value={cicilan.dp} onChange={e => setCicilan({...cicilan, dp: Number(e.target.value)})} />
                  </FormField>
                  <FormField label="Tenor (Bulan)">
                    <ModernInput type="number" value={cicilan.tenor} onChange={e => setCicilan({...cicilan, tenor: Number(e.target.value)})} />
                  </FormField>
                </FormGroup>
              </ModernForm>
              <div className="mt-6 pt-6 border-t border-[hsl(var(--border-light))] space-y-4">
                <div className="flex justify-between">
                  <span className="text-[hsl(var(--text-secondary))]">Total DP</span>
                  <span className="font-bold">{formatCurrency(totalDp)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[hsl(var(--text-secondary))]">Sisa Pembayaran</span>
                  <span className="font-bold text-[hsl(var(--ui-danger))]">{formatCurrency(sisaBayar)}</span>
                </div>
                <div className="flex justify-between p-3 bg-[hsl(var(--navy-primary))] text-white rounded-xl">
                  <span>Cicilan/Bulan</span>
                  <span className="font-bold text-[hsl(var(--gold))]">{formatCurrency(perBulan)}</span>
                </div>
                <Button onClick={() => toast.success('Simulasi diekspor')} className="w-full bg-[hsl(var(--emerald-dark))] hover:bg-[hsl(var(--emerald-dark))]/90">
                  <Download className="w-4 h-4 mr-2" /> Export Simulasi
                </Button>
              </div>
            </ModernCard>
            <ModernCard className="lg:col-span-2">
              <h3 className="text-lg font-bold mb-6">Grafik Penurunan Sisa Tagihan</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cicilanData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border-light))" />
                    <XAxis dataKey="bulan" fontSize={12} stroke="hsl(var(--text-secondary))" />
                    <YAxis fontSize={12} stroke="hsl(var(--text-secondary))" tickFormatter={(v) => `Rp ${v/1000000}M`} />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Bar dataKey="sisa" fill="hsl(var(--navy-primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ModernCard>
          </div>
        </TabsContent>

        <TabsContent value="margin">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ModernCard className="lg:col-span-1">
              <h3 className="text-lg font-bold mb-4">Analisis Biaya & Profit</h3>
              <ModernForm>
                <FormGroup>
                  <FormField label="Harga Jual Paket (Rp)">
                    <ModernInput type="number" value={margin.hargaJual} onChange={e => setMargin({...margin, hargaJual: Number(e.target.value)})} />
                  </FormField>
                  <FormField label="Biaya Operasional (Rp)">
                    <ModernInput type="number" value={margin.biayaOps} onChange={e => setMargin({...margin, biayaOps: Number(e.target.value)})} />
                  </FormField>
                  <FormField label="Komisi Marketing (Rp)">
                    <ModernInput type="number" value={margin.komisi} onChange={e => setMargin({...margin, komisi: Number(e.target.value)})} />
                  </FormField>
                </FormGroup>
              </ModernForm>
              <div className="mt-6 pt-6 border-t border-[hsl(var(--border-light))] space-y-4">
                <div className="flex justify-between p-3 bg-slate-50 border rounded-xl">
                  <span>Total Biaya</span>
                  <span className="font-bold">{formatCurrency(totalBiaya)}</span>
                </div>
                <div className={`flex justify-between p-3 rounded-xl text-white ${profit > 0 ? 'bg-[hsl(var(--emerald-dark))]' : 'bg-[hsl(var(--ui-danger))]'}`}>
                  <span>Net Profit</span>
                  <span className="font-bold">{formatCurrency(profit)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[hsl(var(--text-secondary))]">Margin (%)</span>
                  <span className={`font-bold ${marginPersen < 10 ? 'text-[hsl(var(--ui-danger))]' : 'text-[hsl(var(--ui-success))]'}`}>{marginPersen}%</span>
                </div>
              </div>
            </ModernCard>
            <ModernCard className="lg:col-span-2 flex flex-col items-center justify-center">
              <h3 className="text-lg font-bold w-full mb-6">Komposisi Harga Jual</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={marginData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                      {marginData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex gap-4 mt-4">
                {marginData.map((entry, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                    <span>{entry.name}</span>
                  </div>
                ))}
              </div>
            </ModernCard>
          </div>
        </TabsContent>

        <TabsContent value="komisi">
          <ModernCard className="max-w-2xl mx-auto">
            <h3 className="text-lg font-bold mb-6">Kalkulator Komisi Berjenjang</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ModernForm>
                <FormGroup>
                  <FormField label="Nilai Paket (Rp)">
                    <ModernInput type="number" value={komisi.nilaiPaket} onChange={e => setKomisi({...komisi, nilaiPaket: Number(e.target.value)})} />
                  </FormField>
                  <FormField label="Persentase Komisi (%)">
                    <ModernInput type="number" value={komisi.persentase} onChange={e => setKomisi({...komisi, persentase: Number(e.target.value)})} />
                  </FormField>
                  <FormField label="Jumlah Jamaah Closing">
                    <ModernInput type="number" value={komisi.jumlahJamaah} onChange={e => setKomisi({...komisi, jumlahJamaah: Number(e.target.value)})} />
                  </FormField>
                </FormGroup>
              </ModernForm>
              <div className="bg-[hsl(var(--bg-light))] p-6 rounded-2xl border border-[hsl(var(--border-light))] flex flex-col justify-center space-y-6">
                <div>
                  <p className="text-sm text-[hsl(var(--text-secondary))] mb-1">Komisi per Jamaah</p>
                  <p className="text-xl font-bold">{formatCurrency(komisiPerJamaah)}</p>
                </div>
                <div>
                  <p className="text-sm text-[hsl(var(--text-secondary))] mb-1">Total Proyeksi Komisi</p>
                  <p className="text-3xl font-bold text-[hsl(var(--navy-primary))]">{formatCurrency(totalKomisi)}</p>
                </div>
                {komisi.jumlahJamaah >= 10 && (
                  <div className="p-3 bg-[hsl(var(--gold))]/20 text-[hsl(var(--navy-primary))] rounded-xl border border-[hsl(var(--gold))]/40 text-sm font-medium">
                    🎉 Target tercapai! Berhak mendapat bonus extra.
                  </div>
                )}
              </div>
            </div>
          </ModernCard>
        </TabsContent>
      </Tabs>
    </Layout>
  );
};

export default KalkulatorPage;