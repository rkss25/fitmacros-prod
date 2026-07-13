import { beforeEach, describe, expect, it, vi } from 'vitest';

const firestoreMocks = vi.hoisted(() => ({
  collection: vi.fn((_db, ...segments) => ({ path: segments.join('/') })),
  getDocs: vi.fn(),
  orderBy: vi.fn((field, direction) => ({ field, direction })),
  query: vi.fn((ref, ...constraints) => ({ ref, constraints })),
}));

const sessionMocks = vi.hoisted(() => ({
  readWithFirebaseSession: vi.fn(),
}));

const clientMocks = vi.hoisted(() => ({
  getIdToken: vi.fn(),
}));

vi.mock('firebase/firestore/lite', () => ({
  collection: firestoreMocks.collection,
  getDocs: firestoreMocks.getDocs,
  orderBy: firestoreMocks.orderBy,
  query: firestoreMocks.query,
}));

vi.mock('./operationRunner', () => ({
  readWithFirebaseSession: sessionMocks.readWithFirebaseSession,
}));

vi.mock('./client', () => ({
  db: { app: 'test-db' },
  auth: {
    currentUser: {
      uid: 'user_123',
      getIdToken: clientMocks.getIdToken,
    },
  },
  appRuntimeConfig: {
    firebase: {
      config: {
        projectId: 'demo-project',
      },
      emulatorHost: '127.0.0.1',
      functionsEmulatorPort: 5001,
      functionsRegion: 'us-central1',
      useEmulators: false,
    },
  },
}));

const { createTemplate, deleteTemplate, templateRepoInternals, updateTemplate } = await import(
  './templateRepo'
);

const fetchMock = vi.fn();

function mockJsonResponse(payload, options = {}) {
  fetchMock.mockResolvedValueOnce({
    ok: options.ok ?? true,
    status: options.status ?? 200,
    json: vi.fn().mockResolvedValue(payload),
  });
}

function readLastFetchRequest() {
  const [url, request] = fetchMock.mock.calls.at(-1) || [];
  return {
    url,
    request,
    body: JSON.parse(request?.body || '{}'),
  };
}

describe('templateRepo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clientMocks.getIdToken.mockResolvedValue('firebase-id-token');
    globalThis.fetch = fetchMock;
  });

  it('creates templates through the server-owned mutation endpoint', async () => {
    mockJsonResponse({
      ok: true,
      template: {
        id: 'fm_template_template-create-action-1',
        name: 'Meal Prep Bowl',
        category: 'dinner',
        favorite: false,
        foodIconId: '',
        defaultServings: 1,
        proteinG: 35,
        carbsG: 42,
        fatG: 12,
        kcal: 416,
        createdAt: '2026-06-04T00:00:00.000Z',
        updatedAt: '2026-06-04T00:00:00.000Z',
      },
    });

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

    const request = readLastFetchRequest();
    expect(request.url).toBe(
      'https://us-central1-demo-project.cloudfunctions.net/createTemplate'
    );
    expect(request.request).toEqual(
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          Authorization: 'Bearer firebase-id-token',
        }),
      })
    );
    expect(request.body).toEqual(
      expect.objectContaining({
        clientActionId: 'template-create-action-1',
        templateInput: expect.objectContaining({
          name: 'Meal Prep Bowl',
          category: 'dinner',
          defaultServings: 1,
          proteinG: 35,
          carbsG: 42,
          fatG: 12,
          kcal: 416,
        }),
      })
    );
    expect(created).toEqual(
      expect.objectContaining({
        id: 'fm_template_template-create-action-1',
        name: 'Meal Prep Bowl',
        category: 'dinner',
      })
    );
  });

  it('keeps create retries idempotent by sending a stable normalized action id', async () => {
    mockJsonResponse({
      ok: true,
      alreadyApplied: true,
      template: {
        id: 'fm_template_action_123',
        name: 'Retry Bowl',
        category: 'lunch',
        favorite: false,
        foodIconId: '',
        defaultServings: 1,
        proteinG: 30,
        carbsG: 40,
        fatG: 10,
        kcal: 370,
      },
    });

    const created = await createTemplate(
      'user_123',
      {
        name: 'Retry Bowl',
        category: 'lunch',
        defaultServings: 1,
        proteinG: 30,
        carbsG: 40,
        fatG: 10,
        kcal: 370,
      },
      { clientActionId: ' action 123 !!! ' }
    );

    const request = readLastFetchRequest();
    expect(request.body.clientActionId).toBe('action_123');
    expect(templateRepoInternals.buildTemplateCreateDocumentId(' action 123 !!! ')).toBe(
      'fm_template_action_123'
    );
    expect(created).toEqual(
      expect.objectContaining({
        id: 'fm_template_action_123',
        name: 'Retry Bowl',
      })
    );
  });

  it('updates templates through the server endpoint without direct Firestore writes', async () => {
    mockJsonResponse({
      ok: true,
      template: {
        id: 'legacy_template_1',
        name: 'Updated Bowl',
        category: 'dinner',
        favorite: true,
        foodIconId: '',
        defaultServings: 2,
        proteinG: 45,
        carbsG: 55,
        fatG: 14,
        kcal: 526,
      },
    });

    const updated = await updateTemplate('user_123', 'legacy_template_1', {
      name: 'Updated Bowl',
      category: 'dinner',
      favorite: true,
      defaultServings: 2,
      proteinG: 45,
      carbsG: 55,
      fatG: 14,
      kcal: 526,
    });

    const request = readLastFetchRequest();
    expect(request.url).toBe(
      'https://us-central1-demo-project.cloudfunctions.net/updateTemplate'
    );
    expect(request.body).toEqual(
      expect.objectContaining({
        templateId: 'legacy_template_1',
        templateInput: expect.objectContaining({
          name: 'Updated Bowl',
          favorite: true,
        }),
      })
    );
    expect(updated).toEqual(
      expect.objectContaining({
        id: 'legacy_template_1',
        name: 'Updated Bowl',
      })
    );
  });

  it('deletes templates through the server endpoint', async () => {
    mockJsonResponse({ ok: true, templateId: 'legacy_template_1' });

    const deletedId = await deleteTemplate('user_123', 'legacy_template_1');

    const request = readLastFetchRequest();
    expect(request.url).toBe(
      'https://us-central1-demo-project.cloudfunctions.net/deleteTemplate'
    );
    expect(request.body).toEqual({ templateId: 'legacy_template_1' });
    expect(deletedId).toBe('legacy_template_1');
  });

  it('surfaces server quota errors with the server error code', async () => {
    mockJsonResponse(
      {
        ok: false,
        code: 'template_library_limit_reached',
        error: 'Free saved meal limit reached. Premium unlocks more saved meals.',
      },
      { ok: false, status: 429 }
    );

    await expect(
      createTemplate(
        'user_123',
        {
          name: 'Limit Bowl',
          category: 'dinner',
          defaultServings: 1,
          proteinG: 20,
          carbsG: 20,
          fatG: 10,
          kcal: 250,
        },
        { clientActionId: 'limit-bowl' }
      )
    ).rejects.toMatchObject({
      code: 'template_library_limit_reached',
      status: 429,
    });
  });
});
