import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import AppScreenSkeleton from './ScreenSkeletons';

function renderSkeleton(screenKey) {
  const { container } = render(<AppScreenSkeleton screen={screenKey} />);
  return container;
}

describe('AppScreenSkeleton', () => {
  it('renders a page-shaped loading skeleton without exposing hard loading copy', () => {
    renderSkeleton('dashboard');

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  });

  it('uses refined initial skeletons for priority authenticated screens', () => {
    const priorityScreens = [
      'dashboard',
      'history',
      'quickLog',
      'insights',
      'templates',
      'projectionSimulator',
      'premium',
      'admin',
      'contact',
      'feedback',
    ];

    for (const screenKey of priorityScreens) {
      const container = renderSkeleton(screenKey);
      expect(container.querySelector(`[data-skeleton-screen="${screenKey}"]`)).toBeInTheDocument();
      expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(6);
    }
  });

  it('keeps unprioritized screens on the generic initial skeleton', () => {
    const container = renderSkeleton('notifications');

    expect(container.querySelector('[data-skeleton-screen="notifications"]')).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(2);
  });
});
