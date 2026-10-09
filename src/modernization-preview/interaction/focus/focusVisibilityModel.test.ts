import { describe, expect, it } from 'vitest';

import {
  intersectPreviewFocusRects,
  resolvePreviewFocusRevealDelta,
  resolvePreviewFocusScrollCapacity,
  resolvePreviewFocusScrollOffset,
  resolvePreviewFocusTranslation,
} from './focusVisibilityModel';

const visible = {
  left: 0,
  top: 20,
  right: 390,
  bottom: 500,
  width: 390,
  height: 480,
} as const;

describe('Preview focus visibility model', () => {
  it('does not scroll a focused control that is already inside the safe visible rect', () => {
    expect(resolvePreviewFocusRevealDelta({
      left: 24,
      top: 100,
      right: 366,
      bottom: 148,
      width: 342,
      height: 48,
    }, visible, 12)).toEqual({ x: 0, y: 0 });
  });

  it('uses the focused control position rather than container or keyboard size when no reveal is needed', () => {
    expect(resolvePreviewFocusRevealDelta({
      left: 32,
      top: 360,
      right: 358,
      bottom: 408,
      width: 326,
      height: 48,
    }, visible, 12)).toEqual({ x: 0, y: 0 });
  });

  it('returns the smallest downward scroll needed to reveal a control below the safe rect', () => {
    expect(resolvePreviewFocusRevealDelta({
      left: 24,
      top: 474,
      right: 366,
      bottom: 522,
      width: 342,
      height: 48,
    }, visible, 12)).toEqual({ x: 0, y: 34 });
  });

  it('returns the smallest upward scroll needed to reveal a control above the safe rect', () => {
    expect(resolvePreviewFocusRevealDelta({
      left: 24,
      top: 4,
      right: 366,
      bottom: 52,
      width: 342,
      height: 48,
    }, visible, 12)).toEqual({ x: 0, y: -28 });
  });

  it('intersects a registered scroll owner with the Preview safe visible rect', () => {
    expect(intersectPreviewFocusRects(visible, {
      left: 16,
      top: 80,
      right: 374,
      bottom: 620,
      width: 358,
      height: 540,
    })).toEqual({
      left: 16,
      top: 80,
      right: 374,
      bottom: 500,
      width: 358,
      height: 420,
    });
  });

  it('adds only the actual missing scroll range for a focused field, not keyboard height', () => {
    expect(resolvePreviewFocusScrollCapacity(0, 34, 420, 420)).toEqual({
      targetOffset: 34, extraBottom: 34,
    });
    expect(resolvePreviewFocusScrollCapacity(30, 20, 700, 420)).toEqual({
      targetOffset: 50, extraBottom: 0,
    });
    expect(resolvePreviewFocusScrollCapacity(110, 34, 520, 420)).toEqual({
      targetOffset: 144, extraBottom: 44,
    });
    expect(resolvePreviewFocusScrollCapacity(80, -28, 520, 420)).toEqual({
      targetOffset: 52, extraBottom: 0,
    });
    expect(resolvePreviewFocusScrollCapacity(0, 34, 400, 420)).toEqual({
      targetOffset: 34, extraBottom: 34,
    });
  });

  it('bounds native scrolling by real content extent, including an unscrollable small modal', () => {
    expect(resolvePreviewFocusScrollOffset(0, 32, 400, 420)).toBe(0);
    expect(resolvePreviewFocusScrollOffset(10, 34, 640, 500)).toBe(44);
    expect(resolvePreviewFocusScrollOffset(125, 34, 640, 500)).toBe(140);
    expect(resolvePreviewFocusScrollOffset(6, -28, 640, 500)).toBe(0);
  });

  it('does not translate a non-scroll surface when the focused field is already visible', () => {
    expect(resolvePreviewFocusTranslation({
      left: 90,
      top: 360,
      right: 300,
      bottom: 408,
      width: 210,
      height: 48,
    }, {
      left: 60,
      top: 300,
      right: 330,
      bottom: 620,
      width: 270,
      height: 320,
    }, visible, 12)).toEqual({ x: 0, y: 0 });
  });

  it('translates only the minimum amount required to reveal an obscured focused field', () => {
    expect(resolvePreviewFocusTranslation({
      left: 90,
      top: 474,
      right: 300,
      bottom: 522,
      width: 210,
      height: 48,
    }, {
      left: 60,
      top: 300,
      right: 330,
      bottom: 560,
      width: 270,
      height: 260,
    }, visible, 12)).toEqual({ x: 0, y: -34 });
  });

  it('prioritizes the focused field inside a tall modal when the keyboard leaves less space than the panel', () => {
    const target = { left: 90, top: 474, right: 300, bottom: 522, width: 210, height: 48 };
    const tallPanel = { left: 60, top: 44, right: 330, bottom: 560, width: 270, height: 516 };
    expect(resolvePreviewFocusTranslation(target, tallPanel, visible, 12, true))
      .toEqual({ x: 0, y: -34 });
    // The ordinary Barcode/footer surface still obeys its original clamp.
    expect(resolvePreviewFocusTranslation(target, tallPanel, visible, 12))
      .toEqual({ x: 0, y: -12 });
  });

  it('does not translate an already visible modal field, even with overflow priority', () => {
    expect(resolvePreviewFocusTranslation({
      left: 90, top: 360, right: 300, bottom: 408, width: 210, height: 48,
    }, {
      left: 60, top: 44, right: 330, bottom: 560, width: 270, height: 516,
    }, visible, 12, true)).toEqual({ x: 0, y: 0 });
  });

  it('clamps temporary translation so focus correction does not push the surface above the safe viewport', () => {
    expect(resolvePreviewFocusTranslation({
      left: 90,
      top: 474,
      right: 300,
      bottom: 522,
      width: 210,
      height: 48,
    }, {
      left: 60,
      top: 44,
      right: 330,
      bottom: 560,
      width: 270,
      height: 516,
    }, visible, 12)).toEqual({ x: 0, y: -12 });
  });

});
