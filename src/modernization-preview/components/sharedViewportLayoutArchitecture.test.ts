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
    expect(modal).toContain('flexGrow: 0');
    expect(modal).not.toContain('flex: 0,');
    expect(modal).toContain('DESKTOP_CAPTURE_MAX_WIDTH = 640');
    expect(modal).toContain('DESKTOP_CAPTURE_MAX_HEIGHT = 820');
    expect(camera).toContain('const frameHeight = contained ? modalHeight : stableCameraViewportHeight;');
    expect(camera).toContain("mode === 'barcode' && !contained");
    expect(camera).toContain('FullScreenCaptureModal');
    expect(camera).toContain('PreviewFocusRevealSurface');
  });

  it('keeps one shared carousel interaction owner for web and native', () => {
    const carousel = read('src/modernization-preview/components/HeroCarousel.tsx');
    for (const token of [
      "Platform.OS === 'web'",
      'ref={scrollRef}',
      'pagingEnabled',
      'scrollSnapType',
      'scrollSnapAlign',
      'onScroll={updateActivePage}',
      'onMomentumScrollEnd={updateActivePage}',
      "accessibilityLabel=\"Previous hero card\"",
      "accessibilityLabel=\"Next hero card\"",
      'resolveHeroPageIndex',
      'resolveHeroPageTarget',
      'scrollRef.current?.scrollTo',
    ]) expect(carousel).toContain(token);
    expect(carousel).not.toContain('PanResponder.create');
  });

  it('makes Top Picks navigable on desktop through the shared carousel paging model', () => {
    const shelf = read('src/modernization-preview/components/FoodShelf.tsx');
    expect(shelf).toContain('resolveHeroPageIndex');
    expect(shelf).toContain('resolveHeroPageTarget');
    expect(shelf).toContain('ref={scrollRef}');
    expect(shelf).toContain('accessibilityLabel="Previous top pick"');
    expect(shelf).toContain('accessibilityLabel="Next top pick"');
    expect(shelf).toContain("scrollSnapType: 'x proximity'");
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
