import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

type VisualKeyboardViewport = {
  stableViewportHeight: number;
  visualViewportHeight: number;
  viewportOffsetTop: number;
  keyboardInset: number;
  keyboardVisible: boolean;
};

export function useVisualKeyboardViewport(currentViewportHeight: number): VisualKeyboardViewport {
  const stableHeightRef = useRef(currentViewportHeight);
  const [state, setState] = useState<VisualKeyboardViewport>(() => ({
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

    const updateNativeFallback = () => {
      const stableViewportHeight = stableHeightRef.current;
      const keyboardInset = Math.max(0, stableViewportHeight - currentViewportHeight);
      setState((current) => {
        const next: VisualKeyboardViewport = {
          stableViewportHeight,
          visualViewportHeight: currentViewportHeight,
          viewportOffsetTop: 0,
          keyboardInset,
          keyboardVisible: keyboardInset > 120,
        };
        if (
          current.stableViewportHeight === next.stableViewportHeight &&
          current.visualViewportHeight === next.visualViewportHeight &&
          current.viewportOffsetTop === next.viewportOffsetTop &&
          current.keyboardInset === next.keyboardInset &&
          current.keyboardVisible === next.keyboardVisible
        ) return current;
        return next;
      });
    };

    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      updateNativeFallback();
      return undefined;
    }

    const visualViewport = window.visualViewport;
    if (!visualViewport) {
      updateNativeFallback();
      return undefined;
    }

    const update = () => {
      const viewportOffsetTop = Math.max(0, visualViewport.offsetTop || 0);
      const visualViewportHeight = Math.max(0, visualViewport.height || window.innerHeight || currentViewportHeight);
      const visibleBottom = viewportOffsetTop + visualViewportHeight;
      stableHeightRef.current = Math.max(
        stableHeightRef.current,
        window.innerHeight || 0,
        visibleBottom,
      );
      const stableViewportHeight = stableHeightRef.current;
      const keyboardInset = Math.max(0, stableViewportHeight - visibleBottom);
      const next: VisualKeyboardViewport = {
        stableViewportHeight,
        visualViewportHeight,
        viewportOffsetTop,
        keyboardInset,
        keyboardVisible: keyboardInset > 120,
      };

      setState((current) => {
        if (
          Math.abs(current.stableViewportHeight - next.stableViewportHeight) < 1 &&
          Math.abs(current.visualViewportHeight - next.visualViewportHeight) < 1 &&
          Math.abs(current.viewportOffsetTop - next.viewportOffsetTop) < 1 &&
          Math.abs(current.keyboardInset - next.keyboardInset) < 1 &&
          current.keyboardVisible === next.keyboardVisible
        ) return current;
        return next;
      });
    };

    update();
    visualViewport.addEventListener('resize', update);
    visualViewport.addEventListener('scroll', update);
    window.addEventListener('resize', update);

    return () => {
      visualViewport.removeEventListener('resize', update);
      visualViewport.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [currentViewportHeight]);

  return state;
}
