import {
  forwardRef, useCallback, useEffect, useRef, useState,
  type ComponentProps, type ForwardedRef,
} from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { usePreviewViewport } from '../viewport/PreviewViewportProvider';

import { usePreviewFocusVisibilityRegistration } from './PreviewFocusVisibilityContext';
import type { PreviewFocusScrollViewRef } from './PreviewFocusScrollView.types';

type PreviewFocusScrollViewProps = ComponentProps<typeof ScrollView> & {
  focusOwnerId: string;
};

function assignForwardedRef(
  ref: ForwardedRef<PreviewFocusScrollViewRef>,
  value: PreviewFocusScrollViewRef | null,
) {
  if (typeof ref === 'function') ref(value);
  else if (ref) ref.current = value;
}

/** Native scroll movement is measured by the shared provider, never auto-panned. */
export const PreviewFocusScrollView = forwardRef<PreviewFocusScrollViewRef, PreviewFocusScrollViewProps>(
  function PreviewFocusScrollView({
    focusOwnerId, scrollEnabled, onScroll, onLayout, onContentSizeChange,
    scrollEventThrottle, contentContainerStyle, ...props
  }, forwardedRef) {
    const { registerScrollOwner, requestFocusedControlReveal } = usePreviewFocusVisibilityRegistration();
    const { keyboard } = usePreviewViewport();
    const [focusPadding, setFocusPadding] = useState(0);
    const baseContentPadding = StyleSheet.flatten(contentContainerStyle);
    const normalBottomPadding = Number(
      baseContentPadding?.paddingBottom ?? baseContentPadding?.paddingVertical ?? baseContentPadding?.padding ?? 0,
    ) || 0;
    const unregisterRef = useRef<(() => void) | null>(null);
    const metricsRef = useRef({
      contentHeight: 0, baseContentHeight: 0, viewportHeight: 0, offsetY: 0, extraPadding: 0,
    });

    const setRef = useCallback((instance: ScrollView | null) => {
      unregisterRef.current?.();
      unregisterRef.current = null;
      if (instance) {
        unregisterRef.current = registerScrollOwner(focusOwnerId, {
          node: instance,
          isScrollEnabled: () => scrollEnabled !== false,
          getMetrics: () => metricsRef.current,
          scrollToOffset: (y: number) => instance.scrollTo({ y, animated: false }),
          ensureScrollCapacity: (requiredOffset: number) => {
            const metrics = metricsRef.current;
            const naturalExtent = Math.max(0, metrics.baseContentHeight - metrics.viewportHeight);
            const needed = Math.max(0, requiredOffset - naturalExtent);
            if (needed > metrics.extraPadding + 0.5) {
              metrics.extraPadding = needed;
              setFocusPadding(needed);
            }
            requestAnimationFrame(() => requestAnimationFrame(() => {
              instance.scrollTo({ y: requiredOffset, animated: false });
            }));
          },
        });
      }
      assignForwardedRef(forwardedRef, instance as PreviewFocusScrollViewRef | null);
    }, [focusOwnerId, forwardedRef, registerScrollOwner, scrollEnabled]);

    useEffect(() => () => unregisterRef.current?.(), []);

    useEffect(() => {
      if (!keyboard.visible && metricsRef.current.extraPadding !== 0) {
        metricsRef.current.extraPadding = 0;
        setFocusPadding(0);
      }
    }, [keyboard.visible]);

    return (
      <ScrollView
        {...props}
        ref={setRef}
        contentContainerStyle={[
          contentContainerStyle,
          focusPadding > 0 && { paddingBottom: normalBottomPadding + focusPadding },
        ]}
        scrollEnabled={scrollEnabled}
        scrollEventThrottle={scrollEventThrottle ?? 16}
        onScroll={(event) => {
          metricsRef.current.offsetY = event.nativeEvent.contentOffset.y;
          onScroll?.(event);
        }}
        onLayout={(event) => {
          metricsRef.current.viewportHeight = event.nativeEvent.layout.height;
          onLayout?.(event);
          requestFocusedControlReveal();
        }}
        onContentSizeChange={(width, height) => {
          metricsRef.current.contentHeight = height;
          metricsRef.current.baseContentHeight = Math.max(0, height - metricsRef.current.extraPadding);
          onContentSizeChange?.(width, height);
        }}
      />
    );
  },
);
