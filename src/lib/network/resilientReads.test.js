import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../observability/logger', () => ({
  logInfo: vi.fn(),
  logWarn: vi.fn(),
}));

describe('runResilientRead', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it('returns the successful read result', async () => {
    const { runResilientRead } = await import('./resilientReads');

    const result = await runResilientRead({
      operationName: 'read_profile',
      dedupeKeyParts: ['user1'],
      action: async () => ({ uid: 'user1' }),
    });

    expect(result).toEqual({ uid: 'user1' });
  });

  it('retries retryable network failures and eventually succeeds', async () => {
    const { runResilientRead } = await import('./resilientReads');

    let attempts = 0;

    const result = await runResilientRead({
      operationName: 'read_templates',
      dedupeKeyParts: ['user1'],
      retryDelayMs: 1,
      action: async () => {
        attempts += 1;

        if (attempts === 1) {
          const error = new Error('temporarily unavailable');
          error.code = 'unavailable';
          throw error;
        }

        return ['template_1'];
      },
    });

    expect(attempts).toBe(2);
    expect(result).toEqual(['template_1']);
  });

  it('does not retry non-network failures', async () => {
    const { runResilientRead } = await import('./resilientReads');

    const error = new Error('permission denied');
    error.code = 'permission-denied';

    await expect(
      runResilientRead({
        operationName: 'read_profile',
        dedupeKeyParts: ['user1'],
        action: async () => {
          throw error;
        },
      })
    ).rejects.toThrow('permission denied');
  });

  it('reuses an in-flight read for the same request key', async () => {
    const { runResilientRead } = await import('./resilientReads');

    let attempts = 0;

    const action = async () => {
      attempts += 1;
      await new Promise((resolve) => setTimeout(resolve, 5));
      return { ok: true };
    };

    const [resultA, resultB] = await Promise.all([
      runResilientRead({
        operationName: 'read_history',
        dedupeKeyParts: ['user1', 30],
        action,
      }),
      runResilientRead({
        operationName: 'read_history',
        dedupeKeyParts: ['user1', 30],
        action,
      }),
    ]);

    expect(attempts).toBe(1);
    expect(resultA).toEqual({ ok: true });
    expect(resultB).toEqual({ ok: true });
  });

  it('applies a fallback value for network failures when the policy allows it', async () => {
    const { runResilientRead } = await import('./resilientReads');

    const result = await runResilientRead({
      operationName: 'list_templates',
      dedupeKeyParts: ['user1'],
      maxRetries: 1,
      allowFallbackOnNetworkError: true,
      fallbackValue: [],
      action: async () => {
        const error = new Error('offline');
        error.code = 'unavailable';
        throw error;
      },
    });

    expect(result).toEqual([]);
  });

  it('does not apply fallback for non-network failures even when fallback is enabled', async () => {
    const { runResilientRead } = await import('./resilientReads');

    await expect(
      runResilientRead({
        operationName: 'get_user_profile',
        dedupeKeyParts: ['user1'],
        maxRetries: 1,
        allowFallbackOnNetworkError: true,
        fallbackValue: null,
        action: async () => {
          const error = new Error('permission denied');
          error.code = 'permission-denied';
          throw error;
        },
      })
    ).rejects.toThrow('permission denied');
  });
});

// FILE: /src/lib/network/resilientReads.test.js
