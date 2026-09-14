import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  getAccountDeletionStatus,
  restoreAccountDeletion,
} from '@/features/account/lib/accountDeletionApi.native';

type GuardInput = {
  authReady: boolean;
  user: { uid?: string } | null;
};

export default function useAccountDeletionGuard({ authReady, user }: GuardInput) {
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState('none');
  const [expiresAtMs, setExpiresAtMs] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [restoring, setRestoring] = useState(false);
  const uid = String(user?.uid || '').trim();

  useEffect(() => {
    let cancelled = false;

    async function readStatus() {
      if (!authReady || !uid) {
        setLoading(false);
        setChecked(false);
        setStatus('none');
        setExpiresAtMs(null);
        setError('');
        return;
      }

      setLoading(true);
      setChecked(false);
      const result = await getAccountDeletionStatus();
      if (cancelled) return;

      if (!result.ok) {
        // Status transport failure must not lock a user out of the app. Server-side
        // mutation guards remain authoritative, and Workflow 2 validates deployed
        // status/restore behavior before release.
        setStatus('none');
        setExpiresAtMs(null);
        setError(String(result.error || ''));
        setLoading(false);
        setChecked(true);
        return;
      }

      setStatus(String(result.status || 'none'));
      setExpiresAtMs(Number(result.expiresAtMs || 0) || null);
      setError('');
      setLoading(false);
      setChecked(true);
    }

    void readStatus();
    return () => { cancelled = true; };
  }, [authReady, uid]);

  const restorePendingDeletion = useCallback(async () => {
    setRestoring(true);
    setError('');
    const result = await restoreAccountDeletion();
    setRestoring(false);

    if (!result.ok) {
      const nextError = String(result.error || 'Unable to restore your account right now.');
      setError(nextError);
      return { ok: false, error: nextError };
    }

    setStatus('none');
    setExpiresAtMs(null);
    setChecked(true);
    return { ok: true };
  }, []);

  return useMemo(() => ({
    accountDeletionStatusLoading: loading,
    accountDeletionStatusChecked: checked,
    accountDeletionPending: status === 'pending',
    accountDeleted: status === 'deleted',
    accountDeletionExpiresAtMs: expiresAtMs,
    accountDeletionError: error,
    canBootstrapUserState: !uid || (checked && status !== 'pending' && status !== 'deleted'),
    restorePendingDeletion,
    restorePendingDeletionBusy: restoring,
  }), [checked, error, expiresAtMs, loading, restoring, status, uid, restorePendingDeletion]);
}
