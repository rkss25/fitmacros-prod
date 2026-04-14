import { useEffect, useState } from 'react';
import { typography } from '../../styles/typography';
import useNetworkStatus from '../../lib/hooks/useNetworkStatus';
import {
  useBillingConnectionState,
  useBillingStatusNotice,
  useDismissBillingStatusNoticeAction,
} from '../../stores/billingStore.selectors';

export default function NetworkStatusBanner() {
  const { offline } = useNetworkStatus();
  const billingStatusNotice = useBillingStatusNotice();
  const billingConnectionState = useBillingConnectionState();
  const dismissBillingStatusNotice = useDismissBillingStatusNoticeAction();
  const [offlineDismissed, setOfflineDismissed] = useState(false);

  // Reset dismissed state when connection is restored and goes offline again
  useEffect(() => {
    if (!offline) {
      setOfflineDismissed(false);
    }
  }, [offline]);

  const banners = [];

  if (offline && !offlineDismissed) {
    banners.push({
      id: 'offline',
      tone: 'danger',
      title: 'You are offline',
      message:
        'FitMacros will continue save actions automatically when your connection returns.',
      dismissible: true,
      onDismiss: () => setOfflineDismissed(true),
    });
  }

  if (billingStatusNotice) {
    banners.push({
      id: 'billing',
      tone: billingConnectionState === 'degraded' ? 'warning' : 'neutral',
      title: 'Subscription status needs attention',
      message: billingStatusNotice,
      dismissible: true,
      onDismiss: dismissBillingStatusNotice,
    });
  }

  if (!banners.length) {
    return null;
  }

  return (
    <div style={wrapStyle} aria-live="polite">
      {banners.map((banner) => {
        const toneStyles = banner.tone === 'danger' ? dangerBannerStyle : warningBannerStyle;

        return (
          <div key={banner.id} style={{ ...bannerStyle, ...toneStyles }} role="status">
            <div style={bannerHeaderStyle}>
              <div style={titleStyle}>{banner.title}</div>
              {banner.dismissible ? (
                <button
                  type="button"
                  aria-label={`Dismiss ${banner.title}`}
                  onClick={banner.onDismiss}
                  style={dismissButtonStyle}
                >
                  Dismiss
                </button>
              ) : null}
            </div>
            <div style={messageStyle}>{banner.message}</div>
          </div>
        );
      })}
    </div>
  );
}

const wrapStyle = {
  position: 'fixed',
  top: 'max(12px, env(safe-area-inset-top, 0px) + 8px)',
  left: 0,
  right: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 10,
  padding: '0 16px',
  pointerEvents: 'none',
  zIndex: 320,
};

const bannerStyle = {
  width: 'min(100%, 560px)',
  padding: '12px 14px',
  borderRadius: 16,
  boxShadow: '0 14px 32px rgba(15, 23, 42, 0.18)',
  pointerEvents: 'auto',
};

const dangerBannerStyle = {
  border:
    '1px solid color-mix(in srgb, var(--danger) 34%, var(--border-strong) 66%)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 90%, var(--danger) 10%) 0%, color-mix(in srgb, var(--surface) 94%, var(--danger) 6%) 100%)',
};

const warningBannerStyle = {
  border:
    '1px solid color-mix(in srgb, var(--warning) 34%, var(--border-strong) 66%)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 92%, var(--warning) 8%) 0%, color-mix(in srgb, var(--surface) 96%, var(--warning) 4%) 100%)',
};

const bannerHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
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

const dismissButtonStyle = {
  ...typography.bodyStrong,
  minHeight: 32,
  padding: '6px 10px',
  borderRadius: 999,
  border: '1px solid var(--border-strong)',
  background: 'var(--surface)',
  color: 'var(--text)',
  cursor: 'pointer',
};
