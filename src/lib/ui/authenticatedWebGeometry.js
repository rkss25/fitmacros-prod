export const AUTHENTICATED_CONTENT_FRAME_SELECTOR = '[data-authenticated-content-frame="true"]';
export const AUTHENTICATED_SCROLL_FRAME_SELECTOR = '.fitmacros-content-frame';
export const AUTHENTICATED_BOTTOM_NAV_SELECTOR = 'nav[aria-label="Main navigation"]';

export function getFiniteRect(element) {
  const rect = element?.getBoundingClientRect?.();
  if (!rect) return null;

  const values = ['top', 'right', 'bottom', 'left', 'width', 'height'];
  if (!values.every((key) => Number.isFinite(Number(rect[key])))) {
    return null;
  }

  return {
    top: Number(rect.top),
    right: Number(rect.right),
    bottom: Number(rect.bottom),
    left: Number(rect.left),
    width: Number(rect.width),
    height: Number(rect.height),
  };
}

export function getAuthenticatedContentBounds({ padding = 10 } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { left: padding, right: padding, top: padding, bottom: padding, width: 0, height: 0 };
  }

  const viewportWidth = window.innerWidth || document.documentElement?.clientWidth || 0;
  const viewportHeight = window.innerHeight || document.documentElement?.clientHeight || 0;
  const contentRect = getFiniteRect(document.querySelector(AUTHENTICATED_CONTENT_FRAME_SELECTOR));
  const scrollRect = getFiniteRect(document.querySelector(AUTHENTICATED_SCROLL_FRAME_SELECTOR));

  const left = Math.max(padding, contentRect?.left ?? padding);
  const right = Math.min(viewportWidth - padding, contentRect?.right ?? viewportWidth - padding);
  const top = Math.max(padding, scrollRect?.top ?? padding);
  const bottom = Math.min(viewportHeight - padding, scrollRect?.bottom ?? viewportHeight - padding);

  return {
    left,
    right: Math.max(left, right),
    top,
    bottom: Math.max(top, bottom),
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

export function getAuthenticatedBottomBoundary({ padding = 10, fallbackClearance = 88 } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return padding;
  }

  const viewportHeight = window.innerHeight || document.documentElement?.clientHeight || 0;
  const navRect = getFiniteRect(document.querySelector(AUTHENTICATED_BOTTOM_NAV_SELECTOR));

  if (navRect && navRect.top > padding) {
    return Math.max(padding, navRect.top - padding);
  }

  return Math.max(padding, viewportHeight - fallbackClearance);
}

export function clampToRange(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
