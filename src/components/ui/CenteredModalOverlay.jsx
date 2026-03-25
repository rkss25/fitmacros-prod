import { useEffect, useState } from 'react';

import Card from './Card';

function detectKeyboardOpen() {
  if (typeof document === 'undefined') {
    return false;
  }

  return document.documentElement.hasAttribute('data-virtual-keyboard-open');
}

export default function CenteredModalOverlay({
  children,
  onClose,
  cardWidth = '420px',
  cardPadding = '12px',
  zIndex = 1200,
  cardStyle = {},
  cardMaxHeight = 'none',
}) {
  const [keyboardOpen, setKeyboardOpen] = useState(() => detectKeyboardOpen());

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const viewport = window.visualViewport;
    const syncKeyboardState = () => {
      setKeyboardOpen(detectKeyboardOpen());
    };

    syncKeyboardState();

    viewport?.addEventListener('resize', syncKeyboardState);
    viewport?.addEventListener('scroll', syncKeyboardState);
    window.addEventListener('resize', syncKeyboardState);
    document.addEventListener('focusin', syncKeyboardState);
    document.addEventListener('focusout', syncKeyboardState);

    return () => {
      viewport?.removeEventListener('resize', syncKeyboardState);
      viewport?.removeEventListener('scroll', syncKeyboardState);
      window.removeEventListener('resize', syncKeyboardState);
      document.removeEventListener('focusin', syncKeyboardState);
      document.removeEventListener('focusout', syncKeyboardState);
    };
  }, []);

  return (
    <div
      className="fitmacros-centered-modal"
      style={{ ...overlayWrapStyle, zIndex }}
    >
      <div style={overlayBackdropStyle} onClick={onClose} />
      <div
        style={{
          ...overlayPanelWrapStyle,
          justifyContent: keyboardOpen ? 'flex-start' : 'center',
        }}
      >
        <Card
          style={{
            ...overlayCardStyle,
            width: `min(100%, ${cardWidth})`,
            maxHeight: cardMaxHeight,
            ...cardStyle,
          }}
          padding={cardPadding}
        >
          {children}
        </Card>
      </div>
    </div>
  );
}

const overlayWrapStyle = {
  position: 'fixed',
  top: 'var(--visual-viewport-offset-top)',
  right: 0,
  left: 0,
  height: 'var(--visual-viewport-height)',
};

const overlayBackdropStyle = {
  position: 'absolute',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.42)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
};

const overlayPanelWrapStyle = {
  position: 'relative',
  minHeight: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflowY: 'auto',
  overflowX: 'hidden',
  WebkitOverflowScrolling: 'touch',
  overscrollBehaviorY: 'contain',
  overscrollBehaviorX: 'none',
  touchAction: 'pan-y pinch-zoom',
  paddingTop: 'max(18px, calc(env(safe-area-inset-top, 0px) + 10px))',
  paddingRight: '14px',
  paddingBottom:
    'max(18px, calc(env(safe-area-inset-bottom, 0px) + var(--keyboard-inset-height) + 10px))',
  paddingLeft: '14px',
};

const overlayCardStyle = {
  display: 'grid',
  gap: 12,
  overflow: 'visible',
  minHeight: 'fit-content',
  touchAction: 'manipulation',
  margin: 'auto 0',
};

// FILE: /src/components/ui/CenteredModalOverlay.jsx
