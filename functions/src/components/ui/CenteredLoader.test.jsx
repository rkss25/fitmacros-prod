import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import CenteredLoader from './CenteredLoader';

describe('CenteredLoader', () => {
  it('renders inline loader with loading role', () => {
    render(<CenteredLoader />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders full-screen loader with the stacked brand only', () => {
    render(<CenteredLoader fullScreen />);

    expect(screen.getAllByText('fitmacros').length).toBeGreaterThan(0);
    expect(screen.queryByText('Preparing fitmacros...')).not.toBeInTheDocument();
    expect(screen.queryByText('Signing you in...')).not.toBeInTheDocument();
    expect(screen.queryByText('Opening fitmacros...')).not.toBeInTheDocument();
  });

  it('ignores owner-provided loading copy so app-level loaders stay text-free', () => {
    render(<CenteredLoader fullScreen message="Logging in..." />);

    expect(screen.getAllByText('fitmacros').length).toBeGreaterThan(0);
    expect(screen.queryByText('Logging in...')).not.toBeInTheDocument();
  });

  it('does not render legacy rotating message entries', () => {
    render(
      <CenteredLoader
        fullScreen
        messages={['Logging in...', 'Opening fitmacros...']}
      />
    );

    expect(screen.getAllByText('fitmacros').length).toBeGreaterThan(0);
    expect(screen.queryByText('Logging in...')).not.toBeInTheDocument();
    expect(screen.queryByText('Opening fitmacros...')).not.toBeInTheDocument();
  });
});
