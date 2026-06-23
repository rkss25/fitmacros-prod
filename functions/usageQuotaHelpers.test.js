const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildUsageQuotaState,
  getUsageDayKey,
  getUsageMonthKey,
  getUsagePeriodInfo,
  getUsageWeekKey,
} = require('./usageQuotaHelpers');

test('usage period keys are stable for daily weekly and monthly quotas', () => {
  const date = new Date('2026-06-23T12:30:00Z');
  assert.equal(getUsageDayKey(date), '2026-06-23');
  assert.equal(getUsageWeekKey(date), '2026-W26');
  assert.equal(getUsageMonthKey(date), '2026-06');
  assert.deepEqual(getUsagePeriodInfo('daily', date), {
    period: 'daily',
    groupKey: 'daily',
    periodKey: '2026-06-23',
    resetAt: '2026-06-24T00:00:00.000Z',
  });
});

test('rolling quota resets stale period groups without creating period docs', () => {
  const state = buildUsageQuotaState({
    now: new Date('2026-06-24T01:00:00Z'),
    config: { type: 'meal_photo_edit_change', period: 'daily', countField: 'mealPhotoEditChangeCount', freeLimit: 10, premiumLimit: 30 },
    group: { periodKey: '2026-06-23', mealPhotoEditChangeCount: 10 },
    access: { accessTier: 'free' },
    increment: false,
  });

  assert.equal(state.periodKey, '2026-06-24');
  assert.equal(state.currentCount, 0);
  assert.equal(state.allowed, true);
  assert.equal(state.remaining, 10);
});

test('rolling quota blocks when period count reaches free limit', () => {
  const state = buildUsageQuotaState({
    now: new Date('2026-06-23T01:00:00Z'),
    config: { type: 'profile_photo_change', period: 'daily', countField: 'profilePhotoChangeCount', freeLimit: 3, premiumLimit: 10 },
    group: { periodKey: '2026-06-23', profilePhotoChangeCount: 3 },
    access: { accessTier: 'free' },
    increment: true,
  });

  assert.equal(state.allowed, false);
  assert.equal(state.used, 3);
  assert.equal(state.remaining, 0);
});

test('premium quota uses premium limit', () => {
  const state = buildUsageQuotaState({
    now: new Date('2026-06-23T01:00:00Z'),
    config: { type: 'barcode', period: 'daily', countField: 'barcodeScanCount', freeLimit: 5, premiumLimit: 50 },
    group: { periodKey: '2026-06-23', barcodeScanCount: 6 },
    access: { accessTier: 'premium', hasFullAccess: true },
    increment: true,
  });

  assert.equal(state.allowed, true);
  assert.equal(state.used, 7);
  assert.equal(state.remaining, 43);
});
