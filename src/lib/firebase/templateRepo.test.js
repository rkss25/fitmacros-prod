import { beforeEach, describe, expect, it, vi } from 'vitest';

const docMock = vi.fn((_db, ...segments) => ({
  id: segments.at(-1),
  path: segments.join('/'),
}));
const collectionMock = vi.fn((_db, ...segments) => ({ path: segments.join('/') }));
const getDocMock = vi.fn();
const getDocsMock = vi.fn();
const setDocMock = vi.fn();
const updateDocMock = vi.fn();
const deleteDocMock = vi.fn();
const orderByMock = vi.fn((field, direction) => ({ field, direction }));
const queryMock = vi.fn((ref, ...constraints) => ({ ref, constraints }));
const serverTimestampMock = vi.fn(() => ({ __serverTimestamp: true }));
const writeWithFirebaseSessionMock = vi.fn(async (options) => ({
  status: 'success',
  data: await options.run(),
  reasonCode: '',
}));
const readWithFirebaseSessionMock = vi.fn();

vi.mock('firebase/firestore/lite', () => ({
  collection: collectionMock,
  deleteDoc: deleteDocMock,
  doc: docMock,
  getDoc: getDocMock,
  getDocs: getDocsMock,
  orderBy: orderByMock,
  query: queryMock,
  serverTimestamp: serverTimestampMock,
  setDoc: setDocMock,
  updateDoc: updateDocMock,
}));

vi.mock('./operationRunner', () => ({
  readWithFirebaseSession: readWithFirebaseSessionMock,
  writeWithFirebaseSession: writeWithFirebaseSessionMock,
}));

vi.mock('./client', () => ({
  db: { app: 'test-db' },
}));

const { createTemplate } = await import('./templateRepo');

function missingSnapshot() {
  return {
    exists: () => false,
  };
}

function existingSnapshot(id, data) {
  return {
    id,
    exists: () => true,
    data: () => data,
  };
}

describe('templateRepo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    writeWithFirebaseSessionMock.mockImplementation(async (options) => ({
      status: 'success',
      data: await options.run(),
      reasonCode: '',
    }));
  });

  it('creates templates with a deterministic document id from the client action id', async () => {
    getDocMock.mockResolvedValue(missingSnapshot());

    const created = await createTemplate(
      'user_123',
      {
        name: 'Meal Prep Bowl',
        category: 'dinner',
        defaultServings: 1,
        proteinG: 35,
        carbsG: 42,
        fatG: 12,
        kcal: 416,
      },
      { clientActionId: 'template-create-action-1' }
    );

    expect(docMock).toHaveBeenCalledWith(
      { app: 'test-db' },
      'users',
      'user_123',
      'templates',
      'fm_template_template-create-action-1'
    );
    expect(setDocMock).toHaveBeenCalledTimes(1);
    expect(collectionMock).not.toHaveBeenCalled();
    expect(created).toEqual(
      expect.objectContaining({
        id: 'fm_template_template-create-action-1',
        name: 'Meal Prep Bowl',
        category: 'dinner',
      })
    );
    expect(writeWithFirebaseSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        operationName: 'create_template',
        idempotencyKey: 'template:create:user_123:template-create-action-1',
        requireIdempotencyForRetry: true,
      })
    );
  });

  it('returns an already-created template without writing again on retry', async () => {
    getDocMock.mockResolvedValue(
      existingSnapshot('fm_template_template-create-action-1', {
        name: 'Meal Prep Bowl',
        category: 'dinner',
        favorite: false,
        foodIconId: '',
        defaultServings: 1,
        proteinG: 35,
        carbsG: 42,
        fatG: 12,
        kcal: 416,
        recurringLog: {
          enabled: false,
          isInfinite: true,
          startDate: '',
          endDate: '',
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
          timingMode: 'category_default',
          scheduledMinuteOfDay: null,
        },
        schemaVersion: 1,
        writeScope: 'template_library',
        createdAt: new Date('2026-06-04T00:00:00Z'),
        updatedAt: new Date('2026-06-04T00:00:00Z'),
      })
    );

    const created = await createTemplate(
      'user_123',
      {
        name: 'Meal Prep Bowl',
        category: 'dinner',
        defaultServings: 1,
        proteinG: 35,
        carbsG: 42,
        fatG: 12,
        kcal: 416,
      },
      { clientActionId: 'template-create-action-1' }
    );

    expect(setDocMock).not.toHaveBeenCalled();
    expect(created).toEqual(
      expect.objectContaining({
        id: 'fm_template_template-create-action-1',
        name: 'Meal Prep Bowl',
      })
    );
  });
});
