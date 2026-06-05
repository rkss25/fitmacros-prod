export const SCROLLING_CLASS_NAME = 'fitmacros-scroll-active';
export const VERTICAL_SCROLL_REVEAL_CLASS = 'fitmacros-scroll-reveal';
export const HORIZONTAL_SCROLL_REVEAL_CLASS = 'fitmacros-scroll-inline';

export const LIST_SCROLL_CONFIG = {
  todayLog: {
    visibleItems: 5,
    rowHeight: 62,
    gap: 8,
  },
  historyDayBlocks: {
    visibleItems: 5,
    rowHeight: 112,
    gap: 8,
  },
  historyDetail: {
    visibleItems: 5,
    rowHeight: 62,
    gap: 8,
  },
  quickLog: {
    visibleItems: 3,
    rowHeight: 62,
    gap: 8,
  },
  mealTemplates: {
    visibleItems: 5,
    rowHeight: 72,
    gap: 8,
  },
};

export function getScrollableListMaxHeight({
  visibleItems,
  rowHeight,
  gap = 8,
  buffer = 4,
}) {
  const safeVisibleItems = Math.max(Number(visibleItems || 0), 0);
  const safeRowHeight = Math.max(Number(rowHeight || 0), 0);
  const safeGap = Math.max(Number(gap || 0), 0);

  if (safeVisibleItems === 0 || safeRowHeight === 0) {
    return 0;
  }

  return (
    safeVisibleItems * safeRowHeight +
    Math.max(safeVisibleItems - 1, 0) * safeGap +
    Math.max(Number(buffer || 0), 0)
  );
}

// FILE: /src/lib/ui/scrollBehavior.js
