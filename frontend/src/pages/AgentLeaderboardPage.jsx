import React, { useCallback, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from '@/lib/formatters';
import { useRealTimeData } from '@/hooks/useRealTimeData';
import pb from '@/lib/pocketbaseClient';
import { Trophy, Star, TrendingUp, ChevronRight, Filter } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const AgentLeaderboardPage = () => {
  const [selectedAgent, setSelectedAgent] = useState(null);

  const fetchAgents = useCallback(async () => {
    const res = await pb.collection('nwh_agents').getFullList({
      sort: '-target_penjualan',
      $autoCancel: false
    });
    
    return res.map((item, i) => ({
      id: item.id,
      rank: i + 1,
      nama: item.nama,
      email: item.email,
      penjualan: (10 - i) * 150000000,
      jamaah: (10 - i) * 5,
      akad: (10 - i) * 4,
      cr: 60 + i,
      komisi: item.komisi_rate,
      earned: (10 - i) * 7500000,
      pending: (10 - i) * 2500000,
    }));
  }, []);

  const { data: agents, loading } = useRealTimeData(fetchAgents, 10000);

  if (loading && !agents) return <Skeleton className="w-full h-screen rounded-xl" />;

  const top3 = agents?.slice(0, 3) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1>Papan Peringkat Agen</h1>
          <p className="text-muted-foreground mt-2">Peringkat performa sales & marketing agen.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground flex items-center gap-2"><Filter className="w-4 h-4"/> Filter Berdasarkan Periode:</span>
          <select className="bg-card border border-border rounded-xl px-3 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-ring">
            <option>Bulan Ini</option>
            <option>Kuartal Ini</option>
            <option>Tahun Ini</option>
          </select>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end mt-12 mb-8">
        {[top3[1], top3[0], top3[2]].map((agent, i) => {
          if (!agent) return null;
          const isFirst = i === 1;
          return (
            <Card key={agent.id} className={cn(
              "relative border-none overflow-hidden transition-transform hover:-translate-y-2 rounded-xl",
              isFirst ? "bg-primary text-primary-foreground shadow-xl md:-mt-8 z-10" : "bg-card shadow-md border border-border"
            )}>
              {isFirst && <div className="absolute top-0 left-0 w-full h-1 bg-accent" />}
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <div className={cn(
                    "w-20 h-20 rounded-xl flex items-center justify-center text-2xl font-bold shadow-inner border-2",
                    isFirst ? "bg-primary-foreground/10 border-accent text-accent" : "bg-muted border-border text-muted-foreground"
                  )}>
                    {agent.nama.charAt(0)}
                  </div>
                  <div className="absolute -bottom-3 -right-3 w-8 h-8 rounded-full bg-background flex items-center justify-center shadow-md">
                    {agent.rank === 1 && <Trophy className="w-4 h-4 text-accent" />}
                    {agent.rank === 2 && <Star className="w-4 h-4 text-slate-400" />}
                    {agent.rank === 3 && <Star className="w-4 h-4 text-amber-700" />}
                  </div>
                </div>
                <h3 className={cn("font-bold text-lg", isFirst ? "text-primary-foreground" : "text-foreground")}>{agent.nama}</h3>
                <p className={cn("text-sm font-medium mb-4", isFirst ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {formatCurrency(agent.penjualan)}
                </p>
                <div className="flex gap-4 w-full justify-center text-sm">
                  <div className="text-center">
                    <span className="block opacity-70 text-xs">Jamaah</span>
                    <strong className={isFirst ? "text-white" : ""}>{agent.jamaah}</strong>
                  </div>
                  <div className="text-center border-l border-current/20 pl-4">
                    <span className="block opacity-70 text-xs">Tingkat Konversi</span>
                    <strong className={isFirst ? "text-white" : ""}>{agent.cr}%</strong>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Full Leaderboard Table */}
      <div className="nwh-table-container">
        <table className="nwh-table">
          <thead>
            <tr>
              <th>Peringkat</th>
              <th>Nama Agen</th>
              <th>Total Penjualan</th>
              <th className="text-center">Jumlah Jamaah</th>
              <th className="text-center">Jumlah Akad</th>
              <th>Komisi Diperoleh</th>
              <th>Komisi Tertunda</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {agents?.map((agent) => (
              <tr 
                key={agent.id} 
                onClick={() => setSelectedAgent(agent)}
                className="cursor-pointer group"
              >
                <td className="font-bold text-muted-foreground">#{agent.rank}</td>
                <td className="font-bold text-primary">{agent.nama}</td>
                <td className="font-medium">{formatCurrency(agent.penjualan)}</td>
                <td className="text-center">{agent.jamaah}</td>
                <td className="text-center">{agent.akad}</td>
                <td className="font-medium text-emerald-600">{formatCurrency(agent.earned)}</td>
                <td className="font-medium text-amber-600">{formatCurrency(agent.pending)}</td>
                <td className="text-right">
                  <button className="p-2 rounded-lg bg-muted text-foreground opacity-0 group-hover:opacity-100 transition-all" title="Lihat Profil">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Agent Detail Modal */}
      <Dialog open={!!selectedAgent} onOpenChange={() => setSelectedAgent(null)}>
        <DialogContent className="max-w-3xl rounded-xl p-0 overflow-hidden border-none shadow-2xl bg-background">
          {selectedAgent && (
            <div className="flex flex-col h-[80vh]">
              <div className="bg-primary p-8 text-primary-foreground shrink-0">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-xl bg-primary-foreground/10 flex items-center justify-center text-4xl font-bold border border-white/20">
                    {selectedAgent.nama.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold">Profil Agen: {selectedAgent.nama}</h2>
                    <p className="text-primary-foreground/80 mt-1">{selectedAgent.email}</p>
                    <Badge className="mt-3 bg-accent text-accent-foreground border-none">Peringkat #{selectedAgent.rank}</Badge>
                  </div>
                </div>
              </div>
              <div className="p-8 grid grid-cols-2 gap-6 overflow-y-auto">
                <Card className="nwh-card shadow-none">
                  <CardHeader><CardTitle className="text-sm">Total Penjualan</CardTitle></CardHeader>
                  <CardContent><p className="text-2xl font-bold">{formatCurrency(selectedAgent.penjualan)}</p></CardContent>
                </Card>
                <Card className="nwh-card shadow-none">
                  <CardHeader><CardTitle className="text-sm">Tingkat Konversi</CardTitle></CardHeader>
                  <CardContent><p className="text-2xl font-bold text-accent">{selectedAgent.cr}%</p></CardContent>
                </Card>
                <div className="col-span-2 text-center text-muted-foreground p-8 bg-muted rounded-xl">
                  <TrendingUp className="w-8 h-8 mx-auto mb-3 opacity-20" />
                  <p>Tren Performa, Target vs Realisasi, dan Daftar Jamaah untuk {selectedAgent.nama} sedang dimuat...</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AgentLeaderboardPage;