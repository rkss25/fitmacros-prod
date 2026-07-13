import { beforeEach, describe, expect, it, vi } from 'vitest';

const doc = vi.fn((_db, ...segments) => ({ path: segments.join('/') }));
const getDoc = vi.fn();

vi.mock('firebase/firestore/lite', () => ({
  doc,
  getDoc,
}));

vi.mock('./client', () => ({
  db: { app: 'mock-db' },
  auth: { currentUser: { getIdToken: vi.fn(() => Promise.resolve('token')) } },
}));

describe('billingRepo', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it('reads and normalizes the premium entitlement without opening a Firestore watch listener', async () => {
    getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({
        active: true,
        plan: 'premium',
        status: 'active',
        entitlements: { unlimitedHistory: true },
        source: 'backend',
        provider: 'paddle',
        billingProvider: 'paddle',
        paddleCustomerId: 'ctm_123',
        paddleSubscriptionId: 'sub_123',
        paddlePriceId: 'pri_monthly',
        billingInterval: 'monthly',
        updatedAt: '2026-06-04T10:00:00.000Z',
      }),
    });

    const { getPremiumEntitlement } = await import('./billingRepo');
    const entitlement = await getPremiumEntitlement('user_123');

    expect(doc).toHaveBeenCalledWith(
      { app: 'mock-db' },
      'users',
      'user_123',
      'entitlements',
      'premium'
    );
    expect(getDoc).toHaveBeenCalledWith({
      path: 'users/user_123/entitlements/premium',
    });
    expect(entitlement).toEqual({
      active: true,
      plan: 'premium',
      status: 'active',
      entitlements: { unlimitedHistory: true },
      source: 'backend',
      provider: 'paddle',
      billingProvider: 'paddle',
      paddleCustomerId: 'ctm_123',
      paddleSubscriptionId: 'sub_123',
      paddlePriceId: 'pri_monthly',
      revenueCatAppUserId: null,
      revenueCatOriginalAppUserId: null,
      revenueCatEventId: null,
      revenueCatEventType: null,
      revenueCatEnvironment: null,
      revenueCatStore: null,
      revenueCatProductId: null,
      revenueCatTransactionId: null,
      revenueCatOriginalTransactionId: null,
      billingInterval: 'monthly',
      accessPlan: 'premium',
      accessStatus: 'active',
      trialUsed: false,
      trialEligible: false,
      checkoutMode: null,
      accessDecisionSource: null,
      reconcileReason: null,
      lastReconcileStatus: null,
      updatedAt: '2026-06-04T10:00:00.000Z',
      lastSyncedAt: '2026-06-04T10:00:00.000Z',
      lastPaddleSyncAt: null,
      lastRevenueCatSyncAt: null,
    });
  });

  it('polls entitlement with getDoc and lets the operation runner recover without using onSnapshot', async () => {
    vi.useFakeTimers();
    const onValue = vi.fn();
    const onError = vi.fn();

    getDoc
      .mockRejectedValueOnce(new Error('watch stream unavailable'))
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ active: true, plan: 'premium', status: 'active', provider: 'paddle' }),
      });

    const { observePremiumEntitlement } = await import('./billingRepo');
    const unsubscribe = observePremiumEntitlement('user_123', onValue, onError, {
      pollIntervalMs: 10_000,
      recoveryDelayMs: 5_000,
    });

    await vi.advanceTimersByTimeAsync(0);
    await Promise.resolve();

    expect(onError).not.toHaveBeenCalled();
    expect(onValue).toHaveBeenCalledWith(
      expect.objectContaining({ active: true, plan: 'premium' })
    );
    expect(getDoc).toHaveBeenCalledTimes(2);

    unsubscribe();
    vi.clearAllTimers();
  });

  it('does not keep polling entitlement after a successful default read', async () => {
    vi.useFakeTimers();
    const onValue = vi.fn();
    const onError = vi.fn();

    getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ active: true, plan: 'premium', status: 'active', provider: 'paddle' }),
    });

    const { observePremiumEntitlement } = await import('./billingRepo');
    const unsubscribe = observePremiumEntitlement('user_123', onValue, onError);

    await vi.advanceTimersByTimeAsync(0);
    await Promise.resolve();

    expect(onError).not.toHaveBeenCalled();
    expect(onValue).toHaveBeenCalledTimes(1);
    expect(getDoc).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(5 * 60 * 1000);
    await Promise.resolve();

    expect(onValue).toHaveBeenCalledTimes(1);
    expect(getDoc).toHaveBeenCalledTimes(1);

    unsubscribe();
    vi.clearAllTimers();
  });

  it('keeps optional polling available when an interval is explicitly provided', async () => {
    vi.useFakeTimers();
    const onValue = vi.fn();
    const onError = vi.fn();

    getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ active: true, plan: 'premium', status: 'active', provider: 'paddle' }),
    });

    const { observePremiumEntitlement } = await import('./billingRepo');
    const unsubscribe = observePremiumEntitlement('user_123', onValue, onError, {
      pollIntervalMs: 10_000,
    });

    await vi.advanceTimersByTimeAsync(0);
    await Promise.resolve();

    expect(onError).not.toHaveBeenCalled();
    expect(onValue).toHaveBeenCalledTimes(1);
    expect(getDoc).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(10_000);
    await Promise.resolve();

    expect(onValue).toHaveBeenCalledTimes(2);
    expect(getDoc).toHaveBeenCalledTimes(2);

    unsubscribe();
    vi.clearAllTimers();
  });

});
