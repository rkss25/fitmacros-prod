import { buildEmptyEngineOutput, validateEngineInput } from './contracts';
import { computeEngineBehavior } from './behavior/behavior';
import { computeAdaptive } from './adaptive/adaptive';
import { normalizeEngineProfileInput, normalizeEngineTargetInput } from './normalization/normalize';
import { computeEnginePhysiology } from './physiology/physiology';
import { computeEngineProgress } from './progress/progress';
import { buildEngineTargetState } from './targets/targets';
import { computeRecommendations } from './recommendations/recommendations';
import { buildPresentationModel } from './presentation/presentation';
import { buildEngineProgramPhaseState } from './programPhase/programPhase';
import { buildEngineBrainContext } from './context/engineContext';
import { buildLongTermCoachingReadiness } from './coaching/coachingReadiness';
import { buildEngineExecutionState } from './execution/executionState';
import { buildEngineMetabolismState } from './metabolism/observedTdee';
import { buildEngineBrainMemoryState } from './memory/brainMemory';
import { buildEngineStrategyState } from './strategy/strategyPlanner.js';
import { resolveBrainStrategyLifecycle } from './strategy/strategyLifecycle.js';

export {
  computeEngineBehavior,
  computeEnginePhysiology,
  normalizeEngineProfileInput,
  normalizeEngineTargetInput,
  buildEngineTargetState,
  computeEngineProgress,
  computeAdaptive,
  computeRecommendations,
  buildLongTermCoachingReadiness,
  buildEngineExecutionState,
  buildEngineMetabolismState,
  buildEngineBrainMemoryState,
  buildEngineStrategyState,
  resolveBrainStrategyLifecycle,
} from './indexPublic.js';

export { buildEmptyEngineOutput, validateEngineInput } from './contracts';

export function runCoreEngine(input = {}) {
  const validation = validateEngineInput(input);

  if (!validation.isValid) {
    return buildEmptyEngineOutput();
  }

  const normalizedProfile = normalizeEngineProfileInput(input.profile);
  const normalizedActiveTarget = normalizeEngineTargetInput(input.activeTarget);
  const physiology = computeEnginePhysiology(normalizedProfile);
  const targets = buildEngineTargetState(normalizedProfile, normalizedActiveTarget);
  const programPhase = buildEngineProgramPhaseState({
    programPhases: input.programPhases || [],
    activeProgramPhase: input.activeProgramPhase || null,
    todayKey: input.todayKey || '',
  });
  const behavior = computeEngineBehavior({
    dailyLogs: input.dailyLogs || [],
    dateRange: input.dateRange || null,
    todayKey: input.todayKey || '',
    activeTarget: targets.active,
  });
  const progress = computeEngineProgress({
    weightHistory: input.weightHistory || [],
    todayKey: input.todayKey || '',
  });
  const execution = buildEngineExecutionState({
    dailyLogs: input.dailyLogs || [],
    dateRange: input.dateRange || null,
    todayKey: input.todayKey || '',
    activeTarget: targets.active,
    progress,
  });
  const metabolism = buildEngineMetabolismState({
    physiology,
    execution,
    dailyLogs: input.dailyLogs || [],
    weightHistory: input.weightHistory || [],
    dateRange: input.dateRange || null,
    todayKey: input.todayKey || '',
    activeTarget: targets.active,
  });
  const memory = buildEngineBrainMemoryState({
    dailyLogs: input.dailyLogs || [],
    dateRange: input.dateRange || null,
    todayKey: input.todayKey || '',
    activeTarget: targets.active,
    programPhase,
    progress,
    execution,
    metabolism,
    persistedMemory: input.persistedMemory || null,
  });
  const context = buildEngineBrainContext({
    behavior,
    targets,
    programPhase,
    todayKey: input.todayKey || '',
  });
  const adaptive = computeAdaptive({
    profile: normalizedProfile,
    physiology,
    targets,
    behavior,
    progress,
    execution,
    metabolism,
    programPhaseContext: context.programPhase,
    todayKey: input.todayKey || '',
  });
  const recommendations = computeRecommendations({ adaptive, memory });
  const plannedStrategy = buildEngineStrategyState({
    recommendations,
    adaptive,
    memory,
    targets,
    context,
    execution,
    metabolism,
    programPhase,
    todayKey: input.todayKey || '',
  });
  const strategy = resolveBrainStrategyLifecycle({
    plannedStrategy,
    previousStrategy: input.previousStrategy || null,
    dailyLogs: input.dailyLogs || [],
    todayKey: input.todayKey || '',
    strategyProgress: input.strategyProgress || {},
  });
  const coachingReadiness = buildLongTermCoachingReadiness({
    behavior,
    context,
    progress,
    targets,
  });
  const presentation = buildPresentationModel({ adaptive, recommendations, progress, targets, context });

  return {
    ...buildEmptyEngineOutput(),
    physiology,
    targets,
    context,
    behavior,
    programPhase,
    progress,
    execution,
    metabolism,
    memory,
    adaptive,
    recommendations,
    strategy,
    coachingReadiness,
    presentation,
  };
}
