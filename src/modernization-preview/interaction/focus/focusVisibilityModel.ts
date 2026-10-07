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

export function resolvePreviewFocusLift(
  targetBeforeLift: PreviewFocusRect,
  safeVisibleRect: PreviewFocusRect,
  gap: number,
): number {
  const safeGap = Math.max(0, Number(gap) || 0);
  const requiredLift = Math.max(
    0,
    targetBeforeLift.bottom + safeGap - safeVisibleRect.bottom,
  );
  if (!requiredLift) return 0;

  const maxLiftBeforeTopClips = Math.max(
    0,
    targetBeforeLift.top - safeGap - safeVisibleRect.top,
  );

  return Math.min(requiredLift, maxLiftBeforeTopClips);
}
