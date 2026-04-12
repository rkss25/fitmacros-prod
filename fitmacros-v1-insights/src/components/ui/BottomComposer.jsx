import { useEffect, useId, useLayoutEffect, useState, useRef } from 'react';
import Card from './Card';
import Button from './Button';
import { typography } from '../../styles/typography';
import useFocusTrap from '../../lib/hooks/useFocusTrap';

const MOBILE_BREAKPOINT_PX = 768;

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
  showCloseButton = true,
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const presentation = useAdaptiveComposerPresentation();
  const isBottomSheet = presentation === 'bottom-sheet';

  useFocusTrap({ enabled: open, containerRef: dialogRef, onClose });

  useLayoutEffect(() => {
    if (!open || !isBottomSheet || typeof document === 'undefined') {
      return undefined;
    }

    const { documentElement } = document;
    const previousComposerOpen = documentElement.getAttribute('data-bottom-composer-open');

    documentElement.setAttribute('data-bottom-composer-open', 'true');

    return () => {
      if (previousComposerOpen == null) {
        documentElement.removeAttribute('data-bottom-composer-open');
        return;
      }

      documentElement.setAttribute('data-bottom-composer-open', previousComposerOpen);
    };
  }, [isBottomSheet, open]);

  useEffect(() => {
    if (!open || typeof document === 'undefined') {
      return undefined;
    }

    const { body, documentElement } = document;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyTouchAction = body.style.touchAction;
    const previousBodyOverscrollBehavior = body.style.overscrollBehavior;
    const previousRootOverscrollBehavior = documentElement.style.overscrollBehavior;

    body.style.overflow = 'hidden';
    body.style.touchAction = 'none';
    body.style.overscrollBehavior = 'none';
    documentElement.style.overscrollBehavior = 'none';

    return () => {
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousBodyTouchAction;
      body.style.overscrollBehavior = previousBodyOverscrollBehavior;
      documentElement.style.overscrollBehavior = previousRootOverscrollBehavior;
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
            maxHeight: isBottomSheet
              ? variant === 'config'
                ? 'min(84vh, calc(var(--visual-viewport-height) - 20px))'
                : 'min(78vh, calc(var(--visual-viewport-height) - 20px))'
              : variant === 'config'
                ? 'min(84vh, calc(var(--visual-viewport-height) - var(--header-offset-height) - 16px))'
                : 'min(78vh, calc(var(--visual-viewport-height) - var(--header-offset-height) - 16px))',
          }}
        >
          {isBottomSheet ? (
            <div style={handleWrapStyle}>
              <div style={handleStyle} />
            </div>
          ) : null}
          <div style={headerStyle}>
            <div style={headerCopyStyle}>
              {title ? <div id={titleId} style={titleStyle}>{title}</div> : <div id={titleId} style={visuallyHiddenStyle}>Dialog</div>}
              {subtitle ? <div style={subtitleStyle}>{subtitle}</div> : null}
            </div>
            {showCloseButton ? (
              <Button variant="compactUtility" onClick={onClose} title="Close">Close</Button>
            ) : null}
          </div>
          <div style={bodyStyle}>{children}</div>
          {footer ? <div style={footerStyle}>{footer}</div> : null}
        </Card>
      </div>
    </div>
  );
}

function useAdaptiveComposerPresentation() {
  const [presentation, setPresentation] = useState(() => {
    if (typeof window === 'undefined') {
      return 'bottom-sheet';
    }

    return window.innerWidth < MOBILE_BREAKPOINT_PX ? 'bottom-sheet' : 'centered';
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const updatePresentation = () => {
      setPresentation(window.innerWidth < MOBILE_BREAKPOINT_PX ? 'bottom-sheet' : 'centered');
    };

    updatePresentation();
    window.addEventListener('resize', updatePresentation);
    return () => window.removeEventListener('resize', updatePresentation);
  }, []);

  return presentation;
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
  padding: '10px 10px calc(max(var(--safe-area-bottom), 10px))',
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
  borderRadius: 'var(--radius-lg)',
  boxShadow: 'var(--shadow-md)',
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
