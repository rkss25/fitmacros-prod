export default function CenteredLoader({
  fullScreen = false,
  minHeight = 160,
}) {
  return (
    <div
      style={
        fullScreen ? fullScreenWrapStyle : { ...inlineWrapStyle, minHeight }
      }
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

const fullScreenWrapStyle = {
  minHeight: 'max(100vh, var(--app-height))',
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

// FILE: /src/components/ui/CenteredLoader.jsx
