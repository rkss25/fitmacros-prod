import { appIcons } from './appIcons';
import styles from './ConnectedMenu.module.css';

export const CONNECTED_MENU_VARIANTS = Object.freeze({
  action: 'action',
  more: 'more',
});

export const CONNECTED_MENU_ACTION_PANEL_WIDTH_PX = 196;
export const CONNECTED_MENU_MORE_PANEL_WIDTH_PX = 330;

const VALID_VARIANTS = new Set(Object.values(CONNECTED_MENU_VARIANTS));
const VALID_PLACEMENTS = new Set(['top', 'bottom']);

export function normalizeConnectedMenuVariant(variant) {
  return VALID_VARIANTS.has(variant) ? variant : CONNECTED_MENU_VARIANTS.action;
}

export function normalizeConnectedMenuPlacement(placement) {
  return VALID_PLACEMENTS.has(placement) ? placement : 'bottom';
}

export function getConnectedMenuTriggerProps({
  open = false,
  variant = CONNECTED_MENU_VARIANTS.action,
  placement = 'bottom',
  popup = 'menu',
  activeIcon = appIcons.actions.close,
  surface = open ? 'always' : 'hover',
} = {}) {
  const resolvedVariant = normalizeConnectedMenuVariant(variant);
  const resolvedPlacement = normalizeConnectedMenuPlacement(placement);

  return {
    'aria-haspopup': popup,
    'aria-expanded': open,
    'data-connected-menu-trigger': 'true',
    'data-connected-menu-variant': resolvedVariant,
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
  triggerGap = 0,
  enterY = '0px',
  exitY = '0px',
  style = {},
} = {}) {
  const nextStyle = {
    '--fm-menu-panel-enter-y': enterY,
    '--fm-menu-panel-exit-y': exitY,
    ...style,
  };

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
