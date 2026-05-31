import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import styles from './LogInfoPopup.module.css';

const POPUP_GAP = 6;
const VIEWPORT_PADDING = 8;
const FALLBACK_BOTTOM_CLEARANCE = 88;

export default function LogInfoPopup({
  open = false,
  onOpenChange,
  title = '',
  hero = null,
  detailSummary = null,
  panelWidth = 292,
  maxPanelWidth = 304,
  triggerClassName = '',
  anchorOffsetX = 0,
  children,
}) {
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const frameRef = useRef(0);
  const timeoutRef = useRef(0);
  const [panelPosition, setPanelPosition] = useState(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) {
      setPanelPosition(null);
      return undefined;
    }

    function updatePosition() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) {
        return;
      }

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const lowerViewportBoundary = getLowerViewportBoundary(viewportHeight);
      const panelRect = panelRef.current?.getBoundingClientRect();
      const panelHeight = panelRect?.height || panelRef.current?.offsetHeight || estimatePanelHeight();
      const effectivePanelWidth =
        panelRect?.width ||
        panelRef.current?.offsetWidth ||
        estimatePanelWidth(panelWidth, maxPanelWidth);
      const nextBelowTop = rect.bottom + POPUP_GAP;
      const nextAboveTop = rect.top - panelHeight - POPUP_GAP;
      const shouldOpenAbove = nextBelowTop + panelHeight > lowerViewportBoundary;

      const top = shouldOpenAbove
        ? Math.max(VIEWPORT_PADDING, nextAboveTop)
        : Math.min(
            nextBelowTop,
            Math.max(VIEWPORT_PADDING, lowerViewportBoundary - panelHeight)
          );

      const preferredLeft = rect.left + Number(anchorOffsetX || 0);
      const clampedLeft = clamp(
        preferredLeft,
        VIEWPORT_PADDING,
        Math.max(VIEWPORT_PADDING, viewportWidth - effectivePanelWidth - VIEWPORT_PADDING)
      );

      const maxHeight = Math.max(156, lowerViewportBoundary - top - VIEWPORT_PADDING);

      setPanelPosition({
        top,
        left: clampedLeft,
        maxHeight,
        placement: shouldOpenAbove ? 'top' : 'bottom',
      });
    }

    function queuePositionUpdate() {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(updatePosition);
    }

    function handleScroll() {
      onOpenChange?.(false);
    }

    queuePositionUpdate();
    timeoutRef.current = window.setTimeout(queuePositionUpdate, 0);

    window.addEventListener('resize', queuePositionUpdate);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.clearTimeout(timeoutRef.current);
      window.removeEventListener('resize', queuePositionUpdate);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [anchorOffsetX, maxPanelWidth, onOpenChange, open, panelWidth]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handlePointerDown(event) {
      const target = event.target;
      if (
        rootRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }

      onOpenChange?.(false);
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onOpenChange?.(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, {
      passive: true,
    });
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onOpenChange]);

  const panelClassName = [
    styles.popupPanel,
    panelPosition ? styles.popupPanelVisible : '',
  ].filter(Boolean).join(' ');

  const panelVars = {
    '--log-info-popup-top': `${panelPosition?.top ?? -9999}px`,
    '--log-info-popup-left': `${panelPosition?.left ?? -9999}px`,
    '--log-info-popup-origin': panelPosition?.placement === 'top' ? 'bottom left' : 'top left',
    '--log-info-popup-width': typeof panelWidth === 'number' ? `${panelWidth}px` : panelWidth,
    '--log-info-popup-max-width': typeof maxPanelWidth === 'number' ? `${maxPanelWidth}px` : maxPanelWidth,
    '--log-info-popup-max-height': `${panelPosition?.maxHeight ?? 224}px`,
  };

  const triggerInnerClassName = [styles.triggerInnerWrap, triggerClassName].filter(Boolean).join(' ');

  return (
    <span ref={rootRef} className={styles.triggerWrap}>
      <span
        ref={triggerRef}
        className={triggerInnerClassName}
        onClick={() => onOpenChange?.(!open)}
      >
        {children}
      </span>

      {open
        ? createPortal(
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="false"
              aria-label={title ? `${title} details` : 'Food details'}
              className={panelClassName}
              style={panelVars}
            >
              <div className={styles.heroWrap}>{hero}</div>
              {detailSummary ? <div className={styles.detailSummary}>{detailSummary}</div> : null}
            </div>,
            document.body
          )
        : null}
    </span>
  );
}

function estimatePanelHeight() {
  return 224;
}

function estimatePanelWidth(panelWidth, maxPanelWidth) {
  return Number(panelWidth) || maxPanelWidth || 336;
}

function getLowerViewportBoundary(viewportHeight) {
  const bottomNav = document.querySelector('nav[aria-label="Bottom navigation"]');
  const bottomNavTop = bottomNav?.getBoundingClientRect?.().top;

  if (Number.isFinite(bottomNavTop)) {
    return Math.max(VIEWPORT_PADDING, bottomNavTop - VIEWPORT_PADDING);
  }

  return Math.max(
    VIEWPORT_PADDING,
    viewportHeight - FALLBACK_BOTTOM_CLEARANCE
  );
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
