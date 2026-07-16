export {
  PROJECTION_BIAS_MAX_PERCENT,
  PROJECTION_BIAS_MIN_PERCENT,
  PROJECTION_EXECUTION_DEFAULT_PERCENT,
  PROJECTION_PATH_DEFINITIONS,
  PROJECTION_PLAN_QUALITY_WEIGHTS,
  PROJECTION_RECOVERY_DEFAULT_PERCENT,
  PROJECTION_RECOVERY_LEVELS,
  PROJECTION_SCALE_INFLUENCE_WEIGHTS,
} from './projection/projectionConstants';

export {
  computeEnginePhysiology,
  computeEngineBmr,
  computeEngineTdee,
  getEngineActivityMultiplier,
} from './physiology/physiology';

export {
  buildEngineMacroRecommendations,
  buildEngineTargetAlignment,
  buildEngineTargetState,
  calculateCalorieAdherence,
  getCalorieAdherenceDirection,
  getEngineCarbFloor,
  getEngineGoalAdjustedCalories,
  getEngineSuggestedCaloriesFromTdee,
  getEngineRecommendedTarget,
  getEngineReferenceWeightKg,
} from './targets/targets';

export {
  computeEngineBehavior,
  buildEngineHistoryBaseTotals,
  buildEngineHistoryInsights,
  buildEngineConsistencyAdherenceMetrics,
  buildEngineHistoryAdjustmentDraft,
  getEngineHistoryRecommendedCalories,
  computeEngineStrictAdherencePercent,
  buildEngineInsightsRules,
  buildEngineInsightsHighlightCards,
  buildEngineInsightsTrendCards,
  getEngineLoggingStreak,
} from './behavior/behavior';


export {
  buildEngineExecutionState,
} from './execution/executionState';

export {
  buildEngineMetabolismState,
  computeObservedTdeeEstimate,
} from './metabolism/observedTdee';

export {
  buildMetabolismDataQuality,
  getMetabolismDataQualityLabel,
  getObservedTdeeConfidence,
} from './metabolism/metabolismDataQuality';

export {
  buildMetabolismEvidence,
} from './metabolism/metabolismSignals';

export {
  buildEngineBrainMemoryState,
  buildEmptyMemoryResult,
} from './memory/brainMemory';

export {
  buildMemoryPatternState,
} from './memory/memoryPatterns';

export {
  buildMemoryDataQuality,
  scoreMemoryPattern,
} from './memory/memoryScoring';

export {
  BRAIN_MEMORY_CLASSIFICATIONS,
  BRAIN_MEMORY_STATUSES,
  BRAIN_MEMORY_TYPES,
  BRAIN_MEMORY_VERSION,
  createBrainMemoryItem,
} from './memory/memoryTypes';

export {
  buildExecutionReliability,
  getExecutionReliabilityConfidence,
} from './execution/executionReliability';

export {
  normalizeEngineProfileInput,
  normalizeEngineTargetInput,
  getEngineAgeFromDateOfBirth,
  normalizeEngineActivityLevelValue,
  normalizeEngineSexValue,
} from './normalization/normalize';

export {
  buildEngineProjectionScenarioState,
  buildEngineProjectionScenarioFieldUpdate,
  buildEngineProjectionMacroModeState,
  buildEngineProjectionAdaptiveScenarioState,
  buildEngineProjectionTargetDateScenarioState,
  normalizeEngineProjectionScenarioInput,
  resolveEngineProjectionMacroPlan,
  getEngineProjectionTimelineLabel,
  buildEngineProjectionMacroAdjustmentSummary,
  buildEngineProjectionAdaptiveRecommendation,
  buildEngineProjectionAppliedMacroPlan,
  buildEngineProjectionGuidanceInput,
  buildEngineProjectionReportViewModel,
  buildEngineProjectionReportDocumentModel,
  buildEngineProjectionChartPayload,
  buildEngineProjectionSimulationOutput,
  buildEngineProjectionCoreResult,
  buildEngineProjectionInsights,
  getEngineProjectionDirectionalBiasShift,
  runEngineProjectionScenarioTrack,
  getEngineProjectionScenarioRead,
  getEngineProjectionRecoveryQualityLabel,
  describeEngineProjectionTimelineImpact,
  getEngineProjectionTargetDateRealism,
  buildEngineProjectionTargetDateDetail,
  solveEngineProjectionTargetDatePlan,
  evaluateEngineProjectionPlateauRisk,
  buildEngineProjectionSensitivityAnalysis,
  buildEngineProjectionDeterministicPayload,
  buildEngineProjectionPathComparison,
  buildEngineProjectionAdaptiveMacroTargets,
  buildEngineProjectionWeeklyPathTables,
} from './projection/projection';
export {
  buildEngineAdaptiveInsightCards,
  buildEngineDashboardHeroSummary,
  buildEngineDashboardBurnEstimate,
  buildEngineDashboardMacroSummary,
  buildEngineDashboardProfileSummary,
  buildEngineDashboardSummary,
  buildPresentationModel,
  buildEngineSmartInsightCards,
  buildEngineTargetAlignmentInsightCards,
} from './presentation/presentation';


export {
  analyzeTodaySurface,
  analyzeInsightsSurface,
  getMetricStatus,
} from './surfaceAnalysis';


export {
  computeEngineProgress,
  getEngineWeightTrend,
} from './progress/progress';

export {
  computeAdaptive,
  computeAdaptiveViability,
  computeAggressiveness,
  computeDistributionQuality,
  computeAdaptiveConfidence,
  computeSustainability,
  computeAdaptiveTargetAnalysis,
  buildAdaptiveRecommendation,
  buildSuggestedAdjustment,
} from './adaptive/adaptive';

export {
  computeRecommendations,
} from './recommendations/recommendations';


export {
  buildEngineRangeDaySummary,
  buildEngineRangeDays,
  getAverageEngineDayTargetValue,
  getEngineDailyContextCoverage,
  getEngineDayTargetSeriesValue,
  getLoggedEngineDays,
  resolveEngineDayContext,
  resolveEngineDayTarget,
  resolveEngineDayTdee,
} from './dailyContext/dailyContext';


export {
  ENGINE_SURFACE_ROLES,
  buildEngineSurfacePresentation,
  buildTodaySurfacePresentation,
  buildInsightsSurfacePresentation,
  buildHistorySurfacePresentation,
  buildProjectionSurfacePresentation,
} from './presentation/surfacePresentation';

export {
  buildProgramPhaseInterpretation,
  buildProgramPhaseEnergySentence,
  buildProgramPhaseWeightTrendSentence,
  classifyEnergyBalance,
  evaluateProgramPhaseEnergyAlignment,
  evaluateProgramPhaseWeightTrend,
  getEffectiveAnalysisGoal,
  getExpectedEnergyStateForProgramPhase,
  getExpectedWeightTrendForProgramPhase,
  getProgramPhaseAnalysisGoal,
  getProgramPhaseLabel,
} from './programPhase/phaseInterpretation';


export {
  buildLongTermCoachingReadiness,
} from './coaching/coachingReadiness';
