import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BackHandler, Image, Platform, Pressable, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { resolvePreviewBottomNavOffset } from '../foundation/crossPlatformLayout';
import { previewIcons } from '../foundation/icons';
import { previewTextPresets, previewControlSizes, previewLayout, previewRadii, previewScrollJumpGeometry, previewSpacing  } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import { PreviewFocusScrollView } from '../interaction/focus/PreviewFocusScrollView';
import type { PreviewFocusScrollViewRef } from '../interaction/focus/PreviewFocusScrollView.types';
import { triggerPreviewTapPop, usePreviewMotion } from '../foundation/motion';
import { PREVIEW_PRIMARY_ROUTES } from '../navigation/routes';
import type { PreviewPrimaryRoute } from '../state/types';
import { usePreviewState } from '../state/PreviewStateProvider';
import { PreviewText } from './PreviewText';
import { IconButton, ThemeToggle } from './Button';
import { MaterialFill } from './MaterialFill';
import { IconStage } from './IconStage';
import { AuthenticatedScrollJumpAction } from './ScrollNavigation';

const fitmacrosMark = require('../../../public/brand/fitmacros-mark-email.png');
const BOTTOM_NAV_SIDE_PADDING = 6;
const BOTTOM_NAV_TAP_RESTORE_DURATION = 270;
const BOTTOM_NAV_BOTTOM_BOUNCE_GUARD = 36;
const EXPANDABLE_FOCUS_BOTTOM_GAP = 24;

export type AuthenticatedScrollFocusOptions = {
  anchorY?: number;
  ensureVisible?: boolean;
  topGap?: number;
};

export type AuthenticatedScrollSnapshot = {
  y: number;
  viewportHeight: number;
  contentHeight: number;
  logicalContentHeight: number;
};

export type AuthenticatedScrollController = {
  focusSection: (target: View | null, options?: AuthenticatedScrollFocusOptions) => void;
  scrollToTop: () => void;
  scrollToBottom: () => void;
  getScrollSnapshot: () => AuthenticatedScrollSnapshot;
  subscribeScroll: (listener: (snapshot: AuthenticatedScrollSnapshot) => void) => () => void;
};

const AuthenticatedScrollFocusContext = createContext<AuthenticatedScrollController | null>(null);

export function useAuthenticatedScrollController() {
  return useContext(AuthenticatedScrollFocusContext);
}

export function useAuthenticatedScrollFocus() {
  const context = useAuthenticatedScrollController();
  return context?.focusSection ?? ((_target: View | null, _options?: AuthenticatedScrollFocusOptions) => {});
}

type BottomNavSharedValue = { value: number };
const BottomNavMotionContext = createContext<{
  scale: BottomNavSharedValue;
} | null>(null);

export function PreviewBottomNavMotionProvider({ children }: { children: ReactNode }) {
  const scale = useSharedValue(1);
  return (
    <BottomNavMotionContext.Provider value={{ scale }}>
      {children}
    </BottomNavMotionContext.Provider>
  );
}

function useBottomNavMotionValues() {
  const context = useContext(BottomNavMotionContext);
  const fallbackScale = useSharedValue(1);
  return context ?? { scale: fallbackScale };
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
  const { width } = usePreviewViewport().layout;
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
  const { width } = usePreviewViewport().layout;
  const content = (
    <PreviewFocusScrollView
      focusOwnerId="auth-login"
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
    </PreviewFocusScrollView>
  );
  return Platform.OS === 'web' && !standaloneWeb ? <PublicSiteChrome>{content}</PublicSiteChrome> : content;
}

export function AuthenticatedTopNav() {
  const theme = usePreviewTheme();
  const { dispatch } = usePreviewState();
  const insets = useSafeAreaInsets();
  const { width } = usePreviewViewport().layout;
  const Bell = previewIcons.topNotifications;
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
              label="Notifications"
              onPress={() => dispatch({ type: 'NAVIGATE', route: 'notifications' })}
              icon={<Bell size={21} color={theme.colors.neutralIcon} />}
            />
            <ThemeToggle
              mode={theme.mode}
              onToggle={() => dispatch({ type: 'SET_THEME', mode: theme.mode === 'dark' ? 'light' : 'dark' })}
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
  onInteraction,
  tapPopEnabled,
}: {
  item: (typeof PREVIEW_PRIMARY_ROUTES)[number];
  active: boolean;
  onPress: () => void;
  onInteraction: () => void;
  tapPopEnabled: boolean;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const scale = useSharedValue(1);
  const isAdd = item.route === 'food';
  const Icon = isAdd ? previewIcons.bottomNavAdd : previewIcons[item.icon];

  const destinationPressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    onInteraction();
    onPress();
  };

  return (
    <Pressable
      {...(Platform.OS === 'web' ? ({ 'aria-selected': active } as any) : {})}
      accessibilityRole="tab"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: active }}
      onPress={handlePress}
      onPressIn={() => {
        if (tapPopEnabled) {
          triggerPreviewTapPop(scale, motion.reducedMotion);
        }
      }}
      hitSlop={6}
      style={styles.bottomItem}
    >
      {isAdd ? (
        <Animated.View style={[styles.addCircle, theme.shadows.subtle, destinationPressStyle]}>
          <MaterialFill color={theme.accent.base} />
          <View style={styles.addGlyph}>
            <IconStage size={36}><Icon size={32} color="#FFFFFF" /></IconStage>
          </View>
        </Animated.View>
      ) : (
        <Animated.View style={[styles.bottomItemContent, destinationPressStyle]}>
          <IconStage size={24}><Icon size={22} color={active ? theme.accent.foreground : theme.colors.neutralIcon} strokeWidth={2} /></IconStage>
          <PreviewText variant="caption" style={[styles.bottomLabel, { color: active ? theme.accent.foreground : theme.colors.neutralIcon }]}>{item.label}</PreviewText>
        </Animated.View>
      )}
    </Pressable>
  );
}

export function FloatingBottomNav({
  activeRoute,
  shrunken = false,
  onInteraction,
}: {
  activeRoute: PreviewPrimaryRoute;
  shrunken?: boolean;
  onInteraction: () => void;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const insets = useSafeAreaInsets();
  const { dispatch } = usePreviewState();
  const { scale: navScale } = useBottomNavMotionValues();
  const bottomOffset = resolvePreviewBottomNavOffset(insets.bottom);

  useEffect(() => {
    const target = shrunken ? previewLayout.bottomNavShrinkScale : 1;
    const restoring = !shrunken && navScale.value < 0.999;
    navScale.value = motion.reducedMotion
      ? target
      : withTiming(target, {
          duration: restoring ? BOTTOM_NAV_TAP_RESTORE_DURATION : motion.deliberate,
          easing: restoring ? Easing.out(Easing.cubic) : Easing.inOut(Easing.quad),
        });
  }, [motion.deliberate, motion.reducedMotion, navScale, shrunken]);

  const handleNavigate = (route: PreviewPrimaryRoute) => {
    if (route === activeRoute) return;
    dispatch({ type: 'NAVIGATE', route });
  };

  const navAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: navScale.value }],
  }));

  return (
    <View
      style={[
        { pointerEvents: 'box-none' },
        styles.bottomNavWrap,
        { bottom: bottomOffset },
      ]}
    >
      <Animated.View
        style={[
          styles.bottomNav,
          {
            maxWidth: previewLayout.bottomNavMaxWidth,
            height: previewLayout.bottomNavHeight,
            borderRadius: previewRadii.pill,
            backgroundColor: theme.colors.surfaceRaised,
            borderColor: theme.colors.border,
          },
          theme.shadows.raised,
          navAnimatedStyle,
        ]}
      >
        {PREVIEW_PRIMARY_ROUTES.map((item) => (
          <BottomNavDestination
            key={item.route}
            item={item}
            active={activeRoute === item.route}
            onInteraction={onInteraction}
            tapPopEnabled={!shrunken}
            onPress={() => handleNavigate(item.route)}
          />
        ))}
      </Animated.View>
    </View>
  );
}
export function AuthenticatedScreenShell({
  children,
  activeRoute,
  bottomDock,
  floatingOverlay,
}: {
  children: ReactNode;
  activeRoute: PreviewPrimaryRoute;
  bottomDock?: ReactNode;
  floatingOverlay?: ReactNode;
}) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const { state } = usePreviewState();
  const { width } = usePreviewViewport().layout;
  // The Preview root owns the stable viewport origin and height. Keep this
  // screen free of its own competing keyboard-height correction.
  const contentWidth = previewLayout.authenticatedMaxWidth;
  const horizontalInset = authenticatedHorizontalInset(width);
  const scrollJumpEnabled = activeRoute === 'home' || activeRoute === 'history' || activeRoute === 'food' || activeRoute === 'insights';
  const overlayActive = Boolean(state.overlay);
  const pageFloatingOverlay = overlayActive ? undefined : floatingOverlay;
  const pageScrollJumpEnabled = scrollJumpEnabled && !overlayActive;
  const navBottomOffset = resolvePreviewBottomNavOffset(insets.bottom);
  const bottomNavClearance = previewLayout.bottomNavHeight
    + navBottomOffset
    + Math.max(previewLayout.bottomNavContentGap, EXPANDABLE_FOCUS_BOTTOM_GAP);
  const sharedBottomContentClearance = previewScrollJumpGeometry.visibleSize + previewScrollJumpGeometry.contentGap;
  const floatingOverlayClearance = pageFloatingOverlay || pageScrollJumpEnabled ? sharedBottomContentClearance : 0;
  const structuralBottomClearance = bottomNavClearance
    + sharedBottomContentClearance
    + (bottomDock ? 54 : 0);
  const [navShrunken, setNavShrunken] = useState(false);
  const lastScrollY = useRef(0);
  const scrollRef = useRef<PreviewFocusScrollViewRef>(null);
  const scrollSnapshotRef = useRef<AuthenticatedScrollSnapshot>({
    y: 0,
    viewportHeight: 0,
    contentHeight: 0,
    logicalContentHeight: 0,
  });
  const scrollSubscribersRef = useRef(new Set<(snapshot: AuthenticatedScrollSnapshot) => void>());
  const programmaticScrollRef = useRef(false);
  const programmaticScrollEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearProgrammaticScrollTimer = useCallback(() => {
    if (programmaticScrollEndTimerRef.current) {
      clearTimeout(programmaticScrollEndTimerRef.current);
      programmaticScrollEndTimerRef.current = null;
    }
  }, []);

  const finishProgrammaticScroll = useCallback(() => {
    clearProgrammaticScrollTimer();
    programmaticScrollRef.current = false;
  }, [clearProgrammaticScrollTimer]);

  const scheduleProgrammaticScrollEnd = useCallback((delay = 140) => {
    clearProgrammaticScrollTimer();
    programmaticScrollEndTimerRef.current = setTimeout(() => {
      programmaticScrollEndTimerRef.current = null;
      programmaticScrollRef.current = false;
    }, delay);
  }, [clearProgrammaticScrollTimer]);

  const beginHumanScroll = useCallback(() => {
    finishProgrammaticScroll();
  }, [finishProgrammaticScroll]);

  const publishScrollSnapshot = useCallback((patch: Partial<AuthenticatedScrollSnapshot>) => {
    const nextPhysical = { ...scrollSnapshotRef.current, ...patch };
    const next: AuthenticatedScrollSnapshot = {
      ...nextPhysical,
      logicalContentHeight: Math.max(0, nextPhysical.contentHeight - structuralBottomClearance),
    };
    scrollSnapshotRef.current = next;
    scrollSubscribersRef.current.forEach((listener) => listener(next));
  }, [structuralBottomClearance]);

  const getScrollSnapshot = useCallback(() => scrollSnapshotRef.current, []);
  const subscribeScroll = useCallback((listener: (snapshot: AuthenticatedScrollSnapshot) => void) => {
    scrollSubscribersRef.current.add(listener);
    return () => {
      scrollSubscribersRef.current.delete(listener);
    };
  }, []);

  useEffect(() => () => {
    clearProgrammaticScrollTimer();
  }, [clearProgrammaticScrollTimer]);

  const focusSection = useCallback((target: View | null, options: AuthenticatedScrollFocusOptions = {}) => {
    if (!target) return;

    requestAnimationFrame(() => {
      target.measureInWindow((_targetX, targetY, _targetWidth, targetHeight) => {
        scrollRef.current?.measureInWindow((_scrollX, scrollY, _scrollWidth, scrollHeight) => {
          const hasAnchor = typeof options.anchorY === 'number';
          const safeViewportTop = scrollY + (options.topGap ?? 12);
          const safeViewportBottom = scrollY
            + scrollHeight
            - previewLayout.bottomNavHeight
            - navBottomOffset
            - EXPANDABLE_FOCUS_BOTTOM_GAP
            - floatingOverlayClearance;
          const targetBottom = targetY + targetHeight;
          const delta = hasAnchor
            ? targetY - (options.anchorY as number)
            : options.ensureVisible
              ? targetY < safeViewportTop
                ? targetY - safeViewportTop
                : targetBottom > safeViewportBottom
                  ? targetBottom - safeViewportBottom
                  : 0
              : targetBottom - safeViewportBottom;

          if ((!hasAnchor && !options.ensureVisible && delta <= 1) || Math.abs(delta) <= 1) return;

          programmaticScrollRef.current = true;
          scheduleProgrammaticScrollEnd(500);
          scrollRef.current?.scrollTo({
            y: Math.max(0, lastScrollY.current + delta),
            animated: true,
          });
        });
      });
    });
  }, [floatingOverlayClearance, navBottomOffset, scheduleProgrammaticScrollEnd]);

  const scrollToTop = useCallback(() => {
    programmaticScrollRef.current = true;
    setNavShrunken(false);
    scheduleProgrammaticScrollEnd(500);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [scheduleProgrammaticScrollEnd]);

  const scrollToBottom = useCallback(() => {
    programmaticScrollRef.current = true;
    setNavShrunken(true);
    scheduleProgrammaticScrollEnd(500);
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [scheduleProgrammaticScrollEnd]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = Math.max(0, event.nativeEvent.contentOffset.y);
    const delta = y - lastScrollY.current;
    publishScrollSnapshot({
      y,
      viewportHeight: event.nativeEvent.layoutMeasurement.height,
      contentHeight: event.nativeEvent.contentSize.height,
    });

    if (programmaticScrollRef.current) {
      lastScrollY.current = y;
      scheduleProgrammaticScrollEnd();
      return;
    }

    const maxScrollY = Math.max(
      0,
      event.nativeEvent.contentSize.height - event.nativeEvent.layoutMeasurement.height,
    );
    const withinBottomBounceGuard = maxScrollY > 0
      && Math.max(0, maxScrollY - y) <= BOTTOM_NAV_BOTTOM_BOUNCE_GUARD;

    if (y <= 24) {
      setNavShrunken(false);
    } else if (delta > 4 && y > 72) {
      setNavShrunken(true);
    } else if (withinBottomBounceGuard) {
      // Preserve the current state while iOS/PWA elastic overscroll settles.
      // A real upward scroll restores the nav only after leaving this edge zone.
    } else if (delta < -4) {
      setNavShrunken(false);
    }

    lastScrollY.current = y;
  };

  const scrollController = useMemo<AuthenticatedScrollController>(() => ({
    focusSection,
    scrollToTop,
    scrollToBottom,
    getScrollSnapshot,
    subscribeScroll,
  }), [focusSection, getScrollSnapshot, scrollToBottom, scrollToTop, subscribeScroll]);

  return (
    <View nativeID="fitmacros-preview-screen-shell" style={[styles.screenRoot, { backgroundColor: theme.colors.canvas }]}>
      <AuthenticatedTopNav />
      <AuthenticatedScrollFocusContext.Provider value={scrollController}>
        <PreviewFocusScrollView
          ref={scrollRef}
          focusOwnerId={`authenticated:${activeRoute}`}
          nativeID="fitmacros-preview-scroll-container"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onLayout={(event) => publishScrollSnapshot({ viewportHeight: event.nativeEvent.layout.height })}
          onContentSizeChange={(_width, height) => publishScrollSnapshot({ contentHeight: height })}
          onScroll={handleScroll}
          onScrollBeginDrag={beginHumanScroll}
          onTouchStart={beginHumanScroll}
          onMomentumScrollEnd={() => {
            if (programmaticScrollRef.current) {
              finishProgrammaticScroll();
            }
          }}
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.screenContent,
            {
              paddingHorizontal: horizontalInset,
              paddingBottom: structuralBottomClearance,
              width: '100%',
              maxWidth: contentWidth,
              alignSelf: 'center',
            },
          ]}
        >
          {children}
        </PreviewFocusScrollView>

        {bottomDock ? (
          <View
            style={[
              styles.bottomDockWrap,
              {
                bottom: previewLayout.bottomNavHeight + navBottomOffset + previewSpacing.xs,
                maxWidth: contentWidth,
              },
            ]}
          >
            {bottomDock}
          </View>
        ) : null}

        {pageFloatingOverlay || pageScrollJumpEnabled ? (
          <View
            pointerEvents="box-none"
            style={[
              styles.floatingOverlayWrap,
              {
                bottom: previewLayout.bottomNavHeight + navBottomOffset + previewScrollJumpGeometry.navGap,
                maxWidth: contentWidth,
                paddingHorizontal: horizontalInset,
              },
            ]}
          >
            {pageFloatingOverlay}
            {pageScrollJumpEnabled ? <AuthenticatedScrollJumpAction enabled scrollController={scrollController} /> : null}
          </View>
        ) : null}
      </AuthenticatedScrollFocusContext.Provider>

      <FloatingBottomNav
        activeRoute={activeRoute}
        shrunken={navShrunken}
        onInteraction={() => setNavShrunken(false)}
      />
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
    <View nativeID="fitmacros-preview-deep-screen-shell" style={[styles.screenRoot, { backgroundColor: theme.colors.canvas }]}>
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
      <PreviewFocusScrollView
        focusOwnerId={`deep-page:${title}`}
        nativeID="fitmacros-preview-deep-scroll-container"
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
      </PreviewFocusScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  brandMark: { width: 27, height: 27 },
  brandMarkCompact: { width: 23, height: 23 },
  brandWordmark: { ...previewTextPresets.itemTitle, fontWeight: '700', letterSpacing: -0.25 },
  loginContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  loginInner: { width: '100%', maxWidth: 430, gap: previewSpacing.md },
  publicChromeRoot: { flex: 1 },
  publicChromeBody: { flex: 1 },
  publicTopNav: { minHeight: 64, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: previewSpacing.md },
  publicNavLinks: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.lg },
  topNav: { minHeight: previewLayout.topNavHeight, borderBottomWidth: StyleSheet.hairlineWidth, alignItems: 'center', zIndex: 400, overflow: 'visible', position: 'relative', flexShrink: 0 },
  topNavWorkspace: { width: '100%', alignSelf: 'center', justifyContent: 'center', zIndex: 2 },
  topNavDefaultRow: { width: '100%', minHeight: previewLayout.topNavHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topNavActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bottomNavWrap: { position: 'absolute', left: 0, right: 0, zIndex: 3000, alignItems: 'center', paddingHorizontal: previewSpacing.xs },
  bottomNav: { width: '100%', borderWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: BOTTOM_NAV_SIDE_PADDING, overflow: 'hidden', position: 'relative' },
  bottomItem: { flex: 1, minWidth: 58, height: '100%', zIndex: 2, alignItems: 'center', justifyContent: 'center' },
  bottomItemContent: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  bottomLabel: { ...previewTextPresets.fine, fontWeight: '600' },
  addCircle: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' },
  addGlyph: { zIndex: 1, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  screenRoot: { flex: 1, position: 'relative' },
  screenContent: { flexGrow: 1, maxWidth: '100%', paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
  bottomDockWrap: { position: 'absolute', left: previewSpacing.sm, right: previewSpacing.sm, zIndex: 2450, alignItems: 'center', alignSelf: 'center' },
  // Floating actions share the authenticated workspace's measured width.
  // Center a max-width absolute overlay explicitly; left/right alone can
  // leave a capped overlay anchored to the browser's left edge on web.
  floatingOverlayWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    width: '100%',
    marginHorizontal: 'auto',
    zIndex: 2500,
    alignItems: 'center',
    gap: previewSpacing.xs,
  },
  deepHeader: { borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.sm, paddingBottom: 6, alignItems: 'center', justifyContent: 'flex-end', zIndex: 100 },
  deepHeaderWorkspace: { width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center' },
  deepTitle: { flex: 1, textAlign: 'center', paddingBottom: 11, fontSize: previewTextPresets.itemTitle.fontSize },
  deepSpacer: { width: previewControlSizes.minimumTouch },
  deepContent: { flexGrow: 1, alignSelf: 'center', paddingHorizontal: previewSpacing.sm, paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
});
