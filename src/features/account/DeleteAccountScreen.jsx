import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useAuthUser } from '../../stores/authStore.selectors';
import PublicPageHeader from '../public/components/layout/PublicPageHeader';
import PublicSection from '../public/components/layout/PublicSection';
import PublicButton from '../public/components/layout/PublicButton';
import { reportError } from '../../lib/observability/errorReporter';

const STEPS = { INFO: 'info', CHOOSE: 'choose', CONFIRM_IMMEDIATE: 'confirm_immediate', CONFIRM_GRACE: 'confirm_grace', DONE: 'done' };

export default function DeleteAccountScreen() {
  const user = useAuthUser();
  const logout = useAuthStore((state) => state.logout);
  const [step, setStep] = useState(STEPS.INFO);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete(mode) {
    setProcessing(true);
    setError('');
    try {
      // TODO: Wire to Cloud Function / Firestore write
      // mode === 'immediate' → call deleteAccountImmediate()
      // mode === 'grace'     → call markAccountForDeletion()
      // For now, simulate the write and sign out
      await new Promise((resolve) => setTimeout(resolve, 800));
      setStep(STEPS.DONE);
      // Sign the user out after a brief pause so they can read the confirmation
      setTimeout(async () => {
        try { await logout(); } catch { /* best-effort */ }
      }, 3000);
    } catch (err) {
      reportError(err, { area: 'account', action: 'delete_account', mode });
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
          <div style={cardStyle}>
            <p style={bodyStyle}>Sign in first, then return to this page to manage your account deletion.</p>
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
          <div style={cardStyle}>
            <div style={iconCircle}>✓</div>
            <p style={bodyStyle}>Your request is confirmed. You will be signed out shortly.</p>
          </div>
        </PublicSection>
      </div>
    );
  }

  return (
    <div>
      <PublicPageHeader eyebrow="Account" title="Delete Account" description="Permanently remove your fitmacros account and personal data. This action affects all saved history, templates, targets, and preferences." />

      {/* Step: Info — what happens when you delete */}
      {step === STEPS.INFO ? (
        <PublicSection divider density="tight">
          <div style={{ display: 'grid', gap: 18 }}>
            {infoSections.map((section, index) => (
              <article key={section.title} style={numberedCardStyle}>
                <div style={numberStyle}>{String(index + 1).padStart(2, '0')}</div>
                <div style={{ display: 'grid', gap: 10 }}>
                  <h2 style={sectionTitleStyle}>{section.title}</h2>
                  <p style={bodyStyle}>{section.body}</p>
                  {section.bullets ? (
                    <ul style={listStyle}>
                      {section.bullets.map((b) => <li key={b} style={listItemStyle}>{b}</li>)}
                    </ul>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
          <div style={{ marginTop: 24 }}>
            <PublicButton onClick={() => setStep(STEPS.CHOOSE)}>I understand — continue</PublicButton>
          </div>
        </PublicSection>
      ) : null}

      {/* Step: Choose — immediate vs 7-day grace period */}
      {step === STEPS.CHOOSE ? (
        <PublicSection divider density="tight">
          <div style={{ display: 'grid', gap: 18 }}>
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}>How would you like to proceed?</h2>
              <p style={bodyStyle}>You are signed in as <strong>{user.email}</strong>. Choose one of the two options below.</p>
            </div>

            <button type="button" style={optionCardStyle} onClick={() => setStep(STEPS.CONFIRM_GRACE)}>
              <div style={{ display: 'grid', gap: 8 }}>
                <h3 style={optionTitleStyle}>7-day grace period</h3>
                <p style={optionBodyStyle}>Your account will be marked for deletion. If you sign back in within 7 days, you can restore your account and keep all your data. After 7 days, your data will be permanently removed.</p>
              </div>
              <span style={optionTagStyle}>Recommended</span>
            </button>

            <button type="button" style={optionCardStyle} onClick={() => setStep(STEPS.CONFIRM_IMMEDIATE)}>
              <div style={{ display: 'grid', gap: 8 }}>
                <h3 style={{ ...optionTitleStyle, color: 'var(--danger)' }}>Delete immediately</h3>
                <p style={optionBodyStyle}>Your account and all associated data will be permanently deleted right now. This cannot be undone. If you sign in again, you will start as a completely new user.</p>
              </div>
            </button>

            <div>
              <PublicButton variant="secondary" onClick={() => setStep(STEPS.INFO)}>← Go back</PublicButton>
            </div>
          </div>
        </PublicSection>
      ) : null}

      {/* Step: Confirm immediate deletion */}
      {step === STEPS.CONFIRM_IMMEDIATE ? (
        <PublicSection divider density="tight">
          <div style={cardStyle}>
            <div style={{ ...iconCircle, borderColor: 'var(--danger)', color: 'var(--danger)' }}>!</div>
            <h2 style={{ ...sectionTitleStyle, color: 'var(--danger)' }}>Confirm immediate deletion</h2>
            <p style={bodyStyle}>This will permanently delete your fitmacros account (<strong>{user.email}</strong>) and all associated data including meal history, templates, targets, insights, and preferences. This action cannot be reversed.</p>
            {error ? <p style={errorStyle}>{error}</p> : null}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
              <PublicButton onClick={() => handleDelete('immediate')} style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }}>
                {processing ? 'Deleting…' : 'Delete my account now'}
              </PublicButton>
              <PublicButton variant="secondary" onClick={() => setStep(STEPS.CHOOSE)}>Cancel</PublicButton>
            </div>
          </div>
        </PublicSection>
      ) : null}

      {/* Step: Confirm 7-day grace period */}
      {step === STEPS.CONFIRM_GRACE ? (
        <PublicSection divider density="tight">
          <div style={cardStyle}>
            <div style={iconCircle}>⏱</div>
            <h2 style={sectionTitleStyle}>Confirm 7-day grace period</h2>
            <p style={bodyStyle}>Your account (<strong>{user.email}</strong>) will be marked for deletion. You have 7 days to change your mind by signing back in. After the grace period, your data will be permanently removed in the background.</p>
            <div style={graceInfoStyle}>
              <div style={graceRowStyle}><span style={graceLabelStyle}>If you sign in within 7 days:</span><span style={bodyStyle}>You will be prompted to restore your account or delete immediately.</span></div>
              <div style={graceRowStyle}><span style={graceLabelStyle}>If you do not sign in:</span><span style={bodyStyle}>Your data will be removed automatically after the grace period expires.</span></div>
            </div>
            {error ? <p style={errorStyle}>{error}</p> : null}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
              <PublicButton onClick={() => handleDelete('grace')}>
                {processing ? 'Processing…' : 'Mark for deletion'}
              </PublicButton>
              <PublicButton variant="secondary" onClick={() => setStep(STEPS.CHOOSE)}>Cancel</PublicButton>
            </div>
          </div>
        </PublicSection>
      ) : null}

      {/* Subscription warning — always visible */}
      <PublicSection density="tight">
        <div style={{ ...cardStyle, borderColor: 'color-mix(in srgb, var(--warning) 40%, var(--border))' }}>
          <h3 style={{ ...sectionTitleStyle, fontSize: 16 }}>Active subscription?</h3>
          <p style={bodyStyle}>If you have an active premium subscription managed through Stripe or web billing, fitmacros will attempt to cancel it as part of the deletion process. If your subscription is managed through the Apple App Store or Google Play Store (future), you will need to cancel it separately through your store account settings to avoid continued charges.</p>
        </div>
      </PublicSection>
    </div>
  );
}

const infoSections = [
  {
    title: 'What gets deleted',
    body: 'Account deletion removes all data stored under your fitmacros account. This is permanent and cannot be selectively reversed.',
    bullets: [
      'Daily meal logs, food entries, and nutrition history',
      'Saved meal templates, custom foods, and reusable entries',
      'Calorie and macro targets, onboarding preferences, and profile settings',
      'Insights data, adherence history, and projection records',
      'Support submissions, feedback history, and consent preferences',
    ],
  },
  {
    title: 'What to review before proceeding',
    body: 'Before requesting deletion, make sure you have resolved any open billing or support matters. If you have an active premium subscription, review whether it needs to be cancelled separately through your payment provider.',
  },
  {
    title: 'Two deletion options',
    body: 'fitmacros offers two paths for account deletion to give you flexibility and protect against accidental data loss.',
    bullets: [
      '7-day grace period — your account is marked for deletion, and you can restore it by signing back in within 7 days',
      'Immediate deletion — your data is removed right away with no recovery option',
    ],
  },
  {
    title: 'What happens if you sign in again',
    body: 'If your account was deleted (either immediately or after the grace period), signing in with the same Google account will create a brand new fitmacros account. Your previous data will not be recoverable. During the 7-day grace period, signing in will give you the option to restore your existing account.',
  },
];

const cardStyle = { display: 'grid', gap: 14, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const numberedCardStyle = { display: 'grid', gridTemplateColumns: '48px minmax(0,1fr)', gap: 16, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const numberStyle = { width: 36, height: 36, borderRadius: 999, border: '1px solid var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' };
const sectionTitleStyle = { margin: 0, fontSize: 20, lineHeight: 1.3, color: 'var(--type-color-card-title)', fontWeight: 700, letterSpacing: '-0.02em' };
const bodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--type-color-card-body)' };
const listStyle = { margin: 0, paddingLeft: 18, display: 'grid', gap: 6 };
const listItemStyle = { fontSize: 15, lineHeight: 1.7, color: 'var(--type-color-card-body)' };
const optionCardStyle = { display: 'grid', gap: 12, padding: '22px 24px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', width: '100%' };
const optionTitleStyle = { margin: 0, fontSize: 18, fontWeight: 700, lineHeight: 1.3, color: 'var(--type-color-card-title)' };
const optionBodyStyle = { margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--type-color-card-body)' };
const optionTagStyle = { width: 'fit-content', padding: '4px 10px', borderRadius: 999, border: '1px solid var(--border)', fontSize: 12, fontWeight: 600, color: 'var(--success)' };
const iconCircle = { width: 44, height: 44, borderRadius: 999, border: '2px solid var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: 'var(--text-muted)' };
const errorStyle = { margin: 0, fontSize: 14, color: 'var(--danger)', lineHeight: 1.5 };
const graceInfoStyle = { display: 'grid', gap: 12, padding: '16px 20px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)' };
const graceRowStyle = { display: 'grid', gap: 4 };
const graceLabelStyle = { fontSize: 14, fontWeight: 600, color: 'var(--text)' };
