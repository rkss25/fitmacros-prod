import { useEffect, useState } from 'react';

import type { PreviewViewportSignals } from './viewportSignals.contract';

// Some mobile browsers finalize VisualViewport geometry after the focus event.
const FOCUSED_VIEWPORT_SETTLE_DELAYS_MS = [80, 180, 340, 600] as const;

function isEditableElement(element: Element | null) {
  if (!element) return false;
  if (typeof HTMLInputElement !== 'undefined' && element instanceof HTMLInputElement) return !element.disabled && !element.readOnly;
  if (typeof HTMLTextAreaElement !== 'undefined' && element instanceof HTMLTextAreaElement) return !element.disabled && !element.readOnly;
  if (typeof HTMLElement !== 'undefined' && element instanceof HTMLElement) return element.isContentEditable;
  return false;
}

function readSignals(layoutWidth: number, layoutHeight: number): PreviewViewportSignals {
  if (typeof window === 'undefined') {
    return {
      source: 'web',
      layoutWidth,
      layoutHeight,
      visualWidth: layoutWidth,
      visualHeight: layoutHeight,
      viewportOffsetTop: 0,
      viewportPageTop: 0,
      viewportOffsetLeft: 0,
      focusedTextInput: false,
      nativeKeyboardVisible: false,
      nativeKeyboardHeight: 0,
    };
  }

  const visualViewport = window.visualViewport;
  // iOS WebKit can pan the body without exposing the full movement through
  // VisualViewport.pageTop. Both readings share the same document origin;
  // taking the larger observed displacement avoids missing that native pan.
  const reportedPageTop = Number.isFinite(visualViewport?.pageTop)
    ? Number(visualViewport?.pageTop)
    : window.scrollY + (visualViewport?.offsetTop || 0);
  const documentPageTop = typeof document !== 'undefined'
    ? -(document.body?.getBoundingClientRect().top ?? 0)
    : 0;
  return {
    source: 'web',
    layoutWidth,
    layoutHeight,
    visualWidth: Math.max(0, visualViewport?.width || window.innerWidth || layoutWidth),
    visualHeight: Math.max(0, visualViewport?.height || window.innerHeight || layoutHeight),
    viewportOffsetTop: Math.max(0, visualViewport?.offsetTop || 0),
    // Source values are measurements; only the shared viewport model
    // decides when and how much correction is allowed.
    viewportPageTop: Math.max(0, reportedPageTop, documentPageTop),
    viewportOffsetLeft: Math.max(0, visualViewport?.offsetLeft || 0),
    focusedTextInput: typeof document !== 'undefined' && isEditableElement(document.activeElement),
    nativeKeyboardVisible: false,
    nativeKeyboardHeight: 0,
  };
}

export function usePreviewViewportSignals(layoutWidth: number, layoutHeight: number): PreviewViewportSignals {
  const [signals, setSignals] = useState<PreviewViewportSignals>(() => readSignals(layoutWidth, layoutHeight));

  useEffect(() => {
    const focusSettleTimers: ReturnType<typeof setTimeout>[] = [];
    const update = () => {
      const next = readSignals(layoutWidth, layoutHeight);
      setSignals((current) => (
        Math.abs(current.layoutWidth - next.layoutWidth) < 1
        && Math.abs(current.layoutHeight - next.layoutHeight) < 1
        && Math.abs(current.visualWidth - next.visualWidth) < 1
        && Math.abs(current.visualHeight - next.visualHeight) < 1
        && Math.abs(current.viewportOffsetTop - next.viewportOffsetTop) < 1
        && Math.abs((current.viewportPageTop ?? 0) - (next.viewportPageTop ?? 0)) < 1
        && Math.abs(current.viewportOffsetLeft - next.viewportOffsetLeft) < 1
        && current.focusedTextInput === next.focusedTextInput
      ) ? current : next);
    };

    if (typeof window === 'undefined') {
      update();
      return undefined;
    }

    const clearFocusSettle = () => {
      focusSettleTimers.forEach(clearTimeout);
      focusSettleTimers.length = 0;
    };
    const resampleFocusedViewport = () => {
      clearFocusSettle();
      update();
      FOCUSED_VIEWPORT_SETTLE_DELAYS_MS.forEach((delay) => {
        focusSettleTimers.push(setTimeout(() => {
          if (isEditableElement(document.activeElement)) update();
        }, delay));
      });
    };
    const handleFocusOut = () => {
      clearFocusSettle();
      // focusout fires before document.activeElement settles to its next owner.
      window.requestAnimationFrame(update);
    };

    if (isEditableElement(document.activeElement)) resampleFocusedViewport();
    else update();

    const visualViewport = window.visualViewport;
    visualViewport?.addEventListener('resize', update);
    visualViewport?.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    document?.addEventListener?.('focusin', resampleFocusedViewport);
    document?.addEventListener?.('focusout', handleFocusOut);

    return () => {
      visualViewport?.removeEventListener('resize', update);
      visualViewport?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      document?.removeEventListener?.('focusin', resampleFocusedViewport);
      document?.removeEventListener?.('focusout', handleFocusOut);
      clearFocusSettle();
    };
  }, [layoutHeight, layoutWidth]);

  return signals;
}
