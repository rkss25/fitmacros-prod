import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { previewAccentFamilies, type PreviewAccentName, type PreviewThemeMode, previewSpacing } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { PREVIEW_SEARCH_INDEX } from '../navigation/routes';
import type { PreviewRoute } from '../state/types';
import { AuthenticatedScreenShell } from '../components/Shells';
import { SurfaceCard } from '../components/Cards';
import { PreviewText } from '../components/PreviewText';
import { RecordRowShell } from '../components/Records';
import { SearchField, SelectionChips } from '../components/Controls';
import { Button } from '../components/Button';
import { MoreSection } from '../components/ProfileMorePremium';

const ROW_TINTS: Record<string, { bg: string; fg: string }> = {
  notifications: { bg: '#E8F2FF', fg: '#527BB5' },
  theme: { bg: '#F1E9FF', fg: '#7B5CB7' },
  accent: { bg: '#E8F7F1', fg: '#3F8C6F' },
  cookies: { bg: '#F8EFE2', fg: '#A46E35' },
  support: { bg: '#E7F6F0', fg: '#2F8B69' },
  troubleshooting: { bg: '#E7F2FF', fg: '#4D7FB6' },
  faq: { bg: '#F3E8FF', fg: '#865DB1' },
  status: { bg: '#E9F7EF', fg: '#3D9265' },
  contact: { bg: '#E9F4FF', fg: '#477DB0' },
  feedback: { bg: '#FFEAF0', fg: '#B55A73' },
  terms: { bg: '#EAF2FF', fg: '#547AA7' },
  privacy: { bg: '#F0E9FF', fg: '#7658A5' },
  subscription: { bg: '#E7F6EF', fg: '#347D5E' },
  delete: { bg: '#FFECEF', fg: '#B35A67' },
  signout: { bg: '#EFF0F7', fg: '#5F657A' },
};

export default function PreviewMoreScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [search, setSearch] = useState('');
  const [activeSearchIndex, setActiveSearchIndex] = useState(-1);
  const Forward = previewIcons.forward;
  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return PREVIEW_SEARCH_INDEX
      .filter((item) => item.group !== 'preview' && item.route !== 'more')
      .filter((item) => [item.label, item.description, ...item.keywords].join(' ').toLowerCase().includes(query))
      .slice(0, 6);
  }, [search]);

  useEffect(() => {
    setActiveSearchIndex(-1);
  }, [search]);

  const activateSearchResult = (index = activeSearchIndex) => {
    const item = searchResults[index >= 0 ? index : 0] || searchResults[0];
    if (!item) return;
    setSearch('');
    setActiveSearchIndex(-1);
    dispatch({ type: 'NAVIGATE', route: item.route });
  };

  const handleSearchKey = (key: string) => {
    if (key === 'ArrowDown') setActiveSearchIndex((current) => searchResults.length ? Math.min(current + 1, searchResults.length - 1) : -1);
    else if (key === 'ArrowUp') setActiveSearchIndex((current) => current <= 0 ? -1 : current - 1);
    else if (key === 'Enter') activateSearchResult();
  };

  const routeRow = (route: PreviewRoute, label: string, detail: string | undefined, icon: keyof typeof previewIcons, tintKey: string = route) => {
    const Icon = previewIcons[icon];
    const tint = ROW_TINTS[tintKey] || { bg: theme.accent.surface, fg: theme.accent.foreground };
    return (
      <RecordRowShell
        key={label}
        leading={<View style={[styles.rowIcon, { backgroundColor: tint.bg }]}><Icon size={16} color={tint.fg} /></View>}
        title={label}
        detail={detail}
        onPress={() => dispatch({ type: 'NAVIGATE', route })}
        trailing={<Forward size={15} color={theme.colors.neutralIcon} />}
        compact
      />
    );
  };

  return (
    <AuthenticatedScreenShell activeRoute="more">
      <SurfaceCard>
        <RecordRowShell
          leading={(
            <View style={[styles.avatar, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.border }]}>
              <PreviewText variant="title" style={{ color: theme.accent.foreground }}>{state.profile.name.slice(0, 1).toUpperCase()}</PreviewText>
            </View>
          )}
          title={state.profile.name}
          detail={state.premium ? 'Premium Plan' : 'Free Plan'}
          metadata={<PreviewText variant="caption" tone="accent" style={styles.profileMeta}>Profile & Targets</PreviewText>}
          trailing={<Forward size={16} color={theme.colors.neutralIcon} />}
          accessibilityLabel="Open Profile"
          onPress={() => dispatch({ type: 'NAVIGATE', route: 'profile' })}
        />
      </SurfaceCard>

      {!state.premium ? (
        <SurfaceCard style={[styles.premiumCard, { backgroundColor: theme.accent.surface, borderColor: theme.accent.soft }]}>
          <View style={styles.premiumRow}>
            <View style={[styles.crownCircle, { backgroundColor: theme.colors.surfaceRaised }]}><previewIcons.premium size={20} color={theme.accent.foreground} /></View>
            <View style={styles.profileCopy}>
              <PreviewText variant="section" style={[styles.premiumTitle, { color: theme.accent.pressed }]}>Go Premium</PreviewText>
              <PreviewText variant="caption" tone="muted" style={styles.premiumDetail}>Unlock Auto-Log, Insights, Simulator and other Premium features.</PreviewText>
            </View>
            <Button size="small" onPress={() => dispatch({ type: 'NAVIGATE', route: 'premium' })}>View Premium</Button>
          </View>
        </SurfaceCard>
      ) : null}

      <MoreSection title="Search">
        <SearchField value={search} onChangeText={setSearch} placeholder="Search fitmacros" onKeyPress={handleSearchKey} onSubmit={() => activateSearchResult()} />
        {search.trim() ? (
          searchResults.length ? searchResults.map((item) => {
            const Icon = previewIcons[item.icon];
            return (
              <RecordRowShell
                key={item.route}
                leading={<View style={[styles.rowIcon, { backgroundColor: theme.colors.surfaceSoft }]}><Icon size={16} color={theme.accent.foreground} /></View>}
                title={item.label}
                detail={item.description}
                onPress={() => activateSearchResult(searchResults.findIndex((candidate) => candidate.route === item.route))}
                trailing={<Forward size={15} color={theme.colors.neutralIcon} />}
                compact
              />
            );
          }) : <PreviewText variant="caption" tone="muted" style={styles.searchEmpty}>No matching pages or features.</PreviewText>
        ) : null}
      </MoreSection>

      <MoreSection title="Settings">
        {routeRow('notifications', 'Notifications', undefined, 'topNotifications', 'notifications')}
        <View style={styles.settingBlock}>
          <View style={styles.settingLabel}>
            <View style={[styles.rowIcon, { backgroundColor: ROW_TINTS.theme.bg }]}><previewIcons.theme size={16} color={ROW_TINTS.theme.fg} /></View>
            <PreviewText variant="label" style={styles.settingText}>Theme</PreviewText>
          </View>
          <View style={styles.themeChips}><SelectionChips<PreviewThemeMode> values={[{ value: 'system', label: 'System' }, { value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} selected={state.themeMode} onChange={(mode) => dispatch({ type: 'SET_THEME', mode })} /></View>
        </View>
        <View style={styles.settingBlock}>
          <View style={styles.settingLabel}>
            <View style={[styles.rowIcon, { backgroundColor: ROW_TINTS.accent.bg }]}><previewIcons.accent size={16} color={ROW_TINTS.accent.fg} /></View>
            <PreviewText variant="label" style={styles.settingText}>Accent</PreviewText>
          </View>
          <View style={styles.swatchRow}>
            {(Object.keys(previewAccentFamilies) as PreviewAccentName[]).map((accent) => {
              const item = previewAccentFamilies[accent];
              const active = state.accent === accent;
              return (
                <Pressable
                  key={accent}
                  accessibilityRole="radio"
                  accessibilityLabel={`${item.name} accent`}
                  accessibilityState={{ checked: active }}
                  onPress={() => dispatch({ type: 'SET_ACCENT', accent })}
                  style={[styles.swatchButton, { borderColor: active ? item.base : 'transparent' }]}
                >
                  <View style={[styles.swatch, { backgroundColor: item.base }]} />
                </Pressable>
              );
            })}
          </View>
        </View>
        {routeRow('cookies', 'Cookie Preferences', undefined, 'cookies', 'cookies')}
      </MoreSection>

      <MoreSection title="Help & Support">
        {routeRow('support', 'Support Center', undefined, 'support', 'support')}
        {routeRow('troubleshooting', 'Troubleshooting', undefined, 'troubleshooting', 'troubleshooting')}
        {routeRow('faq', 'FAQ', undefined, 'faq', 'faq')}
        {routeRow('status', 'Status', undefined, 'status', 'status')}
        {routeRow('contact', 'Contact', undefined, 'contact', 'contact')}
        {routeRow('feedback', 'Send Feedback', undefined, 'feedback', 'feedback')}
      </MoreSection>

      <MoreSection title="Legal">
        {routeRow('terms', 'Terms of Service', undefined, 'terms', 'terms')}
        {routeRow('privacy', 'Privacy Policy', undefined, 'privacy', 'privacy')}
      </MoreSection>

      <MoreSection title="Account">
        {routeRow('subscription', 'Subscription', state.premium ? 'Premium plan' : 'Free plan', 'subscription', 'subscription')}
        {routeRow('delete-account', 'Delete Account', undefined, 'account', 'delete')}
        <RecordRowShell
          leading={<View style={[styles.rowIcon, { backgroundColor: ROW_TINTS.signout.bg }]}><previewIcons.signOut size={16} color={ROW_TINTS.signout.fg} /></View>}
          title="Sign Out"
          onPress={() => dispatch({ type: 'SIGN_OUT_PREVIEW' })}
          compact
        />
      </MoreSection>
    </AuthenticatedScreenShell>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  profileCopy: { flex: 1, gap: 0 },
  profileName: { fontSize: 17, lineHeight: 22 },
  profileMeta: { fontSize: 11.5, lineHeight: 15 },
  premiumCard: { padding: 14 },
  premiumRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  crownCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  premiumTitle: { fontSize: 16, lineHeight: 21 },
  premiumDetail: { fontSize: 11, lineHeight: 15 },
  rowIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  settingBlock: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 3 },
  settingLabel: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  settingText: { fontSize: 14, lineHeight: 18 },
  themeChips: { maxWidth: 210 },
  swatchRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swatchButton: { width: 25, height: 25, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 15, height: 15, borderRadius: 8 },
  searchEmpty: { paddingVertical: 8, textAlign: 'center' },
});