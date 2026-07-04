import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import DashboardCardComponent from '@/components/DashboardCardComponent.jsx';
import { Calculator, Download, Share2, Wallet, PieChart, CreditCard, Banknote } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0);

const SimulasiAngsuranPage = () => {
  const [paketList, setPaketList] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [form, setForm] = useState({
    paketId: '',
    harga: 0,
    dp: 5000000,
    tenor: 6,
    bunga: 0
  });

  const [hasil, setHasil] = useState(null);

  useEffect(() => {
    const fetchPaket = async () => {
      try {
        const records = await pb.collection('nwh_paket').getFullList({ $autoCancel: false });
        const activeRecords = records.filter(r => r.status !== 'suspended' && r.status !== 'nonactive');
        setPaketList(activeRecords);
        if (activeRecords.length > 0) {
          setForm(f => ({ ...f, paketId: activeRecords[0].id, harga: activeRecords[0].harga_base }));
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPaket();
  }, []);

  const handlePaketChange = (e) => {
    const selected = paketList.find(p => p.id === e.target.value);
    setForm({ ...form, paketId: selected.id, harga: selected.harga_base });
  };

  const hitungSimulasi = (e) => {
    e.preventDefault();
    if (form.dp >= form.harga) {
      toast.error('Uang muka tidak boleh lebih besar atau sama dengan harga paket');
      return;
    }

    const sisaPokok = form.harga - form.dp;
    const nominalBunga = sisaPokok * (form.bunga / 100);
    const totalHutang = sisaPokok + nominalBunga;
    const cicilanPerBulan = Math.ceil(totalHutang / form.tenor);

    let jadwal = [];
    let saldo = totalHutang;
    for (let i = 1; i <= form.tenor; i++) {
      let cicilanBulanIni = cicilanPerBulan;
      if (i === form.tenor) cicilanBulanIni = saldo;
      saldo -= cicilanBulanIni;
      jadwal.push({ bulan: i, cicilan: cicilanBulanIni, sisaSaldo: Math.max(0, saldo) });
    }

    setHasil({
      sisaPokok,
      nominalBunga,
      totalHutang,
      cicilanPerBulan,
      jadwal
    });
    
    toast.success('Simulasi berhasil dihitung');
  };

  return (
    <Layout>
      <Helmet><title>Simulasi Angsuran - BOM</title></Helmet>

      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Kalkulator Simulasi Angsuran</h1>
        <p className="text-[hsl(var(--muted-foreground))]">Bantu jamaah merencanakan pembayaran umrah dengan fasilitas cicilan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-slide-up">
        {/* Form Kalkulator */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-[hsl(var(--border))] shadow-sm">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[hsl(var(--border))]">
              <div className="w-10 h-10 bg-[hsl(var(--card-red-bg))] text-[hsl(var(--card-red-icon))] rounded-xl flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-lg text-[hsl(var(--secondary))]">Parameter Simulasi</h2>
            </div>
            
            <form onSubmit={hitungSimulasi} className="space-y-5">
              <div>
                <label className="bom-label">Pilih Paket</label>
                <select 
                  value={form.paketId} 
                  onChange={handlePaketChange}
                  className="bom-input"
                  disabled={loading}
                >
                  {paketList.map(p => <option key={p.id} value={p.id}>{p.nama} - {formatRp(p.harga_base)}</option>)}
                </select>
              </div>
              
              <div>
                <label className="bom-label">Uang Muka (DP)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] font-medium">Rp</span>
                  <input 
                    type="number" 
                    value={form.dp}
                    onChange={e => setForm({...form, dp: Number(e.target.value)})}
                    className="bom-input pl-12 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="bom-label">Tenor</label>
                  <select 
                    value={form.tenor}
                    onChange={e => setForm({...form, tenor: Number(e.target.value)})}
                    className="bom-input"
                  >
                    {[3, 6, 9, 12, 18, 24].map(t => <option key={t} value={t}>{t} Bulan</option>)}
                  </select>
                </div>
                <div>
                  <label className="bom-label">Margin</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      value={form.bunga}
                      onChange={e => setForm({...form, bunga: Number(e.target.value)})}
                      className="bom-input pr-8 font-mono"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]">%</span>
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full bom-btn-primary mt-4 py-4 text-lg bg-[hsl(var(--card-red-icon))] hover:brightness-110">
                Hitung Simulasi
              </button>
            </form>
          </div>
        </div>

        {/* Hasil & Tabel */}
        <div className="lg:col-span-8">
          {hasil ? (
            <div className="bg-white p-8 rounded-3xl border border-[hsl(var(--border))] shadow-sm h-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <h2 className="font-serif font-bold text-2xl text-[hsl(var(--secondary))]">Hasil Simulasi</h2>
                <div className="flex gap-2">
                  <button className="bom-btn-outline px-4 py-2 text-sm" onClick={()=>toast("Download PDF")}>
                    <Download className="w-4 h-4 mr-2" /> PDF
                  </button>
                  <button className="bg-green-100 text-green-700 px-4 py-2 rounded-xl text-sm font-semibold flex items-center hover:bg-green-200 transition-colors" onClick={()=>toast("Bagikan ke WA")}>
                    <Share2 className="w-4 h-4 mr-2" /> Bagikan
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <DashboardCardComponent title="Harga Paket" value={formatRp(form.harga)} icon={Wallet} variant="red" />
                <DashboardCardComponent title="Uang Muka" value={formatRp(form.dp)} icon={PieChart} variant="red" />
                <DashboardCardComponent title="Sisa Pokok" value={formatRp(hasil.sisaPokok)} icon={Banknote} variant="red" />
                <DashboardCardComponent title="Cicilan / Bulan" value={formatRp(hasil.cicilanPerBulan)} icon={CreditCard} variant="red" />
              </div>

              <h3 className="font-bold text-lg mb-4 text-[hsl(var(--secondary))]">Jadwal Pembayaran</h3>
              <div className="overflow-x-auto rounded-xl border border-[hsl(var(--border))]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[hsl(var(--card-red-bg))]">
                    <tr>
                      <th className="p-4 font-semibold text-[hsl(var(--card-red-icon))]">Bulan Ke-</th>
                      <th className="p-4 font-semibold text-[hsl(var(--card-red-icon))]">Nominal Cicilan</th>
                      <th className="p-4 font-semibold text-right text-[hsl(var(--card-red-icon))]">Sisa Saldo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hasil.jadwal.map(row => (
                      <tr key={row.bulan} className="border-t border-[hsl(var(--border))] hover:bg-[hsl(var(--card-red-bg))]/50 transition-colors">
                        <td className="p-4 font-bold text-center w-24">{row.bulan}</td>
                        <td className="p-4 font-mono font-medium">{formatRp(row.cicilan)}</td>
                        <td className="p-4 font-mono text-right text-[hsl(var(--muted-foreground))]">{formatRp(row.sisaSaldo)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[hsl(var(--border))] shadow-sm h-full flex flex-col items-center justify-center p-12 text-center">
              <div className="w-20 h-20 bg-[hsl(var(--card-red-bg))] text-[hsl(var(--card-red-icon))] rounded-full flex items-center justify-center mb-6">
                <Calculator className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Mulai Simulasi</h3>
              <p className="text-[hsl(var(--muted-foreground))] max-w-md">Lengkapi parameter di sebelah kiri dan klik tombol Hitung Simulasi untuk melihat rincian jadwal pembayaran.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default SimulasiAngsuranPage;