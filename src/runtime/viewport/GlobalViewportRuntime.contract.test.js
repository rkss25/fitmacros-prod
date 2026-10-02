import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const rootLayout = read('src/app/_layout.tsx');
const rootHtml = read('src/app/+html.tsx');
const sharedRuntime = read('src/runtime/viewport/GlobalViewportRuntime.tsx');
const webRuntime = read('src/runtime/viewport/GlobalViewportRuntime.web.tsx');

describe('global standalone viewport runtime contract', () => {
  it('mounts above the Production/Preview split and stays native-safe', () => {
    expect(rootLayout).toContain("import GlobalViewportRuntime from '@/runtime/viewport/GlobalViewportRuntime';");
    expect(rootLayout).toContain('<GlobalViewportRuntime />');
    expect(rootLayout.indexOf('<GlobalViewportRuntime />')).toBeLessThan(
      rootLayout.indexOf('{modernizationPreview ? <AppStack /> : <ProductionRuntime />}'),
    );
    expect(sharedRuntime).toContain('return null;');
    expect(sharedRuntime).not.toContain('window');
    expect(sharedRuntime).not.toContain('document');
  });

  it('limits the full-height correction to installed iOS PWA mode', () => {
    for (const token of [
      "standalone === true",
      "matchMedia?.('(display-mode: standalone)')",
      '/iphone|ipad|ipod/',
      "window.navigator.platform === 'MacIntel'",
      "data-ios-standalone-viewport",
    ]) {
      expect(webRuntime).toContain(token);
    }

    expect(webRuntime).not.toContain("data-standalone-pwa");
    expect(webRuntime).not.toContain("data-ios-standalone-pwa");
  });

  it('uses the largest reliable standalone height and settles after launch/resume', () => {
    for (const token of [
      'window.innerHeight',
      'window.visualViewport',
      'viewport.offsetTop',
      'document.documentElement?.clientHeight',
      'window.screen?.height',
      'IOS_STANDALONE_SETTLE_DELAYS_MS = [60, 180, 420, 1000]',
      "window.addEventListener('orientationchange'",
      "window.addEventListener('pageshow'",
      "window.addEventListener('focus'",
      "document.addEventListener('visibilitychange'",
      "viewport?.addEventListener('resize'",
      "viewport?.addEventListener('scroll'",
    ]) {
      expect(webRuntime).toContain(token);
    }
  });

  it('publishes the correction through the existing app-height contract only in corrected standalone mode', () => {
    expect(webRuntime).toContain("const APP_HEIGHT_PROPERTY = '--app-height';");
    expect(webRuntime).toContain("root.style.setProperty(APP_HEIGHT_PROPERTY,");
    expect(webRuntime).toContain('root.style.removeProperty(APP_HEIGHT_PROPERTY);');

    expect(rootHtml).toContain("html[data-ios-standalone-viewport='true']");
    expect(rootHtml).toContain('height: var(--app-height);');
    expect(rootHtml).toContain('position: absolute;');
    expect(rootHtml).toContain('bottom: auto;');
    expect(rootHtml).toContain('transform: translateZ(0);');
  });
});
