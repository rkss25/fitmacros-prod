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

const viewportScenarioIds = requiredScenarioIds.filter((id) => id !== 'barcode-focus-before-typing');

describe('Modernization interaction hardening evidence', () => {
  it('keeps every approved focus/viewport regression scenario explicit and uniquely named', () => {
    const ids = interactionHardeningScenarios.map((scenario) => scenario.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining([...requiredScenarioIds]));
    expect(ids).toHaveLength(requiredScenarioIds.length);
  });

  it('keeps Barcode focus visibility open for MP-IH3 while marking the MP-IH2 viewport scenarios source-hardened', () => {
    const barcode = interactionHardeningScenarios.find((scenario) => scenario.id === 'barcode-focus-before-typing');
    expect(barcode?.currentStatus).toBe('known-failure');
    expect(barcode?.expected.join(' ')).toContain('visible immediately before the first character is typed');

    for (const id of viewportScenarioIds) {
      expect(interactionHardeningScenarios.find((scenario) => scenario.id === id)?.currentStatus).toBe('source-hardened');
    }
  });

  it('pins the remaining Barcode focus-gating defect until the shared focus contract replaces it', () => {
    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    expect(overlays).toContain('barcodeInputFocused && previewViewport.keyboard.visible');
    expect(overlays).toContain('previewViewport.keyboard.inset + previewSpacing.sm');
  });

  it('routes Camera/Barcode and Voice through the shared Preview viewport owner', () => {
    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');

    expect(overlays).toContain("from '../interaction/viewport/PreviewViewportProvider'");
    expect(voice).toContain("from '../interaction/viewport/PreviewViewportProvider'");
    expect(overlays).not.toContain('useKeyboardViewport');
    expect(voice).not.toContain('useKeyboardViewport');
  });
});
