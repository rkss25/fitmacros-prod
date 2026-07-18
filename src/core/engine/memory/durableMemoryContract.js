import {
  BRAIN_MEMORY_CLASSIFICATIONS,
  BRAIN_MEMORY_STATUSES,
  BRAIN_MEMORY_TYPES,
  BRAIN_MEMORY_VERSION,
  createBrainMemoryItem,
} from './memoryTypes.js';
import { BRAIN_MEMORY_GUIDANCE_VERSION } from './memoryGuidance.js';

export const PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION = 1;
export const PERSISTED_BRAIN_MEMORY_VERSION = 'brain_memory_durable_v1';
export const PERSISTED_BRAIN_MEMORY_MAX_PATTERNS = 12;
export const PERSISTED_BRAIN_MEMORY_STALE_ACTIVE_DAYS = 45;
export const PERSISTED_BRAIN_MEMORY_STALE_RESOLVED_DAYS = 90;

const SUPPORTED_TYPES = new Set(Object.values(BRAIN_MEMORY_TYPES));
const SUPPORTED_CLASSIFICATIONS = new Set(Object.values(BRAIN_MEMORY_CLASSIFICATIONS));
const SUPPORTED_STATUSES = new Set(Object.values(BRAIN_MEMORY_STATUSES));
const SUPPORTED_CONFIDENCE = new Set(['none', 'very_low', 'low', 'moderate', 'high']);
const SUPPORTED_DATA_QUALITY_LABELS = new Set(['none', 'weak', 'limited', 'good', 'strong']);
const SUPPORTED_DURABILITY_SOURCES = new Set([
  'computed',
  'reconciled_computed',
  'persisted_carry_forward',
  'persisted_resolved_carry_forward',
  'persisted_emerging_context',
]);

function clampNumber(value, min = 0, max = Number.MAX_SAFE_INTEGER, fallback = 0) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(Math.max(numeric, min), max);
}

function normalizeText(value, maxLength = 160) {
  return String(value || '').trim().slice(0, maxLength);
}

function normalizeStringList(values = [], maxItems = 60, maxLength = 160) {
  return Array.from(new Set(
    (Array.isArray(values) ? values : [])
      .map((value) => normalizeText(value, maxLength))
      .filter(Boolean)
  )).slice(-maxItems);
}

function normalizeDayKey(value = '') {
  const text = normalizeText(value, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : '';
}

function normalizeWindow(window = null) {
  const safeWindow = window && typeof window === 'object' && !Array.isArray(window)
    ? window
    : {};

  return {
    startDate: normalizeDayKey(safeWindow.startDate),
    endDate: normalizeDayKey(safeWindow.endDate),
    label: normalizeText(safeWindow.label, 80),
    days: Math.round(clampNumber(safeWindow.days, 0, 3660, 0)),
  };
}

function normalizeDataQuality(dataQuality = null) {
  const safeDataQuality = dataQuality && typeof dataQuality === 'object' && !Array.isArray(dataQuality)
    ? dataQuality
    : {};

  const label = normalizeText(safeDataQuality.label, 24);

  return {
    label: SUPPORTED_DATA_QUALITY_LABELS.has(label) ? label : 'none',
    score: Math.round(clampNumber(safeDataQuality.score, 0, 100, 0)),
    coverage: clampNumber(safeDataQuality.coverage, 0, 100, 0),
    totalDays: Math.round(clampNumber(safeDataQuality.totalDays, 0, 3660, 0)),
    loggedDays: Math.round(clampNumber(safeDataQuality.loggedDays, 0, 3660, 0)),
    distinctWeeks: Math.round(clampNumber(safeDataQuality.distinctWeeks, 0, 520, 0)),
    targetChangeCount: Math.round(clampNumber(safeDataQuality.targetChangeCount, 0, 100, 0)),
    phaseChangeCount: Math.round(clampNumber(safeDataQuality.phaseChangeCount, 0, 100, 0)),
    canJudgeFoodPatterns: Boolean(safeDataQuality.canJudgeFoodPatterns),
    canJudgeLoggingPattern: Boolean(safeDataQuality.canJudgeLoggingPattern),
    reasons: normalizeStringList(safeDataQuality.reasons, 20, 120),
  };
}

function getLatestDayKey(values = []) {
  return normalizeStringList(values, 366, 10)
    .filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
    .sort()
    .at(-1) || '';
}

function getEarliestDayKey(values = []) {
  return normalizeStringList(values, 366, 10)
    .filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
    .sort()[0] || '';
}

function normalizeDurability(durability = null) {
  const safeDurability = durability && typeof durability === 'object' && !Array.isArray(durability)
    ? durability
    : {};
  const source = SUPPORTED_DURABILITY_SOURCES.has(safeDurability.source)
    ? safeDurability.source
    : 'computed';

  return {
    source,
    firstSupportedDayKey: normalizeDayKey(safeDurability.firstSupportedDayKey),
    lastSupportedDayKey: normalizeDayKey(safeDurability.lastSupportedDayKey),
    lastContradictedDayKey: normalizeDayKey(safeDurability.lastContradictedDayKey),
    supportingWindowCount: Math.round(clampNumber(safeDurability.supportingWindowCount, 0, 10000, 0)),
    carriedAtDayKey: normalizeDayKey(safeDurability.carriedAtDayKey),
  };
}

function stableClone(value) {
  if (Array.isArray(value)) {
    return value.map(stableClone);
  }
  if (!value || typeof value !== 'object') {
    return value;
  }

  return Object.keys(value)
    .sort()
    .reduce((result, key) => {
      result[key] = stableClone(value[key]);
      return result;
    }, {});
}

function hashText(value = '') {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function getPatternFingerprintPayload(pattern = {}) {
  return {
    type: pattern.type,
    classification: pattern.classification,
    status: pattern.status,
    direction: pattern.direction,
    occurrences: pattern.occurrences,
    eligibleOccurrences: pattern.eligibleOccurrences,
    occurrenceRate: pattern.occurrenceRate,
    distinctWeeks: pattern.distinctWeeks,
    confidence: pattern.confidence,
    confidenceScore: pattern.confidenceScore,
    evidenceWindow: pattern.evidenceWindow,
    supportingDayKeys: pattern.supportingDayKeys,
    contradictingDayKeys: pattern.contradictingDayKeys,
    canInformFutureGuidance: pattern.canInformFutureGuidance,
    canInfluenceGuidance: pattern.canInfluenceGuidance,
    durability: pattern.durability,
  };
}

export function buildBrainMemorySourceFingerprint(input = {}) {
  const payload = {
    schemaVersion: PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION,
    memoryVersion: BRAIN_MEMORY_VERSION,
    durabilityVersion: PERSISTED_BRAIN_MEMORY_VERSION,
    evidenceWindow: normalizeWindow(input.evidenceWindow),
    dataQuality: normalizeDataQuality(input.dataQuality),
    patterns: (Array.isArray(input.patterns) ? input.patterns : [])
      .map(normalizePersistedBrainMemoryPattern)
      .filter(Boolean)
      .sort((left, right) => String(left.type).localeCompare(String(right.type)))
      .map(getPatternFingerprintPayload),
  };

  return `brain-memory-${hashText(JSON.stringify(stableClone(payload)))}`;
}

export function normalizePersistedBrainMemoryPattern(input = {}) {
  const type = normalizeText(input.type, 80);
  if (!SUPPORTED_TYPES.has(type)) return null;

  const classification = SUPPORTED_CLASSIFICATIONS.has(input.classification)
    ? input.classification
    : BRAIN_MEMORY_CLASSIFICATIONS.context;
  const status = SUPPORTED_STATUSES.has(input.status)
    ? input.status
    : BRAIN_MEMORY_STATUSES.insufficient;
  const confidence = SUPPORTED_CONFIDENCE.has(input.confidence)
    ? input.confidence
    : 'none';
  const supportingDayKeys = normalizeStringList(input.supportingDayKeys, 60, 10)
    .filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value));
  const contradictingDayKeys = normalizeStringList(input.contradictingDayKeys, 30, 10)
    .filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value));
  const inputDurability = normalizeDurability(input.durability);
  const durability = {
    ...inputDurability,
    firstSupportedDayKey: inputDurability.firstSupportedDayKey || getEarliestDayKey(supportingDayKeys),
    lastSupportedDayKey: inputDurability.lastSupportedDayKey || getLatestDayKey(supportingDayKeys),
    lastContradictedDayKey: inputDurability.lastContradictedDayKey || getLatestDayKey(contradictingDayKeys),
  };

  const item = createBrainMemoryItem({
    id: normalizeText(input.id, 120) || `memory.${type}`,
    type,
    classification,
    status,
    direction: normalizeText(input.direction, 40) || 'stable',
    occurrences: Math.round(clampNumber(input.occurrences, 0, 10000, 0)),
    eligibleOccurrences: Math.round(clampNumber(input.eligibleOccurrences, 0, 10000, 0)),
    occurrenceRate: clampNumber(input.occurrenceRate, 0, 100, 0),
    distinctWeeks: Math.round(clampNumber(input.distinctWeeks, 0, 520, 0)),
    confidence,
    confidenceScore: clampNumber(input.confidenceScore, 0, 100, 0),
    evidenceWindow: normalizeWindow(input.evidenceWindow),
    evidenceIds: normalizeStringList(input.evidenceIds, 20, 120),
    signalIds: normalizeStringList(input.signalIds, 20, 120),
    supportingDayKeys,
    contradictingDayKeys,
    reasons: normalizeStringList(input.reasons, 20, 120),
    canInformFutureGuidance: Boolean(input.canInformFutureGuidance),
    canInfluenceGuidance: Boolean(input.canInfluenceGuidance),
    durability,
  });

  if (!item) return null;
  const { payload: _payload, ...safeItem } = item;
  return { ...safeItem, durability };
}

export function inspectPersistedBrainMemorySnapshot(input = null) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, reason: 'persisted_memory_missing', snapshot: null };
  }
  if (Number(input.schemaVersion) !== PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION) {
    return { valid: false, reason: 'persisted_memory_schema_version_mismatch', snapshot: null };
  }
  if (normalizeText(input.memoryVersion, 80) !== BRAIN_MEMORY_VERSION) {
    return { valid: false, reason: 'persisted_memory_engine_version_mismatch', snapshot: null };
  }
  if (normalizeText(input.durabilityVersion, 80) !== PERSISTED_BRAIN_MEMORY_VERSION) {
    return { valid: false, reason: 'persisted_memory_durability_version_mismatch', snapshot: null };
  }
  if (normalizeText(input.guidanceVersion, 80) !== BRAIN_MEMORY_GUIDANCE_VERSION) {
    return { valid: false, reason: 'persisted_memory_guidance_version_mismatch', snapshot: null };
  }

  const patterns = (Array.isArray(input.patterns) ? input.patterns : [])
    .slice(0, PERSISTED_BRAIN_MEMORY_MAX_PATTERNS)
    .map(normalizePersistedBrainMemoryPattern)
    .filter(Boolean);
  const snapshot = {
    schemaVersion: PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION,
    memoryVersion: BRAIN_MEMORY_VERSION,
    durabilityVersion: PERSISTED_BRAIN_MEMORY_VERSION,
    guidanceVersion: BRAIN_MEMORY_GUIDANCE_VERSION,
    sourceFingerprint: normalizeText(input.sourceFingerprint, 120),
    generatedAtMs: Math.round(clampNumber(input.generatedAtMs, 0, Number.MAX_SAFE_INTEGER, 0)),
    lastReconciledDayKey: normalizeDayKey(input.lastReconciledDayKey),
    evidenceWindow: normalizeWindow(input.evidenceWindow),
    dataQuality: normalizeDataQuality(input.dataQuality),
    patterns,
  };

  if (!snapshot.sourceFingerprint) {
    return { valid: false, reason: 'persisted_memory_fingerprint_missing', snapshot: null };
  }

  const expectedFingerprint = buildBrainMemorySourceFingerprint(snapshot);
  if (snapshot.sourceFingerprint !== expectedFingerprint) {
    return { valid: false, reason: 'persisted_memory_fingerprint_mismatch', snapshot: null };
  }

  return {
    valid: true,
    reason: 'persisted_memory_valid',
    snapshot: {
      ...snapshot,
      sourceFingerprint: expectedFingerprint,
    },
  };
}

export function normalizePersistedBrainMemorySnapshot(input = null) {
  return inspectPersistedBrainMemorySnapshot(input).snapshot;
}

function hasResolvedTransition(patterns = [], previousPatterns = []) {
  const previousByType = new Map(previousPatterns.map((pattern) => [pattern.type, pattern]));
  return patterns.some((pattern) => (
    pattern.status === BRAIN_MEMORY_STATUSES.resolved
    && previousByType.get(pattern.type)?.status === BRAIN_MEMORY_STATUSES.active
  ));
}

function resolvePatternDurability(pattern = {}, previousPattern = null, lastReconciledDayKey = '') {
  const normalized = normalizePersistedBrainMemoryPattern(pattern);
  if (!normalized) return null;

  const previous = previousPattern ? normalizePersistedBrainMemoryPattern(previousPattern) : null;
  const source = normalized.durability?.source || 'computed';
  const isCarried = source.startsWith('persisted_');
  const currentWindowEnd = normalized.evidenceWindow?.endDate || lastReconciledDayKey;
  const previousLastReconciled = previous?.evidenceWindow?.endDate || '';
  const supportingDayKeys = normalized.supportingDayKeys || [];
  const contradictingDayKeys = normalized.contradictingDayKeys || [];
  const previousDurability = previous?.durability || {};
  const gainedNewWindow = Boolean(
    !isCarried
    && currentWindowEnd
    && currentWindowEnd > previousLastReconciled
    && normalized.status === BRAIN_MEMORY_STATUSES.active
  );

  return {
    ...normalized,
    durability: {
      source,
      firstSupportedDayKey:
        previousDurability.firstSupportedDayKey
        || normalized.durability?.firstSupportedDayKey
        || getEarliestDayKey(supportingDayKeys),
      lastSupportedDayKey: isCarried
        ? previousDurability.lastSupportedDayKey || normalized.durability?.lastSupportedDayKey
        : getLatestDayKey(supportingDayKeys)
          || normalized.durability?.lastSupportedDayKey
          || previousDurability.lastSupportedDayKey,
      lastContradictedDayKey:
        getLatestDayKey(contradictingDayKeys)
        || normalized.durability?.lastContradictedDayKey
        || previousDurability.lastContradictedDayKey,
      supportingWindowCount: gainedNewWindow
        ? Math.max(Number(previousDurability.supportingWindowCount || 0), 0) + 1
        : Math.max(
            Number(normalized.durability?.supportingWindowCount || 0),
            Number(previousDurability.supportingWindowCount || 0),
            normalized.status === BRAIN_MEMORY_STATUSES.active ? 1 : 0
          ),
      carriedAtDayKey: isCarried
        ? normalizeDayKey(lastReconciledDayKey)
        : '',
    },
  };
}

export function buildPersistedBrainMemorySnapshot(memory = null, previousSnapshot = null, options = {}) {
  const previousInspection = inspectPersistedBrainMemorySnapshot(previousSnapshot);
  const previous = previousInspection.valid ? previousInspection.snapshot : null;
  const evidenceWindow = normalizeWindow(memory?.evidenceWindow);
  const lastReconciledDayKey = normalizeDayKey(
    options.todayKey
    || evidenceWindow.endDate
    || previous?.lastReconciledDayKey
  );
  const previousByType = new Map((previous?.patterns || []).map((pattern) => [pattern.type, pattern]));
  const patterns = (Array.isArray(memory?.patterns) ? memory.patterns : [])
    .slice(0, PERSISTED_BRAIN_MEMORY_MAX_PATTERNS)
    .map((pattern) => resolvePatternDurability(pattern, previousByType.get(pattern?.type), lastReconciledDayKey))
    .filter(Boolean)
    .sort((left, right) => String(left.type).localeCompare(String(right.type)));

  if (!patterns.length) return null;

  const dataQuality = normalizeDataQuality(memory?.dataQuality);
  const hasComputedPattern = patterns.some((pattern) => !String(pattern.durability?.source || '').startsWith('persisted_'));
  const hasResolvedPattern = patterns.some((pattern) => pattern.status === BRAIN_MEMORY_STATUSES.resolved);
  const shouldPersist = Boolean(
    hasComputedPattern
    && (
      (evidenceWindow.days >= 14 && dataQuality.canJudgeLoggingPattern)
      || hasResolvedPattern
    )
  );
  const base = {
    schemaVersion: PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION,
    memoryVersion: BRAIN_MEMORY_VERSION,
    durabilityVersion: PERSISTED_BRAIN_MEMORY_VERSION,
    guidanceVersion: BRAIN_MEMORY_GUIDANCE_VERSION,
    generatedAtMs: Math.round(clampNumber(options.generatedAtMs ?? Date.now(), 0, Number.MAX_SAFE_INTEGER, 0)),
    lastReconciledDayKey,
    evidenceWindow,
    dataQuality,
    patterns,
  };
  const sourceFingerprint = buildBrainMemorySourceFingerprint(base);
  const lowerQualityThanPrevious = Boolean(
    previous
    && dataQuality.score + 5 < Number(previous.dataQuality?.score || 0)
    && lastReconciledDayKey <= String(previous.lastReconciledDayKey || '')
    && !hasResolvedTransition(patterns, previous.patterns)
  );

  return {
    ...base,
    sourceFingerprint,
    shouldPersist: shouldPersist && !lowerQualityThanPrevious,
    persistenceReason: !shouldPersist
      ? 'persisted_memory_current_window_not_eligible'
      : lowerQualityThanPrevious
        ? 'persisted_memory_lower_quality_snapshot_blocked'
        : previous?.sourceFingerprint === sourceFingerprint
          ? 'persisted_memory_unchanged'
          : 'persisted_memory_changed',
  };
}
