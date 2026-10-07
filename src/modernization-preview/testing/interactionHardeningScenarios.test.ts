import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { interactionHardeningScenarios } from './interactionHardeningScenarios';

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8');

const requiredScenarioIds = [
  'barcode-focus-before-typing',
  'portrait-to-landscape-baseline-reset',
  'landscape-to-portrait-baseline-reset',
  'window-or-split-screen-resize-without-keyboard',
  'visual-viewport-keyboard-open-close',
  'keyboard-open-during-orientation-change',
] as const;

describe('MP-IH0 interaction hardening evidence baseline', () => {
  it('keeps every approved focus/viewport regression scenario explicit and uniquely named', () => {
    const ids = interactionHardeningScenarios.map((scenario) => scenario.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining([...requiredScenarioIds]));
    expect(ids).toHaveLength(requiredScenarioIds.length);
  });

  it('records acceptance outcomes instead of treating known failures as desired behavior', () => {
    const barcode = interactionHardeningScenarios.find((scenario) => scenario.id === 'barcode-focus-before-typing');
    expect(barcode?.currentStatus).toBe('known-failure');
    expect(barcode?.expected.join(' ')).toContain('visible immediately before the first character is typed');
    const rotation = interactionHardeningScenarios.find((scenario) => scenario.id === 'portrait-to-landscape-baseline-reset');
    expect(rotation?.expected.join(' ')).toContain('No keyboard inset is inferred solely from the orientation change');
    const resize = interactionHardeningScenarios.find((scenario) => scenario.id === 'window-or-split-screen-resize-without-keyboard');
    expect(resize?.expected.join(' ')).toContain('Keyboard visibility remains false');
  });

  it('pins the currently verified Barcode focus-gating defect until the shared focus contract replaces it', () => {
    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    expect(overlays).toContain('barcodeInputFocused && keyboardViewport.keyboardVisible');
    expect(overlays).toContain('keyboardViewport.keyboardInset + previewSpacing.sm');
  });

  it('pins the currently verified maximum-ever keyboard baseline defect until Preview owns a corrected viewport model', () => {
    for (const file of [
      'src/modernization-preview/platform/keyboard/useKeyboardViewport.web.ts',
      'src/modernization-preview/platform/keyboard/useKeyboardViewport.native.ts',
    ]) {
      const source = read(file);
      expect(source).toContain('if (currentViewportHeight > stableHeightRef.current)');
      expect(source).toContain('stableHeightRef.current = currentViewportHeight');
      expect(source).toContain('keyboardVisible: keyboardInset > 120');
    }
  });
});
