import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BackHandler, Image, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewIcons } from '../foundation/icons';
import { previewControlSizes, previewLayout, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PREVIEW_PRIMARY_ROUTES, PREVIEW_SEARCH_INDEX } from '../navigation/routes';
import type { PreviewPrimaryRoute } from '../state/types';
import { usePreviewState } from '../state/PreviewStateProvider';
import { PreviewText } from './PreviewText';
import { IconButton } from './Button';
import { SearchField } from './Controls';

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

export function AuthenticatedTopNav({ dismissSignal = 0, onSearchStateChange }: { dismissSignal?: number; onSearchStateChange?: (open: boolean) => void }) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const { dispatch } = usePreviewState();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [activeResultIndex, setActiveResultIndex] = useState(-1);
  const [showAllResults, setShowAllResults] = useState(false);
  const [hoveredRoute, setHoveredRoute] = useState<string | null>(null);
  const [pressedRoute, setPressedRoute] = useState<string | null>(null);
  const Search = previewIcons.topSearch;
  const Bell = previewIcons.topNotifications;

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return PREVIEW_SEARCH_INDEX.filter((item) => item.group !== 'preview').filter((item) => {
      const haystack = [item.label, item.description, ...item.keywords].join(' ').toLowerCase();
      return haystack.includes(normalized);
    });
  }, [query]);

  const visibleResults = showAllResults ? results : results.slice(0, 3);

  useEffect(() => {
    setActiveResultIndex(-1);
    setShowAllResults(false);
  }, [query]);

  const closeSearch = useCallback(() => {
    setSearching(false);
    onSearchStateChange?.(false);
    setQuery('');
    setActiveResultIndex(-1);
    setShowAllResults(false);
    setHoveredRoute(null);
    setPressedRoute(null);
  }, [onSearchStateChange]);
  useEffect(() => {
    if (dismissSignal && searching) closeSearch();
  }, [closeSearch, dismissSignal, searching]);

  const activateResult = (index = activeResultIndex) => {
    const item = results[index >= 0 ? index : 0] || results[0];
    if (!item) return;
    dispatch({ type: 'NAVIGATE', route: item.route });
    closeSearch();
  };
  const handleSearchKey = (key: string) => {
    const navigableCount = showAllResults ? results.length : Math.min(results.length, 3);
    if (key === 'ArrowDown') setActiveResultIndex((current) => navigableCount ? Math.min(Math.max(current, -1) + 1, navigableCount - 1) : -1);
    else if (key === 'ArrowUp') setActiveResultIndex((current) => current <= 0 ? -1 : current - 1);
    else if (key === 'Enter') activateResult();
  };

  const horizontalInset = width >= 720 ? previewSpacing.sm : previewSpacing.md;
  const searchTop = insets.top + previewLayout.topNavHeight;
  const resultMaxHeight = Math.max(180, Math.min(Math.round(height * 0.75), height - searchTop - 12));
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
        searching && styles.topNavSearching,
      ]}
    >
      {searching ? (
        <>
          <Pressable accessibilityLabel="Dismiss search" onPress={closeSearch} style={styles.searchTopDismissBackdrop} />
          <Pressable accessibilityLabel="Dismiss search" onPress={closeSearch} style={[styles.searchDismissBackdrop, { top: searchTop, height }]} />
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
            <View style={styles.searchTopRow}>
              <View style={styles.topSearchField}>
                <SearchField value={query} onChangeText={setQuery} placeholder="Search fitmacros" onEscape={closeSearch} onKeyPress={handleSearchKey} onSubmit={() => activateResult()} autoFocus />
              </View>
            </View>
          </View>
          {query.trim() ? (
            <View pointerEvents="box-none" style={[styles.searchResultsPositioner, { top: searchTop }]}>
              <Animated.View
                entering={FadeIn.duration(motion.fast)}
                style={[
                  styles.searchResults,
                  {
                    maxHeight: resultMaxHeight,
                    maxWidth: workspaceMaxWidth,
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.divider,
                  },
                ]}
              >
                <PreviewText variant="caption" tone="muted" style={styles.searchSectionLabel}>Pages & features</PreviewText>
                {results.length === 0 ? (
                  <PreviewText variant="detail" tone="muted" style={styles.searchEmpty}>No matching pages or features.</PreviewText>
                ) : (
                  <ScrollView
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={showAllResults}
                    style={[styles.searchResultScroll, { maxHeight: resultMaxHeight - 52 }]}
                    contentContainerStyle={styles.searchResultContent}
                  >
                    {visibleResults.map((item, index) => {
                      const Icon = previewIcons[item.icon];
                      const resultIndex = results.findIndex((candidate) => candidate.route === item.route);
                      const highlighted = item.route === hoveredRoute || item.route === pressedRoute || activeResultIndex === resultIndex;
                      return (
                        <Pressable
                          key={item.route}
                          accessibilityRole="button"
                          accessibilityState={{ selected: activeResultIndex === resultIndex }}
                          onHoverIn={() => setHoveredRoute(item.route)}
                          onHoverOut={() => setHoveredRoute((current) => current === item.route ? null : current)}
                          onPressIn={() => setPressedRoute(item.route)}
                          onPressOut={() => setPressedRoute((current) => current === item.route ? null : current)}
                          onPress={() => activateResult(resultIndex)}
                          style={styles.searchResultRow}
                        >
                          {highlighted ? (
                            <Animated.View
                              pointerEvents="none"
                              entering={FadeIn.duration(motion.fast)}
                              exiting={FadeOut.duration(motion.fast)}
                              style={[styles.searchResultHighlight, { backgroundColor: theme.colors.surfaceSoft }]}
                            />
                          ) : null}
                          <View style={styles.searchResultIcon}><Icon size={17} color={theme.colors.neutralIcon} /></View>
                          <View style={styles.searchResultCopy}>
                            <PreviewText variant="detail" style={styles.searchResultTitle}>{item.label}</PreviewText>
                            <PreviewText variant="caption" tone="muted" numberOfLines={1}>{item.description}</PreviewText>
                          </View>
                          <previewIcons.forward size={16} color={theme.colors.neutralIcon} />
                        </Pressable>
                      );
                    })}
                    {!showAllResults && results.length > 3 ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Show all search results"
                        onPress={() => setShowAllResults(true)}
                        style={({ pressed }) => [styles.showAllSearch, { backgroundColor: pressed ? theme.colors.surfaceSoft : 'transparent' }]}
                      >
                        <PreviewText variant="caption" tone="accent" style={styles.showAllSearchText}>Show all</PreviewText>
                      </Pressable>
                    ) : null}
                  </ScrollView>
                )}
              </Animated.View>
            </View>
          ) : null}
        </>
      ) : (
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
              <IconButton label="Search" onPress={() => { setSearching(true); onSearchStateChange?.(true); }} icon={<Search size={21} color={theme.colors.neutralIcon} />} />
              <IconButton label="Notifications" onPress={() => dispatch({ type: 'NAVIGATE', route: 'notifications' })} icon={<Bell size={21} color={theme.colors.neutralIcon} />} />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

export function FloatingBottomNav({ activeRoute }: { activeRoute: PreviewPrimaryRoute }) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const { dispatch } = usePreviewState();
  return (
    <View pointerEvents="box-none" style={[styles.bottomNavWrap, { paddingBottom: Math.max(7, insets.bottom) }]}>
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

export function AuthenticatedScreenShell({ children, activeRoute, floatingAction, bottomDock }: { children: ReactNode; activeRoute: PreviewPrimaryRoute; floatingAction?: ReactNode; bottomDock?: ReactNode }) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const contentWidth = previewLayout.authenticatedMaxWidth;
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchDismissSignal, setSearchDismissSignal] = useState(0);
  const dismissSearchFromScroll = () => {
    if (!searchOpen) return;
    setSearchOpen(false);
    setSearchDismissSignal((value) => value + 1);
  };
  return (
    <View style={[styles.screenRoot, { backgroundColor: theme.colors.canvas }]}>
      <AuthenticatedTopNav dismissSignal={searchDismissSignal} onSearchStateChange={setSearchOpen} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onScroll={dismissSearchFromScroll}
        scrollEventThrottle={16}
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
      {floatingAction ? <View style={[styles.floatingAction, { bottom: 77 + insets.bottom }]}>{floatingAction}</View> : null}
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
  topNavSearching: { alignItems: 'center' },
  topNavWorkspace: { width: '100%', alignSelf: 'center', justifyContent: 'center', zIndex: 2 },
  topNavDefaultRow: { width: '100%', minHeight: previewLayout.topNavHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topNavActions: { flexDirection: 'row', alignItems: 'center', gap: 0 },
  searchTopRow: { flex: 1, width: '100%', minHeight: previewLayout.topNavHeight, flexDirection: 'row', alignItems: 'center', zIndex: 2 },
  topSearchField: { flex: 1, minWidth: 0 },
  searchTopDismissBackdrop: { ...StyleSheet.absoluteFillObject, zIndex: 1, backgroundColor: 'transparent' },
  searchDismissBackdrop: { position: 'absolute', left: 0, right: 0, zIndex: 250, backgroundColor: 'transparent' },
  searchResultsPositioner: { position: 'absolute', left: 0, right: 0, width: '100%', alignSelf: 'center', zIndex: 300, alignItems: 'stretch' },
  searchResults: { width: '100%', borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderBottomLeftRadius: 22, borderBottomRightRadius: 22, paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.xs, paddingBottom: previewSpacing.sm, overflow: 'hidden', alignSelf: 'center' },
  searchSectionLabel: { paddingHorizontal: 5, paddingTop: 2, paddingBottom: 4, textTransform: 'uppercase', letterSpacing: 0.4, fontSize: 9.5 },
  searchResultScroll: { width: '100%' },
  searchResultContent: { gap: 4, paddingBottom: 2 },
  searchResultRow: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs, paddingHorizontal: 10, borderRadius: previewRadii.pill, position: 'relative', overflow: 'hidden' },
  searchResultHighlight: { ...StyleSheet.absoluteFillObject, borderRadius: previewRadii.pill },
  searchResultIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  searchResultTitle: { fontWeight: '400' },
  searchResultCopy: { flex: 1 },
  searchEmpty: { paddingHorizontal: 8, paddingBottom: 8 },
  showAllSearch: { alignSelf: 'center', minHeight: 30, borderRadius: previewRadii.pill, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  showAllSearchText: { fontSize: 10.5, lineHeight: 13, fontWeight: '600' },
  bottomNavWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 3000, alignItems: 'center', paddingHorizontal: previewSpacing.md },
  bottomNav: { width: '100%', height: 68, borderWidth: 1, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 8 },
  bottomItem: { minWidth: 58, height: 66, alignItems: 'center', justifyContent: 'center', gap: 2 },
  bottomLabel: { fontSize: 10.5, lineHeight: 13, fontWeight: '600' },
  addCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  screenRoot: { flex: 1, position: 'relative' },
  screenContent: { flexGrow: 1, maxWidth: '100%', paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
  floatingAction: { position: 'absolute', left: previewSpacing.md, right: previewSpacing.md, zIndex: 2500, alignItems: 'center' },
  bottomDockWrap: { position: 'absolute', left: previewSpacing.sm, right: previewSpacing.sm, zIndex: 2450, alignItems: 'center', alignSelf: 'center' },
  deepHeader: { borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.sm, paddingBottom: 6, alignItems: 'center', justifyContent: 'flex-end', zIndex: 100 },
  deepHeaderWorkspace: { width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center' },
  deepTitle: { flex: 1, textAlign: 'center', paddingBottom: 11, fontSize: 16 },
  deepSpacer: { width: previewControlSizes.minimumTouch },
  deepContent: { flexGrow: 1, alignSelf: 'center', paddingHorizontal: previewSpacing.sm, paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
});
