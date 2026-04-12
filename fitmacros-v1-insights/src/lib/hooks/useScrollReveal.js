import { useEffect, useMemo, useRef, useState } from 'react';

import {
  HORIZONTAL_SCROLL_REVEAL_CLASS,
  SCROLLING_CLASS_NAME,
} from '../ui/scrollBehavior';

const DEFAULT_IDLE_DELAY_MS = 720;
const DRAGGING_CLASS_NAME = 'fitmacros-scroll-inline--dragging';
const HORIZONTAL_DRAG_SELECTOR = `.${HORIZONTAL_SCROLL_REVEAL_CLASS}`;

let horizontalDragInitialized = false;
let activeHorizontalDrag = null;

function isInteractiveTarget(target) {
  if (!(target instanceof Element)) {
    return false;
  }

  return Boolean(
    target.closest(
      [
        'button',
        'a',
        'input',
        'textarea',
        'select',
        'option',
        'label',
        'summary',
        '[role="button"]',
        '[contenteditable="true"]',
        '[data-no-drag-scroll="true"]',
        '[data-no-press="true"]',
      ].join(', ')
    )
  );
}

function clearHorizontalDragState() {
  if (!activeHorizontalDrag) {
    return;
  }

  activeHorizontalDrag.node.classList.remove(DRAGGING_CLASS_NAME);
  document.body.style.userSelect = '';
  document.body.style.cursor = '';
  activeHorizontalDrag = null;
}

function initializeHorizontalDragScroll() {
  if (horizontalDragInitialized || typeof document === 'undefined') {
    return;
  }

  horizontalDragInitialized = true;

  document.addEventListener('mousedown', (event) => {
    if (event.button !== 0) {
      return;
    }

    if (!(event.target instanceof Element)) {
      return;
    }

    if (isInteractiveTarget(event.target)) {
      return;
    }

    const scrollNode = event.target.closest(HORIZONTAL_DRAG_SELECTOR);
    if (!(scrollNode instanceof HTMLElement)) {
      return;
    }

    if (scrollNode.scrollWidth <= scrollNode.clientWidth + 1) {
      return;
    }

    activeHorizontalDrag = {
      node: scrollNode,
      startX: event.clientX,
      scrollLeft: scrollNode.scrollLeft,
      hasMoved: false,
    };

    scrollNode.classList.add(DRAGGING_CLASS_NAME);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'grabbing';
  });

  document.addEventListener(
    'mousemove',
    (event) => {
      if (!activeHorizontalDrag) {
        return;
      }

      const { node, startX, scrollLeft } = activeHorizontalDrag;
      const deltaX = event.clientX - startX;

      if (!activeHorizontalDrag.hasMoved && Math.abs(deltaX) > 3) {
        activeHorizontalDrag.hasMoved = true;
      }

      if (!activeHorizontalDrag.hasMoved) {
        return;
      }

      event.preventDefault();
      node.scrollLeft = scrollLeft - deltaX;
    },
    { passive: false }
  );

  document.addEventListener('mouseup', () => {
    clearHorizontalDragState();
  });

  window.addEventListener('blur', () => {
    clearHorizontalDragState();
  });

  document.addEventListener('dragstart', () => {
    clearHorizontalDragState();
  });
}

export default function useScrollReveal({
  enabled = true,
  idleDelayMs = DEFAULT_IDLE_DELAY_MS,
  scrollingClassName = SCROLLING_CLASS_NAME,
} = {}) {
  const timeoutRef = useRef(null);
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    initializeHorizontalDragScroll();

    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (enabled) return;

    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setIsScrolling(false);
  }, [enabled]);

  function handleScroll() {
    if (!enabled) return;

    setIsScrolling(true);

    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(() => {
      setIsScrolling(false);
      timeoutRef.current = null;
    }, idleDelayMs);
  }

  const scrollingClass = enabled && isScrolling ? scrollingClassName : '';

  const getScrollRevealClassName = useMemo(
    () =>
      function getScrollRevealClassName(baseClassName = '') {
        return [baseClassName, scrollingClass].filter(Boolean).join(' ');
      },
    [scrollingClass]
  );

  return {
    isScrolling,
    handleScroll,
    scrollingClass,
    getScrollRevealClassName,
  };
}

// FILE: /src/lib/hooks/useScrollReveal.js