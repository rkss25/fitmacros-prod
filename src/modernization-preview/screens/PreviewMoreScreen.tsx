import { Pressable, StyleSheet, View } from 'react-native';

import { previewAccentFamilies, type PreviewAccentName, type PreviewThemeMode } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewRoute } from '../state/types';
import { AuthenticatedScreenShell } from '../components/Shells';
import { SurfaceCard } from '../components/Cards';
import { PreviewText } from '../components/PreviewText';
import { RecordRowShell, RecordVisualSlot } from '../components/Records';
import { SelectionChips } from '../components/Controls';
import { Button } from '../components/Button';
import { MoreSection } from '../components/ProfileMorePremium';

export default function PreviewMoreScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const Forward = previewIcons.forward;

  const routeRow = (route: PreviewRoute, label: string, detail: string | undefined, icon: keyof typeof previewIcons) => {
    const Icon = previewIcons[icon];
    const iconColor = route === 'delete-account' ? theme.status.error : theme.colors.neutralIcon;
    return (
      <RecordRowShell
        key={label}
        leading={<RecordVisualSlot size={34} label={`${label} icon`}><Icon size={16} color={iconColor} /></RecordVisualSlot>}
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

      <MoreSection title="Settings">
        <RecordRowShell
          leading={<RecordVisualSlot size={34} label="Search icon"><previewIcons.topSearch size={16} color={theme.colors.neutralIcon} /></RecordVisualSlot>}
          title="Search"
          detail="Find pages and features"
          onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'search' } })}
          trailing={<Forward size={15} color={theme.colors.neutralIcon} />}
          compact
        />
        {routeRow('notifications', 'Notifications', undefined, 'topNotifications')}
        <View style={styles.settingBlock}>
          <View style={styles.settingLabel}>
            <RecordVisualSlot size={34} label="Theme icon"><previewIcons.theme size={16} color={theme.colors.neutralIcon} /></RecordVisualSlot>
            <PreviewText variant="label" style={styles.settingText}>Theme</PreviewText>
          </View>
          <View style={styles.themeChips}><SelectionChips<PreviewThemeMode> values={[{ value: 'system', label: 'System' }, { value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} selected={state.themeMode} onChange={(mode) => dispatch({ type: 'SET_THEME', mode })} /></View>
        </View>
        <View style={styles.settingBlock}>
          <View style={styles.settingLabel}>
            <RecordVisualSlot size={34} label="Accent icon"><previewIcons.accent size={16} color={theme.colors.neutralIcon} /></RecordVisualSlot>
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
        {routeRow('cookies', 'Cookie Preferences', undefined, 'cookies')}
      </MoreSection>

      <MoreSection title="Help & Support">
        {routeRow('support', 'Support Center', undefined, 'support')}
        {routeRow('troubleshooting', 'Troubleshooting', undefined, 'troubleshooting')}
        {routeRow('faq', 'FAQ', undefined, 'faq')}
        {routeRow('status', 'Status', undefined, 'status')}
        {routeRow('contact', 'Contact', undefined, 'contact')}
        {routeRow('feedback', 'Send Feedback', undefined, 'feedback')}
      </MoreSection>

      <MoreSection title="Legal">
        {routeRow('terms', 'Terms of Service', undefined, 'terms')}
        {routeRow('privacy', 'Privacy Policy', undefined, 'privacy')}
      </MoreSection>

      <MoreSection title="Account">
        {routeRow('subscription', 'Subscription', state.premium ? 'Premium plan' : 'Free plan', 'subscription')}
        {routeRow('delete-account', 'Delete Account', undefined, 'account')}
        <RecordRowShell
          leading={<RecordVisualSlot size={34} label="Sign out icon"><previewIcons.signOut size={16} color={theme.colors.neutralIcon} /></RecordVisualSlot>}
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
  settingBlock: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 3 },
  settingLabel: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  settingText: { fontSize: 14, lineHeight: 18 },
  themeChips: { maxWidth: 210 },
  swatchRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swatchButton: { width: 25, height: 25, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 15, height: 15, borderRadius: 8 },
});
