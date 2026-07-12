import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const tokenCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const globalCss = readFileSync(resolve(process.cwd(), 'src/styles/globals.css'), 'utf8');
const topNavCss = readFileSync(resolve(process.cwd(), 'src/components/layout/TopNav.module.css'), 'utf8');
const bottomNavCss = readFileSync(resolve(process.cwd(), 'src/components/layout/BottomNav.module.css'), 'utf8');
const contentFrameCss = readFileSync(resolve(process.cwd(), 'src/components/layout/ContentFrame.module.css'), 'utf8');
const screenScaffoldCss = readFileSync(resolve(process.cwd(), 'src/components/layout/ScreenScaffold.module.css'), 'utf8');
const viewportHook = readFileSync(resolve(process.cwd(), 'src/lib/hooks/useMobileViewportHardening.js'), 'utf8');
const keyboardBridge = readFileSync(resolve(process.cwd(), 'src/lib/native/capacitorKeyboardBridge.js'), 'utf8');
const capacitorConfig = readFileSync(resolve(process.cwd(), 'capacitor.config.json'), 'utf8');

describe('PWA safe-area layout contract', () => {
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
    expect(tokenCss).toContain('--sticky-region-item-gap: var(--section-gap);');
    expect(tokenCss).toContain('--sticky-region-bottom-padding: var(--space-2);');
    expect(tokenCss).toContain('--bottom-nav-visual-bottom-inset:');
    expect(tokenCss).toContain('--bottom-nav-fade-start-offset: 0px;');
    expect(tokenCss).toContain('--bottom-nav-mask-height: var(--bottom-nav-total-height);');
    expect(tokenCss).toContain('--bottom-nav-mask-background: linear-gradient(');
    expect(tokenCss).toContain('color-mix(in srgb, var(--system-background) 28%, transparent) 34%');
    expect(tokenCss).toContain('--bottom-nav-content-mask-image: linear-gradient(');
    expect(tokenCss).toContain('#000 calc(100% - var(--bottom-nav-total-height))');
    expect(tokenCss).toContain('transparent calc(100% - var(--bottom-nav-visual-bottom-inset))');
  });

  it('keeps mobile spacing adjustments centralized in shared shell tokens', () => {
    expect(tokenCss).toContain('@media (max-width: 640px)');
    expect(tokenCss).toContain('--bottom-nav-pill-height: 68px;');
    expect(tokenCss).toContain('--bottom-nav-edge-gap: 14px;');
    expect(tokenCss).toContain('--bottom-nav-content-clearance: 14px;');
    expect(tokenCss).toContain('--bottom-nav-icon-size: 20px;');
    expect(tokenCss).toContain('--sticky-region-item-gap: var(--section-gap);');
    expect(tokenCss).toContain('--sticky-region-bottom-padding: var(--space-2);');
    expect(bottomNavCss).toContain('width: var(--bottom-nav-icon-size, 18px);');
    expect(bottomNavCss).toContain('height: var(--bottom-nav-icon-size, 18px);');
    expect(contentFrameCss).toContain('var(--bottom-nav-content-clearance, 20px)');
    expect(screenScaffoldCss).toContain('margin-bottom: calc(var(--sticky-region-bottom-padding, 0px) * -1);');
    expect(contentFrameCss).toContain('-webkit-mask-image: var(--bottom-nav-content-mask-image);');
    expect(contentFrameCss).toContain('mask-image: var(--bottom-nav-content-mask-image);');
    expect(tokenCss).toContain('--ad-slot-background: var(--main-background);');
    expect(tokenCss).toContain('--ad-slot-border: transparent;');
    expect(tokenCss).toContain("html[data-standalone-pwa='true'],");
    expect(tokenCss).toContain("html[data-capacitor-native='true']");
    expect(tokenCss).toContain('--bottom-nav-edge-gap: 28px;');
  });

  it('adds an iOS standalone PWA fallback when env safe-area values are missing or unstable', () => {
    expect(tokenCss).toContain("html[data-ios-standalone-pwa='true']");
    expect(tokenCss).toContain('--app-safe-area-top: max(var(--safe-area-top), 54px);');
    expect(tokenCss).toContain('--app-safe-area-bottom: max(var(--safe-area-bottom), 20px);');
    expect(tokenCss).toContain('--content-frame-top-inset: var(--app-safe-area-top);');
    expect(tokenCss).toContain('--top-nav-safe-padding-top: 0px;');
    expect(tokenCss).toContain('--bottom-nav-visual-bottom-inset: max(var(--bottom-nav-edge-gap), min(var(--safe-area-bottom), 10px));');
    expect(viewportHook).toContain('data-ios-standalone-pwa');
    expect(viewportHook).toContain("matchMedia('(display-mode: standalone)')");
    expect(viewportHook).toContain('IOS_STANDALONE_VIEWPORT_SETTLE_DELAYS_MS');
    expect(viewportHook).toContain('isIosStandalonePwaRoot(root)');
    expect(viewportHook).toContain('function readViewportHeightBasis(root, viewport)');
    expect(viewportHook).toContain('window.screen?.height || 0');
  });

  it('records Capacitor native shell state and hides app chrome only around real keyboard/composer states', () => {
    expect(viewportHook).toContain('data-capacitor-native');
    expect(viewportHook).toContain('data-native-platform');
    expect(viewportHook).toContain('data-native-input-focused');
    expect(viewportHook).toContain('data-native-keyboard-open');
    expect(viewportHook).toContain('addNativeKeyboardListeners');
    expect(viewportHook).toContain('configureNativeKeyboard');
    expect(viewportHook).toContain('requestNativeKeyboardForFocusedInput');
    expect(viewportHook).toContain('shouldUseVisualViewportKeyboardState');
    expect(viewportHook).toContain("root.getAttribute(ROOT_CAPACITOR_NATIVE_ATTRIBUTE) === 'true'");
    expect(viewportHook).toContain('isFocusableTextInput(document.activeElement)');
    expect(viewportHook).toContain('setRootNativeViewportAttributes(root)');
    expect(viewportHook).toContain('resetRootNativeViewportAttributes(root)');
    expect(topNavCss).toContain("data-virtual-keyboard-open='true'");
    expect(topNavCss).toContain("data-native-keyboard-open='true'");
    expect(topNavCss).not.toContain("data-native-input-focused='true'");
    expect(topNavCss).toContain("data-bottom-composer-open='true'");
    expect(bottomNavCss).toContain("data-virtual-keyboard-open='true'");
    expect(bottomNavCss).toContain("data-native-keyboard-open='true'");
    expect(bottomNavCss).not.toContain("data-native-input-focused='true'");
    expect(bottomNavCss).toContain("data-bottom-composer-open='true'");
    expect(contentFrameCss).not.toContain("data-native-input-focused='true'");
    expect(bottomNavCss).toContain('translateY(calc(100% + max(12px, var(--safe-area-bottom))))');
  });



  it('uses Capacitor Keyboard as the primary native keyboard integration', () => {
    expect(capacitorConfig).toContain('"Keyboard"');
    expect(capacitorConfig).toContain('"resize": "native"');
    expect(capacitorConfig).toContain('"resizeOnFullScreen": true');
    expect(capacitorConfig).toContain('"autoBackdropColor": "dom"');
    expect(keyboardBridge).toContain("from '@capacitor/keyboard'");
    expect(keyboardBridge).toContain('Keyboard.addListener');
    expect(keyboardBridge).toContain("'keyboardWillShow'");
    expect(keyboardBridge).toContain("'keyboardDidHide'");
    expect(keyboardBridge).toContain('Keyboard.setAccessoryBarVisible');
    expect(keyboardBridge).toContain('Keyboard.setResizeMode');
    expect(keyboardBridge).toContain('Keyboard.show');
    expect(keyboardBridge).not.toContain('platform !== ANDROID_PLATFORM');
  });

  it('keeps the visible top and bottom nav inside the workable viewport', () => {
    expect(topNavCss).toContain('position: sticky;');
    expect(topNavCss).toContain('padding-top: var(--top-nav-safe-padding-top);');
    expect(topNavCss).toContain("data-top-nav-visible='false'");
    expect(contentFrameCss).toContain('inset: var(--content-frame-top-inset, 0px) 0 0 0;');
    expect(bottomNavCss).toContain('position: fixed;');
    expect(bottomNavCss).toContain('bottom: 0;');
    expect(bottomNavCss).toContain('align-items: flex-end;');
    expect(bottomNavCss).toContain('var(--bottom-nav-visual-bottom-inset)');
  });

  it('masks scrolling content across the bottom nav vertical zone', () => {
    expect(contentFrameCss).toContain('-webkit-mask-image: var(--bottom-nav-content-mask-image);');
    expect(contentFrameCss).toContain('mask-image: var(--bottom-nav-content-mask-image);');
    expect(contentFrameCss).toContain('-webkit-mask-size: 100% 100%;');
    expect(contentFrameCss).toContain('mask-size: 100% 100%;');
    expect(contentFrameCss).toContain("data-bottom-composer-open='true'");
    expect(contentFrameCss).toContain('mask-image: none;');
    expect(bottomNavCss).toContain('.shell::before');
    expect(bottomNavCss).toContain('height: var(--bottom-nav-mask-height);');
    expect(bottomNavCss).toContain('background: var(--bottom-nav-mask-background);');
    expect(bottomNavCss).toContain('height: var(--bottom-nav-pill-height);');
  });

  it('keeps the skip navigation link hidden until focus', () => {
    expect(globalCss).toContain('.fitmacros-skip-nav {');
    expect(globalCss).toContain('transform: translateY(calc(-100% - 16px));');
    expect(globalCss).toContain('.fitmacros-skip-nav:focus-visible');
    expect(globalCss).toContain('transform: translateY(0);');
  });
});
