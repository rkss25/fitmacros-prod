import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { Easing, withSequence, withTiming } from 'react-native-reanimated';

import { previewMotion } from './tokens';

export function usePreviewReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    let mounted = true;

    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      const update = (matches: boolean) => {
        if (mounted) setReducedMotion(matches);
      };
      update(media.matches);
      const listener = (event: MediaQueryListEvent) => update(event.matches);
      media.addEventListener?.('change', listener);
      return () => {
        mounted = false;
        media.removeEventListener?.('change', listener);
      };
    }

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReducedMotion(enabled);
      })
      .catch(() => undefined);

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      if (mounted) setReducedMotion(enabled);
    });

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reducedMotion;
}

export function usePreviewMotion() {
  const reducedMotion = usePreviewReducedMotion();
  return useMemo(() => ({
    reducedMotion,
    selection: reducedMotion ? 0 : previewMotion.selection,
    fast: reducedMotion ? 0 : previewMotion.fast,
    standard: reducedMotion ? 0 : previewMotion.standard,
    deliberate: reducedMotion ? 0 : previewMotion.deliberate,
  }), [reducedMotion]);
}

export function triggerPreviewTapPop(scale: { value: number }, reducedMotion: boolean) {
  if (reducedMotion) {
    scale.value = 1;
    return;
  }

  scale.value = withSequence(
    withTiming(previewMotion.tapPopScale, {
      duration: previewMotion.tapPopGrow,
      easing: Easing.out(Easing.cubic),
    }),
    withTiming(1, {
      duration: previewMotion.tapPopReturn,
      easing: Easing.inOut(Easing.cubic),
    }),
  );
}
