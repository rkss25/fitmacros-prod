import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  transactionSet: vi.fn(),
  transactionUpdate: vi.fn(),
  transactionGet: vi.fn(),
  writeWithFirebaseSession: vi.fn(),
  doc: vi.fn(),
  collection: vi.fn(),
  runTransaction: vi.fn(),
  serverTimestamp: vi.fn(() => ({ __serverTimestamp: true })),
}));

vi.mock('firebase/firestore/lite', () => ({
  collection: mocks.collection,
  doc: mocks.doc,
  runTransaction: mocks.runTransaction,
  serverTimestamp: mocks.serverTimestamp,
}));

vi.mock('../client', () => ({
  db: {},
}));

vi.mock('../operationRunner', () => ({
  writeWithFirebaseSession: mocks.writeWithFirebaseSession,
}));

function buildDaySnap(data = null) {
  return {
    id: '2026-06-04',
    exists: () => Boolean(data),
    data: () => data || {},
  };
}

function buildEntrySnap(id, data = null) {
  return {
    id,
    exists: () => Boolean(data),
    data: () => data || {},
  };
}

async function runWriteAction(options) {
  const data = await options.run();
  return {
    status: data?.alreadyApplied ? 'already-applied' : 'success',
    data,
    reasonCode: '',
  };
}

function setupFirestoreMocks({ dayData = null, entryData = null } = {}) {
  const entryCollectionRef = { path: 'users/user_123/daily_logs/2026-06-04/entries' };
  const dayRef = { id: '2026-06-04', path: 'users/user_123/daily_logs/2026-06-04' };

  mocks.collection.mockReturnValue(entryCollectionRef);
  mocks.doc.mockImplementation((...args) => {
    if (args[0] === entryCollectionRef) {
      const entryId = args[1] || 'auto_generated_entry';
      return { id: entryId, path: `${entryCollectionRef.path}/${entryId}` };
    }

    return dayRef;
  });

  mocks.transactionGet.mockImplementation(async (ref) => {
    if (ref === dayRef) {
      return buildDaySnap(dayData);
    }

    return buildEntrySnap(ref.id, entryData);
  });

  mocks.runTransaction.mockImplementation(async (_db, callback) =>
    callback({
      get: mocks.transactionGet,
      set: mocks.transactionSet,
      update: mocks.transactionUpdate,
    })
  );
}

const { logCustomDayEntry } = await import('./dailyLogManualWrites');

describe('dailyLogManualWrites ARCH-05 idempotency migration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.writeWithFirebaseSession.mockImplementation(runWriteAction);
    setupFirestoreMocks();
  });

  it('routes custom manual logs through the operation runner with a stable idempotency key', async () => {
    const result = await logCustomDayEntry(
      'user_123',
      {
        templateName: 'Greek Yogurt Berry Bowl',
        category: 'breakfast',
        servings: 1,
        proteinG: 28,
        carbsG: 42,
        fatG: 9,
        kcal: 360,
        source: 'quick_log',
      },
      '2026-06-04',
      { clientActionId: 'quick-log-action-1' }
    );

    expect(mocks.writeWithFirebaseSession).toHaveBeenCalledWith(
      expect.objectContaining({
        uid: 'user_123',
        operationName: 'dailyLog.manual.customLog',
        userAction: true,
        requireIdempotencyForRetry: true,
        idempotencyKey: expect.stringContaining('quick-log-action-1'),
      })
    );
    expect(mocks.doc).toHaveBeenCalledWith(
      expect.objectContaining({ path: expect.stringContaining('/entries') }),
      expect.stringMatching(/^fm_log_/)
    );
    expect(mocks.transactionSet).toHaveBeenCalledTimes(2);
    expect(result.entry.id).toMatch(/^fm_log_/);
    expect(result.summary).toMatchObject({
      dayId: '2026-06-04',
      entryCount: 1,
    });
  });

  it('treats an existing idempotent entry as already applied without double-counting summary totals', async () => {
    setupFirestoreMocks({
      dayData: {
        dayId: '2026-06-04',
        totals: { proteinG: 28, carbsG: 42, fatG: 9, kcal: 360 },
        entryCount: 1,
        createdAt: new Date('2026-06-04T00:00:00.000Z'),
        updatedAt: new Date('2026-06-04T09:00:00.000Z'),
      },
      entryData: {
        templateId: null,
        templateName: 'Greek Yogurt Berry Bowl',
        category: 'breakfast',
        foodIconId: '',
        servings: 1,
        proteinG: 28,
        carbsG: 42,
        fatG: 9,
        kcal: 360,
        source: 'quick_log',
        autoLogSlotKey: '',
        autoLoggedForDayKey: '',
        templateSnapshot: null,
        loggedAt: new Date('2026-06-04T09:00:00.000Z'),
        createdAt: new Date('2026-06-04T09:00:00.000Z'),
        updatedAt: new Date('2026-06-04T09:00:00.000Z'),
      },
    });

    const result = await logCustomDayEntry(
      'user_123',
      {
        templateName: 'Greek Yogurt Berry Bowl',
        category: 'breakfast',
        servings: 1,
        proteinG: 28,
        carbsG: 42,
        fatG: 9,
        kcal: 360,
        source: 'quick_log',
      },
      '2026-06-04',
      { clientActionId: 'quick-log-action-1' }
    );

    expect(mocks.transactionSet).not.toHaveBeenCalled();
    expect(result.entry).toMatchObject({
      templateName: 'Greek Yogurt Berry Bowl',
      kcal: 360,
    });
    expect(result.summary).toMatchObject({
      dayId: '2026-06-04',
      entryCount: 1,
      totals: { proteinG: 28, carbsG: 42, fatG: 9, kcal: 360 },
    });
  });

  it('heals an existing idempotent custom log when the retry now has uploaded food image metadata', async () => {
    const uploadedFoodImage = {
      source: 'uploaded',
      storagePath: 'meal_images/user_123/healed-photo.webp',
      contentType: 'image/webp',
      width: 720,
      height: 540,
      sizeBytes: 120000,
    };

    setupFirestoreMocks({
      dayData: {
        dayId: '2026-06-04',
        totals: { proteinG: 28, carbsG: 42, fatG: 9, kcal: 360 },
        entryCount: 1,
        createdAt: new Date('2026-06-04T00:00:00.000Z'),
        updatedAt: new Date('2026-06-04T09:00:00.000Z'),
      },
      entryData: {
        templateId: null,
        templateName: 'Greek Yogurt Berry Bowl',
        category: 'breakfast',
        foodIconId: 'bowl',
        foodImage: null,
        servings: 1,
        proteinG: 28,
        carbsG: 42,
        fatG: 9,
        kcal: 360,
        source: 'quick_log',
        autoLogSlotKey: '',
        autoLoggedForDayKey: '',
        templateSnapshot: null,
        loggedAt: new Date('2026-06-04T09:00:00.000Z'),
        createdAt: new Date('2026-06-04T09:00:00.000Z'),
        updatedAt: new Date('2026-06-04T09:00:00.000Z'),
      },
    });

    const result = await logCustomDayEntry(
      'user_123',
      {
        templateName: 'Greek Yogurt Berry Bowl',
        category: 'breakfast',
        foodIconId: '',
        foodImage: uploadedFoodImage,
        servings: 1,
        proteinG: 28,
        carbsG: 42,
        fatG: 9,
        kcal: 360,
        source: 'quick_log',
      },
      '2026-06-04',
      { clientActionId: 'quick-log-action-1' }
    );

    expect(mocks.transactionSet).not.toHaveBeenCalled();
    expect(mocks.transactionUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ id: expect.stringMatching(/^fm_log_/) }),
      expect.objectContaining({
        foodImage: uploadedFoodImage,
        foodIconId: '',
      })
    );
    expect(result.entry.foodImage).toEqual(uploadedFoodImage);
  });

});
