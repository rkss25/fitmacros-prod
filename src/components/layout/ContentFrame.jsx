import { useEffect, useRef } from 'react';

export default function ContentFrame({ children, routeKey = '' }) {
  const frameRef = useRef(null);

  useEffect(() => {
    if (!frameRef.current) {
      return;
    }

    frameRef.current.scrollTop = 0;
  }, [routeKey]);

  return (
    <main ref={frameRef} id="main-content" className="fitmacros-content-frame" style={scrollAreaStyle}>
      <div style={contentInnerStyle}>{children}</div>
    </main>
  );
}

const scrollAreaStyle = {
  position: 'fixed',
  top: 'var(--header-effective-height, var(--header-offset-height))',
  left: 0,
  right: 0,
  bottom: 'max(var(--bottom-nav-effective-height, var(--bottom-nav-total-height)), var(--keyboard-inset-height))',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch',
  overflowX: 'hidden',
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
