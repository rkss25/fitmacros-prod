import { useEffect, useState } from 'react';

export const MENU_PANEL_ENTER_MS = 180;
export const MENU_PANEL_EXIT_MS = 140;

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }

  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export default function useMenuPresence(open, exitMs = MENU_PANEL_EXIT_MS) {
  const [isMountedForExit, setIsMountedForExit] = useState(Boolean(open));
  const [motionState, setMotionState] = useState(open ? 'entering' : 'exited');

  useEffect(() => {
    if (open) {
      setIsMountedForExit(true);
      setMotionState('entering');
      return undefined;
    }

    if (!isMountedForExit) {
      setMotionState('exited');
      return undefined;
    }

    if (prefersReducedMotion()) {
      setIsMountedForExit(false);
      setMotionState('exited');
      return undefined;
    }

    setMotionState('exiting');
    const timeout = window.setTimeout(() => {
      setIsMountedForExit(false);
      setMotionState('exited');
    }, exitMs);

    return () => window.clearTimeout(timeout);
  }, [exitMs, isMountedForExit, open]);

  const isPresent = Boolean(open || isMountedForExit);
  const resolvedMotionState = open ? 'entering' : motionState;

  return {
    isPresent,
    motionState: resolvedMotionState,
    isEntering: resolvedMotionState === 'entering',
    isExiting: resolvedMotionState === 'exiting',
  };
}
