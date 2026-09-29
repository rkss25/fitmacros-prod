import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { BackHandler, Image, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewIcons } from '../foundation/icons';
import { previewControlSizes, previewLayout, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PREVIEW_PRIMARY_ROUTES, PREVIEW_SEARCH_INDEX } from '../navigation/routes';
import type { PreviewPrimaryRoute, PreviewRoute } from '../state/types';
import { usePreviewState } from '../state/PreviewStateProvider';
import { PreviewText } from './PreviewText';
import { IconButton } from './Button';
import { SearchField } from './Controls';

const fitmacrosMark = require('../../../public/brand/fitmacros-mark-email.png');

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
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeSearchIndex, setActiveSearchIndex] = useState(-1);
  const Search = previewIcons.topSearch;
  const Bell = previewIcons.topNotifications;
  const Close = previewIcons.close;
  const Forward = previewIcons.forward;
  const horizontalInset = authenticatedHorizontalInset(width);
  const workspaceMaxWidth = previewLayout.authenticatedMaxWidth;
  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return PREVIEW_SEARCH_INDEX
      .filter((item) => item.group !== 'preview')
      .filter((item) => [item.label, item.description, ...item.keywords].join(' ').toLowerCase().includes(query))
      .slice(0, 6);
  }, [search]);

  useEffect(() => {
    setActiveSearchIndex(-1);
  }, [search]);

  const closeSearch = () => {
    setSearch('');
    setActiveSearchIndex(-1);
    setSearchOpen(false);
  };

  const activateSearchResult = (route?: PreviewRoute) => {
    const selected = route
      ? searchResults.find((item) => item.route === route)
      : searchResults[activeSearchIndex >= 0 ? activeSearchIndex : 0];
    if (!selected) return;
    closeSearch();
    dispatch({ type: 'NAVIGATE', route: selected.route });
  };

  const handleSearchKey = (key: string) => {
    if (key === 'ArrowDown') setActiveSearchIndex((current) => searchResults.length ? Math.min(current + 1, searchResults.length - 1) : -1);
    else if (key === 'ArrowUp') setActiveSearchIndex((current) => current <= 0 ? -1 : current - 1);
    else if (key === 'Enter') activateSearchResult();
  };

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
        {searchOpen ? (
          <View style={styles.topNavSearchRow}>
            <View style={styles.topNavSearchField}>
              <SearchField
                value={search}
                onChangeText={setSearch}
                placeholder="Search fitmacros"
                autoFocus
                onEscape={closeSearch}
                onKeyPress={handleSearchKey}
                onSubmit={() => activateSearchResult()}
              />
            </View>
            <IconButton framed label="Close search" onPress={closeSearch} icon={<Close size={17} color={theme.colors.neutralIcon} />} />
          </View>
        ) : (
          <View style={styles.topNavDefaultRow}>
            <BrandLockup />
            <View style={styles.topNavActions}>
              <IconButton
                label="Search"
                onPress={() => setSearchOpen(true)}
                icon={<Search size={21} color={theme.colors.neutralIcon} />}
              />
              <IconButton
                label="Notifications"
                onPress={() => dispatch({ type: 'NAVIGATE', route: 'notifications' })}
                icon={<Bell size={21} color={theme.colors.neutralIcon} />}
              />
            </View>
          </View>
        )}
      </View>

      {searchOpen && search.trim() ? (
        <View style={styles.topNavSearchResultsLayer}>
          <View style={[styles.topNavSearchResultsWorkspace, { maxWidth: workspaceMaxWidth, paddingHorizontal: horizontalInset }]}>
            <View style={[styles.topNavSearchResults, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }, theme.shadows.raised]}>
              {searchResults.length ? searchResults.map((item, index) => {
                const Icon = previewIcons[item.icon];
                const active = index === activeSearchIndex;
                return (
                  <Pressable
                    key={item.route}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${item.label}`}
                    onPress={() => activateSearchResult(item.route)}
                    style={({ pressed }) => [
                      styles.topNavSearchResult,
                      { backgroundColor: active || pressed ? theme.colors.surfaceSoft : 'transparent' },
                    ]}
                  >
                    <Icon size={16} color={theme.accent.foreground} />
                    <View style={styles.topNavSearchResultCopy}>
                      <PreviewText variant="label" numberOfLines={1} style={styles.topNavSearchResultTitle}>{item.label}</PreviewText>
                      <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.topNavSearchResultDetail}>{item.description}</PreviewText>
                    </View>
                    <Forward size={14} color={theme.colors.neutralIcon} />
                  </Pressable>
                );
              }) : (
                <PreviewText variant="caption" tone="muted" style={styles.topNavSearchEmpty}>No matching pages or features.</PreviewText>
              )}
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

export function FloatingBottomNav({ activeRoute }: { activeRoute: PreviewPrimaryRoute }) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const { dispatch } = usePreviewState();
  return (
    <View
      style={[
        { pointerEvents: 'box-none' },
        styles.bottomNavWrap,
        { paddingBottom: Math.max(previewLayout.bottomNavBottomGap, insets.bottom + previewSpacing.xxs) },
      ]}
    >
      <View
        style={[
          styles.bottomNav,
          {
            maxWidth: previewLayout.bottomNavMaxWidth,
            height: previewLayout.bottomNavHeight,
            backgroundColor: theme.colors.surfaceRaised,
            borderColor: theme.colors.border,
          },
          theme.shadows.raised,
        ]}
      >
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
              {active && !isAdd ? (
                <View
                  pointerEvents="none"
                  style={[
                    styles.bottomActivePointer,
                    {
                      backgroundColor: theme.accent.surface,
                      borderColor: theme.colors.borderStrong,
                      opacity: theme.mode === 'dark' ? 0.34 : 0.46,
                    },
                  ]}
                />
              ) : null}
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
  topNavSearchRow: { minHeight: previewLayout.topNavHeight, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs },
  topNavSearchField: { flex: 1, minWidth: 0 },
  topNavSearchResultsLayer: { position: 'absolute', top: '100%', left: 0, right: 0, alignItems: 'center', zIndex: 410 },
  topNavSearchResultsWorkspace: { width: '100%' },
  topNavSearchResults: { borderWidth: 1, borderTopWidth: 0, borderBottomLeftRadius: 18, borderBottomRightRadius: 18, padding: 6, maxHeight: 304, overflow: 'hidden' },
  topNavSearchResult: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  topNavSearchResultCopy: { flex: 1, minWidth: 0 },
  topNavSearchResultTitle: { fontSize: 12.5, lineHeight: 16, fontWeight: '600' },
  topNavSearchResultDetail: { fontSize: 10.5, lineHeight: 14 },
  topNavSearchEmpty: { paddingHorizontal: 12, paddingVertical: 14, textAlign: 'center' },
  bottomNavWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 3000, alignItems: 'center', paddingHorizontal: previewSpacing.md },
  bottomNav: { width: '100%', borderWidth: 1, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 8 },
  bottomItem: { flex: 1, minWidth: 58, maxWidth: 104, height: 66, position: 'relative', alignItems: 'center', justifyContent: 'center', gap: 2, overflow: 'hidden', borderRadius: 22 },
  bottomActivePointer: { position: 'absolute', left: 5, right: 5, top: 7, bottom: 7, borderWidth: 1, borderRadius: 18 },
  bottomLabel: { fontSize: 10.5, lineHeight: 13, fontWeight: '600' },
  addCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  screenRoot: { flex: 1, position: 'relative' },
  screenContent: { flexGrow: 1, maxWidth: '100%', paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
  bottomDockWrap: { position: 'absolute', left: previewSpacing.sm, right: previewSpacing.sm, zIndex: 2450, alignItems: 'center', alignSelf: 'center' },
  deepHeader: { borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.sm, paddingBottom: 6, alignItems: 'center', justifyContent: 'flex-end', zIndex: 100 },
  deepHeaderWorkspace: { width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center' },
  deepTitle: { flex: 1, textAlign: 'center', paddingBottom: 11, fontSize: 16 },
  deepSpacer: { width: previewControlSizes.minimumTouch },
  deepContent: { flexGrow: 1, alignSelf: 'center', paddingHorizontal: previewSpacing.sm, paddingTop: previewSpacing.sm, gap: previewSpacing.sm },
});