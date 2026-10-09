import { Pressable, StyleSheet } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewControlSizes } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

export function CarouselArrowControls({
  visible,
  previousEnabled,
  nextEnabled,
  onPrevious,
  onNext,
  name,
  inset = 8,
  edgeOverlap = false,
  centerY,
}: {
  visible: boolean;
  previousEnabled: boolean;
  nextEnabled: boolean;
  onPrevious: () => void;
  onNext: () => void;
  name: string;
  inset?: number;
  /** Center each circular arrow on its host's edge (half outside). */
  edgeOverlap?: boolean;
  /** The section supplies a vertical center, not a size-dependent top. */
  centerY: number;
}) {
  const theme = usePreviewTheme();
  const Previous = previewIcons.previous;
  const Next = previewIcons.next;
  const size = previewControlSizes.carouselNavigation;
  const horizontalInset = edgeOverlap ? -size / 2 : inset;

  if (!visible) return null;

  const buttonStyle = {
    width: size,
    height: size,
    top: centerY - size / 2,
    borderRadius: size / 2,
    backgroundColor: theme.colors.surfaceRaised,
    borderColor: theme.colors.border,
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Previous ${name}`}
        accessibilityState={{ disabled: !previousEnabled }}
        disabled={!previousEnabled}
        onPress={onPrevious}
        hitSlop={4}
        style={[styles.arrow, buttonStyle, { left: horizontalInset }, !previousEnabled && styles.disabled]}
      >
        <Previous size={Math.round(size * 0.5)} color={theme.colors.neutralIcon} strokeWidth={2} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Next ${name}`}
        accessibilityState={{ disabled: !nextEnabled }}
        disabled={!nextEnabled}
        onPress={onNext}
        hitSlop={4}
        style={[styles.arrow, buttonStyle, { right: horizontalInset }, !nextEnabled && styles.disabled]}
      >
        <Next size={Math.round(size * 0.5)} color={theme.colors.neutralIcon} strokeWidth={2} />
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  arrow: {
    position: 'absolute',
    zIndex: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  disabled: { opacity: 0.35 },
});
