import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { appIcons } from './appIcons';
import PremiumLockBadge from '../premium/PremiumLockBadge';
import IconButton from './IconButton';
import TapFeedbackButton from './TapFeedbackButton';
import {
  CONNECTED_MENU_ACTION_PANEL_WIDTH_PX,
  CONNECTED_MENU_ACTIVE_VARIANTS,
  CONNECTED_MENU_VARIANTS,
  getConnectedMenuPanelAttributes,
  getConnectedMenuPanelClassName,
  getConnectedMenuPanelStyle,
  getConnectedMenuTriggerProps,
} from './ConnectedMenu';
import { getMenuPanelMotionClassName } from './menuPanelMotion';
import { compactActionMenuConfig } from './sharedButtonStyles';
import useMenuPresence from './useMenuPresence';
import styles from './ActionMenu.module.css';

const VIEWPORT_PADDING = 8;
const FALLBACK_BOTTOM_CLEARANCE = 88;
const ACTION_MENU_PANEL_WIDTH = CONNECTED_MENU_ACTION_PANEL_WIDTH_PX;
const ACTION_MENU_TRIGGER_GAP = 8;
const ACTION_MENU_MIN_USABLE_BELOW_SPACE = 112;
const ACTION_MENU_PANEL_VERTICAL_PADDING = 16;

function scheduleFrame(callback) {
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    return window.requestAnimationFrame(callback);
  }

  return window.setTimeout(callback, 0);
}

function cancelFrame(frameId) {
  if (!frameId) {
    return;
  }

  if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(frameId);
    return;
  }

  window.clearTimeout(frameId);
}

export default function ActionMenu({
  items = [],
  open = false,
  onOpenChange,
  triggerTitle = 'Open actions',
  triggerIcon: TriggerIcon = appIcons.actions.menu,
  activeIcon = appIcons.actions.close,
  disabled = false,
  align = 'right',
  renderTrigger,
  menuVariant = CONNECTED_MENU_ACTIVE_VARIANTS.secondary,
  motion = 'none',
}) {
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const frameRef = useRef(0);
  const timeoutRef = useRef(0);
  const itemRefs = useRef([]);
  const menuPresence = useMenuPresence(
    open,
    motion === 'none' ? 0 : undefined
  );
  const menuPresent = motion === 'none' ? open : menuPresence.isPresent;
  const motionState = motion === 'none' ? (open ? 'entered' : 'exited') : menuPresence.motionState;
  const isExiting = motion === 'none' ? false : menuPresence.isExiting;
  const [panelPosition, setPanelPosition] = useState(null);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const enabledItems = items.filter((item) => !item.disabled);
  const connectedTriggerProps = getConnectedMenuTriggerProps({
    open,
    variant: CONNECTED_MENU_VARIANTS.action,
    activeVariant: menuVariant,
    placement: panelPosition?.placement || 'bottom',
    popup: 'menu',
    activeIcon,
    surface: open ? 'always' : 'hover',
  });

  const closeMenu = useCallback(() => {
    setPanelPosition(null);
    onOpenChange?.(false);
  }, [onOpenChange]);

  const toggleMenu = useCallback(() => {
    setPanelPosition(null);
    onOpenChange?.(!open);
  }, [onOpenChange, open]);

  // Focus first item when menu opens
  useEffect(() => {
    if (open && panelPosition) {
      setFocusedIndex(0);
      const firstRef = itemRefs.current[0];
      if (firstRef) {
        scheduleFrame(() => firstRef.focus());
      }
    } else if (!open) {
      setFocusedIndex(-1);
      setPanelPosition(null);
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
        closeMenu();
        triggerRef.current?.querySelector('button')?.focus();
      } else if (event.key === 'Tab') {
        closeMenu();
      }
    },
    [closeMenu, focusedIndex, items]
  );

  useLayoutEffect(() => {
    if (!menuPresent || !triggerRef.current) {
      setPanelPosition(null);
      return undefined;
    }

    function updatePosition() {
      const rect = getTriggerShapeRect(triggerRef.current);
      if (!rect) {
        return;
      }

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const lowerViewportBoundary = getLowerViewportBoundary(viewportHeight);
      const panelHeight = getPanelNaturalHeight(panelRef.current, items);
      const spaceBelow = Math.max(0, lowerViewportBoundary - rect.bottom);
      const spaceAbove = Math.max(0, rect.top - VIEWPORT_PADDING);
      const placement = resolvePanelPlacement({
        panelHeight,
        spaceAbove,
        spaceBelow,
      });
      const availableHeight = placement === 'top'
        ? Math.max(1, spaceAbove - ACTION_MENU_TRIGGER_GAP)
        : Math.max(1, spaceBelow - ACTION_MENU_TRIGGER_GAP);
      const maxHeight = Math.max(1, availableHeight);
      const visiblePanelHeight = Math.min(panelHeight, maxHeight);
      const unclampedTop = placement === 'top'
        ? rect.top - visiblePanelHeight - ACTION_MENU_TRIGGER_GAP
        : rect.bottom + ACTION_MENU_TRIGGER_GAP;
      const top = Math.round(clamp(
        unclampedTop,
        VIEWPORT_PADDING,
        Math.max(VIEWPORT_PADDING, lowerViewportBoundary - visiblePanelHeight)
      ));

      const preferredLeft =
        align === 'center'
          ? rect.left + rect.width / 2 - ACTION_MENU_PANEL_WIDTH / 2
          : align === 'left'
            ? rect.left
            : rect.right - ACTION_MENU_PANEL_WIDTH;
      const clampedLeft = Math.round(clamp(
        preferredLeft,
        VIEWPORT_PADDING,
        Math.max(
          VIEWPORT_PADDING,
          viewportWidth - ACTION_MENU_PANEL_WIDTH - VIEWPORT_PADDING
        )
      ));
      const originX = clamp(
        rect.left + rect.width / 2 - clampedLeft,
        16,
        ACTION_MENU_PANEL_WIDTH - 16
      );

      const originY = placement === 'top'
        ? Math.max(16, visiblePanelHeight)
        : 0;

      setPanelPosition({
        top,
        left: clampedLeft,
        maxHeight,
        originX,
        originY,
        placement,
        triggerWidth: rect.width,
        triggerHeight: rect.height,
      });
    }

    function queuePositionUpdate() {
      cancelFrame(frameRef.current);
      frameRef.current = scheduleFrame(() => {
        updatePosition();
      });
    }

    // Keep newly opened menus hidden until the current trigger geometry has been
    // measured. This prevents a stale previous placement from flashing first
    // (for example a bottom placement briefly appearing before a top placement).
    setPanelPosition(null);
    updatePosition();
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
      cancelFrame(frameRef.current);
      window.clearTimeout(timeoutRef.current);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', queuePositionUpdate);
      window.removeEventListener('scroll', queuePositionUpdate, true);
    };
  }, [align, items, menuPresent]);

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

      closeMenu();
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        closeMenu();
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
  }, [closeMenu, open]);

  const panelReady = Boolean(open && panelPosition);

  return (
    <div ref={rootRef} className={styles.menuWrap}>
      <span ref={triggerRef} className={styles.triggerWrap} data-menu-open={open ? 'true' : 'false'}>
        {typeof renderTrigger === 'function' ? (
          renderTrigger({
            open,
            disabled,
            title: triggerTitle,
            toggle: toggleMenu,
            triggerProps: connectedTriggerProps,
          })
        ) : (
          <IconButton
            icon={TriggerIcon}
            onClick={toggleMenu}
            disabled={disabled}
            title={triggerTitle}
            {...connectedTriggerProps}
            size={compactActionMenuConfig.triggerIconSize}
            strokeWidth={compactActionMenuConfig.triggerStrokeWidth}
            variant="plain"
            style={triggerButtonVars}
          />
        )}
      </span>

      {menuPresent
        ? createPortal(
            <div
              ref={panelRef}
              role="menu"
              aria-label={triggerTitle}
              onKeyDown={handleMenuKeyDown}
              aria-hidden={open ? undefined : true}
              className={getConnectedMenuPanelClassName({
                variant: CONNECTED_MENU_VARIANTS.action,
                placement: panelPosition?.placement || 'bottom',
                className: [
                  styles.panel,
                  panelReady ? styles.panelReady : '',
                  getMenuPanelMotionClassName({ isExiting, motion }),
                ].filter(Boolean).join(' '),
              })}
              {...getConnectedMenuPanelAttributes({
                variant: CONNECTED_MENU_VARIANTS.action,
                placement: panelPosition?.placement || 'bottom',
              })}
              data-menu-motion={motionState}
              data-menu-placement={panelPosition?.placement || 'bottom'}
              style={getConnectedMenuPanelStyle({
                originX: panelPosition?.originX ?? ACTION_MENU_PANEL_WIDTH - 18,
                originY: panelPosition?.originY ?? 0,
                triggerWidth: panelPosition?.triggerWidth ?? compactActionMenuConfig.triggerButtonSize,
                triggerHeight: panelPosition?.triggerHeight ?? compactActionMenuConfig.triggerButtonSize,
                triggerGap: ACTION_MENU_TRIGGER_GAP,
                style: {
                  '--action-menu-panel-width': `${ACTION_MENU_PANEL_WIDTH}px`,
                  '--action-menu-visibility': panelReady ? 'visible' : 'hidden',
                  '--action-menu-top': `${panelPosition?.top ?? -9999}px`,
                  '--action-menu-left': `${panelPosition?.left ?? -9999}px`,
                  '--action-menu-max-height': `${Math.round(panelPosition?.maxHeight ?? 1)}px`,
                  '--action-menu-trigger-width': `${Math.round(panelPosition?.triggerWidth ?? compactActionMenuConfig.triggerButtonSize)}px`,
                  '--action-menu-trigger-height': `${Math.round(panelPosition?.triggerHeight ?? compactActionMenuConfig.triggerButtonSize)}px`,
                  '--action-menu-transform-origin': `${Math.round(panelPosition?.originX ?? ACTION_MENU_PANEL_WIDTH - 18)}px ${Math.round(panelPosition?.originY ?? 0)}px`,
                },
              })}
            >
              <div className={styles.list}>
              {items.map((item, index) => {
                const Icon = item.hideIcon ? null : item.icon;
                const ActiveIcon = item.activeIndicatorIcon || appIcons.actions.clear;

                return (
                  <TapFeedbackButton
                    key={item.key || item.label}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={focusedIndex === index ? 0 : -1}
                    onClick={() => {
                      closeMenu();
                      item.onSelect?.();
                      triggerRef.current?.querySelector('button')?.blur?.();
                    }}
                    disabled={disabled || item.disabled}
                    noPressEffect
                    className={[
                      styles.item,
                      index > 0 ? styles.itemDivided : '',
                      item.hideIcon ? styles.itemNoIcon : '',
                      item.active ? styles.itemSelected : '',
                      item.tone === 'danger' ? styles.itemDanger : '',
                      disabled || item.disabled ? styles.itemDisabled : '',
                    ].filter(Boolean).join(' ')}
                  >
                    {Icon ? (
                      <div className={styles.itemIcon} aria-hidden="true">
                        <Icon
                          size={compactActionMenuConfig.itemIconSize}
                          strokeWidth={item.strokeWidth || 2.05}
                        />
                      </div>
                    ) : null}

                    <div className={styles.itemCopy}>
                      <div className={styles.itemLabel}>{item.label}</div>
                      {item.description ? (
                        <div className={styles.itemDescription}>
                          {item.description}
                        </div>
                      ) : null}
                    </div>
                    {item.premiumLocked ? (
                      <PremiumLockBadge className={styles.itemLockBadge} />
                    ) : item.active ? (
                      <span className={styles.itemActiveIndicator} aria-hidden="true">
                        <ActiveIcon size={12} strokeWidth={2.4} />
                      </span>
                    ) : (
                      <span className={styles.itemMetaPlaceholder} aria-hidden="true" />
                    )}
                  </TapFeedbackButton>
                );
              })}
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}

function getTriggerShapeRect(triggerNode) {
  const stableRect = toFiniteRect(triggerNode?.getBoundingClientRect?.());

  if (stableRect && stableRect.width > 0 && stableRect.height > 0) {
    return stableRect;
  }

  return toFiniteRect(triggerNode?.querySelector?.('button')?.getBoundingClientRect?.());
}

function toFiniteRect(rect) {
  if (!rect || !Number.isFinite(rect.top) || !Number.isFinite(rect.bottom)) {
    return null;
  }

  return rect;
}

function getPanelNaturalHeight(panelNode, items) {
  const measuredListHeight = Number(panelNode?.firstElementChild?.scrollHeight || 0);

  if (Number.isFinite(measuredListHeight) && measuredListHeight > 0) {
    return Math.ceil(measuredListHeight + ACTION_MENU_PANEL_VERTICAL_PADDING);
  }

  const scrollHeight = Number(panelNode?.scrollHeight || 0);

  if (Number.isFinite(scrollHeight) && scrollHeight > 0) {
    return Math.ceil(scrollHeight);
  }

  return estimatePanelHeight(items);
}

function resolvePanelPlacement({ panelHeight, spaceAbove, spaceBelow }) {
  if (spaceBelow >= panelHeight) {
    return 'bottom';
  }

  if (spaceAbove >= panelHeight) {
    return 'top';
  }

  if (spaceBelow >= ACTION_MENU_MIN_USABLE_BELOW_SPACE && spaceBelow >= spaceAbove) {
    return 'bottom';
  }

  return spaceAbove > spaceBelow ? 'top' : 'bottom';
}

function estimatePanelHeight(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }

  const panelPadding = 32;
  const itemGap = Math.max(0, items.length - 1) * 2;
  const itemHeights = items.reduce((total, item) => {
    if (item?.description) return total + 56;
    return total + 36;
  }, 0);

  return panelPadding + itemGap + itemHeights;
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

const triggerButtonVars = {
  width: compactActionMenuConfig.triggerButtonSize,
  height: compactActionMenuConfig.triggerButtonSize,
  minWidth: compactActionMenuConfig.triggerButtonSize,
  minHeight: compactActionMenuConfig.triggerButtonSize,
  color: 'var(--type-color-button)',
};
