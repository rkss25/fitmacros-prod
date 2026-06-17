import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../lib/firebase/auth', () => ({
  completeEmailLinkSignIn: vi.fn(),
  completePendingEmailLinkSignIn: vi.fn(async () => null),
  getPreferredGoogleSignInMethod: vi.fn(() => 'popup'),
  isCurrentEmailSignInLink: vi.fn(() => false),
  observeAuthState: vi.fn(() => vi.fn()),
  resolveGoogleRedirectSignInResult: vi.fn(async () => null),
  sendEmailSignInLink: vi.fn(),
  signInWithFacebook: vi.fn(),
  signInWithGoogle: vi.fn(),
  signOutUser: vi.fn(),
}));

vi.mock('../../lib/firebase/profileRepo', () => ({
  ensureUserProfileBootstrap: vi.fn(async () => ({ profile: null, wasCreated: false })),
}));

vi.mock('../../lib/observability/analytics', () => ({
  clearAnalyticsUserContext: vi.fn(),
  setAnalyticsUserContext: vi.fn(),
  trackEvent: vi.fn(),
}));

vi.mock('../../lib/observability/errorReporter', () => ({
  reportError: vi.fn(),
}));

const adminGetOverview = vi.fn(async () => ({
  ok: true,
  payload: {
    admin: { role: 'owner' },
    system: {
      backendAdminApis: 'enabled',
      adminAuditLogs: 'enabled',
      region: 'us-central1',
      projectId: 'fitmacros-test',
    },
  },
}));
const adminGetAuditLogs = vi.fn(async () => ({
  ok: true,
  payload: {
    logs: [{ id: 'audit-1', action: 'admin.system.overview', summary: 'Admin overview loaded.' }],
  },
}));
const adminGetJobRuns = vi.fn(async () => ({
  ok: true,
  payload: { jobs: [{ id: 'job-1', summary: 'Auto-log reconciliation dry-run.' }] },
}));

vi.mock('./adminApi', () => ({
  adminGetOverview: (...args) => adminGetOverview(...args),
  adminGetAuditLogs: (...args) => adminGetAuditLogs(...args),
  adminGetJobRuns: (...args) => adminGetJobRuns(...args),
}));

import { useAuthStore } from '../../stores/authStore';
import { useBillingStore } from '../../stores/billingStore';
import { useUiStore } from '../../stores/uiStore';
import AdminScreen from './AdminScreen.jsx';

function resetStores(overrides = {}) {
  useAuthStore.setState({
    user: null,
    adminClaims: { admin: false, adminRole: '', adminScopes: {} },
    adminClaimsStatus: 'idle',
    adminPremiumOverrideEnabled: false,
    refreshAdminClaims: vi.fn(async () => ({ admin: false, adminRole: '', adminScopes: {} })),
    setAdminPremiumOverrideEnabled: vi.fn(() => false),
    ...overrides,
  });
  useBillingStore.setState({
    subscription: {
      plan: 'free',
      status: 'free',
      entitlements: {},
    },
    billingReady: true,
    billingLoading: false,
    billingError: '',
    billingConnectionState: 'idle',
  });
  useUiStore.setState({
    activeTab: 'dashboard',
    moreContextScreen: null,
    moreReturnTab: null,
    moreOverlayOpen: false,
    setActiveTab: vi.fn(),
  });
}

describe('AdminScreen', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    resetStores();
  });

  it('shows an admin claim loading state', () => {
    resetStores({ adminClaimsStatus: 'loading' });

    render(React.createElement(AdminScreen));

    expect(screen.getByRole('heading', { name: 'Checking admin access' })).toBeInTheDocument();
  });

  it('blocks users without admin claims', () => {
    resetStores({
      user: { uid: 'user-1', email: 'user@example.com' },
      adminClaimsStatus: 'loaded',
    });

    render(React.createElement(AdminScreen));

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(screen.getByText(/server-issued custom claims/i)).toBeInTheDocument();
  });

  it('renders the redesigned admin control screen for owner admins', async () => {
    resetStores({
      user: { uid: 'owner-1', email: 'owner@example.com' },
      adminClaims: { admin: true, adminRole: 'owner', adminScopes: {} },
      adminClaimsStatus: 'loaded',
      adminPremiumOverrideEnabled: true,
    });

    render(React.createElement(AdminScreen));

    expect(screen.getByRole('heading', { name: 'Admin' })).toBeInTheDocument();
    expect(screen.getByText('Premium Access Control')).toBeInTheDocument();
    expect(screen.getByText('Admin Identity')).toBeInTheDocument();
    expect(screen.getByText('Backend Snapshot')).toBeInTheDocument();
    expect(screen.getByText('How premium access behaves for admins')).toBeInTheDocument();
    expect(screen.getByText('owner@example.com')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getAllByText('Admin overview loaded.').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Auto-log reconciliation dry-run.').length).toBeGreaterThan(0);
    });
  });

  it('refreshes admin claims from the screen action', async () => {
    const refreshAdminClaims = vi.fn(async () => ({ admin: true, adminRole: 'owner', adminScopes: {} }));
    resetStores({
      user: { uid: 'owner-1', email: 'owner@example.com' },
      adminClaims: { admin: true, adminRole: 'owner', adminScopes: {} },
      adminClaimsStatus: 'loaded',
      refreshAdminClaims,
    });

    render(React.createElement(AdminScreen));
    fireEvent.click(screen.getByRole('button', { name: 'Refresh Access' }));

    await waitFor(() => {
      expect(refreshAdminClaims).toHaveBeenCalledWith({ forceRefresh: true });
    });
  });

  it('toggles the premium override from the control card', async () => {
    const setAdminPremiumOverrideEnabled = vi.fn();
    resetStores({
      user: { uid: 'owner-1', email: 'owner@example.com' },
      adminClaims: { admin: true, adminRole: 'owner', adminScopes: {} },
      adminClaimsStatus: 'loaded',
      adminPremiumOverrideEnabled: false,
      setAdminPremiumOverrideEnabled,
    });

    render(React.createElement(AdminScreen));
    await waitFor(() => {
      expect(screen.getAllByText('Admin overview loaded.').length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('switch', { name: /premium access override/i }));

    expect(setAdminPremiumOverrideEnabled).toHaveBeenCalledWith(true);
  });
});
