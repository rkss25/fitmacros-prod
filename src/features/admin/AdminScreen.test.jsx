import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../lib/firebase/auth', () => ({
  completeEmailLinkSignIn: vi.fn(),
  completePendingEmailLinkSignIn: vi.fn(async () => null),
  getPendingEmailLinkEmail: vi.fn(() => ''),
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

const adminGetOverviewSummary = vi.fn(async () => ({
  ok: true,
  payload: {
    admin: { role: 'owner' },
    system: {
      backendAdminApis: 'enabled',
      adminAuditLogs: 'enabled',
      adminJobRuns: 'enabled',
      paddleBilling: 'enabled',
      autoLogMaintenance: 'enabled',
      region: 'us-central1',
      projectId: 'fitmacros-test',
    },
    metrics: {
      summary: {
        totalUsers: 12,
        activeUsers: 5,
        newUsers7d: 3,
        freeUsers: 10,
        premiumUsers: 2,
        conversionRate: 16.7,
        activationRate: 75,
        activeRate: 41.7,
      },
    },
  },
}));
const adminGetDailyUserMovement = vi.fn(async () => ({
  ok: true,
  payload: {
    metrics: {
      summary: {
        rangeNewUsers: 6,
        rangeNewFreeUsers: 4,
        rangePremiumStarts: 2,
        rangePremiumEnds: 1,
        averageDailyNewUsers: 2,
        averageDailyNewFreeUsers: 1.3,
        averageDailyPremiumStarts: 0.7,
        averageDailyPremiumEnds: 0.3,
      },
      trends: {
        newUsers: {
          7: [
            { label: 'Jun 11', value: 2 },
            { label: 'Jun 12', value: 1 },
            { label: 'Jun 13', value: 3 },
          ],
        },
        newFreeUsers: {
          7: [
            { label: 'Jun 11', value: 1 },
            { label: 'Jun 12', value: 1 },
            { label: 'Jun 13', value: 2 },
          ],
        },
        premiumStarts: {
          7: [
            { label: 'Jun 11', value: 1 },
            { label: 'Jun 12', value: 0 },
            { label: 'Jun 13', value: 1 },
          ],
        },
        premiumEnds: {
          7: [
            { label: 'Jun 11', value: 0 },
            { label: 'Jun 12', value: 0 },
            { label: 'Jun 13', value: 1 },
          ],
        },
      },
    },
  },
}));
const adminGetServerJobsOverview = vi.fn(async () => ({
  ok: true,
  payload: {
    jobs: {
      autoBackfill: {
        label: 'Auto-log Backfill',
        description: 'Creates due server-owned recurring meal logs for eligible Premium users.',
        schedule: 'every 30 minutes',
        running: false,
        status: 'ready',
        due: 3,
        dueSchedules: 3,
        lastRunAt: '2026-06-18T05:00:00.000Z',
        failures: 0,
      },
    },
  },
}));
const adminGetJobRuns = vi.fn(async () => ({
  ok: true,
  payload: {
    jobs: [{
      id: 'job-1',
      type: 'auto_backfill',
      mode: 'dry_run',
      status: 'completed',
      summary: 'Auto-log reconciliation dry-run.',
      remarks: '',
      createdAt: '2026-06-18T05:00:00.000Z',
      resultSummary: { dueSchedules: 3, schedulesChecked: 3, missingEntries: 2, existingEntries: 1, createdEntries: 0, skippedDeleted: 0, durationMs: 1200 },
    }, {
      id: 'job-2',
      type: 'auto_backfill',
      mode: 'execute',
      status: 'failed',
      summary: 'Auto-backfill failed.',
      remarks: '1 failure: Firestore write failed: Missing or insufficient permissions. Retry scheduled after 15 minutes.',
      createdAt: '2026-06-18T05:10:00.000Z',
      resultSummary: { dueSchedules: 1, schedulesChecked: 1, missingEntries: 0, existingEntries: 0, createdEntries: 0, skippedDeleted: 0, failures: 1, durationMs: 4100 },
    }],
  },
}));
const adminPreviewServerJob = vi.fn(async () => ({
  ok: true,
  payload: {
    jobs: {
      autoBackfill: {
        label: 'Auto-log Backfill',
        description: 'Creates due server-owned recurring meal logs for eligible Premium users.',
        schedule: 'every 30 minutes',
        running: false,
        status: 'ready',
        due: 3,
        lastRunAt: '2026-06-18T05:00:00.000Z',
        failures: 0,
      },
    },
    job: { mode: 'dry_run', status: 'completed' },
  },
}));
const adminRunServerJob = vi.fn(async () => ({
  ok: true,
  payload: {
    jobs: {
      autoBackfill: {
        label: 'Auto-log Backfill',
        description: 'Creates due server-owned recurring meal logs for eligible Premium users.',
        schedule: 'every 30 minutes',
        running: false,
        status: 'ready',
        due: 0,
        lastRunAt: '2026-06-18T05:10:00.000Z',
        failures: 0,
      },
    },
    job: { mode: 'execute', status: 'completed' },
  },
}));
const adminRebuildMetricsAggregates = vi.fn(async () => ({
  ok: true,
  payload: { summary: { totalUsers: 12, premiumUsers: 2, activeUsers: 5 } },
}));

vi.mock('./adminApi', () => ({
  adminGetOverviewSummary: (...args) => adminGetOverviewSummary(...args),
  adminGetDailyUserMovement: (...args) => adminGetDailyUserMovement(...args),
  adminGetServerJobsOverview: (...args) => adminGetServerJobsOverview(...args),
  adminGetJobRuns: (...args) => adminGetJobRuns(...args),
  adminPreviewServerJob: (...args) => adminPreviewServerJob(...args),
  adminRunServerJob: (...args) => adminRunServerJob(...args),
  adminRebuildMetricsAggregates: (...args) => adminRebuildMetricsAggregates(...args),
}));

vi.mock('../profile/OnboardingFlowScreen', () => ({
  default: ({ adminSimulationMode, onAdminSimulationExit }) => (
    <div role="main" aria-label="Onboarding simulator flow">
      <span>Onboarding simulator mode: {adminSimulationMode}</span>
      <button type="button" onClick={() => onAdminSimulationExit?.({ saved: adminSimulationMode === 'save' })}>
        Exit simulator
      </button>
    </div>
  ),
}));

vi.mock('../profile/onboarding/adminOnboardingSimulation', () => ({
  ADMIN_ONBOARDING_SIMULATION_MODES: {
    PREVIEW: 'preview',
    SAVE: 'save',
  },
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
    setAdminPlanSimulationMode: vi.fn(() => 'actual'),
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
    window.sessionStorage.clear();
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
      adminPlanSimulationMode: 'premium',
      adminPremiumOverrideEnabled: true,
    });

    render(React.createElement(AdminScreen));

    expect(screen.getByRole('main', { name: 'Admin' })).toBeInTheDocument();
    expect(screen.getByText('Daily User Movement')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Server Jobs' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'User KPIs' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Growth KPIs' })).toBeInTheDocument();
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('Active Users (7d)')).toBeInTheDocument();
    expect(screen.getByText('New Users (7d)')).toBeInTheDocument();
    expect(screen.queryByText('Activation Rate')).not.toBeInTheDocument();
    expect(screen.queryByText('Active Rate (7d)')).not.toBeInTheDocument();
    expect(screen.getByText('Premium Starts (7d)')).toBeInTheDocument();
    expect(screen.getByText('Premium Ends (7d)')).toBeInTheDocument();
    expect(screen.getByText('Avg New')).toBeInTheDocument();
    expect(screen.getByText('Avg Free')).toBeInTheDocument();
    expect(screen.getByText('Avg PremStart')).toBeInTheDocument();
    expect(screen.getByText('Avg PremEnd')).toBeInTheDocument();
    expect(screen.getByText(/System Health/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Premium' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose custom range' })).toBeInTheDocument();
    expect(screen.getAllByText('New Users').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Admin' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Onboarding Simulator' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Initiate' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: "Don't Save" })).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => {
      expect(screen.getAllByText('Online').length).toBeGreaterThanOrEqual(4);
      expect(screen.getByText('Description')).toBeInTheDocument();
      expect(screen.getByText('Creates due server-owned recurring meal logs for eligible Premium users. The schedule runs every 30 minutes.')).toBeInTheDocument();
      expect(screen.queryByText('Schedule')).not.toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Logs' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Download job logs CSV/i })).toBeInTheDocument();
      expect(screen.getByText('When (Local)')).toBeInTheDocument();
      expect(screen.getByText('Remarks')).toBeInTheDocument();
      expect(screen.getByText(/Firestore write failed: Missing or insufficient permissions/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Rebuild metrics' })).toBeInTheDocument();
      expect(screen.getAllByText('dry_run').length).toBeGreaterThan(0);
    });
  });

  it('lazy caches selected server job logs without refreshing repeatedly', async () => {
    resetStores({
      user: { uid: 'owner-1', email: 'owner@example.com' },
      adminClaims: { admin: true, adminRole: 'owner', adminScopes: {} },
      adminClaimsStatus: 'loaded',
    });

    render(React.createElement(AdminScreen));

    await waitFor(() => {
      expect(screen.getByLabelText('Server job')).toBeInTheDocument();
    });

    const jobSelect = screen.getByLabelText('Server job');
    const overviewCalls = adminGetServerJobsOverview.mock.calls.length;
    const jobRunCalls = adminGetJobRuns.mock.calls.length;

    fireEvent.change(jobSelect, { target: { value: 'premiumBillingReconciliation' } });

    await waitFor(() => {
      expect(adminGetJobRuns).toHaveBeenCalledTimes(jobRunCalls + 1);
    });
    expect(adminGetServerJobsOverview).toHaveBeenCalledTimes(overviewCalls);
    expect(adminGetJobRuns.mock.calls.at(-1)?.[0]).toEqual({ type: 'premium_billing_reconciliation', limit: 10 });

    const callsAfterPremiumFetch = adminGetJobRuns.mock.calls.length;

    fireEvent.change(jobSelect, { target: { value: 'autoBackfill' } });
    expect(adminGetJobRuns).toHaveBeenCalledTimes(callsAfterPremiumFetch);
    expect(adminGetServerJobsOverview).toHaveBeenCalledTimes(overviewCalls);

    fireEvent.change(jobSelect, { target: { value: 'premiumBillingReconciliation' } });
    expect(adminGetJobRuns).toHaveBeenCalledTimes(callsAfterPremiumFetch);
    expect(adminGetServerJobsOverview).toHaveBeenCalledTimes(overviewCalls);
  });


  it('runs the selected server job without refreshing all job overview data again', async () => {
    resetStores({
      user: { uid: 'owner-1', email: 'owner@example.com' },
      adminClaims: { admin: true, adminRole: 'owner', adminScopes: {} },
      adminClaimsStatus: 'loaded',
    });

    render(React.createElement(AdminScreen));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Dry Run' })).toBeInTheDocument();
    });
    const overviewCalls = adminGetServerJobsOverview.mock.calls.length;

    fireEvent.click(screen.getByRole('button', { name: 'Dry Run' }));

    await waitFor(() => {
      expect(adminPreviewServerJob).toHaveBeenCalledWith('autoBackfill');
    });
    expect(adminGetServerJobsOverview).toHaveBeenCalledTimes(overviewCalls);
    expect(adminGetJobRuns.mock.calls.at(-1)?.[0]).toEqual({ type: 'auto_backfill', limit: 48 });
  });


  it('refreshes user trends from the chart action', async () => {
    resetStores({
      user: { uid: 'owner-1', email: 'owner@example.com' },
      adminClaims: { admin: true, adminRole: 'owner', adminScopes: {} },
      adminClaimsStatus: 'loaded',
    });

    render(React.createElement(AdminScreen));
    await waitFor(() => {
      expect(adminGetDailyUserMovement).toHaveBeenCalled();
    });
    const callCount = adminGetDailyUserMovement.mock.calls.length;

    fireEvent.click(screen.getByRole('button', { name: 'Refresh daily user movement' }));

    await waitFor(() => {
      expect(adminGetDailyUserMovement.mock.calls.length).toBeGreaterThan(callCount);
    });
  });

  it('runs the admin metrics rebuild action from overview', async () => {
    resetStores({
      user: { uid: 'owner-1', email: 'owner@example.com' },
      adminClaims: { admin: true, adminRole: 'owner', adminScopes: {} },
      adminClaimsStatus: 'loaded',
    });

    render(React.createElement(AdminScreen));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Rebuild metrics' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Rebuild metrics' }));

    expect(screen.getByRole('button', { name: 'Cancel rebuild metrics' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm rebuild metrics' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm rebuild metrics' }));

    await waitFor(() => {
      expect(adminRebuildMetricsAggregates).toHaveBeenCalledTimes(1);
    });
  });


  it('launches the onboarding simulator with the selected save mode', async () => {
    resetStores({
      user: { uid: 'owner-1', email: 'owner@example.com' },
      adminClaims: { admin: true, adminRole: 'owner', adminScopes: {} },
      adminClaimsStatus: 'loaded',
    });

    render(React.createElement(AdminScreen));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Onboarding Simulator' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    fireEvent.click(screen.getByRole('button', { name: 'Initiate' }));

    expect(screen.getByRole('button', { name: 'Exit onboarding simulator' })).toBeInTheDocument();
    expect(screen.getByRole('main', { name: 'Onboarding simulator flow' })).toBeInTheDocument();
    expect(screen.getByText('Onboarding simulator mode: save')).toBeInTheDocument();
  });

  it('changes the admin plan simulator from the overview section', async () => {
    const setAdminPlanSimulationMode = vi.fn();
    resetStores({
      user: { uid: 'owner-1', email: 'owner@example.com' },
      adminClaims: { admin: true, adminRole: 'owner', adminScopes: {} },
      adminClaimsStatus: 'loaded',
      adminPlanSimulationMode: 'actual',
      adminPremiumOverrideEnabled: false,
      setAdminPlanSimulationMode,
    });

    render(React.createElement(AdminScreen));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Server Jobs' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Premium' }));

    expect(setAdminPlanSimulationMode).toHaveBeenCalledWith('premium');
  });
});
