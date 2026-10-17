import { previewLayout, previewModalGeometry, previewSpacing } from './tokens';

export type PreviewModalViewportGeometry = Readonly<{
  availableHeight: number;
  maxHeight: number;
  minHeight?: number;
}>;

export function resolvePreviewModalViewportGeometry(
  viewportHeight: number,
  requestedMinHeight?: number,
): PreviewModalViewportGeometry {
  const normalizedViewportHeight = Number.isFinite(viewportHeight)
    ? Math.max(0, viewportHeight)
    : 0;
  const availableHeight = Math.max(
    0,
    normalizedViewportHeight - previewSpacing.lg * 2,
  );
  const preferredMaxHeight = Math.max(
    previewModalGeometry.minimumHeight,
    Math.round(normalizedViewportHeight * previewModalGeometry.normalMaxHeightRatio),
  );
  const maxHeight = Math.min(availableHeight, preferredMaxHeight);
  const minHeight = requestedMinHeight === undefined
    ? undefined
    : Math.min(Math.max(0, requestedMinHeight), maxHeight);

  return Object.freeze({
    availableHeight,
    maxHeight,
    minHeight,
  });
}

/**
 * Keep text-based modal insets content-aware so short descriptions do not
 * reserve the full multi-line overflow viewport.
 * This geometry is shared by both web and native presentations.
 */
export function resolvePreviewModalTextViewportHeights(
  contentHeight: number,
  minimumLineHeight: number,
  collapsedMaximumHeight: number,
  expandedMaximumHeight: number,
) {
  const measuredHeight = Number.isFinite(contentHeight)
    ? Math.max(minimumLineHeight, Math.ceil(contentHeight))
    : minimumLineHeight;
  const collapsedHeight = Math.min(collapsedMaximumHeight, measuredHeight);
  const expandedHeight = Math.max(collapsedHeight, Math.min(expandedMaximumHeight, measuredHeight));
  return { collapsedHeight, expandedHeight };
}

/**
 * Camera dialog dimensions are derived from the Preview's stable, visible
 * workspace rather than a React Native Web full-window Modal portal.
 * Keeping this model pure allows desktop/mobile/landscape constraints to be
 * checked without initializing a camera device.
 */
export const PREVIEW_CAPTURE_DESKTOP_MIN_WIDTH = 768;
export const PREVIEW_CAPTURE_DESKTOP_MIN_HEIGHT = 500;
export const PREVIEW_CAPTURE_MAX_WIDTH = 640;
export const PREVIEW_CAPTURE_MAX_HEIGHT = 820;
export const PREVIEW_CAPTURE_GUTTER = 24;

export type PreviewCaptureHostGeometry = Readonly<{
  contained: boolean;
  width: number;
  height: number;
}>;

export function resolvePreviewCaptureHostGeometry(
  layoutWidth: number,
  baselineWidth: number,
  baselineHeight: number,
  isWeb: boolean,
): PreviewCaptureHostGeometry {
  const viewportWidth = Math.max(0, Number.isFinite(layoutWidth) ? layoutWidth : 0);
  const stableWidth = Math.max(0, Number.isFinite(baselineWidth) ? baselineWidth : 0);
  const stableHeight = Math.max(0, Number.isFinite(baselineHeight) ? baselineHeight : 0);
  const contained = isWeb
    && stableWidth >= PREVIEW_CAPTURE_DESKTOP_MIN_WIDTH
    && stableHeight >= PREVIEW_CAPTURE_DESKTOP_MIN_HEIGHT;

  if (!contained) return Object.freeze({
    contained: false,
    width: viewportWidth,
    height: stableHeight,
  });

  // The centered frame is bounded by both the actual Preview workspace and
  // the usable viewport, with gutters on every side.
  const workspaceWidth = Math.min(viewportWidth, previewLayout.authenticatedMaxWidth);
  return Object.freeze({
    contained: true,
    width: Math.max(0, Math.min(PREVIEW_CAPTURE_MAX_WIDTH, workspaceWidth - PREVIEW_CAPTURE_GUTTER * 2)),
    height: Math.max(0, Math.min(PREVIEW_CAPTURE_MAX_HEIGHT, stableHeight - PREVIEW_CAPTURE_GUTTER * 2)),
  });
}
