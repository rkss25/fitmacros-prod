import { appIcons } from './appIcons';
import styles from './ConnectedMenu.module.css';

export const CONNECTED_MENU_VARIANTS = Object.freeze({
  action: 'action',
  more: 'more',
});

export const CONNECTED_MENU_ACTIVE_VARIANTS = Object.freeze({
  primary: 'primary',
  secondary: 'secondary',
});

export const CONNECTED_MENU_ACTION_PANEL_WIDTH_PX = 196;
export const CONNECTED_MENU_MORE_PANEL_WIDTH_PX = 330;

const VALID_VARIANTS = new Set(Object.values(CONNECTED_MENU_VARIANTS));
const VALID_ACTIVE_VARIANTS = new Set(Object.values(CONNECTED_MENU_ACTIVE_VARIANTS));
const VALID_PLACEMENTS = new Set(['top', 'bottom']);

export function normalizeConnectedMenuVariant(variant) {
  return VALID_VARIANTS.has(variant) ? variant : CONNECTED_MENU_VARIANTS.action;
}

export function normalizeConnectedMenuActiveVariant(activeVariant) {
  return VALID_ACTIVE_VARIANTS.has(activeVariant)
    ? activeVariant
    : CONNECTED_MENU_ACTIVE_VARIANTS.secondary;
}

export function normalizeConnectedMenuPlacement(placement) {
  return VALID_PLACEMENTS.has(placement) ? placement : 'bottom';
}

export function getConnectedMenuTriggerProps({
  open = false,
  variant = CONNECTED_MENU_VARIANTS.action,
  activeVariant = CONNECTED_MENU_ACTIVE_VARIANTS.secondary,
  placement = 'bottom',
  popup = 'menu',
  activeIcon = appIcons.actions.close,
  surface = open ? 'always' : 'hover',
} = {}) {
  const resolvedVariant = normalizeConnectedMenuVariant(variant);
  const resolvedActiveVariant = normalizeConnectedMenuActiveVariant(activeVariant);
  const resolvedPlacement = normalizeConnectedMenuPlacement(placement);

  return {
    'aria-haspopup': popup,
    'aria-expanded': open,
    'data-connected-menu-trigger': 'true',
    'data-connected-menu-variant': resolvedVariant,
    'data-connected-menu-active-variant': resolvedActiveVariant,
    'data-connected-menu-placement': resolvedPlacement,
    'data-connected-menu-open': open ? 'true' : 'false',
    active: open,
    activeIcon,
    noPressEffect: false,
    surface,
  };
}

export function getConnectedMenuPanelAttributes({
  variant = CONNECTED_MENU_VARIANTS.action,
  placement = 'bottom',
} = {}) {
  return {
    'data-connected-menu': 'true',
    'data-connected-menu-variant': normalizeConnectedMenuVariant(variant),
    'data-connected-menu-placement': normalizeConnectedMenuPlacement(placement),
  };
}

export function getConnectedMenuPanelClassName({
  variant = CONNECTED_MENU_VARIANTS.action,
  placement = 'bottom',
  className = '',
} = {}) {
  const resolvedVariant = normalizeConnectedMenuVariant(variant);
  const resolvedPlacement = normalizeConnectedMenuPlacement(placement);

  return [
    styles.panel,
    resolvedVariant === CONNECTED_MENU_VARIANTS.more ? styles.more : styles.action,
    resolvedPlacement === 'top' ? styles.top : styles.bottom,
    className,
  ].filter(Boolean).join(' ');
}

export function getConnectedMenuPanelStyle({
  originX,
  originY,
  triggerWidth,
  triggerHeight,
  triggerGap,
  enterY,
  exitY,
  style = {},
} = {}) {
  const nextStyle = {
    ...style,
  };

  assignCssLength(nextStyle, '--fm-menu-panel-enter-y', enterY);
  assignCssLength(nextStyle, '--fm-menu-panel-exit-y', exitY);
  assignCssLength(nextStyle, '--connected-menu-origin-x', originX);
  assignCssLength(nextStyle, '--connected-menu-origin-y', originY);
  assignCssLength(nextStyle, '--connected-menu-trigger-width', triggerWidth);
  assignCssLength(nextStyle, '--connected-menu-trigger-height', triggerHeight);
  assignCssLength(nextStyle, '--connected-menu-trigger-gap', triggerGap);

  return nextStyle;
}

function assignCssLength(style, key, value) {
  if (value === undefined || value === null || value === '') {
    return;
  }

  style[key] = typeof value === 'number' ? `${Math.round(value)}px` : value;
}
