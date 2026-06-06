import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../observability/logger', () => ({
  logInfo: vi.fn(),
  logWarn: vi.fn(),
}));

vi.mock('../observability/performanceMetrics', () => ({
  trackPerformanceEvent: vi.fn(),
}));

const { isOnlineMock } = vi.hoisted(() => ({
  isOnlineMock: vi.fn(() => true),
}));

vi.mock('./networkStatus', () => ({
  isOnline: isOnlineMock,
}));

describe('runResilientWrite', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    isOnlineMock.mockReturnValue(true);
  });

  it('runs the recovery hook before retrying recoverable Firestore write failures', async () => {
    const { runResilientWrite } = await import('./resilientFirestore');
    const recover = vi.fn(() => Promise.resolve({ recovered: true }));
    let attempts = 0;

    const result = await runResilientWrite({
      operationName: 'log_custom_day_entry',
      dedupeKeyParts: ['user_1', '2026-06-04', 'meal'],
      retryDelayMs: 1,
      recover,
      action: async () => {
        attempts += 1;

        if (attempts === 1) {
          const error = new Error('Missing or insufficient permissions.');
          error.code = 'permission-denied';
          throw error;
        }

        return { entryId: 'entry_1' };
      },
    });

    expect(result).toEqual({ entryId: 'entry_1' });
    expect(attempts).toBe(2);
    expect(recover).toHaveBeenCalledTimes(1);
    expect(recover).toHaveBeenCalledWith(
      expect.objectContaining({
        operationName: 'log_custom_day_entry',
        attempt: 1,
      })
    );
  });

  it('fails offline writes immediately instead of waiting for online replay', async () => {
    isOnlineMock.mockReturnValue(false);
    const { runResilientWrite } = await import('./resilientFirestore');
    const action = vi.fn(async () => ({ entryId: 'entry_offline' }));

    await expect(
      runResilientWrite({
        operationName: 'log_custom_day_entry',
        dedupeKeyParts: ['user_1', '2026-06-04', 'meal'],
        retryDelayMs: 1,
        action,
      })
    ).rejects.toMatchObject({
      isOfflineError: true,
      userMessage: 'You’re offline. Connect and try again.',
    });

    expect(action).not.toHaveBeenCalled();
  });

  it('does not retry non-recoverable validation failures', async () => {
    const { runResilientWrite } = await import('./resilientFirestore');
    const recover = vi.fn();
    const error = new Error('invalid payload');
    error.code = 'invalid-argument';

    await expect(
      runResilientWrite({
        operationName: 'log_custom_day_entry',
        dedupeKeyParts: ['user_1', '2026-06-04', 'bad-meal'],
        retryDelayMs: 1,
        recover,
        action: async () => {
          throw error;
        },
      })
    ).rejects.toThrow('invalid payload');

    expect(recover).not.toHaveBeenCalled();
  });
});
