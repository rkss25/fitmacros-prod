import { useEffect, useRef, useState } from 'react';

import type { KeyboardViewportSnapshot } from './keyboardViewport.contract';

export function useKeyboardViewport(currentViewportHeight: number): KeyboardViewportSnapshot {
  const stableHeightRef = useRef(currentViewportHeight);
  const [state, setState] = useState<KeyboardViewportSnapshot>(() => ({
    stableViewportHeight: currentViewportHeight,
    visualViewportHeight: currentViewportHeight,
    viewportOffsetTop: 0,
    keyboardInset: 0,
    keyboardVisible: false,
  }));

  useEffect(() => {
    if (currentViewportHeight > stableHeightRef.current) {
      stableHeightRef.current = currentViewportHeight;
    }

    const stableViewportHeight = stableHeightRef.current;
    const keyboardInset = Math.max(0, stableViewportHeight - currentViewportHeight);
    const next: KeyboardViewportSnapshot = {
      stableViewportHeight,
      visualViewportHeight: currentViewportHeight,
      viewportOffsetTop: 0,
      keyboardInset,
      keyboardVisible: keyboardInset > 120,
    };

    setState((current) => (
      current.stableViewportHeight === next.stableViewportHeight
      && current.visualViewportHeight === next.visualViewportHeight
      && current.viewportOffsetTop === next.viewportOffsetTop
      && current.keyboardInset === next.keyboardInset
      && current.keyboardVisible === next.keyboardVisible
    ) ? current : next);
  }, [currentViewportHeight]);

  return state;
}
