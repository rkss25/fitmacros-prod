import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import TapFeedbackButton from './TapFeedbackButton';
import styles from './ValueInfoPopover.module.css';

const POPUP_GAP = 6;
const VIEWPORT_PADDING = 10;
const FALLBACK_BOTTOM_CLEARANCE = 88;

export default function ValueInfoPopover({
  enabled = false,
  label = '',
  value = '',
  children,
  className = '',
  panelWidth = 220,
  maxPanelWidth = 260,
}) {
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const frameRef = useRef(0);
  const [open, setOpen] = useState(false);
  const [panelPosition, setPanelPosition] = useState(null);

  useLayoutEffect(() => {
    if (!open || !enabled || !triggerRef.current) {
      setPanelPosition(null);
      return undefined;
    }

    function updatePosition() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const lowerViewportBoundary = getLowerViewportBoundary(viewportHeight);
      const panelRect = panelRef.current?.getBoundingClientRect();
      const panelHeight = panelRect?.height || panelRef.current?.offsetHeight || 92;
      const panelActualWidth = panelRect?.width || panelRef.current?.offsetWidth || resolvePanelWidth(panelWidth, maxPanelWidth);
      const nextBelowTop = rect.bottom + POPUP_GAP;
      const nextAboveTop = rect.top - panelHeight - POPUP_GAP;
      const shouldOpenAbove = nextBelowTop + panelHeight > lowerViewportBoundary;
      const top = shouldOpenAbove
        ? Math.max(VIEWPORT_PADDING, nextAboveTop)
        : Math.min(nextBelowTop, Math.max(VIEWPORT_PADDING, lowerViewportBoundary - panelHeight));
      const preferredLeft = rect.left + rect.width / 2 - panelActualWidth / 2;
      const left = clamp(
        preferredLeft,
        VIEWPORT_PADDING,
        Math.max(VIEWPORT_PADDING, viewportWidth - panelActualWidth - VIEWPORT_PADDING)
      );

      setPanelPosition({
        top,
        left,
        placement: shouldOpenAbove ? 'top' : 'bottom',
      });
    }

    function queueUpdate() {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(updatePosition);
    }

    function closeOnScroll() {
      setOpen(false);
    }

    queueUpdate();
    window.addEventListener('resize', queueUpdate);
    window.addEventListener('scroll', closeOnScroll, true);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', queueUpdate);
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [enabled, maxPanelWidth, open, panelWidth]);

  useEffect(() => {
    if (!open || !enabled) return undefined;

    function handlePointerDown(event) {
      const target = event.target;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, open]);

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  const panelVars = {
    '--value-info-popover-top': `${panelPosition?.top ?? -9999}px`,
    '--value-info-popover-left': `${panelPosition?.left ?? -9999}px`,
    '--value-info-popover-width': typeof panelWidth === 'number' ? `${panelWidth}px` : panelWidth,
    '--value-info-popover-max-width': typeof maxPanelWidth === 'number' ? `${maxPanelWidth}px` : maxPanelWidth,
    '--value-info-popover-origin': panelPosition?.placement === 'top' ? 'bottom center' : 'top center',
  };

  return (
    <>
      <TapFeedbackButton
        ref={triggerRef}
        className={[className, styles.trigger].filter(Boolean).join(' ')}
        onClick={() => setOpen((current) => !current)}
        aria-label={`${label}: ${value}`}
        title={`${label}: ${value}`}
      >
        {children}
      </TapFeedbackButton>
      {open
        ? createPortal(
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="false"
              aria-label={`${label} details`}
              className={[styles.panel, panelPosition ? styles.panelVisible : ''].filter(Boolean).join(' ')}
              style={panelVars}
            >
              <span className={styles.label}>{label}</span>
              <span className={styles.value}>{value}</span>
            </div>,
            document.body
          )
        : null}
    </>
  );
}

function resolvePanelWidth(panelWidth, maxPanelWidth) {
  return Number(panelWidth) || Number(maxPanelWidth) || 240;
}

function getLowerViewportBoundary(viewportHeight) {
  const bottomNav = document.querySelector('nav[aria-label="Bottom navigation"]');
  const bottomNavTop = bottomNav?.getBoundingClientRect?.().top;

  if (Number.isFinite(bottomNavTop)) {
    return Math.max(VIEWPORT_PADDING, bottomNavTop - VIEWPORT_PADDING);
  }

  return Math.max(VIEWPORT_PADDING, viewportHeight - FALLBACK_BOTTOM_CLEARANCE);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
