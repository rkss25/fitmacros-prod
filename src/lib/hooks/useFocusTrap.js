import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container) {
  if (!container || typeof container.querySelectorAll !== 'function') {
    return [];
  }

  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (element) => {
      if (!(element instanceof HTMLElement)) {
        return false;
      }

      if (element.hasAttribute('disabled') || element.getAttribute('aria-hidden') === 'true') {
        return false;
      }

      if (element.tabIndex < 0) {
        return false;
      }

      const computedStyle = window.getComputedStyle(element);
      return computedStyle.display !== 'none' && computedStyle.visibility !== 'hidden';
    }
  );
}

export default function useFocusTrap({
  enabled = false,
  containerRef,
  onClose,
  initialFocusTarget = 'first-focusable',
} = {}) {
  const closeHandlerRef = useRef(onClose);
  const previousActiveElementRef = useRef(null);
  const wasEnabledRef = useRef(false);

  useEffect(() => {
    closeHandlerRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') {
      wasEnabledRef.current = enabled;
      return undefined;
    }

    const container = containerRef?.current;
    if (!(container instanceof HTMLElement)) {
      wasEnabledRef.current = enabled;
      return undefined;
    }

    const isFreshOpen = !wasEnabledRef.current;

    if (isFreshOpen) {
      previousActiveElementRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    const focusableElements = getFocusableElements(container);
    const resolvedInitialFocusTarget = initialFocusTarget === 'container'
      ? container
      : focusableElements[0] || container;

    if (!container.hasAttribute('tabindex')) {
      container.setAttribute('tabindex', '-1');
    }

    if (isFreshOpen) {
      resolvedInitialFocusTarget.focus();
    }

    function handleKeyDown(event) {
      const eventTarget = event.target;
      const activeElement = document.activeElement;
      const eventStartedInsideContainer = eventTarget instanceof Node && container.contains(eventTarget);
      const focusInsideContainer = activeElement instanceof Node && container.contains(activeElement);

      if (!eventStartedInsideContainer && !focusInsideContainer) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        closeHandlerRef.current?.();
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const currentFocusableElements = getFocusableElements(container);
      if (!currentFocusableElements.length) {
        event.preventDefault();
        container.focus();
        return;
      }

      const firstElement = currentFocusableElements[0];
      const lastElement = currentFocusableElements[currentFocusableElements.length - 1];

      if (event.shiftKey) {
        if (activeElement === firstElement || activeElement === container) {
          event.preventDefault();
          lastElement.focus();
        }
        return;
      }

      if (activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      wasEnabledRef.current = false;
      previousActiveElementRef.current?.focus?.();
    };
  }, [enabled, containerRef, initialFocusTarget]);

  useEffect(() => {
    wasEnabledRef.current = enabled;
  }, [enabled]);
}

// FILE: /src/lib/hooks/useFocusTrap.js
