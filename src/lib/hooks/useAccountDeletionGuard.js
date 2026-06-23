import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  getAccountDeletionStatus,
  restoreAccountDeletion,
} from '../../features/account/lib/accountDeletionApi';

export default function useAccountDeletionGuard({ authReady, user }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('none');
  const [expiresAtMs, setExpiresAtMs] = useState(null);
  const [error, setError] = useState('');
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function readStatus() {
      if (!authReady || !user) {
        setLoading(false);
        setStatus('none');
        setExpiresAtMs(null);
        setError('');
        return;
      }

      setLoading(true);
      const result = await getAccountDeletionStatus();
      if (cancelled) return;

      if (!result.ok) {
        setStatus('none');
        setExpiresAtMs(null);
        setError(result.error);
        setLoading(false);
        return;
      }

      setStatus(String(result.status || 'none'));
      setExpiresAtMs(Number(result.expiresAtMs || 0) || null);
      setError('');
      setLoading(false);
    }

    void readStatus();
    return () => { cancelled = true; };
  }, [authReady, user]);

  const restorePendingDeletion = useCallback(async () => {
    setRestoring(true);
    setError('');
    const result = await restoreAccountDeletion();
    setRestoring(false);

    if (!result.ok) {
      setError(result.error);
      return { ok: false, error: result.error };
    }

    setStatus('none');
    setExpiresAtMs(null);
    return { ok: true };
  }, []);

  return useMemo(() => ({
    accountDeletionStatusLoading: loading,
    accountDeletionPending: status === 'pending',
    accountDeleted: status === 'deleted',
    accountDeletionExpiresAtMs: expiresAtMs,
    accountDeletionError: error,
    canBootstrapUserState: status !== 'pending' && status !== 'deleted',
    restorePendingDeletion,
    restorePendingDeletionBusy: restoring,
  }), [error, expiresAtMs, loading, restoring, status, restorePendingDeletion]);
}
