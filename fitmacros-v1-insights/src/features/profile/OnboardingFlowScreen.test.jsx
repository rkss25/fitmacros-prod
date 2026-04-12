import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

const mockValues = {
  user: { uid: 'user-1' },
  savedProfile: { displayName: 'Ronel' },
  activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 },
};

vi.mock('../../stores/authStore.selectors', () => ({
  useAuthUser: () => mockValues.user,
}));

vi.mock('../../stores/profileStore.selectors', () => ({
  useSavedProfile: () => mockValues.savedProfile,
  useProfileSaving: () => false,
  useSaveProfileAction: () => vi.fn(() => Promise.resolve()),
  useCompleteOnboardingAction: () => vi.fn(() => Promise.resolve()),
}));

vi.mock('../../stores/targetStore.selectors', () => ({
  useActiveTarget: () => mockValues.activeTarget,
  useTargetSaving: () => false,
  useSaveTargetAction: () => vi.fn(() => Promise.resolve()),
}));

vi.mock('../../stores/uiStore', () => ({
  useUiStore: (selector) => selector({ setActiveTab: vi.fn() }),
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useClearFeedbackAction: () => vi.fn(),
  useShowFeedbackLoaderAction: () => vi.fn(),
  useShowFeedbackToastAction: () => vi.fn(),
  useResolveFeedbackAction: () => vi.fn(),
}));

vi.mock('./onboarding/components/OnboardingLayout', () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock('./onboarding/renderStepContent', () => ({
  default: () => <div>mock-onboarding-step</div>,
}));

vi.mock('../../lib/firebase/onboardingRepo', () => ({
  saveInitialOnboardingRecord: vi.fn(() => Promise.resolve()),
}));

const { default: OnboardingFlowScreen } = await import('./OnboardingFlowScreen');

describe('OnboardingFlowScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render shared target guidance during planning steps anymore', async () => {
    render(<OnboardingFlowScreen />);

    await waitFor(() => {
      expect(screen.getByText('mock-onboarding-step')).toBeInTheDocument();
      expect(screen.queryByText('TARGET GUIDANCE')).not.toBeInTheDocument();
    });
  });
});
