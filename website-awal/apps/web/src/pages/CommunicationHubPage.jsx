import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Phone, Mail, MessageCircle, Search, Send, Paperclip, Smile, Check, CheckCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const CommunicationHubPage = () => {
  const [activeChannel, setActiveChannel] = useState('unified');

  const channels = [
    { id: 'unified', icon: MessageSquare, label: 'Semua Pesan' },
    { id: 'whatsapp', icon: MessageCircle, label: 'WhatsApp' },
    { id: 'email', icon: Mail, label: 'Email' },
    { id: 'sms', icon: MessageSquare, label: 'SMS' },
    { id: 'calls', icon: Phone, label: 'Call Center' },
  ];

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col space-y-4 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div>
        <h1 className="text-[hsl(var(--dark-brown))]">Hub Komunikasi</h1>
        <p className="text-[hsl(var(--text-light))] mt-1">Satu tempat untuk WhatsApp, Email, SMS, dan panggilan.</p>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Sidebar Channels */}
        <div className="w-64 flex flex-col gap-2 shrink-0">
          {channels.map(ch => (
            <button
              key={ch.id}
              onClick={() => setActiveChannel(ch.id)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition-all duration-300",
                activeChannel === ch.id
                  ? "bg-[hsl(var(--gold))] text-[hsl(var(--dark-brown))] shadow-md"
                  : "bg-[hsl(var(--card))] border border-[hsl(var(--gold))/0.3] text-[hsl(var(--text-light))] hover:border-[hsl(var(--gold))] hover:text-[hsl(var(--dark-brown))]"
              )}
            >
              <ch.icon className="w-5 h-5" />
              {ch.label}
            </button>
          ))}

          <Card className="nwh-card-gold mt-auto bg-[hsl(var(--light-gold))]/20">
            <CardContent className="p-4">
              <h4 className="text-sm font-bold mb-2">Status Koneksi</h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-[hsl(var(--text-light))]">WhatsApp API</span><span className="text-[hsl(var(--success-color))] font-bold">Connected</span></div>
                <div className="flex justify-between"><span className="text-[hsl(var(--text-light))]">Email SMTP</span><span className="text-[hsl(var(--success-color))] font-bold">Connected</span></div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <Card className="nwh-card-gold flex-1 flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 border-b border-[hsl(var(--gold))/0.3] flex justify-between items-center bg-[hsl(var(--cream))] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[hsl(var(--gold))] flex items-center justify-center font-bold text-[hsl(var(--dark-brown))]">BA</div>
              <div>
                <h3 className="font-bold text-[16px]">Bapak Ahmad (VIP)</h3>
                <p className="text-xs text-[hsl(var(--success-color))] font-medium">Online • WhatsApp</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="nwh-button-cream px-3 h-9"><Search className="w-4 h-4"/></button>
              <button className="nwh-button-cream px-3 h-9"><Phone className="w-4 h-4 text-[hsl(var(--gold))]"/></button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] bg-[hsl(var(--card))] space-y-6">
            <div className="text-center"><span className="text-xs font-semibold px-3 py-1 bg-[hsl(var(--light-gold))]/50 rounded-full text-[hsl(var(--text-light))]">Hari ini</span></div>
            
            {/* Incoming Message */}
            <div className="flex justify-start">
              <div className="max-w-[70%] bg-white border border-[hsl(var(--gold))/0.2] p-3 rounded-2xl rounded-tl-sm shadow-sm">
                <p className="text-[14px]">Assalamu'alaikum, mau konfirmasi untuk jadwal manasik hari sabtu besok jam berapa ya?</p>
                <span className="text-[10px] text-[hsl(var(--text-light))] mt-1 block">09:41</span>
              </div>
            </div>

            {/* Outgoing Message */}
            <div className="flex justify-end">
              <div className="max-w-[70%] bg-[hsl(var(--light-gold))]/40 border border-[hsl(var(--gold))/0.3] p-3 rounded-2xl rounded-tr-sm shadow-sm">
                <p className="text-[14px] text-[hsl(var(--dark-brown))]">Wa'alaikumsalam Bapak Ahmad. Untuk manasik VIP jadwalnya hari Sabtu pkl 09.00 WIB di Hotel Aston ya pak.</p>
                <div className="flex justify-end items-center gap-1 mt-1">
                  <span className="text-[10px] text-[hsl(var(--text-light))]">09:45</span>
                  <CheckCheck className="w-3 h-3 text-[hsl(var(--success-color))]" />
                </div>
              </div>
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-[hsl(var(--gold))/0.3] bg-[hsl(var(--cream))] shrink-0">
            <div className="flex items-center gap-2">
              <button className="p-2 text-[hsl(var(--text-light))] hover:text-[hsl(var(--gold))] transition-colors"><Paperclip className="w-5 h-5"/></button>
              <button className="p-2 text-[hsl(var(--text-light))] hover:text-[hsl(var(--gold))] transition-colors"><Smile className="w-5 h-5"/></button>
              <input 
                type="text" 
                placeholder="Ketik pesan..." 
                className="flex-1 bg-white border border-[hsl(var(--gold))/0.4] rounded-xl px-4 py-2.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--gold))]"
              />
              <button className="w-11 h-11 rounded-xl bg-[hsl(var(--gold))] text-[hsl(var(--dark-brown))] flex items-center justify-center hover:scale-105 transition-transform shadow-md">
                <Send className="w-5 h-5 ml-1" />
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CommunicationHubPage;