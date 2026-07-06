import { useCallback, useEffect, useRef, useState } from 'react';

const HIGHLIGHT_MOVE_SETTLE_MS = 260;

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

function clearTimer(timerId) {
  if (timerId == null) {
    return;
  }

  if (typeof window !== 'undefined') {
    window.clearTimeout(timerId);
    return;
  }

  clearTimeout(timerId);
}

function scheduleTimer(callback, delay) {
  if (typeof window !== 'undefined') {
    return window.setTimeout(callback, delay);
  }

  return setTimeout(callback, delay);
}

export default function useMovingSelectionHighlight(dependencies = []) {
  const containerRef = useRef(null);
  const frameRef = useRef(null);
  const settleTimerRef = useRef(null);
  const previousHighlightRef = useRef({ left: 0, width: 0, ready: false });
  const [highlightMoving, setHighlightMoving] = useState(false);
  const [highlightStyle, setHighlightStyle] = useState({
    '--selection-highlight-x': '0px',
    '--selection-highlight-width': '0px',
    '--selection-highlight-ready': 0,
  });

  const updateHighlight = useCallback(() => {
    const container = containerRef.current;
    const activeNode = container?.querySelector?.('[data-selection-active="true"]');

    if (!container || !activeNode) {
      previousHighlightRef.current = { left: 0, width: 0, ready: false };
      clearTimer(settleTimerRef.current);
      settleTimerRef.current = null;
      setHighlightMoving(false);
      setHighlightStyle({
        '--selection-highlight-x': '0px',
        '--selection-highlight-width': '0px',
        '--selection-highlight-ready': 0,
      });
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const activeRect = activeNode.getBoundingClientRect();
    const nextLeft = Math.round(activeRect.left - containerRect.left + container.scrollLeft);
    const nextWidth = Math.round(activeRect.width);
    const previous = previousHighlightRef.current;
    const moved = previous.ready && (previous.left !== nextLeft || previous.width !== nextWidth);

    previousHighlightRef.current = { left: nextLeft, width: nextWidth, ready: true };
    setHighlightStyle({
      '--selection-highlight-x': `${nextLeft}px`,
      '--selection-highlight-width': `${nextWidth}px`,
      '--selection-highlight-ready': 1,
    });

    if (moved) {
      clearTimer(settleTimerRef.current);
      setHighlightMoving(true);
      settleTimerRef.current = scheduleTimer(() => {
        settleTimerRef.current = null;
        setHighlightMoving(false);
      }, HIGHLIGHT_MOVE_SETTLE_MS);
    }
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
      return () => {
        cancelFrame(frameRef.current);
        clearTimer(settleTimerRef.current);
      };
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
      clearTimer(settleTimerRef.current);
      settleTimerRef.current = null;
      resizeObserver?.disconnect();
      container.removeEventListener('scroll', queueHighlightUpdate);
      window.removeEventListener('resize', queueHighlightUpdate);
    };
  // dependencies intentionally let callers remeasure when selected item or option shape changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queueHighlightUpdate, ...dependencies]);

  return {
    containerRef,
    highlightMoving,
    highlightStyle,
    updateHighlight: queueHighlightUpdate,
  };
}
