import { describe, expect, it } from 'vitest';
import { buildEngineStrategyState } from './strategyPlanner.js';
import {
  BRAIN_STRATEGY_ACTION_TYPES,
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
} from './strategyTypes.js';

function buildRecommendationState(type, options = {}) {
  const candidate = {
    id: `adaptive.${type}`,
    confidence: options.confidence || 'high',
    evidenceIds: [`evidence.${type}`],
    signalIds: [`signal.${type}`],
    decisionId: `decision.${type}`,
    decision: { id: `decision.${type}` },
    payload: { type },
  };

  return {
    primary: { type },
    suggestedAdjustment: options.suggestedAdjustment || null,
    selectedCandidates: [candidate],
    evidence: {
      evidenceIds: candidate.evidenceIds,
      signalIds: candidate.signalIds,
      decisionIds: [candidate.decisionId],
    },
  };
}

function buildBaseInput(overrides = {}) {
  return {
    recommendations: buildRecommendationState('keep_current_target'),
    adaptive: {
      viability: { status: 'valid' },
      targetAnalysis: { confidence: { label: 'high' } },
      recommendation: { type: 'keep_current_target' },
    },
    memory: {
      patterns: [],
      guidance: {
        primaryRiskType: '',
        primaryStrengthType: '',
      },
    },
    targets: {
      active: {
        kcal: 2200,
        proteinG: 160,
        carbsG: 220,
        fatG: 70,
        goal: 'cut',
        source: 'user_override',
        effectiveDate: '2026-07-01',
      },
      recommended: {
        kcal: 2300,
        proteinG: 165,
        carbsG: 230,
        fatG: 72,
        goal: 'cut',
      },
    },
    context: {
      target: { source: 'user_override' },
      programPhase: { active: null },
    },
    execution: {
      reliability: {
        canJudgeExecution: true,
      },
    },
    metabolism: {
      canTriggerTargetChangeAlone: false,
    },
    programPhase: {
      active: null,
    },
    todayKey: '2026-07-18',
    ...overrides,
  };
}

describe('Brain strategy planner', () => {
  it('does not create a strategy from memory alone', () => {
    const strategy = buildEngineStrategyState({
      memory: {
        patterns: [{
          type: 'recurring_protein_miss',
          classification: 'risk',
          status: 'active',
          canInformFutureGuidance: true,
        }],
      },
      todayKey: '2026-07-18',
    });

    expect(strategy.status).toBe(BRAIN_STRATEGY_STATUSES.inactive);
    expect(strategy.primaryObjective).toBe('');
    expect(strategy.guardrails.memoryCanCreateStrategyAlone).toBe(false);
  });

  it('builds a logging-first strategy with a bounded review window', () => {
    const strategy = buildEngineStrategyState(buildBaseInput({
      recommendations: buildRecommendationState('improve_logging_first', { confidence: 'low' }),
      adaptive: {
        viability: { status: 'questionable' },
        targetAnalysis: { confidence: { label: 'low' } },
        recommendation: { type: 'improve_logging_first' },
      },
      execution: {
        reliability: {
          canJudgeExecution: false,
        },
      },
    }));

    expect(strategy).toMatchObject({
      status: BRAIN_STRATEGY_STATUSES.active,
      horizonDays: 7,
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency,
      review: {
        trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCompleteLoggingDays,
        threshold: 5,
        dayKey: '2026-07-25',
      },
      confidence: 'low',
      guardrails: {
        manualTargetProtected: true,
        canAutoApplyTargetChange: false,
      },
    });
    expect(strategy.actions.map((action) => action.type)).toEqual([
      BRAIN_STRATEGY_ACTION_TYPES.completeDailyLogging,
      BRAIN_STRATEGY_ACTION_TYPES.holdCurrentTargets,
    ]);
    expect(strategy.successCriteria).toEqual(expect.arrayContaining([
      expect.objectContaining({ type: 'complete_logging_days', targetValue: 5 }),
      expect.objectContaining({ type: 'logging_coverage_percent', targetValue: 70 }),
    ]));
  });

  it('turns target-adjustment recommendations into review-only actions', () => {
    const suggestedAdjustment = {
      type: 'lower_calories',
      changes: { kcal: 2100, proteinG: 165, carbsG: 205, fatG: 65 },
    };
    const strategy = buildEngineStrategyState(buildBaseInput({
      recommendations: buildRecommendationState('consider_lowering_calories', {
        suggestedAdjustment,
      }),
      adaptive: {
        viability: { status: 'valid' },
        targetAnalysis: { confidence: { label: 'high' } },
        recommendation: { type: 'consider_lowering_calories' },
      },
    }));

    expect(strategy.primaryObjective).toBe(BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieDecrease);
    expect(strategy.review.trigger).toBe(BRAIN_STRATEGY_REVIEW_TRIGGERS.afterTargetReview);
    expect(strategy.actions[0]).toMatchObject({
      type: BRAIN_STRATEGY_ACTION_TYPES.reviewSuggestedAdjustment,
      requiresUserDecision: true,
      canAutoApply: false,
      canChangeTargets: false,
      parameters: {
        direction: 'decrease',
        suggestedAdjustmentType: 'lower_calories',
        suggestedChanges: suggestedAdjustment.changes,
      },
    });
    expect(strategy.guardrails).toMatchObject({
      respectsActiveTarget: true,
      manualTargetProtected: true,
      canAutoApplyTargetChange: false,
      canTriggerTargetChangeAlone: false,
    });
  });

  it('adds one guarded memory-backed supporting objective without changing the primary strategy', () => {
    const strategy = buildEngineStrategyState(buildBaseInput({
      memory: {
        patterns: [{
          type: 'recurring_protein_miss',
          classification: 'risk',
          status: 'active',
          confidence: 'high',
          confidenceScore: 84,
          evidenceIds: ['evidence.memory.protein'],
          signalIds: ['signal.memory.protein'],
          canInformFutureGuidance: true,
          canTriggerTargetChangeAlone: false,
        }],
        guidance: {
          primaryRiskType: 'recurring_protein_miss',
          primaryStrengthType: '',
        },
      },
    }));

    expect(strategy.primaryObjective).toBe(BRAIN_STRATEGY_OBJECTIVES.stabilizeCurrentTargets);
    expect(strategy.supportingObjectives).toEqual([
      BRAIN_STRATEGY_OBJECTIVES.protectProteinExecution,
    ]);
    expect(strategy.actions).toEqual(expect.arrayContaining([
      expect.objectContaining({ type: BRAIN_STRATEGY_ACTION_TYPES.holdCurrentTargets }),
      expect.objectContaining({
        type: BRAIN_STRATEGY_ACTION_TYPES.protectProteinTarget,
        canChangeTargets: false,
      }),
    ]));
    expect(strategy.source.memoryPatternTypes).toEqual(['recurring_protein_miss']);
    expect(strategy.evidenceIds).toEqual(expect.arrayContaining([
      'evidence.keep_current_target',
      'evidence.memory.protein',
    ]));
  });

  it('builds deterministic strategy ids and changes them when the target changes', () => {
    const first = buildEngineStrategyState(buildBaseInput());
    const second = buildEngineStrategyState(buildBaseInput({ todayKey: '2026-07-19' }));
    const changedTarget = buildEngineStrategyState(buildBaseInput({
      targets: {
        active: {
          kcal: 2100,
          proteinG: 160,
          carbsG: 195,
          fatG: 68,
          goal: 'cut',
          source: 'user_override',
          effectiveDate: '2026-07-19',
        },
        recommended: {
          kcal: 2300,
          proteinG: 165,
          carbsG: 230,
          fatG: 72,
          goal: 'cut',
        },
      },
    }));

    expect(first.strategyId).toBe(second.strategyId);
    expect(first.strategyId).not.toBe(changedTarget.strategyId);
    expect(first.generatedForDayKey).toBe('2026-07-18');
    expect(second.generatedForDayKey).toBe('2026-07-19');
  });

  it('blocks unsupported recommendation types rather than inventing a plan', () => {
    const strategy = buildEngineStrategyState(buildBaseInput({
      recommendations: buildRecommendationState('unknown_recommendation'),
      adaptive: {
        recommendation: { type: 'unknown_recommendation' },
      },
    }));

    expect(strategy.status).toBe(BRAIN_STRATEGY_STATUSES.blocked);
    expect(strategy.primaryObjective).toBe('');
    expect(strategy.actions).toEqual([]);
    expect(strategy.blockedReasons).toEqual([
      'strategy_unsupported_recommendation_unknown_recommendation',
    ]);
  });

  it('keeps material evidence stable when only the durable-memory window fingerprint rolls', () => {
    const memoryBase = {
      patterns: [{
        type: 'recurring_protein_miss',
        classification: 'risk',
        status: 'active',
        confidence: 'high',
        confidenceScore: 84,
        evidenceIds: ['evidence.memory.protein'],
        signalIds: ['signal.memory.protein'],
        canInformFutureGuidance: true,
        canTriggerTargetChangeAlone: false,
      }],
      guidance: {
        primaryRiskType: 'recurring_protein_miss',
        primaryStrengthType: '',
      },
    };
    const first = buildEngineStrategyState(buildBaseInput({
      memory: {
        ...memoryBase,
        durability: { sourceFingerprint: 'memory.window.2026-06-19.2026-07-18' },
      },
    }));
    const rolledWindow = buildEngineStrategyState(buildBaseInput({
      todayKey: '2026-07-19',
      memory: {
        ...memoryBase,
        durability: { sourceFingerprint: 'memory.window.2026-06-20.2026-07-19' },
      },
    }));

    expect(first.source.evidenceFingerprint).not.toBe(rolledWindow.source.evidenceFingerprint);
    expect(first.source.materialEvidenceFingerprint).toBe(
      rolledWindow.source.materialEvidenceFingerprint
    );
  });

  it('changes material evidence when stable decision ownership changes', () => {
    const first = buildEngineStrategyState(buildBaseInput());
    const changed = buildEngineStrategyState(buildBaseInput({
      recommendations: {
        ...buildRecommendationState('keep_current_target'),
        selectedCandidates: [{
          ...buildRecommendationState('keep_current_target').selectedCandidates[0],
          decisionId: 'decision.keep_current_target.changed',
          decision: { id: 'decision.keep_current_target.changed' },
        }],
        evidence: {
          evidenceIds: ['evidence.keep_current_target'],
          signalIds: ['signal.keep_current_target'],
          decisionIds: ['decision.keep_current_target.changed'],
        },
      },
    }));

    expect(first.source.materialEvidenceFingerprint).not.toBe(
      changed.source.materialEvidenceFingerprint
    );
  });

});
