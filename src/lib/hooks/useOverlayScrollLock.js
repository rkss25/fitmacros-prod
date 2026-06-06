import { useEffect } from 'react';

let activeOverlayScrollLocks = 0;
let previousScrollLockStyles = null;

export default function useOverlayScrollLock(enabled = false) {
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') {
      return undefined;
    }

    const { body, documentElement } = document;

    if (activeOverlayScrollLocks === 0) {
      previousScrollLockStyles = {
        bodyOverflow: body.style.overflow,
        bodyTouchAction: body.style.touchAction,
        bodyOverscrollBehavior: body.style.overscrollBehavior,
        rootOverscrollBehavior: documentElement.style.overscrollBehavior,
      };

      body.style.overflow = 'hidden';
      body.style.touchAction = 'none';
      body.style.overscrollBehavior = 'none';
      documentElement.style.overscrollBehavior = 'none';
    }

    activeOverlayScrollLocks += 1;

    return () => {
      activeOverlayScrollLocks = Math.max(0, activeOverlayScrollLocks - 1);

      if (activeOverlayScrollLocks === 0 && previousScrollLockStyles) {
        body.style.overflow = previousScrollLockStyles.bodyOverflow;
        body.style.touchAction = previousScrollLockStyles.bodyTouchAction;
        body.style.overscrollBehavior = previousScrollLockStyles.bodyOverscrollBehavior;
        documentElement.style.overscrollBehavior = previousScrollLockStyles.rootOverscrollBehavior;
        previousScrollLockStyles = null;
      }
    };
  }, [enabled]);
}
