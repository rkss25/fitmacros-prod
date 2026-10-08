import type { PreviewViewportSignals } from '../../platform/keyboard/viewportSignals.contract';
import type {
  PreviewViewportInsets,
  PreviewViewportModelState,
  PreviewViewportOrientation,
  PreviewViewportRect,
  PreviewViewportSnapshot,
} from './viewportTypes';

export const PREVIEW_KEYBOARD_MIN_INSET = 120;

export type PreviewKeyboardVisibleFrame = Readonly<{
  top: number;
  bottom: number;
  height: number;
  bottomInset: number;
}>;

/**
 * One layout-viewport coordinate system for keyboard-aware overlays and anchored controls.
 * The frame never translates content: its edges bound containers within the visible area.
 */
export function resolvePreviewKeyboardVisibleFrame(viewport: PreviewViewportSnapshot): PreviewKeyboardVisibleFrame {
  const layoutHeight = Math.max(viewport.layout.height, viewport.baseline.height);
  const top = Math.min(layoutHeight, Math.max(0, viewport.safeVisibleRect.top));
  const bottom = Math.min(layoutHeight, Math.max(top, viewport.safeVisibleRect.bottom));
  return {
    top,
    bottom,
    height: Math.max(0, bottom - top),
    bottomInset: Math.max(0, layoutHeight - bottom),
  };
}

const DIMENSION_EPSILON = 1;
const WIDTH_RESET_THRESHOLD = 8;

function normalizeDimension(value: number, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : Math.max(0, fallback);
}

function normalizeInset(value: number) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}

export function resolvePreviewViewportOrientation(width: number, height: number): PreviewViewportOrientation {
  return width >= height ? 'landscape' : 'portrait';
}

function buildRect(left: number, top: number, width: number, height: number): PreviewViewportRect {
  const safeLeft = normalizeDimension(left);
  const safeTop = normalizeDimension(top);
  const safeWidth = normalizeDimension(width);
  const safeHeight = normalizeDimension(height);
  return {
    left: safeLeft,
    top: safeTop,
    right: safeLeft + safeWidth,
    bottom: safeTop + safeHeight,
    width: safeWidth,
    height: safeHeight,
  };
}

function buildSafeVisibleRect(visual: PreviewViewportRect, insets: PreviewViewportInsets): PreviewViewportRect {
  const left = Math.min(visual.right, visual.left + normalizeInset(insets.left));
  const top = Math.min(visual.bottom, visual.top + normalizeInset(insets.top));
  const right = Math.max(left, visual.right - normalizeInset(insets.right));
  const bottom = Math.max(top, visual.bottom - normalizeInset(insets.bottom));

  return {
    left,
    top,
    right,
    bottom,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

function computeWebKeyboardInset(
  baselineHeight: number,
  signals: PreviewViewportSignals,
) {
  const visibleBottom = signals.viewportOffsetTop + signals.visualHeight;
  const rawInset = Math.max(0, baselineHeight - visibleBottom);
  const visible = signals.focusedTextInput && rawInset > PREVIEW_KEYBOARD_MIN_INSET;
  return {
    visible,
    inset: visible ? rawInset : 0,
  };
}

function computeNativeKeyboardInset(signals: PreviewViewportSignals) {
  const inset = signals.nativeKeyboardVisible
    ? Math.max(0, Math.min(signals.layoutHeight, signals.nativeKeyboardHeight))
    : 0;

  return {
    visible: signals.nativeKeyboardVisible && inset > 0,
    inset,
  };
}

function createSnapshot({
  signals,
  insets,
  baselineWidth,
  baselineHeight,
  layoutEpoch,
}: {
  signals: PreviewViewportSignals;
  insets: PreviewViewportInsets;
  baselineWidth: number;
  baselineHeight: number;
  layoutEpoch: number;
}): PreviewViewportSnapshot {
  const layoutWidth = normalizeDimension(signals.layoutWidth);
  const layoutHeight = normalizeDimension(signals.layoutHeight);
  const orientation = resolvePreviewViewportOrientation(layoutWidth, layoutHeight);
  const keyboard = signals.source === 'native'
    ? computeNativeKeyboardInset(signals)
    : computeWebKeyboardInset(baselineHeight, signals);

  const visualWidth = normalizeDimension(signals.visualWidth, layoutWidth);
  // Android may already report a keyboard-resized window. Always derive the
  // native visible edge from the unoccluded baseline to avoid double subtraction.
  const visualHeight = signals.source === 'native'
    ? Math.max(0, Math.max(layoutHeight, baselineHeight) - keyboard.inset)
    : normalizeDimension(signals.visualHeight, layoutHeight);
  const visual = buildRect(
    normalizeDimension(signals.viewportOffsetLeft),
    normalizeDimension(signals.viewportOffsetTop),
    visualWidth,
    visualHeight,
  );

  return {
    layout: {
      width: layoutWidth,
      height: layoutHeight,
      orientation,
      epoch: layoutEpoch,
    },
    baseline: {
      width: baselineWidth,
      height: baselineHeight,
    },
    visual,
    safeVisibleRect: buildSafeVisibleRect(visual, insets),
    keyboard,
  };
}

export function createPreviewViewportModel(
  signals: PreviewViewportSignals,
  insets: PreviewViewportInsets,
): PreviewViewportModelState {
  const baselineWidth = normalizeDimension(signals.layoutWidth);
  const baselineHeight = normalizeDimension(signals.layoutHeight);

  return {
    snapshot: createSnapshot({
      signals,
      insets,
      baselineWidth,
      baselineHeight,
      layoutEpoch: 0,
    }),
  };
}

export function updatePreviewViewportModel(
  previous: PreviewViewportModelState,
  signals: PreviewViewportSignals,
  insets: PreviewViewportInsets,
): PreviewViewportModelState {
  const previousSnapshot = previous.snapshot;
  const layoutWidth = normalizeDimension(signals.layoutWidth);
  const layoutHeight = normalizeDimension(signals.layoutHeight);
  const orientation = resolvePreviewViewportOrientation(layoutWidth, layoutHeight);

  const widthDelta = Math.abs(layoutWidth - previousSnapshot.layout.width);
  const heightDelta = Math.abs(layoutHeight - previousSnapshot.layout.height);
  const widthChanged = widthDelta > DIMENSION_EPSILON;
  const heightChanged = heightDelta > DIMENSION_EPSILON;
  const orientationChanged = orientation !== previousSnapshot.layout.orientation;

  const candidateKeyboard = signals.source === 'native'
    ? computeNativeKeyboardInset(signals)
    : computeWebKeyboardInset(previousSnapshot.baseline.height, signals);

  const widthRequiresReset = widthDelta > WIDTH_RESET_THRESHOLD;
  // On mobile web, the layout dimension can shrink one event before VisualViewport reports
  // the keyboard. Preserve the baseline while a focused input is opening the keyboard;
  // otherwise that one intermediate frame becomes the new "full screen" height.
  const sameWidthAsBaseline = Math.abs(layoutWidth - previousSnapshot.baseline.width) <= WIDTH_RESET_THRESHOLD;
  const keyboardSizedShrink = layoutHeight < previousSnapshot.baseline.height - PREVIEW_KEYBOARD_MIN_INSET;
  const openingKeyboard = signals.source === 'web'
    && signals.focusedTextInput
    && sameWidthAsBaseline
    && keyboardSizedShrink;
  const closingKeyboard = previousSnapshot.keyboard.visible
    && !candidateKeyboard.visible
    && sameWidthAsBaseline
    && keyboardSizedShrink;
  const restoredToExistingBaseline = previousSnapshot.keyboard.visible
    && !candidateKeyboard.visible
    && sameWidthAsBaseline
    && Math.abs(layoutHeight - previousSnapshot.baseline.height) <= WIDTH_RESET_THRESHOLD;

  const genuineLayoutChange = orientationChanged
    || widthRequiresReset
    || (!candidateKeyboard.visible
      && !openingKeyboard
      && !closingKeyboard
      && !restoredToExistingBaseline
      && (widthChanged || heightChanged));

  const baselineWidth = genuineLayoutChange ? layoutWidth : previousSnapshot.baseline.width;
  const baselineHeight = genuineLayoutChange ? layoutHeight : previousSnapshot.baseline.height;
  const layoutEpoch = genuineLayoutChange
    ? previousSnapshot.layout.epoch + 1
    : previousSnapshot.layout.epoch;

  return {
    snapshot: createSnapshot({
      signals,
      insets,
      baselineWidth,
      baselineHeight,
      layoutEpoch,
    }),
  };
}
