import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import {
  GroupedSection,
  SettingsRow,
} from '@/features/native/components/NativeScreenComponents';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { AUTHENTICATED_MORE_PATH_BY_SCREEN } from './authenticatedMoreRoutes';

type NativeMoreItem = Readonly<{
  label: string;
  path: string;
  detail?: string;
  danger?: boolean;
}>;

type NativeMoreSection = Readonly<{
  label: string;
  detail?: string;
  items: ReadonlyArray<NativeMoreItem>;
}>;

const NATIVE_MORE_SECTIONS: ReadonlyArray<NativeMoreSection> = Object.freeze([
  Object.freeze({
    label: 'Account',
    items: Object.freeze([
      Object.freeze({ label: 'Profile', detail: 'Body, goal, photo, and account details', path: '/profile' }),
      Object.freeze({ label: 'Nutrition targets', detail: 'Calories and macro targets', path: '/profile' }),
      Object.freeze({ label: 'Premium', detail: 'Plans, benefits, and restore', path: '/premium' }),
    ]),
  }),
  Object.freeze({
    label: 'Preferences',
    items: Object.freeze([
      Object.freeze({ label: 'Notifications', detail: 'Reminders and account alerts', path: '/notifications' }),
      Object.freeze({ label: 'Privacy', detail: 'Review fitmacros privacy information', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.privacy }),
    ]),
  }),
  Object.freeze({
    label: 'Planning',
    items: Object.freeze([
      Object.freeze({ label: 'Projection simulator', detail: 'Explore nutrition scenarios', path: '/projection-simulator' }),
    ]),
  }),
  Object.freeze({
    label: 'Support',
    items: Object.freeze([
      Object.freeze({ label: 'Help & troubleshooting', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.support }),
      Object.freeze({ label: 'Feedback', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.feedback }),
      Object.freeze({ label: 'Status', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.status }),
    ]),
  }),
  Object.freeze({
    label: 'Legal',
    items: Object.freeze([
      Object.freeze({ label: 'Terms of Service', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.terms }),
      Object.freeze({ label: 'Privacy Policy', path: AUTHENTICATED_MORE_PATH_BY_SCREEN.privacy }),
    ]),
  }),
  Object.freeze({
    label: 'Account actions',
    items: Object.freeze([
      Object.freeze({ label: 'Delete Account', detail: 'Deletion, grace period, and restore', path: AUTHENTICATED_MORE_PATH_BY_SCREEN['delete-account'], danger: true }),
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
        •••
      </Button>
      <Modal
        animationType="slide"
        presentationStyle="pageSheet"
        visible={open}
        onRequestClose={() => setOpen(false)}
      >
        <View style={[styles.modalRoot, { backgroundColor: theme.semantic.canvas, paddingTop: insets.top }] }>
          <View style={[styles.header, { borderBottomColor: theme.semantic.separator }] }>
            <View style={styles.headerCopy}>
              <Text variant="navigationTitle">Settings</Text>
              <Text variant="rowDetail" tone="secondary">Account, preferences, support, and fitmacros utilities.</Text>
            </View>
            <Button size="small" variant="plain" onPress={() => setOpen(false)}>Done</Button>
          </View>
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: Math.max(insets.bottom + spacingTokens.xl, spacingTokens.xxl) },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {NATIVE_MORE_SECTIONS.map((section) => (
              <GroupedSection key={section.label} title={section.label} detail={section.detail}>
                {section.items.map((item, index) => (
                  <SettingsRow
                    key={`${section.label}-${item.label}`}
                    title={item.label}
                    subtitle={item.detail}
                    destructive={item.danger}
                    onPress={() => navigate(item.path)}
                    showSeparator={index < section.items.length - 1}
                  />
                ))}
              </GroupedSection>
            ))}
            <GroupedSection title="Session">
              <SettingsRow
                title="Sign out"
                destructive
                accessory="none"
                showSeparator={false}
                onPress={() => {
                  setOpen(false);
                  void triggerNativeHaptic('selection');
                  void session.logout();
                }}
              />
            </GroupedSection>
          </ScrollView>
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
  modalRoot: { flex: 1 },
  header: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacingTokens.md,
    justifyContent: 'space-between',
    minHeight: 64,
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingVertical: spacingTokens.sm,
  },
  headerCopy: { flex: 1, gap: 2 },
  scrollContent: {
    gap: mobileLayoutTokens.sectionTransition,
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingTop: spacingTokens.lg,
  },
});
