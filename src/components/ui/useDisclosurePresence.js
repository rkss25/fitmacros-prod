import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_DISCLOSURE_EXIT_MS = 220;

function scheduleFrame(callback) {
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    return window.requestAnimationFrame(callback);
  }

  return setTimeout(callback, 0);
}

function cancelFrame(frameId) {
  if (frameId === null || frameId === undefined) {
    return;
  }

  if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(frameId);
    return;
  }

  clearTimeout(frameId);
}

function clearTimer(timerId) {
  if (timerId === null || timerId === undefined) {
    return;
  }

  clearTimeout(timerId);
}

export default function useDisclosurePresence(open, { exitDurationMs = DEFAULT_DISCLOSURE_EXIT_MS } = {}) {
  const [shouldRender, setShouldRender] = useState(Boolean(open));
  const [motionState, setMotionState] = useState(open ? 'entered' : 'exited');
  const mountedRef = useRef(false);
  const timeoutRef = useRef(null);
  const frameRef = useRef(null);

  const clearScheduledWork = useCallback(() => {
    clearTimer(timeoutRef.current);
    cancelFrame(frameRef.current);
    timeoutRef.current = null;
    frameRef.current = null;
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      clearScheduledWork();
    };
  }, [clearScheduledWork]);

  useEffect(() => {
    clearScheduledWork();

    if (open) {
      setShouldRender(true);

      frameRef.current = scheduleFrame(() => {
        if (!mountedRef.current) {
          return;
        }

        frameRef.current = null;
        setMotionState('entering');
        timeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            setMotionState('entered');
          }
        }, exitDurationMs);
      });
      return undefined;
    }

    if (!shouldRender) {
      setMotionState('exited');
      return undefined;
    }

    setMotionState('exiting');
    timeoutRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setShouldRender(false);
        setMotionState('exited');
      }
    }, exitDurationMs);

    return undefined;
  }, [clearScheduledWork, exitDurationMs, open, shouldRender]);

  return { shouldRender, motionState };
}
