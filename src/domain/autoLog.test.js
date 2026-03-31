import { describe, expect, it } from 'vitest';

import {
  AUTO_LOG_PREMIUM_STATE,
  buildAutoLogTemplateStateSignature,
  normalizeAutoLogState,
  resolveAutoLogBackfillDayKeys,
} from './autoLog';

describe('autoLog domain', () => {
  it('returns today when premium starts after a free entitlement sync on the same day', () => {
    expect(
      resolveAutoLogBackfillDayKeys(
        {
          lastAutoLogCheckDayKey: '',
          lastEntitlementSyncDayKey: '2026-03-20',
          lastPremiumState: AUTO_LOG_PREMIUM_STATE.FREE,
        },
        '2026-03-20',
        undefined,
        { isPremium: true }
      )
    ).toEqual(['2026-03-20']);
  });

  it('does not backfill free-period days when premium resumes later', () => {
    expect(
      resolveAutoLogBackfillDayKeys(
        {
          lastAutoLogCheckDayKey: '2026-03-10',
          lastEntitlementSyncDayKey: '2026-03-20',
          lastPremiumState: AUTO_LOG_PREMIUM_STATE.FREE,
        },
        '2026-03-20',
        undefined,
        { isPremium: true }
      )
    ).toEqual(['2026-03-20']);
  });

  it('continues normal premium backfill after a prior premium reconciliation', () => {
    expect(
      resolveAutoLogBackfillDayKeys(
        {
          lastAutoLogCheckDayKey: '2026-03-18',
          lastEntitlementSyncDayKey: '2026-03-18',
          lastPremiumState: AUTO_LOG_PREMIUM_STATE.PREMIUM,
          lastTemplateStateSignature: 'unchanged',
        },
        '2026-03-20',
        undefined,
        {
          isPremium: true,
          templateStateSignature: 'unchanged',
        }
      )
    ).toEqual(['2026-03-19', '2026-03-20']);
  });

  it('re-runs today when recurring template state changes on the same day', () => {
    expect(
      resolveAutoLogBackfillDayKeys(
        {
          lastAutoLogCheckDayKey: '2026-03-20',
          lastEntitlementSyncDayKey: '2026-03-20',
          lastPremiumState: AUTO_LOG_PREMIUM_STATE.PREMIUM,
          lastTemplateStateSignature: 'before',
        },
        '2026-03-20',
        undefined,
        {
          isPremium: true,
          templateStateSignature: 'after',
        }
      )
    ).toEqual(['2026-03-20']);
  });

  it('builds a stable recurring template signature', () => {
    const left = buildAutoLogTemplateStateSignature([
      {
        id: 'b',
        name: 'Meal B',
        defaultServings: 2,
        proteinG: 20,
        carbsG: 10,
        fatG: 5,
        kcal: 165,
        recurringLog: {
          enabled: true,
          isInfinite: true,
          startDate: '2026-03-20',
          endDate: '',
          daysOfWeek: [5, 1],
        },
      },
      {
        id: 'a',
        name: 'Meal A',
        defaultServings: 1,
        proteinG: 10,
        carbsG: 5,
        fatG: 2,
        kcal: 78,
        recurringLog: {
          enabled: true,
          isInfinite: true,
          startDate: '2026-03-20',
          endDate: '',
          daysOfWeek: [0, 2],
        },
      },
    ]);
    const right = buildAutoLogTemplateStateSignature([
      {
        id: 'a',
        name: 'Meal A',
        defaultServings: 1,
        proteinG: 10,
        carbsG: 5,
        fatG: 2,
        kcal: 78,
        recurringLog: {
          enabled: true,
          isInfinite: true,
          startDate: '2026-03-20',
          endDate: '',
          daysOfWeek: [2, 0],
        },
      },
      {
        id: 'b',
        name: 'Meal B',
        defaultServings: 2,
        proteinG: 20,
        carbsG: 10,
        fatG: 5,
        kcal: 165,
        recurringLog: {
          enabled: true,
          isInfinite: true,
          startDate: '2026-03-20',
          endDate: '',
          daysOfWeek: [1, 5],
        },
      },
    ]);

    expect(left).toBe(right);
  });

  it('normalizes lastPremiumState safely', () => {
    expect(
      normalizeAutoLogState({ lastPremiumState: 'premium' }).lastPremiumState
    ).toBe('premium');
    expect(
      normalizeAutoLogState({ lastPremiumState: 'free' }).lastPremiumState
    ).toBe('free');
    expect(
      normalizeAutoLogState({ lastPremiumState: 'other' }).lastPremiumState
    ).toBe('');
  });
});
