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

  it('anchors authenticated chrome at the Preview root, not at a keyboard-resizing child', () => {
    const root = read('src/modernization-preview/PreviewRoot.tsx');
    const shells = read('src/modernization-preview/components/Shells.tsx');
    const signals = read('src/modernization-preview/platform/keyboard/usePreviewViewportSignals.web.ts');
    const model = read('src/modernization-preview/interaction/viewport/viewportModel.ts');

    expect(root).toContain('const baselineHeight = viewport.baseline.height;');
    expect(root).toContain('viewport.pageAnchor.correctionY');
    expect(root).toContain('height: baselineHeight, flex: 0');
    expect(root).toContain('translateY: pagePanCorrection');
    expect(shells).toContain('<FloatingBottomNav');
    expect(shells).not.toContain('keyboardStableHeight');
    expect(signals).toContain('visualViewport?.pageTop');
    expect(signals).toContain('document.body?.getBoundingClientRect().top');
    expect(model).toContain('restingPageTop');
    expect(model).toContain('pageAnchor');
    expect(model).not.toContain('keyboardHeight + navBottomOffset');
  });

  it('preserves Voice modal geometry through keyboard focus instead of collapsing around its editor', () => {
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');
    expect(voice).toContain('minHeight={voiceModalMinHeight}');
    expect(voice).toContain('contentFill');
    expect(voice).toContain('onFocusChange={setTextFocused}');
    expect(voice).not.toContain('typingComposerVisible');
    expect(voice).not.toContain('voiceCanvasCompact');
    expect(voice).not.toContain('fixedTop={voiceModalViewportTop}');
  });

  it('uses the actual focused web element and registered scroll owners with the safe visible rect', () => {
    const provider = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx');

    for (const token of [
      'document.activeElement',
      'ownersRef',
      'candidate.element.contains(activeElement)',
      'viewport.safeVisibleRect',
      'intersectPreviewFocusRects',
      'resolvePreviewFocusRevealDelta',
      'owner.scrollToOffset',
      'owner.ensureScrollCapacity',
      "behavior: 'auto'",
      'PREVIEW_ACTIVE_SCROLL_SETTLE_MS',
    ]) expect(provider).toContain(token);
  });

  it('reveals web modal fields using the shared focus owner after the content scroll has settled', () => {
    const provider = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx');
    const target = read('src/modernization-preview/interaction/focus/focusedInputTarget.web.ts');
    const surface = read('src/modernization-preview/interaction/focus/PreviewFocusRevealSurface.tsx');
    expect(provider).toContain('registerFocusSurface');
    expect(provider).toContain('notifySurfacesAfterScroll');
    expect(provider).toContain('owner.ensureScrollCapacity(targetOffset)');
    expect(provider).toContain('resolvePreviewFocusScrollCapacity');
    expect(provider).toContain('owner.scrollToOffset(targetOffset)');
    const webScroll = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.web.tsx');
    expect(webScroll).toContain('extraBottomRef');
    expect(webScroll).toContain('setExtraBottom(next)');
    expect(webScroll).toContain('paddingBottom: originalBottom + extraBottom');
    expect(webScroll).toContain('resetScrollCapacity: clearFocusCapacity');
    expect(webScroll).toContain('if (!keyboard.visible) clearFocusCapacity()');
    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    expect(overlays).toContain('webSessionHeight');
    expect(overlays).toContain('height: Math.min(webSessionHeight, normalMaxHeight)');
    expect(overlays).toContain('active={keyboardVisible}');
    expect(target).toContain('document.activeElement');
    expect(target).toContain('element.getBoundingClientRect()');
    expect(surface).toContain('externalRevealOnly');
    expect(surface).toContain('viewport.safeVisibleRect');
  });

  it('measures native focus through the shared provider instead of automatic keyboard panning', () => {
    const nativeScroll = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.native.tsx');
    const nativeProvider = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.native.tsx');
    expect(nativeScroll).toContain('registerScrollOwner');
    expect(nativeScroll).toContain('getMetrics');
    expect(nativeScroll).toContain('<ScrollView');
    expect(nativeScroll).not.toContain('KeyboardAwareScrollView');
    for (const token of [
      'getPreviewFocusedInputTarget',
      'measureLayout',
      'measureInWindow',
      'viewport.safeVisibleRect',
      'resolvePreviewFocusRevealDelta',
      'resolvePreviewFocusScrollOffset',
      'registerFocusSurface',
    ]) expect(nativeProvider).toContain(token);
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

  it('uses shared focused-control geometry for both scrollable and non-scroll surfaces', () => {
    const model = read('src/modernization-preview/interaction/viewport/viewportModel.ts');
    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    const camera = read('src/modernization-preview/components/CameraCaptureShell.tsx');
    const captureModal = read('src/modernization-preview/components/FullScreenCaptureModal.tsx');
    const revealSurface = read('src/modernization-preview/interaction/focus/PreviewFocusRevealSurface.tsx');
    const focusModel = read('src/modernization-preview/interaction/focus/focusVisibilityModel.ts');

    expect(captureModal).toContain("Platform.OS === 'web'");
    expect(captureModal).toContain('<WebCaptureOverlay contained={contained} onClose={onClose}>');
    expect(captureModal).toContain('presentationStyle="fullScreen"');
    expect(captureModal).toContain('styles.containedFrame');
    expect(captureModal).not.toContain('transparent={contained}');
    expect(camera).toContain('const frameHeight = contained ? modalHeight : stableCameraViewportHeight');
    expect(captureModal).not.toContain('keyboardBottomInset');
    expect(captureModal).not.toContain('resolvePreviewKeyboardVisibleFrame');
    expect(model).not.toContain('resolvePreviewKeyboardVisibleFrame');
    expect(model).toContain('openingKeyboard');
    expect(model).toContain('closingKeyboard');

    expect(overlays).toContain('const naturalViewportHeight = viewportHeightOverride');
    expect(overlays).toContain('Math.max(viewportHeight, previewViewport.baseline.height)');
    expect(overlays).toContain('height: naturalViewportHeight');
    expect(overlays).toContain('PreviewFocusScrollView');
    expect(overlays).toContain('PreviewFocusRevealSurface');
    expect(overlays).toContain('externalRevealOnly');
    expect(overlays).toContain('active={keyboardVisible}');
    expect(overlays).not.toContain('top: keyboardTop');
    expect(overlays).not.toContain('bottom: keyboardBottomInset');
    expect(overlays).not.toContain('keyboardFrame.height');
    expect(overlays).not.toContain('modalRootHeight');

    for (const token of [
      'usePreviewViewport',
      'resolvePreviewFocusTranslation',
      'targetRef',
      'measureInWindow',
      'viewport.safeVisibleRect',
      'transform',
    ]) expect(revealSurface).toContain(token);

    expect(focusModel).toContain('resolvePreviewFocusRevealDelta');
    expect(focusModel).toContain('resolvePreviewFocusTranslation');
    expect(focusModel).toContain('prioritizeFieldInOverflowingSurface');

    expect(camera).toContain('PreviewFocusRevealSurface');
    expect(camera).toContain('active={barcodeInputFocused}');
    expect(camera).toContain('targetRef={barcodeInputRef}');
    expect(camera).toContain('ref={barcodeInputRef}');
    expect(camera).toContain('FullScreenCaptureModal');
    expect(camera).not.toContain('keyboardBottomInset');
    expect(camera).not.toContain('barcodeInputFocused ? { top:');
    expect(camera).not.toContain('PreviewFocusVisibilityLift');
  });

  it('preserves natural layout while each registered owner applies only its supported reveal strategy', () => {
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');
    const focusModel = read('src/modernization-preview/interaction/focus/focusVisibilityModel.ts');
    expect(voice).toContain('contentScrollEnabled');
    expect(voice).not.toContain('fixedTop={voiceModalViewportTop}');
    expect(voice).not.toContain('viewportHeightOverride={stableViewportHeight}');
    expect(voice).not.toContain('PreviewFocusVisibilityLift');
    expect(focusModel).not.toContain('resolvePreviewFocusLift');
    expect(focusModel).toContain('resolvePreviewFocusTranslation');
  });
});
