import { useState, useEffect, useCallback } from 'react';

export function useRealTimeData(fetchFn, interval = 5000, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const memoizedFetch = useCallback(fetchFn, deps);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        const result = await memoizedFetch();
        if (mounted) {
          setData(result);
          setError(null);
          setLoading(false);
        }
      } catch (err) {
        if (mounted) {
          console.error("RealTimeFetch Error:", err);
          setError(err);
          setLoading(false);
        }
      }
    };

    loadData();
    const intervalId = setInterval(loadData, interval);

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, [memoizedFetch, interval]);

  return { data, loading, error, mutate: setData };
}