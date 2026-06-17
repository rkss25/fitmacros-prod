import { describe, expect, it } from 'vitest';

import {
  AUTO_LOG_SLOT_STATUS,
  normalizeAutoLogState,
} from './autoLog';

describe('autoLog legacy state helpers', () => {
  it('normalizes legacy auto-log state for profile reads', () => {
    expect(
      normalizeAutoLogState({
        lastAutoLogCheckDayKey: '2026-06-17',
        lastEntitlementSyncDayKey: '2026-06-16',
        lastPremiumState: 'premium',
        lastTemplateStateSignature: 'tpl-a',
        lastActiveDayKey: '2026-06-17',
        pendingDayKeys: ['invalid', '2026-06-15', '2026-06-15'],
        unresolvedDayKeys: ['2026-06-14'],
      })
    ).toEqual({
      lastAutoLogCheckDayKey: '2026-06-17',
      lastEntitlementSyncDayKey: '2026-06-16',
      lastPremiumState: 'premium',
      lastTemplateStateSignature: 'tpl-a',
      lastActiveDayKey: '2026-06-17',
      pendingDayKeys: ['2026-06-15'],
      unresolvedDayKeys: ['2026-06-14'],
    });
  });

  it('keeps slot statuses available for deleting server-created auto-log entries', () => {
    expect(AUTO_LOG_SLOT_STATUS).toEqual({
      LOGGED: 'logged',
      DELETED: 'deleted',
    });
  });
});
