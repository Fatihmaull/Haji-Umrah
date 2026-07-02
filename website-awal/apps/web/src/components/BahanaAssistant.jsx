import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Minimize2, Maximize2, Sparkles, RefreshCcw, Copy, Share2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAiChat } from '@/hooks/useAiChat';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const BahanaAssistant = ({ isHidden, forceAdmin }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputValue, setInputValue] = useState('');
  
  const { currentUser, isAdminAuthenticated } = useAuth();
  const role = forceAdmin || isAdminAuthenticated ? 'admin' : 'user';
  
  const { messages, isLoading, error, suggestions, handleSendMessage, handleSuggestionClick, clearChat } = useAiChat(role);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen, isMinimized]);

  if (isHidden || !currentUser) return null;

  const onSend = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    handleSendMessage(inputValue);
    setInputValue('');
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Pesan disalin ke clipboard');
  };

  const handleShare = (text) => {
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="w-14 h-14 bg-[hsl(var(--primary))] rounded-full shadow-lg flex items-center justify-center text-[hsl(var(--primary-foreground))] relative group"
            aria-label="Buka Bahana Assistant"
          >
            <Sparkles className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-ping opacity-75"></span>
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white"></span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? 'auto' : '550px'
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`bg-[hsl(var(--chat-bg))] border border-[hsl(var(--chat-border))] rounded-2xl shadow-2xl flex flex-col overflow-hidden w-[calc(100vw-2rem)] sm:w-[400px] max-w-[400px] origin-bottom-right`}
          >
            {/* Header */}
            <div className="p-4 border-b border-[hsl(var(--chat-border))] flex justify-between items-center bg-gray-50/80 dark:bg-white/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[15px] leading-tight text-gray-900 dark:text-white">Bahana Assistant</h3>
                  <p className="text-[11px] text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block"></span> Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={clearChat} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors" title="Reset Chat">
                  <RefreshCcw className="w-4 h-4" />
                </button>
                <button onClick={() => setIsMinimized(!isMinimized)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors" title="Minimize/Maximize">
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
                <button onClick={() => setIsOpen(false)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Tutup">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Chat Body */}
                <div className="flex-1 p-4 overflow-y-auto space-y-5 bg-white dark:bg-[#0a0a0a]">
                  {messages.map((msg, index) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={msg.id || index} 
                      className={`flex flex-col ${msg.type === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      {msg.type === 'error' ? (
                        <div className="bg-red-50 text-red-600 border border-red-200 px-4 py-2.5 rounded-2xl max-w-[90%] text-sm flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <p>{msg.content}</p>
                        </div>
                      ) : (
                        <div className="group relative max-w-[90%]">
                          <div className={msg.type === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai whitespace-pre-wrap'}>
                            {msg.content}
                          </div>
                          
                          {/* Message Actions for AI */}
                          {msg.type === 'ai' && (
                            <div className="flex items-center gap-2 mt-1.5 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Badge variant="outline" className="text-[9px] uppercase tracking-wider text-gray-400 px-1 py-0 shadow-none border-gray-200 h-4">
                                {msg.source || 'AI'}
                              </Badge>
                              <button onClick={() => handleCopy(msg.content)} className="text-gray-400 hover:text-gray-600 transition-colors" title="Salin">
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => handleShare(msg.content)} className="text-gray-400 hover:text-gray-600 transition-colors" title="Bagikan via WA">
                                <Share2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                      <span className={`text-[10px] text-gray-400 mt-1 px-1 ${msg.type === 'user' ? 'mr-1' : 'ml-1'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </motion.div>
                  ))}
                  
                  {isLoading && (
                    <div className="flex items-start">
                      <div className="chat-bubble-ai flex flex-col gap-1.5 py-3 px-4">
                        <div className="flex items-center gap-1.5 h-4">
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span>
                        </div>
                        <span className="text-[10px] text-gray-500 font-medium">AI sedang berpikir...</span>
                      </div>
                    </div>
                  )}
                  
                  {error && (
                    <div className="flex justify-center mt-2">
                      <button 
                        onClick={() => handleSendMessage(inputValue || "Ulangi pertanyaan sebelumnya")}
                        className="bg-gray-100 text-gray-700 text-xs px-4 py-1.5 rounded-full font-medium hover:bg-gray-200 flex items-center gap-1.5 transition-colors"
                      >
                        <RefreshCcw className="w-3 h-3" /> Coba Lagi
                      </button>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Suggestions Scroll Area */}
                <div className="px-3 py-2.5 border-t border-[hsl(var(--chat-border))] bg-gray-50/50 dark:bg-white/5 overflow-x-auto hide-scrollbar flex gap-2">
                  {suggestions.map(s => (
                    <button 
                      key={s.id} 
                      onClick={() => handleSuggestionClick(s)}
                      disabled={isLoading}
                      className="chat-suggestion-pill disabled:opacity-50 disabled:cursor-not-allowed border border-blue-600 hover:bg-blue-600 transition-colors"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {/* Input Area */}
                <form onSubmit={onSend} className="chat-input-container flex items-center gap-2 p-3 bg-white dark:bg-[#0a0a0a]">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ketik pertanyaan Anda..."
                    className="flex-1 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-3 text-[13px] focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none text-gray-900 dark:text-white placeholder:text-gray-500"
                    disabled={isLoading}
                  />
                  <button 
                    type="submit" 
                    disabled={!inputValue.trim() || isLoading}
                    className="w-11 h-11 rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:brightness-110 active:scale-95 shadow-sm"
                    aria-label="Kirim Pesan"
                  >
                    <Send className="w-4 h-4 ml-0.5" />
                  </button>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BahanaAssistant;