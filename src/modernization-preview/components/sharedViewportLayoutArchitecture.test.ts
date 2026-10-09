import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('shared Preview viewport interaction layout', () => {
  it('contains desktop web Camera/Barcode in a bounded shared capture frame', () => {
    const modal = read('src/modernization-preview/components/FullScreenCaptureModal.tsx');
    const camera = read('src/modernization-preview/components/CameraCaptureShell.tsx');
    expect(modal).toContain("Platform.OS === 'web'");
    expect(modal).toContain('viewport.baseline.width >= DESKTOP_CAPTURE_BREAKPOINT');
    expect(modal).toContain('viewport.baseline.height >= DESKTOP_CAPTURE_MIN_HEIGHT');
    expect(modal).toContain("presentationStyle={contained ? 'overFullScreen' : 'fullScreen'}");
    expect(modal).toContain('styles.containedOverlay');
    expect(modal).toContain('styles.containedFrame');
    expect(modal).toContain("height: '100%'");
    expect(modal).toContain('styles.immersiveFrame');
    expect(modal).toContain('immersiveFrame: { flex: 1 }');
    expect(modal).toContain("flexBasis: 'auto'");
    expect(modal).toContain('style={styles.backdrop}');
    expect(modal).toContain('zIndex: 1');
    expect(modal).not.toContain("root: { flex: 1");
    expect(modal).not.toContain('flex: 0,');
    expect(modal).toContain('DESKTOP_CAPTURE_MAX_WIDTH = 640');
    expect(modal).toContain('DESKTOP_CAPTURE_MAX_HEIGHT = 820');
    expect(camera).toContain('const frameHeight = contained ? modalHeight : stableCameraViewportHeight;');
    expect(camera).toContain("mode === 'barcode' && !contained");
    expect(camera).toContain('FullScreenCaptureModal');
    expect(camera).toContain('PreviewFocusRevealSurface');
  });

  it('shares one carousel owner', () => {
    const hero = read('src/modernization-preview/components/HeroCarousel.tsx');
    const shelf = read('src/modernization-preview/components/FoodShelf.tsx');
    expect(hero).toContain('usePreviewCarouselNavigation');
    expect(shelf).toContain('usePreviewCarouselNavigation');
    expect(hero).toContain('<CarouselArrowControls');
    expect(shelf).toContain('<CarouselArrowControls');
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
    expect(navigation).toContain('scrollController.scrollToBottom()');
    expect(navigation).toContain('scrollController.scrollToTop()');
  });

  it('keeps the tall Voice editing surface while sharing web/native focused-field reveal', () => {
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');
    const overlay = read('src/modernization-preview/components/Overlays.tsx');
    const providerWeb = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx');
    const providerNative = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.native.tsx');
    expect(voice).toContain('minHeight={voiceModalMinHeight}');
    expect(voice).toContain('contentFill');
    expect(voice).not.toContain('voiceCanvasCompact');
    expect(overlay).toContain('active={keyboardVisible}');
    expect(overlay).toContain('externalRevealOnly');
    expect(overlay).toContain('PreviewFocusScrollView');
    expect(providerWeb).toContain('registerFocusSurface');
    expect(providerNative).toContain('registerFocusSurface');
  });
});
