/** Stable page selection for mouse, wheel, touch and native paging. */
export function resolveHeroPageIndex(offset: number, pageWidth: number, count: number): number {
  if (!Number.isFinite(pageWidth) || pageWidth <= 0 || count < 1) return 0;
  return Math.max(0, Math.min(count - 1, Math.round((Number(offset) || 0) / pageWidth)));
}

/** Bounded button/dot destinations. Empty carousels have no page to visit. */
export function resolveHeroPageTarget(requested: number, count: number): number {
  return Math.max(0, Math.min(Math.max(0, count - 1), Math.round(Number(requested) || 0)));
}

/** Count reachable page positions from measured content and viewport dimensions. */
export function resolveCarouselPageCount(contentWidth: number, viewportWidth: number, step: number): number {
  const extent = Math.max(0, (Number(contentWidth) || 0) - (Number(viewportWidth) || 0));
  if (!Number.isFinite(step) || step <= 0 || !Number.isFinite(viewportWidth) || viewportWidth <= 0) return 1;
  return extent <= 1 ? 1 : Math.ceil(extent / step) + 1;
}

/** Bound each carousel destination by the actual remaining scroll extent. */
export function resolveCarouselTargetOffset(page: number, step: number, maxOffset: number): number {
  const extent = Math.max(0, Number(maxOffset) || 0);
  const offset = Math.max(0, Number(page) || 0) * Math.max(0, Number(step) || 0);
  return Math.min(extent, offset);
}
