import './menuPanelMotion.css';

export const MENU_PANEL_MOTION_BASE_CLASS = 'fm-menu-panel-motion';
export const MENU_PANEL_MOTION_ENTER_CLASS = 'fm-menu-panel-entering';
export const MENU_PANEL_MOTION_EXIT_CLASS = 'fm-menu-panel-exiting';
export const MENU_PANEL_MOTION_PLAIN_CLASS = 'fm-menu-panel-plain';
export const MENU_PANEL_MOTION_CONNECTED_CLASS = 'fm-menu-panel-connected';

export function getMenuPanelMotionClassName({ isExiting = false, motion = 'menu' } = {}) {
  if (motion === 'none') {
    return '';
  }

  return [
    MENU_PANEL_MOTION_BASE_CLASS,
    motion === 'plain' ? MENU_PANEL_MOTION_PLAIN_CLASS : '',
    motion === 'connected' ? MENU_PANEL_MOTION_CONNECTED_CLASS : '',
    isExiting ? MENU_PANEL_MOTION_EXIT_CLASS : MENU_PANEL_MOTION_ENTER_CLASS,
  ].filter(Boolean).join(' ');
}
