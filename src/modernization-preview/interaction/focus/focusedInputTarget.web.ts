import type { PreviewFocusMeasureTarget } from './PreviewFocusRevealSurface';

/**
 * Web platform adapter for the shared focused-input measurement contract.
 * Presentation and geometry owners need no direct access to document.
 */
export function getPreviewFocusedInputTarget(): PreviewFocusMeasureTarget | null {
  if (typeof document === 'undefined' || typeof HTMLElement === 'undefined') return null;
  const element = document.activeElement;
  if (!(element instanceof HTMLElement)) return null;
  const editable = element.matches(
    'input:not([disabled]):not([readonly]), textarea:not([disabled]):not([readonly]), [contenteditable="true"]',
  );
  if (!editable) return null;

  return {
    measureInWindow(callback) {
      if (!element.isConnected || document.activeElement !== element) return;
      const rect = element.getBoundingClientRect();
      callback(rect.left, rect.top, rect.width, rect.height);
    },
  };
}
