import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import CenteredLoader from './CenteredLoader';

const centeredLoaderCss = readFileSync(resolve(process.cwd(), 'src/components/ui/CenteredLoader.module.css'), 'utf8');
const sharedLoaderCss = readFileSync(resolve(process.cwd(), 'src/components/ui/SharedLoader.module.css'), 'utf8');
const spinnerSource = readFileSync(resolve(process.cwd(), 'src/components/ui/Spinner.jsx'), 'utf8');
const onboardingStepSource = readFileSync(resolve(process.cwd(), 'src/features/profile/onboarding/steps/PersonalizingStep.jsx'), 'utf8');
const onboardingSharedCss = readFileSync(resolve(process.cwd(), 'src/features/profile/onboarding/components/OnboardingShared.module.css'), 'utf8');

describe('CenteredLoader and shared loader variants', () => {
  afterEach(() => {
    cleanup();
  });
  it('renders inline loader with loading role', () => {
    const { getByRole } = render(<CenteredLoader />);
    expect(getByRole('status')).toBeInTheDocument();
  });

  it('uses the smaller accent loader for full-screen startup/login instead of the old brand stack', () => {
    render(<CenteredLoader fullScreen />);

    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(screen.queryByText('fitmacros')).not.toBeInTheDocument();
    expect(screen.queryByText('Preparing fitmacros...')).not.toBeInTheDocument();
    expect(screen.queryByText('Signing you in...')).not.toBeInTheDocument();
    expect(screen.queryByText('Opening fitmacros...')).not.toBeInTheDocument();
  });

  it('ignores owner-provided loading copy so app-level loaders stay text-free', () => {
    render(<CenteredLoader fullScreen message="Logging in..." />);

    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(screen.queryByText('Logging in...')).not.toBeInTheDocument();
  });

  it('keeps one shared loader primitive with login, icon, and onboarding variants', () => {
    expect(sharedLoaderCss).toContain(".loader[data-loader-variant='login']");
    expect(sharedLoaderCss).toContain(".loader[data-loader-variant='icon']");
    expect(sharedLoaderCss).toContain(".loader[data-loader-variant='onboarding']");
    expect(sharedLoaderCss).toContain('var(--loader-size-login, 24px)');
    expect(sharedLoaderCss).toContain('var(--loader-size-icon, 14px)');
    expect(sharedLoaderCss).toContain('var(--loader-size-onboarding, 96px)');
    expect(spinnerSource).toContain("variant=\"icon\"");
    expect(onboardingStepSource).toContain('SharedLoader');
    expect(onboardingStepSource).toContain('variant="onboarding"');
    expect(onboardingSharedCss).not.toContain('onboardingSpin');
  });

  it('keeps loader motion tokenized and reduced-motion safe', () => {
    expect(centeredLoaderCss).toContain('color: var(--color-brand-accent, var(--accent));');
    expect(sharedLoaderCss).toContain('var(--loader-duration-spin, 760ms)');
    expect(sharedLoaderCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(sharedLoaderCss).toContain('animation: none;');
    expect(sharedLoaderCss).not.toMatch(/centered-loader-bounce|translateY/i);
  });
});
