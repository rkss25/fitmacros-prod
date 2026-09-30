import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockValues = {
  user: { uid: 'user-1' },
  savedProfile: { displayName: 'Ronel' },
  activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 },
};

const saveProfileMock = vi.fn(() => Promise.resolve({ displayName: 'Ronel' }));
const saveTargetMock = vi.fn(() => Promise.resolve({ kcal: 2200 }));
const completeOnboardingMock = vi.fn(() => Promise.resolve({
  displayName: 'Ronel',
  onboardingCompleted: true,
}));
const setProfileLocalMock = vi.fn();
const clearFeedbackMock = vi.fn();
const showFeedbackToastMock = vi.fn();
const resolveFeedbackMock = vi.fn();
const navigateToTabMock = vi.fn();
const saveInitialOnboardingRecordMock = vi.fn(() => Promise.resolve({ id: 'initial_profile' }));

vi.mock('../../stores/authStore.selectors', () => ({
  useAuthUser: () => mockValues.user,
}));

vi.mock('../../stores/profileStore.selectors', () => ({
  useSavedProfile: () => mockValues.savedProfile,
  useProfileSaving: () => false,
  useSaveProfileAction: () => saveProfileMock,
  useCompleteOnboardingAction: () => completeOnboardingMock,
  useSetProfileLocalAction: () => setProfileLocalMock,
}));

vi.mock('../../stores/targetStore.selectors', () => ({
  useActiveTarget: () => mockValues.activeTarget,
  useTargetSaving: () => false,
  useSaveTargetAction: () => saveTargetMock,
}));

vi.mock('../../navigation/protected/ProtectedNavigationContext', () => ({
  useProtectedNavigation: () => ({ navigateToTab: navigateToTabMock }),
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useClearFeedbackAction: () => clearFeedbackMock,
  useShowFeedbackLoaderAction: () => vi.fn(),
  useShowFeedbackToastAction: () => showFeedbackToastMock,
  useResolveFeedbackAction: () => resolveFeedbackMock,
}));

vi.mock('./onboarding/components/OnboardingLayout', () => ({
  default: ({ children, primaryLabel, onPrimary }) => (
    <div>
      {children}
      {primaryLabel ? <button type="button" onClick={onPrimary}>{primaryLabel}</button> : null}
    </div>
  ),
}));

vi.mock('./onboarding/renderStepContent', () => ({
  default: () => <div>mock-onboarding-step</div>,
}));

vi.mock('../../lib/firebase/onboardingRepo', () => ({
  saveInitialOnboardingRecord: saveInitialOnboardingRecordMock,
}));

vi.mock('../../lib/firebase/profileRepo', () => ({
  ensureUserProfile: vi.fn(() => Promise.resolve({ uid: 'user-1' })),
}));

vi.mock('../../lib/firebase/welcomeEmail', () => ({
  requestWelcomeEmailAfterOnboarding: vi.fn(() => Promise.resolve()),
}));

const { default: OnboardingFlowScreen } = await import('./OnboardingFlowScreen');

function seedWelcomeStep() {
  window.localStorage.setItem(
    'fitmacros:onboarding-draft:user-1',
    JSON.stringify({
      version: 13,
      currentStepIndex: 11,
      planSaved: false,
      name: 'Ronel',
      infoForm: {},
      macroForm: {},
      calorieTarget: '2200',
    }),
  );
}

describe('OnboardingFlowScreen persistence gate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    saveInitialOnboardingRecordMock.mockResolvedValue({ id: 'initial_profile' });
    completeOnboardingMock.mockResolvedValue({ displayName: 'Ronel', onboardingCompleted: true });
  });

  afterEach(cleanup);

  it('does not complete onboarding when the required baseline snapshot write fails', async () => {
    saveInitialOnboardingRecordMock.mockRejectedValueOnce(new Error('permission denied'));
    seedWelcomeStep();

    render(<OnboardingFlowScreen />);
    fireEvent.click(await screen.findByText('Enter fitmacros'));

    await waitFor(() => {
      expect(saveInitialOnboardingRecordMock).toHaveBeenCalledTimes(1);
      expect(completeOnboardingMock).not.toHaveBeenCalled();
      expect(showFeedbackToastMock).toHaveBeenCalledWith(expect.objectContaining({ variant: 'error' }));
    });
  });

  it('completes onboarding only after the required baseline snapshot is saved', async () => {
    seedWelcomeStep();

    render(<OnboardingFlowScreen />);
    fireEvent.click(await screen.findByText('Enter fitmacros'));

    await waitFor(() => {
      expect(saveInitialOnboardingRecordMock).toHaveBeenCalledTimes(1);
      expect(completeOnboardingMock).toHaveBeenCalledTimes(1);
    });

    expect(saveInitialOnboardingRecordMock.mock.invocationCallOrder[0])
      .toBeLessThan(completeOnboardingMock.mock.invocationCallOrder[0]);
  });
});
