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
  it('keeps one shared menu primitive with size variants and active icon color variants', () => {
    expect(connectedMenuSource).toContain('CONNECTED_MENU_VARIANTS');
    expect(connectedMenuSource).toContain("action: 'action'");
    expect(connectedMenuSource).toContain("more: 'more'");
    expect(connectedMenuSource).toContain('CONNECTED_MENU_ACTIVE_VARIANTS');
    expect(connectedMenuSource).toContain("primary: 'primary'");
    expect(connectedMenuSource).toContain("secondary: 'secondary'");
    expect(connectedMenuSource).toContain('CONNECTED_MENU_ACTION_PANEL_WIDTH_PX = 196');
    expect(connectedMenuSource).toContain('CONNECTED_MENU_MORE_PANEL_WIDTH_PX = 330');
    expect(connectedMenuSource).toContain('getConnectedMenuTriggerProps');
    expect(connectedMenuSource).toContain('data-connected-menu-active-variant');
    expect(connectedMenuSource).toContain('getConnectedMenuPanelClassName');
    expect(connectedMenuSource).toContain('getConnectedMenuPanelAttributes');
    expect(connectedMenuSource).toContain('getConnectedMenuPanelStyle');
  });

  it('does not fake a connected border through shared cap/notch or bridge CSS', () => {
    expect(connectedMenuCss).not.toContain('.panel::before');
    expect(connectedMenuCss).not.toContain('.panel::after');
    expect(connectedMenuCss).not.toContain('--connected-menu-cap-left');
    expect(connectedMenuCss).not.toContain('border-bottom: 0;');
    expect(connectedMenuCss).not.toContain('border-top: 0;');
    expect(actionMenuCss).not.toContain(".panel[data-connected-menu='true']::before");
    expect(moreOverlayCss).not.toContain('.connectedPanel::before');
  });

  it('has ActionMenu and More consume the shared menu primitive without sharing fake border connection CSS', () => {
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

  it('documents the shared size and active icon color variant model in the admin Wiki', () => {
    expect(wikiCssDocs).toContain('src/components/ui/ConnectedMenu.jsx');
    expect(wikiCssDocs).toContain('size variant=action');
    expect(wikiCssDocs).toContain('size variant=more');
    expect(wikiCssDocs).toContain('activeVariant=primary');
    expect(wikiCssDocs).toContain('activeVariant=secondary');
  });
});
