import { renderHook } from '@testing-library/react';
import { useAuthUser as useNativeProductUser } from '@/runtime/auth/useProductUser.native';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const f = vi.hoisted(() => {
  const today = new Date(); today.setDate(today.getDate() - 1);
  const dayId = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const meal = { id: 'meal-1', name: 'Breakfast oats', category: 'breakfast', defaultServings: 1, proteinG: 20, carbsG: 40, fatG: 10, kcal: 330, description: 'A simple breakfast', foodIconId: 'oatmeal', recurringLog: { enabled: true, isInfinite: true, startDate: dayId, daysOfWeek: [1, 3], timingMode: 'custom_time', scheduledMinuteOfDay: 465 } };
  const entry = { id: 'entry-1', templateId: meal.id, templateName: meal.name, category: meal.category, servings: 1, proteinG: 20, carbsG: 40, fatG: 10, kcal: 330, sourceType: 'template', createdAt: new Date().toISOString() };
  const target = { kcal: 2000, proteinG: 120, carbsG: 245, fatG: 60 };
  const profile = { preferredName: 'Alex', displayName: 'Alex', dateOfBirth: '1990-06-15', sex: 'female', heightCm: 165, currentWeightKg: 70, weightKg: 70, targetWeightKg: 65, activityLevel: 'moderate', goal: 'lose' };
  return { meal, meals: [meal], dayId, entry, days: [{ dayId, totals: { kcal: 330, proteinG: 20, carbsG: 40, fatG: 10 }, entryCount: 1 }], entries: { [dayId]: [entry] }, target, targetState: { active: target, saved: target, recommended: target }, profile, record: { profile, activeTarget: target }, user: { uid: 'fixture-user', email: 'alex@example.test' }, load: vi.fn(async () => []), save: vi.fn(async () => true), update: vi.fn(async () => true), log: vi.fn(async () => true), customLog: vi.fn(async () => true), favorite: vi.fn(async () => true), remove: vi.fn(async () => true), prompt: vi.fn(), premium: true, logout: vi.fn(async () => {}), requestDelete: vi.fn(async () => ({ ok: true })), empty: {}, clear: vi.fn() };
});
vi.mock('expo-router', () => ({ router: { navigate: vi.fn(), push: vi.fn() } }));
vi.mock('@/components/ads/AdPlacement', () => ({ default: () => null }));
vi.mock('@/components/primitives', () => ({ DateTimeField: ({ label, value, onValueChange, mode, disabled }) => <input aria-label={label} disabled={disabled} type={mode === 'time' ? 'time' : 'date'} value={mode === 'time' ? `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}` : value?.toISOString().slice(0, 10) || ''} onChange={event => { const input = event.target.value; onValueChange(mode === 'time' ? new Date(2000, 0, 1, Number(input.slice(0, 2)), Number(input.slice(3))) : new Date(`${input}T12:00:00`)); }} /> }));
vi.mock('@/features/quick-log/universal/FoodScanners', () => ({ default: () => null }));
vi.mock('@/features/quick-log/universal/pickFoodPhoto', () => ({ pickFoodPhoto: vi.fn(async () => null) }));
vi.mock('@/features/protected/universal/useExperiencePremiumPrompt', () => ({ default: () => ({ openPremiumPrompt: f.prompt, premiumPromptModal: null }) }));
vi.mock('@/stores/authStore.selectors', () => ({ useAuthUser: () => f.user }));
vi.mock('@/runtime/auth/AuthSessionContext', () => ({ useAuthSession: () => ({ user: f.user, logout: f.logout }) }));
vi.mock('@/stores/billingStore.selectors', () => ({ useFeatureAccess: () => ({ allowed: f.premium, limit: 14 }), useFeatureAllowed: () => f.premium, usePremiumGateState: () => ({ ready: true, allowed: f.premium }), useUsageState: () => ({ limit: 10, hasCapacity: true }), usePlanSummary: () => ({ isPremium: f.premium }) }));
vi.mock('@/stores/templateStore.selectors', () => ({ selectTemplateError: () => '', useTemplates: () => f.meals, useTemplatesLoading: () => false, useTemplateSaving: () => false, useTemplateDeleting: () => false, useAddTemplateAction: () => f.save, useUpdateTemplateAction: () => f.update, useRemoveTemplateAction: () => f.remove, useSetTemplateFavoriteAction: () => f.favorite, useClearTemplateErrorAction: () => f.clear }));
vi.mock('@/stores/dailyLogStore.selectors', () => ({ useHistoryDays: () => f.days, useHistoryEntriesByDay: () => f.entries, useHistoryLoading: () => false, useHistoryError: () => '', useHistoryEntriesLoadingByDay: () => f.empty, useLoadHistoryDaysAction: () => f.load, useLoadHistoryEntriesAction: () => f.load, useEntryLogging: () => false, useLogFromTemplateAction: () => f.log, useLogCustomEntryAction: () => f.customLog, useRemoveDayEntryAction: () => f.remove, useSaveDayAdjustmentAction: () => f.save, useClearHistoryErrorAction: () => f.clear }));
vi.mock('@/stores/targetStore.selectors', () => ({ useEngineTargetState: () => f.targetState, useActiveTarget: () => f.target, useSaveTargetAction: () => f.save, useTargetSaving: () => false }));
vi.mock('@/stores/profileStore.selectors', () => ({ useSavedProfile: () => f.profile, useProfileRecord: () => f.record, useProfileSaving: () => false, useSaveProfileAction: () => f.save, useSaveProfilePhotoAction: () => f.save, useCompleteOnboardingAction: () => f.save }));
vi.mock('@/stores/brainStrategyProgressStore.selectors', () => ({ useRecordBrainStrategyReviewAction: () => f.save }));
vi.mock('@/stores/weightLogStore.selectors', () => ({ useLoadWeightLogsAction: () => f.load }));
vi.mock('@/stores/programPhaseStore.selectors', () => ({ useLoadProgramPhasesAction: () => f.load }));
vi.mock('@/features/insights/universal/useProgressEngine', () => ({ default: () => null }));
vi.mock('@/lib/observability/brainTelemetry', () => ({ trackBrainSurfaceSuppression: () => {} }));
vi.mock('@/lib/observability/analytics', () => ({ trackEvent: () => {} }));
vi.mock('@/lib/firebase/foodImageRepo', () => ({ getFoodImageDownloadUrl: async () => '', hasFoodImageUploadBlob: () => false, recordHasPersistedFoodImage: () => false, resolveFoodImageForSave: async () => ({ foodImage: null }), deleteFoodImage: async () => {}, createFoodImagePersistenceError: () => new Error('Photo failed') }));
vi.mock('@/lib/firebase/usageQuotaApi', () => ({ checkUsageQuota: async () => ({ allowed: true }), reserveUsageQuota: async () => ({ allowed: true }), usageQuotaTypes: { templateManagement: 'template_management', mealPhotoEditChange: 'meal_photo_edit_change' } }));
vi.mock('@/lib/firebase/onboardingRepo', () => ({ getInitialOnboardingRecordResult: async () => ({ status: 'missing', data: null }) }));
vi.mock('@/lib/firebase/profilePhotoRepo', () => ({ deleteProfilePhoto: async () => {}, getProfilePhotoDownloadUrl: async () => '', isEmbeddedProfilePhoto: () => false, isFirebaseStoragePath: () => false, uploadProfilePhoto: async () => '' }));
vi.mock('@/features/profile/universal/profilePlatform', () => ({ chooseProfilePhoto: async () => null, profileImageUri: value => value || '', optimizeProfileImage: async value => value, getProfilePhotoPreview: () => '', revokeProfilePhotoPreview: () => {}, subscribeProfileSessionRecovery: () => () => {} }));
vi.mock('react-native-svg', () => ({ SvgUri: () => null }));
vi.mock('@/components/charts/native/NativeInsightsTrendChart', () => ({ NativeInsightsTrendChart: ({ card }) => <div>{card.title}</div> }));
vi.mock('@/components/charts/native/NativeProjectionChart', () => ({ NativeProjectionChart: () => <div>Projection chart</div> }));
vi.mock('@/features/projection/lib/projectionReportPdf', () => ({ exportProjectionReportToPdf: vi.fn(async () => {}) }));
vi.mock('@/features/account/lib/accountDeletionApi', () => ({ requestAccountDeletion: f.requestDelete }));

import FoodLogScreen from '@/features/quick-log/universal/FoodLogScreen';
import SavedMealsScreen from '@/features/templates/universal/SavedMealsScreen';
import JournalScreen from '@/features/history/universal/JournalScreen';
import ProgressScreen from '@/features/insights/universal/ProgressScreen';
import PlanningScreen from '@/features/projection/universal/PlanningScreen';
import YouScreen from '@/features/profile/universal/YouScreen';
import DeleteAccountFlow from '@/features/account/universal/DeleteAccountFlow';

beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); f.premium = true; });
afterEach(cleanup);
describe('shared authenticated screens with real controllers and domain models', () => {
  it('reads the native user from the active native session', () => { const { result } = renderHook(useNativeProductUser); expect(result.current).toBe(f.user); });
  it('logs a saved food with the selected serving amount', async () => {
    render(<FoodLogScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Details for Breakfast oats' }));
    fireEvent.change(await screen.findByLabelText('Servings'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log this food' }));
    await waitFor(() => expect(f.log).toHaveBeenCalled());
    expect(f.log.mock.calls[0][0]).toBe('fixture-user');
    expect(f.log.mock.calls[0][1]).toMatchObject({ id: 'meal-1' });
    expect(f.log.mock.calls[0][2]).toBe(2);
  });
  it('validates and saves a manually entered meal with canonical macros', async () => {
    render(<SavedMealsScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Create a meal' }));
    fireEvent.change(await screen.findByLabelText('Food name'), { target: { value: 'Lunch bowl' } });
    fireEvent.change(screen.getByLabelText('Protein (g)'), { target: { value: '20' } });
    fireEvent.change(screen.getByLabelText('Carbs (g)'), { target: { value: '40' } });
    fireEvent.change(screen.getByLabelText('Fat (g)'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save meal' }));
    await waitFor(() => expect(f.save).toHaveBeenCalled());
    expect(f.save.mock.calls[0][1]).toMatchObject({ name: 'Lunch bowl', proteinG: 20, carbsG: 40, fatG: 10, kcal: 330 });
  });
  it('rejects incomplete manual entries before calling persistence', async () => {
    render(<FoodLogScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Add manually' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Log food' }));
    expect(f.customLog).not.toHaveBeenCalled(); expect(f.save).not.toHaveBeenCalled();
    expect(screen.getAllByText('Complete the required meal details.').length).toBeGreaterThan(0);
  });
  it('retains custom recurring times and selected weekdays when saving', async () => {
    render(<SavedMealsScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Manage Breakfast oats' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Set up auto-log' }));
    expect(await screen.findByLabelText('Auto-log time')).toHaveValue('07:45');
    fireEvent.click(screen.getByRole('button', { name: 'Save routine' }));
    await waitFor(() => expect(f.update).toHaveBeenCalled());
    expect(f.update.mock.calls[0][2].recurringLog).toMatchObject({ timingMode: 'custom_time', scheduledMinuteOfDay: 465, daysOfWeek: [1, 3] });
  });
  it('keeps auto-log behind the existing entitlement', async () => {
    f.premium = false; render(<SavedMealsScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Manage Breakfast oats' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Set up auto-log' }));
    expect(f.prompt).toHaveBeenCalled(); expect(f.update).not.toHaveBeenCalled();
  });
  it('opens a journal day and requires confirmation before deleting food', async () => {
    render(<JournalScreen />);
    fireEvent.click(screen.getByRole('button', { name: /330 kcal/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Breakfast oats' }));
    expect(f.remove).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole('button', { name: 'Keep entry' }));
    expect(f.remove).not.toHaveBeenCalled();
  });
  it('renders real insight models and exposes their trends', () => {
    render(<ProgressScreen />);
    expect(screen.getByText('See the bigger picture.')).toBeInTheDocument();
    expect(screen.getByLabelText('Explore a trend')).toBeInTheDocument();
  });
  it('opens the full simulated report without writing saved targets', async () => {
    render(<PlanningScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Full report' }));
    expect(await screen.findByText('Your weekly path')).toBeInTheDocument();
    expect(screen.getByText('Compare the paths')).toBeInTheDocument(); expect(f.save).not.toHaveBeenCalled();
  });
  it('edits a profile through the shared form without saving on open', async () => {
    render(<YouScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit profile & targets' }));
    expect(await screen.findByLabelText('Preferred name')).toHaveValue('Alex');
    expect(screen.getByLabelText('Current weight (kg)')).toHaveValue('70'); expect(f.save).not.toHaveBeenCalled();
  });
  it('requires choosing and confirming deletion before the account API is called', async () => {
    render(<DeleteAccountFlow />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue to deletion options' }));
    fireEvent.click(screen.getByRole('button', { name: '7-day grace period' }));
    expect(f.requestDelete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Start grace period' }));
    await waitFor(() => expect(f.requestDelete).toHaveBeenCalledWith('grace'));
    await waitFor(() => expect(f.logout).toHaveBeenCalledOnce());
  });
});
