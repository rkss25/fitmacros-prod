export function chooseDominantConfidenceLabel({ recurringPattern = null, fallback = null } = {}) {
  if (recurringPattern?.patternType === 'protein-carb-crowding') return 'protein-heavy / carb-light drift is now the clearest repeated pattern';
  if (recurringPattern?.patternType === 'fat-carb-crowding') return 'fat-heavy / carb-crowding drift is now the clearest repeated pattern';
  if (recurringPattern?.patternType === 'weekend-break') return 'the repeating weekend break pattern is now the clearest signal';
  return fallback || '';
}

export function getFirmnessBand({ recurringPattern = null, correctionMemory = null } = {}) {
  const patternCount = Number(recurringPattern?.daysMatched || 0);
  const evidenceCount = Number(correctionMemory?.evidenceCount || 0);
  const confidence = Number(correctionMemory?.confidence || 0);

  if (patternCount >= 5 && evidenceCount >= 3 && confidence >= 0.67) {
    return 'firm';
  }
  if (patternCount >= 3 || evidenceCount >= 2 || confidence >= 0.5) {
    return 'moderate';
  }
  return 'soft';
}

export function getActionConfidencePrefix({ firmnessBand = 'soft' } = {}) {
  if (firmnessBand === 'firm') return 'The clearest move now is';
  if (firmnessBand === 'moderate') return 'The best move now is';
  return 'A reasonable move now is';
}

export function getPatternConfidenceSentence({ firmnessBand = 'soft', recurringPattern = null, correctionMemory = null } = {}) {
  const patternCount = Number(recurringPattern?.daysMatched || 0);
  const evidenceCount = Number(correctionMemory?.evidenceCount || 0);

  if (firmnessBand === 'firm') {
    return `This pattern has repeated often enough${evidenceCount > 0 ? `, with ${evidenceCount} similar recoveries logged,` : ''} that it now looks established rather than incidental.`;
  }
  if (firmnessBand === 'moderate') {
    return `This pattern is showing up often enough${patternCount > 0 ? ` across ${patternCount} matched days` : ''} that it is becoming a credible signal, not just day-to-day noise.`;
  }
  return 'The pattern is emerging, but the signal is still light enough that the read should stay slightly conditional.';
}

export function getProjectionConfidenceSentence({ firmnessBand = 'soft', correctionMemory = null } = {}) {
  const evidenceCount = Number(correctionMemory?.evidenceCount || 0);
  if (firmnessBand === 'firm') {
    return `Recent recovery history supports this direction strongly enough${evidenceCount > 0 ? ` across ${evidenceCount} similar follow-through days` : ''} that the scenario read can sound more decisive.`;
  }
  if (firmnessBand === 'moderate') {
    return 'Recent recovery history supports this direction, but not strongly enough to treat it as guaranteed.';
  }
  return 'Recovery history is still light here, so treat this scenario as directionally useful rather than highly certain.';
}


export function getStrategicHarmonySentence({ firmnessBand = 'soft', strategy = 'default' } = {}) {
  if (strategy == 'fragile') {
    if (firmnessBand === 'firm') return 'That makes the strategically fragile path clearer, not just technically possible.';
    if (firmnessBand === 'moderate') return 'That keeps the scenario technically workable, but still a strategically fragile path.';
    return 'That keeps the scenario technically workable, but still slightly fragile in practice.';
  }

  if (strategy == 'preferred') {
    if (firmnessBand === 'firm') return 'That now looks like the strategically preferred path, not just a mathematically valid one.';
    if (firmnessBand === 'moderate') return 'That still looks like the strategically cleaner path, not just a mathematically valid one.';
    return 'That still looks directionally cleaner than the noisier alternatives.';
  }

  if (firmnessBand === 'firm') return 'That now reads like the clearest main story rather than one more supporting detail.';
  if (firmnessBand === 'moderate') return 'That reads like the main story more than a secondary note.';
  return 'That helps the read stay coherent without overstating the signal.';
}
