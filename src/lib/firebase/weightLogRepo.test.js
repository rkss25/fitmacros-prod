import { describe, expect, it, vi } from 'vitest';

const setDocMock = vi.fn();
const getDocsMock = vi.fn();

vi.mock('firebase/firestore/lite', () => ({
  collection: vi.fn((...parts) => ({ path: parts.join('/') })),
  doc: vi.fn((...parts) => ({ path: parts.join('/') })),
  getDocs: getDocsMock,
  limit: vi.fn((value) => ({ type: 'limit', value })),
  orderBy: vi.fn((field, direction) => ({ type: 'orderBy', field, direction })),
  query: vi.fn((...parts) => ({ parts })),
  serverTimestamp: vi.fn(() => ({ __serverTimestamp: true })),
  setDoc: setDocMock,
}));

vi.mock('./client', () => ({
  db: {},
  auth: { currentUser: { getIdToken: vi.fn(() => Promise.resolve('token')) } },
}));

const { saveWeightLog, listWeightLogs } = await import('./weightLogRepo');

describe('weightLogRepo', () => {
  it('saves weight logs under the day id document', async () => {
    setDocMock.mockResolvedValueOnce();

    const saved = await saveWeightLog('user1', {
      dayId: '2026-05-28',
      weightKg: 82.4,
      source: 'profile',
    });

    expect(setDocMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: expect.stringContaining('users/user1/weight_logs/2026-05-28') }),
      expect.objectContaining({
        dayId: '2026-05-28',
        weightKg: 82.4,
        source: 'profile',
        writeScope: 'weight_log',
      }),
      { merge: true }
    );
    expect(saved).toMatchObject({
      id: '2026-05-28',
      dayId: '2026-05-28',
      weightKg: 82.4,
    });
  });

  it('normalizes listed weight log documents', async () => {
    getDocsMock.mockResolvedValueOnce({
      docs: [
        {
          id: '2026-05-28',
          data: () => ({
            dayId: '2026-05-28',
            weightKg: 82.4,
            source: 'profile',
            note: '',
            schemaVersion: 1,
            writeScope: 'weight_log',
          }),
        },
      ],
    });

    const logs = await listWeightLogs('user1');

    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      id: '2026-05-28',
      dayId: '2026-05-28',
      weightKg: 82.4,
    });
  });
});
