import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Shield, Sparkles } from 'lucide-react';

import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { typography } from '../../styles/typography';
import {
  getBlockedGoogleAuthBrowserGuidance,
  shouldBlockGoogleAuthInCurrentBrowser,
} from '../../lib/firebase/googleAuthFlow';

const valuePoints = [
  {
    title: 'Cleaner daily tracking',
    description:
      'Log calories and macros without the friction and visual clutter of heavier trackers.',
  },
  {
    title: 'Targets that stay connected',
    description:
      'Keep your profile, daily targets, saved meals, and history aligned in one account.',
  },
  {
    title: 'Built to grow with you',
    description:
      'Start with a polished free experience and unlock richer premium workflows over time.',
  },
];

export default function LoginScreen({
  loading,
  onLogin,
  onNavigate,
  embedded = false,
  authError = '',
}) {
  const compact = useCompactLayout();
  const blockedBrowserGuidance = useMemo(() => {
    if (typeof window === 'undefined') {
      return '';
    }

    return getBlockedGoogleAuthBrowserGuidance(window);
  }, []);
  const shouldBlockGoogleSignIn = useMemo(() => {
    if (typeof window === 'undefined') {
      return false;
    }

    return shouldBlockGoogleAuthInCurrentBrowser(window);
  }, []);
  const visibleAuthMessage = blockedBrowserGuidance || authError;
  const showEmbeddedCompactLayout = embedded && compact;
  const visibleValuePoints = valuePoints;

  const heroContent = (
    <div
      style={{
        ...heroWrapStyle,
        ...(showEmbeddedCompactLayout ? heroWrapCompactEmbeddedStyle : null),
      }}
    >
      {embedded ? null : <div style={brandPillStyle}>fitmacros</div>}

      <h1
        style={{
          ...headlineStyle,
          ...(compact ? headlineCompactStyle : null),
          ...(showEmbeddedCompactLayout ? headlineEmbeddedCompactStyle : null),
        }}
      >
        Macro tracking with a cleaner feel and a more premium daily rhythm.
      </h1>

      <p
        style={{
          ...taglineStyle,
          ...(showEmbeddedCompactLayout ? taglineEmbeddedCompactStyle : null),
        }}
      >
        Designed for people who want nutrition tracking to feel lighter,
        clearer, and easier to stay consistent with every day.
      </p>

      <div
        style={{
          ...valueGridStyle,
          ...(showEmbeddedCompactLayout ? valueGridCompactEmbeddedStyle : null),
        }}
      >
        {visibleValuePoints.map((point) => (
          <div
            key={point.title}
            style={{
              ...valueCardStyle,
              ...(showEmbeddedCompactLayout ? valueCardCompactEmbeddedStyle : null),
            }}
          >
            <div style={valueIconStyle}>
              <CheckCircle2 size={16} strokeWidth={2.3} />
            </div>
            <div style={valueCopyStyle}>
              <div style={valueTitleStyle}>{point.title}</div>
              <div style={valueDescriptionStyle}>{point.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const authCard = (
    <Card variant="hero" style={authCardStyle}>
      <div style={authCardTopStyle}>
        <div style={launchPillStyle}>
          <Sparkles size={14} strokeWidth={2.2} />
          <span>Get started</span>
        </div>

        <div style={authTitleStyle}>Continue with Google</div>
        <p style={authDescriptionStyle}>
          Sign in to save your profile, meal library, daily targets, and
          nutrition history under one secure account.
        </p>
      </div>

      <div style={authMetaRowStyle}>
        <div style={authMetaPillStyle}>
          <Shield size={14} strokeWidth={2.2} />
          <span>Google sign-in</span>
        </div>
        <div style={authMetaPillStyle}>
          <ArrowRight size={14} strokeWidth={2.2} />
          <span>One-tap access</span>
        </div>
      </div>

      {visibleAuthMessage ? (
        <div
          style={{
            ...authNoticeStyle,
            ...(blockedBrowserGuidance ? authNoticeWarningStyle : null),
          }}
          role="status"
          aria-live="polite"
        >
          <span style={authNoticeIconStyle}>
            <AlertTriangle size={14} strokeWidth={2.2} />
          </span>
          <span style={authNoticeTextStyle}>{visibleAuthMessage}</span>
        </div>
      ) : null}

      <Button onClick={onLogin} disabled={loading || shouldBlockGoogleSignIn} fullWidth>
        <span style={buttonContentStyle}>
          <GoogleIcon />
          <span>
            {shouldBlockGoogleSignIn
              ? 'Open in browser to continue'
              : loading
                ? 'Connecting...'
                : 'Continue with Google'}
          </span>
        </span>
      </Button>

      <div style={legalWrapStyle}>
        <p style={legalTextStyle}>
          By signing in, you agree to the fitmacros{' '}
          <a
            href="/terms"
            style={linkStyle}
            onClick={(event) => handleLegalNavigation(event, '/terms', onNavigate)}
          >
            Terms of Service
          </a>{' '}
          and acknowledge the{' '}
          <a
            href="/privacy"
            style={linkStyle}
            onClick={(event) => handleLegalNavigation(event, '/privacy', onNavigate)}
          >
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </Card>
  );

  return (
    <div style={embedded ? embeddedShellStyle : shellStyle}>
      {embedded ? null : <div style={ambientGlowPrimaryStyle} />}
      {embedded ? null : <div style={ambientGlowSecondaryStyle} />}

      <div
        style={{
          ...containerStyle,
          ...(compact ? containerCompactStyle : null),
          ...(embedded ? embeddedContainerStyle : null),
        }}
      >
        {showEmbeddedCompactLayout ? authCard : heroContent}
        {showEmbeddedCompactLayout ? heroContent : authCard}
      </div>
    </div>
  );
}

function useCompactLayout() {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 860 : false
  );

  useEffect(() => {
    function handleResize() {
      setCompact(window.innerWidth <= 860);
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return compact;
}


function handleLegalNavigation(event, href, onNavigate) {
  if (!onNavigate) {
    return;
  }

  if (event.defaultPrevented) {
    return;
  }

  if (event.button !== 0) {
    return;
  }

  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }

  event.preventDefault();
  onNavigate(href);
}

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 48 48"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.215 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 16.108 18.961 13 24 13c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4c-7.682 0-14.347 4.337-17.694 10.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.19 0 9.877-1.977 13.409-5.192l-6.19-5.238C29.148 35.091 26.685 36 24 36c-5.194 0-9.617-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303c-.793 2.25-2.238 4.166-4.084 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  );
}

const shellStyle = {
  position: 'relative',
  minHeight: 'max(100vh, var(--app-height))',
  background: 'var(--bg)',
  color: 'var(--text)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding:
    'max(24px, var(--safe-area-top)) max(24px, var(--safe-area-right)) max(24px, var(--safe-area-bottom)) max(24px, var(--safe-area-left))',
  overflow: 'hidden',
};

const ambientGlowPrimaryStyle = {
  position: 'absolute',
  top: '-120px',
  right: '-80px',
  width: 420,
  height: 420,
  borderRadius: '50%',
  background:
    'radial-gradient(circle, color-mix(in srgb, var(--accent-soft) 68%, transparent) 0%, transparent 72%)',
  filter: 'blur(18px)',
  pointerEvents: 'none',
};

const ambientGlowSecondaryStyle = {
  position: 'absolute',
  bottom: '-140px',
  left: '-100px',
  width: 460,
  height: 460,
  borderRadius: '50%',
  background:
    'radial-gradient(circle, color-mix(in srgb, var(--premium) 16%, transparent) 0%, transparent 76%)',
  filter: 'blur(20px)',
  pointerEvents: 'none',
};

const containerStyle = {
  position: 'relative',
  zIndex: 1,
  width: '100%',
  maxWidth: 1080,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.1fr) minmax(320px, 420px)',
  gap: 28,
  alignItems: 'center',
};

const containerCompactStyle = {
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 18,
  maxWidth: 560,
};

const heroWrapStyle = {
  display: 'grid',
  gap: 'var(--space-4)',
};

const heroWrapCompactEmbeddedStyle = {
  gap: 'var(--space-3)',
};

const brandPillStyle = {
  fontSize: 18,
  fontWeight: 900,
  color: 'var(--accent)',
  lineHeight: 1,
  letterSpacing: '-0.01em',
};

const headlineStyle = {
  margin: 0,
  fontSize: 'clamp(40px, 7vw, 60px)',
  lineHeight: 0.98,
  letterSpacing: '-0.05em',
  fontWeight: 900,
  maxWidth: 620,
  color: 'var(--text)',
};

const headlineCompactStyle = {
  fontSize: 'clamp(30px, 8vw, 42px)',
};

const headlineEmbeddedCompactStyle = {
  fontSize: 'clamp(24px, 7vw, 30px)',
  lineHeight: 1.04,
  letterSpacing: '-0.04em',
};

const taglineStyle = {
  margin: 0,
  fontSize: 'var(--text-md)',
  lineHeight: 1.65,
  color: 'var(--text-muted)',
  maxWidth: 620,
};

const taglineEmbeddedCompactStyle = {
  fontSize: '13px',
  lineHeight: 1.55,
};

const valueGridStyle = {
  display: 'grid',
  gap: '12px',
};

const valueGridCompactEmbeddedStyle = {
  gap: '10px',
};

const valueCardStyle = {
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  gap: '12px',
  alignItems: 'start',
  padding: '14px 14px 15px',
  borderRadius: 'var(--radius-lg)',
  background: 'color-mix(in srgb, var(--surface) 86%, transparent)',
  border: '1px solid color-mix(in srgb, var(--divider) 82%, transparent)',
  boxShadow: 'var(--shadow-sm)',
};

const valueCardCompactEmbeddedStyle = {
  padding: '12px 12px 13px',
  gap: '10px',
};

const valueIconStyle = {
  width: 32,
  height: 32,
  borderRadius: 999,
  display: 'grid',
  placeItems: 'center',
  color: 'var(--accent)',
  background: 'var(--accent-soft)',
  border: '1px solid color-mix(in srgb, var(--accent) 12%, transparent)',
};

const valueCopyStyle = {
  display: 'grid',
  gap: 4,
};

const valueTitleStyle = {
  fontSize: 'var(--text-sm)',
  fontWeight: 800,
  color: 'var(--text)',
};

const valueDescriptionStyle = {
  fontSize: '13px',
  lineHeight: 1.55,
  color: 'var(--text-muted)',
};

const authCardStyle = {
  position: 'relative',
  zIndex: 1,
};

const authCardTopStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const launchPillStyle = {
  display: 'inline-flex',
  width: 'fit-content',
  alignItems: 'center',
  gap: 8,
  minHeight: 34,
  padding: '0 12px',
  borderRadius: 999,
  background: 'var(--surface-soft)',
  border: '1px solid var(--divider)',
  color: 'var(--accent)',
  fontSize: 'var(--text-xs)',
  fontWeight: 800,
};

const authTitleStyle = {
  fontSize: 'clamp(20px, 5vw, 30px)',
  lineHeight: 1.02,
  letterSpacing: '-0.04em',
  fontWeight: 900,
  color: 'var(--text)',
};

const authDescriptionStyle = {
  margin: 0,
  fontSize: '13px',
  lineHeight: 1.7,
  color: 'var(--text-muted)',
};

const authMetaRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  marginTop: 'var(--space-4)',
  marginBottom: 'var(--space-4)',
};

const authMetaPillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  minHeight: 32,
  padding: '0 12px',
  borderRadius: 999,
  background: 'var(--surface-soft)',
  border: '1px solid var(--divider)',
  color: 'var(--text-muted)',
  fontSize: 'var(--text-xs)',
  fontWeight: 700,
};

const buttonContentStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 10,
};

const legalWrapStyle = {
  marginTop: 'var(--space-4)',
};

const authNoticeStyle = {
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  gap: 10,
  alignItems: 'start',
  marginBottom: 'var(--space-4)',
  padding: '12px 13px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid color-mix(in srgb, var(--divider) 84%, transparent)',
  background: 'color-mix(in srgb, var(--surface-soft) 92%, transparent)',
  color: 'var(--text-muted)',
};

const authNoticeWarningStyle = {
  borderColor: 'color-mix(in srgb, var(--warning, #f59e0b) 32%, var(--divider))',
  background: 'color-mix(in srgb, var(--warning, #f59e0b) 8%, var(--surface-soft))',
  color: 'var(--text)',
};

const authNoticeIconStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--warning, #f59e0b)',
  transform: 'translateY(1px)',
};

const authNoticeTextStyle = {
  fontSize: '12px',
  lineHeight: 1.6,
};


const legalTextStyle = {
  margin: 0,
  fontSize: '12px',
  lineHeight: 1.65,
  color: 'var(--text-muted)',
};

const linkStyle = {
  color: 'var(--accent)',
  fontWeight: 700,
  textDecoration: 'none',
};

const embeddedShellStyle = {
  position: 'relative',
  color: 'var(--text)',
};

const embeddedContainerStyle = {
  maxWidth: 980,
};
