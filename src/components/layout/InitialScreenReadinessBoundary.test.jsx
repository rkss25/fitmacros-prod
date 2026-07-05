import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import InitialScreenReadinessBoundary from './InitialScreenReadinessBoundary';
import { initialScreenReadinessConfig } from './initialScreenReadinessConfig';

describe('InitialScreenReadinessBoundary', () => {
  afterEach(() => {
    cleanup();
  });

  it('keeps authenticated screens visible instead of reintroducing full-screen skeleton walls', () => {
    render(
      <InitialScreenReadinessBoundary screen="templates" routeKey="/meals">
        <div data-testid="meals-screen">Meals screen</div>
      </InitialScreenReadinessBoundary>
    );

    expect(screen.getByTestId('meals-screen')).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
  });

  it('documents that readiness skeletons are disabled app-wide after startup', () => {
    expect(initialScreenReadinessConfig.initialScreenSettleMs).toBe(0);
    expect(initialScreenReadinessConfig.readinessScreens).toEqual([]);
  });
});
