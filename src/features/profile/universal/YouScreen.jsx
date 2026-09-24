import { useState } from 'react';
import { Image, Platform, ScrollView, View } from 'react-native';
import { SvgUri } from 'react-native-svg';
import { router } from 'expo-router';
import { DateTimeField } from '@/components/primitives';
import { PROFILE_AVATAR_OPTIONS, resolveProfileAvatarDisplaySrc } from '@/components/ui/profileAvatarOptions';
import { ONBOARDING_RECORD_READ_STATUS } from '@/domain/onboardingRecordStatus';
import { limitNumericInput, limitTextInput } from '@/lib/forms/inputBounds';
import { usePlanSummary } from '@/stores/billingStore.selectors';
import { formatIsoDate, parseIsoDate } from '@/features/native/lib/nativeFeatureUtils';
import { Action, Choices, Copy, Field, Panel, Sheet, experienceStyles as styles } from '@/features/protected/universal/ExperiencePrimitives';
import useProfileController from '../useProfileController';
import { chooseProfilePhoto, profileImageUri } from './profilePlatform';

const activityOptions = ['sedentary', 'light', 'moderate', 'active', 'very_active'].map(key => ({ key, label: key.replace('_', ' ') }));
function Fields({ fields }) { return <View style={{ gap: 12 }}>{fields.map((field, index) => <View key={field.key || field.label || index} style={{ gap: 2 }}><Copy muted>{field.label}</Copy><Copy>{String(field.value ?? '—')}</Copy></View>)}</View>; }

export default function YouScreen() {
  const c = useProfileController();
  const plan = usePlanSummary();
  const [photosOpen, setPhotosOpen] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [choosing, setChoosing] = useState(false);
  const [baselineOpen, setBaselineOpen] = useState(false);
  const busy = c.isBusy || c.profilePhotoUploading || choosing;
  const uri = profileImageUri(c.profilePhotoSrc);
  async function photo(camera) {
    setChoosing(true); setPhotoError('');
    try { const file = await chooseProfilePhoto(camera); if (file) await c.handleProfilePhotoSelected(file); }
    catch (error) { setPhotoError(error?.message || 'Unable to choose your photo.'); }
    finally { setChoosing(false); }
  }
  return <><ScrollView scrollEnabled={Platform.OS !== 'web'} contentContainerStyle={styles.page}><Copy large>A little more you.</Copy><Panel><View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>{uri ? uri.includes('.svg') ? <SvgUri uri={uri} width={72} height={72} /> : <Image source={{ uri }} accessibilityLabel="Your profile photo" style={{ width: 72, height: 72, borderRadius: 36 }} /> : null}<View style={{ flex: 1 }}><Copy large>{c.displayName || 'Your profile'}</Copy><Copy muted>{c.goalSummary}</Copy></View></View><Action label="Change profile image" onPress={() => setPhotosOpen(true)} disabled={busy} /></Panel><Panel><Copy large>Body & goals</Copy><Fields fields={c.profileFields} /><Action primary label="Edit profile & targets" onPress={() => c.setActiveComposer('workspace')} disabled={busy} /></Panel><Panel><Copy large>Daily nutrition</Copy><Fields fields={c.targetFields} /></Panel>{c.feedback ? <Copy>{c.feedback.message}</Copy> : null}<Panel><Copy large>Your starting point</Copy><Copy muted>{c.onboardingRecordLoading ? 'Loading your starting profile…' : c.onboardingRecordStatus === ONBOARDING_RECORD_READ_STATUS.FAILED ? 'Unable to load your starting profile. We’ll retry.' : c.onboardingRecordStatus === ONBOARDING_RECORD_READ_STATUS.LOADED ? 'The profile you started with, kept for perspective.' : 'Your original setup record is not available.'}</Copy>{c.onboardingRecordStatus === ONBOARDING_RECORD_READ_STATUS.LOADED ? <><Action label={baselineOpen ? 'Hide starting profile' : 'View starting profile'} onPress={() => setBaselineOpen(value => !value)} />{baselineOpen ? <Fields fields={c.onboardingBaselineFields} /> : null}</> : null}</Panel><Panel><Copy large>{plan.isAdminAccess ? 'Admin access' : plan.isPremium ? 'fitmacros Premium' : 'Your free plan'}</Copy><Copy muted>{plan.billingInterval || plan.status || 'Your plan, benefits, and billing in one place.'}</Copy><Action label="Plan & billing" onPress={() => router.navigate('/premium')} /><Action label="Notifications" onPress={() => router.navigate('/notifications')} /></Panel></ScrollView>
    <Sheet open={c.activeComposer === 'workspace'} title="Your profile & targets" onClose={c.handleCloseComposer} busy={busy} footer={<>{c.feedback ? <Copy>{c.feedback.message}</Copy> : null}<Action primary label={busy ? 'Saving…' : 'Save changes'} disabled={busy} onPress={c.handleSaveProfileWorkspaceComposer} /></>}><Field label="Preferred name" value={c.infoForm.preferredName || c.infoForm.displayName || ''} onChange={value => c.updateInfoField('preferredName', limitTextInput(value, 'displayName'))} disabled={busy} /><DateTimeField label="Birth date" value={parseIsoDate(c.infoForm.dateOfBirth)} maximumDate={new Date()} onValueChange={date => c.updateInfoField('dateOfBirth', formatIsoDate(date))} disabled={busy} /><Choices label="Sex" value={c.infoForm.sex} options={[{ key: 'male', label: 'Male' }, { key: 'female', label: 'Female' }]} onChange={value => c.updateInfoField('sex', value)} disabled={busy} />{[['heightCm', 'Height (cm)', 'heightCm'], ['currentWeightKg', 'Current weight (kg)', 'weightKg'], ['targetWeightKg', 'Target weight (kg)', 'weightKg']].map(([key, label, bound]) => <Field key={key} label={label} numeric value={String(c.infoForm[key] ?? '')} onChange={value => c.updateInfoField(key, limitNumericInput(value, bound))} disabled={busy} />)}<Choices label="Activity" value={c.infoForm.activityLevel} options={activityOptions} onChange={value => c.updateInfoField('activityLevel', value)} disabled={busy} /><Copy muted>Goal: {c.infoForm.goal}. Your goal follows your current and target weights.</Copy><Copy muted>BMR {Math.round(c.derived.bmr || 0)} kcal · TDEE {Math.round(c.derived.tdee || 0)} kcal</Copy><Copy large>Daily targets</Copy>{[['kcal', 'Calories', 'targetCalories'], ['proteinG', 'Protein (g)', 'targetProteinG'], ['carbsG', 'Carbs (g)', 'targetCarbsG'], ['fatG', 'Fat (g)', 'targetFatG']].map(([key, label, bound]) => <Field key={key} label={label} numeric value={String(c.macroForm[key] ?? '')} onChange={value => c.updateMacroField(key, limitNumericInput(value, bound))} disabled={busy} />)}<Action label="Use recommended targets" onPress={c.applyRecommendedMacros} disabled={busy} /></Sheet>
    <Sheet open={photosOpen} title="Your profile image" onClose={() => setPhotosOpen(false)} busy={busy}><View style={styles.row}><Action label="Choose photo" disabled={busy} onPress={() => photo(false)} /><Action label="Take photo" disabled={busy} onPress={() => photo(true)} /><Action label="Remove photo" disabled={busy} onPress={c.handleRemoveProfilePhoto} /></View>{photoError ? <Copy>{photoError}</Copy> : null}{c.feedback ? <Copy>{c.feedback.message}</Copy> : null}<Copy>Or choose an avatar</Copy><View style={styles.row}>{PROFILE_AVATAR_OPTIONS.map((avatar, index) => <View key={avatar.id || index} style={{ width: 100, gap: 8 }}><SvgUri uri={profileImageUri(resolveProfileAvatarDisplaySrc(avatar.src))} width={72} height={72} /><Action label={avatar.label || `Avatar ${index + 1}`} disabled={busy} onPress={() => c.handleProfileAvatarSelected(avatar.src)} /></View>)}</View></Sheet>
  </>;
}
