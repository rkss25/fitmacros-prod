import type { ReactNode } from 'react';

import {
  Modal,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { radiusTokens, spacingTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { Pressable } from './Pressable';

export type OverlayPosition = 'center' | 'bottom';

export type OverlayProps = {
  open: boolean;
  onClose?: () => void;
  children: ReactNode;
  position?: OverlayPosition;
  closeOnBackdrop?: boolean;
  backdropAccessibilityLabel?: string;
  accessibilityLabel?: string;
  panelStyle?: StyleProp<ViewStyle>;
};

export function Overlay({
  open,
  onClose,
  children,
  position = 'center',
  closeOnBackdrop = true,
  backdropAccessibilityLabel = 'Close dialog',
  accessibilityLabel,
  panelStyle,
}: OverlayProps) {
  const theme = useFitmacrosTheme();

  return (
    <Modal
      transparent
      visible={open}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.root, position === 'bottom' ? styles.bottom : styles.center]}>
        {closeOnBackdrop ? (
          <Pressable
            accessibilityLabel={backdropAccessibilityLabel}
            onPress={onClose}
            style={[styles.backdrop, { backgroundColor: theme.colors.overlayBackdrop }]}
          />
        ) : (
          <View style={[styles.backdrop, { backgroundColor: theme.colors.overlayBackdrop }]} />
        )}
        <View
          accessible={Boolean(accessibilityLabel)}
          accessibilityLabel={accessibilityLabel}
          accessibilityViewIsModal
          style={[
            styles.panel,
            position === 'bottom' ? styles.bottomPanel : styles.centerPanel,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
            panelStyle,
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    padding: spacingTokens.lg,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    justifyContent: 'flex-end',
    paddingBottom: 0,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  panel: {
    borderRadius: radiusTokens.xl,
    borderWidth: 1,
    maxHeight: '92%',
    overflow: 'hidden',
    width: '100%',
  },
  centerPanel: {
    maxWidth: 560,
  },
  bottomPanel: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    maxWidth: 720,
  },
});
