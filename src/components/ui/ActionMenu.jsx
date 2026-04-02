import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Menu } from 'lucide-react';
import { typography } from '../../styles/typography';
import IconButton from './IconButton';
import {
  compactActionDividerStyle,
  compactActionMenuConfig,
} from './sharedButtonStyles';

const MENU_GAP = 6;
const VIEWPORT_PADDING = 8;
const FALLBACK_BOTTOM_CLEARANCE = 88;

export default function ActionMenu({
  items = [],
  open = false,
  onOpenChange,
  triggerTitle = 'Open actions',
  triggerIcon: TriggerIcon = Menu,
  disabled = false,
  panelWidth = 216,
  align = 'right',
  renderTrigger,
}) {
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const frameRef = useRef(0);
  const timeoutRef = useRef(0);
  const itemRefs = useRef([]);
  const [panelPosition, setPanelPosition] = useState(null);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const enabledItems = items.filter((item) => !item.disabled);

  // Focus first item when menu opens
  useEffect(() => {
    if (open && panelPosition) {
      setFocusedIndex(0);
      const firstRef = itemRefs.current[0];
      if (firstRef) {
        requestAnimationFrame(() => firstRef.focus());
      }
    } else if (!open) {
      setFocusedIndex(-1);
    }
  }, [open, panelPosition]);

  const handleMenuKeyDown = useCallback(
    (event) => {
      const actionableItems = items.filter((item) => !item.disabled);

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        const next = focusedIndex < actionableItems.length - 1 ? focusedIndex + 1 : 0;
        setFocusedIndex(next);
        itemRefs.current[next]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const prev = focusedIndex > 0 ? focusedIndex - 1 : actionableItems.length - 1;
        setFocusedIndex(prev);
        itemRefs.current[prev]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        setFocusedIndex(0);
        itemRefs.current[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        const last = actionableItems.length - 1;
        setFocusedIndex(last);
        itemRefs.current[last]?.focus();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        onOpenChange?.(false);
        triggerRef.current?.querySelector('button')?.focus();
      } else if (event.key === 'Tab') {
        onOpenChange?.(false);
      }
    },
    [focusedIndex, items, onOpenChange]
  );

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
      const panelHeight =
        panelRef.current?.getBoundingClientRect().height ||
        panelRef.current?.offsetHeight ||
        estimatePanelHeight(items.length);
      const nextBelowTop = rect.bottom + MENU_GAP;
      const nextAboveTop = rect.top - panelHeight - MENU_GAP;
      const shouldOpenAbove =
        nextBelowTop + panelHeight > lowerViewportBoundary;

      const top = shouldOpenAbove
        ? Math.max(VIEWPORT_PADDING, nextAboveTop)
        : Math.min(
            nextBelowTop,
            Math.max(VIEWPORT_PADDING, lowerViewportBoundary - panelHeight)
          );

      const preferredLeft =
        align === 'left' ? rect.left : rect.right - panelWidth;
      const clampedLeft = clamp(
        preferredLeft,
        VIEWPORT_PADDING,
        Math.max(
          VIEWPORT_PADDING,
          viewportWidth - panelWidth - VIEWPORT_PADDING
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
  }, [align, items.length, open, panelWidth]);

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
        triggerRef.current?.querySelector('button')?.focus();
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
    <div ref={rootRef} style={menuWrapStyle}>
      <span ref={triggerRef} style={triggerWrapStyle}>
        {typeof renderTrigger === 'function' ? (
          renderTrigger({
            open,
            disabled,
            title: triggerTitle,
            toggle: () => onOpenChange?.(!open),
          })
        ) : (
          <IconButton
            icon={TriggerIcon}
            onClick={() => onOpenChange?.(!open)}
            disabled={disabled}
            active={open}
            title={triggerTitle}
            aria-haspopup="menu"
            aria-expanded={open}
            size={compactActionMenuConfig.triggerIconSize}
            strokeWidth={compactActionMenuConfig.triggerStrokeWidth}
            noPressEffect
            variant="plain"
            style={triggerStyle}
          />
        )}
      </span>

      {open
        ? createPortal(
            <div
              ref={panelRef}
              role="menu"
              aria-label={triggerTitle}
              onKeyDown={handleMenuKeyDown}
              style={{
                ...menuPanelStyle,
                width: panelWidth,
                visibility: panelPosition ? 'visible' : 'hidden',
                top: panelPosition?.top ?? -9999,
                left: panelPosition?.left ?? -9999,
                transformOrigin:
                  panelPosition?.placement === 'top'
                    ? 'bottom right'
                    : 'top right',
              }}
            >
              {items.map((item, index) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.key || item.label}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={focusedIndex === index ? 0 : -1}
                    onClick={() => {
                      onOpenChange?.(false);
                      item.onSelect?.();
                      triggerRef.current?.querySelector('button')?.focus();
                    }}
                    disabled={disabled || item.disabled}
                    style={{
                      ...menuItemStyle,
                      ...(index > 0 ? menuItemDividerStyle : null),
                      ...(item.tone === 'danger' ? menuItemDangerStyle : null),
                      ...(disabled || item.disabled
                        ? menuItemDisabledStyle
                        : null),
                    }}
                  >
                    <div style={menuItemIconStyle} aria-hidden="true">
                      <Icon
                        size={compactActionMenuConfig.itemIconSize}
                        strokeWidth={2.05}
                      />
                    </div>

                    <div style={menuItemCopyStyle}>
                      <div style={menuItemLabelStyle}>{item.label}</div>
                      {item.description ? (
                        <div style={menuItemDescriptionStyle}>
                          {item.description}
                        </div>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>,
            document.body
          )
        : null}
    </div>
  );
}

function estimatePanelHeight(itemCount) {
  if (!itemCount) {
    return 0;
  }

  const estimatedItemHeight = 42;
  const estimatedPadding = 8;
  return itemCount * estimatedItemHeight + estimatedPadding;
}

function getLowerViewportBoundary(viewportHeight) {
  const bottomNav = document.querySelector('nav[aria-label="Main navigation"]');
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

const menuWrapStyle = {
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
};

const triggerWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
};

const triggerStyle = {
  width: compactActionMenuConfig.triggerButtonSize,
  height: compactActionMenuConfig.triggerButtonSize,
  minWidth: compactActionMenuConfig.triggerButtonSize,
  minHeight: compactActionMenuConfig.triggerButtonSize,
  color: 'var(--type-color-button)',
};

const menuPanelStyle = {
  position: 'fixed',
  padding: '4px 8px',
  borderRadius: 'var(--radius-md)',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'color-mix(in srgb, var(--divider) 92%, transparent)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 98%, transparent) 0%, var(--surface) 100%)',
  boxShadow: '0 18px 38px rgba(0, 0, 0, 0.28)',
  display: 'grid',
  zIndex: 999,
};

const menuItemStyle = {
  width: '100%',
  padding: '7px 0',
  display: 'grid',
  gridTemplateColumns: `${compactActionMenuConfig.itemIconWrapSize}px minmax(0, 1fr)`,
  gap: 10,
  alignItems: 'start',
  border: 'none',
  background: 'transparent',
  color: 'var(--type-color-body)',
  textAlign: 'left',
  cursor: 'pointer',
};

const menuItemDividerStyle = {
  borderTopWidth: 1,
  borderTopStyle: 'solid',
  borderTopColor: compactActionDividerStyle.background,
};

const menuItemDangerStyle = {
  color: 'var(--danger)',
};

const menuItemDisabledStyle = {
  opacity: 0.5,
  cursor: 'not-allowed',
};

const menuItemIconStyle = {
  width: compactActionMenuConfig.itemIconWrapSize,
  height: compactActionMenuConfig.itemIconWrapSize,
  display: 'grid',
  placeItems: 'center',
};

const menuItemCopyStyle = {
  display: 'grid',
  gap: 2,
  minWidth: 0,
};

const menuItemLabelStyle = {
  ...typography.control,
};

const menuItemDescriptionStyle = {
  ...typography.helper,
};

// FILE: /src/components/ui/ActionMenu.jsx
