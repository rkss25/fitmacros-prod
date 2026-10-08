import { describe, expect, it } from 'vitest';

import type { PreviewViewportSignals } from '../../platform/keyboard/viewportSignals.contract';
import {
  createPreviewViewportModel,
  resolvePreviewKeyboardVisibleFrame,
  PREVIEW_KEYBOARD_MIN_INSET,
  updatePreviewViewportModel,
} from './viewportModel';

const zeroInsets = Object.freeze({ top: 0, right: 0, bottom: 0, left: 0 });

function webSignals(overrides: Partial<PreviewViewportSignals> = {}): PreviewViewportSignals {
  return {
    source: 'web',
    layoutWidth: 390,
    layoutHeight: 844,
    visualWidth: 390,
    visualHeight: 844,
    viewportOffsetTop: 0,
    viewportOffsetLeft: 0,
    focusedTextInput: false,
    nativeKeyboardVisible: false,
    nativeKeyboardHeight: 0,
    ...overrides,
  };
}

function nativeSignals(overrides: Partial<PreviewViewportSignals> = {}): PreviewViewportSignals {
  return {
    source: 'native',
    layoutWidth: 390,
    layoutHeight: 844,
    visualWidth: 390,
    visualHeight: 844,
    viewportOffsetTop: 0,
    viewportOffsetLeft: 0,
    focusedTextInput: false,
    nativeKeyboardVisible: false,
    nativeKeyboardHeight: 0,
    ...overrides,
  };
}

describe('Preview viewport model', () => {
  it('resets the baseline on portrait-to-landscape rotation instead of inventing a keyboard', () => {
    const portrait = createPreviewViewportModel(webSignals(), zeroInsets);
    const landscape = updatePreviewViewportModel(
      portrait,
      webSignals({
        layoutWidth: 844,
        layoutHeight: 390,
        visualWidth: 844,
        visualHeight: 390,
      }),
      zeroInsets,
    );

    expect(landscape.snapshot.layout.orientation).toBe('landscape');
    expect(landscape.snapshot.baseline.height).toBe(390);
    expect(landscape.snapshot.keyboard.visible).toBe(false);
    expect(landscape.snapshot.keyboard.inset).toBe(0);
    expect(landscape.snapshot.layout.epoch).toBe(1);
  });

  it('resets again on landscape-to-portrait rotation', () => {
    const landscape = createPreviewViewportModel(
      webSignals({
        layoutWidth: 844,
        layoutHeight: 390,
        visualWidth: 844,
        visualHeight: 390,
      }),
      zeroInsets,
    );
    const portrait = updatePreviewViewportModel(landscape, webSignals(), zeroInsets);

    expect(portrait.snapshot.layout.orientation).toBe('portrait');
    expect(portrait.snapshot.baseline.height).toBe(844);
    expect(portrait.snapshot.keyboard.visible).toBe(false);
    expect(portrait.snapshot.layout.epoch).toBe(1);
  });

  it('treats split-screen or window resize without keyboard as a new baseline', () => {
    const wide = createPreviewViewportModel(
      webSignals({
        layoutWidth: 1200,
        layoutHeight: 900,
        visualWidth: 1200,
        visualHeight: 900,
      }),
      zeroInsets,
    );
    const resized = updatePreviewViewportModel(
      wide,
      webSignals({
        layoutWidth: 900,
        layoutHeight: 600,
        visualWidth: 900,
        visualHeight: 600,
      }),
      zeroInsets,
    );

    expect(resized.snapshot.baseline).toEqual({ width: 900, height: 600 });
    expect(resized.snapshot.keyboard.visible).toBe(false);
    expect(resized.snapshot.layout.epoch).toBe(1);
  });

  it('preserves the layout baseline when a focused web control opens the software keyboard', () => {
    const initial = createPreviewViewportModel(webSignals(), zeroInsets);
    const opened = updatePreviewViewportModel(
      initial,
      webSignals({
        layoutHeight: 500,
        visualHeight: 500,
        focusedTextInput: true,
      }),
      zeroInsets,
    );

    expect(opened.snapshot.baseline.height).toBe(844);
    expect(opened.snapshot.keyboard.visible).toBe(true);
    expect(opened.snapshot.keyboard.inset).toBe(344);
    expect(opened.snapshot.layout.epoch).toBe(0);
  });

  it('uses VisualViewport offset and safe-area insets to produce the safe visible rect', () => {
    const initial = createPreviewViewportModel(webSignals(), zeroInsets);
    const opened = updatePreviewViewportModel(
      initial,
      webSignals({
        visualHeight: 400,
        viewportOffsetTop: 100,
        focusedTextInput: true,
      }),
      { top: 20, right: 4, bottom: 12, left: 6 },
    );

    expect(opened.snapshot.keyboard.inset).toBe(344);
    expect(opened.snapshot.safeVisibleRect).toEqual({
      left: 6,
      top: 120,
      right: 386,
      bottom: 488,
      width: 380,
      height: 368,
    });
  });

  it('does not keep a stale keyboard inset after the web keyboard closes', () => {
    const initial = createPreviewViewportModel(webSignals(), zeroInsets);
    const opened = updatePreviewViewportModel(
      initial,
      webSignals({
        layoutHeight: 500,
        visualHeight: 500,
        focusedTextInput: true,
      }),
      zeroInsets,
    );
    const closed = updatePreviewViewportModel(opened, webSignals(), zeroInsets);

    expect(closed.snapshot.baseline.height).toBe(844);
    expect(closed.snapshot.keyboard.visible).toBe(false);
    expect(closed.snapshot.keyboard.inset).toBe(0);
    expect(closed.snapshot.layout.epoch).toBe(0);
  });

  it('resets to the new orientation baseline even if rotation happens while the keyboard is open', () => {
    const initial = createPreviewViewportModel(webSignals(), zeroInsets);
    const opened = updatePreviewViewportModel(
      initial,
      webSignals({
        visualHeight: 500,
        focusedTextInput: true,
      }),
      zeroInsets,
    );
    const rotated = updatePreviewViewportModel(
      opened,
      webSignals({
        layoutWidth: 844,
        layoutHeight: 390,
        visualWidth: 844,
        visualHeight: 250,
        focusedTextInput: true,
      }),
      zeroInsets,
    );

    expect(rotated.snapshot.baseline.height).toBe(390);
    expect(rotated.snapshot.keyboard.inset).toBe(140);
    expect(rotated.snapshot.keyboard.inset).toBeLessThan(390);
    expect(rotated.snapshot.layout.epoch).toBe(1);

    const settled = updatePreviewViewportModel(
      rotated,
      webSignals({
        layoutWidth: 844,
        layoutHeight: 390,
        visualWidth: 844,
        visualHeight: 390,
      }),
      zeroInsets,
    );
    expect(settled.snapshot.keyboard.visible).toBe(false);
    expect(settled.snapshot.baseline.height).toBe(390);
  });

  it('uses native keyboard events directly instead of inferring native keyboard state from layout shrinkage', () => {
    const initial = createPreviewViewportModel(nativeSignals(), zeroInsets);
    const opened = updatePreviewViewportModel(
      initial,
      nativeSignals({
        nativeKeyboardVisible: true,
        nativeKeyboardHeight: 300,
        focusedTextInput: true,
      }),
      zeroInsets,
    );

    expect(opened.snapshot.keyboard).toEqual({ visible: true, inset: 300 });
    expect(opened.snapshot.visual.height).toBe(544);
    expect(opened.snapshot.baseline.height).toBe(844);
  });

  it('keeps the web keyboard threshold explicit', () => {
    const initial = createPreviewViewportModel(webSignals(), zeroInsets);
    const belowThreshold = updatePreviewViewportModel(
      initial,
      webSignals({
        visualHeight: 844 - PREVIEW_KEYBOARD_MIN_INSET,
        focusedTextInput: true,
      }),
      zeroInsets,
    );

    expect(belowThreshold.snapshot.keyboard.visible).toBe(false);
    expect(belowThreshold.snapshot.keyboard.inset).toBe(0);
  });
  it('preserves the baseline before VisualViewport finishes reporting an opening iOS keyboard', () => {
    const initial = createPreviewViewportModel(webSignals(), zeroInsets);
    const intermediate = updatePreviewViewportModel(initial, webSignals({
      layoutHeight: 500,
      visualHeight: 844,
      focusedTextInput: true,
    }), zeroInsets);
    expect(intermediate.snapshot.baseline.height).toBe(844);
    expect(intermediate.snapshot.layout.epoch).toBe(0);

    const opened = updatePreviewViewportModel(intermediate, webSignals({
      layoutHeight: 500,
      visualHeight: 500,
      focusedTextInput: true,
    }), zeroInsets);
    expect(opened.snapshot.keyboard).toEqual({ visible: true, inset: 344 });
    expect(opened.snapshot.baseline.height).toBe(844);
    expect(resolvePreviewKeyboardVisibleFrame(opened.snapshot)).toEqual({
      top: 0, bottom: 500, height: 500, bottomInset: 344,
    });
  });

  it('holds the baseline through keyboard dismissal before layout height is restored', () => {
    const initial = createPreviewViewportModel(webSignals(), zeroInsets);
    const opened = updatePreviewViewportModel(initial, webSignals({
      layoutHeight: 500,
      visualHeight: 500,
      focusedTextInput: true,
    }), zeroInsets);
    const intermediate = updatePreviewViewportModel(opened, webSignals({
      layoutHeight: 500,
      visualHeight: 844,
      focusedTextInput: false,
    }), zeroInsets);
    expect(intermediate.snapshot.baseline.height).toBe(844);
    const closed = updatePreviewViewportModel(intermediate, webSignals(), zeroInsets);
    expect(closed.snapshot.baseline.height).toBe(844);
    expect(closed.snapshot.keyboard.visible).toBe(false);
  });

  it('clamps modal and anchored-field geometry to the safe visible window without translation', () => {
    const initial = createPreviewViewportModel(webSignals(), zeroInsets);
    const opened = updatePreviewViewportModel(initial, webSignals({
      visualHeight: 400,
      viewportOffsetTop: 100,
      focusedTextInput: true,
    }), { top: 20, right: 0, bottom: 12, left: 0 });
    expect(resolvePreviewKeyboardVisibleFrame(opened.snapshot)).toEqual({
      top: 120, bottom: 488, height: 368, bottomInset: 356,
    });
    const nativeOpen = updatePreviewViewportModel(
      createPreviewViewportModel(nativeSignals(), zeroInsets),
      nativeSignals({ nativeKeyboardVisible: true, nativeKeyboardHeight: 300 }),
      { top: 20, right: 0, bottom: 12, left: 0 },
    );
    expect(resolvePreviewKeyboardVisibleFrame(nativeOpen.snapshot)).toEqual({
      top: 20, bottom: 532, height: 512, bottomInset: 312,
    });
  });

  it('resets the keyboard baseline on real orientation change while an input is focused', () => {
    const initial = createPreviewViewportModel(webSignals(), zeroInsets);
    const opened = updatePreviewViewportModel(initial, webSignals({
      layoutHeight: 500, visualHeight: 500, focusedTextInput: true,
    }), zeroInsets);
    const landscape = updatePreviewViewportModel(opened, webSignals({
      layoutWidth: 844, layoutHeight: 390, visualWidth: 844,
      visualHeight: 270, focusedTextInput: true,
    }), zeroInsets);
    expect(landscape.snapshot.baseline.height).toBe(390);
    expect(landscape.snapshot.layout.epoch).toBe(1);
  });

  it('does not double-subtract a native keyboard when the reported layout has already resized', () => {
    const fullScreen = createPreviewViewportModel(nativeSignals(), zeroInsets);
    const resized = updatePreviewViewportModel(fullScreen, nativeSignals({
      layoutHeight: 544,
      nativeKeyboardVisible: true,
      nativeKeyboardHeight: 300,
      focusedTextInput: true,
    }), { top: 20, left: 0, right: 0, bottom: 12 });
    expect(resized.snapshot.baseline.height).toBe(844);
    expect(resized.snapshot.visual.height).toBe(544);
    expect(resolvePreviewKeyboardVisibleFrame(resized.snapshot)).toEqual({
      top: 20, bottom: 532, height: 512, bottomInset: 312,
    });
  });

});
