import { useMemo, useState } from 'react';

import PublicPageHeader from '../../components/layout/public/PublicPageHeader';
import PublicSection from '../../components/layout/public/PublicSection';
import Button from '../../components/ui/Button';

import styles from './AccountDeletionRestorePrompt.module.css';

function formatExpiry(expiresAtMs) {
  if (!expiresAtMs) return 'soon';
  try { return new Date(expiresAtMs).toLocaleString(); } catch { return 'soon'; }
}

export default function AccountDeletionRestorePrompt({ expiresAtMs = null, error = '', restoring = false, onRestore = null, onLogout = null }) {
  const [localError, setLocalError] = useState('');
  const deadlineLabel = useMemo(() => formatExpiry(expiresAtMs), [expiresAtMs]);

  async function handleRestore() {
    setLocalError('');
    const result = await onRestore?.();
    if (result && result.ok === false) {
      setLocalError(String(result.error || 'Unable to restore your account right now.'));
    }
  }

  return (
    <div>
      <PublicPageHeader
        eyebrow="Account"
        title="Your account is scheduled for deletion"
        description="fitmacros paused app access until you either restore the account or let the deletion request finish."
      />
      <PublicSection divider density="tight">
        <div className={styles.card}>
          <p className={styles.body}>
            This account is currently in its deletion grace period. Restore it before <strong>{deadlineLabel}</strong> to keep your history and continue using the app.
          </p>
          {error || localError ? <p className={styles.error}>{error || localError}</p> : null}
          <div className={styles.actions}>
            <Button variant="primary" onClick={handleRestore} disabled={restoring} size="medium" shape="rounded">{restoring ? 'Restoring…' : 'Restore account'}</Button>
            <Button variant="secondary" onClick={onLogout} size="medium" shape="rounded">Sign out</Button>
          </div>
        </div>
      </PublicSection>
    </div>
  );
}
