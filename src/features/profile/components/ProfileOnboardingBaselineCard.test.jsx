import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import ProfileOnboardingBaselineCard from './ProfileOnboardingBaselineCard';

describe('ProfileOnboardingBaselineCard', () => {
  it('keeps the onboarding reference section visible while the snapshot loads', () => {
    render(<ProfileOnboardingBaselineCard onboardingRecordLoading fields={[]} />);

    expect(screen.getByText('Onboarding')).toBeInTheDocument();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('keeps the onboarding reference section visible when the Firestore snapshot is missing', () => {
    render(<ProfileOnboardingBaselineCard onboardingRecordLoading={false} fields={[]} />);

    expect(screen.getByText('Onboarding')).toBeInTheDocument();
    expect(screen.getByText('Not saved yet')).toBeInTheDocument();
  });

  it('renders saved onboarding fields when a snapshot exists', () => {
    render(
      <ProfileOnboardingBaselineCard
        fields={[{ key: 'goal', label: 'Goal', value: 'Lose weight' }]}
        onboardingRecordLoading={false}
      />
    );

    expect(screen.getByText('Onboarding')).toBeInTheDocument();
    expect(screen.getByText('Lose weight')).toBeInTheDocument();
  });
});
