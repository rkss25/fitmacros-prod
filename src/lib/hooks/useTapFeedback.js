import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_TAP_FEEDBACK_MS = 220;

function scheduleFrame(callback) {
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    return window.requestAnimationFrame(callback);
  }

  return setTimeout(callback, 0);
}

function cancelFrame(frameId) {
  if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(frameId);
    return;
  }

  clearTimeout(frameId);
}

export default function useTapFeedback({ disabled = false, durationMs = DEFAULT_TAP_FEEDBACK_MS } = {}) {
  const [active, setActive] = useState(false);
  const frameRef = useRef(null);
  const timeoutRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (frameRef.current !== null) {
      cancelFrame(frameRef.current);
      frameRef.current = null;
    }

    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const triggerTapFeedback = useCallback(() => {
    if (disabled) {
      return;
    }

    clearTimers();
    setActive(false);

    frameRef.current = scheduleFrame(() => {
      frameRef.current = null;
      setActive(true);
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null;
        setActive(false);
      }, durationMs);
    });
  }, [clearTimers, disabled, durationMs]);

  useEffect(() => clearTimers, [clearTimers]);

  return {
    tapFeedbackActive: active,
    triggerTapFeedback,
  };
}
