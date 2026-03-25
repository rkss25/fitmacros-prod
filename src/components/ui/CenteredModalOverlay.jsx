import Card from './Card';

export default function CenteredModalOverlay({
  children,
  onClose,
  cardWidth = '420px',
  cardPadding = '12px',
  zIndex = 1200,
  cardStyle = {},
  cardMaxHeight = "none",
}) {
  return (
    <div style={{ ...overlayWrapStyle, zIndex }}>
      <div style={overlayBackdropStyle} onClick={onClose} />
      <div style={overlayPanelWrapStyle}>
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
  inset: 0,
};

const overlayBackdropStyle = {
  position: 'absolute',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.42)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
};

const overlayPanelWrapStyle = {
  position: 'absolute',
  inset: 0,
  display: 'grid',
  alignItems: 'start',
  justifyItems: 'center',
  overflowY: 'auto',
  overflowX: 'hidden',
  WebkitOverflowScrolling: 'touch',
  overscrollBehaviorY: 'contain',
  overscrollBehaviorX: 'none',
  touchAction: 'pan-y pinch-zoom',
  paddingTop: 'max(18px, calc(env(safe-area-inset-top, 0px) + 10px))',
  paddingRight: '14px',
  paddingBottom: 'max(18px, calc(env(safe-area-inset-bottom, 0px) + 10px))',
  paddingLeft: '14px',
};

const overlayCardStyle = {
  display: 'grid',
  gap: 12,
  alignSelf: 'start',
  overflow: 'visible',
  minHeight: 'fit-content',
  touchAction: 'manipulation',
};

// FILE: /src/components/ui/CenteredModalOverlay.jsx
