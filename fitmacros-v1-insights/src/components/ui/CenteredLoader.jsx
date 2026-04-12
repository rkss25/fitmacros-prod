import { useEffect, useMemo, useState } from 'react';

const STATUS_MESSAGES = ['Logging in...', 'Loading...'];
const STATUS_INTERVAL_MS = 2400;

export default function CenteredLoader({
  fullScreen = false,
  minHeight = 160,
}) {
  const [statusIndex, setStatusIndex] = useState(0);

  const statusMessage = useMemo(
    () => STATUS_MESSAGES[Math.min(statusIndex, STATUS_MESSAGES.length - 1)],
    [statusIndex]
  );

  useEffect(() => {
    setStatusIndex(0);

    if (!fullScreen) {
      return undefined;
    }

    if (STATUS_MESSAGES.length <= 1) {
      return undefined;
    }

    const interval = setInterval(() => {
      setStatusIndex((current) => {
        if (current >= STATUS_MESSAGES.length - 1) {
          return current;
        }
        return current + 1;
      });
    }, STATUS_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [fullScreen]);

  if (!fullScreen) {
    return (
      <div
        style={{ ...inlineWrapStyle, minHeight }}
        aria-label="Loading"
        role="status"
      >
        <div style={dotsWrapStyle}>
          <span style={{ ...dotStyle, animationDelay: '0ms' }} />
          <span style={{ ...dotStyle, animationDelay: '140ms' }} />
          <span style={{ ...dotStyle, animationDelay: '280ms' }} />
        </div>
      </div>
    );
  }

  return (
    <div style={fullScreenWrapStyle} aria-label="Loading" role="status">
      <div style={brandedStackStyle}>
        <div style={brandTitleStyle}>fitmacros</div>

        <div style={dotsWrapStyle}>
          <span style={{ ...dotStyle, animationDelay: '0ms' }} />
          <span style={{ ...dotStyle, animationDelay: '140ms' }} />
          <span style={{ ...dotStyle, animationDelay: '280ms' }} />
        </div>

        <div style={statusTextStyle} aria-live="polite">
          {statusMessage}
        </div>
      </div>
    </div>
  );
}

const fullScreenWrapStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 1400,
  minHeight: '100dvh',
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'var(--bg)',
};

const inlineWrapStyle = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const brandedStackStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 20,
  padding: '24px 16px',
};

const brandTitleStyle = {
  fontSize: '22px',
  fontWeight: 'var(--font-weight-bold, 700)',
  letterSpacing: '-0.03em',
  color: 'var(--text)',
  lineHeight: 1,
};

const dotsWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
};

const dotStyle = {
  display: 'block',
  flex: '0 0 auto',
  width: 9,
  height: 9,
  borderRadius: 999,
  background: 'var(--text-muted)',
  opacity: 0.55,
  willChange: 'transform, opacity',
  animationName: 'fitmacros-loader-bounce',
  animationDuration: '900ms',
  animationTimingFunction: 'ease-in-out',
  animationIterationCount: 'infinite',
  animationFillMode: 'both',
};

const statusTextStyle = {
  fontSize: '12px',
  lineHeight: 1.3,
  color: 'var(--text-muted)',
  fontWeight: 'var(--font-weight-regular, 400)',
  letterSpacing: '0.01em',
  minHeight: '16px',
  textAlign: 'center',
};
