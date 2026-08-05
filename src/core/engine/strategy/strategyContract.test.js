import { describe, expect, it } from 'vitest';
import {
  buildEmptyBrainStrategy,
  createBrainStrategy,
} from './strategyContract.js';
import {
  BRAIN_STRATEGY_STATUSES,
  BRAIN_STRATEGY_VERSION,
} from './strategyTypes.js';

describe('Brain strategy contract', () => {
  it('builds a safe inactive strategy contract', () => {
    const strategy = buildEmptyBrainStrategy();

    expect(strategy).toMatchObject({
      version: BRAIN_STRATEGY_VERSION,
      status: BRAIN_STRATEGY_STATUSES.inactive,
      strategyId: '',
      primaryObjective: '',
      actions: [],
      successCriteria: [],
      confidence: 'none',
      lifecycle: {
        version: 'brain_strategy_lifecycle_v1',
        event: 'inactive',
        completion: { isComplete: false },
      },
      guardrails: {
        respectsActiveTarget: true,
        canAutoApplyTargetChange: false,
        canTriggerTargetChangeAlone: false,
        memoryCanCreateStrategyAlone: false,
        observedTdeeCanCreateStrategyAlone: false,
      },
      persistence: {
        required: false,
        schemaChangeRequired: false,
        mode: 'transient_lifecycle_recompute',
      },
    });
  });

  it('normalizes bounded actions and never permits automatic target changes', () => {
    const strategy = createBrainStrategy({
      status: 'active',
      strategyId: 'strategy.test',
      horizonDays: 90,
      primaryObjective: 'stabilize_current_targets',
      supportingObjectives: ['one', 'two', 'three'],
      actions: [
        { type: 'one', priority: 5, canAutoApply: true, canChangeTargets: true },
        { type: 'two', priority: 100 },
        { type: 'three', priority: 50 },
        { type: 'four', priority: 40 },
      ],
      successCriteria: [
        { type: 'one', targetValue: 1 },
        { type: 'two', targetValue: 2 },
        { type: 'three', targetValue: 3 },
        { type: 'four', targetValue: 4 },
        { type: 'five', targetValue: 5 },
      ],
      guardrails: {
        canAutoApplyTargetChange: true,
        canTriggerTargetChangeAlone: true,
        memoryCanCreateStrategyAlone: true,
        observedTdeeCanCreateStrategyAlone: true,
      },
      persistence: {
        required: true,
        schemaChangeRequired: true,
      },
    });

    expect(strategy.horizonDays).toBe(30);
    expect(strategy.supportingObjectives).toEqual(['one', 'two']);
    expect(strategy.actions).toHaveLength(3);
    expect(strategy.actions.map((action) => action.type)).toEqual(['two', 'three', 'four']);
    expect(strategy.actions.every((action) => !action.canAutoApply && !action.canChangeTargets)).toBe(true);
    expect(strategy.successCriteria).toHaveLength(4);
    expect(strategy.guardrails).toMatchObject({
      canAutoApplyTargetChange: false,
      canTriggerTargetChangeAlone: false,
      memoryCanCreateStrategyAlone: false,
      observedTdeeCanCreateStrategyAlone: false,
    });
    expect(strategy.persistence).toMatchObject({
      required: false,
      schemaChangeRequired: false,
    });
  });
  it('marks memory-derived success criteria advisory and normalizes lifecycle trace sources', () => {
    const strategy = createBrainStrategy({
      status: 'active',
      strategyId: 'strategy.memory.test',
      primaryObjective: 'stabilize_current_targets',
      successCriteria: [
        { id: 'tracked', type: 'review_window_completed', targetValue: 7 },
        { id: 'memory', type: 'protein_target_days', targetValue: 5, source: 'brain_memory' },
      ],
      source: {
        targetId: 'target-1',
        evidenceFingerprint: 'evidence.test',
        materialEvidenceFingerprint: 'material.test',
      },
      lifecycle: {
        terminalEvidenceFingerprint: 'evidence.test',
        terminalMaterialEvidenceFingerprint: 'material.test',
      },
    });

    expect(strategy.successCriteria.find((item) => item.id === 'tracked')?.trackingMode).toBe('tracked');
    expect(strategy.successCriteria.find((item) => item.id === 'memory')?.trackingMode).toBe('advisory');
    expect(strategy.source).toMatchObject({
      targetId: 'target-1',
      evidenceFingerprint: 'evidence.test',
      materialEvidenceFingerprint: 'material.test',
    });
    expect(strategy.lifecycle).toMatchObject({
      terminalEvidenceFingerprint: 'evidence.test',
      terminalMaterialEvidenceFingerprint: 'material.test',
    });
  });

});
