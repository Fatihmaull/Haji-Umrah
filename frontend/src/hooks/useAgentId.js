import { useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Hook untuk mendapatkan ID dari tabel nwh_agents berdasarkan user yang login.
 * Penting: currentUser.id adalah ID dari tabel `users`, sedangkan
 * agen_id di tabel-tabel lain (nwh_jamaah, nwh_komisi, dll) adalah ID dari `nwh_agents`.
 * Hook ini menjembatani perbedaan ini.
 *
 * @returns {{ agentId: string|null, agentRecord: object|null, loading: boolean }}
 */
const useAgentId = () => {
  const { currentUser } = useAuth();
  const [agentId, setAgentId] = useState(null);
  const [agentRecord, setAgentRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser?.id) {
      setLoading(false);
      return;
    }

    // Admin tidak perlu resolve agent ID
    const isAdmin = ['admin', 'super_admin', 'operasional', 'finance'].includes(currentUser?.role);
    if (isAdmin) {
      setAgentId(null);
      setAgentRecord(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    pb.collection('nwh_agents').getFullList({
      filter: `user_id = "${currentUser.id}"`,
      $autoCancel: false
    }).then((records) => {
      if (cancelled) return;
      if (records.length > 0) {
        setAgentId(records[0].id);
        setAgentRecord(records[0]);
      } else {
        // Fallback: gunakan user id jika tidak ada record agent
        setAgentId(currentUser.id);
        setAgentRecord(null);
      }
    }).catch(() => {
      if (!cancelled) setAgentId(currentUser.id);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, [currentUser?.id]);

  return { agentId, agentRecord, loading };
};

export default useAgentId;
