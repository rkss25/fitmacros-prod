/** Stable page selection for mouse, wheel, touch and native paging. */
export function resolveHeroPageIndex(offset: number, pageWidth: number, count: number): number {
  if (!Number.isFinite(pageWidth) || pageWidth <= 0 || count < 1) return 0;
  return Math.max(0, Math.min(count - 1, Math.round((Number(offset) || 0) / pageWidth)));
}

/** Bounded button/dot destinations. Empty carousels have no page to visit. */
export function resolveHeroPageTarget(requested: number, count: number): number {
  return Math.max(0, Math.min(Math.max(0, count - 1), Math.round(Number(requested) || 0)));
}
