import {
  BRAIN_MEMORY_STATUSES,
  createBrainMemoryItem,
} from './memoryTypes.js';
import {
  PERSISTED_BRAIN_MEMORY_STALE_ACTIVE_DAYS,
  PERSISTED_BRAIN_MEMORY_STALE_RESOLVED_DAYS,
  inspectPersistedBrainMemorySnapshot,
} from './durableMemoryContract.js';

function parseDayKey(dayKey = '') {
  const time = Date.parse(`${String(dayKey || '').trim()}T12:00:00Z`);
  return Number.isFinite(time) ? time : null;
}

function getDayDifference(fromDayKey = '', toDayKey = '') {
  const from = parseDayKey(fromDayKey);
  const to = parseDayKey(toDayKey);
  if (from === null || to === null) return 0;
  return Math.max(Math.floor((to - from) / 86_400_000), 0);
}

function uniqueStrings(values = []) {
  return Array.from(new Set((Array.isArray(values) ? values : []).filter(Boolean).map(String)));
}

function getPersistedReferenceDay(pattern = {}, snapshot = null) {
  const durability = pattern?.durability || {};
  if (pattern.status === BRAIN_MEMORY_STATUSES.resolved) {
    return durability.lastContradictedDayKey
      || durability.lastSupportedDayKey
      || pattern?.evidenceWindow?.endDate
      || snapshot?.lastReconciledDayKey
      || '';
  }

  return durability.lastSupportedDayKey
    || pattern?.evidenceWindow?.endDate
    || snapshot?.lastReconciledDayKey
    || '';
}

function getCarryStatus(pattern = {}, ageDays = 0) {
  if (pattern.status === BRAIN_MEMORY_STATUSES.resolved) {
    return ageDays <= PERSISTED_BRAIN_MEMORY_STALE_RESOLVED_DAYS
      ? BRAIN_MEMORY_STATUSES.resolved
      : BRAIN_MEMORY_STATUSES.insufficient;
  }
  if (pattern.status === BRAIN_MEMORY_STATUSES.active) {
    if (ageDays > PERSISTED_BRAIN_MEMORY_STALE_ACTIVE_DAYS) {
      return BRAIN_MEMORY_STATUSES.emerging;
    }
    return BRAIN_MEMORY_STATUSES.active;
  }
  return BRAIN_MEMORY_STATUSES.emerging;
}

function getCarryConfidenceScore(pattern = {}, ageDays = 0, currentState = {}) {
  let score = Number(pattern.confidenceScore || 0);
  if (ageDays > 14) score -= 10;
  if (ageDays > 30) score -= 10;
  if (Number(currentState?.dataQuality?.targetChangeCount || 0) > 0) score -= 20;
  if (Number(currentState?.dataQuality?.phaseChangeCount || 0) > 0) score -= 25;
  return Math.min(Math.max(Math.round(score), 0), 100);
}

function buildCarriedPattern(pattern = {}, snapshot = null, currentState = {}, todayKey = '') {
  const referenceDay = getPersistedReferenceDay(pattern, snapshot);
  const ageDays = getDayDifference(referenceDay, todayKey || currentState?.evidenceWindow?.endDate);
  const confidenceScore = getCarryConfidenceScore(pattern, ageDays, currentState);
  let status = getCarryStatus(pattern, ageDays);
  const hasContextReset = Number(currentState?.dataQuality?.targetChangeCount || 0) > 0
    || Number(currentState?.dataQuality?.phaseChangeCount || 0) > 0;

  if (hasContextReset && status === BRAIN_MEMORY_STATUSES.active) {
    status = BRAIN_MEMORY_STATUSES.emerging;
  }
  if (status === BRAIN_MEMORY_STATUSES.active && confidenceScore < 55) {
    status = BRAIN_MEMORY_STATUSES.emerging;
  }
  if (status === BRAIN_MEMORY_STATUSES.insufficient) return null;

  const resolved = status === BRAIN_MEMORY_STATUSES.resolved;
  const active = status === BRAIN_MEMORY_STATUSES.active;
  const source = resolved
    ? 'persisted_resolved_carry_forward'
    : active
      ? 'persisted_carry_forward'
      : 'persisted_emerging_context';

  return createBrainMemoryItem({
    ...pattern,
    status,
    confidenceScore,
    confidence: confidenceScore,
    reasons: uniqueStrings([
      ...(pattern.reasons || []),
      'memory_persisted_continuity_applied',
      ageDays > 14 ? 'memory_persisted_confidence_decayed' : '',
      hasContextReset ? 'memory_persisted_context_change_reduced_confidence' : '',
    ]),
    canInformFutureGuidance: active && Boolean(pattern.canInformFutureGuidance),
    canInfluenceGuidance: active && Boolean(pattern.canInfluenceGuidance),
    payload: {
      ...(pattern.payload || {}),
      persistedContinuity: true,
      persistedAgeDays: ageDays,
    },
    durability: {
      ...(pattern.durability || {}),
      source,
      carriedAtDayKey: todayKey || currentState?.evidenceWindow?.endDate || '',
    },
  });
}

function buildReconciledComputedPattern(computed = {}, persisted = null) {
  if (!persisted) return computed;

  return createBrainMemoryItem({
    ...computed,
    reasons: uniqueStrings([
      ...(computed.reasons || []),
      'memory_persisted_history_reconciled',
    ]),
    durability: {
      ...(computed.durability || {}),
      source: 'reconciled_computed',
      firstSupportedDayKey:
        persisted?.durability?.firstSupportedDayKey
        || computed?.durability?.firstSupportedDayKey
        || computed?.supportingDayKeys?.[0]
        || '',
      lastSupportedDayKey:
        computed?.supportingDayKeys?.at?.(-1)
        || computed?.durability?.lastSupportedDayKey
        || persisted?.durability?.lastSupportedDayKey
        || '',
      lastContradictedDayKey:
        computed?.contradictingDayKeys?.at?.(-1)
        || computed?.durability?.lastContradictedDayKey
        || persisted?.durability?.lastContradictedDayKey
        || '',
      supportingWindowCount: Math.max(
        Number(computed?.durability?.supportingWindowCount || 0),
        Number(persisted?.durability?.supportingWindowCount || 0)
      ),
      carriedAtDayKey: '',
    },
  });
}

function shouldCarryPersisted(currentState = {}, computedItem = null) {
  const windowDays = Number(currentState?.evidenceWindow?.days || 0);
  const canJudgeLogging = Boolean(currentState?.dataQuality?.canJudgeLoggingPattern);
  const canJudgeFood = Boolean(currentState?.dataQuality?.canJudgeFoodPatterns);

  if (!computedItem) {
    return windowDays < 14 || !canJudgeLogging || !canJudgeFood;
  }

  return computedItem.status === BRAIN_MEMORY_STATUSES.insufficient
    && (windowDays < 14 || !canJudgeLogging || !canJudgeFood);
}

function sortPatterns(patterns = []) {
  const statusOrder = { active: 0, emerging: 1, resolved: 2, insufficient: 3 };
  return [...patterns].sort((left, right) => (
    (statusOrder[left?.status] ?? 9) - (statusOrder[right?.status] ?? 9)
    || Number(right?.confidenceScore || 0) - Number(left?.confidenceScore || 0)
    || String(left?.type || '').localeCompare(String(right?.type || ''))
  ));
}

export function reconcileBrainMemoryState({
  computedState = null,
  persistedMemory = null,
  todayKey = '',
} = {}) {
  const currentState = computedState || {
    evidenceWindow: { startDate: '', endDate: '', label: '', days: 0 },
    dataQuality: {},
    items: [],
  };
  const inspection = inspectPersistedBrainMemorySnapshot(persistedMemory);
  const computedItems = Array.isArray(currentState.items) ? currentState.items : [];

  if (!inspection.valid) {
    return {
      ...currentState,
      items: computedItems,
      durability: {
        version: 'brain_memory_durable_v1',
        status: persistedMemory ? 'persisted_memory_ignored' : 'computed_only',
        reason: inspection.reason,
        persistedMemoryUsed: false,
        persistedPatternTypes: [],
        carriedPatternTypes: [],
        computedPatternTypes: computedItems.map((item) => item.type),
        canTriggerTargetChangeAlone: false,
      },
    };
  }

  const persisted = inspection.snapshot;
  const computedByType = new Map(computedItems.map((item) => [item.type, item]));
  const persistedByType = new Map((persisted.patterns || []).map((item) => [item.type, item]));
  const merged = [];
  const carriedTypes = [];

  for (const computedItem of computedItems) {
    const persistedItem = persistedByType.get(computedItem.type) || null;
    if (
      persistedItem
      && shouldCarryPersisted(currentState, computedItem)
      && persistedItem.status !== BRAIN_MEMORY_STATUSES.insufficient
    ) {
      const carried = buildCarriedPattern(persistedItem, persisted, currentState, todayKey);
      if (carried) {
        merged.push(carried);
        carriedTypes.push(carried.type);
        continue;
      }
    }

    merged.push(buildReconciledComputedPattern(computedItem, persistedItem));
  }

  for (const persistedItem of persisted.patterns || []) {
    if (computedByType.has(persistedItem.type)) continue;
    if (!shouldCarryPersisted(currentState, null)) continue;

    const carried = buildCarriedPattern(persistedItem, persisted, currentState, todayKey);
    if (carried) {
      merged.push(carried);
      carriedTypes.push(carried.type);
    }
  }

  return {
    ...currentState,
    items: sortPatterns(merged),
    durability: {
      version: 'brain_memory_durable_v1',
      status: carriedTypes.length ? 'reconciled_with_persisted_memory' : 'computed_with_persisted_checkpoint',
      reason: carriedTypes.length
        ? 'persisted_memory_continuity_applied'
        : 'fresh_computed_memory_authoritative',
      persistedMemoryUsed: carriedTypes.length > 0,
      persistedSourceFingerprint: persisted.sourceFingerprint,
      persistedPatternTypes: (persisted.patterns || []).map((item) => item.type),
      carriedPatternTypes: uniqueStrings(carriedTypes),
      computedPatternTypes: computedItems.map((item) => item.type),
      canTriggerTargetChangeAlone: false,
    },
  };
}
