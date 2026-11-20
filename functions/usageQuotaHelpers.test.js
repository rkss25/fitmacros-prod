const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildUsageQuotaState,
  buildScannerReservationReleasePlan,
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

test('food scan failed attempts allow three retries then apply a two minute cooldown', () => {
  const {
    buildFoodScanFailedAttemptBlockedState,
    buildFoodScanFailedAttemptState,
  } = require('./usageQuotaHelpers');
  const base = new Date('2026-06-24T08:00:00Z');
  const config = {
    freeAttempts: 3,
    windowMs: 10 * 60 * 1000,
    idleResetMs: 30 * 60 * 1000,
    firstCooldownMs: 2 * 60 * 1000,
    repeatCooldownMs: 5 * 60 * 1000,
  };

  let state = {};
  for (let index = 0; index < 3; index += 1) {
    state = buildFoodScanFailedAttemptState(state, {
      now: new Date(base.getTime() + index * 30_000),
      config,
    });
    state = {
      ...state,
      lastFailedAtMs: base.getTime() + index * 30_000,
    };
    assert.equal(state.blocked, false);
    assert.equal(state.cooldownMs, 0);
  }

  state = buildFoodScanFailedAttemptState(state, {
    now: new Date(base.getTime() + 90_000),
    config,
  });
  assert.equal(state.failedCount, 4);
  assert.equal(state.cooldownMs, 2 * 60 * 1000);

  const blocked = buildFoodScanFailedAttemptBlockedState(state, {
    now: new Date(base.getTime() + 100_000),
    config,
  });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.reasonCode, 'food_scan_failed_attempt_cooldown');
});

test('food scan failed attempt state resets after idle window', () => {
  const { buildFoodScanFailedAttemptBlockedState } = require('./usageQuotaHelpers');
  const state = buildFoodScanFailedAttemptBlockedState({
    failedCount: 4,
    lastFailedAtMs: new Date('2026-06-24T08:00:00Z').getTime(),
    cooldownUntilMs: 0,
    cooldownLevel: 1,
  }, {
    now: new Date('2026-06-24T08:31:00Z'),
    idleResetMs: 30 * 60 * 1000,
  });

  assert.equal(state.allowed, true);
  assert.equal(state.resetStaleState, true);
});

test('SEC-02 releases exactly one daily unit for a failed reserved meal scan', () => {
  const receipt = {
    uid: 'userA', type: 'food_photo', status: 'reserved', source: 'daily_limit',
    groupKey: 'daily', periodKey: '2026-11-20', countField: 'foodPhotoScanCount',
  };
  const plan = buildScannerReservationReleasePlan(receipt, {
    periodKey: '2026-11-20', foodPhotoScanCount: 2, foodPhotoBonusUsed: 0,
  });
  assert.deepEqual(plan, { valid: true, refundCount: true, refundSignupBonus: false, refundBonusUsed: false });
});

test('SEC-02 refunds an issued signup bonus and its same-day usage marker', () => {
  const receipt = {
    type: 'food_photo', status: 'reserved', source: 'signup_bonus',
    groupKey: 'daily', periodKey: '2026-11-20', countField: 'foodPhotoScanCount',
  };
  const plan = buildScannerReservationReleasePlan(receipt, {
    periodKey: '2026-11-20', foodPhotoScanCount: 4, foodPhotoBonusUsed: 2,
  });
  assert.deepEqual(plan, { valid: true, refundCount: true, refundSignupBonus: true, refundBonusUsed: true });
});

test('SEC-02 late failed bonus scan restores global bonus but does not touch a new daily period', () => {
  const plan = buildScannerReservationReleasePlan({
    type: 'food_photo', status: 'reserved', source: 'signup_bonus',
    groupKey: 'daily', periodKey: '2026-11-20', countField: 'foodPhotoScanCount',
  }, { periodKey: '2026-11-21', foodPhotoScanCount: 1, foodPhotoBonusUsed: 0 });
  assert.deepEqual(plan, { valid: true, refundCount: false, refundSignupBonus: true, refundBonusUsed: false });
});

test('SEC-02 closed or malformed reservation never issues a refund', () => {
  const valid = { type: 'food_photo', source: 'daily_limit', groupKey: 'daily', periodKey: '2026-11-20', countField: 'foodPhotoScanCount' };
  for (const receipt of [
    { ...valid, status: 'settled' },
    { ...valid, status: 'released' },
    { ...valid, status: 'reserved', countField: 'barcodeScanCount' },
    { ...valid, status: 'reserved', type: 'barcode' },
    { ...valid, status: 'reserved', periodKey: '' },
  ]) {
    const plan = buildScannerReservationReleasePlan(receipt, { periodKey: '2026-11-20', foodPhotoScanCount: 5 });
    assert.equal(plan.valid, false);
    assert.equal(plan.refundCount, false);
    assert.equal(plan.refundSignupBonus, false);
  }
});

test('SEC-02 never creates a negative day counter on an inconsistent or already-refunded receipt', () => {
  const plan = buildScannerReservationReleasePlan({
    type: 'food_photo', status: 'reserved', source: 'daily_limit',
    groupKey: 'daily', periodKey: '2026-11-20', countField: 'foodPhotoScanCount',
  }, { periodKey: '2026-11-20', foodPhotoScanCount: 0 });
  assert.equal(plan.valid, true);
  assert.equal(plan.refundCount, false);
});

test('SEC-02 food-photo provider is called after reservation, and barcode keeps existing path', () => {
  const { readFileSync } = require('node:fs');
  const { join } = require('node:path');
  const index = readFileSync(join(__dirname, 'index.js'), 'utf8');
  const scan = index.split('exports.estimateFoodPhoto = onRequest(')[1]?.split('function createHttpError(')[0] || '';
  assert.ok(scan.includes("await reserveScannerUsage(authToken.uid, 'food_photo', serverAccess, { reservationId })"));
  assert.ok(scan.indexOf('await reserveScannerUsage(') < scan.indexOf('await callGeminiFoodPhotoEstimate('));
  assert.equal(scan.includes('await checkScannerUsage('), false);
  assert.ok(scan.includes('await releaseScannerUsageReservation('));
  assert.ok(index.includes("throw new Error('food_photo_reservation_id_required')"));
  const barcode = index.split('exports.lookupBarcodeProduct = onRequest(')[1]?.split('exports.estimateFoodPhoto = onRequest(')[0] || '';
  assert.ok(barcode.includes("await reserveScannerUsage(authToken.uid, 'barcode', serverAccess)"));
  assert.equal(barcode.includes('reservationId'), false);
});
