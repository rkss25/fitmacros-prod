import {
  getLatestWeightLog,
  normalizeWeightLog,
  sanitizeWeightLogForWrite,
  shouldPersistWeightLog,
  sortWeightLogs,
} from './weightLogs';

describe('weight logs domain', () => {
  it('normalizes a valid weight log', () => {
    expect(normalizeWeightLog({
      id: '2026-05-28',
      weightKg: '82.456',
      source: 'profile',
      note: 'Morning',
    })).toMatchObject({
      id: '2026-05-28',
      dayId: '2026-05-28',
      weightKg: 82.46,
      source: 'profile',
      note: 'Morning',
    });
  });

  it('rejects invalid day keys and unrealistic weights', () => {
    expect(normalizeWeightLog({ dayId: 'today', weightKg: 82 })).toBeNull();
    expect(normalizeWeightLog({ dayId: '2026-05-28', weightKg: 5 })).toBeNull();
  });

  it('sanitizes write payloads to the persisted shape', () => {
    expect(sanitizeWeightLogForWrite({
      dayId: '2026-05-28',
      weightKg: 82,
      source: 'profile',
      note: 'Saved from profile',
      ignored: true,
    })).toEqual({
      dayId: '2026-05-28',
      weightKg: 82,
      source: 'profile',
      note: 'Saved from profile',
    });
  });

  it('sorts logs newest first and exposes the latest log', () => {
    const logs = sortWeightLogs([
      { dayId: '2026-05-27', weightKg: 82.5 },
      { dayId: '2026-05-29', weightKg: 82.1 },
      { dayId: '2026-05-28', weightKg: 82.3 },
    ]);

    expect(logs.map((log) => log.dayId)).toEqual([
      '2026-05-29',
      '2026-05-28',
      '2026-05-27',
    ]);
    expect(getLatestWeightLog(logs)?.weightKg).toBe(82.1);
  });

  it('decides whether profile weight should create or update a saved weight log', () => {
    expect(shouldPersistWeightLog({ nextWeightKg: 82 })).toBe(true);
    expect(shouldPersistWeightLog({
      previousWeightKg: 82,
      nextWeightKg: 82,
      existingLog: { weightKg: 82 },
    })).toBe(false);
    expect(shouldPersistWeightLog({
      previousWeightKg: 82,
      nextWeightKg: 82.2,
      existingLog: { weightKg: 82 },
    })).toBe(true);
  });
});
