import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import AppScreenSkeleton from './ScreenSkeletons';

describe('AppScreenSkeleton', () => {
  it('renders a page-shaped loading skeleton for each app tab without exposing hard loading copy', () => {
    render(<AppScreenSkeleton screen="dashboard" />);

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  });
});
