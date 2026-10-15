import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('shared Preview viewport interaction layout', () => {
  it('hosts Photo/Barcode inside the Preview root instead of the full-window web Modal portal', () => {
    const modal = read('src/modernization-preview/components/FullScreenCaptureModal.tsx');
    const camera = read('src/modernization-preview/components/CameraCaptureShell.tsx');
    const root = read('src/modernization-preview/PreviewRoot.tsx');
    const overlayHost = read('src/modernization-preview/components/PreviewOverlayHost.tsx');
    const geometry = read('src/modernization-preview/foundation/modalGeometry.ts');

    expect(root).toContain('<PreviewOverlayHost />');
    expect(overlayHost).toContain('<CameraCaptureShell');
    expect(modal).toContain("if (web) {");
    expect(modal).toContain('<WebCaptureOverlay contained={contained} onClose={onClose}>');
    expect(modal).toContain('...StyleSheet.absoluteFillObject');
    expect(modal).toContain('zIndex: 6500');
    expect(modal).toContain("nativeID={scopeId}");
    expect(modal).toContain('usePreviewModalAccessibilityScope');
    expect(modal).toContain('style={styles.backdrop}');
    expect(modal).toContain('styles.captureFrame');
    expect(modal).toContain('styles.containedFrame');
    expect(modal).toContain('width: geometry.width, height: geometry.height');
    expect(modal).not.toContain('transparent={contained}');
    expect(modal).not.toContain("presentationStyle={contained ? 'overFullScreen' : 'fullScreen'}");
    expect(geometry).toContain('previewLayout.authenticatedMaxWidth');
    expect(geometry).toContain('PREVIEW_CAPTURE_MAX_WIDTH = 640');
    expect(geometry).toContain('PREVIEW_CAPTURE_MAX_HEIGHT = 820');
    expect(camera).toContain('const frameHeight = contained ? modalHeight : stableCameraViewportHeight;');
    expect(camera).toContain('FullScreenCaptureModal');
    expect(camera).toContain('PreviewFocusRevealSurface');
  });

  it('preserves native fullscreen presentation without a second capture implementation', () => {
    const modal = read('src/modernization-preview/components/FullScreenCaptureModal.tsx');
    expect(modal).toContain('<Modal');
    expect(modal).toContain('presentationStyle="fullScreen"');
    expect(modal).toContain('transparent={false}');
    expect(modal).toContain('styles.nativeImmersiveFrame');
    expect(modal).toContain('styles.webImmersiveFrame');
    expect(modal).toContain('nativeImmersiveFrame: {');
    expect(modal).toContain('flex: 1');
    expect(modal).not.toContain('root: { flex: 1');
  });

  it('shares one carousel owner', () => {
    const hero = read('src/modernization-preview/components/HeroCarousel.tsx');
    const shelf = read('src/modernization-preview/components/FoodShelf.tsx');
    expect(hero).toContain('usePreviewCarouselNavigation');
    expect(shelf).toContain('usePreviewCarouselNavigation');
    expect(hero).toContain('<CarouselArrowControls');
    expect(hero).toContain('edgeOverlap={showDesktopArrows}');
    expect(hero).toContain('showDesktopArrows && styles.webEdgeOverlap');
    expect(hero).toContain("webEdgeOverlap: { overflow: 'visible' }");
    const arrows = read('src/modernization-preview/components/CarouselArrowControls.tsx');
    expect(arrows).toContain('edgeOverlap = false');
    expect(arrows).toContain('edgeOverlap ? -size / 2 : inset');
    expect(arrows).toContain('{ left: horizontalInset }');
    expect(arrows).toContain('{ right: horizontalInset }');
    expect(shelf).toContain('edgeOverlap={showDesktopArrows}');
    expect(shelf).toContain('showDesktopArrows && styles.webEdgeOverlap');
    expect(shelf).toContain("webEdgeOverlap: { overflow: 'visible' }");
    expect(shelf).toContain("Platform.OS === 'web'");
    expect(shelf).toContain("styles.section, showDesktopArrows && styles.webEdgeOverlap");
    const tokens = read('src/modernization-preview/foundation/tokens.ts');
    expect(tokens).toContain('carouselNavigation: 36');
    expect(arrows).toContain('previewControlSizes.carouselNavigation');
    expect(arrows).not.toContain('size?: number');
    expect(hero).toContain('centerY={HERO_VERTICAL_SHADOW_SPACE + heroHeight / 2}');
    expect(shelf).toContain('centerY={previewAuthenticatedSectionGeometry.headerToContentGap + 60}');
    expect(hero).not.toContain('size={44}');
    expect(shelf).not.toContain('size={36}');
    expect(shelf).toContain('onScroll={navigation.onScroll}');

    expect(shelf).toContain('<CarouselArrowControls');
    // Tight dot centers: 12px pressable width + 4px gap = 16px, not the old 29px.
    // Keep the same 7px visual and expand touch reach without changing page routing.
    expect(hero).toContain("dotButton: { width: 12, height: 22");
    expect(hero).toContain('gap: previewSpacing.xxs');
    expect(hero).toContain('hitSlop={{ top: 11, bottom: 11, left: 6, right: 6 }}');
    expect(hero).toContain('dot: { width: 7, height: 7');
    expect(hero).toContain('accessibilityState={{ selected: index === navigation.activePage }}');
    expect(hero).toContain('onPress={() => navigation.goToPage(index)}');
    expect(hero).toContain('pagingEnabled');
    expect(shelf).toContain('snapToInterval={128}');
    expect(shelf).toContain('wheelEnabled:');
    const owner = read('src/modernization-preview/interaction/scroll/usePreviewCarouselNavigation.ts');
    expect(owner).toContain('measuredContentWidth');
    expect(owner).toContain('resolveCarouselTargetOffset');
  });

  it('keeps scroll assistant and floating overlays centered inside the authenticated workspace', () => {
    const shells = read('src/modernization-preview/components/Shells.tsx');
    const navigation = read('src/modernization-preview/components/ScrollNavigation.tsx');
    expect(shells).toContain('maxWidth: contentWidth');
    expect(shells).toContain('floatingOverlayWrap: {');
    expect(shells).toContain("width: '100%'");
    expect(shells).toContain("marginHorizontal: 'auto'");
    expect(shells).toContain('<AuthenticatedScrollJumpAction enabled scrollController={scrollController} />');
    const authenticatedShellStart = shells.indexOf('export function AuthenticatedScreenShell');
    const authenticatedShellEnd = shells.indexOf('const styles = StyleSheet.create', authenticatedShellStart);
    const authenticatedShell = shells.slice(authenticatedShellStart, authenticatedShellEnd);
    const publicChromeStart = shells.indexOf('export function PublicSiteChrome');
    const publicChromeEnd = shells.indexOf('export function AuthLoginShell', publicChromeStart);
    const publicChrome = shells.slice(publicChromeStart, publicChromeEnd);
    expect(authenticatedShell).toContain('const { state } = usePreviewState();');
    expect(publicChrome).not.toContain('const { state } = usePreviewState();');
    expect(authenticatedShell).toContain('const overlayActive = Boolean(state.overlay);');
    expect(shells).toContain('const pageFloatingOverlay = overlayActive ? undefined : floatingOverlay;');
    expect(shells).toContain('const pageScrollJumpEnabled = scrollJumpEnabled && !overlayActive;');
    expect(shells).toContain('{pageFloatingOverlay}');
    expect(navigation).toContain('scrollController.scrollToBottom()');
    expect(navigation).toContain('scrollController.scrollToTop()');
  });

  it('keeps stable Voice modal dimensions while sharing web/native focused-field reveal', () => {
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');
    const overlay = read('src/modernization-preview/components/Overlays.tsx');
    const providerWeb = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx');
    const providerNative = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.native.tsx');
    expect(voice).toContain('minHeight={voiceModalMinHeight}');
    expect(voice).toContain('fixedHeight={voiceModalMinHeight}');
    expect(voice).not.toContain('contentFill');
    expect(overlay).toContain('resolvedFixedHeight');
    expect(voice).not.toContain('voiceCanvasCompact');
    expect(voice).not.toContain('minHeight: 196');
    expect(voice).not.toContain('<View style={styles.gaugeSlot}>');
    expect(voice).toContain('styles.activitySlot');
    expect(overlay).toContain('active={keyboardVisible}');
    expect(overlay).toContain('externalRevealOnly');
    expect(overlay).toContain('PreviewFocusScrollView');
    expect(providerWeb).toContain('registerFocusSurface');
    expect(providerNative).toContain('registerFocusSurface');
  });
});
