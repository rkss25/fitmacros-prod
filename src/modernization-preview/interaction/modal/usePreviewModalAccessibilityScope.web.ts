import { useEffect } from 'react';

import type { PreviewModalAccessibilityOptions } from './modalAccessibility.contract';
import {
  collectPreviewModalFocusableElements,
  isolatePreviewModalBackground,
  resolvePreviewModalTabTarget,
} from './modalAccessibility.web';

const MODAL_SCOPE_SELECTOR = '[id^="fitmacros-preview-modal-"]';

function focusElement(element: HTMLElement | null | undefined) {
  if (!element) return;
  try {
    element.focus({ preventScroll: true });
  } catch {
    element.focus();
  }
}

export function usePreviewModalAccessibilityScope({
  scopeId,
  initialFocus = 'first',
  initialFocusTargetId,
  accessibilityLabel,
}: PreviewModalAccessibilityOptions) {
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return undefined;

    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    let cancelled = false;
    let releaseBackground = () => undefined;
    let scope: HTMLElement | null = null;

    const setupFrame = window.requestAnimationFrame(() => {
      if (cancelled) return;
      scope = document.getElementById(scopeId);
      if (!scope) return;

      scope.setAttribute('role', 'dialog');
      scope.setAttribute('aria-modal', 'true');
      scope.setAttribute('aria-label', accessibilityLabel);
      scope.tabIndex = -1;
      releaseBackground = isolatePreviewModalBackground(scope);

      const requestedTarget = initialFocusTargetId
        ? document.getElementById(initialFocusTargetId)
        : null;
      const initialTarget = requestedTarget && scope.contains(requestedTarget)
        ? requestedTarget
        : collectPreviewModalFocusableElements(scope)[0] ?? scope;

      if (initialFocus === 'first') focusElement(initialTarget);

      const keepFocusInside = (event: FocusEvent) => {
        if (!scope || !event.target || scope.contains(event.target as Node)) return;
        const requested = initialFocusTargetId ? document.getElementById(initialFocusTargetId) : null;
        focusElement(
          requested && scope.contains(requested)
            ? requested
            : collectPreviewModalFocusableElements(scope)[0] ?? scope,
        );
      };

      const trapTab = (event: KeyboardEvent) => {
        if (!scope || event.key !== 'Tab') return;
        const focusable = collectPreviewModalFocusableElements(scope);
        if (!focusable.length) {
          event.preventDefault();
          event.stopPropagation();
          focusElement(scope);
          return;
        }
        const target = resolvePreviewModalTabTarget(focusable, document.activeElement, event.shiftKey);
        if (!target) return;
        event.preventDefault();
        event.stopPropagation();
        focusElement(target);
      };

      document.addEventListener('focusin', keepFocusInside, true);
      document.addEventListener('keydown', trapTab, true);

      const cleanupListeners = () => {
        document.removeEventListener('focusin', keepFocusInside, true);
        document.removeEventListener('keydown', trapTab, true);
      };
      (scope as HTMLElement & { __previewModalCleanup?: () => void }).__previewModalCleanup = cleanupListeners;
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(setupFrame);
      const cleanupListeners = (scope as (HTMLElement & { __previewModalCleanup?: () => void }) | null)?.__previewModalCleanup;
      cleanupListeners?.();
      releaseBackground();

      window.requestAnimationFrame(() => {
        const replacementScope = document.querySelector<HTMLElement>(MODAL_SCOPE_SELECTOR);
        if (replacementScope && (!trigger || !replacementScope.contains(trigger))) return;
        if (trigger?.isConnected) focusElement(trigger);
      });
    };
  }, [accessibilityLabel, initialFocus, initialFocusTargetId, scopeId]);
}
