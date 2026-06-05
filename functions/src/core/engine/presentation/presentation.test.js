import { describe, expect, it } from 'vitest';
import {
  buildEngineAdaptiveInsightCards,
  buildEngineDashboardBurnEstimate,
  buildEngineDashboardHeroSummary,
  buildEngineDashboardMacroSummary,
  buildEngineDashboardProfileSummary,
  buildEngineDashboardSummary,
  buildPresentationModel,
  buildEngineTargetAlignmentInsightCards,
} from './presentation';

describe('engine presentation', () => {
  it('builds deterministic dashboard summary math', () => {
    expect(
      buildEngineDashboardSummary({
        totals: { kcal: 1600 },
        target: { kcal: 2100 },
        physiology: { bmr: 1750, tdee: 2500 },
      })
    ).toEqual({
      remainingCalories: 500,
      intakeRatio: 76,
      bmr: 1750,
      tdee: 2500,
    });
  });

  it('builds dashboard profile summary deterministically', () => {
    expect(
      buildEngineDashboardProfileSummary({
        profileInfo: { goal: 'fat_loss', currentWeightKg: 82 },
        physiology: { bmr: 1750, tdee: 2500 },
      })
    ).toEqual({
      goal: 'fat_loss',
      weightKg: 82,
      bmr: 1750,
      tdee: 2500,
    });
  });

  it('builds dashboard hero summary deterministically', () => {
    expect(
      buildEngineDashboardHeroSummary({
        totals: { kcal: 1600 },
        target: { kcal: 2100 },
      })
    ).toEqual({
      loggedCalories: 1600,
      targetCalories: 2100,
    });
  });

  it('builds dashboard macro summary deterministically', () => {
    expect(
      buildEngineDashboardMacroSummary({
        totals: { kcal: 1600, proteinG: 130, carbsG: 140, fatG: 50 },
        target: { kcal: 2100, proteinG: 170, carbsG: 200, fatG: 70 },
      })
    ).toEqual({
      kcal: { current: 1600, target: 2100 },
      protein: { current: 130, target: 170 },
      carbs: { current: 140, target: 200 },
      fat: { current: 50, target: 70 },
    });
  });


  it('estimates burned calories from resting, activity, and TEF curves', () => {
    const estimate = buildEngineDashboardBurnEstimate({
      physiology: { bmr: 1600, tdee: 2400 },
      target: { kcal: 2200 },
      now: new Date('2026-05-05T12:00:00'),
    });

    expect(estimate).toMatchObject({
      estimatedBurnedCalories: 1024,
      activeBurnEstimate: 1024,
      dailyBurnEstimate: 2400,
      restingBurnEstimate: 774,
      activityBurnEstimate: 190,
      tefBurnEstimate: 60,
      restingPool: 1600,
      activityPool: 560,
      tefPool: 240,
      nonRestingPool: 800,
      bmr: 1600,
      tdee: 2400,
    });
    expect(estimate.restingProgress).toBeCloseTo(0.4837, 4);
    expect(estimate.activityProgress).toBeCloseTo(0.34, 4);
    expect(estimate.tefProgress).toBe(0.25);
  });

  it('keeps burned calories near TDEE at the end of the day without exceeding it', () => {
    const estimate = buildEngineDashboardBurnEstimate({
      physiology: { bmr: 1600, tdee: 2400 },
      target: { kcal: 2200 },
      now: new Date('2026-05-05T23:59:00'),
    });

    expect(estimate.estimatedBurnedCalories).toBeGreaterThanOrEqual(2390);
    expect(estimate.estimatedBurnedCalories).toBeLessThanOrEqual(2400);
    expect(estimate.estimatedBurnedCalories).toBeLessThanOrEqual(estimate.tdee);
  });

  it('handles missing physiology with a conservative target-based fallback', () => {
    const estimate = buildEngineDashboardBurnEstimate({
      physiology: {},
      target: { kcal: 2000 },
      now: new Date('2026-05-05T12:00:00'),
    });

    expect(estimate.bmr).toBe(1400);
    expect(estimate.tdee).toBe(2000);
    expect(estimate.estimatedBurnedCalories).toBeGreaterThan(0);
    expect(estimate.estimatedBurnedCalories).toBeLessThanOrEqual(2000);
  });

  it('handles missing targets safely', () => {
    expect(
      buildEngineDashboardSummary({
        totals: { kcal: 1600 },
        target: {},
        physiology: {},
      })
    ).toEqual({
      remainingCalories: 0,
      intakeRatio: 0,
      bmr: 0,
      tdee: 0,
    });
  });


  it('builds target alignment smart insight cards', () => {
    expect(
      buildEngineTargetAlignmentInsightCards({
        targets: {
          alignment: {
            overall: { label: 'materially_misaligned' },
            calories: { direction: 'lower', status: 'moderate' },
            protein: { direction: 'lower', status: 'strong' },
            carbs: { direction: 'higher', status: 'slight' },
            fat: { direction: 'aligned', status: 'slight' },
            warnings: ['protein_below_floor', 'macro_kcal_mismatch_gt_10'],
          },
        },
      })
    ).toEqual([
      expect.objectContaining({
        id: 'target-alignment',
        title: 'Targets are materially off recommendation',
        tone: 'warning',
      }),
    ]);
  });

  it('builds adaptive smart insight cards from engine output', () => {
    expect(
      buildEngineAdaptiveInsightCards({
        adaptive: {
          recommendation: {
            type: 'consider_revised_recommendation',
            rationale: 'Current target is materially off recommendation.',
            confidence: { label: 'moderate' },
          },
          suggestedAdjustment: {
            reason: 'Move back toward engine targets.',
            changes: { kcal: 2200 },
          },
          targetAnalysis: {
            weightTrend: { ready: false },
          },
        },
        recommendations: {
          primary: {
            type: 'consider_revised_recommendation',
            rationale: 'Current target is materially off recommendation.',
            confidence: { label: 'moderate' },
          },
          suggestedAdjustment: {
            reason: 'Move back toward engine targets.',
            changes: { kcal: 2200 },
          },
        },
        progress: {
          weightTrend: { ready: false },
        },
      })
    ).toEqual([
      expect.objectContaining({
        id: 'adaptive-recommendation',
        title: 'Revisit your target setup',
      }),
      expect.objectContaining({
        id: 'adaptive-suggested-adjustment',
      }),
      expect.objectContaining({
        id: 'weight-trend-readiness',
        title: 'Weight trend not ready',
      }),
    ]);
  });

  it('builds a presentation model with smart insights', () => {
    const model = buildPresentationModel({
      adaptive: {
        recommendation: { type: 'keep_current_target', rationale: 'Looks sustainable.' },
      },
      recommendations: {
        primary: { type: 'keep_current_target', rationale: 'Looks sustainable.' },
      },
      progress: {
        weightTrend: { ready: true, direction: 'down', deltaKg: -0.4 },
      },
      targets: {
        alignment: {
          overall: { label: 'well_aligned' },
          warnings: [],
        },
      },
    });

    expect(model.smartInsights).toHaveLength(3);
    expect(model.smartInsights[0]).toMatchObject({
      id: 'target-alignment',
      title: 'Targets are aligned',
    });
    expect(model.smartInsights[1]).toMatchObject({
      id: 'adaptive-recommendation',
      title: 'Current target looks reasonable',
    });
    expect(model.smartInsights[2]).toMatchObject({
      id: 'weight-trend-readiness',
      title: 'Weight trend signal',
    });
  });

});
