import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type ComponentProps,
  type ForwardedRef,
} from 'react';
import { ScrollView } from 'react-native';

import { usePreviewFocusVisibilityRegistration } from './PreviewFocusVisibilityContext';
import type { PreviewFocusScrollViewRef } from './PreviewFocusScrollView.types';

type PreviewFocusScrollViewProps = ComponentProps<typeof ScrollView> & {
  focusOwnerId: string;
};

function assignForwardedRef(
  forwardedRef: ForwardedRef<PreviewFocusScrollViewRef>,
  value: PreviewFocusScrollViewRef | null,
) {
  if (typeof forwardedRef === 'function') forwardedRef(value);
  else if (forwardedRef) forwardedRef.current = value;
}

export const PreviewFocusScrollView = forwardRef<PreviewFocusScrollViewRef, PreviewFocusScrollViewProps>(
  function PreviewFocusScrollView({ focusOwnerId, ...props }, forwardedRef) {
    const { registerScrollOwner } = usePreviewFocusVisibilityRegistration();
    const unregisterRef = useRef<(() => void) | null>(null);

    const setRef = useCallback((instance: ScrollView | null) => {
      unregisterRef.current?.();
      unregisterRef.current = null;

      if (instance) {
        const candidate = (instance as unknown as { getScrollableNode?: () => unknown }).getScrollableNode?.() ?? instance;
        unregisterRef.current = registerScrollOwner(focusOwnerId, candidate);
      }

      assignForwardedRef(forwardedRef, instance as PreviewFocusScrollViewRef | null);
    }, [focusOwnerId, forwardedRef, registerScrollOwner]);

    useEffect(() => () => unregisterRef.current?.(), []);

    return <ScrollView {...props} ref={setRef} />;
  },
);
