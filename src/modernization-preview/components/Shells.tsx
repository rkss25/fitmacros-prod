import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Image, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewIcons } from '../foundation/icons';
import { previewControlSizes, previewLayout, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PREVIEW_PRIMARY_ROUTES } from '../navigation/routes';
import type { PreviewPrimaryRoute } from '../state/types';
import { usePreviewState } from '../state/PreviewStateProvider';
import { PreviewText } from './PreviewText';
import { IconButton } from './Button';

const fitmacrosMark = require('../../../public/brand/fitmacros-mark-email.png');
const PREVIEW_CONTROL_RESERVED_TOP = 0;

export function BrandLockup({ compact = false }: { compact?: boolean }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.brandRow} accessibilityLabel="fitmacros">
      <Image source={fitmacrosMark} style={[styles.brandMark, compact && styles.brandMarkCompact]} resizeMode="contain" />
      {!compact ? <PreviewText variant="section" style={[styles.brandWordmark, { color: theme.colors.text }]}>fitmacros</PreviewText> : null}
    </View>
  );
}

export function ClosePreviewControl({ onClose }: { onClose: () => void }) {
  const theme = usePreviewTheme();
  const Close = previewIcons.close;
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Close Modernization Preview and return to Admin"
      onPress={onClose}
      style={({ pressed }) => [
        styles.closePreview,
        {
          top: Math.max(5, insets.top + 3),
          backgroundColor: theme.colors.surfaceRaised,
          borderColor: theme.colors.border,
        },
        theme.shadows.raised,
        pressed && { transform: [{ scale: 1.035 }] },
      ]}
    >
      <Close size={14} color={theme.colors.neutralIcon} />
      <PreviewText variant="caption" style={styles.closePreviewText}>Close Preview</PreviewText>
    </Pressable>
  );
}

function useStandaloneDisplayMode() {
  const [standalone, setStandalone] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const query = window.matchMedia?.('(display-mode: standalone)');
    const update = () => setStandalone(Boolean(query?.matches));
    update();
    query?.addEventListener?.('change', update);
    return () => query?.removeEventListener?.('change', update);
  }, []);
  return standalone;
}

export function PublicSiteChrome({ children }: { children: ReactNode }) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <View style={[styles.publicChromeRoot, { backgroundColor: theme.colors.canvas }]}>
      <View style={[styles.publicTopNav, { paddingTop: insets.top, borderBottomColor: theme.colors.divider, backgroundColor: theme.colors.canvas }]}>
        <BrandLockup />
        {width >= 720 ? (
          <View style={styles.publicNavLinks} accessibilityLabel="Preview public navigation">
            {['Product', 'How it works', 'Pricing'].map((label) => <PreviewText key={label} variant="caption" tone="muted">{label}</PreviewText>)}
          </View>
        ) : null}
      </View>
      <View style={styles.publicChromeBody}>{children}</View>
    </View>
  );
}

export function AuthLoginShell({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const standaloneWeb = useStandaloneDisplayMode();
  const { width } = useWindowDimensions();
  const content = (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.loginContent,
        {
          paddingTop: Math.max(42, insets.top + 24),
          paddingBottom: Math.max(28, insets.bottom + 20),
          paddingHorizontal: width >= 720 ? previewSpacing.xl : previewSpacing.md,
        },
      ]}
    >
      <View style={styles.loginInner}>{children}</View>
    </ScrollView>
  );
  return Platform.OS === 'web' && !standaloneWeb ? <PublicSiteChrome>{content}</PublicSiteChrome> : content;
}

export function AuthenticatedTopNav() {
  const theme = usePreviewTheme();
  const { dispatch } = usePreviewState();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const Bell = previewIcons.topNotifications;
  const ThemeIcon = theme.mode === 'dark' ? previewIcons.lightTheme : previewIcons.darkTheme;
  const nextTheme = theme.mode === 'dark' ? 'light' : 'dark';
  const horizontalInset = width >= 720 ? previewSpacing.sm : previewSpacing.md;
  const workspaceMaxWidth = previewLayout.authenticatedMaxWidth;

  return (
    <View
      style={[
        styles.topNav,
        {
          height: previewLayout.topNavHeight + insets.top,
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.divider,
        },
      ]}
    >
      <View
        style={[
          styles.topNavWorkspace,
          {
            height: previewLayout.topNavHeight + insets.top,
            paddingTop: insets.top,
            paddingHorizontal: horizontalInset,
            maxWidth: workspaceMaxWidth,
          },
        ]}
      >
        <View style={styles.topNavDefaultRow}>
          <BrandLockup />
          <View style={styles.topNavActions}>
            <IconButton
              label={`Switch to ${nextTheme} theme`}
              onPress={() => dispatch({ type: 'SET_THEME', mode: nextTheme })}
              icon={<ThemeIcon size={21} color={theme.accent.foreground} />}
            />
            <IconButton
              label="Notifications"
              onPress={() => dispatch({ type: 'NAVIGATE', route: 'notifications' })}
              icon={<Bell size={21} color={theme.colors.neutralIcon} />}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

export function FloatingBottomNav({ activeRoute }: { activeRoute: PreviewPrimaryRoute }) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const { dispatch } = usePreviewState();
  return (
    <View style={[{ pointerEvents: "box-none" }, styles.bottomNavWrap, { paddingBottom: Math.max(7, insets.bottom) }]}>
      <View style={[styles.bottomNav, { maxWidth: previewLayout.bottomNavMaxWidth, backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }, theme.shadows.raised]}>
        {PREVIEW_PRIMARY_ROUTES.map((item) => {
          const active = activeRoute === item.route;
          const Icon = previewIcons[item.icon];
          const isAdd = item.route === 'food';
          const color = active ? theme.accent.foreground : theme.colors.neutralIcon;
          return (
            <Pressable
              key={item.route}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: active }}
              onPress={() => dispatch({ type: 'NAVIGATE', route: item.route })}
              hitSlop={6}
              style={({ pressed }) => [styles.bottomItem, pressed && { transform: [{ scale: 1.045 }] }]}
            >
              {isAdd ? (
                <View style={[styles.addCircle, { backgroundColor: theme.accent.base }]}><Icon size={25} color="#FFFFFF" strokeWidth={2.2} /></View>
              ) : <Icon size={22} color={color} strokeWidth={2} />}
              {!isAdd ? <PreviewText variant="caption" style={[styles.bottomLabel, { color }]}>{item.label}</PreviewText> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function AuthenticatedScreenShell({ children, activeRoute, bottomDock }: { children: ReactNode; activeRoute: PreviewPrimaryRoute; bottomDock?: ReactNode }) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const contentWidth = previewLayout.authenticatedMaxWidth;
  return (
    <View style={[styles.screenRoot, { backgroundColor: theme.colors.canvas }]}>
      <AuthenticatedTopNav />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.screenContent,
          {
            paddingBottom: (bottomDock ? 166 : 112) + insets.bottom,
            width: '100%',
            maxWidth: contentWidth,
            alignSelf: 'center',
          },
        ]}
      >
        {children}
      </ScrollView>
      {bottomDock ? <View style={[styles.bottomDockWrap, { bottom: 72 + insets.bottom, maxWidth: contentWidth }]}>{bottomDock}</View> : null}
      <FloatingBottomNav activeRoute={activeRoute} />
    </View>
  );
}

export function DeepPageShell({ title, children }: { title: string; children: ReactNode }) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const { state, dispatch } = usePreviewState();
  const Back = previewIcons.back;

  useEffect(() => {
    if (Platform.OS === 'web' || state.overlay) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      dispatch({ type: 'BACK' });
      return true;
    });
    return () => subscription.remove();
  }, [dispatch, state.overlay]);

  return (
    <View style={[styles.screenRoot, { backgroundColor: theme.colors.canvas }]}>
      <View
        style={[
          styles.deepHeader,
          {
            minHeight: previewLayout.topNavHeight + insets.top,
            paddingTop: insets.top,
            borderBottomColor: theme.colors.divider,
            backgroundColor: theme.colors.surface,
          },
        ]}
      >
        <View style={[styles.deepHeaderWorkspace, { maxWidth: previewLayout.authenticatedMaxWidth }]}>
          <IconButton label="Back" onPress={() => dispatch({ type: 'BACK' })} icon={<Back size={21} color={theme.accent.foreground} />} />
          <PreviewText variant="section" style={styles.deepTitle}>{title}</PreviewText>
          <View style={styles.deepSpacer} />
        </View>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.deepContent,
          {
            width: '100%',
            maxWidth: previewLayout.authenticatedMaxWidth,
            paddingBottom: Math.max(28, insets.bottom + 20),
          },
        ]}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  brandMark: { width: 27, height: 27 },
  brandMarkCompact: { width: 23, height: 23 },
  brandWordmark: { fontSize: 16.5, lineHeight: 20, fontWeight: '700', letterSpacing: -0.25 },
  closePreview: { position: 'absolute', zIndex: 10000, alignSelf: 'center', minHeight: 32, borderWidth: 1, borderRadius: previewRadii.pill, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  closePreviewText: { fontSize: 10.5, lineHeight: 13, fontWeight: '700' },
  loginContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  loginInner: { width: '100%', maxWidth: 430, gap: previewSpacing.md },
  publicChromeRoot: { flex: 1 },
  publicChromeBody: { flex: 1 },
  publicTopNav: { minHeight: 64, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: previewSpacing.md },
  publicNavLinks: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.lg },
  topNav: { minHeight: previewLayout.topNavHeight, borderBottomWidth: StyleSheet.hairlineWidth, alignItems: 'center', zIndex: 400, overflow: 'visible', position: 'relative', flexShrink: 0 },
  topNavWorkspace: { width: '100%', alignSelf: 'center', justifyContent: 'center', zIndex: 2 },
  topNavDefaultRow: { width: '100%', minHeight: previewLayout.topNavHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topNavActions: { flexDirection: 'row', alignItems: 'center', gap: 0 },
  bottomNavWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 3000, alignItems: 'center', paddingHorizontal: previewSpacing.md },
  bottomNav: { width: '100%', height: 68, borderWidth: 1, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 8 },
  bottomItem: { minWidth: 58, height: 66, alignItems: 'center', justifyContent: 'center', gap: 2 },
  bottomLabel: { fontSize: 10.5, lineHeight: 13, fontWeight: '600' },
  addCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  screenRoot: { flex: 1, position: 'relative' },
  screenContent: { flexGrow: 1, maxWidth: '100%', paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
  bottomDockWrap: { position: 'absolute', left: previewSpacing.sm, right: previewSpacing.sm, zIndex: 2450, alignItems: 'center', alignSelf: 'center' },
  deepHeader: { borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.sm, paddingBottom: 6, alignItems: 'center', justifyContent: 'flex-end', zIndex: 100 },
  deepHeaderWorkspace: { width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center' },
  deepTitle: { flex: 1, textAlign: 'center', paddingBottom: 11, fontSize: 16 },
  deepSpacer: { width: previewControlSizes.minimumTouch },
  deepContent: { flexGrow: 1, alignSelf: 'center', paddingHorizontal: previewSpacing.sm, paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
});