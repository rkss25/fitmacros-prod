import { useCallback, useEffect, useRef, useState } from 'react';

function scheduleFrame(callback) {
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    return window.requestAnimationFrame(callback);
  }

  return setTimeout(callback, 0);
}

function cancelFrame(frameId) {
  if (frameId == null) {
    return;
  }

  if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(frameId);
    return;
  }

  clearTimeout(frameId);
}

export default function useMovingSelectionHighlight(dependencies = []) {
  const containerRef = useRef(null);
  const frameRef = useRef(null);
  const [highlightStyle, setHighlightStyle] = useState({
    '--selection-highlight-x': '0px',
    '--selection-highlight-width': '0px',
    '--selection-highlight-ready': 0,
  });

  const updateHighlight = useCallback(() => {
    const container = containerRef.current;
    const activeNode = container?.querySelector?.('[data-selection-active="true"]');

    if (!container || !activeNode) {
      setHighlightStyle({
        '--selection-highlight-x': '0px',
        '--selection-highlight-width': '0px',
        '--selection-highlight-ready': 0,
      });
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const activeRect = activeNode.getBoundingClientRect();
    const nextLeft = activeRect.left - containerRect.left + container.scrollLeft;
    const nextWidth = activeRect.width;

    setHighlightStyle({
      '--selection-highlight-x': `${Math.round(nextLeft)}px`,
      '--selection-highlight-width': `${Math.round(nextWidth)}px`,
      '--selection-highlight-ready': 1,
    });
  }, []);

  const queueHighlightUpdate = useCallback(() => {
    cancelFrame(frameRef.current);
    frameRef.current = scheduleFrame(() => {
      frameRef.current = null;
      updateHighlight();
    });
  }, [updateHighlight]);

  useEffect(() => {
    const container = containerRef.current;
    queueHighlightUpdate();

    if (!container || typeof window === 'undefined') {
      return () => cancelFrame(frameRef.current);
    }

    const resizeObserver = typeof ResizeObserver === 'function'
      ? new ResizeObserver(queueHighlightUpdate)
      : null;

    resizeObserver?.observe(container);
    Array.from(container.children).forEach((child) => resizeObserver?.observe(child));
    container.addEventListener('scroll', queueHighlightUpdate, { passive: true });
    window.addEventListener('resize', queueHighlightUpdate);

    return () => {
      cancelFrame(frameRef.current);
      resizeObserver?.disconnect();
      container.removeEventListener('scroll', queueHighlightUpdate);
      window.removeEventListener('resize', queueHighlightUpdate);
    };
  // dependencies intentionally let callers remeasure when selected item or option shape changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queueHighlightUpdate, ...dependencies]);

  return { containerRef, highlightStyle, updateHighlight: queueHighlightUpdate };
}
