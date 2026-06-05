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

const { buildAutoLogEntryWritePayload } = await import('./dailyLogRepo');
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

describe('dailyLogRepo auto-log write payload', () => {
  it('preserves the slot day loggedAt timestamp for backfilled auto-log entries', () => {
    const loggedAt = new Date('2026-04-18T12:00:00.000Z');

    const payload = buildAutoLogEntryWritePayload({
      templateId: 'tpl_breakfast',
      templateName: 'I Feel Good!',
      category: 'breakfast',
      servings: 1,
      proteinG: 40,
      carbsG: 20,
      fatG: 10,
      kcal: 330,
      source: 'auto_log',
      autoLogSlotKey: 'tpl_breakfast__2026-04-18',
      autoLoggedForDayKey: '2026-04-18',
      templateSnapshot: { name: 'I Feel Good!' },
      loggedAt,
    });

    expect(payload.loggedAt).toBe(loggedAt);
    expect(payload.createdAt).toEqual({ __serverTimestamp: true });
    expect(payload.updatedAt).toEqual({ __serverTimestamp: true });
  });

  it('falls back to a server timestamp only when no loggedAt value exists', () => {
    const payload = buildAutoLogEntryWritePayload({
      templateName: 'Untimed meal',
      category: 'snack',
      servings: 1,
      proteinG: 10,
      carbsG: 10,
      fatG: 5,
      kcal: 125,
      source: 'auto_log',
    });

    expect(payload.loggedAt).toEqual({ __serverTimestamp: true });
    expect(serverTimestampMock).toHaveBeenCalled();
  });
});
