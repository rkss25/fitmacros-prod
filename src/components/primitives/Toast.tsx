import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radiusTokens, spacingTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import type { FeedbackVariant } from './Feedback';
import { Text } from './Text';

export type ToastProps = {
  open: boolean;
  message: string;
  variant?: FeedbackVariant;
  duration?: number | null;
  onClose?: () => void;
  placement?: 'top' | 'center';
  style?: StyleProp<ViewStyle>;
};

export function Toast({
  open,
  message,
  variant = 'info',
  duration = 2400,
  onClose,
  placement = 'top',
  style,
}: ToastProps) {
  const theme = useFitmacrosTheme();

  useEffect(() => {
    if (!open || !message || duration == null || duration <= 0) {
      return undefined;
    }

    const timer = setTimeout(() => onClose?.(), duration);
    return () => clearTimeout(timer);
  }, [duration, message, onClose, open]);

  if (!open || !message) return null;

  const accentColor =
    variant === 'error'
      ? theme.colors.errorNeon
      : variant === 'warning'
        ? theme.colors.feedbackWarning
        : variant === 'success'
          ? theme.colors.accent
          : theme.colors.surfaceStrong;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.viewport, placement === 'center' ? styles.center : styles.top]}
    >
      <View
        accessible
        accessibilityLabel={message}
        accessibilityLiveRegion={variant === 'error' ? 'assertive' : 'polite'}
        style={[
          styles.toast,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
          style,
        ]}
      >
        <View style={[styles.dot, { backgroundColor: accentColor }]} />
        <Text variant="caption">{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: {
    left: 0,
    paddingHorizontal: spacingTokens.md,
    position: 'absolute',
    right: 0,
    zIndex: 2400,
  },
  top: {
    top: spacingTokens.sm,
  },
  center: {
    top: '50%',
  },
  toast: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: radiusTokens.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacingTokens.sm,
    minHeight: 36,
    maxWidth: 520,
    paddingHorizontal: spacingTokens.sm,
    paddingVertical: 6,
  },
  dot: {
    borderRadius: radiusTokens.pill,
    height: 24,
    width: 24,
  },
});
