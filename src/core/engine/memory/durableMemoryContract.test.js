import { describe, expect, it } from 'vitest';

import {
  PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION,
  PERSISTED_BRAIN_MEMORY_VERSION,
  buildBrainMemorySourceFingerprint,
  buildPersistedBrainMemorySnapshot,
  inspectPersistedBrainMemorySnapshot,
} from './durableMemoryContract.js';
import { BRAIN_MEMORY_GUIDANCE_VERSION } from './memoryGuidance.js';
import { BRAIN_MEMORY_VERSION, createBrainMemoryItem } from './memoryTypes.js';

function buildMemory(overrides = {}) {
  return {
    status: 'available',
    evidenceWindow: {
      startDate: '2026-06-01',
      endDate: '2026-06-21',
      label: '21 days',
      days: 21,
    },
    dataQuality: {
      label: 'good',
      score: 78,
      coverage: 85,
      totalDays: 21,
      loggedDays: 18,
      distinctWeeks: 3,
      targetChangeCount: 0,
      phaseChangeCount: 0,
      canJudgeFoodPatterns: true,
      canJudgeLoggingPattern: true,
      reasons: [],
    },
    patterns: [
      createBrainMemoryItem({
        type: 'recurring_weekend_drift',
        classification: 'risk',
        status: 'active',
        direction: 'stable',
        occurrences: 4,
        eligibleOccurrences: 6,
        occurrenceRate: 66.7,
        distinctWeeks: 3,
        confidenceScore: 74,
        evidenceWindow: {
          startDate: '2026-06-01',
          endDate: '2026-06-21',
          label: '21 days',
          days: 21,
        },
        evidenceIds: ['evidence.memory.recurring_weekend_drift'],
        signalIds: ['signal.memory.recurring_weekend_drift'],
        supportingDayKeys: ['2026-06-06', '2026-06-13', '2026-06-20'],
        contradictingDayKeys: [],
        reasons: ['memory_repeated_weekend_drift'],
        canInformFutureGuidance: true,
        canInfluenceGuidance: true,
      }),
    ],
    ...overrides,
  };
}

describe('persisted Brain memory contract', () => {
  it('builds a deterministic bounded snapshot without raw payload data', () => {
    const first = buildPersistedBrainMemorySnapshot(buildMemory(), null, {
      todayKey: '2026-06-21',
      generatedAtMs: 100,
    });
    const second = buildPersistedBrainMemorySnapshot(buildMemory(), null, {
      todayKey: '2026-06-21',
      generatedAtMs: 999,
    });

    expect(first).toMatchObject({
      schemaVersion: PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION,
      memoryVersion: BRAIN_MEMORY_VERSION,
      durabilityVersion: PERSISTED_BRAIN_MEMORY_VERSION,
      guidanceVersion: BRAIN_MEMORY_GUIDANCE_VERSION,
      shouldPersist: true,
      lastReconciledDayKey: '2026-06-21',
    });
    expect(first.sourceFingerprint).toBe(second.sourceFingerprint);
    expect(first.patterns[0]).not.toHaveProperty('payload');
    expect(first.patterns[0].durability).toMatchObject({
      source: 'computed',
      supportingWindowCount: 1,
      firstSupportedDayKey: '2026-06-06',
      lastSupportedDayKey: '2026-06-20',
    });
  });

  it('suppresses unchanged and lower-quality replacement snapshots', () => {
    const previous = buildPersistedBrainMemorySnapshot(buildMemory(), null, {
      todayKey: '2026-06-21',
      generatedAtMs: 100,
    });
    const unchanged = buildPersistedBrainMemorySnapshot(buildMemory(), previous, {
      todayKey: '2026-06-21',
      generatedAtMs: 200,
    });
    const lowerQuality = buildPersistedBrainMemorySnapshot(buildMemory({
      dataQuality: {
        ...buildMemory().dataQuality,
        score: 35,
        coverage: 40,
      },
    }), previous, {
      todayKey: '2026-06-21',
      generatedAtMs: 300,
    });

    expect(unchanged.sourceFingerprint).toBe(previous.sourceFingerprint);
    expect(unchanged.persistenceReason).toBe('persisted_memory_unchanged');
    expect(lowerQuality.shouldPersist).toBe(false);
    expect(lowerQuality.persistenceReason).toBe('persisted_memory_lower_quality_snapshot_blocked');
  });

  it('rejects incompatible versions and fingerprint tampering', () => {
    const snapshot = buildPersistedBrainMemorySnapshot(buildMemory(), null, {
      todayKey: '2026-06-21',
    });

    expect(inspectPersistedBrainMemorySnapshot({
      ...snapshot,
      schemaVersion: 2,
    })).toMatchObject({ valid: false, reason: 'persisted_memory_schema_version_mismatch' });

    expect(inspectPersistedBrainMemorySnapshot({
      ...snapshot,
      sourceFingerprint: '',
    })).toMatchObject({ valid: false, reason: 'persisted_memory_fingerprint_missing' });

    expect(inspectPersistedBrainMemorySnapshot({
      ...snapshot,
      sourceFingerprint: 'tampered',
    })).toMatchObject({ valid: false, reason: 'persisted_memory_fingerprint_mismatch' });
  });

  it('normalizes untrusted nested patterns before persisted memory can be consumed', () => {
    const base = buildPersistedBrainMemorySnapshot(buildMemory(), null, {
      todayKey: '2026-06-21',
      generatedAtMs: 100,
    });
    const untrustedPatterns = [
      {
        ...base.patterns[0],
        type: 'unsupported_memory_type',
        canTriggerTargetChangeAlone: true,
      },
      {
        ...base.patterns[0],
        type: 'recurring_protein_miss',
        classification: 'authority',
        status: 'permanent',
        confidence: 'absolute',
        occurrences: 999999,
        confidenceScore: 999,
        evidenceIds: Array.from({ length: 40 }, (_, index) => `evidence.${index}`),
        supportingDayKeys: [
          'not-a-day',
          ...Array.from(
            { length: 80 },
            (_, index) => `2026-06-${String((index % 28) + 1).padStart(2, '0')}`
          ),
        ],
        canTriggerTargetChangeAlone: true,
      },
    ];
    const sourceFingerprint = buildBrainMemorySourceFingerprint({
      ...base,
      patterns: untrustedPatterns,
    });
    const inspected = inspectPersistedBrainMemorySnapshot({
      ...base,
      sourceFingerprint,
      patterns: untrustedPatterns,
    });

    expect(inspected.valid).toBe(true);
    expect(inspected.snapshot.patterns).toHaveLength(1);
    expect(inspected.snapshot.patterns[0]).toMatchObject({
      type: 'recurring_protein_miss',
      classification: 'context',
      status: 'insufficient',
      confidence: 'none',
      occurrences: 10000,
      confidenceScore: 100,
      canTriggerTargetChangeAlone: false,
    });
    expect(inspected.snapshot.patterns[0].evidenceIds).toHaveLength(20);
    expect(inspected.snapshot.patterns[0].supportingDayKeys.length).toBeLessThanOrEqual(60);
    expect(inspected.snapshot.patterns[0].supportingDayKeys).not.toContain('not-a-day');
  });

  it('keeps the fingerprint stable across object key ordering', () => {
    const memory = buildMemory();
    expect(buildBrainMemorySourceFingerprint(memory)).toBe(
      buildBrainMemorySourceFingerprint({
        patterns: memory.patterns,
        dataQuality: memory.dataQuality,
        evidenceWindow: memory.evidenceWindow,
      })
    );
  });
});
