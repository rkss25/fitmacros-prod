import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/firebase/targetRepo', () => ({
  getActiveTarget: vi.fn(),
  saveMacroTarget: vi.fn(),
}));

vi.mock('../lib/firebase/programPhaseRepo', () => ({
  saveProgramPhaseFromTarget: vi.fn(() => Promise.resolve(null)),
}));

vi.mock('../lib/observability/analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('../lib/observability/errorReporter', () => ({
  reportError: vi.fn(),
}));

vi.mock('./profileStore', () => ({
  useProfileStore: {
    getState: () => ({
      profile: null,
      setProfileLocal: vi.fn(),
    }),
  },
}));

import { saveMacroTarget } from '../lib/firebase/targetRepo';
import { TARGET_SOURCES } from '../domain/targets';
import { useBrainStrategyProgressStore } from './brainStrategyProgressStore';
import { useTargetStore } from './targetStore';

describe('targetStore provenance and strategy-review receipts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useTargetStore.setState({
      activeTarget: null,
      targetLoading: false,
      targetSaving: false,
      targetError: '',
      targetLoadStatus: 'idle',
    });
    useBrainStrategyProgressStore.getState().clearBrainStrategyProgress();
  });

  it('persists manual provenance and binds a review receipt to the target that was reviewed', async () => {
    saveMacroTarget.mockResolvedValue({
      id: 'new-target-id',
      source: TARGET_SOURCES.userOverride,
      goal: 'cut',
      proteinG: 170,
      carbsG: 210,
      fatG: 65,
      kcal: 2150,
      currentWeightKg: 82,
      targetWeightKg: 78,
      effectiveFromDayKey: '2026-07-27',
    });

    const result = await useTargetStore.getState().saveTarget(
      'user-1',
      {
        goal: 'cut',
        proteinG: 170,
        carbsG: 210,
        fatG: 65,
        kcal: 2150,
        currentWeightKg: 82,
        targetWeightKg: 78,
      },
      {
        source: TARGET_SOURCES.userOverride,
        reviewedTargetId: 'reviewed-target-id',
        reviewDecision: 'profile_target_saved',
      }
    );

    expect(result.id).toBe('new-target-id');
    expect(saveMacroTarget).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({ source: TARGET_SOURCES.userOverride })
    );
    expect(useTargetStore.getState().activeTarget).toMatchObject({
      targetId: 'new-target-id',
      source: TARGET_SOURCES.userOverride,
    });
    expect(useBrainStrategyProgressStore.getState().targetReview).toMatchObject({
      targetId: 'reviewed-target-id',
      decision: 'profile_target_saved',
    });
  });

  it('preserves engine-recommended provenance for onboarding targets', async () => {
    saveMacroTarget.mockResolvedValue({
      id: 'recommended-target-id',
      source: TARGET_SOURCES.engineRecommended,
      goal: 'maintain',
      proteinG: 160,
      carbsG: 220,
      fatG: 65,
      kcal: 2200,
      currentWeightKg: 80,
      targetWeightKg: 80,
      effectiveFromDayKey: '2026-07-27',
    });

    await useTargetStore.getState().saveTarget(
      'user-1',
      {
        goal: 'maintain',
        proteinG: 160,
        carbsG: 220,
        fatG: 65,
        kcal: 2200,
        currentWeightKg: 80,
        targetWeightKg: 80,
      },
      {
        source: TARGET_SOURCES.engineRecommended,
        reviewType: 'target_setup_review',
      }
    );

    expect(saveMacroTarget).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({ source: TARGET_SOURCES.engineRecommended })
    );
    expect(useBrainStrategyProgressStore.getState().targetSetupReview).toMatchObject({
      targetId: 'recommended-target-id',
    });
  });
});
