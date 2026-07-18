import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const loadPersistedBrainMemoryMock = vi.fn();
const savePersistedBrainMemoryMock = vi.fn();
const reportErrorMock = vi.fn();

vi.mock('../lib/observability/errorReporter', () => ({
  reportError: reportErrorMock,
}));

vi.mock('../lib/firebase/brainMemoryRepo', () => ({
  loadPersistedBrainMemory: loadPersistedBrainMemoryMock,
  savePersistedBrainMemory: savePersistedBrainMemoryMock,
}));

const {
  clearBrainMemoryPendingWriteForTests,
  brainMemoryStoreConfig,
  useBrainMemoryStore,
} = await import('./brainMemoryStore');
const {
  buildPersistedBrainMemorySnapshot,
  createBrainMemoryItem,
} = await import('../core/engine/indexPublic');

function buildMemory(endDate = '2026-06-21', confidenceScore = 70) {
  return {
    status: 'available',
    evidenceWindow: { startDate: '2026-06-01', endDate, label: '21 days', days: 21 },
    dataQuality: {
      label: 'good', score: 78, coverage: 85, totalDays: 21, loggedDays: 18,
      distinctWeeks: 3, targetChangeCount: 0, phaseChangeCount: 0,
      canJudgeFoodPatterns: true, canJudgeLoggingPattern: true, reasons: [],
    },
    patterns: [createBrainMemoryItem({
      type: 'recurring_protein_miss',
      classification: 'risk',
      status: 'active',
      occurrences: 5,
      eligibleOccurrences: 10,
      occurrenceRate: 50,
      distinctWeeks: 3,
      confidenceScore,
      evidenceWindow: { startDate: '2026-06-01', endDate, label: '21 days', days: 21 },
      supportingDayKeys: ['2026-06-03', '2026-06-10', endDate],
      canInformFutureGuidance: true,
      canInfluenceGuidance: true,
    })],
  };
}

describe('brainMemoryStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    clearBrainMemoryPendingWriteForTests();
    useBrainMemoryStore.getState().clearBrainMemory();
    loadPersistedBrainMemoryMock.mockResolvedValue(null);
    savePersistedBrainMemoryMock.mockImplementation(async (_uid, snapshot) => snapshot);
  });

  afterEach(() => {
    clearBrainMemoryPendingWriteForTests();
    vi.useRealTimers();
  });

  it('loads a user checkpoint and clears local state on sign-out', async () => {
    await useBrainMemoryStore.getState().loadBrainMemory('user_123');

    expect(loadPersistedBrainMemoryMock).toHaveBeenCalledWith('user_123', { fallbackData: null });
    expect(useBrainMemoryStore.getState()).toMatchObject({
      brainMemoryUserId: 'user_123',
      brainMemoryLoaded: true,
    });

    useBrainMemoryStore.getState().clearBrainMemory();
    expect(useBrainMemoryStore.getState()).toMatchObject({
      brainMemoryUserId: '',
      persistedBrainMemory: null,
      brainMemoryLoaded: false,
      brainMemoryPendingFingerprint: '',
    });
  });


  it('clears the previous user checkpoint immediately when accounts switch', async () => {
    const firstSnapshot = buildPersistedBrainMemorySnapshot(buildMemory(), null, {
      todayKey: '2026-06-21',
    });
    let resolveSecondLoad;
    loadPersistedBrainMemoryMock
      .mockResolvedValueOnce(firstSnapshot)
      .mockImplementationOnce(() => new Promise((resolve) => {
        resolveSecondLoad = resolve;
      }));

    await useBrainMemoryStore.getState().loadBrainMemory('user_123');
    expect(useBrainMemoryStore.getState().persistedBrainMemory).not.toBeNull();

    const secondLoad = useBrainMemoryStore.getState().loadBrainMemory('user_456');
    expect(useBrainMemoryStore.getState()).toMatchObject({
      brainMemoryUserId: 'user_456',
      persistedBrainMemory: null,
      brainMemoryLoaded: false,
    });

    await vi.waitFor(() => {
      expect(loadPersistedBrainMemoryMock).toHaveBeenCalledTimes(2);
    });
    resolveSecondLoad(null);
    await secondLoad;
  });

  it('writes the first eligible checkpoint and suppresses unchanged memory', async () => {
    await useBrainMemoryStore.getState().loadBrainMemory('user_123');

    const first = await useBrainMemoryStore.getState().syncBrainMemory('user_123', buildMemory(), {
      todayKey: '2026-06-21',
    });
    const second = await useBrainMemoryStore.getState().syncBrainMemory('user_123', buildMemory(), {
      todayKey: '2026-06-21',
    });

    expect(first.status).toBe('saved');
    expect(second).toEqual({ status: 'skipped', reason: 'brain_memory_unchanged' });
    expect(savePersistedBrainMemoryMock).toHaveBeenCalledTimes(1);
  });


  it('contains a background persistence failure without replacing current-session memory', async () => {
    savePersistedBrainMemoryMock.mockRejectedValueOnce(
      Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' })
    );

    await useBrainMemoryStore.getState().loadBrainMemory('user_123');
    const result = await useBrainMemoryStore.getState().syncBrainMemory('user_123', buildMemory(), {
      todayKey: '2026-06-21',
    });

    expect(result.status).toBe('failed');
    expect(useBrainMemoryStore.getState()).toMatchObject({
      persistedBrainMemory: null,
      brainMemorySaving: false,
      brainMemoryPendingFingerprint: '',
    });
    expect(useBrainMemoryStore.getState().brainMemoryError).toBeTruthy();
    expect(reportErrorMock).toHaveBeenCalledWith(
      expect.any(Error),
      { area: 'brain_memory', action: 'persist_brain_memory' }
    );
  });


  it('suppresses a duplicate checkpoint while the same fingerprint is already saving', async () => {
    let resolveSave;
    savePersistedBrainMemoryMock.mockImplementationOnce((_uid, snapshot) => new Promise((resolve) => {
      resolveSave = () => resolve(snapshot);
    }));

    await useBrainMemoryStore.getState().loadBrainMemory('user_123');
    const firstPromise = useBrainMemoryStore.getState().syncBrainMemory('user_123', buildMemory(), {
      todayKey: '2026-06-21',
    });
    const duplicate = await useBrainMemoryStore.getState().syncBrainMemory('user_123', buildMemory(), {
      todayKey: '2026-06-21',
    });

    expect(duplicate).toEqual({ status: 'scheduled', reason: 'brain_memory_write_already_pending' });
    await vi.waitFor(() => {
      expect(savePersistedBrainMemoryMock).toHaveBeenCalledTimes(1);
    });

    resolveSave();
    await expect(firstPromise).resolves.toMatchObject({ status: 'saved' });
  });

  it('throttles changed writes and keeps only the latest pending checkpoint', async () => {
    await useBrainMemoryStore.getState().loadBrainMemory('user_123');
    await useBrainMemoryStore.getState().syncBrainMemory('user_123', buildMemory(), {
      todayKey: '2026-06-21',
    });

    const scheduled = await useBrainMemoryStore.getState().syncBrainMemory(
      'user_123',
      buildMemory('2026-06-22', 76),
      { todayKey: '2026-06-22' }
    );

    expect(scheduled.status).toBe('scheduled');
    expect(savePersistedBrainMemoryMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(brainMemoryStoreConfig.writeThrottleMs);

    expect(savePersistedBrainMemoryMock).toHaveBeenCalledTimes(2);
    expect(useBrainMemoryStore.getState().persistedBrainMemory.lastReconciledDayKey).toBe('2026-06-22');
  });
});
