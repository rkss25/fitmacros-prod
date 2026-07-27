import { describe, expect, it } from 'vitest';

import { createBrainStrategy } from '../strategy/strategyContract.js';
import {
  BRAIN_STRATEGY_ACTION_TYPES,
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
} from '../strategy/strategyTypes.js';
import {
  BRAIN_STRATEGY_EVIDENCE_TRENDS,
  BRAIN_STRATEGY_LIFECYCLE_EVENTS,
} from '../strategy/strategyLifecycleTypes.js';
import { buildStrategySurfacePresentation } from './strategyPresentation.js';

function buildLoggingStrategy(overrides = {}) {
  return createBrainStrategy({
    status: BRAIN_STRATEGY_STATUSES.active,
    strategyId: 'strategy.improve_logging.test',
    generatedForDayKey: '2026-07-21',
    horizonDays: 7,
    primaryObjective: BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency,
    actions: [
      {
        type: BRAIN_STRATEGY_ACTION_TYPES.completeDailyLogging,
        priority: 100,
        parameters: { minimumCompleteDays: 5, horizonDays: 7 },
      },
      {
        type: BRAIN_STRATEGY_ACTION_TYPES.holdCurrentTargets,
        priority: 80,
      },
    ],
    successCriteria: [
      { type: 'complete_logging_days', targetValue: 5, unit: 'days' },
      { type: 'logging_coverage_percent', targetValue: 70, unit: 'percent' },
    ],
    review: {
      trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCompleteLoggingDays,
      threshold: 5,
      unit: 'logged_days',
    },
    confidence: 'moderate',
    confidenceScore: 70,
    evidenceIds: ['evidence.logging.coverage'],
    signalIds: ['signal.logging.coverage'],
    source: { recommendationType: 'improve_logging_first' },
    lifecycle: {
      event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.continued,
      evidenceTrend: BRAIN_STRATEGY_EVIDENCE_TRENDS.strengthened,
      completion: {
        satisfiedCriterionIds: ['strategy.success.complete_logging_days'],
        pendingCriterionIds: ['strategy.success.logging_coverage_percent'],
      },
    },
    ...overrides,
  });
}

describe('strategyPresentation', () => {
  it('uses one shared strategy title across Today and Insights', () => {
    const model = buildStrategySurfacePresentation(buildLoggingStrategy());

    expect(model.visible).toBe(true);
    expect(model.title).toBe('Current focus: Build a complete logging week');
    expect(model.todayCards[0].title).toBe(model.title);
    expect(model.insightsCards[0].title).toBe(model.title);
    expect(model.todayCards[0].description).toContain('Do this now:');
    expect(model.insightsCards.map((card) => card.description)).toEqual(expect.arrayContaining([
      expect.stringContaining('Why this plan:'),
      expect.stringContaining('How progress is assessed:'),
      expect.stringContaining('Review point: after 5 complete logging days.'),
    ]));
  });

  it('keeps target-review strategies explicitly review-only', () => {
    const strategy = createBrainStrategy({
      status: BRAIN_STRATEGY_STATUSES.active,
      strategyId: 'strategy.evaluate_decrease.test',
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieDecrease,
      actions: [
        {
          type: BRAIN_STRATEGY_ACTION_TYPES.reviewSuggestedAdjustment,
          priority: 100,
          requiresUserDecision: true,
          parameters: {
            suggestedChanges: { kcal: 2100, proteinG: 165 },
          },
        },
        {
          type: BRAIN_STRATEGY_ACTION_TYPES.holdCurrentTargetsUntilReview,
          priority: 90,
        },
      ],
      successCriteria: [
        { type: 'target_review_completed', targetValue: 1, unit: 'review' },
      ],
      review: {
        trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterTargetReview,
        threshold: 1,
        unit: 'review',
      },
      confidence: 'moderate',
      source: {
        recommendationType: 'consider_lowering_calories',
      },
      lifecycle: {
        event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.started,
      },
      guardrails: {
        manualTargetProtected: true,
      },
    });

    const model = buildStrategySurfacePresentation(strategy);
    const insightsText = model.insightsCards.map((card) => card.description).join(' ');

    expect(model.title).toBe('Current focus: Review a possible calorie decrease');
    expect(insightsText).toContain('before deciding whether it fits your plan');
    expect(insightsText).toContain('the decision remains yours');
    expect(insightsText).toContain('Your manual target remains unchanged.');
    expect(insightsText).not.toContain('apply automatically');
  });

  it('labels memory-derived criteria as advisory instead of counting them as completion gates', () => {
    const model = buildStrategySurfacePresentation(buildLoggingStrategy({
      successCriteria: [
        {
          id: 'tracked.logging',
          type: 'complete_logging_days',
          targetValue: 5,
          unit: 'days',
          trackingMode: 'tracked',
        },
        {
          id: 'advisory.protein',
          type: 'protein_target_days',
          targetValue: 5,
          unit: 'days',
          source: 'brain_memory',
          trackingMode: 'advisory',
        },
      ],
      lifecycle: {
        event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.continued,
        completion: {
          satisfiedCriterionIds: ['tracked.logging'],
          pendingCriterionIds: [],
        },
      },
    }));
    const progressCard = model.insightsCards.find((card) => card.id.includes('progress'));

    expect(progressCard.description).toContain('1 of 1 tracked criteria');
    expect(progressCard.description).toContain('Supporting context to watch: 5 days near the protein target');
  });

  it('does not surface inactive or terminal strategies as a current plan', () => {
    const inactive = buildStrategySurfacePresentation(createBrainStrategy());
    const completed = buildStrategySurfacePresentation(buildLoggingStrategy({
      status: BRAIN_STRATEGY_STATUSES.completed,
      lifecycle: { event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.completed },
    }));

    expect(inactive.visible).toBe(false);
    expect(inactive.todayCards).toEqual([]);
    expect(completed.visible).toBe(false);
    expect(completed.insightsCards).toEqual([]);
  });

  it('uses warning presentation when supporting evidence weakens', () => {
    const model = buildStrategySurfacePresentation(buildLoggingStrategy({
      lifecycle: {
        event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.held,
        evidenceTrend: BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened,
      },
    }));

    expect(model.statusLabel).toBe('Holding');
    expect(model.tone).toBe('warning');
    expect(model.insightsCards[1].description).toContain('Supporting evidence has weakened');
  });
});
