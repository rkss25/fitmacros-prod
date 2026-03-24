import { typography } from '../../styles/typography';
import useNetworkStatus from '../../lib/hooks/useNetworkStatus';

export default function NetworkStatusBanner() {
  const { offline } = useNetworkStatus();

  if (!offline) {
    return null;
  }

  return (
    <div style={wrapStyle} role="status" aria-live="polite">
      <div style={bannerStyle}>
        <div style={titleStyle}>You are offline</div>
        <div style={messageStyle}>
          fitmacros will continue save actions automatically when your
          connection returns.
        </div>
      </div>
    </div>
  );
}

const wrapStyle = {
  position: 'fixed',
  top: 'max(12px, env(safe-area-inset-top, 0px) + 8px)',
  left: 0,
  right: 0,
  display: 'flex',
  justifyContent: 'center',
  padding: '0 16px',
  pointerEvents: 'none',
  zIndex: 320,
};

const bannerStyle = {
  width: 'min(100%, 560px)',
  padding: '12px 14px',
  borderRadius: 16,
  border:
    '1px solid color-mix(in srgb, var(--danger) 34%, var(--border-strong) 66%)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 90%, var(--danger) 10%) 0%, color-mix(in srgb, var(--surface) 94%, var(--danger) 6%) 100%)',
  boxShadow: '0 14px 32px rgba(15, 23, 42, 0.18)',
  pointerEvents: 'auto',
};

const titleStyle = {
  ...typography.bodyStrong,
  color: 'var(--text)',
};

const messageStyle = {
  ...typography.helper,
  marginTop: 4,
  color: 'var(--text-muted)',
};
