import { useEffect, useState } from 'react';

export const MENU_PANEL_ENTER_MS = 620;
export const MENU_PANEL_EXIT_MS = 240;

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
