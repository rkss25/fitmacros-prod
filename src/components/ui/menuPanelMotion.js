import './menuPanelMotion.css';

export const MENU_PANEL_MOTION_BASE_CLASS = 'fm-menu-panel-motion';
export const MENU_PANEL_MOTION_ENTER_CLASS = 'fm-menu-panel-entering';
export const MENU_PANEL_MOTION_EXIT_CLASS = 'fm-menu-panel-exiting';

export function getMenuPanelMotionClassName({ isExiting = false } = {}) {
  return [
    MENU_PANEL_MOTION_BASE_CLASS,
    isExiting ? MENU_PANEL_MOTION_EXIT_CLASS : MENU_PANEL_MOTION_ENTER_CLASS,
  ].join(' ');
}
