import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { PREVIEW_SCENARIOS } from '../state/fixtures';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewDeepRoute } from '../state/types';
import { previewAccentFamilies, previewSpacing, type PreviewAccentName, type PreviewThemeMode } from '../foundation/tokens';
import { previewTodayScenes, type PreviewTodaySceneName } from '../foundation/todayScenes';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { DeepPageShell } from '../components/Shells';
import { HeroCard, SectionCard } from '../components/Cards';
import { PreviewText } from '../components/PreviewText';
import { Button } from '../components/Button';
import { FormControl } from '../components/FormControl';
import { ExpandableSection } from '../components/Expandable';
import { RecordRowShell } from '../components/Records';
import { SearchField, SelectionChips, SwitchControl } from '../components/Controls';
import { AppStateView } from '../components/Feedback';
import { AsyncActionState } from '../components/Status';
import { PremiumPlanSelector, PremiumQuotaComparison, ProfileSection, type PremiumPlan } from '../components/ProfileMorePremium';


const termsContent = require('../../features/public/modern/terms.json') as Array<{ title: string; body: string; bullets?: string[] }>;
const privacyContent = require('../../features/public/modern/privacy.json') as Array<{ title: string; body: string; bullets?: string[] }>;

const TITLES: Record<PreviewDeepRoute, string> = {
  profile: 'Profile', premium: 'Go Premium', subscription: 'Subscription', notifications: 'Notifications', cookies: 'Cookie Preferences',
  support: 'Support Center', troubleshooting: 'Troubleshooting', faq: 'FAQ', status: 'Status', contact: 'Contact', feedback: 'Send Feedback',
  terms: 'Terms of Service', privacy: 'Privacy Policy', 'delete-account': 'Delete Account', 'preview-controls': 'Preview Review Controls',
};

export default function PreviewDeepPageScreen({ route }: { route: PreviewDeepRoute }) {
  return (
    <DeepPageShell title={TITLES[route]}>
      {route === 'profile' ? <ProfilePreview /> : null}
      {route === 'premium' ? <PremiumPreview /> : null}
      {route === 'subscription' ? <SubscriptionPreview /> : null}
      {route === 'preview-controls' ? <PreviewControls /> : null}
      {route === 'delete-account' ? <DeleteAccountPreview /> : null}
      {!['profile', 'premium', 'subscription', 'preview-controls', 'delete-account'].includes(route) ? <SecondaryDeepPage route={route} /> : null}
    </DeepPageShell>
  );
}

function ProfilePreview() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const profile = state.profile;
  const [editing, setEditing] = useState<'personal' | 'body' | 'goals' | 'nutrition' | null>(null);
  const [draft, setDraft] = useState(() => ({
    name: profile.name,
    heightCm: String(profile.heightCm),
    currentWeightKg: String(profile.currentWeightKg),
    targetWeightKg: String(profile.targetWeightKg),
    activityLevel: profile.activityLevel,
    goal: profile.goal,
    calories: String(profile.nutritionTargets.calories),
    proteinG: String(profile.nutritionTargets.proteinG),
    carbsG: String(profile.nutritionTargets.carbsG),
    fatG: String(profile.nutritionTargets.fatG),
  }));

  const begin = (section: typeof editing) => {
    setDraft({
      name: profile.name,
      heightCm: String(profile.heightCm),
      currentWeightKg: String(profile.currentWeightKg),
      targetWeightKg: String(profile.targetWeightKg),
      activityLevel: profile.activityLevel,
      goal: profile.goal,
      calories: String(profile.nutritionTargets.calories),
      proteinG: String(profile.nutritionTargets.proteinG),
      carbsG: String(profile.nutritionTargets.carbsG),
      fatG: String(profile.nutritionTargets.fatG),
    });
    setEditing(section);
  };
  const cancel = () => setEditing(null);
  const save = () => {
    if (editing === 'personal') dispatch({ type: 'UPDATE_PROFILE', key: 'name', value: draft.name.trim() || profile.name });
    if (editing === 'body') {
      dispatch({ type: 'UPDATE_PROFILE', key: 'heightCm', value: Number(draft.heightCm) || profile.heightCm });
      dispatch({ type: 'UPDATE_PROFILE', key: 'currentWeightKg', value: Number(draft.currentWeightKg) || profile.currentWeightKg });
      dispatch({ type: 'UPDATE_PROFILE', key: 'activityLevel', value: draft.activityLevel });
    }
    if (editing === 'goals') {
      dispatch({ type: 'UPDATE_PROFILE', key: 'goal', value: draft.goal });
      dispatch({ type: 'UPDATE_PROFILE', key: 'targetWeightKg', value: Number(draft.targetWeightKg) || profile.targetWeightKg });
    }
    if (editing === 'nutrition') {
      dispatch({ type: 'UPDATE_NUTRITION_TARGETS', targets: {
        calories: Number(draft.calories) || profile.nutritionTargets.calories,
        proteinG: Number(draft.proteinG) || profile.nutritionTargets.proteinG,
        carbsG: Number(draft.carbsG) || profile.nutritionTargets.carbsG,
        fatG: Number(draft.fatG) || profile.nutritionTargets.fatG,
      } });
    }
    setEditing(null);
  };

  return (
    <>
      <ProfileSection title="Personal Information" editing={editing === 'personal'} onEdit={() => begin('personal')} onSave={save} onCancel={cancel}>
        <View style={styles.profileOverview}>
          <View style={[styles.avatar, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.border }]}>
            <PreviewText variant="hero" style={{ color: theme.accent.foreground }}>{profile.name.slice(0, 1).toUpperCase()}</PreviewText>
          </View>
          <View style={styles.overviewMetrics}>
            <ProfileKpi label="Current Weight" value={`${profile.currentWeightKg.toFixed(1)} kg`} icon={<previewIcons.weight size={17} color={theme.accent.foreground} />} />
            <ProfileKpi label="BMR" value={`${profile.bmr.toLocaleString()}`} icon={<previewIcons.burned size={17} color={theme.metrics.calories} />} />
            <ProfileKpi label="TDEE" value={`${profile.tdee.toLocaleString()}`} icon={<previewIcons.activity size={17} color={theme.accent.foreground} />} />
          </View>
        </View>
        {editing === 'personal' ? <FormControl label="Name" value={draft.name} onChangeText={(value) => setDraft((current) => ({ ...current, name: value }))} /> : <RecordRowShell leading={<previewIcons.profile size={17} color={theme.accent.foreground} />} title="Name" detail={profile.name} />}
        <RecordRowShell leading={<previewIcons.contact size={17} color={theme.accent.foreground} />} title="Email" detail="alex@example.com" />
        <RecordRowShell leading={<previewIcons.calendar size={17} color={theme.accent.foreground} />} title="Date of Birth" detail={profile.dateOfBirth} />
        <RecordRowShell leading={<previewIcons.profile size={17} color={theme.accent.foreground} />} title="Gender" detail={profile.gender === 'male' ? 'Male' : 'Female'} />
      </ProfileSection>

      <ProfileSection title="Body Details" editing={editing === 'body'} onEdit={() => begin('body')} onSave={save} onCancel={cancel}>
        {editing === 'body' ? (
          <>
            <FormControl label="Height (cm)" value={draft.heightCm} onChangeText={(value) => setDraft((current) => ({ ...current, heightCm: value }))} keyboardType="numeric" />
            <FormControl label="Current weight (kg)" value={draft.currentWeightKg} onChangeText={(value) => setDraft((current) => ({ ...current, currentWeightKg: value }))} keyboardType="decimal-pad" />
            <SelectionChips values={[{ value: 'sedentary', label: 'Sedentary' }, { value: 'light', label: 'Light' }, { value: 'moderate', label: 'Moderate' }, { value: 'active', label: 'Active' }]} selected={(draft.activityLevel as 'sedentary' | 'light' | 'moderate' | 'active')} onChange={(value) => setDraft((current) => ({ ...current, activityLevel: value }))} />
          </>
        ) : (
          <>
            <RecordRowShell title="Height" detail={`${profile.heightCm} cm`} />
            <RecordRowShell title="Current Weight" detail={`${profile.currentWeightKg.toFixed(1)} kg`} />
            <RecordRowShell title="Activity Level" detail={titleCase(profile.activityLevel)} />
          </>
        )}
      </ProfileSection>

      <ProfileSection title="Goals" editing={editing === 'goals'} onEdit={() => begin('goals')} onSave={save} onCancel={cancel}>
        {editing === 'goals' ? (
          <>
            <SelectionChips values={[{ value: 'cut', label: 'Fat Loss' }, { value: 'maintain', label: 'Maintain' }, { value: 'gain', label: 'Gain' }]} selected={(draft.goal as 'cut' | 'maintain' | 'gain')} onChange={(value) => setDraft((current) => ({ ...current, goal: value }))} />
            <FormControl label="Target weight (kg)" value={draft.targetWeightKg} onChangeText={(value) => setDraft((current) => ({ ...current, targetWeightKg: value }))} keyboardType="decimal-pad" />
          </>
        ) : (
          <>
            <RecordRowShell leading={<previewIcons.goal size={17} color={theme.accent.foreground} />} title="Goal" detail={goalLabel(profile.goal)} />
            <RecordRowShell leading={<previewIcons.weight size={17} color={theme.accent.foreground} />} title="Target Weight" detail={`${profile.targetWeightKg.toFixed(1)} kg`} />
          </>
        )}
      </ProfileSection>

      <ProfileSection title="Nutrition Targets" editing={editing === 'nutrition'} onEdit={() => begin('nutrition')} onSave={save} onCancel={cancel}>
        {editing === 'nutrition' ? (
          <View style={styles.formGrid}>
            <View style={styles.flexField}><FormControl label="Calories" value={draft.calories} onChangeText={(value) => setDraft((current) => ({ ...current, calories: value }))} keyboardType="numeric" /></View>
            <View style={styles.flexField}><FormControl label="Protein (g)" value={draft.proteinG} onChangeText={(value) => setDraft((current) => ({ ...current, proteinG: value }))} keyboardType="numeric" /></View>
            <View style={styles.flexField}><FormControl label="Carbs (g)" value={draft.carbsG} onChangeText={(value) => setDraft((current) => ({ ...current, carbsG: value }))} keyboardType="numeric" /></View>
            <View style={styles.flexField}><FormControl label="Fat (g)" value={draft.fatG} onChangeText={(value) => setDraft((current) => ({ ...current, fatG: value }))} keyboardType="numeric" /></View>
          </View>
        ) : (
          <View style={styles.nutritionTargetRow}>
            <ColorKpi label="Calories" value={`${profile.nutritionTargets.calories}`} color={theme.metrics.calories} icon={<previewIcons.calories size={18} color={theme.metrics.calories} />} />
            <ColorKpi label="Protein" value={`${profile.nutritionTargets.proteinG}g`} color={theme.metrics.protein} icon={<previewIcons.protein size={18} color={theme.metrics.protein} />} />
            <ColorKpi label="Carbs" value={`${profile.nutritionTargets.carbsG}g`} color={theme.metrics.carbs} icon={<previewIcons.carbs size={18} color={theme.metrics.carbs} />} />
            <ColorKpi label="Fat" value={`${profile.nutritionTargets.fatG}g`} color={theme.metrics.fats} icon={<previewIcons.fats size={18} color={theme.metrics.fats} />} />
          </View>
        )}
      </ProfileSection>

      <ExpandableSection title="Onboarding Information" count={8} defaultExpanded>
        <PreviewText variant="caption" tone="muted">Original setup snapshot for reference</PreviewText>
        <RecordRowShell title="Starting Weight" detail={`${state.onboarding.currentWeightKg} kg`} />
        <RecordRowShell title="Original Goal" detail={goalLabel(state.onboarding.goal)} />
        <RecordRowShell title="Original Target Weight" detail={`${state.onboarding.targetWeightKg} kg`} />
        <RecordRowShell title="Original Activity Level" detail={titleCase(state.onboarding.activityLevel)} />
        <RecordRowShell title="Original Calories" detail={`${profile.nutritionTargets.calories} per day`} />
        <RecordRowShell title="Original Protein" detail={`${profile.nutritionTargets.proteinG} g per day`} />
        <RecordRowShell title="Original Carbs" detail={`${profile.nutritionTargets.carbsG} g per day`} />
        <RecordRowShell title="Original Fat" detail={`${profile.nutritionTargets.fatG} g per day`} />
      </ExpandableSection>
    </>
  );
}

function PremiumPreview() {
  const theme = usePreviewTheme();
  const { dispatch } = usePreviewState();
  const [plan, setPlan] = useState<PremiumPlan>('annual');
  const premiumFeatures = [
    ['Auto-Log', previewIcons.autoLog],
    ['Simulator', previewIcons.insights],
    ['Advanced Insights', previewIcons.insights],
    ['Unlimited Templates', previewIcons.mealLog],
    ['Extended History', previewIcons.history],
    ['PDF Reports', previewIcons.exportPdf],
    ['Ad-free', previewIcons.check],
  ] as const;
  return (
    <>
      <HeroCard style={styles.premiumHero}>
        <View style={styles.premiumHeroHeader}>
          <View style={styles.premiumHeroCopy}>
            <PreviewText variant="caption" style={styles.premiumEyebrow}>FITMACROS PREMIUM</PreviewText>
            <PreviewText variant="title" style={styles.premiumWhite}>Unlock Your Full Potential</PreviewText>
            <PreviewText variant="detail" style={styles.premiumWhiteMuted}>More logging, deeper insights, advanced tools, and a completely ad-free experience.</PreviewText>
          </View>
          <View style={styles.premiumCrown}><previewIcons.premium size={44} color="#FFD66B" strokeWidth={1.8} /></View>
        </View>
        <View style={styles.trialBanner}>
          <previewIcons.premium size={22} color="#138B5C" />
          <View style={{ flex: 1 }}><PreviewText variant="label" style={{ color: '#103D30' }}>14-Day Free Trial</PreviewText><PreviewText variant="caption" style={{ color: '#3D6659' }}>Try all Premium features, risk free.</PreviewText></View>
        </View>
      </HeroCard>

      <PremiumQuotaComparison rows={[
        { label: 'Photo Log', description: 'Analyze meals from photos', free: '3/day', premium: '30/day' },
        { label: 'Barcode', description: 'Scan packaged foods', free: '5/day', premium: '50/day' },
        { label: 'Voice Log', description: 'Speak your meals', free: '3/day', premium: '30/day' },
      ]} />

      <SectionCard title="Everything You Need to Stay on Track" subtitle="Powerful tools to make healthy living easier.">
        <View style={styles.featureGrid}>
          {premiumFeatures.map(([label, Icon], index) => (
            <View key={label} style={styles.featureCell}>
              <View style={[styles.featureIcon, { backgroundColor: index % 2 ? '#E9F1FE' : '#E7F7EF' }]}><Icon size={18} color={index % 2 ? '#596B9A' : '#138B5C'} /></View>
              <PreviewText variant="label" style={styles.featureLabel}>{label}</PreviewText>
            </View>
          ))}
        </View>
      </SectionCard>

      <SectionCard>
        <PremiumPlanSelector value={plan} onChange={setPlan} />
        <Button fullWidth onPress={() => { dispatch({ type: 'SET_SCENARIO', scenario: 'premium-trial' }); dispatch({ type: 'SET_TOAST', message: `${plan === 'annual' ? 'Annual' : 'Monthly'} Premium trial activated for this session.` }); }}>Start 14-Day Free Trial</Button>
        <PreviewText variant="caption" tone="muted" style={{ textAlign: 'center' }}>No charge today. Cancel anytime.</PreviewText>
        <Button variant="tertiary" size="small" onPress={() => dispatch({ type: 'SET_TOAST', message: 'Purchase restoration completed for this session.', tone: 'info' })}>Restore Purchase</Button>
      </SectionCard>
    </>
  );
}

function SubscriptionPreview() {
  const { state, dispatch } = usePreviewState();
  return <SectionCard title="Plan status" subtitle="Manage your fitmacros plan and billing"><PreviewText variant="title">{state.premium ? 'Premium' : 'Free'}</PreviewText><PreviewText tone="muted">{state.premium ? 'Your Premium access is active.' : 'Upgrade anytime to unlock Premium features.'}</PreviewText>{!state.premium ? <Button onPress={() => dispatch({ type: 'NAVIGATE', route: 'premium' })}>Go Premium</Button> : <Button variant="secondary" onPress={() => dispatch({ type: 'SET_TOAST', message: 'Billing management opened for this session.', tone: 'info' })}>Manage subscription</Button>}<Button variant="tertiary" onPress={() => dispatch({ type: 'SET_TOAST', message: 'Purchase restoration completed for this session.', tone: 'info' })}>Restore Purchase</Button></SectionCard>;
}

function PreviewControls() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [stateSample, setStateSample] = useState<'loading' | 'empty' | 'error'>('loading');
  const [asyncSample, setAsyncSample] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  return (
    <>
      <SectionCard title="Fixture catalog" subtitle="Switch deterministic Preview conditions without touching production data">
        {PREVIEW_SCENARIOS.map((scenario) => <RecordRowShell key={scenario.key} title={scenario.label} detail={scenario.description} onPress={() => dispatch({ type: 'SET_SCENARIO', scenario: scenario.key })} trailing={state.scenario === scenario.key ? <previewIcons.check size={18} color={theme.accent.foreground} /> : undefined} />)}
      </SectionCard>
      <SectionCard title="Theme review">
        <SelectionChips<PreviewThemeMode> values={[{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} selected={state.themeMode} onChange={(mode) => dispatch({ type: 'SET_THEME', mode })} />
      </SectionCard>
      <SectionCard title="Accent review">
        <SelectionChips<PreviewAccentName> values={(Object.keys(previewAccentFamilies) as PreviewAccentName[]).map((value) => ({ value, label: previewAccentFamilies[value].name }))} selected={state.accent} onChange={(accent) => dispatch({ type: 'SET_ACCENT', accent })} />
      </SectionCard>
      <SectionCard title="Today scene">
        <SelectionChips<PreviewTodaySceneName> values={(Object.keys(previewTodayScenes) as PreviewTodaySceneName[]).map((value) => ({ value, label: previewTodayScenes[value].name }))} selected={state.todayScene} onChange={(scene) => dispatch({ type: 'SET_TODAY_SCENE', scene })} />
      </SectionCard>
      <SectionCard title="Shared state primitives" subtitle="Review loading, empty, recoverable error and async action presentation">
        <SelectionChips values={[{ value: 'loading', label: 'Loading' }, { value: 'empty', label: 'Empty' }, { value: 'error', label: 'Error' }]} selected={stateSample} onChange={setStateSample} />
        <AppStateView state={stateSample} onRetry={stateSample === 'error' ? () => setStateSample('loading') : undefined} />
        <SelectionChips values={[{ value: 'idle', label: 'Idle' }, { value: 'loading', label: 'Working' }, { value: 'success', label: 'Success' }, { value: 'error', label: 'Error' }]} selected={asyncSample} onChange={setAsyncSample} />
        <AsyncActionState status={asyncSample} idle={<PreviewText variant="caption" tone="muted">Idle actions render their normal control instead of a duplicate state shell.</PreviewText>} />
      </SectionCard>
      <SectionCard title="Preview lifecycle">
        <Button variant="secondary" onPress={() => dispatch({ type: 'SET_SCENARIO', scenario: 'empty-new-user' })}>Review empty-data fixture</Button>
        <Button variant="secondary" onPress={() => dispatch({ type: 'SET_SCENARIO', scenario: 'async-error-quota' })}>Review quota/error fixture</Button>
        <Button variant="secondary" onPress={() => dispatch({ type: 'SET_SCENARIO', scenario: 'destructive-review' })}>Review destructive confirmation</Button>
        <Button variant="secondary" onPress={() => dispatch({ type: 'RESET_PREVIEW' })}>Restart Preview from Login</Button>
      </SectionCard>
    </>
  );
}

function DeleteAccountPreview() {
  const { dispatch } = usePreviewState();
  return <SectionCard title="Delete Account" subtitle="Neutral at rest; destructive treatment begins at confirmation"><PreviewText tone="muted">Deleting your account permanently removes access to your fitmacros account and saved data after confirmation.</PreviewText><Button variant="destructive" onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'confirm', subject: 'Preview account', action: 'delete-account' } })}>Continue to confirmation</Button></SectionCard>;
}

function SecondaryDeepPage({ route }: { route: PreviewDeepRoute }) {
  switch (route) {
    case 'notifications': return <NotificationsPage />;
    case 'cookies': return <CookiePreferencesPage />;
    case 'support': return <SupportCenterPage />;
    case 'troubleshooting': return <TroubleshootingPage />;
    case 'faq': return <FaqPage />;
    case 'status': return <StatusPage />;
    case 'contact': return <ContactPage />;
    case 'feedback': return <FeedbackPage />;
    case 'terms': return <LegalContentPage content={termsContent} />;
    case 'privacy': return <LegalContentPage content={privacyContent} />;
    default: return null;
  }
}

function NotificationsPage() {
  const { state, dispatch } = usePreviewState();
  const prefs = state.preferences.notifications;
  const update = (patch: Partial<typeof prefs>) => dispatch({ type: 'UPDATE_NOTIFICATION_PREFERENCES', patch });
  return (
    <>
      <SectionCard title="Reminders" subtitle="Choose the reminders you want to receive">
        <ToggleRow label="Daily logging reminder" detail="A reminder to keep your daily log up to date." value={prefs.dailyReminder} onChange={(value) => update({ dailyReminder: value })} />
        {prefs.dailyReminder ? <FormControl label="Reminder time" value={prefs.reminderTime} onChangeText={(value) => update({ reminderTime: value })} /> : null}
        <ToggleRow label="Weekly insights summary" detail="A weekly reminder when your insights are ready." value={prefs.weeklyInsights} onChange={(value) => update({ weeklyInsights: value })} />
      </SectionCard>
      <SectionCard title="Account alerts" subtitle="Important fitmacros account updates">
        <ToggleRow label="Account alerts" detail="Transactional alerts such as account or subscription changes." value={prefs.accountAlerts} onChange={(value) => update({ accountAlerts: value })} />
      </SectionCard>
      <Button fullWidth onPress={() => dispatch({ type: 'SET_TOAST', message: 'Notification preferences saved.' })}>Save notification preferences</Button>
    </>
  );
}

function CookiePreferencesPage() {
  const { state, dispatch } = usePreviewState();
  const prefs = state.preferences.cookies;
  const update = (patch: Partial<typeof prefs>) => dispatch({ type: 'UPDATE_COOKIE_PREFERENCES', patch });
  return (
    <>
      <SectionCard title="Cookie Preferences" subtitle="Control optional browser cookies and consent choices">
        <ToggleRow label="Necessary" detail="Required for security and core service operation." value onChange={() => undefined} disabled />
        <ToggleRow label="Analytics" detail="Help us understand product usage and improve fitmacros." value={prefs.analytics} onChange={(value) => update({ analytics: value })} />
        <ToggleRow label="Personalization" detail="Remember optional product preferences where applicable." value={prefs.personalization} onChange={(value) => update({ personalization: value })} />
        <ToggleRow label="Marketing" detail="Allow eligible sponsored or advertising-related cookies." value={prefs.marketing} onChange={(value) => update({ marketing: value })} />
      </SectionCard>
      <Button fullWidth onPress={() => dispatch({ type: 'SET_TOAST', message: 'Cookie preferences saved.' })}>Save preferences</Button>
    </>
  );
}

function SupportCenterPage() {
  const { dispatch } = usePreviewState();
  const [query, setQuery] = useState('');
  return (
    <>
      <SearchField value={query} onChangeText={setQuery} placeholder="Search support" />
      <SectionCard title="Popular help">
        <RecordRowShell leading={<previewIcons.faq size={18} />} title="Frequently asked questions" detail="Answers to common fitmacros questions" onPress={() => dispatch({ type: 'NAVIGATE', route: 'faq' })} trailing={<previewIcons.forward size={17} />} />
        <RecordRowShell leading={<previewIcons.troubleshooting size={18} />} title="Troubleshooting" detail="Resolve common app and account issues" onPress={() => dispatch({ type: 'NAVIGATE', route: 'troubleshooting' })} trailing={<previewIcons.forward size={17} />} />
        <RecordRowShell leading={<previewIcons.contact size={18} />} title="Contact support" detail="Send a message to the support team" onPress={() => dispatch({ type: 'NAVIGATE', route: 'contact' })} trailing={<previewIcons.forward size={17} />} />
      </SectionCard>
      <SectionCard title="Account & billing">
        <PreviewText variant="detail" tone="muted">Find help with subscriptions, billing recovery, food logging, account access, and data preferences.</PreviewText>
      </SectionCard>
    </>
  );
}

function TroubleshootingPage() {
  return (
    <>
      <ExpandableSection title="I can't sign in" defaultExpanded>
        <PreviewText variant="detail" tone="muted">Confirm that you are using Google, Facebook, or the same Magic Email address associated with your account. Magic Email links may expire and can be requested again.</PreviewText>
      </ExpandableSection>
      <ExpandableSection title="My food log looks out of date">
        <PreviewText variant="detail" tone="muted">Check the selected date first, then refresh the view. Historical corrections belong in History → Adjustment.</PreviewText>
      </ExpandableSection>
      <ExpandableSection title="Camera or barcode capture is unavailable">
        <PreviewText variant="detail" tone="muted">Check camera permission in device or browser settings, then reopen the capture flow.</PreviewText>
      </ExpandableSection>
      <ExpandableSection title="My subscription is not recognized">
        <PreviewText variant="detail" tone="muted">Open Subscription and use Restore Purchase when appropriate for your platform.</PreviewText>
      </ExpandableSection>
    </>
  );
}

function FaqPage() {
  const faqs = [
    ['Is fitmacros medical advice?', 'No. fitmacros is an informational nutrition-tracking and planning product and is not a substitute for professional medical care.'],
    ['Can I use fitmacros for free?', 'Yes. The product includes a usable free experience, while some advanced capabilities require Premium.'],
    ['Where do I correct an old food entry?', 'Use History → Adjustment for historical corrections.'],
    ['What happens to my food templates after Premium?', 'The target product keeps eligible templates enabled and leaves the remaining user templates visible as disabled rather than deleting them automatically.'],
    ['Does Simulator change my saved targets?', 'No. Simulator scenario edits are local to the simulation until you explicitly change profile or target settings elsewhere.'],
  ];
  return <>{faqs.map(([question, answer]) => <ExpandableSection key={question} title={question} defaultExpanded={false}><PreviewText variant="detail" tone="muted">{answer}</PreviewText></ExpandableSection>)}</>;
}

function StatusPage() {
  const theme = usePreviewTheme();
  const services = ['Authentication', 'Food logging', 'Insights & Simulator', 'Notifications', 'Billing services'];
  return (
    <>
      <HeroCard>
        <View style={styles.statusHero}><previewIcons.status size={28} color={theme.status.success} /><View style={{ flex: 1 }}><PreviewText variant="title">All systems operational</PreviewText><PreviewText variant="caption" tone="muted">Live service status</PreviewText></View></View>
      </HeroCard>
      <SectionCard title="Services">
        {services.map((service) => <RecordRowShell key={service} title={service} trailing={<View style={styles.statusRow}><View style={[styles.statusDot, { backgroundColor: theme.status.success }]} /><PreviewText variant="caption">Operational</PreviewText></View>} />)}
      </SectionCard>
    </>
  );
}

function ContactPage() {
  const { dispatch } = usePreviewState();
  const [topic, setTopic] = useState<'account' | 'billing' | 'product' | 'other'>('product');
  const [message, setMessage] = useState('');
  return (
    <SectionCard title="Contact fitmacros" subtitle="Tell us what you need help with">
      <SelectionChips values={[{ value: 'account', label: 'Account' }, { value: 'billing', label: 'Billing' }, { value: 'product', label: 'Product' }, { value: 'other', label: 'Other' }]} selected={topic} onChange={setTopic} />
      <FormControl label="Email" value="alex@example.com" editable={false} />
      <FormControl label="Message" value={message} onChangeText={setMessage} multiline numberOfLines={6} placeholder="How can we help?" />
      <Button fullWidth disabled={!message.trim()} onPress={() => { setMessage(''); dispatch({ type: 'SET_TOAST', message: 'Support message sent.' }); }}>Send message</Button>
    </SectionCard>
  );
}

function FeedbackPage() {
  const { dispatch } = usePreviewState();
  const [rating, setRating] = useState<'1' | '2' | '3' | '4' | '5'>('5');
  const [message, setMessage] = useState('');
  return (
    <SectionCard title="Send Feedback" subtitle="Help us improve fitmacros">
      <PreviewText variant="label">How is your experience?</PreviewText>
      <SelectionChips values={['1','2','3','4','5'].map((value) => ({ value: value as '1'|'2'|'3'|'4'|'5', label: `${value}★` }))} selected={rating} onChange={setRating} />
      <FormControl label="Feedback" value={message} onChangeText={setMessage} multiline numberOfLines={6} placeholder="Share feedback or an idea…" />
      <Button fullWidth disabled={!message.trim()} onPress={() => { setMessage(''); dispatch({ type: 'SET_TOAST', message: 'Thanks for your feedback.' }); }}>Send feedback</Button>
    </SectionCard>
  );
}

function LegalContentPage({ content }: { content: Array<{ title: string; body: string; bullets?: string[] }> }) {
  return (
    <>
      {content.map((section, index) => (
        <SectionCard key={section.title} title={section.title}>
          <PreviewText variant="detail" tone="muted">{section.body}</PreviewText>
          {section.bullets?.map((item) => <View key={item} style={styles.legalBullet}><View style={styles.legalDot} /><PreviewText variant="detail" tone="muted" style={{ flex: 1 }}>{item}</PreviewText></View>)}
          {index === 2 && content.length > 8 ? <PreviewText variant="caption" tone="muted">Continue scrolling for the complete policy.</PreviewText> : null}
        </SectionCard>
      ))}
    </>
  );
}

function ToggleRow({ label, detail, value, onChange, disabled = false }: { label: string; detail: string; value: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return <RecordRowShell title={label} detail={detail} trailing={<View style={{ opacity: disabled ? 0.55 : 1 }}><SwitchControl label={label} value={value} onValueChange={disabled ? () => undefined : onChange} /></View>} />;
}

function ProfileKpi({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) { return <View style={styles.kpi}>{icon}<PreviewText variant="label">{value}</PreviewText><PreviewText variant="caption" tone="muted">{label}</PreviewText></View>; }
function ColorKpi({ label, value, color, icon }: { label: string; value: string; color: string; icon?: ReactNode }) { return <View style={[styles.colorKpi, { backgroundColor: `${color}18` }]}>{icon}<PreviewText variant="label">{value}</PreviewText><PreviewText variant="caption" tone="muted">{label}</PreviewText></View>; }
function titleCase(value: string) { return value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()); }
function goalLabel(value: string) { return value === 'cut' ? 'Fat Loss' : value === 'gain' ? 'Gain Weight' : 'Maintain'; }

const styles = StyleSheet.create({
  profileOverview: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  avatar: { width: 68, height: 68, borderRadius: 34, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  overviewMetrics: { flex: 1, flexDirection: 'row', gap: previewSpacing.xs },
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.sm },
  kpi: { flex: 1, minWidth: 72, alignItems: 'center', gap: 2 },
  nutritionTargetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.xs },
  colorKpi: { flex: 1, minWidth: 72, minHeight: 84, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 2, padding: previewSpacing.xs },
  formGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.sm },
  flexField: { flex: 1, minWidth: 130 },
  premiumHero: { backgroundColor: '#138B5C', borderColor: '#138B5C' },
  premiumHeroHeader: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  premiumHeroCopy: { flex: 1, gap: 3 },
  premiumEyebrow: { color: 'rgba(255,255,255,0.78)', letterSpacing: 1 },
  premiumWhite: { color: '#FFFFFF' },
  premiumWhiteMuted: { color: 'rgba(255,255,255,0.88)' },
  premiumCrown: { width: 70, height: 70, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  statusHero: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  legalBullet: { flexDirection: 'row', alignItems: 'flex-start', gap: previewSpacing.xs },
  legalDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#3F7565', marginTop: 7 },
  trialBanner: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm, backgroundColor: '#EAF8F0', borderRadius: 12, padding: previewSpacing.sm },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.xs },
  featureCell: { width: '48%', minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs },
  featureIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  featureLabel: { flex: 1 },
});
