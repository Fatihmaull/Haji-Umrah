import { useState, useCallback, useEffect } from 'react';
import { aiSuggestions } from '@/data/aiSuggestions';
import apiServerClient from '@/lib/apiServerClient';
import pb from '@/lib/pocketbaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export const useAiChat = (userRole = 'user') => {
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      type: 'ai',
      content: `Halo! Saya Bahana Assistant. Ada yang bisa saya bantu hari ini seputar layanan ${userRole === 'admin' ? 'sistem admin' : 'perjalanan umrah'}?`,
      source: 'local',
      timestamp: new Date().toISOString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const suggestions = aiSuggestions[userRole] || aiSuggestions['user'];

  // Load chat history from PocketBase on mount
  useEffect(() => {
    if (!currentUser) return;
    const loadHistory = async () => {
      try {
        const history = await pb.collection('nwh_ai_chat_history').getList(1, 50, {
          filter: `user_id = "${currentUser.id}"`,
          sort: 'created',
          $autoCancel: false
        });
        
        if (history.items.length > 0) {
          const loadedMessages = history.items.map(record => [
            { id: `${record.id}_u`, type: 'user', content: record.message, timestamp: record.created },
            { id: `${record.id}_a`, type: 'ai', content: record.reply, source: record.source, timestamp: record.created }
          ]).flat();
          
          setMessages(prev => [prev[0], ...loadedMessages]);
        }
      } catch (err) {
        console.error('Failed to load chat history:', err);
      }
    };
    loadHistory();
  }, [currentUser]);

  const addMessage = useCallback((type, content, source = null) => {
    const newMsg = {
      id: Date.now().toString() + Math.random().toString(36).substring(7),
      type,
      content,
      source,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, newMsg]);
    return newMsg;
  }, []);

  const handleSendMessage = useCallback(async (text) => {
    if (!text.trim() || !currentUser) return;

    addMessage('user', text);
    setIsLoading(true);
    setError(null);

    try {
      // Call the backend API (which handles fallback ChatGPT -> Gemini -> Local)
      const response = await apiServerClient.fetch('/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': pb.authStore?.token ? `Bearer ${pb.authStore.token}` : '',
          'x-user-id': currentUser.id
        },
        body: JSON.stringify({ message: text })
      });

      if (!response.ok) {
        throw new Error('API Request Failed');
      }

      const data = await response.json();
      addMessage('ai', data.reply, data.source);

      // Save interaction to PocketBase history securely
      try {
        await pb.collection('nwh_ai_chat_history').create({
          user_id: currentUser.id,
          message: text,
          reply: data.reply,
          source: data.source || 'local'
        }, { $autoCancel: false });
      } catch (pbErr) {
        console.error('Failed saving to chat history in PocketBase', pbErr);
      }

    } catch (err) {
      console.error('AI Chat Error:', err);
      setError('Gagal menghubungi AI Assistant. Silakan coba lagi nanti.');
      toast.error('Koneksi ke AI gagal.');
      
      // Add error message to chat
      addMessage('error', 'Maaf, terjadi kesalahan jaringan. Anda dapat mencoba kembali.', null);
    } finally {
      setIsLoading(false);
    }

  }, [addMessage, currentUser]);

  const handleSuggestionClick = useCallback((suggestion) => {
    handleSendMessage(suggestion.label);
  }, [handleSendMessage]);

  const clearChat = useCallback(() => {
    setMessages([{
      id: 'welcome_reset',
      type: 'ai',
      content: 'Sesi chat telah direset. Ada yang bisa saya bantu?',
      source: 'local',
      timestamp: new Date().toISOString()
    }]);
    toast.info('Chat history dibersihkan.');
  }, []);

  return {
    messages,
    isLoading,
    error,
    suggestions,
    handleSendMessage,
    handleSuggestionClick,
    clearChat
  };
};