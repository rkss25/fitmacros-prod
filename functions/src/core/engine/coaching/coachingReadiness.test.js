import { describe, expect, it } from 'vitest';
import { buildLongTermCoachingReadiness } from './coachingReadiness';

const baseContext = {
  range: {
    startDate: '2026-05-01',
    endDate: '2026-05-14',
    totalDays: 14,
    loggedDays: 10,
    skippedDays: 4,
    coverage: 71.43,
    confidence: 'medium',
  },
  target: {
    hasActiveTarget: true,
    hasRecommendedTarget: true,
    hasHistoricalSnapshots: true,
    snapshotCoveragePercent: 100,
  },
  programPhase: {
    hasActivePhase: true,
    phaseType: 'cut',
    expectedWeightTrend: 'down',
    durationDaysSoFar: 35,
  },
};

function buildBehavior(overrides = {}) {
  return {
    rangeContext: baseContext.range,
    calorieConsistency: { score: 84 },
    calorieAdherence: { score: 86 },
    dailySeries: [
      { dayId: '2026-05-01', isLogged: true, calorieAdherenceDirection: 'on_target' },
      { dayId: '2026-05-02', isLogged: true, calorieAdherenceDirection: 'on_target' },
      { dayId: '2026-05-03', isLogged: true, calorieAdherenceDirection: 'on_target' },
      { dayId: '2026-05-04', isLogged: true, calorieAdherenceDirection: 'over' },
      { dayId: '2026-05-05', isLogged: true, calorieAdherenceDirection: 'on_target' },
      { dayId: '2026-05-06', isLogged: true, calorieAdherenceDirection: 'on_target' },
      { dayId: '2026-05-07', isLogged: true, calorieAdherenceDirection: 'on_target' },
      { dayId: '2026-05-08', isLogged: true, calorieAdherenceDirection: 'on_target' },
      { dayId: '2026-05-09', isLogged: true, calorieAdherenceDirection: 'on_target' },
      { dayId: '2026-05-10', isLogged: true, calorieAdherenceDirection: 'on_target' },
    ],
    ...overrides,
  };
}

const alignedProgress = {
  weightTrend: {
    ready: true,
    direction: 'down',
  },
};

describe('long-term coaching readiness', () => {
  it('builds a weekly coaching-ready model when range, coverage, weight, and phase context are available', () => {
    const result = buildLongTermCoachingReadiness({
      behavior: buildBehavior(),
      context: baseContext,
      progress: alignedProgress,
    });

    expect(result.status).toBe('coaching_ready');
    expect(result.readinessScore).toBeGreaterThanOrEqual(90);
    expect(result.cadence).toMatchObject({
      mode: 'weekly_check_in',
      recommendedCadenceDays: 7,
      confidence: 'medium',
    });
    expect(result.signals.improvementSignals.map((signal) => signal.id)).toEqual(
      expect.arrayContaining([
        'logging.coverage.ready',
        'calories.consistency.strong',
        'calories.adherence.strong',
        'weight_trend.phase_aligned',
      ])
    );
    expect(result.signals.phaseTransition.status).toBe('review_ready');
    expect(result.persistence).toMatchObject({
      newFieldsRequired: false,
      schemaChangeRequired: false,
    });
  });

  it('stays in observe mode when logged days and coverage are not strong enough', () => {
    const result = buildLongTermCoachingReadiness({
      behavior: buildBehavior({
        rangeContext: {
          startDate: '2026-05-01',
          endDate: '2026-05-07',
          totalDays: 7,
          loggedDays: 4,
          skippedDays: 3,
          coverage: 57.14,
          confidence: 'low',
        },
      }),
      context: {
        ...baseContext,
        range: {
          startDate: '2026-05-01',
          endDate: '2026-05-07',
          totalDays: 7,
          loggedDays: 4,
          skippedDays: 3,
          coverage: 57.14,
          confidence: 'low',
        },
      },
      progress: alignedProgress,
    });

    expect(result.status).toBe('observe');
    expect(result.cadence.mode).toBe('observe');
    expect(result.cadence.reasons).toEqual(
      expect.arrayContaining(['needs_more_logged_days', 'needs_better_range_coverage'])
    );
    expect(result.dataReadiness.missingCapabilities).toEqual(
      expect.arrayContaining(['more_logged_days', 'higher_recent_logging_coverage'])
    );
  });

  it('detects recurring phase-alignment issues without creating coaching prose for the UI', () => {
    const result = buildLongTermCoachingReadiness({
      behavior: buildBehavior({
        dailySeries: [
          { dayId: '2026-05-01', isLogged: true, calorieAdherenceDirection: 'over' },
          { dayId: '2026-05-02', isLogged: true, calorieAdherenceDirection: 'over' },
          { dayId: '2026-05-03', isLogged: true, calorieAdherenceDirection: 'over' },
          { dayId: '2026-05-04', isLogged: true, calorieAdherenceDirection: 'on_target' },
          { dayId: '2026-05-05', isLogged: true, calorieAdherenceDirection: 'on_target' },
          { dayId: '2026-05-06', isLogged: true, calorieAdherenceDirection: 'on_target' },
          { dayId: '2026-05-07', isLogged: true, calorieAdherenceDirection: 'on_target' },
        ],
      }),
      context: baseContext,
      progress: alignedProgress,
    });

    expect(result.signals.recurringIssues[0]).toMatchObject({
      id: 'phase.calorie_direction.over',
      category: 'phaseAlignment',
      severity: 'watch',
    });
  });

  it('flags plateau pressure when execution is strong but weight trend is flat in a cut or gain phase', () => {
    const result = buildLongTermCoachingReadiness({
      behavior: buildBehavior(),
      context: baseContext,
      progress: {
        weightTrend: {
          ready: true,
          direction: 'flat',
        },
      },
    });

    expect(result.signals.plateauRisk).toMatchObject({
      status: 'watch',
      confidence: 'medium',
    });
    expect(result.signals.plateauRisk.reasons).toContain('strong_execution_but_flat_weight_trend');
  });

  it('keeps phase transition readiness inactive when no active ProgramPhase exists', () => {
    const result = buildLongTermCoachingReadiness({
      behavior: buildBehavior(),
      context: {
        ...baseContext,
        programPhase: {
          hasActivePhase: false,
          expectedWeightTrend: '',
          durationDaysSoFar: 0,
        },
      },
      progress: alignedProgress,
    });

    expect(result.signals.phaseTransition).toMatchObject({
      status: 'not_applicable',
      confidence: 'none',
    });
    expect(result.dataReadiness.missingCapabilities).toContain('active_program_phase_context');
  });
});
