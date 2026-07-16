import { beforeEach, describe, expect, it, vi } from 'vitest';

const getDocMock = vi.fn();
const setDocMock = vi.fn();
const serverTimestampValue = { __serverTimestamp: true };

vi.mock('firebase/firestore/lite', () => ({
  doc: vi.fn((_db, ...segments) => ({ path: segments.join('/') })),
  getDoc: getDocMock,
  serverTimestamp: vi.fn(() => serverTimestampValue),
  setDoc: setDocMock,
}));

vi.mock('./client', () => ({
  db: { app: 'mock-db' },
  auth: { currentUser: { getIdToken: vi.fn(() => Promise.resolve('token')) } },
}));

const {
  buildPersistedBrainMemorySnapshot,
  createBrainMemoryItem,
} = await import('../../core/engine/indexPublic');
const {
  brainMemoryRepoContract,
  loadPersistedBrainMemory,
  savePersistedBrainMemory,
} = await import('./brainMemoryRepo');

function buildSnapshot() {
  return buildPersistedBrainMemorySnapshot({
    evidenceWindow: { startDate: '2026-06-01', endDate: '2026-06-21', label: '21 days', days: 21 },
    dataQuality: {
      label: 'good', score: 76, coverage: 85, totalDays: 21, loggedDays: 18,
      distinctWeeks: 3, targetChangeCount: 0, phaseChangeCount: 0,
      canJudgeFoodPatterns: true, canJudgeLoggingPattern: true, reasons: [],
    },
    patterns: [createBrainMemoryItem({
      type: 'recurring_logging_gap',
      classification: 'risk',
      status: 'active',
      occurrences: 5,
      eligibleOccurrences: 21,
      occurrenceRate: 23.8,
      distinctWeeks: 3,
      confidenceScore: 68,
      evidenceWindow: { startDate: '2026-06-01', endDate: '2026-06-21', label: '21 days', days: 21 },
      supportingDayKeys: ['2026-06-03', '2026-06-08', '2026-06-15'],
      canInformFutureGuidance: true,
      canInfluenceGuidance: true,
    })],
  }, null, { todayKey: '2026-06-21', generatedAtMs: 100 });
}

describe('brainMemoryRepo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads and validates the owner-scoped current memory checkpoint', async () => {
    const snapshot = buildSnapshot();
    getDocMock.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ ...snapshot, updatedAt: new Date() }),
    });

    const loaded = await loadPersistedBrainMemory('user_123');

    expect(getDocMock).toHaveBeenCalledWith({ path: 'users/user_123/brain_memory/current' });
    expect(loaded).toMatchObject({
      schemaVersion: 1,
      sourceFingerprint: snapshot.sourceFingerprint,
      lastReconciledDayKey: '2026-06-21',
    });
  });

  it('writes only the normalized durable checkpoint shape', async () => {
    const snapshot = buildSnapshot();
    setDocMock.mockResolvedValueOnce(undefined);

    const saved = await savePersistedBrainMemory('user_123', {
      ...snapshot,
      shouldPersist: true,
      persistenceReason: 'not_stored',
      unsafeExtra: 'drop-me',
    });

    expect(setDocMock).toHaveBeenCalledWith(
      { path: 'users/user_123/brain_memory/current' },
      expect.objectContaining({
        schemaVersion: 1,
        sourceFingerprint: snapshot.sourceFingerprint,
        updatedAt: serverTimestampValue,
      }),
      { merge: false }
    );
    const written = setDocMock.mock.calls[0][1];
    expect(written).not.toHaveProperty('shouldPersist');
    expect(written).not.toHaveProperty('persistenceReason');
    expect(written).not.toHaveProperty('unsafeExtra');
    expect(saved.sourceFingerprint).toBe(snapshot.sourceFingerprint);
  });

  it('uses one bounded document per user', () => {
    expect(brainMemoryRepoContract).toEqual({
      collection: 'brain_memory',
      documentId: 'current',
    });
  });
});
