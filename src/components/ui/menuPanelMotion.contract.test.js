import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const tokenCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const menuMotionCss = readFileSync(resolve(process.cwd(), 'src/components/ui/menuPanelMotion.css'), 'utf8');
const menuMotionSource = readFileSync(resolve(process.cwd(), 'src/components/ui/menuPanelMotion.js'), 'utf8');
const menuPresenceSource = readFileSync(resolve(process.cwd(), 'src/components/ui/useMenuPresence.js'), 'utf8');
const moreOverlaySource = readFileSync(resolve(process.cwd(), 'src/features/more/MoreOverlay.jsx'), 'utf8');
const moreOverlayCss = readFileSync(resolve(process.cwd(), 'src/features/more/MoreOverlay.module.css'), 'utf8');
const connectedMenuSource = readFileSync(resolve(process.cwd(), 'src/components/ui/ConnectedMenu.jsx'), 'utf8');
const connectedMenuCss = readFileSync(resolve(process.cwd(), 'src/components/ui/ConnectedMenu.module.css'), 'utf8');
const actionMenuSource = readFileSync(resolve(process.cwd(), 'src/components/ui/ActionMenu.jsx'), 'utf8');
const customRangeSource = readFileSync(resolve(process.cwd(), 'src/components/ui/CustomRangeModal.jsx'), 'utf8');
const valueInfoSource = readFileSync(resolve(process.cwd(), 'src/components/ui/ValueInfoPopover.jsx'), 'utf8');
const chartFrameSource = readFileSync(resolve(process.cwd(), 'src/components/ui/charts/ChartFrame.jsx'), 'utf8');
const wikiCssDocs = readFileSync(resolve(process.cwd(), 'src/features/wiki/wikiContent/cssAndUiSystem.js'), 'utf8');

describe('shared menu panel motion contract', () => {
  it('uses shared panel motion tokens instead of one-off timings or easing curves', () => {
    expect(tokenCss).toContain('--motion-duration-panel-enter: var(--motion-duration-standard);');
    expect(tokenCss).toContain('--motion-duration-panel-exit: var(--motion-duration-fast);');
    expect(tokenCss).toContain('--motion-distance-panel: 4px;');
    expect(tokenCss).toContain('--motion-scale-panel-enter: 0.98;');
    expect(tokenCss).toContain('--motion-scale-connected-menu-start: 0.92;');
    expect(tokenCss).toContain('--motion-scale-connected-trigger: 0.96;');
    expect(tokenCss).toContain('--motion-scale-panel-exit: 0.985;');
    expect(menuMotionCss).toContain('var(--motion-duration-panel-enter');
    expect(menuMotionCss).toContain('var(--motion-duration-panel-exit');
    expect(menuMotionCss).toContain('var(--motion-easing-standard)');
    expect(menuMotionCss).not.toContain('540ms');
    expect(menuMotionCss).toContain('fmSharedConnectedMenuContentEnter');
  });

  it('keeps menu-like panel motion restrained and transform/opacity-only', () => {
    expect(menuMotionCss).toContain('@keyframes fmSharedMenuPanelEnter');
    expect(menuMotionCss).toContain('@keyframes fmSharedMenuPanelExit');
    expect(menuMotionCss).toContain('@keyframes fmSharedConnectedMenuEnter');
    expect(menuMotionCss).toContain('@keyframes fmSharedConnectedMenuExit');
    expect(menuMotionCss).toContain('opacity: 0;');
    expect(menuMotionCss).toContain('transform: var(--fm-menu-panel-transform-prefix) translateY(var(--fm-menu-panel-enter-y)) scaleY(var(--fm-menu-panel-start-scale));');
    expect(menuMotionCss).toContain('scale(var(--fm-menu-panel-overshoot-scale))');
    expect(menuMotionCss).not.toContain('border-radius: 999px;');
    expect(menuMotionCss).toContain('var(--motion-scale-connected-menu-start, 0.92)');
    expect(menuMotionCss).not.toContain('left:');
    expect(menuMotionCss).not.toContain('margin');
    expect(menuMotionSource).toContain("motion === 'plain'");
    expect(menuMotionSource).toContain("motion === 'connected'");
  });

  it('provides a real reduced-motion fallback without keeping closing panels mounted for exit motion', () => {
    expect(menuMotionCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(menuMotionCss).toContain('animation: none;');
    expect(menuMotionCss).toContain('transform: none;');
    expect(menuPresenceSource).toContain("window.matchMedia('(prefers-reduced-motion: reduce)')");
    expect(menuPresenceSource).toContain('setIsMountedForExit(false);');
    expect(menuPresenceSource).toContain('export const MENU_PANEL_ENTER_MS = 180;');
    expect(menuPresenceSource).toContain('export const MENU_PANEL_EXIT_MS = 140;');
  });

  it('keeps More, menu, range, value popover, and chart tooltip surfaces on the shared primitive', () => {
    expect(moreOverlaySource).toContain("getMenuPanelMotionClassName({ isExiting, motion: 'connected' })");
    expect(moreOverlaySource).toContain('getConnectedMenuPanelClassName');
    expect(moreOverlaySource).toContain('getConnectedMenuPanelAttributes');
    expect(moreOverlaySource).toContain('getConnectedMenuPanelStyle');
    expect(moreOverlaySource).toContain("enterY: '0px'");
    expect(moreOverlaySource).toContain("exitY: '0px'");
    expect(moreOverlayCss).toContain('box-shadow: none;');
    expect(readFileSync(resolve(process.cwd(), 'src/components/ui/ActionMenu.module.css'), 'utf8')).toContain('box-shadow: none;');
    expect(connectedMenuSource).toContain('getConnectedMenuTriggerProps');
    expect(connectedMenuSource).toContain('getConnectedMenuPanelClassName');
    expect(connectedMenuCss).toContain('.panel::before');
    expect(actionMenuSource).toContain("getMenuPanelMotionClassName({ isExiting, motion: 'connected' })");
    expect(actionMenuSource).toContain('getConnectedMenuTriggerProps');
    expect(actionMenuSource).toContain('getConnectedMenuPanelClassName');
    expect(actionMenuSource).toContain('Math.round(clamp(');
    expect(customRangeSource).toContain('getMenuPanelMotionClassName({ isExiting })');
    expect(valueInfoSource).toContain('getMenuPanelMotionClassName({ isExiting })');
    expect(chartFrameSource).toContain('getMenuPanelMotionClassName({ isExiting })');
    expect(moreOverlaySource).toContain("behavior: 'auto'");
    expect(actionMenuSource).toContain('getConnectedMenuTriggerProps');
    expect(actionMenuSource).toContain('triggerProps: connectedTriggerProps');
    expect(actionMenuSource).toContain("enterY: '0px'");
    expect(actionMenuSource).toContain('originY');
    expect(actionMenuSource).toContain('CONNECTED_MENU_VARIANTS.action');
    expect(customRangeSource).toContain('var(--motion-distance-panel, 4px)');
    expect(valueInfoSource).toContain('var(--motion-distance-panel, 4px)');
    expect(chartFrameSource).toContain('var(--motion-distance-panel, 4px)');
  });

  it('documents the restrained overlay and menu motion contract in the admin Wiki', () => {
    expect(wikiCssDocs).toContain("id: 'overlay-and-menu-motion-contract'");
    expect(wikiCssDocs).toContain('src/components/ui/menuPanelMotion.css');
    expect(wikiCssDocs).toContain('src/components/ui/useMenuPresence.js');
    expect(wikiCssDocs).toContain('Connected Menu Variant Rule');
  });
});
