import type { PreviewFocusRect } from './focusVisibility.contract';

export type PreviewFocusRevealDelta = Readonly<{
  x: number;
  y: number;
}>;

export function intersectPreviewFocusRects(
  first: PreviewFocusRect,
  second: PreviewFocusRect,
): PreviewFocusRect {
  const left = Math.max(first.left, second.left);
  const top = Math.max(first.top, second.top);
  const right = Math.max(left, Math.min(first.right, second.right));
  const bottom = Math.max(top, Math.min(first.bottom, second.bottom));

  return {
    left,
    top,
    right,
    bottom,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

export function resolvePreviewFocusRevealDelta(
  target: PreviewFocusRect,
  visible: PreviewFocusRect,
  gap: number,
): PreviewFocusRevealDelta {
  const safeGap = Math.max(0, Number(gap) || 0);

  let x = 0;
  let y = 0;

  if (target.left - safeGap < visible.left) {
    x = target.left - safeGap - visible.left;
  } else if (target.right + safeGap > visible.right) {
    x = target.right + safeGap - visible.right;
  }

  if (target.top - safeGap < visible.top) {
    y = target.top - safeGap - visible.top;
  } else if (target.bottom + safeGap > visible.bottom) {
    y = target.bottom + safeGap - visible.bottom;
  }

  return { x, y };
}



/**
 * Determine the minimum temporary bottom capacity that lets a scroll body
 * expose an obscured field without moving the whole modal. No fixed keyboard
 * height is added. The resulting offset is clamped by actual scroll extent.
 */
export function resolvePreviewFocusScrollCapacity(
  currentOffset: number,
  revealDelta: number,
  scrollHeight: number,
  viewportHeight: number,
): Readonly<{ targetOffset: number; extraBottom: number }> {
  const current = Math.max(0, Number(currentOffset) || 0);
  const delta = Number.isFinite(revealDelta) ? revealDelta : 0;
  const desired = Math.max(0, current + delta);
  const actualExtent = Math.max(0, (Number(scrollHeight) || 0) - (Number(viewportHeight) || 0));
  return {
    targetOffset: desired,
    extraBottom: Math.max(0, desired - actualExtent),
  };
}

/** Clamp a native reveal to real scroll content instead of adding keyboard padding. */
export function resolvePreviewFocusScrollOffset(
  currentOffset: number,
  revealDelta: number,
  contentHeight: number,
  viewportHeight: number,
): number {
  const extent = Math.max(0, (Number(contentHeight) || 0) - (Number(viewportHeight) || 0));
  const current = Math.max(0, Math.min(extent, Number(currentOffset) || 0));
  return Math.max(0, Math.min(extent, current + (Number(revealDelta) || 0)));
}

function clampPreviewFocusTranslationAxis(
  desired: number,
  surfaceStart: number,
  surfaceEnd: number,
  visibleStart: number,
  visibleEnd: number,
  gap: number,
) {
  if (desired < 0) {
    const minimum = Math.min(0, visibleStart + gap - surfaceStart);
    return Math.max(desired, minimum);
  }
  if (desired > 0) {
    const maximum = Math.max(0, visibleEnd - gap - surfaceEnd);
    return Math.min(desired, maximum);
  }
  return 0;
}

/**
 * Converts focused-control reveal delta into a temporary transform for a
 * non-scrollable surface. The focused rect determines whether movement is
 * needed; the surface rect only clamps that movement so the correction does
 * not push the surrounding layout outside the safe visible bounds.
 */
export function resolvePreviewFocusTranslation(
  target: PreviewFocusRect,
  surface: PreviewFocusRect,
  visible: PreviewFocusRect,
  gap: number,
  prioritizeFieldInOverflowingSurface = false,
): PreviewFocusRevealDelta {
  const safeGap = Math.max(0, Number(gap) || 0);
  const reveal = resolvePreviewFocusRevealDelta(target, visible, safeGap);

  return {
    x: clampPreviewFocusTranslationAxis(
      -reveal.x,
      surface.left,
      surface.right,
      visible.left,
      visible.right,
      safeGap,
    ),
    // When a tall modal exceeds the keyboard-visible viewport, the field
    // takes precedence over keeping the whole modal in view. Small focused
    // surfaces such as Barcode retain their existing strict clamp.
    y: prioritizeFieldInOverflowingSurface
      && surface.height > Math.max(0, visible.height - safeGap * 2)
      ? -reveal.y
      : clampPreviewFocusTranslationAxis(
        -reveal.y,
        surface.top,
        surface.bottom,
        visible.top,
        visible.bottom,
        safeGap,
      ),
  };
}
