import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, DollarSign, Activity, Award, Search, Inbox } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';

const AdminAgentMonitoringPage = () => {
  const [agents, setAgents] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, jamaah: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [agentsRes, jamaahRes] = await Promise.all([
          pb.collection('nwh_agents').getFullList({ $autoCancel: false }),
          pb.collection('nwh_jamaah').getFullList({ $autoCancel: false })
        ]);

        let totalJamaah = 0;
        let totalRevenue = 0;

        const enrichedAgents = agentsRes.map(agent => {
          const agentJamaahs = jamaahRes.filter(j => j.agen_id === agent.id);
          const closedJamaahs = agentJamaahs.filter(j => j.status === 'Confirmed' || j.status === 'Completed');
          const closingRate = agentJamaahs.length ? (closedJamaahs.length / agentJamaahs.length) * 100 : 0;
          
          const revThisMonth = closedJamaahs.reduce((sum, j) => sum + (j.nominal || 0), 0);
          
          totalJamaah += agentJamaahs.length;
          totalRevenue += revThisMonth;

          return {
            ...agent,
            totalJamaah: agentJamaahs.length,
            closingRate: closingRate.toFixed(1),
            revenue: revThisMonth
          };
        });

        setStats({
          total: enrichedAgents.length,
          active: enrichedAgents.filter(a => a.status === 'Active').length,
          jamaah: totalJamaah,
          revenue: totalRevenue
        });

        setAgents(enrichedAgents);
      } catch (error) {
        console.error('Error fetching agent monitoring data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredAgents = agents.filter(a => 
    a.nama.toLowerCase().includes(search.toLowerCase()) || 
    a.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <Helmet><title>Agent Monitoring - Admin Dashboard</title></Helmet>
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Agent Monitoring</h1>
        <p className="text-[hsl(var(--muted-foreground))] mt-2">Pantau performa, konversi, dan status seluruh agen aktif.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Total Agen</CardTitle>
            <Users className="w-4 h-4 text-[hsl(var(--primary))]" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-20" /> : <div className="text-3xl font-bold text-[hsl(var(--foreground))]">{stats.total}</div>}
          </CardContent>
        </Card>
        
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Agen Aktif</CardTitle>
            <Activity className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-20" /> : <div className="text-3xl font-bold text-[hsl(var(--foreground))]">{stats.active}</div>}
          </CardContent>
        </Card>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Total Jamaah</CardTitle>
            <Award className="w-4 h-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-20" /> : <div className="text-3xl font-bold text-[hsl(var(--foreground))]">{stats.jamaah}</div>}
          </CardContent>
        </Card>

        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[hsl(var(--muted-foreground))]">Total Revenue</CardTitle>
            <DollarSign className="w-4 h-4 text-[hsl(var(--primary))]" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-32" /> : <div className="text-3xl font-bold text-[hsl(var(--foreground))]">Rp {(stats.revenue / 1000000).toFixed(1)}M</div>}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader className="border-b border-[hsl(var(--border))] pb-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <CardTitle className="text-lg">Daftar Agen</CardTitle>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
              <Input 
                placeholder="Cari agen..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-[hsl(var(--background))] border-[hsl(var(--border))]"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 space-y-4">
              {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : filteredAgents.length === 0 ? (
            <div className="p-12 flex flex-col items-center justify-center text-center">
              <Inbox className="w-12 h-12 text-[hsl(var(--muted-foreground))] mb-4" />
              <h3 className="text-lg font-medium text-[hsl(var(--foreground))]">Tidak ada data</h3>
              <p className="text-[hsl(var(--muted-foreground))]">Belum ada data agen yang tersedia.</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-[hsl(var(--muted))]/30">
                <TableRow className="border-[hsl(var(--border))]">
                  <TableHead className="text-[hsl(var(--foreground))] font-semibold">Nama Agen</TableHead>
                  <TableHead className="text-center text-[hsl(var(--foreground))] font-semibold">Total Jamaah</TableHead>
                  <TableHead className="text-center text-[hsl(var(--foreground))] font-semibold">Closing Rate</TableHead>
                  <TableHead className="text-right text-[hsl(var(--foreground))] font-semibold">Revenue</TableHead>
                  <TableHead className="text-center text-[hsl(var(--foreground))] font-semibold">Fee %</TableHead>
                  <TableHead className="text-center text-[hsl(var(--foreground))] font-semibold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAgents.map((agent) => (
                  <TableRow 
                    key={agent.id} 
                    onClick={() => navigate(`/admin/agents/${agent.id}`)}
                    className="cursor-pointer border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]/20 transition-colors"
                  >
                    <TableCell className="font-medium text-[hsl(var(--foreground))]">
                      {agent.nama}
                      <div className="text-xs text-[hsl(var(--muted-foreground))] font-normal">{agent.email}</div>
                    </TableCell>
                    <TableCell className="text-center">{agent.totalJamaah}</TableCell>
                    <TableCell className="text-center">{agent.closingRate}%</TableCell>
                    <TableCell className="text-right">Rp {agent.revenue.toLocaleString('id-ID')}</TableCell>
                    <TableCell className="text-center">{agent.fee_percentage || 0}%</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={agent.status === 'Active' ? 'default' : 'secondary'} className={agent.status === 'Active' ? 'bg-green-500/20 text-green-500 hover:bg-green-500/30' : ''}>
                        {agent.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminAgentMonitoringPage;