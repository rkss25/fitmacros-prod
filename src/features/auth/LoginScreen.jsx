import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { createTextStyle } from '../../styles/typography';
import {
  getBlockedGoogleAuthBrowserGuidance,
  shouldBlockGoogleAuthInCurrentBrowser,
} from '../../lib/firebase/googleAuthFlow';

const loginPreviewData = [
  { day: 'Mon', score: 72 },
  { day: 'Tue', score: 78 },
  { day: 'Wed', score: 76 },
  { day: 'Thu', score: 83 },
  { day: 'Fri', score: 88 },
  { day: 'Sat', score: 86 },
  { day: 'Sun', score: 91 },
];

const statementPoints = [
  'Daily rhythm that stays fast even when logging repeat meals',
  'History, insights, and consistency reading in the same system',
  'Adjustments and simulator tools that help users change plan deliberately',
  'Onboarding that teaches beginners before numbers start to pile up',
];

export default function LoginScreen({
  loading,
  onLogin,
  onNavigate,
  authError = '',
}) {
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
    <section style={pageStyle}>
      <div style={shellStyle}>
        <Card variant="hero" padding="var(--space-4)" style={formCardStyle}>
          <div style={formHeaderStyle}>
            <div style={eyebrowStyle}>Sign in</div>
            <h1 style={titleStyle}>Welcome back to fitmacros.</h1>
            <p style={descriptionStyle}>
              Sign in to continue your targets, templates, history, adjustments, simulator planning, and insights.
            </p>
          </div>

          {visibleAuthMessage ? (
            <div
              style={{ ...noticeStyle, ...(blockedBrowserGuidance ? noticeWarnStyle : null) }}
              role="status"
              aria-live="polite"
            >
              <AlertTriangle size={14} strokeWidth={2.2} style={noticeIconStyle} aria-hidden="true" />
              <span style={noticeTextStyle}>{visibleAuthMessage}</span>
            </div>
          ) : null}

          <div style={actionBlockStyle}>
            <Button
              onClick={onLogin}
              disabled={loading || shouldBlockGoogleSignIn}
              fullWidth
              style={loginButtonStyle}
            >
              <span style={buttonContentStyle}>
                <GoogleIcon />
                <span>
                  {shouldBlockGoogleSignIn
                    ? 'Open in browser to continue'
                    : loading
                      ? 'Connecting…'
                      : 'Continue with Google'}
                </span>
              </span>
            </Button>

            <div style={supportLinksStyle}>
              <PublicLink href="/terms" label="Terms" onNavigate={onNavigate} />
              <span aria-hidden="true">•</span>
              <PublicLink href="/privacy" label="Privacy" onNavigate={onNavigate} />
              <span aria-hidden="true">•</span>
              <PublicLink href="/support" label="Support" onNavigate={onNavigate} />
            </div>
          </div>

          <div style={compactFactsStyle}>
            <div style={factItemStyle}>
              <div style={factLabelStyle}>Public flow</div>
              <div style={factValueStyle}>Compact, calmer entry</div>
            </div>
            <div style={factItemStyle}>
              <div style={factLabelStyle}>Auth</div>
              <div style={factValueStyle}>Current Google flow preserved</div>
            </div>
          </div>
        </Card>

        <Card variant="subtle" padding="var(--space-4)" style={valueCardStyle}>
          <div style={valueHeaderStyle}>
            <div>
              <div style={eyebrowStyle}>Why sign in</div>
              <h2 style={valueTitleStyle}>The login page now feels like the same product system as the landing page.</h2>
            </div>
            <div style={valueBadgeStyle}>Recharts preview</div>
          </div>

          <p style={valueBodyStyle}>
            fitmacros is designed for cleaner daily tracking, readable feedback, and better repeatability. This sign-in view keeps that same compact public language instead of switching to a disconnected auth screen.
          </p>

          <div style={previewCardStyle}>
            <div style={previewHeaderStyle}>
              <h3 style={previewTitleStyle}>Weekly consistency preview</h3>
              <p style={previewBodyStyle}>A small progress signal that shows how the product reads momentum over time.</p>
            </div>
            <div style={chartWrapStyle}>
                <AreaChart responsive style={responsiveChartStyle} data={loginPreviewData} margin={chartMargin}>
                  <defs>
                    <linearGradient id="loginConsistencyFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.34} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--divider)" vertical={false} />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={axisTickStyle} />
                  <YAxis hide domain={[60, 100]} />
                  <Tooltip content={<CompactTooltip suffix=" score" />} cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 3' }} />
                  <Area type="monotone" dataKey="score" name="Consistency" stroke="var(--accent)" strokeWidth={2.4} fill="url(#loginConsistencyFill)" />
                </AreaChart>
            </div>
          </div>

          <div style={pointsListStyle}>
            {statementPoints.map((point) => (
              <div key={point} style={pointRowStyle}>
                <CheckCircle2 size={14} strokeWidth={2.2} style={checkIconStyle} aria-hidden="true" />
                <span style={pointTextStyle}>{point}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}

function PublicLink({ href, label, onNavigate }) {
  return (
    <a
      href={href}
      style={linkStyle}
      onClick={(event) => handleNav(event, href, onNavigate)}
    >
      {label}
    </a>
  );
}

function CompactTooltip({ active, label, payload, suffix = '' }) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{label}</div>
      {payload.map((entry) => (
        <div key={`${entry.name}-${entry.dataKey}`} style={tooltipRowStyle}>
          <span>{entry.name}</span>
          <strong>{entry.value}{suffix}</strong>
        </div>
      ))}
    </div>
  );
}

function handleNav(event, href, onNavigate) {
  if (!onNavigate || event.defaultPrevented) return;
  if (event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  onNavigate(href);
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.215 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 16.108 18.961 13 24 13c3.059 0 5.851 1.154 7.966 3.034l5.657-5.657C34.059 6.053 29.292 4 24 4c-7.682 0-14.347 4.337-17.694 10.691z" />
      <path fill="#4CAF50" d="M24 44c5.19 0 9.877-1.977 13.409-5.192l-6.19-5.238C29.148 35.091 26.685 36 24 36c-5.194 0-9.617-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.793 2.25-2.238 4.166-4.084 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  );
}

const pageStyle = {
  display: 'grid',
};

const shellStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
  gap: 'var(--space-3)',
};

const formCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  alignContent: 'start',
};

const formHeaderStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const eyebrowStyle = createTextStyle('pageEyebrow', {
  margin: 0,
});

const titleStyle = createTextStyle('pageTitle', {
  margin: 0,
});

const descriptionStyle = createTextStyle('pageDescription', {
  margin: 0,
  maxWidth: '52ch',
});

const noticeStyle = {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: 'var(--space-2)',
  alignItems: 'start',
  padding: 'var(--space-3)',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  background: 'var(--surface-soft)',
};

const noticeWarnStyle = {
  borderColor: 'color-mix(in srgb, var(--warning, #f59e0b) 32%, var(--divider))',
  background: 'color-mix(in srgb, var(--warning, #f59e0b) 8%, var(--surface-soft))',
};

const noticeIconStyle = {
  color: 'var(--warning, #f59e0b)',
  marginTop: 1,
  display: 'block',
};

const noticeTextStyle = createTextStyle('helperSoft', {
  margin: 0,
});

const actionBlockStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const loginButtonStyle = {
  minHeight: '46px',
};

const buttonContentStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 'var(--space-2)',
};

const supportLinksStyle = {
  ...createTextStyle('helperSoft'),
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--space-2)',
  alignItems: 'center',
};

const linkStyle = {
  color: 'var(--text)',
  fontWeight: 'var(--font-weight-semibold)',
  textDecoration: 'underline',
  textDecorationColor: 'var(--border)',
  textUnderlineOffset: 2,
};

const compactFactsStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
  gap: 'var(--space-2)',
};

const factItemStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
  padding: 'var(--space-3)',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  background: 'color-mix(in srgb, var(--surface) 88%, transparent)',
};

const factLabelStyle = createTextStyle('miniCardLabel', {
  margin: 0,
});

const factValueStyle = createTextStyle('bodyStrong', {
  margin: 0,
});

const valueCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  minWidth: 0,
};

const valueHeaderStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
};

const valueTitleStyle = createTextStyle('sectionTitle', {
  margin: 'var(--space-1) 0 0',
  maxWidth: '28ch',
});

const valueBadgeStyle = {
  ...createTextStyle('miniCardLabel'),
  padding: 'var(--space-2) var(--space-3)',
  borderRadius: '999px',
  border: '1px solid var(--border)',
  background: 'color-mix(in srgb, var(--accent) 8%, var(--surface))',
};

const valueBodyStyle = createTextStyle('cardBody', {
  margin: 0,
  maxWidth: '62ch',
});

const previewCardStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  padding: 'var(--space-3)',
  borderRadius: 'var(--radius-lg)',
  border: '1px solid var(--border)',
  background: 'color-mix(in srgb, var(--surface) 84%, transparent)',
};

const previewHeaderStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const previewTitleStyle = createTextStyle('cardTitle', {
  margin: 0,
});

const previewBodyStyle = createTextStyle('helperSoft', {
  margin: 0,
});

const chartWrapStyle = {
  width: '100%',
  minWidth: 0,
  height: '148px',
};

const responsiveChartStyle = {
  width: '100%',
  height: '100%',
  minWidth: 0,
  minHeight: 0,
};

const chartMargin = {
  top: 8,
  right: 8,
  bottom: 0,
  left: 0,
};

const axisTickStyle = {
  fill: 'var(--text-muted)',
  fontSize: 11,
};

const pointsListStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const pointRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: 'var(--space-2)',
  alignItems: 'start',
};

const checkIconStyle = {
  color: 'var(--success)',
  marginTop: 1,
  flexShrink: 0,
};

const pointTextStyle = createTextStyle('cardBody', {
  margin: 0,
});

const tooltipStyle = {
  border: '1px solid var(--border)',
  background: 'color-mix(in srgb, var(--surface-elevated) 94%, transparent)',
  borderRadius: 'var(--radius-md)',
  boxShadow: 'var(--shadow-sm)',
  padding: 'var(--space-2) var(--space-3)',
  minWidth: '120px',
  display: 'grid',
  gap: 'var(--space-1)',
};

const tooltipLabelStyle = createTextStyle('miniCardLabel', {
  margin: 0,
});

const tooltipRowStyle = {
  ...createTextStyle('helperSoft'),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--space-2)',
};
