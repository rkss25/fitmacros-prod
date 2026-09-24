import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { Button, DateTimeField, FormScrollView, Input, Select, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { TARGET_SOURCES } from '@/domain/targets';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useProfileStore } from '@/stores/profileStore';
import { useTargetStore } from '@/stores/targetStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import {
  buildInfoForm,
  buildMacroForm,
  buildProfilePayload,
  buildRecommendedMacroForm,
  buildTargetPayload,
  getInformationValidationMessage,
  getMacroValidationMessage,
  getProfileDerivedData,
} from '@/features/profile/lib/profileForm';
import { formatIsoDate, parseIsoDate } from '@/features/native/lib/nativeFeatureUtils';
import { GroupedSection, ListRow, MetricStrip } from '@/features/native/components/NativeScreenComponents';
import ProfileAvatarEditor from './ProfileAvatarEditor';
import useConsentPreferences from '@/lib/hooks/useConsentPreferences';

const SEX_OPTIONS = [{ label: 'Male', value: 'male' }, { label: 'Female', value: 'female' }] as const;
const GOAL_OPTIONS = [{ label: 'Lose weight', value: 'cut' }, { label: 'Maintain weight', value: 'maintain' }, { label: 'Gain weight', value: 'gain' }] as const;
const ACTIVITY_OPTIONS = [
  { label: 'Sedentary', value: 'sedentary' }, { label: 'Lightly active', value: 'light' },
  { label: 'Moderately active', value: 'moderate' }, { label: 'Active', value: 'active' }, { label: 'Very active', value: 'very_active' },
] as const;

function labelFor(options: readonly { label: string; value: string }[], value: unknown) {
  return options.find((option) => option.value === String(value || ''))?.label || String(value || '—');
}

export default function ProfileNativeScreen() {
  const session = useAuthSession();
  const profileRecord = useProfileStore((state) => state.profile);
  const saveProfile = useProfileStore((state) => state.saveProfile);
  const saveProfilePhoto = useProfileStore((state) => state.saveProfilePhoto);
  const profileSaving = useProfileStore((state) => Boolean(state.profileSaving));
  const activeTarget = useTargetStore((state) => state.activeTarget);
  const saveTarget = useTargetStore((state) => state.saveTarget);
  const targetSaving = useTargetStore((state) => Boolean(state.targetSaving));
  const savedProfile = (profileRecord?.profile || {}) as Record<string, unknown>;
  const [infoForm, setInfoForm] = useState<Record<string, any>>(() => buildInfoForm(savedProfile));
  const [macroForm, setMacroForm] = useState<Record<string, any>>(() => buildMacroForm(activeTarget));
  const [editingAccount, setEditingAccount] = useState(false);
  const [editingBody, setEditingBody] = useState(false);
  const [editingTargets, setEditingTargets] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const derived = useMemo(() => getProfileDerivedData(infoForm), [infoForm]);
  const consentPreferences = useConsentPreferences();

  useEffect(() => setInfoForm(buildInfoForm(savedProfile)), [profileRecord]);
  useEffect(() => setMacroForm(buildMacroForm(activeTarget)), [activeTarget]);

  async function save() {
    const uid = session.user?.uid || '';
    if (!uid) return;
    const validation = getInformationValidationMessage(infoForm) || getMacroValidationMessage(macroForm, infoForm);
    if (validation) { setError(validation); setFeedback(''); return; }
    setError(''); setFeedback('');
    const saved = await saveProfile(uid, buildProfilePayload(infoForm));
    if (!saved) { setError('Unable to save your profile right now.'); return; }
    const target = await saveTarget(uid, buildTargetPayload(macroForm, infoForm), { source: TARGET_SOURCES.userOverride });
    if (!target) { setError('Your profile was saved, but the target update failed.'); return; }
    await session.refreshProfile();
    void triggerNativeHaptic('success');
    setEditingAccount(false); setEditingBody(false); setEditingTargets(false);
    setFeedback('Profile and targets updated.');
  }

  const busy = profileSaving || targetSaving;
  const editing = editingAccount || editingBody || editingTargets;
  const dateOfBirth = String(infoForm.dateOfBirth || '');

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <ProfileAvatarEditor
        uid={session.user?.uid || ''}
        displayName={String(savedProfile.displayName || savedProfile.preferredName || '')}
        photoReference={String((profileRecord as any)?.photoURL || '')}
        disabled={profileSaving}
        onSavePhoto={(reference, focus) => saveProfilePhoto(session.user?.uid || '', reference, focus)}
      />

      <GroupedSection
        title="Account"
        action={<Button size="small" variant="plain" onPress={() => setEditingAccount((current) => !current)}>{editingAccount ? 'Done' : 'Edit'}</Button>}
      >
        {editingAccount ? (
          <View style={styles.formGroup}>
            <Input label="Name" keyboardIntent="name" value={String(infoForm.displayName || '')} onChangeText={(value) => setInfoForm((current) => ({ ...current, displayName: value }))} />
            <Input label="Email" value={String(session.user?.email || '')} editable={false} keyboardIntent="email" />
          </View>
        ) : (
          <>
            <ListRow title="Name" subtitle={String(infoForm.displayName || 'Not set')} accessory="none" />
            <ListRow title="Email" subtitle={String(session.user?.email || 'Not available')} accessory="none" showSeparator={false} />
          </>
        )}
      </GroupedSection>

      <GroupedSection
        title="Body & goal"
        action={<Button size="small" variant="plain" onPress={() => setEditingBody((current) => !current)}>{editingBody ? 'Done' : 'Edit'}</Button>}
      >
        {editingBody ? (
          <View style={styles.formGroup}>
            <Select label="Gender" value={String(infoForm.sex || '')} options={SEX_OPTIONS} onValueChange={(value) => setInfoForm((current) => ({ ...current, sex: value }))} />
            <DateTimeField label="Date of birth" value={parseIsoDate(infoForm.dateOfBirth, new Date(new Date().getFullYear() - 26, 5, 15))} maximumDate={new Date()} onValueChange={(value) => setInfoForm((current) => ({ ...current, dateOfBirth: formatIsoDate(value) }))} />
            <Input label="Height (cm)" keyboardIntent="decimal" value={String(infoForm.heightCm || '')} onChangeText={(value) => setInfoForm((current) => ({ ...current, heightCm: value }))} />
            <Input label="Current weight (kg)" keyboardIntent="decimal" value={String(infoForm.currentWeightKg || '')} onChangeText={(value) => setInfoForm((current) => ({ ...current, currentWeightKg: value }))} />
            <Input label="Target weight (kg)" keyboardIntent="decimal" value={String(infoForm.targetWeightKg || '')} onChangeText={(value) => setInfoForm((current) => ({ ...current, targetWeightKg: value }))} />
            <Select label="Goal" value={String(infoForm.goal || '')} options={GOAL_OPTIONS} onValueChange={(value) => setInfoForm((current) => ({ ...current, goal: value }))} />
            <Select label="Activity level" value={String(infoForm.activityLevel || '')} options={ACTIVITY_OPTIONS} onValueChange={(value) => setInfoForm((current) => ({ ...current, activityLevel: value }))} />
          </View>
        ) : (
          <>
            <ListRow title="Current weight" subtitle={`${String(infoForm.currentWeightKg || '—')} kg`} accessory="none" />
            <ListRow title="Target weight" subtitle={`${String(infoForm.targetWeightKg || '—')} kg`} accessory="none" />
            <ListRow title="Height" subtitle={`${String(infoForm.heightCm || '—')} cm`} accessory="none" />
            <ListRow title="Goal" subtitle={labelFor(GOAL_OPTIONS, infoForm.goal)} accessory="none" />
            <ListRow title="Activity" subtitle={labelFor(ACTIVITY_OPTIONS, infoForm.activityLevel)} accessory="none" />
            <ListRow title="Gender" subtitle={labelFor(SEX_OPTIONS, infoForm.sex)} accessory="none" />
            <ListRow title="Date of birth" subtitle={dateOfBirth || 'Not set'} accessory="none" showSeparator={false} />
          </>
        )}
      </GroupedSection>

      <MetricStrip items={[
        { label: 'BMR', value: `${Math.round(Number(derived.bmr || 0))} kcal` },
        { label: 'TDEE', value: `${Math.round(Number(derived.tdee || 0))} kcal` },
      ]} />

      <GroupedSection
        title="Nutrition targets"
        detail="Your active daily targets"
        action={<Button size="small" variant="plain" onPress={() => setEditingTargets((current) => !current)}>{editingTargets ? 'Done' : 'Edit'}</Button>}
      >
        {editingTargets ? (
          <View style={styles.formGroup}>
            <View style={styles.inlineAction}>
              <Text variant="rowDetail" tone="secondary">Use your current body data to restore recommended targets.</Text>
              <Button size="small" variant="secondary" onPress={() => setMacroForm(buildRecommendedMacroForm(derived, { useDefaults: true }))}>Recommended</Button>
            </View>
            <Input label="Calories" keyboardIntent="integer" value={String(macroForm.kcal || '')} onChangeText={(value) => setMacroForm((current) => ({ ...current, kcal: value }))} />
            <Input label="Protein (g)" keyboardIntent="integer" value={String(macroForm.proteinG || '')} onChangeText={(value) => setMacroForm((current) => ({ ...current, proteinG: value }))} />
            <Input label="Carbs (g)" keyboardIntent="integer" value={String(macroForm.carbsG || '')} onChangeText={(value) => setMacroForm((current) => ({ ...current, carbsG: value }))} />
            <Input label="Fat (g)" keyboardIntent="integer" value={String(macroForm.fatG || '')} onChangeText={(value) => setMacroForm((current) => ({ ...current, fatG: value }))} />
          </View>
        ) : (
          <>
            <ListRow title="Calories" subtitle={`${Math.round(Number(macroForm.kcal || 0))} kcal`} accessory="none" />
            <ListRow title="Protein" subtitle={`${Math.round(Number(macroForm.proteinG || 0))} g`} accessory="none" />
            <ListRow title="Carbs" subtitle={`${Math.round(Number(macroForm.carbsG || 0))} g`} accessory="none" />
            <ListRow title="Fat" subtitle={`${Math.round(Number(macroForm.fatG || 0))} g`} accessory="none" showSeparator={false} />
          </>
        )}
      </GroupedSection>

      <GroupedSection title="Privacy" detail="Optional analytics and personalization preferences">
        <ListRow
          title="Analytics"
          subtitle="Help improve fitmacros with optional usage analytics."
          accessory="none"
          trailing={<Switch accessibilityLabel="Analytics consent" value={Boolean(consentPreferences.consent?.analytics)} onValueChange={(analytics) => { consentPreferences.savePreferences({ analytics, marketing: Boolean(consentPreferences.consent?.marketing) }); }} />}
        />
        <ListRow
          title="Marketing & personalization"
          subtitle="Allow optional personalization and marketing preferences."
          accessory="none"
          showSeparator={false}
          trailing={<Switch accessibilityLabel="Marketing and personalization consent" value={Boolean(consentPreferences.consent?.marketing)} onValueChange={(marketing) => { consentPreferences.savePreferences({ analytics: Boolean(consentPreferences.consent?.analytics), marketing }); }} />}
        />
      </GroupedSection>

      {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
      {feedback ? <Text tone="success" accessibilityRole="alert">{feedback}</Text> : null}
      {editing ? <Button fullWidth disabled={busy} onPress={save}>{busy ? 'Saving…' : 'Save changes'}</Button> : null}
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.xl,
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingTop: spacingTokens.lg,
    paddingBottom: spacingTokens.xxl * 2,
  },
  formGroup: { gap: spacingTokens.md, padding: spacingTokens.md },
  inlineAction: { gap: spacingTokens.sm },
});
