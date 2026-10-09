import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';

import { usePreviewViewport } from '../viewport/PreviewViewportProvider';
import {
  PREVIEW_ACTIVE_SCROLL_SETTLE_MS,
  PREVIEW_FOCUS_REVEAL_GAP,
  type PreviewFocusRect,
  type PreviewWebFocusScrollRegistration,
} from './focusVisibility.contract';
import {
  intersectPreviewFocusRects,
  resolvePreviewFocusRevealDelta,
  resolvePreviewFocusScrollCapacity,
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
  owners: Iterable<PreviewWebFocusScrollRegistration>,
) {
  const candidates = [...owners].filter((candidate) => candidate.element.contains(activeElement));
  return candidates.find((candidate) => (
    !candidates.some((other) => other !== candidate && candidate.element.contains(other.element))
  )) ?? candidates[0] ?? null;
}

export function PreviewFocusVisibilityProvider({ children }: { children: ReactNode }) {
  const viewport = usePreviewViewport();
  const ownersRef = useRef(new Map<string, PreviewWebFocusScrollRegistration>());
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
    if (!candidate || typeof candidate !== 'object') return () => undefined;
    const owner = candidate as Partial<PreviewWebFocusScrollRegistration>;
    if (
      typeof HTMLElement === 'undefined'
      || !(owner.element instanceof HTMLElement)
      || typeof owner.scrollToOffset !== 'function'
      || typeof owner.ensureScrollCapacity !== 'function'
      || typeof owner.resetScrollCapacity !== 'function'
    ) return () => undefined;

    const registered = owner as PreviewWebFocusScrollRegistration;
    const element = registered.element;
    ownersRef.current.set(id, registered);

    const onScroll = () => {
      if (Date.now() < (programmaticScrollUntilRef.current.get(element) || 0)) return;
      recentUserScrollRef.current.set(element, Date.now());
    };
    element.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      element.removeEventListener('scroll', onScroll);
      if (ownersRef.current.get(id) === registered) ownersRef.current.delete(id);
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

    const element = owner.element;
    const lastUserScrollAt = recentUserScrollRef.current.get(element) || 0;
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
    const ownerRect = toRect(element.getBoundingClientRect());
    const visibleRect = intersectPreviewFocusRects(viewport.safeVisibleRect, ownerRect);
    const delta = resolvePreviewFocusRevealDelta(targetRect, visibleRect, PREVIEW_FOCUS_REVEAL_GAP);
    if (Math.abs(delta.x) < 1 && Math.abs(delta.y) < 1) {
      notifySurfacesAfterScroll();
      return;
    }

    // Scrolling cannot reveal a field when the entire registered body is
    // obscured. Only then may the generic non-scroll surface correct position.
    if (visibleRect.height < targetRect.height + PREVIEW_FOCUS_REVEAL_GAP * 2) {
      notifySurfacesAfterScroll();
      return;
    }

    const { targetOffset, extraBottom } = resolvePreviewFocusScrollCapacity(
      element.scrollTop,
      delta.y,
      element.scrollHeight,
      element.clientHeight,
    );

    programmaticScrollUntilRef.current.set(
      element,
      Date.now() + PREVIEW_ACTIVE_SCROLL_SETTLE_MS,
    );

    // Production's BottomComposer scrolls its own body while preserving the
    // established sheet height. On web Preview, missing scroll range is
    // supplied as transient React-owned content padding, never keyboard height.
    if (extraBottom > 0 && delta.y > 0) {
      owner.ensureScrollCapacity(targetOffset);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (!element.isConnected) return;
          owner.scrollToOffset(targetOffset);
          if (Math.abs(delta.x) >= 1) element.scrollBy({ left: delta.x, behavior: 'auto' });
          notifySurfacesAfterScroll();
        });
      });
      return;
    }

    owner.scrollToOffset(targetOffset);
    if (Math.abs(delta.x) >= 1) element.scrollBy({ left: delta.x, behavior: 'auto' });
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
