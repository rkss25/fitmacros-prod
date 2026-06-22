import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { appIcons } from './appIcons';
import PremiumLockBadge from '../premium/PremiumLockBadge';
import CompactClearButton from './CompactClearButton';
import IconButton from './IconButton';
import { compactActionMenuConfig } from './sharedButtonStyles';
import styles from './ActionMenu.module.css';

const MENU_GAP = 6;
const VIEWPORT_PADDING = 8;
const FALLBACK_BOTTOM_CLEARANCE = 88;

export default function ActionMenu({
  items = [],
  open = false,
  onOpenChange,
  triggerTitle = 'Open actions',
  triggerIcon: TriggerIcon = appIcons.actions.menu,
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
        align === 'center'
          ? rect.left + rect.width / 2 - panelWidth / 2
          : align === 'left'
            ? rect.left
            : rect.right - panelWidth;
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
    <div ref={rootRef} className={styles.menuWrap}>
      <span ref={triggerRef} className={styles.triggerWrap}>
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
            style={triggerButtonVars}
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
              className={styles.panel}
              style={{
                '--action-menu-panel-width': `${panelWidth}px`,
                '--action-menu-visibility': panelPosition ? 'visible' : 'hidden',
                '--action-menu-top': `${panelPosition?.top ?? -9999}px`,
                '--action-menu-left': `${panelPosition?.left ?? -9999}px`,
                '--action-menu-transform-origin': align === 'center'
                  ? panelPosition?.placement === 'top' ? 'bottom center' : 'top center'
                  : panelPosition?.placement === 'top' ? 'bottom right' : 'top right',
              }}
            >
              <div className={styles.list}>
              {items.map((item, index) => {
                const Icon = item.hideIcon ? null : item.icon;
                const hasTrailingAction = typeof item.trailingAction?.onSelect === 'function';
                const itemButton = (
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
                      triggerRef.current?.querySelector('button')?.blur?.();
                    }}
                    disabled={disabled || item.disabled}
                    className={[
                      styles.item,
                      !hasTrailingAction && index > 0 ? styles.itemDivided : '',
                      item.hideIcon ? styles.itemNoIcon : '',
                      hasTrailingAction ? styles.itemPlain : '',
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
                    ) : !hasTrailingAction ? (
                      <span className={styles.itemMetaPlaceholder} aria-hidden="true" />
                    ) : null}
                  </button>
                );

                if (!hasTrailingAction) {
                  return itemButton;
                }

                return (
                  <div
                    key={item.key || item.label}
                    className={[
                      styles.itemShell,
                      index > 0 ? styles.itemDivided : '',
                    ].filter(Boolean).join(' ')}
                  >
                    {itemButton}
                    <CompactClearButton
                      className={styles.itemTrailingAction}
                      title={item.trailingAction.title || `Clear ${item.label}`}
                      aria-label={item.trailingAction['aria-label'] || item.trailingAction.title || `Clear ${item.label}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onOpenChange?.(false);
                        item.trailingAction.onSelect();
                        triggerRef.current?.querySelector('button')?.blur?.();
                      }}
                      disabled={disabled || item.disabled}
                      size={12}
                      strokeWidth={2.25}
                    />
                  </div>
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

const triggerButtonVars = {
  width: compactActionMenuConfig.triggerButtonSize,
  height: compactActionMenuConfig.triggerButtonSize,
  minWidth: compactActionMenuConfig.triggerButtonSize,
  minHeight: compactActionMenuConfig.triggerButtonSize,
  color: 'var(--type-color-button)',
};
