import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';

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

vi.mock('../../lib/pwa/isPwaContext', () => ({
  getIsCapacitorNativeContext: vi.fn(() => false),
}));

const { getIsCapacitorNativeContext } = await import('../../lib/pwa/isPwaContext');
const { default: LoginScreen } = await import('./LoginScreen');

describe('LoginScreen', () => {
  const defaultProps = {
    loading: false,
    onLogin: vi.fn(),
    onNavigate: vi.fn(),
    onFacebookLogin: vi.fn(),
    onEmailLogin: vi.fn(),
    authError: '',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    getIsCapacitorNativeContext.mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it('renders the simplified sign-in heading and Google button', () => {
    render(React.createElement(LoginScreen, defaultProps));

    expect(screen.getByText('Sign in to continue')).toBeInTheDocument();
    expect(screen.getByText('Continue with Google')).toBeInTheDocument();
    expect(screen.getByText('Continue with Facebook')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeRequired();
    expect(screen.getByText('Continue with email')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Sign in to continue' })).toBeInTheDocument();
  });

  it('calls onLogin when the Google button is clicked', () => {
    render(React.createElement(LoginScreen, defaultProps));

    fireEvent.click(screen.getByText('Continue with Google'));
    expect(defaultProps.onLogin).toHaveBeenCalledTimes(1);
  });

  it('calls onFacebookLogin when the Facebook button is clicked', () => {
    render(React.createElement(LoginScreen, defaultProps));

    fireEvent.click(screen.getByText('Continue with Facebook'));
    expect(defaultProps.onFacebookLogin).toHaveBeenCalledTimes(1);
  });



  it('keeps unverified Facebook and email sign-in disabled inside the native app', () => {
    getIsCapacitorNativeContext.mockReturnValue(true);
    render(React.createElement(LoginScreen, defaultProps));

    expect(screen.getByText('Continue with Google')).toBeInTheDocument();
    expect(screen.getByText('Facebook coming soon on app').closest('button')).toBeDisabled();
    expect(screen.getByText('Email coming soon on app').closest('button')).toBeDisabled();
    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(
      screen.getByText('Email magic links are not ready in the mobile app yet. Continue with Google for native access.')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText('Facebook coming soon on app'));
    fireEvent.click(screen.getByText('Email coming soon on app'));

    expect(defaultProps.onFacebookLogin).not.toHaveBeenCalled();
    expect(defaultProps.onEmailLogin).not.toHaveBeenCalled();
  });

  it('calls onEmailLogin with the entered email when email continue is clicked', () => {
    render(React.createElement(LoginScreen, defaultProps));

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: ' user@example.com ' },
    });
    fireEvent.click(screen.getByText('Continue with email'));

    expect(defaultProps.onEmailLogin).toHaveBeenCalledWith('user@example.com');
  });

  it('uses the shared required email field for browser form validation', () => {
    render(React.createElement(LoginScreen, defaultProps));

    const emailField = screen.getByLabelText('Email');
    expect(emailField).toBeRequired();
    expect(emailField).toHaveAttribute('type', 'email');
    expect(emailField).not.toHaveAttribute('placeholder');
    expect(screen.getByText('Continue with email').closest('button')).not.toBeDisabled();
  });

  it('shows loading state when loading is true', () => {
    render(React.createElement(LoginScreen, { ...defaultProps, loading: true }));

    expect(screen.getByText('Connecting…')).toBeInTheDocument();
  });

  it('disables button when loading', () => {
    render(React.createElement(LoginScreen, { ...defaultProps, loading: true }));

    const button = screen.getByText('Connecting…').closest('button');
    expect(button).toBeDisabled();
  });

  it('shows Facebook loading state and disables other sign-in actions', () => {
    render(React.createElement(LoginScreen, { ...defaultProps, facebookLoading: true }));

    expect(screen.getByText('Connecting…')).toBeInTheDocument();
    expect(screen.getByText('Continue with Google').closest('button')).toBeDisabled();
    expect(screen.getByText('Continue with email').closest('button')).toBeDisabled();
  });


  it('starts a 2-minute resend cooldown after sending an email link', () => {
    render(React.createElement(LoginScreen, {
      ...defaultProps,
      emailLinkStatus: 'sent',
      emailLinkEmail: 'user@example.com',
    }));

    expect(screen.getByText('Resend email in 2:00')).toBeInTheDocument();
    expect(
      screen.getByText('Check user@example.com for the sign-in link. It may take up to 2 minutes to arrive.')
    ).toBeInTheDocument();
    expect(screen.getByText('Resend email in 2:00').closest('button')).toBeDisabled();
  });

  it('allows resend after the 2-minute cooldown expires', () => {
    vi.useFakeTimers();
    render(React.createElement(LoginScreen, {
      ...defaultProps,
      emailLinkStatus: 'sent',
      emailLinkEmail: 'user@example.com',
    }));

    act(() => {
      vi.advanceTimersByTime(120000);
    });

    expect(screen.getByText('Resend email')).toBeInTheDocument();
    expect(screen.getByText('Resend email').closest('button')).not.toBeDisabled();
  });

  it('resets resend cooldown when the email address changes', () => {
    render(React.createElement(LoginScreen, {
      ...defaultProps,
      emailLinkStatus: 'sent',
      emailLinkEmail: 'user@example.com',
    }));

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'other@example.com' },
    });

    expect(screen.getByText('Continue with email')).toBeInTheDocument();
    expect(screen.getByText('Continue with email').closest('button')).not.toBeDisabled();
    expect(
      screen.queryByText('Check user@example.com for the sign-in link. It may take up to 2 minutes to arrive.')
    ).not.toBeInTheDocument();
  });

  it('shows backend email-link retry countdown for the same email and allows a different email', () => {
    render(React.createElement(LoginScreen, {
      ...defaultProps,
      emailLinkStatus: 'failed',
      emailLinkEmail: 'user@example.com',
      emailLinkRetryAfterSeconds: 120,
      authError: 'Please wait 2:00 before requesting another email sign-in link.',
    }));

    expect(screen.getByText('Try again in 2:00')).toBeInTheDocument();
    expect(screen.getByText('Try again in 2:00').closest('button')).toBeDisabled();
    expect(
      screen.getByText('Please wait 2:00 before requesting another sign-in link for user@example.com.')
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'other@example.com' },
    });

    expect(screen.getByText('Continue with email')).toBeInTheDocument();
    expect(screen.getByText('Continue with email').closest('button')).not.toBeDisabled();
    expect(
      screen.queryByText('Please wait 2:00 before requesting another email sign-in link.')
    ).not.toBeInTheDocument();
  });

  it('shows email-link completion state when the returning link needs the email address', () => {
    render(React.createElement(LoginScreen, {
      ...defaultProps,
      emailLinkStatus: 'needs_email',
    }));

    expect(screen.getByText('Finish sign-in')).toBeInTheDocument();
    expect(screen.getByText('Enter the same email address to finish sign-in.')).toBeInTheDocument();
  });

  it('disables other sign-in actions while email link sign-in is sending', () => {
    render(React.createElement(LoginScreen, {
      ...defaultProps,
      emailLinkStatus: 'sending',
    }));

    expect(screen.getByText('Sending…')).toBeInTheDocument();
    expect(screen.getByText('Continue with Google').closest('button')).toBeDisabled();
    expect(screen.getByText('Continue with Facebook').closest('button')).toBeDisabled();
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

    expect(screen.getByText('Access your account and keep tracking with fitmacros.')).toBeInTheDocument();
    expect(screen.getByText('Continue with Facebook')).toBeInTheDocument();
    expect(screen.getByText('Continue with email')).toBeInTheDocument();
    expect(screen.getByText('Connect with us')).toBeInTheDocument();
    expect(screen.queryByText('Macro tracking, simplified')).not.toBeInTheDocument();
    expect(screen.queryByText('Why fitmacros')).not.toBeInTheDocument();
    expect(screen.queryByText('See pricing')).not.toBeInTheDocument();
  });
});
