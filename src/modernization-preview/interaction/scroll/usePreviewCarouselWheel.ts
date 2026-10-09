import type { RefObject } from 'react';
import type { ScrollView } from 'react-native';

/** Default/native variant: horizontal wheel gestures have no DOM owner. */
export function usePreviewCarouselWheel(_ref: RefObject<ScrollView | null>, _enabled: boolean) {
  // iOS and Android already own horizontal touch scrolling.
}
