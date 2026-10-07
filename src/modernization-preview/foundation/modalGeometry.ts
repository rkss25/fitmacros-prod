import { previewModalGeometry, previewSpacing } from './tokens';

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
