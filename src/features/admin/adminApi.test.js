import { afterEach, describe, expect, it, vi } from 'vitest';

const getIdToken = vi.fn(async () => 'token-1');

vi.mock('../../lib/firebase/client', () => ({
  auth: { currentUser: { getIdToken } },
  appRuntimeConfig: {
    firebase: {
      functionsRegion: 'us-central1',
      config: { projectId: 'fitmacros-test' },
      useEmulators: false,
      emulatorHost: '127.0.0.1',
      functionsEmulatorPort: 5001,
    },
  },
}));

const { adminGetOverviewSummary, adminGetDailyUserMovement, adminGetAutoBackfillOverview, adminGetAuditLogs, adminGetJobRuns, adminPreviewServerJob, adminRunServerJob, adminRebuildMetricsAggregates, adminApiInternals } = await import('./adminApi');

describe('adminApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('builds production function URLs from runtime config', () => {
    expect(adminApiInternals.getFunctionsHttpUrl('adminGetOverviewSummary')).toBe(
      'https://us-central1-fitmacros-test.cloudfunctions.net/adminGetOverviewSummary'
    );
  });

  it('posts admin requests with the current user token', async () => {
    global.fetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ admin: { role: 'owner' } }),
    }));

    await expect(adminGetOverviewSummary()).resolves.toEqual({
      ok: true,
      payload: { admin: { role: 'owner' } },
    });

    expect(getIdToken).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith(
      'https://us-central1-fitmacros-test.cloudfunctions.net/adminGetOverviewSummary',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer token-1' }),
      })
    );
  });


  it('posts section-scoped admin requests to separate endpoints', async () => {
    global.fetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ ok: true }),
    }));

    await adminGetDailyUserMovement({ range: '7' });
    await adminGetAutoBackfillOverview();
    await adminRebuildMetricsAggregates();

    expect(global.fetch).toHaveBeenNthCalledWith(
      1,
      'https://us-central1-fitmacros-test.cloudfunctions.net/adminGetDailyUserMovement',
      expect.objectContaining({ method: 'POST' })
    );
    expect(global.fetch).toHaveBeenNthCalledWith(
      2,
      'https://us-central1-fitmacros-test.cloudfunctions.net/adminGetAutoBackfillOverview',
      expect.objectContaining({ method: 'POST' })
    );
    expect(global.fetch).toHaveBeenNthCalledWith(
      3,
      'https://us-central1-fitmacros-test.cloudfunctions.net/adminRebuildMetricsAggregates',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('posts server job admin requests with selected job options', async () => {
    global.fetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ ok: true }),
    }));

    await adminGetJobRuns({ type: 'premium_billing_reconciliation', limit: 10 });
    await adminPreviewServerJob('templateAccessReconciliation');
    await adminRunServerJob('premiumBillingReconciliation');

    expect(global.fetch).toHaveBeenNthCalledWith(
      1,
      'https://us-central1-fitmacros-test.cloudfunctions.net/adminGetJobRuns',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ type: 'premium_billing_reconciliation', limit: 10 }),
      })
    );
    expect(global.fetch).toHaveBeenNthCalledWith(
      2,
      'https://us-central1-fitmacros-test.cloudfunctions.net/adminPreviewServerJob',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ jobKey: 'templateAccessReconciliation' }),
      })
    );
    expect(global.fetch).toHaveBeenNthCalledWith(
      3,
      'https://us-central1-fitmacros-test.cloudfunctions.net/adminRunServerJob',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ jobKey: 'premiumBillingReconciliation' }),
      })
    );
  });


  it('returns server errors without throwing', async () => {
    global.fetch = vi.fn(async () => ({
      ok: false,
      json: async () => ({ error: 'Admin access is required.', code: 'admin_access_denied' }),
    }));

    await expect(adminGetAuditLogs()).resolves.toEqual({
      ok: false,
      error: 'Admin access is required.',
      code: 'admin_access_denied',
    });
  });
});
