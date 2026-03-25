export default function ContentFrame({ children }) {
  return (
    <main style={scrollAreaStyle}>
      <div style={contentInnerStyle}>{children}</div>
    </main>
  );
}

const scrollAreaStyle = {
  position: 'absolute',
  top: 'var(--header-offset-height)',
  left: 0,
  right: 0,
  bottom: 'max(var(--bottom-nav-total-height), var(--keyboard-inset-height))',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch',
  overflowX: 'hidden',
  minHeight: 0,
  touchAction: 'pan-y pinch-zoom',
};

const contentInnerStyle = {
  maxWidth: 'var(--content-max-width)',
  margin: '0 auto',
  paddingTop: 'var(--content-top-gap)',
  paddingRight: 'max(14px, var(--safe-area-right))',
  paddingBottom:
    'max(14px, var(--safe-area-bottom), calc(var(--keyboard-inset-height) + 14px))',
  paddingLeft: 'max(14px, var(--safe-area-left))',
  boxSizing: 'border-box',
};

// FILE: /src/components/layout/ContentFrame.jsx
