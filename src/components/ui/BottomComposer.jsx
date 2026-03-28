import { useEffect, useId, useMemo, useRef } from 'react';
import Card from './Card';
import Button from './Button';
import { typography } from '../../styles/typography';
import useFocusTrap from '../../lib/hooks/useFocusTrap';
import { isLikelyTouchDevice } from '../../lib/ui/mobileViewport';

export default function BottomComposer({
  open = false,
  onClose,
  title = '',
  subtitle = '',
  children,
  footer = null,
  width = '460px',
  variant = 'compact',
  zIndex = 1200,
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const presentation = useAdaptiveComposerPresentation();
  const isBottomSheet = presentation === 'bottom-sheet';

  useFocusTrap({ enabled: open, containerRef: dialogRef, onClose });

  useEffect(() => {
    if (!open || typeof document === 'undefined' || typeof window === 'undefined') {
      return undefined;
    }

    const { body, documentElement } = document;
    const scrollTop = window.scrollY || window.pageYOffset || 0;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyTouchAction = body.style.touchAction;
    const previousBodyOverscrollBehavior = body.style.overscrollBehavior;
    const previousBodyPosition = body.style.position;
    const previousBodyTop = body.style.top;
    const previousBodyLeft = body.style.left;
    const previousBodyRight = body.style.right;
    const previousBodyWidth = body.style.width;
    const previousRootOverflow = documentElement.style.overflow;
    const previousRootOverscrollBehavior = documentElement.style.overscrollBehavior;

    body.style.overflow = 'hidden';
    body.style.touchAction = 'none';
    body.style.overscrollBehavior = 'none';
    body.style.position = 'fixed';
    body.style.top = `-${scrollTop}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    documentElement.style.overflow = 'hidden';
    documentElement.style.overscrollBehavior = 'none';

    return () => {
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousBodyTouchAction;
      body.style.overscrollBehavior = previousBodyOverscrollBehavior;
      body.style.position = previousBodyPosition;
      body.style.top = previousBodyTop;
      body.style.left = previousBodyLeft;
      body.style.right = previousBodyRight;
      body.style.width = previousBodyWidth;
      documentElement.style.overflow = previousRootOverflow;
      documentElement.style.overscrollBehavior = previousRootOverscrollBehavior;
      window.scrollTo(0, scrollTop);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      data-bottom-composer-root="true"
      style={{ ...viewportStyle, zIndex }}
      aria-modal="true"
      aria-labelledby={titleId}
      role="dialog"
    >
      <div style={backdropStyle} onClick={onClose} />
      <div style={isBottomSheet ? railStyle : centeredRailStyle}>
        <Card
          ref={dialogRef}
          padding="0"
          style={{
            ...sheetStyle,
            ...(isBottomSheet ? bottomSheetStyle : centeredSheetStyle),
            width: isBottomSheet
              ? `min(calc(100vw - 20px), ${width})`
              : `min(calc(100vw - 28px), ${width})`,
            maxHeight:
              variant === 'config'
                ? 'min(84vh, calc(var(--visual-viewport-height) - var(--header-offset-height) - 16px))'
                : 'min(78vh, calc(var(--visual-viewport-height) - var(--header-offset-height) - 16px))',
          }}
        >
          {isBottomSheet ? <div style={handleWrapStyle}>
            <div style={handleStyle} />
          </div> : null}
          <div style={headerStyle}>
            <div style={headerCopyStyle}>
              {title ? <div id={titleId} style={titleStyle}>{title}</div> : <div id={titleId} style={visuallyHiddenStyle}>Dialog</div>}
              {subtitle ? <div style={subtitleStyle}>{subtitle}</div> : null}
            </div>
            <Button variant="compactUtility" onClick={onClose} title="Close">Close</Button>
          </div>
          <div style={bodyStyle}>{children}</div>
          {footer ? <div style={footerStyle}>{footer}</div> : null}
        </Card>
      </div>
    </div>
  );
}


function useAdaptiveComposerPresentation() {
  return useMemo(() => {
    if (typeof window === 'undefined') {
      return 'bottom-sheet';
    }

    return isLikelyTouchDevice() ? 'bottom-sheet' : 'centered';
  }, []);
}

const viewportStyle = {
  position: 'fixed',
  top: 'var(--visual-viewport-offset-top)',
  right: 0,
  left: 0,
  height: 'var(--visual-viewport-height)',
  overscrollBehavior: 'contain',
};

const backdropStyle = {
  position: 'absolute',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.28)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  touchAction: 'none',
};

const railStyle = {
  position: 'relative',
  height: '100%',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  padding:
    '10px 10px calc(max(var(--safe-area-bottom), 6px) + var(--bottom-nav-effective-height, var(--bottom-nav-total-height)) + 6px)',
  pointerEvents: 'none',
};

const centeredRailStyle = {
  position: 'relative',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '18px 14px',
  pointerEvents: 'none',
};

const sheetStyle = {
  pointerEvents: 'auto',
  display: 'grid',
  gridTemplateRows: 'auto auto minmax(0, 1fr) auto',
  overflow: 'hidden',
  borderRadius: '22px',
  boxShadow: '0 24px 60px rgba(15, 23, 42, 0.24)',
};

const bottomSheetStyle = {
  alignSelf: 'end',
};

const centeredSheetStyle = {
  alignSelf: 'center',
};

const handleWrapStyle = {
  display: 'flex',
  justifyContent: 'center',
  paddingTop: 8,
};

const handleStyle = {
  width: 34,
  height: 4,
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--text-muted-ui) 36%, transparent)',
};

const headerStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  gap: 12,
  alignItems: 'start',
  padding: '10px 14px 12px',
  borderBottom: '1px solid var(--divider)',
};

const headerCopyStyle = {
  display: 'grid',
  gap: 4,
  minWidth: 0,
};

const titleStyle = {
  ...typography.cardTitle,
};

const subtitleStyle = {
  ...typography.helper,
  lineHeight: 'var(--line-height-body)',
};

const bodyStyle = {
  minHeight: 0,
  overflowY: 'auto',
  WebkitOverflowScrolling: 'touch',
  padding: '12px 14px',
  overscrollBehavior: 'contain',
  touchAction: 'pan-y',
};

const footerStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
  padding: '12px 14px calc(max(var(--safe-area-bottom), 8px) + 6px)',
  background: 'color-mix(in srgb, var(--surface-elevated) 96%, transparent)',
  borderTop: '1px solid var(--divider)',
};

const visuallyHiddenStyle = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};
