import {
  normalizeProgramPhase,
  resolveProgramPhaseForDay,
  sortProgramPhases,
} from '../../../domain/programPhases';

export function buildEngineProgramPhaseState({
  programPhases = [],
  activeProgramPhase = null,
  todayKey = '',
} = {}) {
  const normalizedPhases = sortProgramPhases(programPhases);
  const resolvedActivePhase =
    normalizeProgramPhase(activeProgramPhase) ||
    resolveProgramPhaseForDay(normalizedPhases, todayKey);

  return {
    active: resolvedActivePhase,
    phases: normalizedPhases,
    hasActivePhase: Boolean(resolvedActivePhase),
  };
}
