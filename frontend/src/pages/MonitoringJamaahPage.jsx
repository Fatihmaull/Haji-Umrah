import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import { Search, HeartPulse, FileText, CreditCard, AlertTriangle, ShieldCheck, PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient.js';
import { useAuth } from '@/contexts/AuthContext.jsx';
import useAgentId from '@/hooks/useAgentId.js';

// Fallback bila data kosong
const MOCK_MONITORING = [
  { id: 'M01', nama: 'Budi Santoso', paket: 'Umrah Reguler 9 Hari', health_score: 95, doc_score: 100, pay_score: 100, med_score: 100, comm_score: 80, health_status: 'Sehat', doc_status: 'Lengkap', pay_status: 'Lunas', issues: [] },
  { id: 'M02', nama: 'Siti Aminah', paket: 'Umrah Plus Turki', health_score: 82, doc_score: 100, pay_score: 50, med_score: 100, comm_score: 80, health_status: 'Sehat', doc_status: 'Lengkap', pay_status: 'DP 50%', issues: ['Pembayaran belum lunas'] },
  { id: 'M03', nama: 'Andi Wijaya', paket: 'Umrah VIP 12 Hari', health_score: 45, doc_score: 40, pay_score: 20, med_score: 100, comm_score: 20, health_status: 'Sehat', doc_status: 'Kurang Paspor', pay_status: 'Pending', issues: ['Paspor belum upload', 'Pembayaran pending', 'Susah dihubungi'] },
  { id: 'M04', nama: 'Dewi Lestari', paket: 'Umrah Reguler 9 Hari', health_score: 65, doc_score: 100, pay_score: 100, med_score: 20, comm_score: 40, health_status: 'Ada keluhan', doc_status: 'Lengkap', pay_status: 'Lunas', issues: ['Riwayat darah tinggi'] },
  { id: 'M05', nama: 'Rudi Hermawan', paket: 'Umrah Plus Dubai', health_score: 88, doc_score: 100, pay_score: 100, med_score: 80, comm_score: 70, health_status: 'Perlu konsultasi', doc_status: 'Lengkap', pay_status: 'Lunas', issues: ['Vaksinasi belum update'] },
  { id: 'M06', nama: 'Sri Rahayu', paket: 'Umrah Reguler 9 Hari', health_score: 92, doc_score: 100, pay_score: 100, med_score: 100, comm_score: 70, health_status: 'Sehat', doc_status: 'Lengkap', pay_status: 'Lunas', issues: [] },
  { id: 'M07', nama: 'Hendro Siswanto', paket: 'Umrah VIP 12 Hari', health_score: 30, doc_score: 20, pay_score: 0, med_score: 100, comm_score: 0, health_status: 'Sehat', doc_status: 'Pending', pay_status: 'Pending', issues: ['Dokumen kosong', 'Pembayaran kosong', 'Lost contact'] },
  { id: 'M08', nama: 'Yuni Astuti', paket: 'Umrah Plus Turki', health_score: 78, doc_score: 60, pay_score: 100, med_score: 100, comm_score: 50, health_status: 'Sehat', doc_status: 'Kurang Buku Kuning', pay_status: 'Lunas', issues: ['Buku kuning (Meningitis) belum ada'] },
  { id: 'M09', nama: 'Bambang Supriyanto', paket: 'Umrah Reguler 9 Hari', health_score: 98, doc_score: 100, pay_score: 100, med_score: 100, comm_score: 90, health_status: 'Sehat', doc_status: 'Lengkap', pay_status: 'Lunas', issues: [] },
  { id: 'M10', nama: 'Nina Marlina', paket: 'Umrah VIP 12 Hari', health_score: 85, doc_score: 100, pay_score: 100, med_score: 100, comm_score: 40, health_status: 'Sehat', doc_status: 'Lengkap', pay_status: 'Lunas', issues: ['Slow respon di WA'] },
  { id: 'M11', nama: 'Iwan Setiawan', paket: 'Umrah Reguler 9 Hari', health_score: 60, doc_score: 40, pay_score: 100, med_score: 100, comm_score: 0, health_status: 'Sehat', doc_status: 'Kurang KTP/KK', pay_status: 'Lunas', issues: ['Dokumen dasar belum lengkap', 'Nomor tidak aktif'] },
  { id: 'M12', nama: 'Lina Marlina', paket: 'Umrah Plus Dubai', health_score: 90, doc_score: 100, pay_score: 60, med_score: 100, comm_score: 100, health_status: 'Sehat', doc_status: 'Lengkap', pay_status: 'Angsuran 3', issues: ['Sisa cicilan 2x'] },
];

const getScoreColor = (score) => {
  if (score >= 80) return 'hsl(var(--success))';
  if (score >= 50) return 'hsl(var(--warning))';
  return 'hsl(var(--destructive))';
};

const getGaugeData = (score) => [
  { name: 'Score', value: score, fill: getScoreColor(score) },
  { name: 'Empty', value: 100 - score, fill: 'hsl(var(--muted))' }
];

const HealthGauge = ({ score, size = 160 }) => (
  // Tinggi = setengah lebar + ruang untuk angka, agar arc & angka tidak bertumpuk
  <div className="relative mx-auto" style={{ width: size, height: size / 2 + 44 }}>
    <div style={{ width: size, height: size / 2 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={getGaugeData(score)}
            cx="50%"
            cy="100%"
            startAngle={180}
            endAngle={0}
            innerRadius="72%"
            outerRadius="100%"
            dataKey="value"
            stroke="none"
            cornerRadius={4}
          >
            {getGaugeData(score).map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
    {/* Angka diletakkan di bawah arc (bukan menimpanya) */}
    <div className="absolute inset-x-0 bottom-0 text-center">
      <span className="text-4xl font-bold font-mono leading-none" style={{ color: getScoreColor(score) }}>{score}</span>
      <span className="block text-[11px] font-medium text-[hsl(var(--muted-foreground))] mt-1">dari 100</span>
    </div>
  </div>
);

// Petakan jamaah nyata -> item monitoring
const payScore = (s) => (s === 'Lunas' ? 100 : s === 'Cicilan' ? 55 : 20);
const docFromKesiapan = (s) => (s === 'Siap Berangkat' ? { status: 'Lengkap', score: 100 } : s === 'Dalam Proses' ? { status: 'Dalam Proses', score: 60 } : { status: 'Belum Lengkap', score: 25 });
const medScore = (s) => (s === 'Sehat' ? 100 : s === 'warning' ? 60 : 30);
const healthLabel = (s) => (s === 'Sehat' ? 'Sehat' : s === 'warning' ? 'Perlu Perhatian' : 'Sangat Perlu Perhatian');


const mapJamaah = (j) => {
  const doc = docFromKesiapan(j.status_kesiapan);
  const issues = [];
  if (j.status_pembayaran !== 'Lunas') issues.push('Pembayaran belum lunas');
  if (doc.score < 100) issues.push('Dokumen belum lengkap');
  if (j.status_kesehatan !== 'Sehat') issues.push('Perlu tinjauan kesehatan');
  const pScore = payScore(j.status_pembayaran);
  const mScore = medScore(j.status_kesehatan);
  const totalScore = Math.round((doc.score + pScore + mScore) / 3);

  return {
    id: j.id,
    nama: j.nama,
    paket: j.paket,
    health_score: totalScore,
    doc_score: doc.score,
    doc_status: doc.status,
    pay_score: pScore,
    pay_status: j.status_pembayaran || 'Pending',
    med_score: mScore,
    health_status: healthLabel(j.status_kesehatan),
    comm_score: Math.min(100, totalScore + 5),
    issues
  };
};

const MonitoringJamaahPage = () => {
  const { currentUser } = useAuth();
  const { agentId, loading: agentLoading } = useAgentId();
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [filterScore, setFilterScore] = useState('all');

  useEffect(() => {
    if (agentLoading) return;
    (async () => {
      try {
        const isAdmin = ['admin', 'super_admin', 'operasional', 'finance'].includes(currentUser?.role);
        const filter = isAdmin ? '' : (agentId ? `agen_id = "${agentId}"` : 'id = "none"');
        const records = await pb.collection('nwh_jamaah').getFullList({ 
          sort: '-created', 
          filter,
          $autoCancel: false 
        });
        setData(records.length ? records.map(mapJamaah) : []);
      } catch (e) {
        console.error(e);
        setData([]);
      }
    })();
  }, [agentId, agentLoading, currentUser]);

  const filteredData = data.filter(item => {
    const matchesSearch = item.nama.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filterScore === 'all' 
      ? true 
      : filterScore === 'perlu_perhatian' 
        ? item.health_score < 50 
        : filterScore === 'warning' 
          ? (item.health_score >= 50 && item.health_score < 80)
          : item.health_score >= 80;
    return matchesSearch && matchesFilter;
  });

  const avgScore = data.length ? Math.round(data.reduce((acc, curr) => acc + curr.health_score, 0) / data.length) : 0;
  const criticalCount = data.filter(i => i.health_score < 50).length;
  const warningCount = data.filter(i => i.health_score >= 50 && i.health_score < 80).length;

  return (
    <Layout>
      <Helmet><title>Monitoring Kesiapan Jamaah - BOM</title></Helmet>

      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Monitoring Kesiapan Jamaah</h1>
        <p className="text-[hsl(var(--muted-foreground))]">Analisa skor kesiapan (Health Score) dokumen, pembayaran, dan kesehatan jamaah.</p>
      </div>

      {/* Global Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-[hsl(var(--border))] shadow-sm flex flex-col items-center justify-center">
          <h3 className="font-bold text-sm uppercase text-[hsl(var(--muted-foreground))] mb-4 tracking-wider">Rata-Rata Health Score</h3>
          <HealthGauge score={avgScore} size={160} />
          <p className="text-sm font-medium mt-4 text-center">
            {avgScore >= 80 ? 'Mayoritas jamaah siap berangkat.' : avgScore >= 50 ? 'Banyak jamaah perlu di-follow up.' : 'Kondisi darurat, perlu perhatian lebih.'}
          </p>
        </div>

        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-rose-50 p-6 rounded-3xl border border-rose-200 flex flex-col justify-center">
            <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center text-rose-600 mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-4xl font-bold text-rose-700 mb-1">{criticalCount}</h3>
            <p className="font-bold text-rose-900">Perlu Perhatian Lebih (Score &lt; 50)</p>
            <p className="text-sm text-rose-700 mt-2">Segera hubungi untuk konfirmasi kelanjutan.</p>
          </div>
          <div className="bg-amber-50 p-6 rounded-3xl border border-amber-200 flex flex-col justify-center">
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-4xl font-bold text-amber-700 mb-1">{warningCount}</h3>
            <p className="font-bold text-amber-900">Perlu Perhatian (50 - 79)</p>
            <p className="text-sm text-amber-700 mt-2">Masih ada dokumen/pembayaran tertunda.</p>
          </div>
          <div className="bg-[hsl(var(--secondary))] text-white p-6 rounded-3xl shadow-md flex flex-col justify-center relative overflow-hidden">
            <PieChartIcon className="absolute -right-4 -bottom-4 w-32 h-32 text-white/5" />
            <h3 className="font-bold text-lg mb-2 relative z-10">Tingkatkan Score!</h3>
            <p className="text-sm text-white/80 mb-4 relative z-10 leading-relaxed">
              Pastikan kelengkapan paspor dan pelunasan H-30 sebelum keberangkatan untuk menghindari kendala visa.
            </p>
            <button className="bom-btn-primary py-2 text-sm relative z-10 w-max" onClick={() => setFilterScore('perlu_perhatian')}>
              Filter Perlu Perhatian
            </button>
          </div>
        </div>
      </div>

      {/* Monitoring Table */}
      <div className="bg-white rounded-3xl border border-[hsl(var(--border))] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[hsl(var(--border))] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[hsl(var(--muted))]/10">
          <h3 className="text-lg font-bold text-[hsl(var(--secondary))] flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-rose-500" /> Detail Kesiapan
          </h3>
          <div className="flex gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <input 
                type="text" 
                placeholder="Cari jamaah..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] text-sm shadow-sm"
              />
            </div>
            <select 
              value={filterScore}
              onChange={(e) => setFilterScore(e.target.value)}
              className="px-4 py-2 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] text-sm shadow-sm"
            >
              <option value="all">Semua Score</option>
              <option value="aman">Aman (&ge; 80)</option>
              <option value="warning">Warning (50-79)</option>
              <option value="perlu_perhatian">Perlu Perhatian (&lt; 50)</option>
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-[hsl(var(--muted))]/30 text-[hsl(var(--muted-foreground))] text-xs uppercase tracking-wider">
                <th className="p-4 font-bold">Jamaah</th>
                <th className="p-4 font-bold text-center">Score Total</th>
                <th className="p-4 font-bold">Dokumen</th>
                <th className="p-4 font-bold">Pembayaran</th>
                <th className="p-4 font-bold">Kesehatan</th>
                <th className="p-4 font-bold">Status Isu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {filteredData.map(item => (
                <tr key={item.id} className="hover:bg-[hsl(var(--muted))]/10 transition-colors group cursor-pointer" onClick={() => toast.success(`Detail untuk ${item.nama} segera hadir.`)}>
                  <td className="p-4">
                    <p className="font-bold text-[hsl(var(--secondary))]">{item.nama}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">{item.paket}</p>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-mono font-bold text-lg" style={{color: getScoreColor(item.health_score)}}>{item.health_score}</span>
                      <div className="w-full max-w-[80px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${item.health_score}%`, backgroundColor: getScoreColor(item.health_score) }}></div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-3 h-3 text-[hsl(var(--muted-foreground))]" />
                      <span className="text-sm font-medium">{item.doc_status}</span>
                    </div>
                    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${item.doc_score}%` }}></div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <CreditCard className="w-3 h-3 text-[hsl(var(--muted-foreground))]" />
                      <span className="text-sm font-medium">{item.pay_status}</span>
                    </div>
                    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${item.pay_score}%` }}></div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <HeartPulse className="w-3 h-3 text-[hsl(var(--muted-foreground))]" />
                      <span className="text-sm font-medium">{item.health_status}</span>
                    </div>
                    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          item.health_status === 'Sangat Perlu Perhatian' ? 'bg-rose-500' :
                          item.health_status === 'Perlu Perhatian' ? 'bg-amber-500' : 'bg-emerald-500'
                        }`} 
                        style={{ width: `${item.med_score}%` }}
                      ></div>
                    </div>
                  </td>

                  <td className="p-4">
                    {item.issues.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        {item.issues.map((issue, idx) => (
                          <span key={idx} className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md border border-rose-200 w-max">
                            <AlertTriangle className="w-3 h-3" /> {issue}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200">
                        <ShieldCheck className="w-3 h-3" /> Lengkap
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-[hsl(var(--muted-foreground))]">Tidak ada data ditemukan</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default MonitoringJamaahPage;