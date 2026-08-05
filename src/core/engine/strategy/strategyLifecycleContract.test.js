import { describe, expect, it } from 'vitest';
import {
  buildEmptyBrainStrategyLifecycle,
  createBrainStrategyLifecycle,
} from './strategyLifecycleContract.js';
import {
  BRAIN_STRATEGY_EVIDENCE_TRENDS,
  BRAIN_STRATEGY_LIFECYCLE_EVENTS,
  BRAIN_STRATEGY_LIFECYCLE_VERSION,
} from './strategyLifecycleTypes.js';

describe('Brain strategy lifecycle contract', () => {
  it('builds a safe inactive lifecycle state', () => {
    expect(buildEmptyBrainStrategyLifecycle()).toMatchObject({
      version: BRAIN_STRATEGY_LIFECYCLE_VERSION,
      event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.inactive,
      ageDays: 0,
      continuationCount: 0,
      weakEvidenceDays: 0,
      evidenceTrend: BRAIN_STRATEGY_EVIDENCE_TRENDS.none,
      completion: { isComplete: false },
      hysteresis: { replacementAllowed: false },
    });
  });

  it('normalizes bounded lifecycle counters and stable lists', () => {
    const lifecycle = createBrainStrategyLifecycle({
      event: 'continued',
      ageDays: -5,
      continuationCount: 99999,
      weakEvidenceDays: 4,
      evidenceTrend: 'strengthened',
      terminalEvidenceFingerprint: 'evidence.window.test',
      terminalMaterialEvidenceFingerprint: 'material.test',
      completion: {
        isComplete: true,
        satisfiedCriterionIds: ['criterion.one', 'criterion.one'],
      },
      hysteresis: {
        minimumHoldDays: 90,
        replacementAllowed: true,
      },
    });

    expect(lifecycle.ageDays).toBe(0);
    expect(lifecycle.continuationCount).toBe(3650);
    expect(lifecycle.weakEvidenceDays).toBe(4);
    expect(lifecycle.evidenceTrend).toBe(BRAIN_STRATEGY_EVIDENCE_TRENDS.strengthened);
    expect(lifecycle.terminalEvidenceFingerprint).toBe('evidence.window.test');
    expect(lifecycle.terminalMaterialEvidenceFingerprint).toBe('material.test');
    expect(lifecycle.completion.satisfiedCriterionIds).toEqual(['criterion.one']);
    expect(lifecycle.hysteresis.minimumHoldDays).toBe(30);
    expect(lifecycle.hysteresis.replacementAllowed).toBe(true);
  });
});
