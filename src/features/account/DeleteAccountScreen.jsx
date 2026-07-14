import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useAuthUser } from '../../stores/authStore.selectors';
import PublicPageHeader from '../../components/layout/public/PublicPageHeader';
import PublicSection from '../../components/layout/public/PublicSection';
import Button from '../../components/ui/Button';
import TapFeedbackButton from '../../components/ui/TapFeedbackButton';
import { requestAccountDeletion } from './lib/accountDeletionApi';
import { reportError } from '../../lib/observability/errorReporter';

import styles from './DeleteAccountScreen.module.css';

const STEPS = { INFO: 'info', CHOOSE: 'choose', CONFIRM_IMMEDIATE: 'confirm_immediate', CONFIRM_GRACE: 'confirm_grace', DONE: 'done' };

export default function DeleteAccountScreen() {
  const user = useAuthUser();
  const logout = useAuthStore((state) => state.logout);
  const [step, setStep] = useState(STEPS.INFO);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [doneMessage, setDoneMessage] = useState('');

  async function handleDelete(mode) {
    setProcessing(true);
    setError('');
    try {
      const result = await requestAccountDeletion(mode);
      if (!result.ok) {
        setError(result.error);
        setProcessing(false);
        return;
      }

      if (mode === 'immediate') {
        setDoneMessage('Your account deletion is being processed now. You will be signed out shortly.');
      } else {
        setDoneMessage('Your deletion grace period is active. You will be signed out now, and you can restore the account before the deadline if you change your mind.');
      }

      setStep(STEPS.DONE);
      window.setTimeout(async () => {
        try { await logout(); } catch { /* best-effort logout after deletion request */ }
      }, 1500);
    } catch (err) {
      reportError(err, { area: 'account', action: 'delete_account' });
      setError('Something went wrong. Please try again or contact support.');
    } finally {
      setProcessing(false);
    }
  }

  if (!user) {
    return (
      <div>
        <PublicPageHeader eyebrow="Account" title="Delete Account" description="You need to be signed in to request account deletion." />
        <PublicSection divider density="tight">
          <div className={styles.card}>
            <p className={styles.body}>Sign in first, then return to this page to manage your account deletion.</p>
          </div>
        </PublicSection>
      </div>
    );
  }

  if (step === STEPS.DONE) {
    return (
      <div>
        <PublicPageHeader eyebrow="Account" title="Request received" description="Your account deletion request has been processed." />
        <PublicSection divider density="tight">
          <div className={styles.card}>
            <div className={styles.iconCircle}>✓</div>
            <p className={styles.body}>{doneMessage}</p>
          </div>
        </PublicSection>
      </div>
    );
  }

  return (
    <div>
      <PublicPageHeader eyebrow="Account" title="Delete Account" description="Permanently remove your fitmacros account and personal data. This action affects all saved history, templates, and profile settings." />
      <PublicSection divider density="tight">
        <div className={styles.card}>
          {step === STEPS.INFO && (
            <>
              <p className={styles.body}>Deleting your account permanently removes your saved history, targets, templates, and profile data. If you have an active premium subscription, cancel it first before deleting your account.</p>
              <div className={styles.actionsRow}>
                <Button variant="primary" size="medium" shape="rounded" onClick={() => setStep(STEPS.CHOOSE)}>Continue</Button>
              </div>
            </>
          )}

          {step === STEPS.CHOOSE && (
            <div className={styles.choiceGrid}>
              <TapFeedbackButton className={styles.choiceCard} onClick={() => setStep(STEPS.CONFIRM_GRACE)}>
                <strong>7-day grace period</strong>
                <span className={styles.choiceMeta}>Hide the account now and keep a restore window before deletion completes.</span>
              </TapFeedbackButton>
              <TapFeedbackButton className={styles.choiceCard} onClick={() => setStep(STEPS.CONFIRM_IMMEDIATE)}>
                <strong>Delete immediately</strong>
                <span className={styles.choiceMeta}>Permanently remove the account right away. This cannot be undone.</span>
              </TapFeedbackButton>
            </div>
          )}

          {step === STEPS.CONFIRM_GRACE && (
            <>
              <p className={styles.body}>Your account will be placed into a 7-day deletion grace period. You will be signed out immediately, and you can restore the account before the deadline from a signed-in restore prompt.</p>
              <div className={styles.actionsRow}>
                <Button variant="primary" size="medium" shape="rounded" onClick={() => handleDelete('grace')} disabled={processing}>{processing ? 'Processing…' : 'Start grace period'}</Button>
                <Button variant="secondary" size="medium" shape="rounded" onClick={() => setStep(STEPS.CHOOSE)} disabled={processing}>Back</Button>
              </div>
            </>
          )}

          {step === STEPS.CONFIRM_IMMEDIATE && (
            <>
              <p className={styles.body}>This immediately deletes your account data and signs you out. Make sure you have canceled any active subscription first, because this action cannot be undone.</p>
              <div className={styles.actionsRow}>
                <Button variant="primary" size="medium" shape="rounded" onClick={() => handleDelete('immediate')} disabled={processing}>{processing ? 'Deleting…' : 'Delete now'}</Button>
                <Button variant="secondary" size="medium" shape="rounded" onClick={() => setStep(STEPS.CHOOSE)} disabled={processing}>Back</Button>
              </div>
            </>
          )}

          {error ? <p className={styles.error}>{error}</p> : null}
        </div>
      </PublicSection>
    </div>
  );
}
