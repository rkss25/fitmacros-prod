import { useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import { createTextStyle } from '../../styles/typography';
import {
  getBlockedGoogleAuthBrowserGuidance,
  shouldBlockGoogleAuthInCurrentBrowser,
} from '../../lib/firebase/googleAuthFlow';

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
    <div style={pageStyle}>
      <style>{loginCSS}</style>

      <div style={cardStyle}>
        {/* Brand mark */}
        <div style={brandMarkStyle}>fitmacros</div>

        {/* Heading */}
        <div style={headingBlockStyle}>
          <h1 style={titleStyle}>Welcome back</h1>
          <p style={descStyle}>
            Sign in to continue your targets, history, templates, and insights.
          </p>
        </div>

        {/* Auth error / browser warning */}
        {visibleAuthMessage ? (
          <div
            style={{ ...noticeStyle, ...(blockedBrowserGuidance ? noticeWarnStyle : {}) }}
            role="status"
            aria-live="polite"
          >
            <AlertTriangle size={14} strokeWidth={2.2} style={noticeIconStyle} aria-hidden="true" />
            <span style={noticeTextStyle}>{visibleAuthMessage}</span>
          </div>
        ) : null}

        {/* Sign in button */}
        <button
          onClick={onLogin}
          disabled={loading || shouldBlockGoogleSignIn}
          style={{
            ...loginBtnStyle,
            ...(loading || shouldBlockGoogleSignIn ? loginBtnDisabledStyle : {}),
          }}
        >
          <GoogleIcon />
          <span>
            {shouldBlockGoogleSignIn
              ? 'Open in browser to continue'
              : loading
                ? 'Connecting…'
                : 'Continue with Google'}
          </span>
        </button>

        {/* Legal note */}
        <p style={legalStyle}>
          By signing in you accept the fitmacros{' '}
          <NavLink href="/terms" label="Terms of Service" onNavigate={onNavigate} />
          {' '}and{' '}
          <NavLink href="/privacy" label="Privacy Policy" onNavigate={onNavigate} />.
        </p>

        {/* Divider */}
        <div style={dividerStyle} />

        {/* Feature list */}
        <ul style={featureListStyle}>
          {[
            'Daily macro tracking — calories, protein, carbs, fat',
            'Saved meals and templates for faster repeat logging',
            'History, adherence trends, and weekly consistency',
            'Projection tools and smart insights with Premium',
          ].map((item) => (
            <li key={item} style={featureItemStyle}>
              <span style={featureCheckStyle}>✓</span>
              <span style={featureTextStyle}>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function NavLink({ href, label, onNavigate }) {
  function handleClick(e) {
    if (!onNavigate || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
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

// ── CSS ───────────────────────────────────────────────────────────────────────
const loginCSS = `
  @media (max-width: 480px) {
    .fm-login-card {
      padding: 32px 24px !important;
      border-radius: 0 !important;
      border-left: none !important;
      border-right: none !important;
      min-height: 100% !important;
    }
  }
`;

const pageStyle = {
  minHeight: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '32px 20px',
  boxSizing: 'border-box',
};

const cardStyle = {
  width: '100%',
  maxWidth: 420,
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 16,
  padding: '40px 36px',
  display: 'grid',
  gap: 20,
  boxSizing: 'border-box',
};

const brandMarkStyle = {
  fontSize: 15,
  fontWeight: 700,
  color: 'var(--text)',
  letterSpacing: '-0.01em',
};

const headingBlockStyle = { display: 'grid', gap: 6 };

const titleStyle = {
  margin: 0,
  fontSize: 'clamp(20px, 3vw, 24px)',
  fontWeight: 700,
  color: 'var(--type-color-page-title)',
  letterSpacing: '-0.02em',
  lineHeight: 1.2,
};

const descStyle = {
  margin: 0,
  fontSize: 14,
  color: 'var(--type-color-page-description)',
  lineHeight: 1.6,
};

const noticeStyle = {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: 10,
  alignItems: 'start',
  padding: '12px 14px',
  borderRadius: 10,
  border: '1px solid var(--border)',
  background: 'var(--surface-soft)',
};

const noticeWarnStyle = {
  borderColor: 'color-mix(in srgb, var(--warning, #f59e0b) 32%, var(--divider))',
  background: 'color-mix(in srgb, var(--warning, #f59e0b) 8%, var(--surface-soft))',
};

const noticeIconStyle = { color: 'var(--warning, #f59e0b)', marginTop: 1, display: 'block' };

const noticeTextStyle = createTextStyle('helperSoft', { margin: 0 });

const loginBtnStyle = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 10,
  padding: '12px 20px',
  borderRadius: 10,
  border: '1px solid var(--border-strong)',
  background: 'var(--surface-strong)',
  color: 'var(--text)',
  fontSize: 15,
  fontWeight: 600,
  fontFamily: 'inherit',
  cursor: 'pointer',
  transition: 'opacity 0.12s',
  boxSizing: 'border-box',
};

const loginBtnDisabledStyle = {
  opacity: 0.5,
  cursor: 'not-allowed',
};

const legalStyle = {
  margin: 0,
  fontSize: 12,
  color: 'var(--text-muted)',
  lineHeight: 1.6,
  opacity: 0.8,
};

const linkStyle = {
  color: 'var(--text-muted)',
  textDecoration: 'underline',
  textUnderlineOffset: 2,
};

const dividerStyle = {
  height: 1,
  background: 'var(--border)',
  margin: '0 -4px',
};

const featureListStyle = {
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'grid',
  gap: 10,
};

const featureItemStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
};

const featureCheckStyle = {
  fontSize: 13,
  color: 'var(--success)',
  flexShrink: 0,
  marginTop: 1,
  fontWeight: 700,
};

const featureTextStyle = {
  fontSize: 13,
  color: 'var(--type-color-card-body)',
  lineHeight: 1.5,
};
