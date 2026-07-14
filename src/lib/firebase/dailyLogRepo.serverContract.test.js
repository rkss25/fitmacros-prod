import { beforeEach, describe, expect, it, vi } from 'vitest';

const fetchMock = vi.fn();
const getIdTokenMock = vi.fn(async () => 'token-123');

vi.stubGlobal('fetch', fetchMock);

vi.mock('./client', () => ({
  auth: {
    currentUser: {
      uid: 'user1',
      getIdToken: getIdTokenMock,
    },
  },
  appRuntimeConfig: {
    firebase: {
      config: { projectId: 'fitmacros-test' },
      functionsRegion: 'us-central1',
      useEmulators: false,
      emulatorHost: '127.0.0.1',
      functionsEmulatorPort: 5001,
    },
  },
}));

const { dailyLogRepoInternals, listDailySummariesPage, logEntryFromTemplate } = await import('./dailyLogRepo');

describe('dailyLogRepo server-owned contract', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    getIdTokenMock.mockClear();
  });

  it('routes template logs through the Cloud Function with auth', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ok: true,
        entry: {
          id: 'entry1',
          templateName: 'Chicken Rice',
          category: 'meal',
          servings: 1,
          proteinG: 40,
          carbsG: 50,
          fatG: 10,
          kcal: 450,
          source: 'manual',
        },
        summary: {
          dayId: '2026-07-13',
          totals: { proteinG: 40, carbsG: 50, fatG: 10, kcal: 450 },
          entryCount: 1,
        },
      }),
    });

    await logEntryFromTemplate('user1', { id: 'template1', name: 'Chicken Rice', proteinG: 40, carbsG: 50, fatG: 10, kcal: 450 }, 1, '2026-07-13', { clientActionId: 'abc' });

    expect(fetchMock).toHaveBeenCalledWith(
      'https://us-central1-fitmacros-test.cloudfunctions.net/logDailyEntryFromTemplate',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer token-123' }),
      })
    );
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      dayId: '2026-07-13',
      clientActionId: 'abc',
    });
  });

  it('routes daily history through the Cloud Function', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ok: true, days: [], hasMore: false, pageSize: 30 }),
    });

    const page = await listDailySummariesPage('user1', { pageSize: 30 });

    expect(page.days).toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith(
      dailyLogRepoInternals.getFunctionsHttpUrl('listDailyLogSummariesPage'),
      expect.objectContaining({ method: 'POST' })
    );
  });
});
