import { useEffect, useId, useMemo, useRef } from 'react';
import Card from './Card';
import Button from './Button';
import { typography } from '../../styles/typography';
import useFocusTrap from '../../lib/hooks/useFocusTrap';
import { isLikelyTouchDevice } from '../../lib/ui/mobileViewport';
import {
  useBeginMobileComposerSessionAction,
  useEndMobileComposerSessionAction,
} from '../../stores/uiStore.selectors';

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
  const bodyRef = useRef(null);
  const touchStartYRef = useRef(0);
  const presentation = useAdaptiveComposerPresentation();
  const isBottomSheet = presentation === 'bottom-sheet';
  const beginMobileComposerSession = useBeginMobileComposerSessionAction();
  const endMobileComposerSession = useEndMobileComposerSessionAction();

  useFocusTrap({ enabled: open, containerRef: dialogRef, onClose });

  useEffect(() => {
    if (!open || !isBottomSheet) {
      return undefined;
    }

    beginMobileComposerSession();

    return () => {
      endMobileComposerSession();
    };
  }, [beginMobileComposerSession, endMobileComposerSession, isBottomSheet, open]);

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
    const previousRootTouchAction = documentElement.style.touchAction;

    const lockedScrollContainers = Array.from(
      new Set(
        [
          document.scrollingElement,
          ...document.querySelectorAll('main'),
          ...document.querySelectorAll('[data-bottom-composer-root="true"] ~ *'),
        ].filter(
          (node) =>
            node instanceof HTMLElement &&
            !dialogRef.current?.contains(node) &&
            node !== body &&
            node !== documentElement
        )
      )
    ).map((element) => ({
      element,
      overflow: element.style.overflow,
      overflowY: element.style.overflowY,
      overscrollBehavior: element.style.overscrollBehavior,
      touchAction: element.style.touchAction,
    }));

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
    documentElement.style.touchAction = 'none';

    lockedScrollContainers.forEach(({ element }) => {
      element.style.overflow = 'hidden';
      element.style.overflowY = 'hidden';
      element.style.overscrollBehavior = 'none';
      element.style.touchAction = 'none';
    });

    const getScrollableBody = (eventTarget) => {
      if (!(eventTarget instanceof Element)) {
        return null;
      }

      const composerBody = bodyRef.current;
      if (!composerBody || !composerBody.contains(eventTarget)) {
        return null;
      }

      const scrollableCandidate = eventTarget.closest('[data-bottom-composer-scroll="true"]');
      return scrollableCandidate instanceof HTMLElement ? scrollableCandidate : composerBody;
    };

    const canScrollInDirection = (element, deltaY) => {
      if (!(element instanceof HTMLElement)) {
        return false;
      }

      const maxScrollTop = element.scrollHeight - element.clientHeight;
      if (maxScrollTop <= 0) {
        return false;
      }

      if (deltaY < 0) {
        return element.scrollTop > 0;
      }

      if (deltaY > 0) {
        return element.scrollTop < maxScrollTop;
      }

      return true;
    };

    const preventBackgroundWheel = (event) => {
      const scrollableBody = getScrollableBody(event.target);
      if (!scrollableBody) {
        event.preventDefault();
        return;
      }

      if (!canScrollInDirection(scrollableBody, event.deltaY)) {
        event.preventDefault();
      }
    };

    const handleTouchStart = (event) => {
      touchStartYRef.current = event.touches[0]?.clientY ?? 0;
    };

    const preventBackgroundTouchMove = (event) => {
      const scrollableBody = getScrollableBody(event.target);
      if (!scrollableBody) {
        event.preventDefault();
        return;
      }

      const currentTouchY = event.touches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - currentTouchY;

      if (!canScrollInDirection(scrollableBody, deltaY)) {
        event.preventDefault();
      }
    };

    document.addEventListener('wheel', preventBackgroundWheel, { passive: false });
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', preventBackgroundTouchMove, { passive: false });

    return () => {
      document.removeEventListener('wheel', preventBackgroundWheel);
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', preventBackgroundTouchMove);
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
      documentElement.style.touchAction = previousRootTouchAction;
      lockedScrollContainers.forEach(({ element, overflow, overflowY, overscrollBehavior, touchAction }) => {
        element.style.overflow = overflow;
        element.style.overflowY = overflowY;
        element.style.overscrollBehavior = overscrollBehavior;
        element.style.touchAction = touchAction;
      });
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
      <div style={isBottomSheet ? mobileRailStyle : centeredRailStyle}>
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
              ? 'calc(var(--visual-viewport-height) - 12px)'
              : variant === 'config'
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
          <div ref={bodyRef} data-bottom-composer-scroll="true" style={bodyStyle}>{children}</div>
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

const mobileRailStyle = {
  position: 'relative',
  height: '100%',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  padding:
    '8px 10px calc(max(var(--safe-area-bottom), 6px) + 6px)',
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
