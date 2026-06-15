import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mock recharts to avoid SVG rendering issues in jsdom
vi.mock('recharts', () => ({
  AreaChart: () => React.createElement('div', { 'data-testid': 'area-chart' }),
  Area: () => null,
  CartesianGrid: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
}));

vi.mock('../../lib/firebase/googleAuthFlow', () => ({
  getBlockedGoogleAuthBrowserGuidance: vi.fn(() => ''),
  shouldBlockGoogleAuthInCurrentBrowser: vi.fn(() => false),
}));

vi.mock('../../lib/firebase/auth', () => ({
  getPendingEmailSignInAddress: vi.fn(() => ''),
  isEmailSignInLinkInCurrentUrl: vi.fn(() => false),
}));

const { default: LoginScreen } = await import('./LoginScreen');

describe('LoginScreen', () => {
  const defaultProps = {
    loading: false,
    loadingProvider: '',
    onGoogleLogin: vi.fn(),
    onFacebookLogin: vi.fn(),
    onSendEmailLoginLink: vi.fn(() => Promise.resolve({ email: 'test@example.com' })),
    onCompleteEmailLoginLink: vi.fn(() => Promise.resolve({ user: { uid: 'user-1' } })),
    onNavigate: vi.fn(),
    authError: '',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the simplified sign-in heading and provider buttons', () => {
    render(React.createElement(LoginScreen, defaultProps));

    expect(screen.getByText('Welcome back.')).toBeInTheDocument();
    expect(screen.getByText('Continue with Google')).toBeInTheDocument();
    expect(screen.getByText('Continue with Facebook')).toBeInTheDocument();
    expect(screen.getByText('Continue with email')).toBeInTheDocument();
  });

  it('calls Google login when the Google button is clicked', () => {
    render(React.createElement(LoginScreen, defaultProps));

    fireEvent.click(screen.getByText('Continue with Google'));
    expect(defaultProps.onGoogleLogin).toHaveBeenCalledTimes(1);
  });

  it('calls Facebook login when the Facebook button is clicked', () => {
    render(React.createElement(LoginScreen, defaultProps));

    fireEvent.click(screen.getByText('Continue with Facebook'));
    expect(defaultProps.onFacebookLogin).toHaveBeenCalledTimes(1);
  });

  it('shows Google loading state when Google sign-in is active', () => {
    render(React.createElement(LoginScreen, { ...defaultProps, loading: true, loadingProvider: 'google' }));

    expect(screen.getByText('Connecting…')).toBeInTheDocument();
  });

  it('opens email form and sends a magic link', async () => {
    render(React.createElement(LoginScreen, defaultProps));

    fireEvent.click(screen.getByText('Continue with email'));
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.click(screen.getByText('Send sign-in link'));

    await waitFor(() => {
      expect(defaultProps.onSendEmailLoginLink).toHaveBeenCalledWith('test@example.com');
    });
    expect(await screen.findByText('Check test@example.com for your secure sign-in link.')).toBeInTheDocument();
  });

  it('displays auth error when provided', () => {
    render(
      React.createElement(LoginScreen, {
        ...defaultProps,
        authError: 'Unable to sign in with Google right now.',
      })
    );

    expect(
      screen.getByText('Unable to sign in with Google right now.')
    ).toBeInTheDocument();
  });

  it('does not display error notice when authError is empty', () => {
    render(React.createElement(LoginScreen, defaultProps));

    expect(
      screen.queryByText('Unable to sign in with Google right now.')
    ).not.toBeInTheDocument();
  });

  it('renders terms and privacy links', () => {
    render(React.createElement(LoginScreen, defaultProps));

    expect(screen.getByText('Terms')).toBeInTheDocument();
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
  });

  it('navigates when terms link is clicked', () => {
    render(React.createElement(LoginScreen, defaultProps));

    fireEvent.click(screen.getByText('Terms'));
    expect(defaultProps.onNavigate).toHaveBeenCalledWith('/terms');
  });

  it('keeps the sign-in page minimal without marketing content', () => {
    render(React.createElement(LoginScreen, defaultProps));

    expect(screen.getByText('Sign in to continue tracking with fitmacros.')).toBeInTheDocument();
    expect(screen.queryByText('Macro tracking, simplified')).not.toBeInTheDocument();
    expect(screen.queryByText('Why fitmacros')).not.toBeInTheDocument();
    expect(screen.queryByText('See pricing')).not.toBeInTheDocument();
  });
});
