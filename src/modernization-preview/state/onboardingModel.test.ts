import { describe, expect, it } from 'vitest';

import { inferPreviewGoalFromWeights, validatePreviewOnboardingStep } from './onboardingModel';
import { createInitialPreviewState } from './fixtures';

describe('Modernization Preview onboarding model', () => {
  it('mirrors production weight-driven goal inference', () => {
    expect(inferPreviewGoalFromWeights('78.2', '72')).toBe('cut');
    expect(inferPreviewGoalFromWeights('72', '78.2')).toBe('gain');
    expect(inferPreviewGoalFromWeights('72', '72.4')).toBe('maintain');
  });

  it('mirrors the current onboarding required-step messages', () => {
    const draft = createInitialPreviewState().onboarding;
    expect(validatePreviewOnboardingStep(0, { ...draft, name: '   ' })).toBe('Enter your name.');
    expect(validatePreviewOnboardingStep(2, { ...draft, dateOfBirth: '' })).toBe('Set your birth date.');
    expect(validatePreviewOnboardingStep(4, { ...draft, currentWeightKg: '' })).toBe('Set your current weight.');
    expect(validatePreviewOnboardingStep(7, draft)).toBeNull();
  });
});
