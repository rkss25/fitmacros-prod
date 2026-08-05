import { expect } from 'vitest';
import { runCoreEngine } from '../index.js';
import { buildEngineProjectionSimulationOutput } from '../projection/projection.js';
import { analyzeInsightsSurface, analyzeTodaySurface } from '../surfaceAnalysis.js';
import {
  buildInsightsSurfacePresentation,
  buildTodaySurfacePresentation,
} from '../presentation/surfacePresentation.js';

function resolveInput(input, context = {}) {
  return typeof input === 'function' ? input(context) : input;
}

function collectText(items = []) {
  return (Array.isArray(items) ? items : [])
    .flatMap((item) => [item?.id, item?.title, item?.description, item?.tone])
    .filter(Boolean)
    .join(' ');
}

function getIds(items = []) {
  return (Array.isArray(items) ? items : []).map((item) => item?.id).filter(Boolean);
}

function getRecommendationSignals(engineOutput = {}) {
  return engineOutput?.recommendations?.evidence?.signals || [];
}

function getRecommendationDecisions(engineOutput = {}) {
  return engineOutput?.recommendations?.decisionLedger?.decisions || [];
}

function getBlockedSignalReasons(engineOutput = {}) {
  return getRecommendationSignals(engineOutput)
    .filter((signal) => signal?.blocked)
    .map((signal) => signal?.blockReason)
    .filter(Boolean);
}

function getSignalValues(engineOutput = {}) {
  return getRecommendationSignals(engineOutput)
    .map((signal) => signal?.value)
    .filter((value) => value !== null && value !== undefined && value !== '');
}

function expectListToIncludeAll(actualList = [], expectedList = []) {
  expectedList.forEach((expectedValue) => {
    expect(actualList).toContain(expectedValue);
  });
}

function expectTextToIncludeAll(text = '', expectedList = []) {
  expectedList.forEach((expectedText) => {
    expect(text).toMatch(new RegExp(expectedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
  });
}

function expectTextToExcludeAll(text = '', expectedList = []) {
  expectedList.forEach((expectedText) => {
    expect(text).not.toMatch(new RegExp(expectedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
  });
}

function expectObjectSubset(actual = {}, expectedSubset = {}) {
  Object.entries(expectedSubset || {}).forEach(([key, expectedValue]) => {
    expect(actual?.[key]).toBe(expectedValue);
  });
}

function assertEngineExpectations(engineOutput = {}, expected = {}) {
  if (expected.primaryRecommendationType) {
    expect(engineOutput.recommendations?.primary?.type).toBe(expected.primaryRecommendationType);
  }

  if (expected.primaryConfidence) {
    expect(engineOutput.recommendations?.primary?.confidence?.label).toBe(expected.primaryConfidence);
  }

  if (expected.suggestedAdjustmentType) {
    expect(engineOutput.recommendations?.suggestedAdjustment?.type).toBe(expected.suggestedAdjustmentType);
  }

  if (expected.viabilityStatus) {
    expect(engineOutput.adaptive?.viability?.status).toBe(expected.viabilityStatus);
  }

  expectListToIncludeAll(engineOutput.adaptive?.viability?.reasons || [], expected.viabilityReasonsInclude || []);
  expectListToIncludeAll(engineOutput.adaptive?.targetAnalysis?.notes || [], expected.adaptiveNotesInclude || []);
  expectListToIncludeAll(engineOutput.adaptive?.targetAnalysis?.execution?.diagnostics || [], expected.executionDiagnosticsInclude || []);
  expectListToIncludeAll(engineOutput.adaptive?.targetAnalysis?.distributionQuality?.notes || [], expected.distributionNotesInclude || []);

  if (expected.executionBasis) {
    expect(engineOutput.adaptive?.targetAnalysis?.execution?.basis).toBe(expected.executionBasis);
  }

  if (expected.executionCanUseActualIntake !== undefined) {
    expect(engineOutput.execution?.reliability?.canUseActualIntake).toBe(expected.executionCanUseActualIntake);
  }

  if (expected.weightTrendDirection) {
    expect(engineOutput.progress?.weightTrend?.direction).toBe(expected.weightTrendDirection);
  }

  if (expected.metabolismStatus) {
    expect(engineOutput.metabolism?.status).toBe(expected.metabolismStatus);
  }
  if (expected.metabolismConfidence) {
    expect(engineOutput.metabolism?.confidence).toBe(expected.metabolismConfidence);
  }
  if (expected.metabolismRecommendedUse) {
    expect(engineOutput.metabolism?.recommendedUse).toBe(expected.metabolismRecommendedUse);
  }
  if (expected.metabolismCanInformRecommendations !== undefined) {
    expect(engineOutput.metabolism?.canInformRecommendations).toBe(expected.metabolismCanInformRecommendations);
  }
  if (expected.metabolismObservedTdeeRange) {
    expect(engineOutput.metabolism?.observedTdeeEstimate).toBeGreaterThanOrEqual(expected.metabolismObservedTdeeRange[0]);
    expect(engineOutput.metabolism?.observedTdeeEstimate).toBeLessThanOrEqual(expected.metabolismObservedTdeeRange[1]);
  }
  if (expected.metabolismTargetChangeCount !== undefined) {
    expect(engineOutput.metabolism?.dataQuality?.targetChangeCount).toBe(expected.metabolismTargetChangeCount);
  }
  expectListToIncludeAll(engineOutput.metabolism?.reasons || [], expected.metabolismReasonsInclude || []);
  expectListToIncludeAll(engineOutput.metabolism?.evidenceIds || [], expected.metabolismEvidenceIdsInclude || []);

  if (expected.memoryStatus) {
    expect(engineOutput.memory?.status).toBe(expected.memoryStatus);
  }
  expectListToIncludeAll(
    (engineOutput.memory?.risks || []).map((item) => item?.type).filter(Boolean),
    expected.memoryRiskTypesInclude || []
  );
  expectListToIncludeAll(
    (engineOutput.memory?.strengths || []).map((item) => item?.type).filter(Boolean),
    expected.memoryStrengthTypesInclude || []
  );
  expectListToIncludeAll(engineOutput.memory?.evidenceIds || [], expected.memoryEvidenceIdsInclude || []);
  Object.entries(expected.memoryPatternStatusByType || {}).forEach(([type, status]) => {
    expect(engineOutput.memory?.patterns?.find((item) => item?.type === type)?.status).toBe(status);
  });
  Object.entries(expected.memoryPatternDirectionByType || {}).forEach(([type, direction]) => {
    expect(engineOutput.memory?.patterns?.find((item) => item?.type === type)?.direction).toBe(direction);
  });
  Object.entries(expected.memoryPatternReasonsByType || {}).forEach(([type, reasons]) => {
    const item = engineOutput.memory?.patterns?.find((pattern) => pattern?.type === type);
    expectListToIncludeAll(item?.reasons || [], reasons || []);
  });
  if (expected.memoryCanTriggerTargetChangeAlone !== undefined) {
    expect(engineOutput.memory?.canTriggerTargetChangeAlone).toBe(expected.memoryCanTriggerTargetChangeAlone);
  }

  if (expected.strategyStatus) {
    expect(engineOutput.strategy?.status).toBe(expected.strategyStatus);
  }
  if (expected.strategyPrimaryObjective) {
    expect(engineOutput.strategy?.primaryObjective).toBe(expected.strategyPrimaryObjective);
  }
  if (expected.strategyLifecycleEvent) {
    expect(engineOutput.strategy?.lifecycle?.event).toBe(expected.strategyLifecycleEvent);
  }
  if (expected.strategyManualTargetProtected !== undefined) {
    expect(engineOutput.strategy?.guardrails?.manualTargetProtected).toBe(expected.strategyManualTargetProtected);
  }
  if (expected.strategyCanAutoApplyTargetChange !== undefined) {
    expect(engineOutput.strategy?.guardrails?.canAutoApplyTargetChange).toBe(expected.strategyCanAutoApplyTargetChange);
  }
  if (expected.strategyCanTriggerTargetChangeAlone !== undefined) {
    expect(engineOutput.strategy?.guardrails?.canTriggerTargetChangeAlone).toBe(expected.strategyCanTriggerTargetChangeAlone);
  }
  if (expected.strategyAdvisoryCriteriaMinimum !== undefined) {
    const advisoryCriteria = (engineOutput.strategy?.successCriteria || [])
      .filter((criterion) => criterion?.trackingMode === 'advisory');
    expect(advisoryCriteria.length).toBeGreaterThanOrEqual(expected.strategyAdvisoryCriteriaMinimum);
  }
  expectListToIncludeAll(engineOutput.strategy?.reasons || [], expected.strategyReasonsInclude || []);
  expectListToIncludeAll(
    engineOutput.strategy?.lifecycle?.reasons || [],
    expected.strategyLifecycleReasonsInclude || []
  );
  expectListToIncludeAll(
    engineOutput.strategy?.lifecycle?.completion?.reasons || [],
    expected.strategyCompletionReasonsInclude || []
  );

  expectObjectSubset(engineOutput.execution?.planned, expected.executionPlanned);
  expectObjectSubset(engineOutput.execution?.actual, expected.executionActual);
  expectObjectSubset(engineOutput.execution?.reliability, expected.executionReliability);
  expectObjectSubset(engineOutput.execution?.deltas, expected.executionDeltas);

  expectListToIncludeAll(engineOutput.recommendations?.evidence?.evidenceIds || [], expected.evidenceIdsInclude || []);
  expectListToIncludeAll(getSignalValues(engineOutput), expected.signalValuesInclude || []);
  expectListToIncludeAll(getBlockedSignalReasons(engineOutput), expected.blockedSignalReasonsInclude || []);
  expectListToIncludeAll(
    getRecommendationDecisions(engineOutput).map((decision) => decision?.recommendationType).filter(Boolean),
    expected.decisionTypesInclude || []
  );

  if (expected.evidenceIdsInclude?.length || expected.decisionTypesInclude?.length) {
    expect(engineOutput.recommendations?.decisionLedger?.decisionIds?.length || 0).toBeGreaterThan(0);
  }
}


function assertEngineSequenceExpectations(engineOutputs = [], expected = {}) {
  if (expected.strategyEvidenceFingerprintChangedAcrossSteps) {
    expect(engineOutputs.length).toBeGreaterThanOrEqual(2);
    expect(engineOutputs.at(-1)?.strategy?.source?.evidenceFingerprint)
      .not.toBe(engineOutputs.at(-2)?.strategy?.source?.evidenceFingerprint);
  }

  if (expected.strategyMaterialEvidenceFingerprintStableAcrossSteps) {
    expect(engineOutputs.length).toBeGreaterThanOrEqual(2);
    expect(engineOutputs.at(-1)?.strategy?.source?.materialEvidenceFingerprint)
      .toBe(engineOutputs.at(-2)?.strategy?.source?.materialEvidenceFingerprint);
  }

  if (expected.strategyMaterialEvidenceFingerprintChangedAcrossSteps) {
    expect(engineOutputs.length).toBeGreaterThanOrEqual(2);
    expect(engineOutputs.at(-1)?.strategy?.source?.materialEvidenceFingerprint)
      .not.toBe(engineOutputs.at(-2)?.strategy?.source?.materialEvidenceFingerprint);
  }
}

function assertTodayExpectations(todaySurface = [], expected = {}) {
  const ids = getIds(todaySurface);
  const text = collectText(todaySurface);

  expectListToIncludeAll(ids, expected.todayCardIdsInclude || []);
  expected.todayCardIdsExclude?.forEach((id) => {
    expect(ids).not.toContain(id);
  });
  expectTextToIncludeAll(text, expected.todayTextIncludes || []);
  expectTextToExcludeAll(text, expected.todayTextExcludes || []);
  expectListToIncludeAll(
    todaySurface.filter((item) => item?.memoryInfluenced).map((item) => item?.id).filter(Boolean),
    expected.todayMemoryInfluencedIdsInclude || []
  );
  Object.entries(expected.todayMemoryEvidenceIdsById || {}).forEach(([id, evidenceIds]) => {
    expectListToIncludeAll(todaySurface.find((item) => item?.id === id)?.evidenceIds || [], evidenceIds || []);
  });
}

function assertInsightsExpectations(insightsSurface = [], expected = {}) {
  const ids = getIds(insightsSurface);
  const text = collectText(insightsSurface);

  expectListToIncludeAll(ids, expected.insightsCardIdsInclude || []);
  expected.insightsCardIdsExclude?.forEach((id) => {
    expect(ids).not.toContain(id);
  });
  expectTextToIncludeAll(text, expected.insightsTextIncludes || []);
  expectTextToExcludeAll(text, expected.insightsTextExcludes || []);
  Object.entries(expected.insightsToneById || {}).forEach(([id, tone]) => {
    expect(insightsSurface.find((card) => card?.id === id)?.tone).toBe(tone);
  });
  expectListToIncludeAll(
    insightsSurface.filter((card) => card?.memoryInfluenced).map((card) => card?.id).filter(Boolean),
    expected.insightsMemoryInfluencedIdsInclude || []
  );
  Object.entries(expected.insightsMemoryEvidenceIdsById || {}).forEach(([id, evidenceIds]) => {
    expectListToIncludeAll(insightsSurface.find((card) => card?.id === id)?.evidenceIds || [], evidenceIds || []);
  });
  if (expected.insightsFirstFindingId) {
    expect(insightsSurface.find((card) => !card?.isSummary)?.id).toBe(expected.insightsFirstFindingId);
  }
}

function assertProjectionExpectations(projectionOutput = {}, expected = {}) {
  if (expected.projectionTargetDateRealismLabel) {
    expect(projectionOutput.targetDatePlan?.realismLabel).toBe(expected.projectionTargetDateRealismLabel);
  }

  if (expected.projectionAdaptiveTimelineLabel) {
    expect(projectionOutput.adaptiveRecommendation?.timelineLabel).toBe(expected.projectionAdaptiveTimelineLabel);
  }

  if (expected.projectionChartMinimumPoints !== undefined) {
    expect(projectionOutput.chart?.points?.length || 0).toBeGreaterThanOrEqual(expected.projectionChartMinimumPoints);
  }

  const insightTitles = (projectionOutput.insights || []).map((insight) => insight?.title).filter(Boolean);
  expectListToIncludeAll(insightTitles, expected.projectionInsightTitlesInclude || []);
}

function assertStrategySurfaceExpectations(result = {}, expected = {}) {
  const todayTitle = result.strategyTodayPresentation?.strategyPresentation?.title || '';
  const insightsTitle = result.strategyInsightsPresentation?.strategyPresentation?.title || '';
  const alternateInsightsTitle = result.alternateStrategyInsightsPresentation?.strategyPresentation?.title || '';

  if (expected.strategyTitleParity) {
    expect(todayTitle).toBeTruthy();
    expect(insightsTitle).toBe(todayTitle);
  }
  if (expected.alternateInsightsStrategyTitleParity) {
    expect(alternateInsightsTitle).toBeTruthy();
    expect(alternateInsightsTitle).toBe(insightsTitle || todayTitle);
  }

  expectListToIncludeAll(
    result.strategyTodayPresentation?.guidanceSuppression?.suppressedIds || [],
    expected.todaySuppressedAnalysisIdsInclude || []
  );
  expectListToIncludeAll(
    result.strategyInsightsPresentation?.guidanceSuppression?.suppressedIds || [],
    expected.insightsSuppressedAnalysisIdsInclude || []
  );
  expectListToIncludeAll(
    getIds(result.strategyTodayPresentation?.analysisCards || []),
    expected.todayRetainedAnalysisIdsInclude || []
  );
  expectListToIncludeAll(
    getIds(result.strategyInsightsPresentation?.analysisCards || []),
    expected.insightsRetainedAnalysisIdsInclude || []
  );
  Object.entries(expected.insightsRetainedToneById || {}).forEach(([id, tone]) => {
    expect(result.strategyInsightsPresentation?.analysisCards
      ?.find((card) => card?.id === id)?.tone).toBe(tone);
  });

  if (expected.todaySuppressedCountMinimum !== undefined) {
    expect(result.strategyTodayPresentation?.guidanceSuppression?.suppressedCount || 0)
      .toBeGreaterThanOrEqual(expected.todaySuppressedCountMinimum);
  }
  if (expected.insightsSuppressedCountMinimum !== undefined) {
    expect(result.strategyInsightsPresentation?.guidanceSuppression?.suppressedCount || 0)
      .toBeGreaterThanOrEqual(expected.insightsSuppressedCountMinimum);
  }
}

export function runBrainScenario(scenario = {}) {
  const engineOutputs = [];

  if (Array.isArray(scenario.engineSteps) && scenario.engineSteps.length) {
    scenario.engineSteps.forEach((step) => {
      const input = resolveInput(step, {
        scenario,
        engineOutputs,
        lastEngineOutput: engineOutputs.at(-1) || null,
      });
      engineOutputs.push(runCoreEngine(input));
    });
  } else if (scenario.engineInput) {
    engineOutputs.push(runCoreEngine(resolveInput(scenario.engineInput, { scenario })));
  }

  const engineOutput = engineOutputs.at(-1) || null;
  const context = { scenario, engineOutput, engineOutputs };
  const todaySurface = scenario.todayInput
    ? analyzeTodaySurface(resolveInput(scenario.todayInput, context))
    : null;
  const insightsSurface = scenario.insightsInput
    ? analyzeInsightsSurface(resolveInput(scenario.insightsInput, context))
    : null;
  const projectionOutput = scenario.projectionInput
    ? buildEngineProjectionSimulationOutput(resolveInput(scenario.projectionInput, context))
    : null;

  const strategySurfaceInput = scenario.strategySurfaceInput
    ? resolveInput(scenario.strategySurfaceInput, context)
    : null;
  const strategyTodayPresentation = strategySurfaceInput?.today
    ? buildTodaySurfacePresentation(strategySurfaceInput.today)
    : null;
  const strategyInsightsPresentation = strategySurfaceInput?.insights
    ? buildInsightsSurfacePresentation(strategySurfaceInput.insights)
    : null;
  const alternateStrategyInsightsPresentation = strategySurfaceInput?.alternateInsights
    ? buildInsightsSurfacePresentation(strategySurfaceInput.alternateInsights)
    : null;

  return {
    engineOutput,
    engineOutputs,
    todaySurface,
    insightsSurface,
    projectionOutput,
    strategyTodayPresentation,
    strategyInsightsPresentation,
    alternateStrategyInsightsPresentation,
  };
}

export function assertBrainScenario(scenario = {}, result = {}) {
  const expected = scenario.expected || {};

  if (result.engineOutput) {
    assertEngineExpectations(result.engineOutput, expected);
    assertEngineSequenceExpectations(result.engineOutputs, expected);
  }
  if (result.todaySurface) {
    assertTodayExpectations(result.todaySurface, expected);
  }
  if (result.insightsSurface) {
    assertInsightsExpectations(result.insightsSurface, expected);
  }
  if (result.projectionOutput) {
    assertProjectionExpectations(result.projectionOutput, expected);
  }
  if (result.strategyTodayPresentation || result.strategyInsightsPresentation) {
    assertStrategySurfaceExpectations(result, expected);
  }
}
