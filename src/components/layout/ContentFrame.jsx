export default function ContentFrame({ children }) {
  return (
    <main style={scrollAreaStyle}>
      <div style={contentInnerStyle}>{children}</div>
    </main>
  );
}

const scrollAreaStyle = {
  position: 'relative',
  minHeight: 0,
  height: '100%',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch',
  touchAction: 'pan-y pinch-zoom',
  overflowX: 'hidden',
};

const contentInnerStyle = {
  maxWidth: 'var(--content-max-width)',
  minHeight: '100%',
  margin: '0 auto',
  paddingTop: 'var(--content-top-gap)',
  paddingRight: 'max(14px, var(--safe-area-right))',
  paddingBottom: 'max(14px, var(--safe-area-bottom))',
  paddingLeft: 'max(14px, var(--safe-area-left))',
  boxSizing: 'border-box',
};

// FILE: /src/components/layout/ContentFrame.jsx
