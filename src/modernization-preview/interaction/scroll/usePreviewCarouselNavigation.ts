import { useCallback, useEffect, useRef, useState } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView } from 'react-native';

import {
  resolveCarouselPageCount,
  resolveCarouselTargetOffset,
  resolveHeroPageIndex,
  resolveHeroPageTarget,
} from '../../foundation/carouselPaging';
import { usePreviewCarouselWheel } from './usePreviewCarouselWheel';

type CarouselNavigationOptions = {
  step: number | 'viewport';
  contentWidthFallback: number | ((viewportWidth: number) => number);
  wheelEnabled?: boolean;
};

/**
 * Canonical horizontal carousel scroll ownership, used by full-page heroes
 * and partial-card shelves alike. Actual content/viewport measurements
 * override fallback geometry, and every destination is clamped to the real
 * available scroll range.
 */
export function usePreviewCarouselNavigation({
  step: requestedStep,
  contentWidthFallback,
  wheelEnabled = false,
}: CarouselNavigationOptions) {
  const scrollRef = useRef<ScrollView>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [measuredContentWidth, setMeasuredContentWidth] = useState(0);
  const [offset, setOffset] = useState(0);
  const step = requestedStep === 'viewport' ? viewportWidth : requestedStep;
  const fallbackWidth = typeof contentWidthFallback === 'function'
    ? contentWidthFallback(viewportWidth)
    : contentWidthFallback;
  const previousStepRef = useRef(step);

  const contentWidth = measuredContentWidth > 0 ? measuredContentWidth : fallbackWidth;
  const maxOffset = Math.max(0, contentWidth - viewportWidth);
  const pageCount = resolveCarouselPageCount(contentWidth, viewportWidth, step);
  const activePage = maxOffset > 1 && maxOffset - offset <= 1
    ? pageCount - 1
    : resolveHeroPageIndex(Math.min(maxOffset, offset), step, pageCount);
  const canPrevious = offset > 1;
  const canNext = offset < maxOffset - 1;

  usePreviewCarouselWheel(scrollRef, wheelEnabled && viewportWidth > 0);

  const onViewportLayout = useCallback((event: LayoutChangeEvent) => {
    const next = Math.max(0, Math.round(event.nativeEvent.layout.width));
    setViewportWidth((current) => current === next ? current : next);
  }, []);

  const onContentSizeChange = useCallback((width: number, _height: number) => {
    const next = Math.max(0, Math.round(width));
    setMeasuredContentWidth((current) => current === next ? current : next);
  }, []);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.max(0, event.nativeEvent.contentOffset.x);
    setOffset((current) => Math.abs(next - current) < 0.5 ? current : next);
  }, []);

  const goToPage = useCallback((requested: number) => {
    if (step <= 0 || viewportWidth <= 0) return;
    const targetPage = resolveHeroPageTarget(requested, pageCount);
    const next = resolveCarouselTargetOffset(targetPage, step, maxOffset);
    scrollRef.current?.scrollTo({ x: next, y: 0, animated: true });
    setOffset(next);
  }, [maxOffset, pageCount, step, viewportWidth]);

  // Preserve the selected item after a genuine breakpoint/orientation resize.
  useEffect(() => {
    if (step <= 0 || viewportWidth <= 0) return;
    if (Math.abs(previousStepRef.current - step) < 1) return;
    const previousStep = previousStepRef.current;
    previousStepRef.current = step;
    const priorIndex = resolveHeroPageIndex(offset, previousStep, pageCount);
    const next = resolveCarouselTargetOffset(priorIndex, step, maxOffset);
    scrollRef.current?.scrollTo({ x: next, y: 0, animated: false });
    setOffset(next);
  }, [maxOffset, offset, pageCount, step, viewportWidth]);

  return {
    scrollRef,
    viewportWidth,
    contentWidth,
    maxOffset,
    offset,
    activePage,
    pageCount,
    canPrevious,
    canNext,
    onViewportLayout,
    onContentSizeChange,
    onScroll,
    goToPage,
  };
}
