import { describe, expect, it } from 'vitest';

import { buildPersistedBrainMemorySnapshot } from './durableMemoryContract.js';
import { reconcileBrainMemoryState } from './memoryReconciliation.js';
import { createBrainMemoryItem } from './memoryTypes.js';

function pattern(status = 'active', overrides = {}) {
  return createBrainMemoryItem({
    type: 'recurring_protein_miss',
    classification: 'risk',
    status,
    occurrences: 5,
    eligibleOccurrences: 8,
    occurrenceRate: 62.5,
    distinctWeeks: 3,
    confidenceScore: status === 'resolved' ? 65 : 72,
    evidenceWindow: {
      startDate: '2026-06-01',
      endDate: '2026-06-21',
      label: '21 days',
      days: 21,
    },
    supportingDayKeys: ['2026-06-03', '2026-06-10', '2026-06-17'],
    contradictingDayKeys: status === 'resolved' ? ['2026-06-19', '2026-06-20', '2026-06-21'] : [],
    canInformFutureGuidance: status === 'active',
    canInfluenceGuidance: status === 'active',
    ...overrides,
  });
}

function persistedSnapshot() {
  return buildPersistedBrainMemorySnapshot({
    evidenceWindow: { startDate: '2026-06-01', endDate: '2026-06-21', label: '21 days', days: 21 },
    dataQuality: {
      label: 'good', score: 75, coverage: 85, totalDays: 21, loggedDays: 18,
      distinctWeeks: 3, targetChangeCount: 0, phaseChangeCount: 0,
      canJudgeFoodPatterns: true, canJudgeLoggingPattern: true, reasons: [],
    },
    patterns: [pattern()],
  }, null, { todayKey: '2026-06-21' });
}

function shortComputedState(items = []) {
  return {
    evidenceWindow: { startDate: '2026-06-22', endDate: '2026-06-28', label: '7 days', days: 7 },
    dataQuality: {
      label: 'limited', score: 42, coverage: 57, totalDays: 7, loggedDays: 4,
      distinctWeeks: 1, targetChangeCount: 0, phaseChangeCount: 0,
      canJudgeFoodPatterns: false, canJudgeLoggingPattern: true, reasons: [],
    },
    items,
  };
}

describe('durable Brain memory reconciliation', () => {
  it('carries a mature active pattern across a shorter current window', () => {
    const result = reconcileBrainMemoryState({
      computedState: shortComputedState([]),
      persistedMemory: persistedSnapshot(),
      todayKey: '2026-06-28',
    });

    expect(result.items[0]).toMatchObject({
      type: 'recurring_protein_miss',
      status: 'active',
      canInfluenceGuidance: true,
      durability: {
        source: 'persisted_carry_forward',
        carriedAtDayKey: '2026-06-28',
      },
    });
    expect(result.durability).toMatchObject({
      persistedMemoryUsed: true,
      carriedPatternTypes: ['recurring_protein_miss'],
      canTriggerTargetChangeAlone: false,
    });
  });

  it('keeps fresh computed resolution authoritative over persisted active memory', () => {
    const resolved = pattern('resolved', {
      evidenceWindow: { startDate: '2026-06-08', endDate: '2026-06-28', label: '21 days', days: 21 },
    });
    const result = reconcileBrainMemoryState({
      computedState: {
        ...shortComputedState([resolved]),
        evidenceWindow: resolved.evidenceWindow,
        dataQuality: {
          ...shortComputedState().dataQuality,
          score: 78,
          coverage: 90,
          totalDays: 21,
          loggedDays: 19,
          distinctWeeks: 3,
          canJudgeFoodPatterns: true,
        },
      },
      persistedMemory: persistedSnapshot(),
      todayKey: '2026-06-28',
    });

    expect(result.items[0]).toMatchObject({
      status: 'resolved',
      canInfluenceGuidance: false,
      durability: { source: 'reconciled_computed' },
    });
  });

  it('reduces persisted authority after a target or program-phase change', () => {
    const result = reconcileBrainMemoryState({
      computedState: {
        ...shortComputedState([]),
        dataQuality: {
          ...shortComputedState().dataQuality,
          targetChangeCount: 1,
          phaseChangeCount: 1,
        },
      },
      persistedMemory: persistedSnapshot(),
      todayKey: '2026-06-28',
    });

    expect(result.items[0]).toMatchObject({
      status: 'emerging',
      canInfluenceGuidance: false,
    });
    expect(result.items[0].reasons).toContain('memory_persisted_context_change_reduced_confidence');
  });


  it('decays stale active support and drops expired resolved context', () => {
    const staleActivePattern = pattern('active', {
      evidenceWindow: { startDate: '2026-04-01', endDate: '2026-04-21', label: '21 days', days: 21 },
      supportingDayKeys: ['2026-04-03', '2026-04-10', '2026-04-17'],
      contradictingDayKeys: ['2026-06-20'],
    });
    const staleActiveSnapshot = buildPersistedBrainMemorySnapshot({
      evidenceWindow: staleActivePattern.evidenceWindow,
      dataQuality: {
        label: 'good', score: 75, coverage: 85, totalDays: 21, loggedDays: 18,
        distinctWeeks: 3, targetChangeCount: 0, phaseChangeCount: 0,
        canJudgeFoodPatterns: true, canJudgeLoggingPattern: true, reasons: [],
      },
      patterns: [staleActivePattern],
    }, null, { todayKey: '2026-04-21' });

    const activeResult = reconcileBrainMemoryState({
      computedState: shortComputedState([]),
      persistedMemory: staleActiveSnapshot,
      todayKey: '2026-06-28',
    });

    expect(activeResult.items[0]).toMatchObject({
      status: 'emerging',
      canInfluenceGuidance: false,
    });
    expect(activeResult.items[0].reasons).toContain('memory_persisted_confidence_decayed');

    const staleResolvedPattern = pattern('resolved', {
      evidenceWindow: { startDate: '2026-02-01', endDate: '2026-02-21', label: '21 days', days: 21 },
      supportingDayKeys: ['2026-02-03', '2026-02-10', '2026-02-17'],
      contradictingDayKeys: ['2026-02-19', '2026-02-20', '2026-02-21'],
    });
    const staleResolvedSnapshot = buildPersistedBrainMemorySnapshot({
      evidenceWindow: staleResolvedPattern.evidenceWindow,
      dataQuality: {
        label: 'good', score: 75, coverage: 85, totalDays: 21, loggedDays: 18,
        distinctWeeks: 3, targetChangeCount: 0, phaseChangeCount: 0,
        canJudgeFoodPatterns: true, canJudgeLoggingPattern: true, reasons: [],
      },
      patterns: [staleResolvedPattern],
    }, null, { todayKey: '2026-02-21' });

    const resolvedResult = reconcileBrainMemoryState({
      computedState: shortComputedState([]),
      persistedMemory: staleResolvedSnapshot,
      todayKey: '2026-06-28',
    });

    expect(resolvedResult.items).toEqual([]);
  });

  it('discards incompatible persisted checkpoints instead of trusting them', () => {
    const result = reconcileBrainMemoryState({
      computedState: shortComputedState([]),
      persistedMemory: { schemaVersion: 999 },
      todayKey: '2026-06-28',
    });

    expect(result.items).toEqual([]);
    expect(result.durability).toMatchObject({
      status: 'persisted_memory_ignored',
      persistedMemoryUsed: false,
      reason: 'persisted_memory_schema_version_mismatch',
    });
  });
});
