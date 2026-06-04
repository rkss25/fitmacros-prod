import React from 'react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';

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
const setActiveTabMock = vi.fn();
const clearFeedbackMock = vi.fn();
const showFeedbackToastMock = vi.fn();
const resolveFeedbackMock = vi.fn();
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

vi.mock('../../stores/uiStore', () => ({
  useUiStore: (selector) => selector({ setActiveTab: setActiveTabMock }),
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
      {primaryLabel ? (
        <button type="button" onClick={onPrimary}>
          {primaryLabel}
        </button>
      ) : null}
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

const { default: OnboardingFlowScreen } = await import('./OnboardingFlowScreen');

describe('OnboardingFlowScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('does not render shared target guidance during planning steps anymore', async () => {
    render(<OnboardingFlowScreen />);

    await waitFor(() => {
      expect(screen.getByText('mock-onboarding-step')).toBeInTheDocument();
      expect(screen.queryByText('TARGET GUIDANCE')).not.toBeInTheDocument();
    });
  });

  it('does not complete onboarding when the required baseline snapshot write fails', async () => {
    saveInitialOnboardingRecordMock.mockRejectedValueOnce(new Error('permission denied'));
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
      })
    );

    render(<OnboardingFlowScreen />);

    fireEvent.click(await screen.findByText('Enter fitmacros'));

    await waitFor(() => {
      expect(saveInitialOnboardingRecordMock).toHaveBeenCalledTimes(1);
      expect(completeOnboardingMock).not.toHaveBeenCalled();
      expect(showFeedbackToastMock).toHaveBeenCalledWith(
        expect.objectContaining({ variant: 'error' })
      );
    });
  });

  it('shows the branded text-free loader after Enter fitmacros is clicked inside onboarding', async () => {
    window.localStorage.setItem(
      'fitmacros:onboarding-draft:user-1',
      JSON.stringify({
        version: 13,
        currentStepIndex: 11,
        planSaved: true,
        name: 'Ronel',
        infoForm: {},
        macroForm: {},
        calorieTarget: '2200',
      })
    );

    render(<OnboardingFlowScreen />);

    expect(screen.queryByText('Opening fitmacros...')).not.toBeInTheDocument();

    fireEvent.click(await screen.findByText('Enter fitmacros'));

    expect(await screen.findByRole('status', { name: 'Loading' })).toBeInTheDocument();

    expect(screen.queryByText('Opening fitmacros...')).not.toBeInTheDocument();
  });
});
