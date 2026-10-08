import { useCallback, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { View } from 'react-native';

import { usePreviewViewport } from '../viewport/PreviewViewportProvider';
import {
  PREVIEW_FOCUS_REVEAL_GAP,
  type PreviewFocusRect,
} from './focusVisibility.contract';
import { resolvePreviewFocusTranslation } from './focusVisibilityModel';

export type PreviewFocusMeasureTarget = Readonly<{
  measureInWindow: (
    callback: (x: number, y: number, width: number, height: number) => void,
  ) => void;
}>;

type PreviewFocusTranslation = Readonly<{
  x: number;
  y: number;
}>;

type PreviewFocusRevealSurfaceProps = Omit<ComponentProps<typeof View>, 'children'> & {
  active: boolean;
  targetRef: Readonly<{ current: PreviewFocusMeasureTarget | null }>;
  children: ReactNode;
  gap?: number;
};

function measuredRect(
  x: number,
  y: number,
  width: number,
  height: number,
  translation: PreviewFocusTranslation,
): PreviewFocusRect {
  const left = x - translation.x;
  const top = y - translation.y;
  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
  };
}

/**
 * Shared focus owner for non-scrollable Preview surfaces.
 *
 * The natural layout never changes. When an active text input would fall
 * outside the safe visible rect, this owner applies only the minimum temporary
 * transform needed to reveal that input while keeping the movable surface
 * inside the same safe rect. Scrollable pages/modals continue to use
 * PreviewFocusScrollView instead.
 */
export function PreviewFocusRevealSurface({
  active,
  targetRef,
  children,
  gap = PREVIEW_FOCUS_REVEAL_GAP,
  style,
  onLayout,
  ...props
}: PreviewFocusRevealSurfaceProps) {
  const viewport = usePreviewViewport();
  const surfaceRef = useRef<View>(null);
  const translationRef = useRef<PreviewFocusTranslation>({ x: 0, y: 0 });
  const [translation, setTranslation] = useState<PreviewFocusTranslation>({ x: 0, y: 0 });
  const measureGenerationRef = useRef(0);

  const commitTranslation = useCallback((next: PreviewFocusTranslation) => {
    const normalized = {
      x: Math.abs(next.x) < 0.5 ? 0 : next.x,
      y: Math.abs(next.y) < 0.5 ? 0 : next.y,
    };
    const current = translationRef.current;
    if (
      Math.abs(current.x - normalized.x) < 0.5
      && Math.abs(current.y - normalized.y) < 0.5
    ) return;

    translationRef.current = normalized;
    setTranslation(normalized);
  }, []);

  const revealFocusedTarget = useCallback(() => {
    const generation = measureGenerationRef.current + 1;
    measureGenerationRef.current = generation;

    if (!active) {
      commitTranslation({ x: 0, y: 0 });
      return;
    }

    const target = targetRef.current;
    const surface = surfaceRef.current;
    if (!target || !surface) return;

    target.measureInWindow((targetX, targetY, targetWidth, targetHeight) => {
      if (measureGenerationRef.current !== generation) return;
      surface.measureInWindow((surfaceX, surfaceY, surfaceWidth, surfaceHeight) => {
        if (measureGenerationRef.current !== generation) return;

        const applied = translationRef.current;
        const targetRect = measuredRect(
          targetX,
          targetY,
          targetWidth,
          targetHeight,
          applied,
        );
        const surfaceRect = measuredRect(
          surfaceX,
          surfaceY,
          surfaceWidth,
          surfaceHeight,
          applied,
        );

        commitTranslation(resolvePreviewFocusTranslation(
          targetRect,
          surfaceRect,
          viewport.safeVisibleRect,
          gap,
        ));
      });
    });
  }, [active, commitTranslation, gap, targetRef, viewport.safeVisibleRect]);

  useEffect(() => {
    const frame = requestAnimationFrame(revealFocusedTarget);
    return () => {
      measureGenerationRef.current += 1;
      cancelAnimationFrame(frame);
    };
  }, [revealFocusedTarget]);

  useEffect(() => () => {
    measureGenerationRef.current += 1;
  }, []);

  return (
    <View
      {...props}
      ref={surfaceRef}
      onLayout={(event) => {
        onLayout?.(event);
        requestAnimationFrame(revealFocusedTarget);
      }}
      style={[
        style,
        (translation.x !== 0 || translation.y !== 0) && {
          transform: [
            { translateX: translation.x },
            { translateY: translation.y },
          ],
        },
      ]}
    >
      {children}
    </View>
  );
}
