import { cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';
import { typography } from '../../styles/typography';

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
      frameRef.current = window.requestAnimationFrame(() => {
        updatePosition();
        cancelAnimationFrame(frameRef.current);
        frameRef.current = window.requestAnimationFrame(updatePosition);
      });
    }

    queuePositionUpdate();
    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(updatePosition, 0);

    const resizeObserver =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => {
            queuePositionUpdate();
          })
        : null;

    if (resizeObserver && panelRef.current) {
      resizeObserver.observe(panelRef.current);
    }

    window.addEventListener('resize', queuePositionUpdate);
    window.addEventListener('scroll', queuePositionUpdate, true);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.clearTimeout(timeoutRef.current);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', queuePositionUpdate);
      window.removeEventListener('scroll', queuePositionUpdate, true);
    };
  }, [categoryMeta, maxPanelWidth, nutritionLine, open, panelWidth, stackedBar, title]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handlePointerDown(event) {
      const target = event.target;

      if (rootRef.current?.contains(target)) {
        return;
      }

      if (panelRef.current?.contains(target)) {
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

  return (
    <span ref={rootRef} style={triggerWrapStyle}>
      <span
        ref={triggerRef}
        style={triggerInnerWrapStyle}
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
              style={{
                ...popupPanelStyle,
                ...(panelWidth === 'auto'
                  ? popupAutoWidthStyle
                  : { width: panelWidth, maxWidth: maxPanelWidth }),
                visibility: panelPosition ? 'visible' : 'hidden',
                top: panelPosition?.top ?? -9999,
                left: panelPosition?.left ?? -9999,
                transformOrigin:
                  panelPosition?.placement === 'top'
                    ? 'bottom left'
                    : 'top left',
              }}
            >
              <div style={popupHeaderStyle}>
                <span style={popupHeaderIconWrapStyle}>
                  <Info size={12} strokeWidth={2.1} />
                </span>
                <span style={popupHeaderLabelStyle}>Food details</span>
              </div>

              <div style={popupTitleStyle}>{title || 'Untitled Entry'}</div>

              {categoryMeta ? (
                <div style={popupCategoryStyle}>{categoryMeta}</div>
              ) : null}

              {stackedBar ? (
                <div style={popupBarWrapStyle}>
                  {isValidElement(stackedBar)
                    ? cloneElement(stackedBar, { style: { width: '100%', display: 'block', ...(stackedBar.props?.style || {}) } })
                    : stackedBar}
                </div>
              ) : null}

              {nutritionLine ? (
                <div style={popupNutritionStyle}>{nutritionLine}</div>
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

const triggerWrapStyle = {
  display: 'inline-flex',
  minWidth: 0,
};

const triggerInnerWrapStyle = {
  display: 'inline-flex',
  minWidth: 0,
};

const popupPanelStyle = {
  position: 'fixed',
  padding: '8px 10px',
  borderRadius: 'var(--radius-md)',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'color-mix(in srgb, var(--divider) 92%, transparent)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 98%, transparent) 0%, var(--surface) 100%)',
  boxShadow: '0 18px 38px rgba(0, 0, 0, 0.28)',
  display: 'grid',
  gap: 4,
  zIndex: 999,
};

const popupHeaderStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  color: 'var(--text-muted)',
};

const popupHeaderIconWrapStyle = {
  width: 14,
  height: 14,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const popupHeaderLabelStyle = {
  ...typography.helper,
};

const popupTitleStyle = {
  ...typography.control,
  minWidth: 0,
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const popupCategoryStyle = {
  ...typography.rowMeta,
  color: 'var(--text-muted)',
  whiteSpace: 'nowrap',
};

const popupNutritionStyle = {
  ...typography.rowMeta,
  color: 'var(--type-color-body)',
  whiteSpace: 'nowrap',
};

const popupAutoWidthStyle = {
  width: 'max-content',
  maxWidth: 'min(calc(100vw - 16px), 420px)',
};

const popupBarWrapStyle = {
  width: '100%',
  display: 'block',
};
