import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trophy, TrendingUp, Download } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

const AdminAgentPerformanceMetricsPage = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true);
      try {
        const [agentsRes, jamaahRes] = await Promise.all([
          pb.collection('nwh_agents').getFullList({ $autoCancel: false }),
          pb.collection('nwh_jamaah').getFullList({ $autoCancel: false })
        ]);

        const metrics = agentsRes.map(agent => {
          const agentJamaahs = jamaahRes.filter(j => j.agen_id === agent.id);
          const closed = agentJamaahs.filter(j => j.status === 'Confirmed' || j.status === 'Completed');
          const totalRev = closed.reduce((sum, j) => sum + (j.nominal || 0), 0);
          const closingRate = agentJamaahs.length ? (closed.length / agentJamaahs.length) * 100 : 0;
          const avgValue = closed.length ? totalRev / closed.length : 0;
          
          return {
            id: agent.id,
            nama: agent.nama,
            totalJamaah: agentJamaahs.length,
            closedJamaah: closed.length,
            closingRate,
            totalRev,
            avgValue
          };
        });

        // Sort by revenue, then by closing rate
        metrics.sort((a, b) => b.totalRev - a.totalRev || b.closingRate - a.closingRate);
        setAgents(metrics);

      } catch (error) {
        console.error('Error fetching performance metrics', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  const topPerformer = agents.length > 0 ? agents[0] : null;

  return (
    <AdminLayout>
      <Helmet><title>Agent Performance Metrics - Admin NWH</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Agent Performance KPIs</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1">Peringkat dan matriks kinerja agen berdasarkan closing rate dan omzet.</p>
        </div>
        <Button className="bom-btn-primary" variant="outline">
          <Download className="w-4 h-4 mr-2" /> Export Report
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-32 w-full mb-8 rounded-2xl" />
      ) : topPerformer && (
        <div className="bg-gradient-to-r from-[hsl(var(--primary))]/20 to-transparent p-6 rounded-2xl border border-[hsl(var(--primary))]/30 mb-8 flex items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center shrink-0 shadow-lg shadow-[hsl(var(--primary))]/30">
            <Trophy className="w-8 h-8 text-[hsl(var(--primary-foreground))]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[hsl(var(--primary))] uppercase tracking-wider mb-1">Top Performer</h2>
            <p className="text-2xl font-bold text-[hsl(var(--foreground))]">{topPerformer.nama}</p>
            <div className="flex items-center gap-4 mt-2 text-sm text-[hsl(var(--muted-foreground))]">
              <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4 text-green-500" /> Rp {(topPerformer.totalRev/1000000).toFixed(1)}M Revenue</span>
              <span>•</span>
              <span>{topPerformer.closingRate.toFixed(1)}% Closing Rate</span>
            </div>
          </div>
        </div>
      )}

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader>
          <CardTitle>Leaderboard & Metrics</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-[hsl(var(--muted))]/30">
                <TableRow className="border-[hsl(var(--border))]">
                  <TableHead className="text-[hsl(var(--foreground))] text-center w-16">Rank</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))]">Nama Agen</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Total Prospek</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Closed</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-center">Closing Rate</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-right">Avg Value/Jamaah</TableHead>
                  <TableHead className="text-[hsl(var(--foreground))] text-right">Total Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8">Memuat data...</TableCell></TableRow>
                ) : agents.map((agent, index) => (
                  <TableRow key={agent.id} className="border-[hsl(var(--border))]">
                    <TableCell className="text-center font-bold text-[hsl(var(--muted-foreground))]">#{index + 1}</TableCell>
                    <TableCell className="font-semibold text-[hsl(var(--foreground))]">{agent.nama}</TableCell>
                    <TableCell className="text-center">{agent.totalJamaah}</TableCell>
                    <TableCell className="text-center">{agent.closedJamaah}</TableCell>
                    <TableCell className="text-center">
                      <span className={`font-semibold ${agent.closingRate > 50 ? 'text-green-500' : 'text-orange-500'}`}>
                        {agent.closingRate.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-[hsl(var(--muted-foreground))]">Rp {agent.avgValue.toLocaleString('id-ID')}</TableCell>
                    <TableCell className="text-right font-bold text-[hsl(var(--primary))]">Rp {agent.totalRev.toLocaleString('id-ID')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

    </AdminLayout>
  );
};

export default AdminAgentPerformanceMetricsPage;