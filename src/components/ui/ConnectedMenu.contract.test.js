import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const connectedMenuSource = readFileSync(resolve(process.cwd(), 'src/components/ui/ConnectedMenu.jsx'), 'utf8');
const connectedMenuCss = readFileSync(resolve(process.cwd(), 'src/components/ui/ConnectedMenu.module.css'), 'utf8');
const actionMenuSource = readFileSync(resolve(process.cwd(), 'src/components/ui/ActionMenu.jsx'), 'utf8');
const actionMenuCss = readFileSync(resolve(process.cwd(), 'src/components/ui/ActionMenu.module.css'), 'utf8');
const moreOverlaySource = readFileSync(resolve(process.cwd(), 'src/features/more/MoreOverlay.jsx'), 'utf8');
const moreOverlayCss = readFileSync(resolve(process.cwd(), 'src/features/more/MoreOverlay.module.css'), 'utf8');
const topNavSource = readFileSync(resolve(process.cwd(), 'src/components/layout/TopNav.jsx'), 'utf8');
const wikiCssDocs = readFileSync(resolve(process.cwd(), 'src/features/wiki/wikiContent/cssAndUiSystem.js'), 'utf8');

describe('ConnectedMenu shared menu contract', () => {
  it('defines one shared connected menu primitive with action and more variants', () => {
    expect(connectedMenuSource).toContain('CONNECTED_MENU_VARIANTS');
    expect(connectedMenuSource).toContain("action: 'action'");
    expect(connectedMenuSource).toContain("more: 'more'");
    expect(connectedMenuSource).toContain('CONNECTED_MENU_ACTION_PANEL_WIDTH_PX = 196');
    expect(connectedMenuSource).toContain('CONNECTED_MENU_MORE_PANEL_WIDTH_PX = 330');
    expect(connectedMenuSource).toContain('getConnectedMenuTriggerProps');
    expect(connectedMenuSource).toContain('getConnectedMenuPanelClassName');
    expect(connectedMenuSource).toContain('getConnectedMenuPanelAttributes');
    expect(connectedMenuSource).toContain('getConnectedMenuPanelStyle');
  });

  it('owns the connected trigger-to-panel bridge instead of duplicating it in ActionMenu and MoreOverlay CSS', () => {
    expect(connectedMenuCss).toContain('.panel::before');
    expect(connectedMenuCss).toContain('--connected-menu-origin-x');
    expect(connectedMenuCss).toContain('--connected-menu-trigger-width');
    expect(connectedMenuCss).toContain('--connected-menu-trigger-gap');
    expect(connectedMenuCss).toContain('border-left: 1px solid var(--connected-menu-border-color);');
    expect(connectedMenuCss).toContain('border-right: 1px solid var(--connected-menu-border-color);');
    expect(actionMenuCss).not.toContain(".panel[data-connected-menu='true']::before");
    expect(moreOverlayCss).not.toContain('.connectedPanel::before');
  });

  it('has both ActionMenu and More consume the shared connected menu primitive', () => {
    expect(actionMenuSource).toContain('getConnectedMenuTriggerProps');
    expect(actionMenuSource).toContain('getConnectedMenuPanelClassName');
    expect(actionMenuSource).toContain('getConnectedMenuPanelAttributes');
    expect(actionMenuSource).toContain('getConnectedMenuPanelStyle');
    expect(actionMenuSource).toContain('CONNECTED_MENU_VARIANTS.action');
    expect(moreOverlaySource).toContain('getConnectedMenuPanelClassName');
    expect(moreOverlaySource).toContain('getConnectedMenuPanelAttributes');
    expect(moreOverlaySource).toContain('getConnectedMenuPanelStyle');
    expect(moreOverlaySource).toContain('CONNECTED_MENU_VARIANTS.more');
    expect(topNavSource).toContain('getConnectedMenuTriggerProps');
    expect(topNavSource).toContain('CONNECTED_MENU_VARIANTS.more');
  });

  it('documents the shared variant model in the admin Wiki', () => {
    expect(wikiCssDocs).toContain('src/components/ui/ConnectedMenu.jsx');
    expect(wikiCssDocs).toContain('variant=action');
    expect(wikiCssDocs).toContain('variant=more');
  });
});
