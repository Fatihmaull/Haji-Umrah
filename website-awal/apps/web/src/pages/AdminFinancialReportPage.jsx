import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import AdminLayout from '@/components/AdminLayout.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import pb from '@/lib/pocketbaseClient.js';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, TrendingUp, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AdminFinancialReportPage = () => {
  const [loading, setLoading] = useState(true);
  const [monthlyData, setMonthlyData] = useState([]);
  const [agentData, setAgentData] = useState([]);
  const [totalRev, setTotalRev] = useState(0);

  useEffect(() => {
    const fetchFinanceData = async () => {
      setLoading(true);
      try {
        const jamaahRes = await pb.collection('nwh_jamaah').getFullList({ expand: 'agen_id', $autoCancel: false });
        const closedJamaahs = jamaahRes.filter(j => j.status === 'Confirmed' || j.status === 'Completed');
        
        let total = 0;
        const monthMap = {};
        const agentMap = {};

        closedJamaahs.forEach(j => {
          const val = j.nominal || 0;
          total += val;
          
          // Agent grouping
          const agentName = j.expand?.agen_id?.nama || 'Unknown';
          agentMap[agentName] = (agentMap[agentName] || 0) + val;

          // Month grouping (using created date or closing date)
          const date = new Date(j.tanggal_closing || j.created);
          const monthStr = date.toLocaleString('default', { month: 'short', year: 'numeric' });
          monthMap[monthStr] = (monthMap[monthStr] || 0) + val;
        });

        setTotalRev(total);
        setAgentData(Object.keys(agentMap).map(name => ({ name, revenue: agentMap[name] })).sort((a,b) => b.revenue - a.revenue).slice(0, 5));
        
        // Sort months roughly
        const sortedMonths = Object.keys(monthMap).map(m => ({ name: m, revenue: monthMap[m] }));
        setMonthlyData(sortedMonths);

      } catch (error) {
        console.error('Failed to fetch financial data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFinanceData();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] p-3 rounded-lg shadow-lg">
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-sm text-[hsl(var(--primary))]">Rp {payload[0].value.toLocaleString('id-ID')}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <AdminLayout>
      <Helmet><title>Financial Report - Admin NWH</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Financial Tracking</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1">Laporan pendapatan dan tren keuangan berdasarkan data closing agen.</p>
        </div>
        <Button className="bom-btn-primary" variant="outline">
          <Download className="w-4 h-4 mr-2" /> Export Excel
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] md:col-span-1 flex flex-col justify-center">
          <CardHeader>
            <CardTitle className="text-sm text-[hsl(var(--muted-foreground))] flex items-center gap-2"><DollarSign className="w-4 h-4 text-[hsl(var(--primary))]" /> Total Revenue (All Time)</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-10 w-full" /> : <div className="text-4xl font-bold text-[hsl(var(--foreground))]">Rp {(totalRev/1000000).toFixed(1)}M</div>}
          </CardContent>
        </Card>
        
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))] md:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm text-[hsl(var(--muted-foreground))] flex items-center gap-2"><TrendingUp className="w-4 h-4 text-[hsl(var(--primary))]" /> Revenue Trend (Bulanan)</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
            {loading ? <Skeleton className="w-full h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `Rp${value/1000000}M`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
        <CardHeader>
          <CardTitle>Top 5 Agen Revenue</CardTitle>
        </CardHeader>
        <CardContent className="h-[350px]">
          {loading ? <Skeleton className="w-full h-full" /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agentData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `Rp${value/1000000}M`} />
                <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={120} />
                <Tooltip content={<CustomTooltip />} cursor={{fill: 'hsl(var(--muted))', opacity: 0.4}} />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminFinancialReportPage;