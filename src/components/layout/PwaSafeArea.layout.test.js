import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const tokenCss = read('src/styles/tokens.css');
const globalCss = read('src/styles/globals.css');
const topNavCss = read('src/components/layout/TopNav.module.css');
const bottomNavCss = read('src/components/layout/BottomNav.module.css');
const contentFrameCss = read('src/components/layout/ContentFrame.module.css');
const screenScaffoldCss = read('src/components/layout/ScreenScaffold.module.css');
const rootLayout = read('src/app/_layout.tsx');
const rootHtml = read('src/app/+html.tsx');
const authenticatedShellCss = read('src/features/protected/universal/AuthenticatedWebShell.module.css');
const bottomComposerCss = read('src/components/ui/BottomComposer.module.css');
const viewportRuntime = read('src/runtime/viewport/GlobalViewportRuntime.web.tsx');


describe('Expo web/PWA safe-area layout contract', () => {
  it('derives app chrome insets from shared safe-area tokens', () => {
    expect(tokenCss).toContain('--app-safe-area-top: var(--safe-area-top);');
    expect(tokenCss).toContain('--app-safe-area-bottom: var(--safe-area-bottom);');
    expect(tokenCss).toContain('--content-frame-top-inset: 0px;');
    expect(tokenCss).toContain('--top-nav-safe-padding-top: max(var(--app-safe-area-top), 0px);');
    expect(tokenCss).toContain('--header-offset-height: calc(var(--header-height) + var(--app-safe-area-top));');
    expect(tokenCss).toContain('--bottom-nav-pill-height: 64px;');
    expect(tokenCss).toContain('--bottom-nav-edge-gap: 18px;');
    expect(tokenCss).toContain('--bottom-nav-content-clearance: 16px;');
    expect(tokenCss).toContain('--bottom-nav-icon-size: 18px;');
    expect(tokenCss).toContain('--bottom-nav-visual-bottom-inset:');
  });

  it('keeps mobile web/PWA spacing adjustments centralized in shared shell tokens', () => {
    expect(tokenCss).toContain('@media (max-width: 640px)');
    expect(tokenCss).toContain('--bottom-nav-pill-height: 68px;');
    expect(tokenCss).toContain('--bottom-nav-edge-gap: 14px;');
    expect(tokenCss).toContain('--bottom-nav-content-clearance: 14px;');
    expect(tokenCss).toContain('--bottom-nav-icon-size: 20px;');
    expect(bottomNavCss).toContain('width: var(--bottom-nav-icon-size, 18px);');
    expect(bottomNavCss).toContain('height: var(--bottom-nav-icon-size, 18px);');
    expect(contentFrameCss).toContain('var(--bottom-nav-content-clearance, 20px)');
    expect(screenScaffoldCss).toContain('margin-bottom: calc(var(--sticky-region-bottom-padding, 0px) * -1);');
    expect(tokenCss).toContain('--ad-slot-background: var(--main-background);');
    expect(tokenCss).toContain('--ad-slot-border: transparent;');
    expect(tokenCss).toContain("html[data-standalone-pwa='true']");
    expect(tokenCss).not.toContain('data-capacitor-native');
  });

  it('uses one fixed web root by default with a scoped iOS standalone height correction', () => {
    expect(rootHtml).toContain('position: fixed;');
    expect(rootHtml).toContain('inset: 0;');
    expect(rootHtml).toContain('#root > *');
    expect(tokenCss).toContain('--app-height: 100%;');
    expect(tokenCss).toContain('--visual-viewport-height: 100%;');
    expect(tokenCss).not.toContain('--app-height: 100dvh;');
    expect(globalCss).not.toContain('min-height: 100dvh;');
    expect(globalCss).not.toContain('min-height: 100vh;');
    expect(authenticatedShellCss).toContain('min-height: 0;');
    expect(authenticatedShellCss).toContain('height: 100%;');
    expect(authenticatedShellCss).not.toContain('height: var(--app-height);');

    expect(viewportRuntime).toContain("data-ios-standalone-viewport");
    expect(viewportRuntime).toContain("const APP_HEIGHT_PROPERTY = '--app-height';");
    expect(viewportRuntime).toContain('readOrientedScreenHeight()');
    expect(viewportRuntime).toContain('document.documentElement?.clientHeight');
    expect(rootHtml).toContain("html[data-ios-standalone-viewport='true'] #root");
    expect(rootHtml).toContain('position: absolute;');
    expect(rootHtml).toContain('bottom: auto;');
    expect(rootHtml).toContain('height: var(--app-height);');
    expect(rootHtml).toContain('transform: translateZ(0);');
  });

  it('keeps the iOS standalone PWA fallback independent from native Expo rendering', () => {
    expect(tokenCss).toContain("html[data-ios-standalone-pwa='true']");
    expect(tokenCss).toContain('--app-safe-area-top: max(var(--safe-area-top), 54px);');
    expect(tokenCss).toContain('--app-safe-area-bottom: max(var(--safe-area-bottom), 20px);');
    expect(tokenCss).toContain('--content-frame-top-inset: var(--app-safe-area-top);');
    expect(tokenCss).toContain('--top-nav-safe-padding-top: 0px;');
    expect(tokenCss).toContain('--bottom-nav-visual-bottom-inset: max(var(--bottom-nav-edge-gap), min(var(--safe-area-bottom), 10px));');
  });

  it('uses Expo safe-area ownership for native while web keyboard/composer visibility stays browser-specific', () => {
    expect(rootLayout).toContain("from 'react-native-safe-area-context'");
    expect(rootLayout).toContain('<SafeAreaProvider>');
    expect(topNavCss).toContain("data-virtual-keyboard-open='true'");
    expect(bottomNavCss).toContain("data-virtual-keyboard-open='true'");
    expect(topNavCss).toContain("data-bottom-composer-open='true'");
    expect(bottomNavCss).toContain("data-bottom-composer-open='true'");
    expect(topNavCss).not.toContain('data-native-keyboard-open');
    expect(bottomNavCss).not.toContain('data-native-keyboard-open');
    expect(bottomComposerCss).toContain('var(--bottom-composer-sheet-safe-bottom');
  });

  it('keeps the visible top and bottom nav inside the workable web viewport', () => {
    expect(topNavCss).toContain('position: sticky;');
    expect(topNavCss).toContain('padding-top: var(--top-nav-safe-padding-top);');
    expect(topNavCss).toContain("data-top-nav-visible='false'");
    expect(contentFrameCss).toContain('inset: var(--content-frame-top-inset, 0px) 0 0 0;');
    expect(bottomNavCss).toContain('position: fixed;');
    expect(bottomNavCss).toContain('bottom: 0;');
    expect(bottomNavCss).toContain('align-items: flex-end;');
    expect(bottomNavCss).toContain('var(--bottom-nav-visual-bottom-inset)');
  });

  it('keeps scrolling content clear of the bottom nav without a fade or mask', () => {
    expect(tokenCss).not.toContain('--bottom-nav-fade-start-offset');
    expect(tokenCss).not.toContain('--bottom-nav-mask-background');
    expect(tokenCss).not.toContain('--bottom-nav-content-mask-image');
    expect(contentFrameCss).not.toContain('mask-image: var(--bottom-nav-content-mask-image)');
    expect(contentFrameCss).not.toContain('-webkit-mask-image: var(--bottom-nav-content-mask-image)');
    expect(bottomNavCss).not.toContain('.shell::before');
    expect(contentFrameCss).toContain('var(--bottom-nav-content-clearance, 20px)');
    expect(bottomNavCss).toContain('height: var(--bottom-nav-pill-height);');
  });

  it('keeps the skip navigation link hidden until focus', () => {
    expect(globalCss).toContain('.fitmacros-skip-nav {');
    expect(globalCss).toContain('transform: translateY(calc(-100% - 16px));');
    expect(globalCss).toContain('.fitmacros-skip-nav:focus-visible');
    expect(globalCss).toContain('transform: translateY(0);');
  });
});
