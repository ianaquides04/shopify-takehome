import { useCallback, useEffect, useState } from 'react';
import { fetchDbHealth } from '../lib/api.js';

/* state: checking | online | offline */
export function useBackendStatus() {
  const [status, setStatus] = useState({ state: 'checking', message: 'Checking the API…' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchDbHealth(controller.signal)
      .then((data) => setStatus({ state: 'online', message: data.message }))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setStatus({ state: 'offline', message: 'Unable to reach the API or MySQL. Is `npm run server` running?' });
      });
    return () => controller.abort();
  }, [attempt]);

  const recheck = useCallback(() => {
    setStatus({ state: 'checking', message: 'Checking the API…' });
    setAttempt((n) => n + 1);
  }, []);

  return { ...status, recheck };
}
