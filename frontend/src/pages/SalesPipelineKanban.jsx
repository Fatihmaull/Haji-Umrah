import React, { useCallback, useState } from 'react';
import { useRealTimeData } from '@/hooks/useRealTimeData';
import { useDragDrop } from '@/hooks/useDragDrop';
import pb from '@/lib/pocketbaseClient';
import { formatCurrency, calculateDaysInStage, getStatusColor } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Filter, Clock, User, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const COLUMNS = ['PROSPEK', 'PERTANYAAN', 'PENAWARAN', 'BOOKING', 'AKAD', 'BERANGKAT', 'PULANG'];

const SalesPipelineKanban = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const fetchKanbanData = useCallback(async () => {
    const res = await pb.collection('nwh_journey_stages').getList(1, 50, { 
      expand: 'jamaah_id',
      $autoCancel: false 
    });

    const stageMap = {
      'LEAD': 'PROSPEK',
      'INQUIRY': 'PERTANYAAN',
      'QUOTATION': 'PENAWARAN',
      'BOOKING': 'BOOKING',
      'AKAD': 'AKAD',
      'BERANGKAT': 'BERANGKAT',
      'PULANG': 'PULANG'
    };

    const items = res.items.map(item => ({
      id: item.id,
      stage: stageMap[item.stage.toUpperCase()] || item.stage.toUpperCase(),
      jamaah: item.expand?.jamaah_id?.nama || 'Unknown',
      nup: item.expand?.jamaah_id?.nup || '-',
      paket: item.expand?.jamaah_id?.paket || '-',
      nominal: item.expand?.jamaah_id?.tagihan || 0,
      agent: 'Ahmad H',
      startDate: item.tanggal_mulai,
      status: item.status
    }));

    const dummy = [
      { id: 'd1', stage: 'PROSPEK', jamaah: 'Bapak Ilham', nup: 'NUP-001', paket: 'Reguler', nominal: 35000000, agent: 'Siti', startDate: new Date().toISOString(), status: 'Pending' },
      { id: 'd2', stage: 'BOOKING', jamaah: 'Ibu Rahma', nup: 'NUP-002', paket: 'VIP', nominal: 45000000, agent: 'Ahmad', startDate: new Date(Date.now() - 86400000*5).toISOString(), status: 'In Progress' }
    ];

    return [...items, ...dummy].filter(i => i.jamaah.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [searchTerm]);

  const { data, loading, mutate } = useRealTimeData(fetchKanbanData, 5000, [searchTerm]);

  const handleDrop = async (itemId, newStage) => {
    if (!data) return;
    
    const prevData = [...data];
    const updatedData = data.map(item => 
      item.id === itemId ? { ...item, stage: newStage } : item
    );
    mutate(updatedData);
    
    try {
      if(!itemId.startsWith('d')) {
        // Map back to DB enum if needed, assuming DB accepts the Indonesian terms or we map it
        await pb.collection('nwh_journey_stages').update(itemId, { stage: newStage }, { $autoCancel: false });
      }
      toast.success(`Dipindahkan ke ${newStage}`);
    } catch (err) {
      toast.error('Gagal memindahkan data');
      mutate(prevData);
    }
  };

  const {
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    handleDrop: dropWrapper
  } = useDragDrop(handleDrop);

  if (loading && !data) return <Skeleton className="w-full h-[600px] rounded-xl" />;

  const getItemsByStage = (stage) => data?.filter(item => item.stage === stage) || [];

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-6 animate-in fade-in duration-500">
      
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1>Pipeline Penjualan</h1>
          <p className="text-muted-foreground text-sm mt-1">Tracking Jamaah dan visualisasi progres.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Cari Berdasarkan Nama..." 
              className="pl-9 bg-card border-[hsl(var(--border))] shadow-sm rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="p-2.5 bg-card border border-[hsl(var(--border))] text-foreground rounded-xl shadow-sm hover:bg-accent/10 transition-colors" title="Filter Berdasarkan Agen/Paket/Status">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto custom-scrollbar pb-4">
        <div className="flex gap-6 h-full min-w-max">
          {COLUMNS.map(col => {
            const items = getItemsByStage(col);
            return (
              <div 
                key={col}
                className="w-80 flex flex-col h-full bg-muted/40 rounded-xl border border-border/50 transition-colors duration-200"
                onDragOver={handleDragOver}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={(e) => dropWrapper(e, col)}
              >
                {/* Column Header */}
                <div className="p-4 border-b border-border/50 flex justify-between items-center bg-card/50 rounded-t-xl">
                  <h3 className="font-bold text-sm tracking-wide text-foreground">{col}</h3>
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    {items.length}
                  </Badge>
                </div>

                {/* Column Cards */}
                <div className="p-3 flex-1 overflow-y-auto custom-scrollbar space-y-3">
                  {items.map(item => (
                    <div
                      key={item.id}
                      draggable="true"
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDragEnd={handleDragEnd}
                      className="nwh-card p-4 cursor-grab active:cursor-grabbing group relative overflow-hidden"
                      title="Seret untuk memindahkan"
                    >
                      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-md">{item.nup}</span>
                        <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium border", getStatusColor(item.status))}>
                          {item.status}
                        </span>
                      </div>
                      
                      <h4 className="font-bold text-foreground mb-1">{item.jamaah}</h4>
                      <p className="text-sm font-medium text-primary mb-3">{formatCurrency(item.nominal)}</p>
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/50">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>{item.agent}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{calculateDaysInStage(item.startDate)} Hari</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metrics Footer */}
      <div className="shrink-0 bg-card rounded-xl p-4 shadow-sm border border-border flex items-center justify-between text-sm overflow-x-auto">
        <div className="flex items-center gap-6 font-medium whitespace-nowrap">
          <span className="text-muted-foreground">Metrik Konversi:</span>
          <div className="flex items-center gap-2">
            <span>Prospek</span> <ArrowRight className="w-3 h-3 text-muted-foreground" /> <span>Booking (24%)</span>
          </div>
          <div className="flex items-center gap-2 text-primary">
            <span>Booking</span> <ArrowRight className="w-3 h-3 text-primary/50" /> <span>Akad (85%)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesPipelineKanban;