import { Pressable, StyleSheet } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

export function CarouselArrowControls({
  visible,
  previousEnabled,
  nextEnabled,
  onPrevious,
  onNext,
  name,
  size = 44,
  inset = 8,
  top,
}: {
  visible: boolean;
  previousEnabled: boolean;
  nextEnabled: boolean;
  onPrevious: () => void;
  onNext: () => void;
  name: string;
  size?: number;
  inset?: number;
  top: number;
}) {
  const theme = usePreviewTheme();
  const Previous = previewIcons.previous;
  const Next = previewIcons.next;

  if (!visible) return null;

  const buttonStyle = {
    width: size,
    height: size,
    top,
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
        style={[styles.arrow, buttonStyle, { left: inset }, !previousEnabled && styles.disabled]}
      >
        <Previous size={Math.round(size * 0.5)} color={theme.colors.neutralIcon} strokeWidth={2} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Next ${name}`}
        accessibilityState={{ disabled: !nextEnabled }}
        disabled={!nextEnabled}
        onPress={onNext}
        style={[styles.arrow, buttonStyle, { right: inset }, !nextEnabled && styles.disabled]}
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
