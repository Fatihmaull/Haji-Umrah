import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, FileCheck, AlertTriangle, Key } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const CompliancePage = () => {
  const auditLogs = [
    { id: 1, date: '2026-06-17 10:30', user: 'Admin', action: 'CREATE', resource: 'Jamaah', details: 'Added new NUP-045', status: 'Success' },
    { id: 2, date: '2026-06-17 09:15', user: 'Manager', action: 'APPROVE', resource: 'Refund', details: 'Approved refund req #REQ-12', status: 'Success' },
    { id: 3, date: '2026-06-16 16:45', user: 'System', action: 'DELETE', resource: 'Document', details: 'Expired temporary file', status: 'Success' },
  ];

  const pieData = [
    { name: 'Compliant', value: 85 },
    { name: 'Pending Review', value: 10 },
    { name: 'Non-Compliant', value: 5 },
  ];
  const COLORS = ['hsl(var(--success-color))', 'hsl(var(--warning-color))', 'hsl(var(--danger-color))'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div>
        <h1 className="text-[hsl(var(--dark-brown))]">Kepatuhan & Audit</h1>
        <p className="text-[hsl(var(--text-light))] mt-1">Audit log, checklist kepatuhan, dan manajemen tanda tangan digital.</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="nwh-card-gold">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="p-3 bg-[hsl(var(--success-color))]/10 text-[hsl(var(--success-color))] rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-[hsl(var(--text-light))]">Skor Kepatuhan</p>
              <h3 className="text-2xl font-bold text-[hsl(var(--dark-brown))]">98.5%</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="nwh-card-gold">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="p-3 bg-[hsl(var(--warning-color))]/10 text-[hsl(var(--warning-color))] rounded-xl">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-[hsl(var(--text-light))]">Pending Approval</p>
              <h3 className="text-2xl font-bold text-[hsl(var(--dark-brown))]">12 Dokumen</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="nwh-card-gold">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="p-3 bg-[hsl(var(--danger-color))]/10 text-[hsl(var(--danger-color))] rounded-xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-[hsl(var(--text-light))]">Anomali Terdeteksi</p>
              <h3 className="text-2xl font-bold text-[hsl(var(--dark-brown))]">0 Insiden</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="nwh-card-gold bg-[hsl(var(--dark-brown))]">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="p-3 bg-[hsl(var(--gold))]/20 text-[hsl(var(--gold))] rounded-xl">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-[hsl(var(--cream))]/70">Sertifikat TTE</p>
              <h3 className="text-xl font-bold text-[hsl(var(--gold))]">Aktif (Valid)</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="nwh-card-gold lg:col-span-2">
          <div className="p-5 border-b border-[hsl(var(--gold))/0.3] flex justify-between items-center">
            <CardTitle>Log Audit Sistem</CardTitle>
            <button className="text-sm font-semibold text-[hsl(var(--gold))] hover:underline">Ekspor Laporan</button>
          </div>
          <div className="overflow-x-auto">
            <table className="nwh-table-gold rounded-none border-x-0 border-b-0">
              <thead>
                <tr>
                  <th className="bg-[hsl(var(--light-gold))]/30 text-[hsl(var(--dark-brown))]">Waktu</th>
                  <th className="bg-[hsl(var(--light-gold))]/30 text-[hsl(var(--dark-brown))]">User</th>
                  <th className="bg-[hsl(var(--light-gold))]/30 text-[hsl(var(--dark-brown))]">Aksi</th>
                  <th className="bg-[hsl(var(--light-gold))]/30 text-[hsl(var(--dark-brown))]">Detail</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map(log => (
                  <tr key={log.id}>
                    <td className="text-xs font-mono">{log.date}</td>
                    <td className="font-semibold">{log.user}</td>
                    <td>
                      <Badge variant="outline" className={cn(
                        "font-bold",
                        log.action === 'CREATE' ? "text-blue-600 border-blue-200" :
                        log.action === 'APPROVE' ? "text-emerald-600 border-emerald-200" :
                        "text-red-600 border-red-200"
                      )}>{log.action}</Badge>
                    </td>
                    <td className="text-[hsl(var(--text-light))]">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="nwh-card-gold">
          <CardHeader><CardTitle>Status Kepatuhan Jamaah</CardTitle></CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
          <div className="p-4 border-t border-[hsl(var(--gold))/0.3] flex justify-center gap-4 text-sm font-semibold">
             <span className="text-[hsl(var(--success-color))]">85% Aman</span>
             <span className="text-[hsl(var(--warning-color))]">10% Review</span>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CompliancePage;