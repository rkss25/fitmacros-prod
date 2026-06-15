import { useEffect, useMemo, useState } from 'react';
import { appIcons } from '../../components/ui/appIcons';
import {
  getBlockedGoogleAuthBrowserGuidance,
  shouldBlockGoogleAuthInCurrentBrowser,
} from '../../lib/firebase/googleAuthFlow';
import {
  getPendingEmailSignInAddress,
  isEmailSignInLinkInCurrentUrl,
} from '../../lib/firebase/auth';
import FitmacrosBrand from '../../components/brand/FitmacrosBrand';
import PublicAuthShell from '../../components/layout/public/PublicAuthShell';
import Button from '../../components/ui/Button';

import styles from './LoginScreen.module.css';

export default function LoginScreen({
  loading,
  loadingProvider = '',
  onGoogleLogin,
  onFacebookLogin,
  onSendEmailLoginLink,
  onCompleteEmailLoginLink,
  onNavigate,
  authError = '',
}) {
  const [emailMode, setEmailMode] = useState('idle');
  const [email, setEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState('');

  const blockedBrowserGuidance = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return getBlockedGoogleAuthBrowserGuidance(window);
  }, []);

  const shouldBlockGoogleSignIn = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return shouldBlockGoogleAuthInCurrentBrowser(window);
  }, []);

  const visibleAuthMessage = emailStatus || blockedBrowserGuidance || authError;
  const isGoogleLoading = loading && loadingProvider === 'google';
  const isFacebookLoading = loading && loadingProvider === 'facebook';
  const isEmailLoading = loading && loadingProvider === 'email';
  const disableProviderButtons = Boolean(loading);
  const googleButtonLabel = shouldBlockGoogleSignIn
    ? 'Open in browser to continue'
    : isGoogleLoading
      ? 'Connecting…'
      : 'Continue with Google';
  const facebookButtonLabel = isFacebookLoading
    ? 'Connecting…'
    : 'Continue with Facebook';
  const emailButtonLabel = isEmailLoading
    ? 'Sending…'
    : emailMode === 'confirm'
      ? 'Finish email sign-in'
      : 'Send sign-in link';

  useEffect(() => {
    if (typeof window === 'undefined' || !isEmailSignInLinkInCurrentUrl(window)) {
      return;
    }

    const pendingEmail = getPendingEmailSignInAddress(window);

    if (!pendingEmail) {
      setEmailMode('confirm');
      setEmailStatus('Enter the same email address you used to request this sign-in link.');
      return;
    }

    setEmail(pendingEmail);
    setEmailMode('confirm');

    let disposed = false;

    onCompleteEmailLoginLink?.(pendingEmail)
      .then((result) => {
        if (disposed) return;
        if (result?.requiresEmail) {
          setEmailMode('confirm');
          setEmailStatus('Enter the same email address you used to request this sign-in link.');
          return;
        }
        window.history?.replaceState?.({}, '', '/login');
      })
      .catch(() => {
        if (disposed) return;
        setEmailMode('confirm');
      });

    return () => {
      disposed = true;
    };
  }, [onCompleteEmailLoginLink]);

  async function handleEmailSubmit(event) {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setEmailStatus('Enter your email address to continue.');
      return;
    }

    setEmailStatus('');

    try {
      if (emailMode === 'confirm') {
        const result = await onCompleteEmailLoginLink?.(trimmedEmail);

        if (result?.requiresEmail) {
          setEmailStatus('Enter the same email address you used to request this sign-in link.');
          return;
        }

        if (typeof window !== 'undefined') {
          window.history?.replaceState?.({}, '', '/login');
        }
        return;
      }

      const result = await onSendEmailLoginLink?.(trimmedEmail);
      setEmail(result?.email || trimmedEmail);
      setEmailMode('sent');
      setEmailStatus(`Check ${result?.email || trimmedEmail} for your secure sign-in link.`);
    } catch {
      // The shared auth error surface is populated by the auth store.
    }
  }

  return (
    <PublicAuthShell>
      <div className={styles.header}>
        <FitmacrosBrand className={styles.brand} size="lg" />
      </div>

      <div className={styles.copy}>
        <h1 className={styles.title}>Welcome back.</h1>
        <p className={styles.description}>Sign in to continue tracking with fitmacros.</p>
      </div>

      {visibleAuthMessage ? (
        <div className={`${styles.notice}${blockedBrowserGuidance ? ` ${styles.noticeWarn}` : ''}`} role="status" aria-live="polite">
          <appIcons.auth.warning size={14} strokeWidth={2.2} className={styles.noticeIcon} aria-hidden="true" />
          <span className={styles.noticeText}>{visibleAuthMessage}</span>
        </div>
      ) : null}

      <div className={styles.actions}>
        <Button
          variant="publicPrimary"
          size="large"
          fullWidth
          onClick={onGoogleLogin}
          disabled={disableProviderButtons || shouldBlockGoogleSignIn}
          className={styles.providerButton}
        >
          <GoogleIcon />
          <span>{googleButtonLabel}</span>
        </Button>

        <Button
          variant="publicSecondary"
          size="large"
          fullWidth
          onClick={onFacebookLogin}
          disabled={disableProviderButtons}
          className={styles.providerButton}
        >
          <FacebookIcon />
          <span>{facebookButtonLabel}</span>
        </Button>

        {emailMode === 'idle' ? (
          <Button
            variant="publicSecondary"
            size="large"
            fullWidth
            onClick={() => setEmailMode('form')}
            disabled={disableProviderButtons}
            className={styles.providerButton}
          >
            <EmailIcon />
            <span>Continue with email</span>
          </Button>
        ) : (
          <form className={styles.emailForm} onSubmit={handleEmailSubmit} noValidate>
            <label className={styles.emailLabel} htmlFor="fitmacros-email-login">
              {emailMode === 'confirm' ? 'Confirm your email' : 'Email address'}
            </label>
            <input
              id="fitmacros-email-login"
              className={styles.emailInput}
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isEmailLoading}
            />
            <Button
              type="submit"
              variant="publicPrimary"
              size="large"
              fullWidth
              disabled={isEmailLoading}
              className={styles.providerButton}
            >
              <EmailIcon />
              <span>{emailButtonLabel}</span>
            </Button>
            {emailMode !== 'confirm' ? (
              <button
                type="button"
                className={styles.textButton}
                onClick={() => {
                  setEmailMode('idle');
                  setEmailStatus('');
                }}
                disabled={isEmailLoading}
              >
                Use another sign-in option
              </button>
            ) : null}
          </form>
        )}
      </div>

      <p className={styles.legal}>
        By continuing, you accept the fitmacros <NavLink href="/terms" label="Terms" onNavigate={onNavigate} /> and <NavLink href="/privacy" label="Privacy Policy" onNavigate={onNavigate} />.
      </p>
    </PublicAuthShell>
  );
}

function NavLink({ href, label, onNavigate }) {
  function handleClick(event) {
    if (!onNavigate || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(href);
  }
  return <a href={href} className={styles.link} onClick={handleClick}>{label}</a>;
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" className={styles.providerIcon}>
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.215 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 16.108 18.961 13 24 13c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4c-7.682 0-14.347 4.337-17.694 10.691z" />
      <path fill="#4CAF50" d="M24 44c5.19 0 9.877-1.977 13.409-5.192l-6.19-5.238C29.148 35.091 26.685 36 24 36c-5.194 0-9.617-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.793 2.25-2.238 4.166-4.084 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className={styles.providerIcon}>
      <path fill="currentColor" d="M22 12.06C22 6.48 17.52 2 11.94 2S2 6.48 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.5-3.91 3.79-3.91 1.1 0 2.25.2 2.25.2v2.47h-1.27c-1.25 0-1.64.78-1.64 1.58v1.88h2.79l-.45 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className={styles.providerIcon}>
      <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16v12H4z" />
      <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m4 7 8 6 8-6" />
    </svg>
  );
}
