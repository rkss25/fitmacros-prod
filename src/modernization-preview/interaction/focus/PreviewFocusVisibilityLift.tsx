import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { View } from 'react-native';

import { usePreviewViewport } from '../viewport/PreviewViewportProvider';
import { PREVIEW_FOCUS_REVEAL_GAP } from './focusVisibility.contract';
import { resolvePreviewFocusLift } from './focusVisibilityModel';

// Recheck while the keyboard and its containing layout settle; never wait for the first keystroke.
const FOCUS_LIFT_SETTLE_DELAYS_MS = [80, 180, 340, 600] as const;

type PreviewFocusVisibilityLiftProps = Omit<ComponentProps<typeof View>, 'children'> & {
  active: boolean;
  children: ReactNode;
  gap?: number;
};

export function PreviewFocusVisibilityLift({
  active,
  children,
  gap = PREVIEW_FOCUS_REVEAL_GAP,
  onLayout,
  style,
  ...props
}: PreviewFocusVisibilityLiftProps) {
  const viewport = usePreviewViewport();
  const ref = useRef<View>(null);
  const focusedRef = useRef(active);
  focusedRef.current = active;
  const [lift, setLift] = useState(0);

  const measure = useCallback(() => {
    if (!active) {
      setLift(0);
      return;
    }

    ref.current?.measureInWindow((x, y, width, height) => {
      if (!focusedRef.current) return;
      const nextLift = resolvePreviewFocusLift(
        {
          left: x,
          top: y,
          right: x + width,
          bottom: y + height,
          width,
          height,
        },
        viewport.safeVisibleRect,
        gap,
      );
      setLift((current) => Math.abs(current - nextLift) < 1 ? current : nextLift);
    });
  }, [active, gap, viewport.safeVisibleRect]);

  useEffect(() => {
    if (!active) {
      setLift(0);
      return undefined;
    }

    const frames = new Set<number>();
    const scheduleMeasurement = () => {
      const frame = requestAnimationFrame(() => {
        frames.delete(frame);
        measure();
      });
      frames.add(frame);
    };

    // Measure on focus, then follow the keyboard transition instead of waiting for text changes.
    scheduleMeasurement();
    const timers = FOCUS_LIFT_SETTLE_DELAYS_MS.map((delay) => setTimeout(scheduleMeasurement, delay));
    return () => {
      timers.forEach(clearTimeout);
      frames.forEach(cancelAnimationFrame);
    };
  }, [active, measure]);

  return (
    <View
      {...props}
      ref={ref}
      style={style}
      onLayout={(event) => {
        onLayout?.(event);
        measure();
      }}
    >
      <View style={lift > 0 ? { transform: [{ translateY: -lift }] } : undefined}>
        {children}
      </View>
    </View>
  );
}
