import { useMemo, useState } from 'react';

import PublicPageHeader from '../public/components/layout/PublicPageHeader';
import PublicSection from '../public/components/layout/PublicSection';
import PublicButton from '../public/components/layout/PublicButton';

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
        <div style={cardStyle}>
          <p style={bodyStyle}>
            This account is currently in its deletion grace period. Restore it before <strong>{deadlineLabel}</strong> to keep your history and continue using the app.
          </p>
          {error || localError ? <p style={errorStyle}>{error || localError}</p> : null}
          <div style={actionsStyle}>
            <PublicButton onClick={handleRestore} disabled={restoring}>{restoring ? 'Restoring…' : 'Restore account'}</PublicButton>
            <PublicButton variant="secondary" onClick={onLogout}>Sign out</PublicButton>
          </div>
        </div>
      </PublicSection>
    </div>
  );
}

const cardStyle = { display: 'grid', gap: 16, padding: 20, borderRadius: 16, border: '1px solid var(--border)', background: 'var(--surface)' };
const bodyStyle = { margin: 0, color: 'var(--text)', lineHeight: 1.7 };
const errorStyle = { margin: 0, color: 'var(--danger)', lineHeight: 1.6 };
const actionsStyle = { display: 'flex', flexWrap: 'wrap', gap: 12 };
