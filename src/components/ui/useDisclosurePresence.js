import { useEffect, useRef, useState } from 'react';

const DEFAULT_DISCLOSURE_EXIT_MS = 220;

export default function useDisclosurePresence(open, { exitDurationMs = DEFAULT_DISCLOSURE_EXIT_MS } = {}) {
  const [shouldRender, setShouldRender] = useState(Boolean(open));
  const [motionState, setMotionState] = useState(open ? 'entered' : 'exited');
  const mountedRef = useRef(false);
  const timeoutRef = useRef(0);
  const frameRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      window.clearTimeout(timeoutRef.current);
      window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  useEffect(() => {
    window.clearTimeout(timeoutRef.current);
    window.cancelAnimationFrame(frameRef.current);

    if (open) {
      setShouldRender(true);

      frameRef.current = window.requestAnimationFrame(() => {
        if (!mountedRef.current) {
          return;
        }

        setMotionState('entering');
        timeoutRef.current = window.setTimeout(() => {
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
    timeoutRef.current = window.setTimeout(() => {
      if (mountedRef.current) {
        setShouldRender(false);
        setMotionState('exited');
      }
    }, exitDurationMs);

    return undefined;
  }, [exitDurationMs, open, shouldRender]);

  return { shouldRender, motionState };
}
