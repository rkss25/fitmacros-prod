import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import CenteredLoader from './CenteredLoader';

describe('CenteredLoader', () => {
  it('renders inline loader with loading role', () => {
    render(<CenteredLoader />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders full-screen loader with branded title and neutral default copy', () => {
    render(<CenteredLoader fullScreen />);

    expect(screen.getByText('fitmacros')).toBeInTheDocument();
    expect(screen.getByText('Preparing fitmacros...')).toBeInTheDocument();
  });

  it('renders one fixed full-screen message passed by the owner', () => {
    render(<CenteredLoader fullScreen message="Logging in..." />);

    expect(screen.getByText('Logging in...')).toBeInTheDocument();
    expect(screen.queryByText('Opening fitmacros...')).not.toBeInTheDocument();
  });

  it('uses the first legacy messages entry without rotating through later entries', () => {
    render(
      <CenteredLoader
        fullScreen
        messages={['Logging in...', 'Opening fitmacros...']}
      />
    );

    expect(screen.getByText('Logging in...')).toBeInTheDocument();
    expect(screen.queryByText('Opening fitmacros...')).not.toBeInTheDocument();
  });
});
