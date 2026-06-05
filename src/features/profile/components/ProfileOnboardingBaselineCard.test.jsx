import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { ONBOARDING_RECORD_READ_STATUS } from '../../../domain/onboardingRecordStatus';
import ProfileOnboardingBaselineCard from './ProfileOnboardingBaselineCard';

describe('ProfileOnboardingBaselineCard', () => {
  afterEach(() => {
    cleanup();
  });

  it('keeps the onboarding reference section visible while the snapshot loads', () => {
    render(<ProfileOnboardingBaselineCard onboardingRecordLoading fields={[]} />);

    expect(screen.getByText('Onboarding')).toBeInTheDocument();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('keeps the onboarding reference section visible when the Firestore snapshot is missing', () => {
    render(
      <ProfileOnboardingBaselineCard
        onboardingRecordLoading={false}
        onboardingRecordStatus={ONBOARDING_RECORD_READ_STATUS.MISSING}
        fields={[]}
      />
    );

    expect(screen.getByText('Onboarding')).toBeInTheDocument();
    expect(screen.getByText('Not saved yet')).toBeInTheDocument();
  });

  it('does not claim the onboarding reference is missing when the read failed', () => {
    render(
      <ProfileOnboardingBaselineCard
        onboardingRecordLoading={false}
        onboardingRecordStatus={ONBOARDING_RECORD_READ_STATUS.FAILED}
        fields={[]}
      />
    );

    expect(screen.getByText('Onboarding')).toBeInTheDocument();
    expect(screen.getByText('Unavailable right now')).toBeInTheDocument();
    expect(screen.queryByText('Not saved yet')).not.toBeInTheDocument();
  });

  it('renders saved onboarding fields when a snapshot exists', () => {
    render(
      <ProfileOnboardingBaselineCard
        fields={[{ key: 'goal', label: 'Goal', value: 'Lose weight' }]}
        onboardingRecordLoading={false}
        onboardingRecordStatus={ONBOARDING_RECORD_READ_STATUS.LOADED}
      />
    );

    expect(screen.getByText('Onboarding')).toBeInTheDocument();
    expect(screen.getByText('Lose weight')).toBeInTheDocument();
  });
});
