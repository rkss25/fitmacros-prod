import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ForwardedRef,
} from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { usePreviewViewport } from '../viewport/PreviewViewportProvider';
import { usePreviewFocusVisibilityRegistration } from './PreviewFocusVisibilityContext';
import type { PreviewWebFocusScrollRegistration } from './focusVisibility.contract';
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

/**
 * Web counterpart of the native shared focus scroll owner. The temporary
 * capacity is React-owned content padding, not a DOM style mutation or a
 * keyboard-height offset. The modal therefore retains its natural geometry
 * while a focused field can scroll above the keyboard.
 */
export const PreviewFocusScrollView = forwardRef<PreviewFocusScrollViewRef, PreviewFocusScrollViewProps>(
  function PreviewFocusScrollView({
    focusOwnerId, contentContainerStyle, ...props
  }, forwardedRef) {
    const { keyboard } = usePreviewViewport();
    const { registerScrollOwner } = usePreviewFocusVisibilityRegistration();
    const unregisterRef = useRef<(() => void) | null>(null);
    const extraBottomRef = useRef(0);
    const committedExtraBottomRef = useRef(0);
    const [extraBottom, setExtraBottom] = useState(0);

    // DOM scrollHeight updates after React commits the padding. Remember the
    // committed amount so repeated viewport/focus events cannot count pending
    // scroll capacity twice while the keyboard is still animating.
    useLayoutEffect(() => {
      committedExtraBottomRef.current = extraBottom;
    }, [extraBottom]);

    const flattenedStyle = StyleSheet.flatten(contentContainerStyle);
    const originalBottom = Number(
      flattenedStyle?.paddingBottom ?? flattenedStyle?.paddingVertical ?? flattenedStyle?.padding ?? 0,
    ) || 0;

    const clearFocusCapacity = useCallback(() => {
      if (extraBottomRef.current === 0) return;
      extraBottomRef.current = 0;
      setExtraBottom(0);
    }, []);

    const setRef = useCallback((instance: ScrollView | null) => {
      unregisterRef.current?.();
      unregisterRef.current = null;

      if (instance) {
        const candidate = (instance as unknown as { getScrollableNode?: () => unknown }).getScrollableNode?.();
        if (typeof HTMLElement !== 'undefined' && candidate instanceof HTMLElement) {
          const node = candidate;
          const owner: PreviewWebFocusScrollRegistration = {
            element: node,
            scrollToOffset: (offset) => {
              node.scrollTo({ top: offset, behavior: 'auto' });
            },
            ensureScrollCapacity: (requiredOffset) => {
              const currentExtent = Math.max(0, node.scrollHeight - node.clientHeight);
              const pendingPadding = Math.max(0, extraBottomRef.current - committedExtraBottomRef.current);
              const missing = Math.max(0, Math.ceil(requiredOffset - currentExtent - pendingPadding));
              if (missing < 1) return;
              // One viewport of transient capacity is sufficient for revealing
              // a single visible input. Bound it to avoid unbounded retries.
              const limit = Math.max(0, node.clientHeight);
              const next = Math.min(limit, extraBottomRef.current + missing);
              if (next <= extraBottomRef.current) return;
              extraBottomRef.current = next;
              setExtraBottom(next);
            },
            resetScrollCapacity: clearFocusCapacity,
          };
          unregisterRef.current = registerScrollOwner(focusOwnerId, owner);
        }
      }

      assignForwardedRef(forwardedRef, instance as PreviewFocusScrollViewRef | null);
    }, [clearFocusCapacity, focusOwnerId, forwardedRef, registerScrollOwner]);

    useEffect(() => {
      if (!keyboard.visible) clearFocusCapacity();
    }, [clearFocusCapacity, keyboard.visible]);

    useEffect(() => () => unregisterRef.current?.(), []);

    return (
      <ScrollView
        {...props}
        ref={setRef}
        contentContainerStyle={[
          contentContainerStyle,
          extraBottom > 0 && { paddingBottom: originalBottom + extraBottom },
        ]}
      />
    );
  },
);
