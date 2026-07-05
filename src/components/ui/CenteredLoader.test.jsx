import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import CenteredLoader from './CenteredLoader';

const centeredLoaderSource = readFileSync(resolve(process.cwd(), 'src/components/ui/CenteredLoader.jsx'), 'utf8');
const centeredLoaderCss = readFileSync(resolve(process.cwd(), 'src/components/ui/CenteredLoader.module.css'), 'utf8');
const spinnerCss = readFileSync(resolve(process.cwd(), 'src/components/ui/Spinner.module.css'), 'utf8');

describe('CenteredLoader', () => {
  it('renders inline loader with loading role', () => {
    const { getByRole } = render(<CenteredLoader />);
    expect(getByRole('status')).toBeInTheDocument();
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

  it('keeps the branded loading screen and replaces only the old dots with the shared spinner', () => {
    expect(centeredLoaderSource).toContain("import Spinner from './Spinner'");
    expect(centeredLoaderSource).toContain('<FitmacrosBrand');
    expect(centeredLoaderSource).toContain('loaderWordmark');
    expect(centeredLoaderSource).toContain('<CenteredLoaderSpinner');
    expect(centeredLoaderSource).not.toMatch(/LoadingDots|dotFirst|dotSecond|dotThird|dotsWrap/);
    expect(centeredLoaderCss).toContain('loaderSpinner');
    expect(centeredLoaderCss).not.toMatch(/centered-loader-pulse|centered-loader-bounce|dotsWrap|\.dot\b|translateY/i);
    expect(spinnerCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(spinnerCss).toContain('animation: none;');
  });

});
