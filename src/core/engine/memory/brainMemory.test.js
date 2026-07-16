import { describe, expect, it } from 'vitest';
import { buildEngineBrainMemoryState } from './brainMemory.js';
import { BRAIN_MEMORY_STATUSES, BRAIN_MEMORY_TYPES } from './memoryTypes.js';

const TARGET = Object.freeze({
  kcal: 2000,
  proteinG: 160,
  carbsG: 210,
  fatG: 62,
  goal: 'cut',
});

function dayKey(day) {
  return `2026-04-${String(day).padStart(2, '0')}`;
}

function buildLogs(count, totalsForDay, startDay = 1) {
  return Array.from({ length: count }, (_, index) => {
    const currentDay = startDay + index;
    const totals = typeof totalsForDay === 'function'
      ? totalsForDay({ index, dayKey: dayKey(currentDay) })
      : totalsForDay;
    return {
      dayId: dayKey(currentDay),
      entryCount: 3,
      totals,
    };
  });
}

function buildMemory({ dailyLogs, endDay = 14, ...overrides } = {}) {
  return buildEngineBrainMemoryState({
    dailyLogs,
    dateRange: { startDate: '2026-04-01', endDate: dayKey(endDay) },
    todayKey: dayKey(endDay),
    activeTarget: TARGET,
    execution: {
      reliability: {
        canUseActualIntake: true,
      },
    },
    ...overrides,
  });
}

function findMemory(memory, type) {
  return memory.patterns.find((item) => item.type === type);
}

function isWeekend(dayId) {
  const weekday = new Date(`${dayId}T12:00:00Z`).getUTCDay();
  return weekday === 5 || weekday === 6;
}

describe('Brain v2 durable computed memory', () => {
  it('does not turn one isolated calorie overshoot into a recurring risk', () => {
    const memory = buildMemory({
      dailyLogs: buildLogs(14, ({ index }) => (
        index === 3
          ? { kcal: 2300, proteinG: 160, carbsG: 250, fatG: 70 }
          : { kcal: 1980, proteinG: 160, carbsG: 205, fatG: 61 }
      )),
    });

    expect(findMemory(memory, BRAIN_MEMORY_TYPES.recurringCalorieOvershoot)).toBeUndefined();
    expect(memory.risks.map((item) => item.type)).not.toContain(BRAIN_MEMORY_TYPES.recurringCalorieOvershoot);
  });

  it('creates an active weekend drift risk only after repetition across independent weeks', () => {
    const memory = buildMemory({
      dailyLogs: buildLogs(14, ({ dayKey: currentDayKey }) => (
        isWeekend(currentDayKey)
          ? { kcal: 2450, proteinG: 160, carbsG: 275, fatG: 78 }
          : { kcal: 1950, proteinG: 160, carbsG: 200, fatG: 60 }
      )),
    });
    const pattern = findMemory(memory, BRAIN_MEMORY_TYPES.recurringWeekendDrift);

    expect(pattern).toMatchObject({
      status: BRAIN_MEMORY_STATUSES.active,
      classification: 'risk',
      occurrences: 4,
      distinctWeeks: 2,
      canTriggerTargetChangeAlone: false,
    });
    expect(memory.risks.map((item) => item.type)).toContain(BRAIN_MEMORY_TYPES.recurringWeekendDrift);
  });

  it('marks a formerly repeated overshoot as resolved when recent evidence contradicts it', () => {
    const memory = buildMemory({
      endDay: 21,
      dailyLogs: buildLogs(21, ({ index }) => (
        index < 14
          ? { kcal: 2300, proteinG: 160, carbsG: 250, fatG: 70 }
          : { kcal: 1980, proteinG: 160, carbsG: 205, fatG: 61 }
      )),
    });
    const pattern = findMemory(memory, BRAIN_MEMORY_TYPES.recurringCalorieOvershoot);

    expect(pattern.status).toBe(BRAIN_MEMORY_STATUSES.resolved);
    expect(pattern.direction).toBe('improving');
    expect(pattern.contradictingDayKeys).toHaveLength(7);
    expect(pattern.reasons).toContain('memory_recent_evidence_contradicts_pattern');
    expect(memory.risks.map((item) => item.type)).not.toContain(BRAIN_MEMORY_TYPES.recurringCalorieOvershoot);
  });

  it('blocks food-behavior memory when logging is weak but preserves a logging-gap risk', () => {
    const memory = buildMemory({
      dailyLogs: buildLogs(4, { kcal: 2400, proteinG: 100, carbsG: 260, fatG: 80 }),
    });
    const loggingGap = findMemory(memory, BRAIN_MEMORY_TYPES.recurringLoggingGap);
    const overshoot = findMemory(memory, BRAIN_MEMORY_TYPES.recurringCalorieOvershoot);

    expect(memory.dataQuality.canJudgeFoodPatterns).toBe(false);
    expect(loggingGap).toMatchObject({ status: BRAIN_MEMORY_STATUSES.active, classification: 'risk' });
    expect(overshoot).toMatchObject({ status: BRAIN_MEMORY_STATUSES.insufficient });
    expect(overshoot.reasons).toContain('memory_food_pattern_blocked_by_data_quality');
  });

  it('separates recurring protein misses from consistent protein execution strengths', () => {
    const proteinMissMemory = buildMemory({
      dailyLogs: buildLogs(14, { kcal: 1950, proteinG: 115, carbsG: 235, fatG: 60 }),
    });
    const proteinStrengthMemory = buildMemory({
      dailyLogs: buildLogs(14, { kcal: 1980, proteinG: 160, carbsG: 205, fatG: 61 }),
    });

    expect(findMemory(proteinMissMemory, BRAIN_MEMORY_TYPES.recurringProteinMiss)).toMatchObject({
      status: BRAIN_MEMORY_STATUSES.active,
      classification: 'risk',
    });
    expect(findMemory(proteinStrengthMemory, BRAIN_MEMORY_TYPES.consistentProteinExecution)).toMatchObject({
      status: BRAIN_MEMORY_STATUSES.active,
      classification: 'strength',
    });
  });

  it('keeps recurring fat crowding distinct from simple calorie overshoot', () => {
    const memory = buildMemory({
      dailyLogs: buildLogs(14, { kcal: 2000, proteinG: 160, carbsG: 160, fatG: 80 }),
    });

    expect(findMemory(memory, BRAIN_MEMORY_TYPES.recurringFatCrowding)).toMatchObject({
      status: BRAIN_MEMORY_STATUSES.active,
      classification: 'risk',
    });
    expect(findMemory(memory, BRAIN_MEMORY_TYPES.recurringCalorieOvershoot)).toBeUndefined();
  });

  it('reduces memory data quality when targets change inside the evidence window', () => {
    const stableLogs = buildLogs(14, { kcal: 2000, proteinG: 160, carbsG: 210, fatG: 62 });
    const changedLogs = stableLogs.map((day, index) => ({
      ...day,
      contextSnapshot: {
        targetSnapshot: index < 7
          ? { ...TARGET, targetId: 'target-one', effectiveFromDayKey: '2026-04-01' }
          : { ...TARGET, kcal: 2200, targetId: 'target-two', effectiveFromDayKey: '2026-04-08' },
      },
    }));
    const stable = buildMemory({ dailyLogs: stableLogs });
    const changed = buildMemory({ dailyLogs: changedLogs });

    expect(changed.dataQuality.targetChangeCount).toBe(1);
    expect(changed.dataQuality.score).toBeLessThan(stable.dataQuality.score);
    expect(changed.dataQuality.reasons).toContain('memory_target_changed_within_window');
  });

  it('records program-phase response as computed context without changing recommendation ownership', () => {
    const memory = buildMemory({
      dailyLogs: buildLogs(14, { kcal: 1950, proteinG: 160, carbsG: 200, fatG: 60 }),
      programPhase: {
        active: {
          phaseId: 'phase-cut',
          phaseType: 'cut',
          startDayKey: '2026-04-01',
          endDayKey: '',
        },
        phases: [
          {
            phaseId: 'phase-cut',
            phaseType: 'cut',
            startDayKey: '2026-04-01',
            endDayKey: '',
          },
        ],
      },
      progress: {
        weightTrend: {
          ready: true,
          direction: 'down',
        },
      },
    });
    const pattern = findMemory(memory, BRAIN_MEMORY_TYPES.programPhaseResponse);

    expect(pattern).toMatchObject({
      status: BRAIN_MEMORY_STATUSES.active,
      classification: 'strength',
      direction: 'aligned',
      canInformFutureGuidance: false,
      canInfluenceGuidance: false,
      canTriggerTargetChangeAlone: false,
    });
    expect(pattern.payload).toMatchObject({
      phaseType: 'cut',
      expectedWeightDirection: 'down',
      observedWeightDirection: 'down',
    });
  });

  it('reduces memory data quality when program phases change inside the evidence window', () => {
    const dailyLogs = buildLogs(14, { kcal: 1980, proteinG: 160, carbsG: 205, fatG: 61 });
    const stable = buildMemory({
      dailyLogs,
      programPhase: {
        active: { phaseType: 'cut', startDayKey: '2026-04-01' },
        phases: [{ phaseType: 'cut', startDayKey: '2026-04-01' }],
      },
    });
    const changed = buildMemory({
      dailyLogs,
      programPhase: {
        active: { phaseType: 'maintenance', startDayKey: '2026-04-08' },
        phases: [
          { phaseType: 'cut', startDayKey: '2026-04-01', endDayKey: '2026-04-07' },
          { phaseType: 'maintenance', startDayKey: '2026-04-08' },
        ],
      },
    });

    expect(changed.dataQuality.phaseChangeCount).toBe(1);
    expect(changed.dataQuality.score).toBeLessThan(stable.dataQuality.score);
    expect(changed.dataQuality.reasons).toContain('memory_program_phase_changed_within_window');
  });

  it('keeps one observed TDEE window emerging until independent windows can confirm it', () => {
    const memory = buildMemory({
      dailyLogs: buildLogs(21, { kcal: 2400, proteinG: 160, carbsG: 270, fatG: 70 }),
      endDay: 21,
      metabolism: {
        status: 'available',
        formulaTdee: 2450,
        observedTdeeEstimate: 2380,
        differenceFromFormulaKcal: -70,
        confidence: 'high',
        confidenceScore: 90,
        recommendedUse: 'scenario_input_eligible',
      },
    });
    const pattern = findMemory(memory, BRAIN_MEMORY_TYPES.observedTdeePattern);

    expect(pattern).toMatchObject({
      status: BRAIN_MEMORY_STATUSES.emerging,
      classification: 'context',
      canInformFutureGuidance: false,
      canInfluenceGuidance: false,
      canTriggerTargetChangeAlone: false,
    });
    expect(pattern.reasons).toContain('memory_observed_tdee_requires_repeated_independent_windows');
  });

  it('produces deterministic memory and evidence identifiers', () => {
    const input = {
      dailyLogs: buildLogs(14, ({ dayKey: currentDayKey }) => (
        isWeekend(currentDayKey)
          ? { kcal: 2450, proteinG: 160, carbsG: 275, fatG: 78 }
          : { kcal: 1950, proteinG: 160, carbsG: 200, fatG: 60 }
      )),
    };
    const first = buildMemory(input);
    const second = buildMemory(input);

    expect(first.patterns.map((item) => item.id)).toEqual(second.patterns.map((item) => item.id));
    expect(first.evidenceIds).toEqual(second.evidenceIds);
    expect(first.signalIds).toEqual(second.signalIds);
    expect(first.evidenceIds).toContain('evidence.memory.recurring_weekend_drift');
  });

  it('never allows durable memory to independently change targets or require persistence', () => {
    const memory = buildMemory({
      dailyLogs: buildLogs(14, { kcal: 2300, proteinG: 110, carbsG: 250, fatG: 75 }),
    });

    expect(memory.canInformFutureGuidance).toBe(true);
    expect(memory.canInfluenceGuidance).toBe(true);
    expect(memory.canTriggerTargetChangeAlone).toBe(false);
    expect(memory.persistenceRecommendation).toBe('persist_derived_checkpoint');
    expect(memory.persistence).toEqual({
      required: false,
      schemaChangeRequired: false,
      recommended: true,
      reasons: ['memory_persisted_checkpoint_supported'],
    });
    expect(memory.guidance).toMatchObject({
      status: 'available',
      canInfluenceGuidance: true,
      canTriggerTargetChangeAlone: false,
    });
    expect(memory.patterns.every((item) => item.canTriggerTargetChangeAlone === false)).toBe(true);
  });
});
