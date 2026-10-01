import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Image, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { previewIcons } from '../foundation/icons';
import { previewControlSizes, previewLayout, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewMotion } from '../foundation/motion';
import { PREVIEW_PRIMARY_ROUTES } from '../navigation/routes';
import type { PreviewPrimaryRoute } from '../state/types';
import { usePreviewState } from '../state/PreviewStateProvider';
import { PreviewText } from './PreviewText';
import { IconButton } from './Button';
import { BottomNavSurface } from './TodaySurfaceShapes';

const fitmacrosMark = require('../../../public/brand/fitmacros-mark-email.png');
const BOTTOM_NAV_SIDE_PADDING = 8;
const BOTTOM_NAV_ACTIVE_CIRCLE_SIZE = 66;
let previousBottomNavRoute: PreviewPrimaryRoute = 'home';
let previousBottomNavWidth = 0;

function bottomNavIndicatorGeometry(width: number, route: PreviewPrimaryRoute) {
  if (width <= 0) return { x: 0, y: 0, width: 0, height: 0, radius: 0 };
  const routeIndex = Math.max(0, PREVIEW_PRIMARY_ROUTES.findIndex((item) => item.route === route));
  const innerWidth = Math.max(0, width - BOTTOM_NAV_SIDE_PADDING * 2);
  const slotWidth = innerWidth / PREVIEW_PRIMARY_ROUTES.length;
  const isCenter = route === 'food';
  const indicatorWidth = isCenter
    ? BOTTOM_NAV_ACTIVE_CIRCLE_SIZE
    : Math.min(92, Math.max(54, slotWidth - 10));
  const indicatorHeight = isCenter ? BOTTOM_NAV_ACTIVE_CIRCLE_SIZE : 52;
  return {
    x: BOTTOM_NAV_SIDE_PADDING + routeIndex * slotWidth + (slotWidth - indicatorWidth) / 2,
    y: (previewLayout.bottomNavHeight - indicatorHeight) / 2,
    width: indicatorWidth,
    height: indicatorHeight,
    radius: isCenter ? indicatorHeight / 2 : 18,
  };
}

function authenticatedHorizontalInset(width: number) {
  return width >= previewLayout.authenticatedGutterBreakpoint
    ? previewLayout.authenticatedGutterWide
    : previewLayout.authenticatedGutterCompact;
}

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
  const Theme = theme.mode === 'dark' ? previewIcons.lightTheme : previewIcons.darkTheme;
  const horizontalInset = authenticatedHorizontalInset(width);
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
              framed
              label={theme.mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              onPress={() => dispatch({ type: 'SET_THEME', mode: theme.mode === 'dark' ? 'light' : 'dark' })}
              icon={<Theme size={20} color={theme.colors.neutralIcon} />}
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

function BottomNavDestination({
  item,
  active,
  onPress,
}: {
  item: (typeof PREVIEW_PRIMARY_ROUTES)[number];
  active: boolean;
  onPress: () => void;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const scale = useSharedValue(1);
  const Icon = previewIcons[item.icon];
  const isAdd = item.route === 'food';
  const contentStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const setPressed = (pressed: boolean) => {
    if (motion.reducedMotion) {
      scale.value = 1;
      return;
    }
    scale.value = withSpring(pressed ? (isAdd ? 1.06 : 1.045) : 1, {
      damping: 14,
      stiffness: 320,
      mass: 0.45,
    });
  };

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      hitSlop={6}
      style={styles.bottomItem}
    >
      <Animated.View style={[styles.bottomItemContent, contentStyle]}>
        {isAdd ? (
          <View style={[styles.addCircle, active && theme.shadows.subtle]}>
            <Icon size={58} color={active ? theme.accent.hover : theme.accent.base} />
          </View>
        ) : (
          <>
            <Icon size={22} color={active ? theme.accent.foreground : theme.colors.neutralIcon} strokeWidth={2} />
            <PreviewText variant="caption" style={[styles.bottomLabel, { color: active ? theme.accent.foreground : theme.colors.neutralIcon }]}>{item.label}</PreviewText>
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}

export function FloatingBottomNav({ activeRoute }: { activeRoute: PreviewPrimaryRoute }) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const insets = useSafeAreaInsets();
  const { dispatch } = usePreviewState();
  const [navWidth, setNavWidth] = useState(previousBottomNavWidth);
  const initialGeometry = bottomNavIndicatorGeometry(previousBottomNavWidth, previousBottomNavRoute);
  const indicatorX = useSharedValue(initialGeometry.x);
  const indicatorY = useSharedValue(initialGeometry.y);
  const indicatorWidth = useSharedValue(initialGeometry.width);
  const indicatorHeight = useSharedValue(initialGeometry.height);
  const indicatorRadius = useSharedValue(initialGeometry.radius);
  const indicatorOpacity = useSharedValue(previousBottomNavWidth > 0 ? 1 : 0);

  useEffect(() => {
    if (!navWidth) return;
    const target = bottomNavIndicatorGeometry(navWidth, activeRoute);
    const targetOpacity = activeRoute === 'food'
      ? theme.mode === 'dark' ? 0.56 : 0.72
      : theme.mode === 'dark' ? 0.40 : 0.58;
    if (motion.reducedMotion) {
      indicatorX.value = target.x;
      indicatorY.value = target.y;
      indicatorWidth.value = target.width;
      indicatorHeight.value = target.height;
      indicatorRadius.value = target.radius;
      indicatorOpacity.value = targetOpacity;
    } else {
      const config = { duration: motion.deliberate };
      indicatorX.value = withTiming(target.x, config);
      indicatorY.value = withTiming(target.y, config);
      indicatorWidth.value = withTiming(target.width, config);
      indicatorHeight.value = withTiming(target.height, config);
      indicatorRadius.value = withTiming(target.radius, config);
      indicatorOpacity.value = withTiming(targetOpacity, { duration: motion.fast });
    }
    previousBottomNavRoute = activeRoute;
    previousBottomNavWidth = navWidth;
  }, [activeRoute, indicatorHeight, indicatorOpacity, indicatorRadius, indicatorWidth, indicatorX, indicatorY, motion.deliberate, motion.fast, motion.reducedMotion, navWidth, theme.mode]);

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: indicatorOpacity.value,
    width: indicatorWidth.value,
    height: indicatorHeight.value,
    borderRadius: indicatorRadius.value,
    transform: [
      { translateX: indicatorX.value },
      { translateY: indicatorY.value },
    ],
  }));

  return (
    <View
      style={[
        { pointerEvents: 'box-none' },
        styles.bottomNavWrap,
        { paddingBottom: Math.max(previewLayout.bottomNavBottomGap, insets.bottom + previewSpacing.xxs) },
      ]}
    >
      <View
        onLayout={(event) => {
          const nextWidth = Math.max(0, Math.round(event.nativeEvent.layout.width));
          previousBottomNavWidth = nextWidth;
          setNavWidth(nextWidth);
        }}
        style={[
          styles.bottomNav,
          {
            maxWidth: previewLayout.bottomNavMaxWidth,
            height: previewLayout.bottomNavHeight,
          },
          theme.shadows.raised,
        ]}
      >
        <View pointerEvents="none" style={styles.bottomNavSurface}>
          <BottomNavSurface mode={theme.mode} />
        </View>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.bottomActiveIndicator,
            {
              backgroundColor: activeRoute === 'food'
                ? theme.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(63,117,101,0.11)'
                : theme.mode === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(63,117,101,0.075)',
              borderColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(63,117,101,0.13)',
            },
            indicatorStyle,
          ]}
        />
        {PREVIEW_PRIMARY_ROUTES.map((item) => (
          <BottomNavDestination
            key={item.route}
            item={item}
            active={activeRoute === item.route}
            onPress={() => dispatch({ type: 'NAVIGATE', route: item.route })}
          />
        ))}
      </View>
    </View>
  );
}
export function AuthenticatedScreenShell({ children, activeRoute, bottomDock }: { children: ReactNode; activeRoute: PreviewPrimaryRoute; bottomDock?: ReactNode }) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const contentWidth = previewLayout.authenticatedMaxWidth;
  const horizontalInset = authenticatedHorizontalInset(width);
  const bottomNavClearance = previewLayout.bottomNavHeight
    + previewLayout.bottomNavBottomGap
    + previewLayout.bottomNavContentGap
    + insets.bottom;
  return (
    <View style={[styles.screenRoot, { backgroundColor: theme.colors.canvas }]}>
      <AuthenticatedTopNav />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.screenContent,
          {
            paddingHorizontal: horizontalInset,
            paddingBottom: bottomNavClearance + (bottomDock ? 54 : 0),
            width: '100%',
            maxWidth: contentWidth,
            alignSelf: 'center',
          },
        ]}
      >
        {children}
      </ScrollView>
      {bottomDock ? (
        <View
          style={[
            styles.bottomDockWrap,
            {
              bottom: previewLayout.bottomNavHeight + previewLayout.bottomNavBottomGap + insets.bottom,
              maxWidth: contentWidth,
            },
          ]}
        >
          {bottomDock}
        </View>
      ) : null}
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
  bottomNav: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: BOTTOM_NAV_SIDE_PADDING, overflow: 'visible', position: 'relative' },
  bottomNavSurface: { ...StyleSheet.absoluteFillObject, zIndex: 0 },
  bottomItem: { flex: 1, minWidth: 58, height: previewLayout.bottomNavHeight, zIndex: 2, alignItems: 'center', justifyContent: 'center' },
  bottomItemContent: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  bottomActiveIndicator: { position: 'absolute', left: 0, top: 0, zIndex: 1, borderWidth: StyleSheet.hairlineWidth },
  bottomLabel: { fontSize: 10.5, lineHeight: 13, fontWeight: '600' },
  addCircle: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: -11 }] },
  screenRoot: { flex: 1, position: 'relative' },
  screenContent: { flexGrow: 1, maxWidth: '100%', paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
  bottomDockWrap: { position: 'absolute', left: previewSpacing.sm, right: previewSpacing.sm, zIndex: 2450, alignItems: 'center', alignSelf: 'center' },
  deepHeader: { borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.sm, paddingBottom: 6, alignItems: 'center', justifyContent: 'flex-end', zIndex: 100 },
  deepHeaderWorkspace: { width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center' },
  deepTitle: { flex: 1, textAlign: 'center', paddingBottom: 11, fontSize: 16 },
  deepSpacer: { width: previewControlSizes.minimumTouch },
  deepContent: { flexGrow: 1, alignSelf: 'center', paddingHorizontal: previewSpacing.sm, paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
});
