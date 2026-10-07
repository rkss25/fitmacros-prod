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
  const [lift, setLift] = useState(0);

  const measure = useCallback(() => {
    if (!active) {
      setLift(0);
      return;
    }

    ref.current?.measureInWindow((x, y, width, height) => {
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
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [measure]);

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
