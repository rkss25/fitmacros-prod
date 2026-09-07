import { KeyboardAvoidingView, Modal, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { radiusTokens, spacingTokens } from '../../../design/tokens';
import { useFitmacrosTheme } from '../../../design/ThemeProvider';
import { Pressable } from '../Pressable';
import { Text } from '../Text';
import type { ComposerShellProps } from './ComposerShell.types';

export function ComposerShell({
  open,
  onClose,
  children,
  title,
  accessibilityLabel,
  presentation = 'sheet',
  panelStyle,
}: ComposerShellProps) {
  const theme = useFitmacrosTheme();

  return (
    <Modal transparent visible={open} animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.root,
          presentation === 'centered' ? styles.centered : styles.bottom,
        ]}
      >
        <Pressable
          accessibilityLabel="Close composer"
          onPress={onClose}
          style={[styles.backdrop, { backgroundColor: theme.colors.overlayBackdrop }]}
        />
        <SafeAreaView
          edges={['bottom']}
          accessibilityLabel={accessibilityLabel || title || 'Composer'}
          accessibilityViewIsModal
          style={[
            styles.panel,
            presentation === 'centered' ? styles.centeredPanel : styles.sheetPanel,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
            panelStyle,
          ]}
        >
          {title ? (
            <View style={styles.header}>
              <Text variant="cardTitle">{title}</Text>
            </View>
          ) : null}
          {children}
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: spacingTokens.lg,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    justifyContent: 'flex-end',
    paddingHorizontal: 0,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  panel: {
    borderWidth: 1,
    maxHeight: '92%',
    overflow: 'hidden',
    width: '100%',
  },
  centeredPanel: {
    borderRadius: radiusTokens.xl,
    maxWidth: 560,
  },
  sheetPanel: {
    borderTopLeftRadius: radiusTokens.xl,
    borderTopRightRadius: radiusTokens.xl,
  },
  header: {
    paddingHorizontal: spacingTokens.lg,
    paddingTop: spacingTokens.lg,
  },
});
