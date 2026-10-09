import { useEffect, type RefObject } from 'react';
import type { ScrollView } from 'react-native';

/**
 * Optional desktop wheel gesture for horizontal shelves. Let vertical page
 * scrolling continue when the carousel has reached either end. Touch,
 * trackpad horizontal movement and native gestures remain browser-owned.
 */
export function usePreviewCarouselWheel(ref: RefObject<ScrollView | null>, enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof HTMLElement === 'undefined') return undefined;
    const candidate = (ref.current as unknown as {
      getScrollableNode?: () => unknown;
    } | null)?.getScrollableNode?.();
    if (!(candidate instanceof HTMLElement)) return undefined;

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const limit = Math.max(0, candidate.scrollWidth - candidate.clientWidth);
      if (limit <= 1) return;
      const next = Math.max(0, Math.min(limit, candidate.scrollLeft + event.deltaY));
      if (Math.abs(next - candidate.scrollLeft) < 1) return;
      event.preventDefault();
      candidate.scrollLeft = next;
    };

    candidate.addEventListener('wheel', onWheel, { passive: false });
    return () => candidate.removeEventListener('wheel', onWheel);
  }, [enabled, ref]);
}
