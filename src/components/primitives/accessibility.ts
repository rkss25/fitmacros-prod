import { controlTokens } from '../../design/tokens';

export type PressableAccessibilityStateInput = {
  disabled?: boolean;
  busy?: boolean;
  selected?: boolean;
  expanded?: boolean;
};

export function resolveAccessibilityLabel(
  explicitLabel?: string,
  visibleLabel?: string
): string | undefined {
  return explicitLabel || visibleLabel || undefined;
}

export function getPressableAccessibilityState({
  disabled = false,
  busy = false,
  selected,
  expanded,
}: PressableAccessibilityStateInput = {}) {
  return {
    disabled,
    busy,
    ...(selected === undefined ? {} : { selected }),
    ...(expanded === undefined ? {} : { expanded }),
  };
}

export function getMinimumHitSlop(
  visualHeight: number,
  minimumTouchTarget = controlTokens.minimumTouchTarget
) {
  const inset = Math.max(0, (minimumTouchTarget - visualHeight) / 2);
  return {
    top: inset,
    right: inset,
    bottom: inset,
    left: inset,
  };
}
