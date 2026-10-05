import type { PreviewThemeMode } from '../foundation/tokens';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewRoute } from '../state/types';
import { AuthenticatedScreenShell } from '../components/Shells';

import { SelectionChips } from '../components/Controls';
import { MoreSection, MoreProfileSummary, PremiumUpsellCard, AccentPicker } from '../components/ProfileMorePremium';
import { NavigationRow, PreferenceControlRow } from '../components/AppPatterns';
import { usePreviewRuntime } from '../PreviewRuntimeContext';

export default function PreviewMoreScreen() {
  const { state, dispatch } = usePreviewState();
  const { exitPreview } = usePreviewRuntime();

  const routeRow = (route: PreviewRoute, label: string, detail: string | undefined, icon: Parameters<typeof NavigationRow>[0]['icon']) => (
    <NavigationRow
      key={label}
      label={label}
      detail={detail}
      icon={icon}
      destructive={route === 'delete-account'}
      onPress={() => dispatch({ type: 'NAVIGATE', route })}
    />
  );

  return (
    <AuthenticatedScreenShell activeRoute="more">
      <MoreProfileSummary
        name={state.profile.name}
        premium={state.premium}
        onPress={() => dispatch({ type: 'NAVIGATE', route: 'profile' })}
      />

      {!state.premium ? <PremiumUpsellCard onPress={() => dispatch({ type: 'NAVIGATE', route: 'premium' })} /> : null}

      <MoreSection title="Settings">
        <NavigationRow
          label="Search"
          detail="Find pages and features"
          icon="topSearch"
          onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'search' } })}
        />
        {routeRow('notifications', 'Notifications', undefined, 'topNotifications')}
        <PreferenceControlRow icon="theme" label="Theme">
          <SelectionChips<PreviewThemeMode>
            values={[{ value: 'system', label: 'System' }, { value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]}
            selected={state.themeMode}
            onChange={(mode) => dispatch({ type: 'SET_THEME', mode })}
          />
        </PreferenceControlRow>
        <PreferenceControlRow icon="accent" label="Accent">
          <AccentPicker value={state.accent} onChange={(accent) => dispatch({ type: 'SET_ACCENT', accent })} />
        </PreferenceControlRow>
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

      <MoreSection title="Preview">
        <NavigationRow
          label="Exit Preview"
          detail="Return to Admin"
          icon="close"
          showForward={false}
          onPress={exitPreview}
        />
      </MoreSection>

      <MoreSection title="Account">
        {routeRow('subscription', 'Subscription', state.premium ? 'Premium plan' : 'Free plan', 'subscription')}
        {routeRow('delete-account', 'Delete Account', undefined, 'account')}
        <NavigationRow
          label="Sign Out"
          icon="signOut"
          showForward={false}
          onPress={() => dispatch({ type: 'SIGN_OUT_PREVIEW' })}
        />
      </MoreSection>
    </AuthenticatedScreenShell>
  );
}

