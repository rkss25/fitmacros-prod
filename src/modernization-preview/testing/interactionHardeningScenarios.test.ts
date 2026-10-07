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

describe('Modernization interaction hardening evidence', () => {
  it('keeps every approved focus/viewport regression scenario explicit and uniquely named', () => {
    const ids = interactionHardeningScenarios.map((scenario) => scenario.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining([...requiredScenarioIds]));
    expect(ids).toHaveLength(requiredScenarioIds.length);
  });

  it('marks the complete IH0 interaction matrix source-hardened after MP-IH3', () => {
    for (const id of requiredScenarioIds) {
      expect(interactionHardeningScenarios.find((scenario) => scenario.id === id)?.currentStatus).toBe('source-hardened');
    }
  });

  it('keeps the Barcode acceptance outcome explicit while removing the old feature-specific keyboard offset', () => {
    const barcode = interactionHardeningScenarios.find((scenario) => scenario.id === 'barcode-focus-before-typing');
    expect(barcode?.expected.join(' ')).toContain('visible immediately before the first character is typed');

    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    expect(overlays).toContain('PreviewFocusVisibilityLift');
    expect(overlays).not.toContain('barcodeFooterBottom');
    expect(overlays).not.toContain('previewViewport.keyboard.inset + previewSpacing.sm');
  });

  it('routes focus visibility through the shared focus and viewport owners', () => {
    const root = read('src/modernization-preview/PreviewRoot.tsx');
    const provider = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx');

    expect(root).toContain('PreviewFocusVisibilityProvider');
    expect(provider).toContain('viewport.safeVisibleRect');
    expect(provider).toContain('document.activeElement');
    expect(provider).toContain('owner.scrollBy');
  });
});
