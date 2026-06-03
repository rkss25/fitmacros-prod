import { describe, expect, it } from 'vitest';
import { buildProjectionTradeoffOwner } from '../brainKernel/tradeoffScoring';
import {
  buildEngineProjectionAdaptiveRecommendation,
  buildEngineProjectionAppliedMacroPlan,
  buildEngineProjectionChartPayload,
  buildEngineProjectionCoreResult,
  buildEngineProjectionInsights,
  buildEngineProjectionReportDocumentModel,
  buildEngineProjectionReportViewModel,
  buildEngineProjectionSimulationOutput,
  buildEngineProjectionDeterministicPayload,
  buildEngineProjectionScenarioBundle,
  buildEngineProjectionAdaptiveMacroTargets,
  buildEngineProjectionWeeklyPathTables,
  getEngineProjectionDirectionalBiasShift,
  runEngineProjectionScenarioTrack,
  buildEngineProjectionMacroAdjustmentSummary,
  buildEngineProjectionScenarioState,
  buildEngineProjectionScenarioFieldUpdate,
  buildEngineProjectionMacroModeState,
  buildEngineProjectionAdaptiveScenarioState,
  buildEngineProjectionTargetDateScenarioState,
  buildEngineProjectionTargetDateDetail,
  buildEngineProjectionSensitivityAnalysis,
  describeEngineProjectionTimelineImpact,
  evaluateEngineProjectionPlateauRisk,
  getEngineProjectionScenarioRead,
  getEngineProjectionTargetDateRealism,
  getEngineProjectionTimelineLabel,
  normalizeEngineProjectionScenarioInput,
  resolveEngineProjectionMacroPlan,
  solveEngineProjectionTargetDatePlan,
} from './projection';

describe('engine projection deterministic setup', () => {
  it('builds a baseline scenario state from profile and active target', () => {
    const result = buildEngineProjectionScenarioState({
      profile: {
        dateOfBirth: '1994-04-03',
        sex: 'female',
        heightCm: 167,
        currentWeightKg: 70,
        targetWeightKg: 64,
        activityLevel: 'active',
        goal: 'cut',
      },
      target: {
        kcal: 1850,
        proteinG: 150,
        carbsG: 170,
        fatG: 55,
        goal: 'cut',
      },
    });

    expect(result.sex).toBe('female');
    expect(result.goal).toBe('cut');
    expect(result.heightCm).toBe(167);
    expect(result.currentWeightKg).toBe(70);
    expect(result.targetWeightKg).toBe(64);
    expect(result.activityLevel).toBe('active');
    expect(result.calories).toBe(1850);
    expect(result.proteinInput).toBe(150);
    expect(result.carbsInput).toBe(170);
    expect(result.fatInput).toBe(55);
    expect(result.planningMode).toBe('horizon');
    expect(result.horizonMode).toBe('12w');
  });

  it('falls back to engine-derived defaults when target is absent', () => {
    const result = buildEngineProjectionScenarioState({
      profile: {
        sex: 'male',
        age: 30,
        heightCm: 180,
        currentWeightKg: 80,
        targetWeightKg: 75,
        activityLevel: 'moderate',
        goal: 'cut',
      },
      target: null,
    });

    expect(result.calories).toBeGreaterThan(0);
    expect(result.proteinInput).toBeGreaterThan(0);
    expect(result.carbsInput).toBeGreaterThanOrEqual(50);
    expect(result.fatInput).toBeGreaterThan(0);
  });

  it('normalizes scenario inputs into stable engine simulation inputs', () => {
    const result = normalizeEngineProjectionScenarioInput({
      sex: 'Female',
      age: 31,
      heightCm: 165,
      currentWeightKg: 68,
      targetWeightKg: 62,
      activityLevel: 'light',
      goal: 'cut',
      planningMode: 'targetDate',
      targetDate: '2026-06-01',
      calories: 1750,
      macroMode: 'percent',
      proteinInput: 35,
      carbsInput: 40,
      fatInput: 25,
      execution: 90,
      calorieBias: -5,
      activityBias: -12,
      proteinBias: -8,
      recoveryQuality: 45,
    });

    expect(result.sex).toBe('female');
    expect(result.planningMode).toBe('targetDate');
    expect(result.horizonWeeks).toBeGreaterThan(0);
    expect(result.macroMode).toBe('percent');
    expect(result.execution).toBe(0.9);
    expect(result.executionPercent).toBe(90);
    expect(result.consistency).toBe(0.9);
    expect(result.consistencyPercent).toBe(90);
    expect(result.calorieBias).toBe(-5);
    expect(result.activityBias).toBe(-12);
    expect(result.proteinBias).toBe(-8);
    expect(result.proteinAdherence).toBe(0.92);
    expect(result.proteinAdherencePercent).toBe(92);
    expect(result.recoveryQuality).toBe(0.45);
    expect(result.recoveryQualityPercent).toBe(45);
    expect(result.recoveryQualityLabel).toBe('Limited');
  });

  it('clamps projection influence inputs to the named practical ranges', () => {
    const result = normalizeEngineProjectionScenarioInput({
      calorieBias: 80,
      activityBias: -80,
      proteinBias: 80,
      recoveryQuality: 120,
    });

    expect(result.calorieBias).toBe(25);
    expect(result.activityBias).toBe(-25);
    expect(result.proteinBias).toBe(25);
    expect(result.recoveryQualityPercent).toBe(100);
    expect(result.recoveryQualityLabel).toBe('Strong');
  });

  it('resolves a gram-based macro plan with adequacy and risk signals', () => {
    const result = resolveEngineProjectionMacroPlan({
      macroMode: 'grams',
      calories: 1800,
      proteinInput: 160,
      carbsInput: 150,
      fatInput: 60,
      currentWeightKg: 80,
      goal: 'cut',
    });

    expect(result.calories).toBe(1800);
    expect(result.proteinG).toBe(160);
    expect(result.carbsG).toBe(150);
    expect(result.fatG).toBe(60);
    expect(result.proteinPerKg).toBe(2);
    expect(result.proteinAdequacyLabel).toBe('optimal');
    expect(result.alignmentLabel).toBe('aligned');
    expect(result.macroAlignmentRisk).toBe(false);
  });

  it('builds engine-owned projection scenario transition helpers', () => {
    expect(
      buildEngineProjectionScenarioFieldUpdate({
        previousScenario: { age: 35, birthDate: '' },
        key: 'birthDate',
        value: '1990-01-01',
      })
    ).toMatchObject({
      birthDate: '1990-01-01',
      age: 36,
    });

    expect(
      buildEngineProjectionMacroModeState({
        previousScenario: { macroMode: 'grams' },
        nextMode: 'percent',
        macroPlan: { proteinPct: 34.4, carbsPct: 40.1, fatPct: 25.5 },
      })
    ).toMatchObject({
      macroMode: 'percent',
      proteinInput: 34,
      carbsInput: 40,
      fatInput: 26,
    });

    expect(
      buildEngineProjectionAdaptiveScenarioState({
        previousScenario: { macroMode: 'grams', calories: 1800 },
        adaptiveRecommendation: { recommendedCalories: 1950 },
        adaptiveMacroRecommendation: {
          proteinG: 150,
          carbsG: 180,
          fatG: 55,
          proteinPct: 31,
          carbsPct: 37,
          fatPct: 25,
        },
      })
    ).toMatchObject({
      calories: 1950,
      proteinInput: 150,
      carbsInput: 180,
      fatInput: 55,
    });

    expect(
      buildEngineProjectionTargetDateScenarioState({
        previousScenario: { calories: 1800 },
        targetDatePlan: { requiredCalories: 2100 },
      })
    ).toMatchObject({
      calories: 2100,
    });
  });

  it('builds deterministic projection interpretation helpers in engine', () => {
    expect(
      getEngineProjectionTimelineLabel({
        goal: 'cut',
        requiredWeeklyChange: 0.35,
      })
    ).toBe('moderate');

    expect(
      buildEngineProjectionMacroAdjustmentSummary({
        macroPlan: {
          proteinG: 140,
          fatLowRisk: true,
          carbLowRisk: true,
        },
        suggestedMacros: {
          proteinG: 160,
          fatG: 60,
          carbsG: 180,
        },
      })
    ).toContain('Move protein closer to 160 g/day');

    expect(
      getEngineProjectionScenarioRead({
        goal: 'cut',
        weeklyChange: -0.4,
        consistency: 0.82,
        calorieBias: 0,
      })
    ).toContain('balanced cut');

    expect(
      describeEngineProjectionTimelineImpact({
        base: { weeksToGoal: 12, projectedWeight: 72 },
        variant: { weeksToGoal: 10, projectedWeight: 71 },
      })
    ).toBe('cuts about 2 weeks from goal');

    expect(
      getEngineProjectionTargetDateRealism({
        goal: 'cut',
        currentCalories: 2000,
        requiredCalories: 1500,
        baseTdee: 2300,
        track: {
          projectedWeight: 74,
          points: [{ weight: 80 }],
        },
      })
    ).toBe('Aggressive');

    expect(
      buildEngineProjectionTargetDateDetail({
        goal: 'cut',
        requiredCalories: 1700,
        gapFromGoalKg: 0.2,
        realismLabel: 'Realistic',
      })
    ).toContain('target date looks workable');
  });




  it('allocates adaptive macros by protecting protein and fat before carbs', () => {
    const macros = buildEngineProjectionAdaptiveMacroTargets({
      adaptiveIntake: 1706,
      macroPlan: {
        proteinG: 154,
        carbsG: 277,
        fatG: 49,
        macroCalories: 2165,
      },
    });

    expect(macros).toMatchObject({
      proteinG: 154,
      fatG: 49,
      carbsG: 162,
      constrained: false,
    });
  });

  it('does not silently reduce protected protein when adaptive calories are too low', () => {
    const macros = buildEngineProjectionAdaptiveMacroTargets({
      adaptiveIntake: 900,
      macroPlan: {
        proteinG: 180,
        carbsG: 120,
        fatG: 45,
      },
    });

    expect(macros.proteinG).toBe(180);
    expect(macros.fatG).toBe(45);
    expect(macros.carbsG).toBe(0);
    expect(macros.constrained).toBe(true);
    expect(macros.caloriesShortfall).toBeGreaterThan(0);
  });


  it('builds engine-owned adaptive applied macros without feature-local protein logic', () => {
    expect(
      buildEngineProjectionAppliedMacroPlan({
        goal: 'cut',
        calories: 1900,
        currentWeightKg: 90,
        suggestedMacros: { proteinG: 150, fatG: 50 },
      })
    ).toEqual({
      proteinG: 162,
      carbsG: 201,
      fatG: 50,
      proteinPct: 34.1,
      carbsPct: 42.3,
      fatPct: 23.7,
    });

    expect(
      buildEngineProjectionAppliedMacroPlan({
        goal: 'maintain',
        calories: 1700,
        currentWeightKg: 80,
        suggestedMacros: { proteinG: 100, fatG: 20 },
      })
    ).toEqual({
      proteinG: 128,
      carbsG: 218,
      fatG: 35,
      proteinPct: 30.1,
      carbsPct: 51.3,
      fatPct: 18.5,
    });
  });




  it('builds engine-owned projection report view models', () => {
    const result = buildEngineProjectionReportViewModel({
      scenario: {
        execution: 100,
        calorieBias: 0,
        activityBias: 0,
        proteinBias: 25,
        recoveryQuality: 100,
      },
      macroPlan: {
        proteinAdequacyLabel: 'optimal',
      },
      plateau: {
        label: 'High plateau risk',
        reasons: [],
      },
      insights: [
        {
          title: 'Trade-off',
          body: 'Original trade-off body',
        },
      ],
      sensitivities: [
        {
          id: 'plus-10-execution',
          label: '+10% execution',
          impact: 'Cuts about 2 weeks from goal',
          detail: 'Original consistency detail',
        },
        {
          id: 'plus-5-protein-bias',
          label: '+5% protein bias',
          impact: 'Improves plan quality',
          detail: 'Original protein detail',
        },
        {
          id: 'bias-correction',
          label: 'Bias correction',
          impact: 'Brings the projection back in line',
          detail: 'Bias detail',
        },
      ],
    });

    expect(result.displaySensitivities[0].impact).toBe(
      'already maxed in this scenario'
    );
    expect(result.displaySensitivities[1].impact).toBe(
      'already maxed in this scenario'
    );
    expect(result.displayPlateau.label).toBe('Moderate risk');
    expect(result.displayPlateau.reasons).toContain(
      'Execution and recovery quality are strong, so plateau risk is being driven more by calories and adaptation than by behaviour.'
    );
    expect(result.displayInsights[0].body).toContain('Bias correction');
  });

  it('builds engine-owned projection report document models', () => {
    const result = buildEngineProjectionReportDocumentModel({
      scenario: {
        goal: 'cut',
        planningMode: 'targetDate',
        targetDate: '2026-08-01',
        calories: 1850,
        execution: 96,
        calorieBias: 0,
        activityBias: -6,
        proteinBias: -20,
        recoveryQuality: 45,
      },
      referenceMetrics: {
        currentWeightKg: 84,
        targetWeightKg: 76,
        bmr: 1750,
        tdee: 2450,
        horizonWeeks: 12,
      },
      macroPlan: {
        proteinAdequacyLabel: 'acceptable',
        proteinPerKg: 1.7,
        proteinG: 155,
        carbsG: 170,
        fatG: 55,
      },
      metrics: {
        expectedWeeklyChange: -0.42,
        projectedWeightAtHorizon: 78.4,
        distanceFromGoal: 2.4,
        adaptiveCalories: 1920,
        pathComparison: [
          {
            id: 'baseline',
            label: 'Baseline',
            description: 'Follows the entered setup without target-seeking correction.',
            endingWeightKg: 79.6,
            gapToTargetKg: 3.6,
            averageIntake: 1850,
            averageBalance: -240,
            averageWeeklyChangeKg: -0.35,
            feasibility: { label: 'Partial', tone: 'warning' },
          },
          {
            id: 'sustainable',
            label: 'Sustainable',
            description: 'Uses a gentler target-focused path.',
            endingWeightKg: 78.8,
            gapToTargetKg: 2.8,
            averageIntake: 1900,
            averageBalance: -310,
            averageWeeklyChangeKg: -0.42,
            feasibility: { label: 'Manageable', tone: 'success' },
          },
          {
            id: 'adaptive',
            label: 'Adaptive',
            description: 'Uses the strongest practical weekly target-seeking path.',
            endingWeightKg: 78.4,
            gapToTargetKg: 2.4,
            averageIntake: 1920,
            averageBalance: -340,
            averageWeeklyChangeKg: -0.47,
            feasibility: { label: 'Aggressive', tone: 'warning' },
          },
        ],
      },
      adaptiveRecommendation: {
        recommendedCalories: 1920,
        macroAdjustmentSummary: 'Move protein slightly higher and keep fat stable.',
      },
      plateau: {
        label: 'High plateau risk',
        reasons: [],
      },
      targetDatePlan: {
        realismLabel: 'Aggressive',
        detail: 'The date is possible, but the calorie target is assertive.',
      },
      sensitivities: [
        {
          id: 'plus-5-protein-bias',
          label: '+5% protein bias',
          impact: 'Improves plan quality',
          detail: 'Original detail',
        },
      ],
      insights: [
        {
          title: 'Trade-off',
          body: 'Original trade-off body',
        },
      ],
      checkpoints: [
        {
          label: 'Week 1',
          weight: 83.4,
          weeklyChange: -0.6,
          tdee: 2430,
          effectiveIntake: 1860,
          distanceFromGoal: 7.4,
        },
      ],
    });

    expect(result.title).toBe('fitmacros Projection Report');
    expect(result.planLabel).toBe('Lose Weight');
    expect(result.planningMeta).toEqual({
      type: 'targetDate',
      value: '2026-08-01',
    });
    expect(result.summaryTiles[0]).toEqual({
      label: 'TDEE',
      value: '2450 kcal',
    });
    expect(result.summaryTiles[1].label).toBe('Balance');
    expect(result.methodology.length).toBeGreaterThanOrEqual(4);
    expect(result.methodology[0].title).toBe('Starting point');
    expect(result.feasibility.plateau.reasons).toContain(
      'Protein bias is low enough to weaken lean-mass support and recovery quality even if scale weight keeps moving.'
    );
    expect(result.pathComparison).toHaveLength(3);
    expect(result.pathComparison[0]).toMatchObject({ id: 'baseline', label: 'Baseline' });
    expect(result.coachInsights[0].body).toContain('+5% protein bias');
    expect(result.checkpoints[0].weeklyChange).toBe('-0.6');
  });

  it('builds a complete engine-owned projection simulation output for feature consumers', () => {
    const result = buildEngineProjectionSimulationOutput({
      sex: 'male',
      age: 35,
      heightCm: 180,
      currentWeightKg: 88,
      targetWeightKg: 80,
      activityLevel: 'moderate',
      goal: 'cut',
      planningMode: 'horizon',
      horizonMode: '12w',
      calories: 2200,
      macroMode: 'grams',
      proteinInput: 180,
      carbsInput: 210,
      fatInput: 65,
      execution: 86,
      calorieBias: -2,
      activityBias: -4,
      proteinBias: -10,
      recoveryQuality: 70,
    });

    expect(result.inputs.goal).toBe('cut');
    expect(result.macroPlan.proteinG).toBe(180);
    expect(Array.isArray(result.insights)).toBe(true);
    expect(result.insights.length).toBeGreaterThan(0);
    expect(Array.isArray(result.chart.points)).toBe(true);
    expect(result.chart.points.length).toBeGreaterThan(0);
    expect(result.scenarios.realistic.points.length).toBe(result.checkpoints.length);
    expect(result.pathComparison).toHaveLength(3);
    expect(result.pathComparison.map((path) => path.id)).toEqual([
      'baseline',
      'sustainable',
      'adaptive',
    ]);
    expect(result.pathComparison[0]).toMatchObject({
      id: 'baseline',
      label: 'Baseline',
    });
    expect(result.pathComparison[0].averageIntake).toBeGreaterThan(0);
    expect(result.pathComparison[0].feasibility).toBeTruthy();
    expect(result.referenceMetrics.tdee).toBeGreaterThan(0);
  });

  it('builds engine-owned projection insights and chart payloads', () => {
    const insights = buildEngineProjectionInsights({
      inputs: {
        goal: 'cut',
        targetWeightKg: 74,
        targetDate: '2026-07-01',
        planningMode: 'targetDate',
        horizonWeeks: 12,
        calorieBias: 0,
      },
      macroPlan: {
        proteinAdequacyScore: 0.7,
        proteinPerKg: 1.4,
        fatLowRisk: true,
        fatG: 35,
        fatPct: 17,
        carbLowRisk: false,
      },
      realisticTrack: {
        averageWeeklyChange: -0.35,
        effectiveConsistency: 0.84,
        goalLikelyReached: false,
        weeksToGoal: null,
      },
      plateau: {
        label: 'High plateau risk',
        reasons: ['Recovery is slipping and consistency is fragile.'],
      },
      adaptiveRecommendation: {
        projectedMissKg: 1.8,
        deltaFromCurrent: -150,
        timelineLabel: 'moderate',
        recommendedCalories: 2100,
        macroAdjustmentSummary: 'Move protein higher and keep fat safer.',
      },
      targetDatePlan: {
        requiredCalories: 2050,
        realismLabel: 'Aggressive',
        detail: 'The date is possible, but the calorie target is assertive.',
      },
      sensitivities: [
        {},
        {},
        { label: 'Adding 10% more execution', impact: 'Cuts about 2 weeks from goal' },
      ],
    });

    expect(insights[0].title).toBe('Scenario read');
    expect(insights.some((item) => item.title === 'Projection outlook' && item.tone === 'warning')).toBe(true);
    expect(insights.some((item) => item.title === 'Macro support' && item.tone === 'warning')).toBe(true);
    expect(insights.some((item) => item.title === 'Trade-off')).toBe(true);

    const chart = buildEngineProjectionChartPayload({
      realisticTrack: {
        points: [
          { week: 0, label: 'Now', weight: 80, adaptationPct: 0 },
          { week: 4, label: 'Week 4', weight: 78.8, adaptationPct: 2 },
        ],
      },
      bestCaseTrack: {
        points: [
          { weight: 80 },
          { weight: 78.1 },
        ],
      },
      worstCaseTrack: {
        points: [
          { weight: 80 },
          { weight: 79.4 },
        ],
      },
      targetWeightKg: 74,
    });

    expect(chart.points).toHaveLength(2);
    expect(chart.points[1]).toMatchObject({
      realisticWeight: 78.8,
      bestWeight: 78.1,
      worstWeight: 79.4,
      targetWeight: 74,
    });
    expect(chart.yMin).toBeLessThanOrEqual(74);
    expect(chart.yMax).toBeGreaterThanOrEqual(80);
  });

  it('keeps scenario read first while merging overlapping projection stories into owner cards', () => {
    const insights = buildEngineProjectionInsights({
      inputs: {
        goal: 'cut',
        targetWeightKg: 74,
        targetDate: '2026-07-01',
        planningMode: 'targetDate',
        horizonWeeks: 12,
        calorieBias: 4,
      },
      macroPlan: {
        proteinAdequacyScore: 0.68,
        proteinPerKg: 1.3,
        fatLowRisk: true,
        fatG: 35,
        fatPct: 17,
        carbLowRisk: true,
        carbsPerKg: 1.1,
      },
      realisticTrack: {
        averageWeeklyChange: -0.28,
        effectiveConsistency: 0.8,
        goalLikelyReached: false,
        weeksToGoal: null,
      },
      plateau: {
        label: 'High plateau risk',
        reasons: ['Recovery is slipping and consistency is fragile.'],
      },
      adaptiveRecommendation: {
        projectedMissKg: 1.6,
        deltaFromCurrent: -120,
        timelineLabel: 'moderate',
        recommendedCalories: 2100,
        macroAdjustmentSummary: 'Move protein higher and keep fat safer.',
      },
      targetDatePlan: {
        requiredCalories: 2050,
        realismLabel: 'Aggressive',
        detail: 'The date is possible, but the calorie target is assertive.',
      },
      sensitivities: [
        {},
        {},
        { label: 'Adding 10% more execution', impact: 'Cuts about 2 weeks from goal' },
      ],
    });

    expect(insights.map((item) => item.title)).toEqual([
      'Scenario read',
      'Projection outlook',
      'Macro support',
      'Trade-off',
    ]);
    expect(insights[1].body).toContain('2050 kcal/day');
    expect(insights[1].body).toContain('Adaptive path');
    expect(insights[1].body).toContain('selected timeline is tight');
    expect(insights[1].body).toMatch(/supports this direction|highly certain|directionally useful/i);
    expect(insights[2].body).toContain('Protein is below the preferred range');
    expect(insights[2].body).toContain('Fat is running low');
    expect(insights[2].body).toContain('Carbs are relatively low');
    expect(insights[3].body).toContain('Recovery is slipping');
    expect(insights[3].body).toContain('Adding 10% more execution');
  });


  it('avoids nonsensical zero-gap projection outlook wording', () => {
    const insights = buildEngineProjectionInsights({
      inputs: {
        goal: 'cut',
        calories: 2100,
        targetWeightKg: 63,
        planningMode: 'horizon',
        horizonWeeks: 12,
        calorieBias: 0,
        activityBias: 0,
        proteinBias: 0,
        recoveryQuality: 0.7,
      },
      macroPlan: {
        proteinAdequacyScore: 0.9,
        proteinPerKg: 2,
        fatLowRisk: false,
        fatG: 55,
        fatPct: 24,
        carbLowRisk: false,
      },
      realisticTrack: {
        projectedWeight: 63.04,
        averageWeeklyChange: -0.58,
        effectiveConsistency: 0.82,
        goalLikelyReached: false,
        weeksToGoal: null,
        points: [
          { week: 0, adaptiveIntake: 2100, dailyBalance: -600 },
          { week: 12, adaptiveIntake: 2100, dailyBalance: -580 },
        ],
      },
      plateau: { label: 'Low plateau risk', reasons: [] },
      adaptiveRecommendation: {
        projectedMissKg: 0,
        deltaFromCurrent: 0,
        timelineLabel: 'on-target',
        recommendedCalories: 2100,
        macroAdjustmentSummary: 'Macro support is workable.',
      },
    });

    const outlook = insights.find((item) => item.title === 'Projection outlook');
    expect(outlook.body).toContain('lands very close');
    expect(outlook.body).not.toContain('within about 0 kg');
  });

  it('builds deterministic projection analysis helpers in engine', () => {
    const inputs = {
      goal: 'cut',
      calories: 1800,
      currentWeightKg: 80,
      targetWeightKg: 74,
      horizonWeeks: 12,
      calorieBias: 6,
      consistency: 0.74,
    };

    const realisticTrack = {
      projectedWeight: 76,
      endingDailyGap: -150,
      effectiveConsistency: 0.72,
      endingAdaptationPct: 5.1,
      weeksToGoal: null,
      points: [{ weight: 80 }],
    };

    const macroPlan = {
      proteinAdequacyScore: 0.7,
    };

    const targetDatePlan = solveEngineProjectionTargetDatePlan({
      inputs,
      baseTdee: 2400,
      macroPlan,
      trackBuilder: ({ calories, targetWeightKg }) => ({
        projectedWeight: 80 - (2400 - calories) / 100,
        targetWeightKg,
        weeksToGoal: calories <= 1800 ? 10 : null,
        points: [{ weight: 80 }],
      }),
    });

    expect(targetDatePlan.requiredCalories).toBeGreaterThan(0);
    expect(targetDatePlan.realismLabel).toBeTruthy();
    expect(targetDatePlan.detail).toBeTruthy();

    const plateau = evaluateEngineProjectionPlateauRisk({
      inputs,
      track: realisticTrack,
      macroPlan,
    });

    expect(plateau.label).toBe('High plateau risk');
    expect(plateau.reasons.length).toBeGreaterThan(0);

    const sensitivities = buildEngineProjectionSensitivityAnalysis({
      inputs,
      baseTdee: 2400,
      macroPlan,
      realisticTrack: {
        weeksToGoal: 12,
        projectedWeight: 76,
      },
      trackBuilder: ({ calories, consistency, calorieBias }) => ({
        weeksToGoal:
          calories <= 1700
            ? 10
            : consistency >= 0.84
            ? 11
            : calorieBias <= 1
            ? 11
            : 12,
        projectedWeight: 80 - (2400 - calories) / 120,
      }),
    });

    expect(sensitivities).toHaveLength(7);
    expect(sensitivities[0]).toMatchObject({ id: 'plus-100', label: '+100 kcal' });
    expect(sensitivities[1]).toMatchObject({ id: 'minus-100', label: '−100 kcal' });
    expect(sensitivities[2]).toMatchObject({ id: 'plus-10-execution' });
    expect(sensitivities[3]).toMatchObject({ id: 'activity-bias-correction' });
    expect(sensitivities[4]).toMatchObject({ id: 'plus-5-protein-bias' });
    expect(sensitivities[5]).toMatchObject({ id: 'plus-10-recovery-quality' });
    expect(sensitivities[6]).toMatchObject({ id: 'bias-correction' });
  });




  it('runs a deterministic scenario track in engine and exposes bias direction helper', () => {
    const track = runEngineProjectionScenarioTrack({
      currentWeightKg: 80,
      targetWeightKg: 74,
      goal: 'cut',
      calories: 1800,
      consistency: 0.85,
      calorieBias: 0,
      proteinAdherence: 0.9,
      horizonWeeks: 12,
      baseTdee: 2400,
      macroPlan: { proteinAdequacyScore: 0.9 },
      consistencyShift: 0,
      biasShift: getEngineProjectionDirectionalBiasShift('cut', 'best'),
      proteinAdherenceShift: 0.05,
      adaptationMultiplier: 0.9,
    });

    expect(track.points).toHaveLength(13);
    expect(track.projectedWeight).toBeLessThan(80);
    expect(track.averageWeeklyChange).toBeLessThan(0);
    expect(getEngineProjectionDirectionalBiasShift('cut', 'best')).toBe(-4);
    expect(getEngineProjectionDirectionalBiasShift('gain', 'worst')).toBe(-6);
  });





  it('keeps final weekly checkpoint energy math internally consistent near the goal', () => {
    const track = runEngineProjectionScenarioTrack({
      currentWeightKg: 70,
      targetWeightKg: 63,
      goal: 'cut',
      calories: 2165,
      consistency: 1,
      calorieBias: 0,
      activityBias: 0,
      proteinAdherence: 1,
      proteinBias: 0,
      recoveryQuality: 0.7,
      horizonWeeks: 12,
      baseTdee: 2461,
      macroPlan: { proteinAdequacyScore: 1, proteinG: 154, proteinPerKg: 2.2, fatG: 49 },
      pathMode: 'adaptive',
    });

    const finalPoint = track.points.at(-1);

    expect(finalPoint.weight).toBeLessThan(70);
    expect(finalPoint.weeklyChange).toBeLessThan(0);
    expect(finalPoint.dailyBalance).toBeLessThan(0);
    expect(finalPoint.adaptiveIntake).toBeLessThan(finalPoint.tdee);
  });

  it('anchors adaptive projection protein to checkpoint weight when a protein-per-kg plan exists', () => {
    const startMacros = buildEngineProjectionAdaptiveMacroTargets({
      adaptiveIntake: 2165,
      projectedWeightKg: 70,
      macroPlan: {
        proteinG: 154,
        proteinPerKg: 2.2,
        carbsG: 277,
        fatG: 49,
      },
    });
    const goalMacros = buildEngineProjectionAdaptiveMacroTargets({
      adaptiveIntake: 2165,
      projectedWeightKg: 63,
      macroPlan: {
        proteinG: 154,
        proteinPerKg: 2.2,
        carbsG: 277,
        fatG: 49,
      },
    });

    expect(startMacros.proteinG).toBe(154);
    expect(goalMacros.proteinG).toBe(139);
    expect(goalMacros.carbsG).toBeGreaterThan(startMacros.carbsG);
    expect(goalMacros.proteinAnchoredToWeight).toBe(true);
  });

  it('keeps baseline intake fixed while body weight and TDEE adapt during a cut', () => {
    const track = runEngineProjectionScenarioTrack({
      currentWeightKg: 90,
      targetWeightKg: 80,
      goal: 'cut',
      calories: 1900,
      consistency: 1,
      calorieBias: 0,
      activityBias: 0,
      proteinAdherence: 1,
      proteinBias: 0,
      recoveryQuality: 0.7,
      horizonWeeks: 12,
      baseTdee: 2600,
      macroPlan: { proteinAdequacyScore: 1, proteinG: 180, fatG: 60 },
      pathMode: 'baseline',
    });

    expect(new Set(track.points.map((point) => point.adaptiveIntake))).toEqual(new Set([1900]));
    expect(track.points.at(-1).tdee).toBeLessThan(track.points[0].tdee);
    expect(Math.abs(track.points.at(-1).dailyBalance)).toBeLessThan(Math.abs(track.points[1].dailyBalance));
  });

  it('keeps baseline intake fixed while body weight and TDEE adapt during a gain', () => {
    const track = runEngineProjectionScenarioTrack({
      currentWeightKg: 63,
      targetWeightKg: 70,
      goal: 'gain',
      calories: 2850,
      consistency: 1,
      calorieBias: 0,
      activityBias: 0,
      proteinAdherence: 1,
      proteinBias: 0,
      recoveryQuality: 0.7,
      horizonWeeks: 12,
      baseTdee: 2350,
      macroPlan: { proteinAdequacyScore: 1, proteinG: 126, fatG: 57 },
      pathMode: 'baseline',
    });

    expect(new Set(track.points.map((point) => point.adaptiveIntake))).toEqual(new Set([2850]));
    expect(track.points.at(-1).tdee).toBeGreaterThan(track.points[0].tdee);
    expect(track.points.at(-1).dailyBalance).toBeLessThan(track.points[1].dailyBalance);
  });


  it('builds deterministic projection scenario bundles in engine', () => {
    const result = buildEngineProjectionScenarioBundle({
      inputs: {
        goal: 'cut',
        currentWeightKg: 80,
        targetWeightKg: 74,
        calories: 1800,
        consistency: 0.85,
        calorieBias: 0,
        proteinAdherence: 0.9,
        horizonWeeks: 12,
      },
      baseTdee: 2400,
      macroPlan: { proteinAdequacyScore: 0.9 },
    });

    expect(result.adaptive.points).toHaveLength(13);
    expect(result.sustainable.points).toHaveLength(13);
    expect(result.baseline.points).toHaveLength(13);
    expect(result.realistic).toBe(result.adaptive);
    expect(result.best).toBe(result.sustainable);
    expect(result.worst).toBe(result.baseline);
    expect(result.checkpoints).toEqual(result.adaptive.points);
  });

  it('keeps adaptive gain paths stronger than sustainable when the selected gain timeline is assertive', () => {
    const result = buildEngineProjectionDeterministicPayload({
      sex: 'male',
      age: 36,
      heightCm: 170,
      currentWeightKg: 63,
      targetWeightKg: 70,
      activityLevel: 'moderate',
      goal: 'gain',
      planningMode: 'horizon',
      horizonWeeks: 12,
      calories: 2541,
      macroMode: 'grams',
      proteinInput: 126,
      carbsInput: 381,
      fatInput: 57,
      execution: 100,
      calorieBias: 0,
      activityBias: 10,
      proteinBias: 0,
      recoveryQuality: 60,
    });

    const sustainable = result.pathComparison.find((path) => path.id === 'sustainable');
    const adaptive = result.pathComparison.find((path) => path.id === 'adaptive');

    expect(sustainable).toBeTruthy();
    expect(adaptive).toBeTruthy();
    expect(adaptive.endingWeight).toBeGreaterThan(sustainable.endingWeight);
    expect(adaptive.gapToTarget).toBeLessThan(sustainable.gapToTarget);
    expect(adaptive.gapToTarget).toBeLessThanOrEqual(0.1);
    expect(adaptive.targetLikelyReached).toBe(true);
  });

  it('builds deterministic projection core result payload in engine', () => {
    const result = buildEngineProjectionCoreResult({
      inputs: {
        age: 31,
        heightCm: 165,
        currentWeightKg: 80,
        targetWeightKg: 74,
        activityLevel: 'moderate',
        goal: 'cut',
        targetDate: '2026-06-01',
        horizonWeeks: 12,
      },
      bmr: 1500,
      tdee: 2300,
      realisticTrack: {
        averageWeeklyChange: -0.4,
        projectedWeight: 76,
        weeksToGoal: null,
        goalLikelyReached: false,
      },
      adaptiveRecommendation: {
        recommendedCalories: 1850,
      },
      plateau: {
        label: 'Medium plateau risk',
      },
      targetDatePlan: {
        requiredCalories: 1700,
        realismLabel: 'Aggressive',
      },
    });

    expect(result.referenceMetrics.bmr).toBe(1500);
    expect(result.referenceMetrics.tdee).toBe(2300);
    expect(result.metrics.projectedWeightAtHorizon).toBe(76);
    expect(result.metrics.distanceFromGoal).toBe(2);
    expect(result.metrics.adaptiveCalories).toBe(1850);
    expect(result.metrics.plateauRisk).toBe('Medium plateau risk');
    expect(result.metrics.requiredCaloriesForTargetDate).toBe(1700);
    expect(result.metrics.targetDateRealism).toBe('Aggressive');
  });


  it('builds a deterministic projection payload bundle in engine', () => {
    const result = buildEngineProjectionDeterministicPayload({
      sex: 'female',
      age: 31,
      heightCm: 165,
      currentWeightKg: 80,
      targetWeightKg: 74,
      activityLevel: 'moderate',
      goal: 'cut',
      planningMode: 'horizon',
      horizonWeeks: 12,
      calories: 1800,
      macroMode: 'grams',
      proteinInput: 160,
      carbsInput: 150,
      fatInput: 60,
      consistency: 85,
      calorieBias: 0,
      proteinAdherence: 90,
    });

    expect(result.inputs.goal).toBe('cut');
    expect(result.macroPlan.proteinG).toBe(160);
    expect(result.scenarios.realistic.points).toHaveLength(13);
    expect(result.plateau.label).toBeTruthy();
    expect(result.adaptiveRecommendation.recommendedCalories).toBeGreaterThan(0);
    expect(result.referenceMetrics.tdee).toBeGreaterThan(0);
    expect(result.metrics.projectedWeightAtHorizon).toBeLessThan(80);
  });

  it('builds separate weekly path tables for adaptive, sustainable, and baseline report review', () => {
    const result = buildEngineProjectionDeterministicPayload({
      sex: 'female',
      age: 31,
      heightCm: 165,
      currentWeightKg: 80,
      targetWeightKg: 74,
      activityLevel: 'moderate',
      goal: 'cut',
      planningMode: 'horizon',
      horizonWeeks: 12,
      calories: 1800,
      macroMode: 'grams',
      proteinInput: 160,
      carbsInput: 150,
      fatInput: 60,
      consistency: 85,
      calorieBias: 0,
      proteinAdherence: 90,
    });

    const tables = buildEngineProjectionWeeklyPathTables({
      scenarios: result.scenarios,
      macroPlan: result.macroPlan,
    });

    expect(tables.map((table) => table.id)).toEqual(['adaptive', 'sustainable', 'baseline']);
    expect(tables.every((table) => table.rows.length === result.checkpoints.length)).toBe(true);
    expect(tables[0].rows[1].macros.proteinAnchoredToWeight).toBe(true);
    expect(tables[2].rows[1].macros.proteinAnchoredToWeight).toBe(false);
  });

  it('builds a deterministic adaptive recommendation in engine', () => {
    const result = buildEngineProjectionAdaptiveRecommendation({
      inputs: {
        goal: 'cut',
        calories: 1800,
        consistency: 0.84,
        currentWeightKg: 80,
        targetWeightKg: 74,
        horizonWeeks: 12,
      },
      baseTdee: 2400,
      realisticTrack: {
        projectedWeight: 76.2,
      },
      macroPlan: {
        proteinG: 140,
        fatLowRisk: true,
        carbLowRisk: false,
      },
    });

    expect(result.recommendedCalories).toBeGreaterThan(0);
    expect(result.deltaFromCurrent).not.toBe(0);
    expect(result.projectedMissKg).toBe(2.2);
    expect(result.timelineLabel).toBeTruthy();
    expect(result.suggestedMacros.proteinG).toBeGreaterThan(0);
    expect(result.macroAdjustmentSummary).toContain('Move protein closer');
  });
});
  it('uses harmony wording so fragile scenarios sound strategically fragile', () => {
    const insights = buildEngineProjectionInsights({
      inputs: {
        goal: 'cut',
        calories: 1600,
        targetWeightKg: 72,
        targetDate: '2026-06-01',
        planningMode: 'targetDate',
        horizonWeeks: 12,
        calorieBias: 0,
      },
      macroPlan: {
        proteinG: 140,
        carbsG: 120,
        fatG: 38,
        proteinPerKg: 1.4,
        proteinAdequacyScore: 0.7,
        fatLowRisk: true,
        fatPct: 18,
        carbLowRisk: false,
        carbsPerKg: 1.2,
      },
      realisticTrack: { goalLikelyReached: false, averageWeeklyChange: -0.3, effectiveConsistency: 0.74, weeksToGoal: null },
      plateau: { label: 'High plateau risk', reasons: ['The setup is vulnerable to adherence slips under this calorie level.'] },
      adaptiveRecommendation: { projectedMissKg: 2.1, deltaFromCurrent: 0, timelineLabel: 'on-target', recommendedCalories: 1600, macroAdjustmentSummary: 'Protein should stay higher.' },
      targetDatePlan: { requiredCalories: 1500, detail: 'That is a very tight target-date setup.', realismLabel: 'Very aggressive' },
      sensitivities: [{}, {}, { label: 'Execution sensitivity:', impact: 'High' }],
      historyDays: [
        { dayId: '2026-04-01', totals: { kcal: 2300, proteinG: 175, carbsG: 90, fatG: 70 } },
        { dayId: '2026-04-03', totals: { kcal: 2250, proteinG: 168, carbsG: 95, fatG: 68 } },
      ],
    });
    const outlook = insights.find((item) => item.title === 'Projection outlook');
    expect(outlook.body).toMatch(/strategically fragile|slightly fragile/i);
  });



describe('brain kernel trade-off scoring', () => {
  it('builds the same projection trade-off owner story through the shared kernel helper', () => {
    expect(buildProjectionTradeoffOwner({
      plateau: { label: 'High plateau risk', reasons: ['The setup is vulnerable to adherence slips under this calorie level.'] },
      sensitivities: [{}, {}, { label: 'Execution sensitivity:', impact: 'High' }],
      harmonySentence: 'That keeps the scenario technically workable, but still slightly fragile in practice.',
    })).toEqual({
      title: 'Trade-off',
      tone: 'warning',
      body: 'The setup is vulnerable to adherence slips under this calorie level. Execution sensitivity: high In many cases, better execution beats an overly aggressive calorie target. That keeps the scenario technically workable, but still slightly fragile in practice.',
      rank: 80,
    });
  });
});
