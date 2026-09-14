import { useState } from 'react';
import { Modal, Pressable as NativePressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, Pressable, Text } from '@/components/primitives';
import { radiusTokens, spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { AUTHENTICATED_MORE_PATH_BY_SCREEN } from './authenticatedMoreRoutes';

const NATIVE_MORE_SECTIONS = Object.freeze([
  Object.freeze({
    label: 'APP',
    items: Object.freeze([
      Object.freeze({ label: 'Profile', path: '/profile' }),
      Object.freeze({ label: 'Premium', path: '/premium' }),
      Object.freeze({ label: 'Notifications', path: '/notifications' }),
      Object.freeze({ label: 'Projection simulator', path: '/projection-simulator' }),
    ]),
  }),
  Object.freeze({
    label: 'HELP & SUPPORT',
    items: Object.freeze([
      Object.freeze({ label: 'Support Center', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.support }),
      Object.freeze({ label: 'Troubleshooting', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.troubleshooting }),
      Object.freeze({ label: 'FAQ', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.faq }),
      Object.freeze({ label: 'Status', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.status }),
    ]),
  }),
  Object.freeze({
    label: 'CONTACT',
    items: Object.freeze([
      Object.freeze({ label: 'Contact', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.contact }),
      Object.freeze({ label: 'Feedback', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.feedback }),
    ]),
  }),
  Object.freeze({
    label: 'LEGAL & ACCOUNT',
    items: Object.freeze([
      Object.freeze({ label: 'Terms of Service', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.terms }),
      Object.freeze({ label: 'Privacy Policy', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.privacy }),
      Object.freeze({ label: 'Delete Account', path: AUTHENTICATED_MORE_PATH_BY_SCREEN['delete-account'], danger: true }),
    ]),
  }),
]);

export default function NativeMoreMenu() {
  const theme = useFitmacrosTheme();
  const insets = useSafeAreaInsets();
  const session = useAuthSession();
  const [open, setOpen] = useState(false);

  function navigate(path: string) {
    setOpen(false);
    void triggerNativeHaptic('selection');
    router.push(path as never);
  }

  return (
    <>
      <Button
        size="small"
        variant="plain"
        accessibilityLabel="Open more navigation"
        onPress={() => {
          setOpen(true);
          void triggerNativeHaptic('selection');
        }}
      >
        More
      </Button>
      <Modal
        animationType="fade"
        transparent
        visible={open}
        statusBarTranslucent
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.modalRoot}>
          <NativePressable
            accessibilityLabel="Close more navigation"
            accessibilityRole="button"
            onPress={() => setOpen(false)}
            style={[styles.backdrop, { backgroundColor: theme.colors.overlayBackdrop }]}
          />
          <Card
            accessibilityViewIsModal
            style={[
              styles.panel,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.divider,
                marginTop: Math.max(insets.top + spacingTokens.lg, spacingTokens.xl),
                marginBottom: Math.max(insets.bottom + spacingTokens.lg, spacingTokens.xl),
              },
            ]}
          >
            <View style={styles.header}>
              <View style={styles.headerCopy}>
                <Text variant="screenTitle">More</Text>
                <Text variant="caption" tone="secondary">Account, support, and fitmacros utilities.</Text>
              </View>
              <Button size="small" variant="plain" onPress={() => setOpen(false)}>Close</Button>
            </View>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
              {NATIVE_MORE_SECTIONS.map((section) => (
                <View key={section.label} style={styles.section}>
                  <Text variant="micro" tone="muted">{section.label}</Text>
                  <View style={styles.rows}>
                    {section.items.map((item) => (
                      <Pressable
                        key={item.label}
                        accessibilityLabel={item.label}
                        onPress={() => navigate(String(item.path))}
                        style={({ pressed }) => [
                          styles.row,
                          {
                            backgroundColor: pressed ? theme.colors.surfaceSubtle : 'transparent',
                            borderBottomColor: theme.colors.divider,
                          },
                        ]}
                      >
                        <Text tone={item.danger ? 'danger' : 'primary'}>{item.label}</Text>
                        <Text tone="muted">›</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
              <View style={styles.section}>
                <Text variant="micro" tone="muted">SETTINGS</Text>
                <View style={styles.rows}>
                  <Pressable
                    accessibilityLabel="Sign out"
                    onPress={() => {
                      setOpen(false);
                      void triggerNativeHaptic('selection');
                      void session.logout();
                    }}
                    style={({ pressed }) => [
                      styles.row,
                      {
                        backgroundColor: pressed ? theme.colors.surfaceSubtle : 'transparent',
                        borderBottomColor: theme.colors.divider,
                      },
                    ]}
                  >
                    <Text tone="danger">Sign out</Text>
                    <Text tone="muted">›</Text>
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          </Card>
        </View>
      </Modal>
    </>
  );
}

export const nativeMoreMenuContract = Object.freeze({
  createsMoreRoute: false,
  includesInstallPrompt: false,
  includesSignOut: true,
  sections: NATIVE_MORE_SECTIONS,
});

const styles = StyleSheet.create({
  modalRoot: { flex: 1, justifyContent: 'flex-start' },
  backdrop: { ...StyleSheet.absoluteFillObject },
  panel: {
    alignSelf: 'center',
    borderRadius: radiusTokens.lg,
    borderWidth: 1,
    maxHeight: '88%',
    maxWidth: 520,
    overflow: 'hidden',
    width: '92%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacingTokens.md,
    justifyContent: 'space-between',
    padding: spacingTokens.lg,
  },
  headerCopy: { flex: 1, gap: spacingTokens.xs },
  scrollContent: { paddingBottom: spacingTokens.lg },
  section: { gap: spacingTokens.xs, paddingHorizontal: spacingTokens.lg, paddingTop: spacingTokens.md },
  rows: { gap: 0 },
  row: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: spacingTokens.sm,
  },
});
