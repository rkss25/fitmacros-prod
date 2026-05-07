import { cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';

import styles from './LogInfoPopup.module.css';

const POPUP_GAP = 6;
const VIEWPORT_PADDING = 8;
const FALLBACK_BOTTOM_CLEARANCE = 88;

export default function LogInfoPopup({
  open = false,
  onOpenChange,
  title = '',
  categoryMeta = '',
  nutritionLine = '',
  stackedBar = null,
  panelWidth = 'auto',
  maxPanelWidth = 420,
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
      const panelHeight = panelRect?.height || panelRef.current?.offsetHeight || estimatePanelHeight(Boolean(categoryMeta), Boolean(stackedBar));
      const effectivePanelWidth =
        panelRect?.width ||
        panelRef.current?.offsetWidth ||
        estimatePanelWidth(panelWidth, maxPanelWidth);
      const nextBelowTop = rect.bottom + POPUP_GAP;
      const nextAboveTop = rect.top - panelHeight - POPUP_GAP;
      const shouldOpenAbove =
        nextBelowTop + panelHeight > lowerViewportBoundary;

      const top = shouldOpenAbove
        ? Math.max(VIEWPORT_PADDING, nextAboveTop)
        : Math.min(
            nextBelowTop,
            Math.max(VIEWPORT_PADDING, lowerViewportBoundary - panelHeight)
          );

      const preferredLeft = rect.left;
      const clampedLeft = clamp(
        preferredLeft,
        VIEWPORT_PADDING,
        Math.max(
          VIEWPORT_PADDING,
          viewportWidth - effectivePanelWidth - VIEWPORT_PADDING
        )
      );

      setPanelPosition({
        top,
        left: clampedLeft,
        placement: shouldOpenAbove ? 'top' : 'bottom',
      });
    }

    function queuePositionUpdate() {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(updatePosition);
    }

    queuePositionUpdate();
    timeoutRef.current = window.setTimeout(queuePositionUpdate, 0);

    window.addEventListener('resize', queuePositionUpdate);
    window.addEventListener('scroll', queuePositionUpdate, true);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.clearTimeout(timeoutRef.current);
      window.removeEventListener('resize', queuePositionUpdate);
      window.removeEventListener('scroll', queuePositionUpdate, true);
    };
  }, [categoryMeta, maxPanelWidth, open, panelWidth, stackedBar]);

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
    panelWidth === 'auto' ? styles.popupPanelAuto : styles.popupPanelFixed,
    panelPosition ? styles.popupPanelVisible : '',
  ].filter(Boolean).join(' ');

  const panelVars = {
    '--log-info-popup-top': `${panelPosition?.top ?? -9999}px`,
    '--log-info-popup-left': `${panelPosition?.left ?? -9999}px`,
    '--log-info-popup-origin': panelPosition?.placement === 'top' ? 'bottom left' : 'top left',
    ...(panelWidth === 'auto'
      ? {}
      : {
          '--log-info-popup-width': typeof panelWidth === 'number' ? `${panelWidth}px` : panelWidth,
          '--log-info-popup-max-width': typeof maxPanelWidth === 'number' ? `${maxPanelWidth}px` : maxPanelWidth,
        }),
  };

  return (
    <span ref={rootRef} className={styles.triggerWrap}>
      <span
        ref={triggerRef}
        className={styles.triggerInnerWrap}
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
              aria-label={title ? `${title} details` : 'Food log details'}
              className={panelClassName}
              style={panelVars}
            >
              <div className={styles.popupHeader}>
                <span className={styles.popupHeaderIconWrap}>
                  <Info size={12} strokeWidth={2.1} />
                </span>
                <span className={styles.popupHeaderLabel}>Food details</span>
              </div>

              <div className={styles.popupTitle}>{title || 'Untitled Entry'}</div>

              {categoryMeta ? (
                <div className={styles.popupCategory}>{categoryMeta}</div>
              ) : null}

              {stackedBar ? (
                <div className={styles.popupBarWrap}>
                  {isValidElement(stackedBar)
                    ? cloneElement(stackedBar, { style: { width: '100%', display: 'block', ...(stackedBar.props?.style || {}) } })
                    : stackedBar}
                </div>
              ) : null}

              {nutritionLine ? (
                <div className={styles.popupNutrition}>{nutritionLine}</div>
              ) : null}
            </div>,
            document.body
          )
        : null}
    </span>
  );
}

function estimatePanelHeight(hasCategoryMeta, hasStackedBar) {
  return hasStackedBar ? 124 : hasCategoryMeta ? 104 : 86;
}

function estimatePanelWidth(panelWidth, maxPanelWidth) {
  if (panelWidth !== 'auto') {
    return Number(panelWidth) || maxPanelWidth || 232;
  }
  return maxPanelWidth || 420;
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
