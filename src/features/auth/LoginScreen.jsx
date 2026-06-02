import { useMemo } from 'react';
import { appIcons } from '../../components/ui/appIcons';
import {
  getBlockedGoogleAuthBrowserGuidance,
  shouldBlockGoogleAuthInCurrentBrowser,
} from '../../lib/firebase/googleAuthFlow';
import FitmacrosBrand from '../../components/brand/FitmacrosBrand';
import PublicAuthShell from '../../components/layout/public/PublicAuthShell';
import PublicButton from '../../components/layout/public/PublicButton';

import styles from './LoginScreen.module.css';

export default function LoginScreen({ loading, onLogin, onNavigate, authError = '' }) {
  const blockedBrowserGuidance = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return getBlockedGoogleAuthBrowserGuidance(window);
  }, []);

  const shouldBlockGoogleSignIn = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return shouldBlockGoogleAuthInCurrentBrowser(window);
  }, []);

  const visibleAuthMessage = blockedBrowserGuidance || authError;

  return (
    <PublicAuthShell>
      <FitmacrosBrand className={styles.brand} size="lg" />
      <div className={styles.headingStack}>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.description}>Sign in to continue your targets, history, templates, and insights.</p>
      </div>

      {visibleAuthMessage ? (
        <div className={`${styles.notice}${blockedBrowserGuidance ? ` ${styles.noticeWarn}` : ''}`} role="status" aria-live="polite">
          <appIcons.auth.warning size={14} strokeWidth={2.2} className={styles.noticeIcon} aria-hidden="true" />
          <span className={styles.noticeText}>{visibleAuthMessage}</span>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onLogin}
        disabled={loading || shouldBlockGoogleSignIn}
        className={`${styles.loginButton}${loading || shouldBlockGoogleSignIn ? ` ${styles.loginButtonBlocked}` : ''}`}
      >
        <GoogleIcon />
        <span>{shouldBlockGoogleSignIn ? 'Open in browser to continue' : loading ? 'Connecting…' : 'Continue with Google'}</span>
      </button>

      <p className={styles.legal}>
        By signing in you accept the fitmacros <NavLink href="/terms" label="Terms of Service" onNavigate={onNavigate} /> and <NavLink href="/privacy" label="Privacy Policy" onNavigate={onNavigate} />.
      </p>

      <div className={styles.divider} />

      <ul className={styles.featureList}>
        {[
          'Daily macro tracking with calories, protein, carbs, and fat visible',
          'Saved meals and templates for faster repeat logging',
          'History, adherence trends, and weekly consistency review',
          'Projection tools and smarter insights with Premium',
        ].map((item) => (
          <li key={item} className={styles.featureItem}><span className={styles.featureCheck}>✓</span><span>{item}</span></li>
        ))}
      </ul>

      <div className={styles.actionsRow}>
        <PublicButton variant="secondary" size="sm" onClick={() => onNavigate?.('/about')}>Why fitmacros</PublicButton>
        <PublicButton variant="secondary" size="sm" onClick={() => onNavigate?.('/pricing')}>See pricing</PublicButton>
      </div>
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
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" className={styles.googleIcon}>
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.215 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 16.108 18.961 13 24 13c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4c-7.682 0-14.347 4.337-17.694 10.691z"/>
      <path fill="#4CAF50" d="M24 44c5.19 0 9.877-1.977 13.409-5.192l-6.19-5.238C29.148 35.091 26.685 36 24 36c-5.194 0-9.617-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.793 2.25-2.238 4.166-4.084 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
    </svg>
  );
}
