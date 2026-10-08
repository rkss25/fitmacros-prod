import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8');

describe('MP-IH3 Preview focus visibility ownership', () => {
  it('uses one root focus provider inside the shared viewport owner', () => {
    const root = read('src/modernization-preview/PreviewRoot.tsx');
    expect(root).toContain('PreviewViewportProvider');
    expect(root).toContain('PreviewFocusVisibilityProvider');
    expect(root.indexOf('<PreviewViewportProvider>')).toBeLessThan(root.indexOf('<PreviewFocusVisibilityProvider>'));
  });

  it('uses the actual focused web element and registered scroll owners with the safe visible rect', () => {
    const provider = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx');

    for (const token of [
      'document.activeElement',
      'ownersRef',
      'candidate.contains(activeElement)',
      'viewport.safeVisibleRect',
      'intersectPreviewFocusRects',
      'resolvePreviewFocusRevealDelta',
      'owner.scrollBy',
      "behavior: 'auto'",
      'PREVIEW_ACTIVE_SCROLL_SETTLE_MS',
    ]) expect(provider).toContain(token);
  });

  it('provides the native keyboard-aware scroll owner through the installed keyboard controller', () => {
    const nativeScroll = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.native.tsx');
    expect(nativeScroll).toContain("from 'react-native-keyboard-controller'");
    expect(nativeScroll).toContain('KeyboardAwareScrollView');
    expect(nativeScroll).toContain('bottomOffset={bottomOffset ?? PREVIEW_FOCUS_REVEAL_GAP}');
  });

  it('resamples focused viewport geometry through keyboard settling without requiring text input', () => {
    const webSignals = read('src/modernization-preview/platform/keyboard/usePreviewViewportSignals.web.ts');
    for (const token of [
      'FOCUSED_VIEWPORT_SETTLE_DELAYS_MS',
      'resampleFocusedViewport',
      "addEventListener?.('focusin', resampleFocusedViewport)",
      'isEditableElement(document.activeElement)',
      'clearFocusSettle();',
    ]) expect(webSignals).toContain(token);
    expect(webSignals).not.toContain("addEventListener('input'");
  });

  it('remeasures the shared non-scroll lift on focus and during keyboard settling', () => {
    const lift = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityLift.tsx');
    for (const token of [
      'FOCUS_LIFT_SETTLE_DELAYS_MS',
      'scheduleMeasurement();',
      'requestAnimationFrame',
      'frames.forEach(cancelAnimationFrame)',
      'timers.forEach(clearTimeout)',
      'if (!focusedRef.current) return;',
    ]) expect(lift).toContain(token);
    expect(lift).toContain('resolvePreviewFocusLift');
    expect(lift).not.toContain('keyboardComposerLift');
  });

  it('removes the Barcode-specific keyboard offset and uses the shared non-scroll focus lift', () => {
    const cameraShell = read('src/modernization-preview/components/CameraCaptureShell.tsx');

    expect(cameraShell).toContain('PreviewFocusVisibilityLift');
    expect(cameraShell).toContain('active={barcodeInputFocused}');
    expect(cameraShell).toContain('bottom: barcodeFooterCenteredBottom');
    expect(cameraShell).not.toContain('barcodeFooterBottom');
    expect(cameraShell).not.toContain('previewViewport.keyboard.inset + previewSpacing.sm');
  });
});
