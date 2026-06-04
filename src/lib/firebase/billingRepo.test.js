import { beforeEach, describe, expect, it, vi } from 'vitest';

const doc = vi.fn((_db, ...segments) => ({ path: segments.join('/') }));
const getDoc = vi.fn();

vi.mock('firebase/firestore/lite', () => ({
  doc,
  getDoc,
}));

vi.mock('./client', () => ({
  db: { app: 'mock-db' },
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
      updatedAt: '2026-06-04T10:00:00.000Z',
      lastSyncedAt: '2026-06-04T10:00:00.000Z',
    });
  });

  it('polls entitlement with getDoc and retries after a failed poll without using onSnapshot', async () => {
    vi.useFakeTimers();
    const onValue = vi.fn();
    const onError = vi.fn();

    getDoc
      .mockRejectedValueOnce(new Error('watch stream unavailable'))
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ active: true, plan: 'premium', status: 'active' }),
      });

    const { observePremiumEntitlement } = await import('./billingRepo');
    const unsubscribe = observePremiumEntitlement('user_123', onValue, onError, {
      pollIntervalMs: 10_000,
      recoveryDelayMs: 5_000,
    });

    await vi.advanceTimersByTimeAsync(0);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onValue).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(5_000);
    expect(onValue).toHaveBeenCalledWith(
      expect.objectContaining({ active: true, plan: 'premium' })
    );
    expect(getDoc).toHaveBeenCalledTimes(2);

    unsubscribe();
    vi.clearAllTimers();
  });
});
