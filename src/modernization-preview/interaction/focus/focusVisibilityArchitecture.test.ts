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

  it('uses one keyboard-safe geometry owner for camera positioning and bounded modals', () => {
    const model = read('src/modernization-preview/interaction/viewport/viewportModel.ts');
    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    const camera = read('src/modernization-preview/components/CameraCaptureShell.tsx');
    expect(overlays).toContain('resolvePreviewKeyboardVisibleFrame');
    const captureModal = read('src/modernization-preview/components/FullScreenCaptureModal.tsx');
    expect(captureModal).toContain('resolvePreviewKeyboardVisibleFrame');
    expect(captureModal).toContain('presentationStyle="fullScreen"');
    expect(model).toContain('export function resolvePreviewKeyboardVisibleFrame');
    expect(model).toContain('openingKeyboard');
    expect(model).toContain('closingKeyboard');
    expect(overlays).toContain('top: keyboardTop');
    expect(overlays).toContain('modalRootHeight');
    expect(overlays).toContain('style={StyleSheet.absoluteFillObject}');
    expect(overlays).toContain('bottom: keyboardBottomInset');
    expect(overlays).toContain('keyboardFrame.height');
    expect(camera).toContain('modalHeight - keyboardBottomInset - barcodeFooterHeight');
    expect(camera).toContain('FullScreenCaptureModal');
    expect(camera).not.toContain('barcodeViewportExtension');
    expect(camera).not.toContain('barcodeViewportCompensation');
    expect(camera).not.toContain('translateY: barcodeViewportCompensation');
    expect(camera).not.toContain('PreviewFocusVisibilityLift');
  });

  it('keeps input visibility within containers rather than moving individual fields', () => {
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');
    const focusModel = read('src/modernization-preview/interaction/focus/focusVisibilityModel.ts');
    expect(voice).toContain('contentScrollEnabled');
    expect(voice).not.toContain('fixedTop={voiceModalViewportTop}');
    expect(voice).not.toContain('viewportHeightOverride={stableViewportHeight}');
    expect(voice).not.toContain('PreviewFocusVisibilityLift');
    expect(focusModel).not.toContain('resolvePreviewFocusLift');
  });
});
