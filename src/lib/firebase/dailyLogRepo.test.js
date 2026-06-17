import { describe, expect, it, vi } from 'vitest';

const serverTimestampMock = vi.fn(() => ({ __serverTimestamp: true }));

vi.mock('firebase/firestore/lite', () => ({
  collection: vi.fn(),
  doc: vi.fn(),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  increment: vi.fn(),
  limit: vi.fn(),
  orderBy: vi.fn(),
  query: vi.fn(),
  runTransaction: vi.fn(),
  serverTimestamp: serverTimestampMock,
  startAfter: vi.fn(),
  where: vi.fn(),
  writeBatch: vi.fn(),
}));

vi.mock('./client', () => ({
  db: {},
}));

const { getMutableCreatedAtForWrite } = await import('./dailyLogs/dailyLogShared');

describe('dailyLogRepo daily summary write helpers', () => {
  it('preserves a valid existing createdAt timestamp for strict summary updates', () => {
    const createdAt = { toDate: () => new Date('2026-06-01T00:00:00.000Z') };
    const snapshot = {
      exists: () => true,
      data: () => ({ createdAt }),
    };

    expect(getMutableCreatedAtForWrite(snapshot)).toBe(createdAt);
  });

  it('repairs missing legacy createdAt with a server timestamp for strict summary updates', () => {
    const snapshot = {
      exists: () => true,
      data: () => ({}),
    };

    expect(getMutableCreatedAtForWrite(snapshot)).toEqual({ __serverTimestamp: true });
  });
});
