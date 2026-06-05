
export function resolveCorrectionMemoryBias({ correctionMemory = null, state = 'open', goal = 'maintain', recurringPatternType = null } = {}) {
  if (!correctionMemory?.preferredActionFamily || state === 'closed') {
    return null;
  }

  if (goal === 'gain' && correctionMemory.preferredActionFamily === 'defer_to_tomorrow') {
    return null;
  }

  if (['protein-carb-crowding', 'fat-carb-crowding'].includes(recurringPatternType)) {
    return correctionMemory.preferredActionFamily === 'lean_recovery'
      ? 'lean_recovery'
      : null;
  }

  return correctionMemory.preferredActionFamily;
}

export function classifyCorrectionActionFamily({
  state = 'open',
  goal = 'maintain',
  remainingKcal = 0,
  proteinGap = 0,
  fatGap = 0,
  recurringPatternType = null,
  hasRecurringPatternLine = false,
  shouldDeferConstrainedRoom = false,
  correctionMemory = null,
} = {}) {
  if (state === 'closed') {
    return 'stop_here';
  }

  const correctionMemoryBias = resolveCorrectionMemoryBias({
    correctionMemory,
    state,
    goal,
    recurringPatternType,
  });

  if (shouldDeferConstrainedRoom) {
    return correctionMemoryBias || 'defer_to_tomorrow';
  }

  if (
    hasRecurringPatternLine
    && ['protein-carb-crowding', 'fat-carb-crowding'].includes(recurringPatternType)
    && (state === 'open' || state === 'constrained' || state === 'nearly_closed')
  ) {
    return correctionMemoryBias || 'lean_recovery';
  }

  if (goal === 'gain' && (remainingKcal >= 420 || proteinGap >= 35)) {
    return 'productive_completion';
  }

  if ((state === 'nearly_closed' || state === 'constrained') && (proteinGap >= 25 || fatGap < -8)) {
    return correctionMemoryBias || 'lean_recovery';
  }

  return correctionMemoryBias || 'controlled_finish';
}
