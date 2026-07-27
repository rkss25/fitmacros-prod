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
  BRAIN_MEMORY_GUIDANCE_VERSION,
  applyInsightsMemoryGuidanceToCards,
  applyTodayMemoryGuidanceToLines,
  buildBrainMemoryGuidance,
  buildTodayMemoryGuidance,
  getBrainMemoryPattern,
  getMemoryTypeForRecurringPattern,
  getRecommendationMemorySupport,
  resolveBrainMemoryGuidance,
} from './memory/memoryGuidance';

export {
  BRAIN_MEMORY_CLASSIFICATIONS,
  BRAIN_MEMORY_STATUSES,
  BRAIN_MEMORY_TYPES,
  BRAIN_MEMORY_VERSION,
  createBrainMemoryItem,
} from './memory/memoryTypes';

export {
  PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION,
  PERSISTED_BRAIN_MEMORY_VERSION,
  PERSISTED_BRAIN_MEMORY_MAX_PATTERNS,
  PERSISTED_BRAIN_MEMORY_STALE_ACTIVE_DAYS,
  PERSISTED_BRAIN_MEMORY_STALE_RESOLVED_DAYS,
  buildBrainMemorySourceFingerprint,
  buildPersistedBrainMemorySnapshot,
  inspectPersistedBrainMemorySnapshot,
  normalizePersistedBrainMemoryPattern,
  normalizePersistedBrainMemorySnapshot,
} from './memory/durableMemoryContract';

export {
  reconcileBrainMemoryState,
} from './memory/memoryReconciliation';


export {
  BRAIN_STRATEGY_ACTION_TYPES,
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
  BRAIN_STRATEGY_VERSION,
} from './strategy/strategyTypes.js';

export {
  buildEmptyBrainStrategy,
  createBrainStrategy,
  createBrainStrategyAction,
  createBrainStrategySuccessCriterion,
} from './strategy/strategyContract.js';

export {
  buildEngineStrategyState,
} from './strategy/strategyPlanner.js';

export {
  BRAIN_STRATEGY_EVIDENCE_TRENDS,
  BRAIN_STRATEGY_LIFECYCLE_EVENTS,
  BRAIN_STRATEGY_LIFECYCLE_VERSION,
  BRAIN_STRATEGY_MINIMUM_HOLD_DAYS,
  BRAIN_STRATEGY_TERMINAL_COOLDOWN_DAYS,
} from './strategy/strategyLifecycleTypes.js';

export {
  buildEmptyBrainStrategyLifecycle,
  createBrainStrategyLifecycle,
} from './strategy/strategyLifecycleContract.js';

export {
  resolveBrainStrategyLifecycle,
} from './strategy/strategyLifecycle.js';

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


export { buildStrategySurfacePresentation } from './presentation/strategyPresentation.js';

export {
  getStrategySemanticFamily,
  harmonizeStrategyAndAnalysisCards,
} from './presentation/strategyConflictPolicy.js';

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
  BRAIN_COACHING_WINDOW_DAYS,
  buildBrainCoachingWindow,
  filterDaysToBrainCoachingWindow,
} from './coaching/coachingWindow.js';

export {
  buildLongTermCoachingReadiness,
} from './coaching/coachingReadiness';
