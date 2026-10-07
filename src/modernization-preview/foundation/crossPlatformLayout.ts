import { previewLayout } from './tokens';

export function resolvePreviewBottomNavOffset(safeAreaBottom: number) {
  const normalizedInset = Number.isFinite(safeAreaBottom)
    ? Math.max(0, safeAreaBottom)
    : 0;

  return Math.max(
    previewLayout.bottomNavBottomGap,
    normalizedInset + 2,
  );
}
