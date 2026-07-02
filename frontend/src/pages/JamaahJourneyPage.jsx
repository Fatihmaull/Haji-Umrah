import React, { useCallback, useState } from 'react';
import { useRealTimeData } from '@/hooks/useRealTimeData';
import pb from '@/lib/pocketbaseClient';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, getStatusColor, getStageIcon } from '@/lib/formatters';
import { MapPin, Search, Calendar, ChevronDown, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

const STAGE_ORDER = ['PENDAFTARAN', 'BOOKING FEE (MP)', 'CICILAN', 'AKAD', 'PERSIAPAN KEBERANGKATAN', 'KEBERANGKATAN', 'DI TANAH SUCI', 'KEPULANGAN'];

const JamaahJourneyPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const fetchJourneyData = useCallback(async () => {
    const res = await pb.collection('nwh_jamaah').getList(1, 10, { $autoCancel: false });
    
    return res.items.map(item => ({
      id: item.id,
      nama: item.nama,
      nup: item.nup,
      paket: item.paket,
      currentStageIndex: Math.floor(Math.random() * 5),
      stages: STAGE_ORDER.map((stage, idx) => ({
        name: stage,
        status: idx < 3 ? 'Selesai' : idx === 3 ? 'Dalam Proses' : 'Belum',
        date: new Date(Date.now() - (10 - idx) * 86400000).toISOString(),
        note: idx === 3 ? 'Menunggu dokumen PDF' : ''
      }))
    }));
  }, []);

  const { data, loading } = useRealTimeData(fetchJourneyData, 10000);

  if (loading && !data) return <Skeleton className="w-full h-screen rounded-xl" />;

  const filteredData = data?.filter(d => d.nama.toLowerCase().includes(searchTerm.toLowerCase()) || d.nup.includes(searchTerm));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1>Tracker Perjalanan Jamaah</h1>
          <p className="text-muted-foreground mt-2">Lacak timeline perjalanan per jamaah.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Cari Berdasarkan NUP / Nama..." 
            className="pl-9 bg-card shadow-sm border-[hsl(var(--border))] rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredData?.map((jamaah) => (
          <Card key={jamaah.id} className="nwh-card overflow-hidden">
            <div 
              className="p-6 bg-card flex justify-between items-center cursor-pointer select-none"
              onClick={() => setExpandedId(expandedId === jamaah.id ? null : jamaah.id)}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/5 rounded-xl flex items-center justify-center text-primary">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">{jamaah.nama}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <span className="font-semibold">{jamaah.nup}</span>
                    <span>•</span>
                    <span>{jamaah.paket}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-xs text-muted-foreground mb-1">Status Saat Ini</span>
                  <Badge variant="outline" className="border-primary text-primary">
                    {STAGE_ORDER[jamaah.currentStageIndex] || 'Selesai'}
                  </Badge>
                </div>
                <ChevronDown className={cn("w-5 h-5 text-muted-foreground transition-transform", expandedId === jamaah.id && "rotate-180")} />
              </div>
            </div>

            {/* Expanded Timeline View */}
            {expandedId === jamaah.id && (
              <CardContent className="bg-muted/20 border-t border-border p-6 md:p-8">
                <h4 className="mb-6 font-bold text-foreground">Timeline Perjalanan</h4>
                <div className="relative border-l-2 border-border/50 ml-4 md:ml-6 space-y-8 py-4">
                  {jamaah.stages.map((stage, i) => {
                    const isDone = stage.status === 'Selesai';
                    const isActive = stage.status === 'Dalam Proses';
                    
                    return (
                      <div key={i} className="relative pl-8 md:pl-10">
                        {/* Timeline Node */}
                        <div className={cn(
                          "absolute -left-[11px] top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                          isDone ? "bg-emerald-500 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]" : 
                          isActive ? "bg-background border-primary shadow-[0_0_10px_rgba(0,31,53,0.2)]" : 
                          "bg-background border-border"
                        )}>
                          {isDone && <div className="w-2 h-2 bg-white rounded-full" />}
                          {isActive && <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />}
                        </div>

                        {/* Content */}
                        <div className={cn(
                          "bg-card p-5 rounded-xl shadow-sm border",
                          isActive ? "border-primary/30 ring-1 ring-primary/10" : "border-border"
                        )}>
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-2">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">{getStageIcon(stage.name)}</span>
                              <div>
                                <h4 className={cn("font-bold text-lg", isActive ? "text-primary" : "text-foreground")}>
                                  {stage.name}
                                </h4>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                  <Calendar className="w-3.5 h-3.5" />
                                  <span>{formatDate(stage.date)}</span>
                                </div>
                              </div>
                            </div>
                            <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full border", 
                              isDone ? "bg-emerald-50 text-emerald-600 border-emerald-200" :
                              isActive ? "bg-blue-50 text-blue-600 border-blue-200" :
                              "bg-slate-100 text-slate-600 border-slate-200"
                            )}>
                              {stage.status}
                            </span>
                          </div>
                          
                          {stage.note && (
                            <div className="mt-4 p-3 bg-accent/10 text-accent-foreground text-sm rounded-xl flex items-start gap-2">
                              <MessageSquare className="w-4 h-4 shrink-0 mt-0.5" />
                              <p>{stage.note}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

export default JamaahJourneyPage;