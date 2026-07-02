import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, UploadCloud, FileText, CheckCircle, AlertCircle, Download, Trash2, Filter, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const DocumentManagementPage = () => {
  const [activeTab, setActiveTab] = useState('centralized');

  const mockDocs = [
    { id: 1, jamaah: 'Bapak Ahmad', nup: 'NUP-001', progress: 5, total: 7, lastUpdate: '2026-06-16' },
    { id: 2, jamaah: 'Ibu Siti Aminah', nup: 'NUP-002', progress: 7, total: 7, lastUpdate: '2026-06-10' },
    { id: 3, jamaah: 'H. Budi Santoso', nup: 'NUP-003', progress: 2, total: 7, lastUpdate: '2026-06-17' },
  ];

  const TABS = [
    { id: 'centralized', label: 'Centralized Storage' },
    { id: 'checklist', label: 'Document Checklist' },
    { id: 'upload', label: 'Upload & Preview' },
    { id: 'security', label: 'Security & Access' },
    { id: 'bulk', label: 'Bulk Operations' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-[hsl(var(--dark-brown))]">Manajemen Dokumen</h1>
          <p className="text-[hsl(var(--text-light))] mt-1">Penyimpanan terpusat, aman, dan terstruktur untuk semua dokumen jamaah.</p>
        </div>
        <button className="nwh-button-gold shadow-md">
          <UploadCloud className="w-5 h-5 mr-2" /> Upload Baru
        </button>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 p-1 bg-[hsl(var(--light-gold))]/30 rounded-2xl border border-[hsl(var(--gold))/0.2]">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300",
              activeTab === tab.id 
                ? "bg-[hsl(var(--cream))] text-[hsl(var(--dark-brown))] shadow-sm border border-[hsl(var(--gold))/0.3]" 
                : "text-[hsl(var(--text-light))] hover:text-[hsl(var(--dark-brown))] hover:bg-[hsl(var(--cream))]/50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="mt-6">
        {activeTab === 'centralized' && (
          <div className="space-y-6">
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--text-light))]" />
                <input placeholder="Cari Jamaah atau Dokumen..." className="w-full pl-10 pr-4 py-3 bg-[hsl(var(--card))] border border-[hsl(var(--gold))/0.4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--gold))]" />
              </div>
              <button className="nwh-button-cream px-4"><Filter className="w-5 h-5"/></button>
            </div>

            <div className="nwh-table-gold">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th>Jamaah</th>
                    <th>NUP</th>
                    <th>Progres Dokumen</th>
                    <th>Update Terakhir</th>
                    <th className="text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {mockDocs.map(doc => (
                    <tr key={doc.id}>
                      <td className="font-bold">{doc.jamaah}</td>
                      <td className="text-[hsl(var(--text-light))]">{doc.nup}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-32 bg-[hsl(var(--light-gold))] rounded-full overflow-hidden">
                            <div 
                              className={cn("h-full rounded-full transition-all duration-1000", doc.progress === doc.total ? "bg-[hsl(var(--success-color))]" : "bg-[hsl(var(--gold))]")}
                              style={{ width: `${(doc.progress / doc.total) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-[hsl(var(--text-light))]">{doc.progress}/{doc.total}</span>
                        </div>
                      </td>
                      <td className="text-[hsl(var(--text-light))]">{doc.lastUpdate}</td>
                      <td className="text-right">
                        <button className="text-[hsl(var(--gold))] hover:text-[hsl(var(--dark-brown))] font-semibold text-sm transition-colors">Lihat Detail</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <Card className="nwh-card-gold">
            <CardContent className="p-12 flex flex-col items-center justify-center border-2 border-dashed border-[hsl(var(--gold))/0.5] rounded-2xl m-6 bg-[hsl(var(--light-gold))]/10">
              <div className="w-20 h-20 bg-[hsl(var(--gold))/0.1] rounded-full flex items-center justify-center mb-6">
                <UploadCloud className="w-10 h-10 text-[hsl(var(--gold))]" />
              </div>
              <h3 className="text-xl font-bold mb-2">Drag & Drop dokumen di sini</h3>
              <p className="text-[hsl(var(--text-light))] mb-6">Format didukung: PDF, JPG, PNG, DOCX (Max 10MB)</p>
              <button className="nwh-button-gold">Pilih File dari Komputer</button>
            </CardContent>
          </Card>
        )}

        {activeTab === 'security' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="nwh-card-gold col-span-1 bg-[hsl(var(--dark-brown))] text-[hsl(var(--cream))] border-[hsl(var(--gold))]">
              <CardContent className="p-6">
                <Lock className="w-10 h-10 text-[hsl(var(--gold))] mb-4" />
                <h3 className="text-[hsl(var(--cream))] mb-2">Penyimpanan Terenkripsi</h3>
                <p className="text-[hsl(var(--cream))]/70 text-sm mb-6">Seluruh dokumen jamaah dienkripsi menggunakan standar AES-256 dan hanya dapat diakses oleh personil yang memiliki otorisasi.</p>
                <Badge variant="outline" className="border-[hsl(var(--gold))] text-[hsl(var(--gold))]">Status: Aman</Badge>
              </CardContent>
            </Card>
            <Card className="nwh-card-gold col-span-2">
              <CardHeader><CardTitle>Audit Log Akses Dokumen</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1,2,3].map(i => (
                    <div key={i} className="flex justify-between items-center p-3 hover:bg-[hsl(var(--light-gold))]/30 rounded-xl transition-colors">
                      <div>
                        <p className="font-semibold text-sm">Dokumen Paspor - H. Budi diunduh</p>
                        <p className="text-xs text-[hsl(var(--text-light))]">Oleh: Admin (192.168.1.1)</p>
                      </div>
                      <span className="text-xs font-medium text-[hsl(var(--text-light))]">10 menit yang lalu</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentManagementPage;