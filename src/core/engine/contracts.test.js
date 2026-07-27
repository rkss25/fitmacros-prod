import { buildEmptyEngineOutput, validateEngineInput } from './contracts';

describe('core engine contracts', () => {
  it('builds the empty engine output structure', () => {
    const output = buildEmptyEngineOutput();

    expect(output.engineVersion).toBeTruthy();
    expect(output.targets.recommended).toEqual({
      kcal: null,
      proteinG: null,
      carbsG: null,
      fatG: null,
      goal: null,
      referenceWeightKg: null,
      macroDistributionMode: null,
      distributionStatus: null,
    });
    expect(output.targets.active).toEqual({
      kcal: null,
      proteinG: null,
      carbsG: null,
      fatG: null,
      goal: null,
      source: null,
      effectiveDate: null,
    });
    expect(output.targets.alignment).toEqual({
      calories: null,
      protein: null,
      carbs: null,
      fat: null,
      overall: null,
      warnings: [],
    });
    expect(output.context.range).toEqual({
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
    });
    expect(output.context.target).toMatchObject({
      active: null,
      recommended: null,
      hasActiveTarget: false,
      hasRecommendedTarget: false,
      hasHistoricalSnapshots: false,
      resolutionStrategy: 'active_target_fallback',
    });
    expect(output.context.programPhase).toMatchObject({
      active: null,
      hasActivePhase: false,
      confidence: 'none',
    });
    expect(output.behavior.loggingCoverage).toEqual({
      score: null,
      loggedDays: 0,
      totalDays: 0,
      label: null,
    });
    expect(output.behavior.calorieConsistency).toEqual({
      score: null,
      evaluatedDays: 0,
      skippedDays: 0,
      targetKcal: null,
      label: null,
    });
    expect(output.behavior.loggedDayCalorieAdherence).toEqual({
      score: null,
      evaluatedDays: 0,
      skippedDays: 0,
      targetKcal: null,
      label: null,
    });
    expect(output.behavior.strictRangeCalorieAdherence).toEqual({
      score: null,
      evaluatedDays: 0,
      unloggedDays: 0,
      direction: null,
      label: null,
      missingLogsReduceScore: true,
    });
    expect(output.execution).toMatchObject({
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
      },
      reliability: {
        confidence: 'none',
        canUseActualIntake: false,
        canJudgeExecution: false,
      },
      deltas: {
        kcalVsTarget: null,
        proteinVsTarget: null,
        carbsVsTarget: null,
        fatVsTarget: null,
      },
    });
    expect(output.metabolism).toMatchObject({
      status: 'insufficient',
      formulaTdee: null,
      observedTdeeEstimate: null,
      confidence: 'insufficient',
      recommendedUse: 'formula_tdee_only',
      canInformRecommendations: false,
      canOverrideFormulaTdee: false,
      canTriggerTargetChangeAlone: false,
      evidenceIds: [],
      signalIds: [],
    });
    expect(output.memory).toMatchObject({
      version: 'brain_memory_v1',
      status: 'insufficient',
      patterns: [],
      strengths: [],
      risks: [],
      confidence: 'none',
      persistenceRecommendation: 'persisted_checkpoint_unavailable',
      recomputable: true,
      guidance: {
        version: 'brain_memory_guidance_v1',
        status: 'inactive',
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
      },
    });
    expect(output.strategy).toMatchObject({
      version: 'brain_strategy_v1',
      status: 'inactive',
      strategyId: '',
      primaryObjective: '',
      actions: [],
      successCriteria: [],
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
    expect(output.coachingReadiness).toMatchObject({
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
    });
  });

  it('returns validation errors for incomplete input', () => {
    const result = validateEngineInput({});

    expect(result.isValid).toBe(false);
    expect(result.errors.profile).toBeTruthy();
    expect(result.errors.dateRange).toBeTruthy();
    expect(result.errors.dailyLogs).toBeTruthy();
    expect(result.errors.weightHistory).toBeTruthy();
    expect(result.errors.todayKey).toBeTruthy();
  });

  it('accepts the shell contract shape for valid input', () => {
    const result = validateEngineInput({
      profile: {
        dateOfBirth: '1990-01-01',
        sex: 'male',
        heightCm: 180,
        currentWeightKg: 80,
        targetWeightKg: 75,
        activityLevel: 'moderate',
        goal: 'cut',
      },
      activeTarget: null,
      dailyLogs: [],
      weightHistory: [],
      dateRange: {
        startDate: '2026-04-01',
        endDate: '2026-04-03',
      },
      todayKey: '2026-04-03',
      options: {
        includeProjection: false,
        projectionInputs: null,
      },
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });
});
