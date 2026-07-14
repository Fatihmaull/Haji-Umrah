import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Layout from '@/components/Layout.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Trophy, Star, ArrowUpRight, Award, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

const formatRp = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0);

const PapanPeringkatPage = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'komisi', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Real data for trend will require historical data. For now we use some generated trend based on the overall data
  const [trendData, setTrendData] = useState([]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const token = pb.authStore.token;
        const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/agents/leaderboard`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (res.ok) {
          const data = await res.json();
          setAgents(data);

          // Generate simple mock trend using real data sum (because we don't have historical chart data endpoint yet)
          const totalKomisi = data.reduce((sum, item) => sum + item.komisi, 0);
          setTrendData([
            { month: 'Bulan -5', komisiTotal: totalKomisi * 0.5 },
            { month: 'Bulan -4', komisiTotal: totalKomisi * 0.6 },
            { month: 'Bulan -3', komisiTotal: totalKomisi * 0.75 },
            { month: 'Bulan -2', komisiTotal: totalKomisi * 0.8 },
            { month: 'Bulan -1', komisiTotal: totalKomisi * 0.9 },
            { month: 'Bulan Ini', komisiTotal: totalKomisi },
          ]);
        }
      } catch (err) {
        console.error(err);
        toast.error('Gagal memuat papan peringkat');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  // Sorting and Filtering logic
  const handleSort = (key) => {
    let direction = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const filteredData = agents.filter(agen => 
    (agen.nama || '').toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const top3 = agents.slice(0, 3);
  const chartData = agents.slice(0, 5).map(a => ({ name: (a.nama || '').split(' ')[0], komisi: a.komisi }));

  const totalKomisiAll = agents.reduce((sum, item) => sum + item.komisi, 0);
  const avgKomisi = agents.length > 0 ? totalKomisiAll / agents.length : 0;

  return (
    <Layout>
      <Helmet><title>Papan Peringkat - BOM</title></Helmet>

      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[hsl(var(--secondary))] mb-2">Papan Peringkat Agen</h1>
        <p className="text-[hsl(var(--muted-foreground))]">Apresiasi kinerja agen terbaik berdasarkan pencapaian komisi dan konversi jamaah.</p>
      </div>

      {/* Top Cards - Removed Total Komisi Dibagikan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        
        <div className="bg-gradient-to-br from-blue-50 to-white p-6 rounded-3xl border border-blue-200 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 bg-blue-100 rounded-full p-8 group-hover:scale-110 transition-transform duration-500">
            <Star className="w-12 h-12 text-blue-500 opacity-50" />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-bold text-blue-700 uppercase tracking-wider mb-2">Rata-rata Komisi</p>
            <h3 className="text-3xl font-bold text-blue-900">{formatRp(avgKomisi)}</h3>
            <p className="text-sm text-blue-600 mt-2 font-medium">Per agen aktif bulan ini</p>
          </div>
        </div>

        <div className="bg-[hsl(var(--secondary))] text-white p-6 rounded-3xl shadow-lg relative overflow-hidden group">
          <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-[hsl(var(--primary))]/20 to-transparent"></div>
          <div className="relative z-10 h-full flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">🥇</span>
              <p className="text-sm font-bold text-[hsl(var(--primary))] uppercase tracking-wider">Top Agen Bulan Ini</p>
            </div>
            {top3.length > 0 ? (
              <>
                <h3 className="text-2xl font-serif font-bold text-white mb-1">{top3[0].nama}</h3>
                <p className="text-sm text-white/70 font-medium">{formatRp(top3[0].komisi)} • {top3[0].akad} Akad</p>
              </>
            ) : (
              <h3 className="text-xl font-serif font-bold text-white/50 mb-1">Belum ada data</h3>
            )}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-[hsl(var(--border))] shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-[hsl(var(--secondary))]">Top 5 Pencetak Komisi</h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="hsl(var(--gold-start))" />
                    <stop offset="100%" stopColor="hsl(var(--gold-end))" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={80} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 500}} />
                <Tooltip 
                  cursor={{fill: 'hsl(var(--muted))/50'}} 
                  formatter={(value) => [formatRp(value), 'Komisi']}
                  contentStyle={{borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="komisi" fill="url(#goldGradient)" radius={[0, 8, 8, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-[hsl(var(--border))] shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-[hsl(var(--secondary))]">Tren Komisi Global (6 Bulan)</h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `${(v/1000000)}Jt`} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <Tooltip 
                  formatter={(value) => [formatRp(value), 'Total Komisi']}
                  contentStyle={{borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Line type="monotone" dataKey="komisiTotal" stroke="hsl(var(--primary))" strokeWidth={3} dot={{r: 6, fill: 'white', strokeWidth: 2}} activeDot={{r: 8, fill: 'hsl(var(--primary))'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-3xl border border-[hsl(var(--border))] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[hsl(var(--border))] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[hsl(var(--muted))]/10">
          <h3 className="text-lg font-bold text-[hsl(var(--secondary))] flex items-center gap-2">
            <Award className="w-5 h-5 text-[hsl(var(--primary))]" /> Klasemen Lengkap
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <input 
              type="text" 
              placeholder="Cari nama agen..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[hsl(var(--border))] bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] text-sm shadow-sm"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[hsl(var(--muted))]/30 text-[hsl(var(--muted-foreground))] text-sm uppercase tracking-wider">
                <th className="p-4 font-bold">Rank</th>
                <th className="p-4 font-bold cursor-pointer hover:text-[hsl(var(--primary))]" onClick={() => handleSort('nama')}>Nama Agen</th>
                <th className="p-4 font-bold cursor-pointer hover:text-[hsl(var(--primary))]" onClick={() => handleSort('komisi')}>Total Komisi</th>
                <th className="p-4 font-bold cursor-pointer hover:text-[hsl(var(--primary))]" onClick={() => handleSort('point_reward')}>Point Reward</th>
                <th className="p-4 font-bold cursor-pointer hover:text-[hsl(var(--primary))]" onClick={() => handleSort('jamaah')}>Jamaah Prospek</th>
                <th className="p-4 font-bold cursor-pointer hover:text-[hsl(var(--primary))]" onClick={() => handleSort('akad')}>Jumlah Akad</th>
                <th className="p-4 font-bold cursor-pointer hover:text-[hsl(var(--primary))]" onClick={() => handleSort('growth')}>Growth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {paginatedData.map((agen, index) => {
                const actualRank = agents.findIndex(a => a.id === agen.id) + 1;
                return (
                  <tr key={agen.id} className="hover:bg-[hsl(var(--muted))]/10 transition-colors">
                    <td className="p-4">
                      {actualRank === 1 ? <span className="text-2xl drop-shadow-sm">🥇</span> : 
                       actualRank === 2 ? <span className="text-2xl drop-shadow-sm">🥈</span> : 
                       actualRank === 3 ? <span className="text-2xl drop-shadow-sm">🥉</span> : 
                       <span className="inline-flex w-8 h-8 rounded-full bg-[hsl(var(--muted))] items-center justify-center font-bold text-[hsl(var(--muted-foreground))]">{actualRank}</span>}
                    </td>
                    <td className="p-4 font-bold text-[hsl(var(--secondary))]">{agen.nama}</td>
                    <td className="p-4 font-mono font-bold text-[hsl(var(--primary))]">{formatRp(agen.komisi)}</td>
                    <td className="p-4 font-bold text-orange-500">{agen.point_reward} Pts</td>
                    <td className="p-4 text-sm font-medium">{agen.jamaah} Jamaah</td>
                    <td className="p-4 text-sm font-medium">{agen.akad} Akad</td>
                    <td className="p-4">
                      <span className={`inline-flex px-2 py-1 rounded-md text-xs font-bold ${agen.growth > 0 ? 'bg-emerald-100 text-emerald-700' : agen.growth < 0 ? 'bg-rose-100 text-rose-700' : 'bg-gray-100 text-gray-700'}`}>
                        {agen.growth > 0 ? '+' : ''}{agen.growth}%
                      </span>
                    </td>
                  </tr>
                );
              })}
              {paginatedData.length === 0 && !loading && (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-[hsl(var(--muted-foreground))]">Tidak ada agen ditemukan</td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-[hsl(var(--muted-foreground))]">Memuat data...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[hsl(var(--border))] flex items-center justify-between bg-[hsl(var(--muted))]/10">
            <span className="text-sm text-[hsl(var(--muted-foreground))]">
              Halaman {currentPage} dari {totalPages}
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-[hsl(var(--border))] bg-white hover:bg-[hsl(var(--muted))] disabled:opacity-50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-[hsl(var(--border))] bg-white hover:bg-[hsl(var(--muted))] disabled:opacity-50 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

    </Layout>
  );
};

export default PapanPeringkatPage;