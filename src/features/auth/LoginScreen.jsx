import { useEffect, useMemo, useState } from 'react';
import { appIcons } from '../../components/ui/appIcons';
import {
  getBlockedGoogleAuthBrowserGuidance,
  shouldBlockGoogleAuthInCurrentBrowser,
} from '../../lib/firebase/googleAuthFlow';
import PublicAuthShell from '../../components/layout/public/PublicAuthShell';
import Button from '../../components/ui/Button';
import PublicConnectSection from '../public/components/PublicConnectSection';
import PublicFormField from '../public/components/PublicFormField';
import { getIsCapacitorNativeContext } from '../../lib/pwa/isPwaContext';

import styles from './LoginScreen.module.css';

const EMAIL_LINK_RESEND_COOLDOWN_SECONDS = 120;

export default function LoginScreen({
  loading,
  facebookLoading = false,
  emailLinkStatus = 'idle',
  emailLinkEmail = '',
  emailLinkRetryAfterSeconds = 0,
  onLogin,
  onNavigate,
  onFacebookLogin = null,
  onEmailLogin = null,
  authError = '',
}) {
  const [email, setEmail] = useState('');
  const [emailLinkCooldownSeconds, setEmailLinkCooldownSeconds] = useState(0);
  const [emailLinkBackendRetrySeconds, setEmailLinkBackendRetrySeconds] = useState(0);
  const blockedBrowserGuidance = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return getBlockedGoogleAuthBrowserGuidance(window);
  }, []);

  const shouldBlockGoogleSignIn = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return shouldBlockGoogleAuthInCurrentBrowser(window);
  }, []);

  const isNativeApp = useMemo(() => getIsCapacitorNativeContext(), []);
  const emailRetrySecondsFromBackend = Math.max(0, Number(emailLinkRetryAfterSeconds || 0));
  const emailLinkBusy = emailLinkStatus === 'sending' || emailLinkStatus === 'completing';
  const authBusy = Boolean(loading || facebookLoading || emailLinkBusy);
  const facebookUnavailable = isNativeApp || typeof onFacebookLogin !== 'function';
  const emailLinkUnavailable = isNativeApp;
  const googleButtonLabel = shouldBlockGoogleSignIn
    ? 'Open in browser to continue'
    : loading
      ? 'Connecting…'
      : 'Continue with Google';
  const facebookButtonLabel = facebookUnavailable
    ? isNativeApp
      ? 'Facebook coming soon on app'
      : 'Facebook sign-in unavailable'
    : facebookLoading
      ? 'Connecting…'
      : 'Continue with Facebook';
  const trimmedEmail = email.trim();
  const emailChangedAfterSend = Boolean(
    emailLinkStatus === 'sent' &&
      emailLinkEmail &&
      trimmedEmail &&
      trimmedEmail !== emailLinkEmail
  );
  const emailChangedAfterRetryLimit = Boolean(
    emailLinkStatus === 'failed' &&
      emailRetrySecondsFromBackend > 0 &&
      emailLinkEmail &&
      trimmedEmail &&
      trimmedEmail !== emailLinkEmail
  );
  const effectiveEmailLinkStatus = emailChangedAfterSend || emailChangedAfterRetryLimit
    ? 'idle'
    : emailLinkStatus;
  const emailCooldownActive = effectiveEmailLinkStatus === 'sent' && emailLinkCooldownSeconds > 0;
  const emailBackendRetryActive = effectiveEmailLinkStatus === 'failed' && emailLinkBackendRetrySeconds > 0;
  const visibleAuthMessage = blockedBrowserGuidance || (emailBackendRetryActive || emailRetrySecondsFromBackend <= 0 ? authError : '');
  const emailButtonLabel = emailLinkUnavailable
    ? 'Email coming soon on app'
    : getEmailButtonLabel(
      effectiveEmailLinkStatus,
      emailLinkCooldownSeconds,
      emailLinkBackendRetrySeconds
    );
  const emailStatusMessage = emailLinkUnavailable
    ? 'Email magic links are not ready in the mobile app yet. Continue with Google for native access.'
    : getEmailStatusMessage(
      effectiveEmailLinkStatus,
      emailLinkEmail,
      emailLinkCooldownSeconds,
      emailLinkBackendRetrySeconds
    );
  useEffect(() => {
    if (emailLinkStatus !== 'sent') {
      setEmailLinkCooldownSeconds(0);
      return;
    }

    setEmailLinkCooldownSeconds(EMAIL_LINK_RESEND_COOLDOWN_SECONDS);
  }, [emailLinkEmail, emailLinkStatus]);

  useEffect(() => {
    if (emailLinkStatus !== 'failed' || emailRetrySecondsFromBackend <= 0) {
      setEmailLinkBackendRetrySeconds(0);
      return;
    }

    setEmailLinkBackendRetrySeconds(emailRetrySecondsFromBackend);
  }, [emailLinkEmail, emailLinkStatus, emailRetrySecondsFromBackend]);

  useEffect(() => {
    if (!emailCooldownActive) {
      return undefined;
    }

    const intervalId = globalThis.setInterval(() => {
      setEmailLinkCooldownSeconds((currentSeconds) => Math.max(0, currentSeconds - 1));
    }, 1000);

    return () => {
      globalThis.clearInterval(intervalId);
    };
  }, [emailCooldownActive]);

  useEffect(() => {
    if (!emailBackendRetryActive) {
      return undefined;
    }

    const intervalId = globalThis.setInterval(() => {
      setEmailLinkBackendRetrySeconds((currentSeconds) => Math.max(0, currentSeconds - 1));
    }, 1000);

    return () => {
      globalThis.clearInterval(intervalId);
    };
  }, [emailBackendRetryActive]);

  function handleEmailChange(event) {
    setEmail(event.target.value);

    if (emailLinkStatus === 'sent') {
      setEmailLinkCooldownSeconds(0);
    }
  }

  const handlePendingProvider = () => {};
  const handleEmailSubmit = (event) => {
    event.preventDefault();
    if (authBusy || emailLinkUnavailable || emailCooldownActive || emailBackendRetryActive) return;
    if (onEmailLogin) onEmailLogin(trimmedEmail);
  };

  return (
    <PublicAuthShell labelledBy="signin-title">
      <div className={styles.copy}>
        <h1 id="signin-title" className={styles.title}>Sign in to continue</h1>
        <p className={styles.description}>Access your account and keep tracking with fitmacros.</p>
      </div>

      {visibleAuthMessage ? (
        <div className={`${styles.notice}${blockedBrowserGuidance ? ` ${styles.noticeWarn}` : ''}`} role="status" aria-live="polite">
          <appIcons.auth.warning size={14} strokeWidth={2.2} className={styles.noticeIcon} aria-hidden="true" />
          <span className={styles.noticeText}>{visibleAuthMessage}</span>
        </div>
      ) : null}

      <div className={styles.actions} aria-label="Sign in options">
        <Button
          variant="publicPrimary"
          size="large"
          fullWidth
          onClick={onLogin}
          disabled={authBusy || shouldBlockGoogleSignIn}
          className={styles.providerButton}
        >
          <GoogleIcon />
          <span>{googleButtonLabel}</span>
        </Button>

        <Button
          variant="publicSecondary"
          size="large"
          fullWidth
          onClick={onFacebookLogin || handlePendingProvider}
          disabled={authBusy || facebookUnavailable}
          className={styles.providerButton}
        >
          <FacebookIcon />
          <span>{facebookButtonLabel}</span>
        </Button>

        <div className={styles.orDivider} aria-hidden="true">or</div>

        <form className={styles.emailGroup} onSubmit={handleEmailSubmit}>
          <PublicFormField
            label="Email"
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            hideLabel
            required
            disabled={authBusy || emailLinkUnavailable}
          />
          <Button
            variant="publicSecondary"
            size="large"
            fullWidth
            type="submit"
            disabled={authBusy || emailLinkUnavailable || emailCooldownActive || emailBackendRetryActive}
            className={styles.providerButton}
          >
            <EmailIcon />
            <span>{emailButtonLabel}</span>
          </Button>
          {emailStatusMessage ? (
            <p className={styles.emailStatus} role="status" aria-live="polite">
              {emailStatusMessage}
            </p>
          ) : null}
        </form>
      </div>

      <p className={styles.legal}>
        By continuing, you accept the fitmacros <NavLink href="/terms" label="Terms" onNavigate={onNavigate} /> and <NavLink href="/privacy" label="Privacy Policy" onNavigate={onNavigate} />.
      </p>

      <div className={styles.connectWrap}>
        <PublicConnectSection />
      </div>
    </PublicAuthShell>
  );
}

function getEmailButtonLabel(status, cooldownSeconds = 0, retryAfterSeconds = 0) {
  if (status === 'sending') return 'Sending…';
  if (status === 'completing') return 'Signing in…';
  if (status === 'failed' && retryAfterSeconds > 0) {
    return `Try again in ${formatCooldownSeconds(retryAfterSeconds)}`;
  }
  if (status === 'sent' && cooldownSeconds > 0) {
    return `Resend email in ${formatCooldownSeconds(cooldownSeconds)}`;
  }
  if (status === 'sent') return 'Resend email';
  if (status === 'needs_email') return 'Finish sign-in';
  return 'Continue with email';
}

function getEmailStatusMessage(status, email, cooldownSeconds = 0, retryAfterSeconds = 0) {
  if (status === 'sent') {
    const baseMessage = email
      ? `Check ${email} for the sign-in link.`
      : 'Check your email for the sign-in link.';

    if (cooldownSeconds > 0) {
      return `${baseMessage} It may take up to 2 minutes to arrive.`;
    }

    return baseMessage;
  }

  if (status === 'failed' && retryAfterSeconds > 0) {
    const targetCopy = email ? ` for ${email}` : '';
    return `Please wait ${formatCooldownSeconds(retryAfterSeconds)} before requesting another sign-in link${targetCopy}.`;
  }

  if (status === 'needs_email') {
    return 'Enter the same email address to finish sign-in.';
  }

  return '';
}

function formatCooldownSeconds(totalSeconds) {
  const seconds = Math.max(0, Number(totalSeconds) || 0);
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = String(seconds % 60).padStart(2, '0');

  return `${minutesPart}:${secondsPart}`;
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
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.215 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 16.108 18.961 13 24 13c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4c-7.682 0-14.347 4.337-17.694 10.691z"/>
      <path fill="#4CAF50" d="M24 44c5.19 0 9.877-1.977 13.409-5.192l-6.19-5.238C29.148 35.091 26.685 36 24 36c-5.194 0-9.617-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.793 2.25-2.238 4.166-4.084 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={styles.providerIcon}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={styles.providerIcon}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}
