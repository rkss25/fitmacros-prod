import { describe, expect, it } from 'vitest';

import {
  intersectPreviewFocusRects,
  resolvePreviewFocusLift,
  resolvePreviewFocusRevealDelta,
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

  it('computes a reusable upward lift for non-scrollable focused surfaces', () => {
    expect(resolvePreviewFocusLift({
      left: 20,
      top: 470,
      right: 370,
      bottom: 530,
      width: 350,
      height: 60,
    }, visible, 12)).toBe(42);
  });

  it('returns zero lift when a non-scrollable target already fits', () => {
    expect(resolvePreviewFocusLift({
      left: 20,
      top: 420,
      right: 370,
      bottom: 470,
      width: 350,
      height: 50,
    }, visible, 12)).toBe(0);
  });
});
