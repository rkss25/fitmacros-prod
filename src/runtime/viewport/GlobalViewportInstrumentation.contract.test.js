import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const rootLayout = read('src/app/_layout.tsx');
const sharedProbe = read('src/runtime/viewport/GlobalViewportInstrumentation.tsx');
const webProbe = read('src/runtime/viewport/GlobalViewportInstrumentation.web.tsx');
const previewRoot = read('src/modernization-preview/PreviewRoot.tsx');
const previewShells = read('src/modernization-preview/components/Shells.tsx');

describe('global viewport instrumentation contract', () => {
  it('mounts the diagnostic owner above the Production/Preview split', () => {
    expect(rootLayout).toContain("import GlobalViewportInstrumentation from '@/runtime/viewport/GlobalViewportInstrumentation';");
    expect(rootLayout).toContain('<GlobalViewportInstrumentation />');
    expect(rootLayout.indexOf('<GlobalViewportInstrumentation />')).toBeLessThan(
      rootLayout.indexOf('{modernizationPreview ? <AppStack /> : <ProductionRuntime />}'),
    );
  });

  it('captures the actual browser and rendered hierarchy without writing viewport geometry', () => {
    for (const token of [
      'window.innerHeight',
      'window.outerHeight',
      'window.visualViewport',
      'document.documentElement',
      "document.getElementById('root')",
      'getBoundingClientRect()',
      '[data-authenticated-runtime="expo-router"]',
      '.fitmacros-content-frame',
      'fitmacros-modernization-preview-root',
      'fitmacros-preview-screen-shell',
      'fitmacros-preview-scroll-container',
      "matchMedia?.('(display-mode: standalone)')",
      'orientationchange',
      'pageshow',
      'visibilitychange',
      "document.addEventListener('scroll', handleScroll, true)",
      'MutationObserver',
      '--app-safe-area-top',
      '--bottom-nav-visual-bottom-inset',
    ]) {
      expect(webProbe).toContain(token);
    }

    for (const forbidden of [
      "style.setProperty('--app-height'",
      "style.setProperty('--visual-viewport-height'",
      "document.documentElement.style.height",
      "document.body.style.height",
    ]) {
      expect(webProbe).not.toContain(forbidden);
    }
  });

  it('keeps instrumentation opt-in and native-safe', () => {
    expect(webProbe).toContain("searchParams.get('viewportDebug')");
    expect(webProbe).toContain("const STORAGE_KEY = 'fitmacros.viewportDebug';");
    expect(webProbe).toContain("if (mode === 'off') return undefined;");
    expect(sharedProbe).toContain('return null;');
    expect(sharedProbe).not.toContain('window');
    expect(sharedProbe).not.toContain('document');
  });

  it('marks Preview diagnostic layers without changing their visual styles', () => {
    expect(previewRoot).toContain('nativeID="fitmacros-modernization-preview-root"');
    expect(previewShells).toContain('nativeID="fitmacros-preview-screen-shell"');
    expect(previewShells).toContain('nativeID="fitmacros-preview-scroll-container"');
    expect(previewShells).toContain('nativeID="fitmacros-preview-deep-screen-shell"');
    expect(previewShells).toContain('nativeID="fitmacros-preview-deep-scroll-container"');
  });
});
