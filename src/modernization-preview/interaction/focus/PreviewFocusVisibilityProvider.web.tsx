import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';

import { usePreviewViewport } from '../viewport/PreviewViewportProvider';
import {
  PREVIEW_ACTIVE_SCROLL_SETTLE_MS,
  PREVIEW_FOCUS_REVEAL_GAP,
  type PreviewFocusRect,
} from './focusVisibility.contract';
import {
  intersectPreviewFocusRects,
  resolvePreviewFocusRevealDelta,
} from './focusVisibilityModel';
import { PreviewFocusVisibilityContext } from './PreviewFocusVisibilityContext';

function toRect(rect: DOMRect): PreviewFocusRect {
  return {
    top: rect.top,
    right: rect.right,
    bottom: rect.bottom,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  };
}

function isEditableElement(element: Element | null): element is HTMLElement {
  if (!element) return false;
  if (typeof HTMLInputElement !== 'undefined' && element instanceof HTMLInputElement) {
    return !element.disabled && !element.readOnly;
  }
  if (typeof HTMLTextAreaElement !== 'undefined' && element instanceof HTMLTextAreaElement) {
    return !element.disabled && !element.readOnly;
  }
  return element instanceof HTMLElement && element.isContentEditable;
}

function findNearestScrollOwner(
  activeElement: HTMLElement,
  owners: Iterable<HTMLElement>,
) {
  const candidates = [...owners].filter((candidate) => candidate.contains(activeElement));
  return candidates.find((candidate) => (
    !candidates.some((other) => other !== candidate && candidate.contains(other))
  )) ?? candidates[0] ?? null;
}

export function PreviewFocusVisibilityProvider({ children }: { children: ReactNode }) {
  const viewport = usePreviewViewport();
  const ownersRef = useRef(new Map<string, HTMLElement>());
  const surfacesRef = useRef(new Set<() => void>());

  const registerFocusSurface = useCallback((reveal: () => void) => {
    surfacesRef.current.add(reveal);
    return () => { surfacesRef.current.delete(reveal); };
  }, []);

  // Scroll can reveal a field only within the owner's actual scroll range.
  // A shared modal surface supplies any residual movement after scroll settles.
  const notifySurfacesAfterScroll = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        surfacesRef.current.forEach((reveal) => reveal());
      });
    });
  }, []);
  const recentUserScrollRef = useRef(new WeakMap<HTMLElement, number>());
  const programmaticScrollUntilRef = useRef(new WeakMap<HTMLElement, number>());
  const retryTimerRef = useRef<number | null>(null);

  const registerScrollOwner = useCallback((id: string, candidate: unknown) => {
    if (typeof HTMLElement === 'undefined' || !(candidate instanceof HTMLElement)) {
      return () => undefined;
    }
    const element = candidate;
    ownersRef.current.set(id, element);

    const onScroll = () => {
      if (Date.now() < (programmaticScrollUntilRef.current.get(element) || 0)) return;
      recentUserScrollRef.current.set(element, Date.now());
    };
    element.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      element.removeEventListener('scroll', onScroll);
      if (ownersRef.current.get(id) === element) ownersRef.current.delete(id);
    };
  }, []);

  const revealActiveElement = useCallback(() => {
    if (typeof document === 'undefined') return;
    const activeElement = document.activeElement;
    if (!isEditableElement(activeElement)) return;

    const owner = findNearestScrollOwner(activeElement, ownersRef.current.values());
    if (!owner) {
      notifySurfacesAfterScroll();
      return;
    }

    const lastUserScrollAt = recentUserScrollRef.current.get(owner) || 0;
    const timeSinceUserScroll = Date.now() - lastUserScrollAt;
    if (timeSinceUserScroll < PREVIEW_ACTIVE_SCROLL_SETTLE_MS) {
      if (retryTimerRef.current !== null) window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = window.setTimeout(
        () => revealActiveElement(),
        PREVIEW_ACTIVE_SCROLL_SETTLE_MS - timeSinceUserScroll,
      );
      return;
    }

    const targetRect = toRect(activeElement.getBoundingClientRect());
    const ownerRect = toRect(owner.getBoundingClientRect());
    const visibleRect = intersectPreviewFocusRects(viewport.safeVisibleRect, ownerRect);
    const delta = resolvePreviewFocusRevealDelta(targetRect, visibleRect, PREVIEW_FOCUS_REVEAL_GAP);
    if (Math.abs(delta.x) < 1 && Math.abs(delta.y) < 1) {
      notifySurfacesAfterScroll();
      return;
    }

    programmaticScrollUntilRef.current.set(
      owner,
      Date.now() + PREVIEW_ACTIVE_SCROLL_SETTLE_MS,
    );
    owner.scrollBy({
      left: delta.x,
      top: delta.y,
      behavior: 'auto',
    });
    notifySurfacesAfterScroll();
  }, [notifySurfacesAfterScroll, viewport.safeVisibleRect]);

  const requestFocusedControlReveal = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.requestAnimationFrame(revealActiveElement);
  }, [revealActiveElement]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    document.addEventListener('focusin', requestFocusedControlReveal);
    return () => document.removeEventListener('focusin', requestFocusedControlReveal);
  }, [requestFocusedControlReveal]);

  useEffect(() => {
    requestFocusedControlReveal();
  }, [
    requestFocusedControlReveal,
    viewport.keyboard.visible,
    viewport.safeVisibleRect.bottom,
    viewport.safeVisibleRect.height,
    viewport.safeVisibleRect.top,
  ]);

  useEffect(() => () => {
    if (retryTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(retryTimerRef.current);
    }
  }, []);

  const value = useMemo(
    () => ({ registerScrollOwner, registerFocusSurface, requestFocusedControlReveal }),
    [registerScrollOwner, registerFocusSurface, requestFocusedControlReveal],
  );

  return (
    <PreviewFocusVisibilityContext.Provider value={value}>
      {children}
    </PreviewFocusVisibilityContext.Provider>
  );
}
