import { useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  getBlockedGoogleAuthBrowserGuidance,
  shouldBlockGoogleAuthInCurrentBrowser,
} from '../../lib/firebase/googleAuthFlow';
import PublicAuthShell from '../public/components/layout/PublicAuthShell';
import PublicButton from '../public/components/layout/PublicButton';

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
      <div style={brandStyle}>fitmacros</div>
      <div style={{ display: 'grid', gap: 8 }}>
        <h1 style={titleStyle}>Welcome back</h1>
        <p style={descStyle}>Sign in to continue your targets, history, templates, and insights.</p>
      </div>

      {visibleAuthMessage ? (
        <div style={{ ...noticeStyle, ...(blockedBrowserGuidance ? noticeWarnStyle : {}) }} role="status" aria-live="polite">
          <AlertTriangle size={14} strokeWidth={2.2} style={noticeIcon} aria-hidden="true" />
          <span style={noticeText}>{visibleAuthMessage}</span>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onLogin}
        disabled={loading || shouldBlockGoogleSignIn}
        style={{ ...loginBtnStyle, opacity: loading || shouldBlockGoogleSignIn ? 0.6 : 1, cursor: loading || shouldBlockGoogleSignIn ? 'not-allowed' : 'pointer' }}
      >
        <GoogleIcon />
        <span>{shouldBlockGoogleSignIn ? 'Open in browser to continue' : loading ? 'Connecting…' : 'Continue with Google'}</span>
      </button>

      <p style={legalStyle}>
        By signing in you accept the fitmacros <NavLink href="/terms" label="Terms of Service" onNavigate={onNavigate} /> and <NavLink href="/privacy" label="Privacy Policy" onNavigate={onNavigate} />.
      </p>

      <div style={dividerStyle} />

      <ul style={featureListStyle}>
        {[
          'Daily macro tracking with calories, protein, carbs, and fat visible',
          'Saved meals and templates for faster repeat logging',
          'History, adherence trends, and weekly consistency review',
          'Projection tools and smarter insights with Premium',
        ].map((item) => (
          <li key={item} style={featureItemStyle}><span style={featureCheckStyle}>✓</span><span>{item}</span></li>
        ))}
      </ul>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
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
  return <a href={href} style={linkStyle} onClick={handleClick}>{label}</a>;
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.215 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 16.108 18.961 13 24 13c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4c-7.682 0-14.347 4.337-17.694 10.691z"/>
      <path fill="#4CAF50" d="M24 44c5.19 0 9.877-1.977 13.409-5.192l-6.19-5.238C29.148 35.091 26.685 36 24 36c-5.194 0-9.617-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.793 2.25-2.238 4.166-4.084 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
    </svg>
  );
}

const brandStyle = { fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--text)' };
const titleStyle = { margin: 0, fontSize: 'clamp(28px, 3vw, 40px)', lineHeight: 1.05, letterSpacing: '-0.04em', color: 'var(--type-color-page-title)', fontWeight: 700 };
const descStyle = { margin: 0, fontSize: 16, lineHeight: 1.75, color: 'var(--type-color-page-description)' };
const noticeStyle = { display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', gap: 10, alignItems: 'start', padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface-soft)' };
const noticeWarnStyle = { borderColor: 'color-mix(in srgb, var(--warning, #f59e0b) 32%, var(--divider))', background: 'color-mix(in srgb, var(--warning, #f59e0b) 8%, var(--surface-soft))' };
const noticeIcon = { color: 'var(--warning, #f59e0b)', marginTop: 1, display: 'block' };
const noticeText = { fontSize: 13, lineHeight: 1.6, color: 'var(--text)' };
const loginBtnStyle = { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '13px 20px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--surface-strong)', color: 'var(--text)', fontSize: 15, fontWeight: 600, fontFamily: 'inherit', boxSizing: 'border-box' };
const legalStyle = { margin: 0, fontSize: 12, lineHeight: 1.6, color: 'var(--text-muted)' };
const linkStyle = { color: 'var(--text-muted)', textDecoration: 'underline', textUnderlineOffset: 2 };
const dividerStyle = { height: 1, background: 'var(--border)' };
const featureListStyle = { margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 };
const featureItemStyle = { display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, lineHeight: 1.6, color: 'var(--type-color-card-body)' };
const featureCheckStyle = { color: 'var(--success)', fontWeight: 700, marginTop: 1 };
