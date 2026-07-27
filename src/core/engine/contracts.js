import { CORE_ENGINE_VERSION } from './governance/version';
import { buildEmptyBrainStrategy } from './strategy/strategyContract.js';

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function createEmptyTotals() {
  return {
    kcal: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
  };
}

export function buildEmptyEngineOutput() {
  return {
    engineVersion: CORE_ENGINE_VERSION,
    physiology: {
      bmr: null,
      tdee: null,
      activityMultiplier: null,
    },
    targets: {
      recommended: {
        ...createEmptyTotals(),
        goal: null,
        referenceWeightKg: null,
        macroDistributionMode: null,
        distributionStatus: null,
      },
      active: {
        ...createEmptyTotals(),
        goal: null,
        source: null,
        effectiveDate: null,
      },
      alignment: {
        calories: null,
        protein: null,
        carbs: null,
        fat: null,
        overall: null,
        warnings: [],
      },
      safeguards: {
        calorieFloor: null,
        calorieCap: null,
        proteinFloor: null,
        fatMin: null,
        fatPreferredMax: null,
        carbFloor: null,
        carbPreferredMaxPercent: null,
      },
    },
    context: {
      range: {
        startDate: '',
        endDate: '',
        requestedStartDate: '',
        requestedEndDate: '',
        totalDays: 0,
        loggedDays: 0,
        skippedDays: 0,
        coverage: 0,
        confidence: 'none',
        rangeLabel: '',
        isTrimmedToFirstLoggedDay: false,
        firstLoggedDayId: '',
        targetSnapshotCoveragePercent: 0,
        physiologySnapshotCoveragePercent: 0,
      },
      target: {
        active: null,
        recommended: null,
        source: '',
        effectiveFromDayKey: '',
        averageTargetKcal: 0,
        hasActiveTarget: false,
        hasRecommendedTarget: false,
        hasHistoricalSnapshots: false,
        snapshotCoveragePercent: 0,
        resolutionStrategy: 'active_target_fallback',
      },
      programPhase: {
        active: null,
        phaseId: '',
        phaseType: '',
        status: '',
        startDayKey: '',
        endDayKey: '',
        targetId: '',
        durationDaysSoFar: 0,
        phaseLabel: '',
        expectedEnergyState: '',
        expectedWeightTrend: '',
        hasActivePhase: false,
        confidence: 'none',
      },
    },
    behavior: {
      rangeContext: {
        startDate: '',
        endDate: '',
        requestedStartDate: '',
        requestedEndDate: '',
        totalDays: 0,
        loggedDays: 0,
        skippedDays: 0,
        coverage: 0,
        confidence: 'none',
        rangeLabel: '',
        isTrimmedToFirstLoggedDay: false,
        firstLoggedDayId: '',
        targetSnapshotCoveragePercent: 0,
        physiologySnapshotCoveragePercent: 0,
      },
      loggingCoverage: {
        score: null,
        loggedDays: 0,
        totalDays: 0,
        label: null,
      },
      calorieConsistency: {
        score: null,
        evaluatedDays: 0,
        skippedDays: 0,
        targetKcal: null,
        label: null,
      },
      calorieAdherence: {
        score: null,
        direction: null,
        label: null,
      },
      loggedDayCalorieAdherence: {
        score: null,
        evaluatedDays: 0,
        skippedDays: 0,
        targetKcal: null,
        label: null,
      },
      strictRangeCalorieAdherence: {
        score: null,
        evaluatedDays: 0,
        unloggedDays: 0,
        direction: null,
        label: null,
        missingLogsReduceScore: true,
      },
      executionReliability: {
        score: null,
        confidence: 'none',
        canJudgeExecution: false,
        reasons: [],
      },
      dailySeries: [],
    },
    execution: {
      range: {
        startDate: '',
        endDate: '',
        requestedStartDate: '',
        requestedEndDate: '',
        totalDays: 0,
        loggedDays: 0,
        skippedDays: 0,
        coverage: 0,
        confidence: 'none',
        rangeLabel: '',
        isTrimmedToFirstLoggedDay: false,
        firstLoggedDayId: '',
        targetSnapshotCoveragePercent: 0,
        physiologySnapshotCoveragePercent: 0,
      },
      planned: {
        averageTargetKcal: null,
        averageProteinG: null,
        averageCarbsG: null,
        averageFatG: null,
        evaluatedDays: 0,
        source: 'none',
      },
      actual: {
        averageLoggedKcal: null,
        averageLoggedProteinG: null,
        averageLoggedCarbsG: null,
        averageLoggedFatG: null,
        loggedDays: 0,
        totalDays: 0,
        totals: {
          kcal: null,
          proteinG: null,
          carbsG: null,
          fatG: null,
        },
      },
      reliability: {
        score: 0,
        confidence: 'none',
        loggingCoverage: 0,
        loggedDays: 0,
        totalDays: 0,
        targetSnapshotCoverage: null,
        physiologySnapshotCoverage: null,
        canUseActualIntake: false,
        canJudgeExecution: false,
        reasons: [],
      },
      deltas: {
        kcalVsTarget: null,
        proteinVsTarget: null,
        carbsVsTarget: null,
        fatVsTarget: null,
      },
      outcome: {
        weightTrendReady: false,
        weightTrendDirection: null,
        deltaKg: null,
        confidence: 'missing',
        reasons: ['weight_trend_missing'],
      },
    },
    metabolism: {
      status: 'insufficient',
      formulaTdee: null,
      effectiveTdee: null,
      effectiveTdeeSource: 'none',
      observedTdeeEstimate: null,
      confidence: 'insufficient',
      confidenceScore: 0,
      differenceFromFormulaKcal: null,
      differenceFromFormulaPercent: null,
      evidenceWindow: {
        startDate: '',
        endDate: '',
        label: '',
        days: 0,
        totalDays: 0,
        loggedDays: 0,
        weightEntryCount: 0,
        earlyWindowEntryCount: 0,
        lateWindowEntryCount: 0,
        elapsedDays: 0,
      },
      energyBalance: {
        averageLoggedIntakeKcal: null,
        weightDeltaKg: null,
        estimatedDailyWeightChangeKg: null,
        estimatedDailyEnergyChangeKcal: null,
        kcalPerKgAssumption: 7700,
      },
      dataQuality: {
        label: 'none',
        score: 0,
        loggingCoverage: 0,
        loggedDays: 0,
        totalDays: 0,
        weightEntryCount: 0,
        earlyWindowEntryCount: 0,
        lateWindowEntryCount: 0,
        weightResidualStdDevKg: null,
        targetChangeCount: 0,
        physiologyChangeCount: 0,
        reasons: [],
      },
      reasons: [],
      recommendedUse: 'formula_tdee_only',
      canInformRecommendations: false,
      canOverrideFormulaTdee: false,
      canTriggerTargetChangeAlone: false,
      evidenceIds: [],
      signalIds: [],
      evidence: {
        signals: [],
        evidence: [],
        signalIds: [],
        evidenceIds: [],
        dataQuality: null,
      },
    },
    memory: {
      version: 'brain_memory_v1',
      status: 'insufficient',
      patterns: [],
      strengths: [],
      risks: [],
      confidence: 'none',
      confidenceScore: 0,
      evidenceWindow: {
        startDate: '',
        endDate: '',
        label: '',
        days: 0,
      },
      dataQuality: {
        label: 'none',
        score: 0,
        coverage: 0,
        totalDays: 0,
        loggedDays: 0,
        distinctWeeks: 0,
        targetChangeCount: 0,
        phaseChangeCount: 0,
        canJudgeFoodPatterns: false,
        canJudgeLoggingPattern: false,
        reasons: [],
      },
      evidenceIds: [],
      signalIds: [],
      evidence: {
        signals: [],
        evidence: [],
        signalIds: [],
        evidenceIds: [],
        dataQuality: null,
      },
      recomputable: true,
      persistenceRecommendation: 'persisted_checkpoint_unavailable',
      durability: {
        version: 'brain_memory_durable_v1',
        schemaVersion: 1,
        status: 'computed_only',
        reason: 'persisted_memory_missing',
        persistedMemoryUsed: false,
        persistedSourceFingerprint: '',
        persistedPatternTypes: [],
        carriedPatternTypes: [],
        computedPatternTypes: [],
        sourceFingerprint: '',
        shouldPersist: false,
        persistenceReason: 'persisted_memory_current_window_not_eligible',
        canTriggerTargetChangeAlone: false,
      },
      guidance: {
        version: 'brain_memory_guidance_v1',
        status: 'inactive',
        activePatternTypes: [],
        resolvedPatternTypes: [],
        primaryRiskType: '',
        primaryStrengthType: '',
        confidence: 'none',
        confidenceScore: 0,
        confidenceCap: '',
        evidenceIds: [],
        signalIds: [],
        evidence: [],
        signals: [],
        reasons: ['memory_no_active_guidance_patterns'],
        canInfluenceGuidance: false,
        canTriggerTargetChangeAlone: false,
      },
      canInformFutureGuidance: false,
      canInfluenceGuidance: false,
      canTriggerTargetChangeAlone: false,
      persistence: {
        required: false,
        schemaChangeRequired: false,
        recommended: true,
        reasons: ['memory_persisted_checkpoint_supported'],
      },
    },
    projection: null,
    programPhase: {
      active: null,
      phases: [],
      hasActivePhase: false,
    },
    progress: {
      weightTrend: {
        ready: false,
        direction: null,
        latest7DayAvg: null,
        prior7DayAvg: null,
        deltaKg: null,
        deltaPercent: null,
        reasons: [],
      },
    },
    adaptive: {
      viability: {
        status: null,
        reasons: [],
        canAnalyze: false,
      },
      targetAnalysis: null,
      recommendation: null,
      suggestedAdjustment: null,
    },
    recommendations: null,
    strategy: buildEmptyBrainStrategy(),
    coachingReadiness: {
      status: 'not_ready',
      readinessScore: 0,
      cadence: {
        mode: 'not_ready',
        recommendedCadenceDays: 0,
        confidence: 'none',
        reasons: [],
      },
      signals: {
        recurringIssues: [],
        improvementSignals: [],
        plateauRisk: {
          status: 'unknown',
          confidence: 'low',
          reasons: [],
        },
        phaseTransition: {
          status: 'not_applicable',
          confidence: 'none',
          reasons: [],
        },
      },
      dataReadiness: {
        hasRangeContext: false,
        hasTargetContext: false,
        hasProgramPhaseContext: false,
        hasWeightTrend: false,
        hasEnoughLoggedDays: false,
        hasEnoughCoverage: false,
        missingCapabilities: [],
      },
      persistence: {
        newFieldsRequired: false,
        schemaChangeRequired: false,
        notes: [],
      },
    },
    presentation: {},
  };
}

export function validateEngineInput(input) {
  const errors = {};

  if (!isRecord(input)) {
    return {
      isValid: false,
      errors: {
        input: 'Engine input must be an object.',
      },
    };
  }

  if (!isRecord(input.profile)) {
    errors.profile = 'Profile input is required.';
  }

  if (!isRecord(input.dateRange)) {
    errors.dateRange = 'Date range input is required.';
  }

  if (!Array.isArray(input.dailyLogs)) {
    errors.dailyLogs = 'Daily logs must be an array.';
  }

  if (!Array.isArray(input.weightHistory)) {
    errors.weightHistory = 'Weight history must be an array.';
  }

  if (
    input.programPhases !== undefined &&
    input.programPhases !== null &&
    !Array.isArray(input.programPhases)
  ) {
    errors.programPhases = 'Program phases must be an array when provided.';
  }

  if (
    input.activeProgramPhase !== undefined &&
    input.activeProgramPhase !== null &&
    !isRecord(input.activeProgramPhase)
  ) {
    errors.activeProgramPhase = 'Active program phase must be an object or null.';
  }

  if (typeof input.todayKey !== 'string' || !input.todayKey.trim()) {
    errors.todayKey = 'Today key must be a non-empty string.';
  }

  if (
    input.activeTarget !== null &&
    input.activeTarget !== undefined &&
    !isRecord(input.activeTarget)
  ) {
    errors.activeTarget = 'Active target must be an object or null.';
  }

  if (
    input.options !== undefined &&
    input.options !== null &&
    !isRecord(input.options)
  ) {
    errors.options = 'Options must be an object when provided.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
