import { normalizeDayEntry, normalizeDaySummary } from '../../domain/dailyLogs';
import { normalizeProfileInput } from '../../domain/profile';
import { normalizeAutoLogState } from '../../domain/autoLog';
import { normalizeTarget } from '../../domain/targets';
import { normalizeTemplateInput } from '../../domain/templates';
import { normalizeOnboardingRecord } from '../../domain/onboardingRecord';
import { normalizeWeightLog } from '../../domain/weightLogs';
import { normalizeProgramPhase } from '../../domain/programPhases';
import { FIRESTORE_SCHEMA_VERSION } from './securityContract';

const DEFAULT_UNIT_SYSTEM = 'metric';

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function normalizeSchemaVersion(value) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return FIRESTORE_SCHEMA_VERSION;
  }

  return Math.round(numericValue);
}

function normalizeWriteScope(value) {
  return normalizeText(value);
}

export function normalizeUserPreferencesForRead(preferences = null) {
  const unitSystem =
    preferences?.unitSystem === 'imperial' ? 'imperial' : DEFAULT_UNIT_SYSTEM;

  // Normalize widget ID arrays — only keep string values, fall back to null
  // so callers can distinguish "user has saved preferences" from "no preference stored yet"
  const normalizeWidgetIds = (value) =>
    Array.isArray(value) && value.length > 0
      ? value.filter((id) => typeof id === 'string' && id.length > 0)
      : null;

  const normalizeConsent = (value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return null;
    }

    return {
      analytics: Boolean(value.analytics),
      marketing: Boolean(value.marketing),
      hasInteracted: Boolean(value.hasInteracted),
      updatedAt:
        typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt)
          ? Math.round(value.updatedAt)
          : null,
    };
  };

  return {
    unitSystem,
    heroWidgets: normalizeWidgetIds(preferences?.heroWidgets),
    highlightWidgets: normalizeWidgetIds(preferences?.highlightWidgets),
    consent: normalizeConsent(preferences?.consent),
  };
}

export function normalizeProfileBlockForRead(profile = null) {
  if (!profile || typeof profile !== 'object') {
    return null;
  }

  return normalizeProfileInput(profile);
}

export function normalizeActiveTargetProjectionForRead(activeTarget = null) {
  if (!activeTarget || typeof activeTarget !== 'object') {
    return null;
  }

  const normalizedTarget = normalizeTarget(activeTarget);
  const targetId = normalizeText(activeTarget.targetId);

  if (!targetId) {
    return null;
  }

  return {
    ...normalizedTarget,
    targetId,
    effectiveFromDayKey: normalizeText(activeTarget.effectiveFromDayKey),
    schemaVersion: normalizeSchemaVersion(activeTarget.schemaVersion),
    writeScope: normalizeWriteScope(activeTarget.writeScope),
  };
}

/** @param {unknown} target */
export function normalizeHistoricalTargetForRead(target = null) {
  if (!target || typeof target !== 'object') {
    return null;
  }

  const normalizedTarget = normalizeTarget(target);
  const targetId = normalizeText(target.targetId);

  if (!targetId) {
    return null;
  }

  return {
    ...normalizedTarget,
    targetId,
    effectiveFromDayKey: normalizeText(target.effectiveFromDayKey),
    schemaVersion: normalizeSchemaVersion(target.schemaVersion),
    writeScope: normalizeWriteScope(target.writeScope),
  };
}

/** @param {unknown} template */
export function normalizeTemplateDocumentForRead(template = null) {
  if (!template || typeof template !== 'object') {
    return null;
  }

  const templateId = normalizeText(template.id);

  if (!templateId) {
    return null;
  }

  const normalizedTemplate = normalizeTemplateInput(template);

  return {
    ...normalizedTemplate,
    id: templateId,
    schemaVersion: normalizeSchemaVersion(template.schemaVersion),
    writeScope: normalizeWriteScope(template.writeScope),
    createdAt: template.createdAt || null,
    updatedAt: template.updatedAt || null,
    premiumLocked: template.premiumLocked === true || template.accessState === 'locked',
    premiumLockReason: normalizeText(template.premiumLockReason),
    premiumLockedAt: template.premiumLockedAt || null,
    premiumUnlockedAt: template.premiumUnlockedAt || null,
    accessState: template.accessState === 'locked' || template.premiumLocked === true ? 'locked' : 'available',
    templateAccessRank: Number.isFinite(Number(template.templateAccessRank))
      ? Math.round(Number(template.templateAccessRank))
      : null,
    templateAccessUpdatedAt: template.templateAccessUpdatedAt || null,
  };
}


/** @param {unknown} record */
export function normalizeOnboardingRecordForRead(record = null) {
  if (!record || typeof record !== 'object') {
    return null;
  }

  const normalizedRecord = normalizeOnboardingRecord(record);

  if (!normalizedRecord) {
    return null;
  }

  return {
    ...normalizedRecord,
    id: normalizeText(record.id, 'initial_profile'),
    schemaVersion: normalizeSchemaVersion(record.schemaVersion),
    writeScope: normalizeWriteScope(record.writeScope),
    createdAt: record.createdAt || null,
    updatedAt: record.updatedAt || null,
  };
}


/** @param {unknown} phase */
export function normalizeProgramPhaseDocumentForRead(phase = null) {
  if (!phase || typeof phase !== 'object') {
    return null;
  }

  const normalizedPhase = normalizeProgramPhase(phase);

  if (!normalizedPhase) {
    return null;
  }

  return {
    ...normalizedPhase,
    id: normalizeText(phase.id, normalizedPhase.phaseId),
    phaseId: normalizeText(phase.phaseId || phase.id, normalizedPhase.phaseId),
    schemaVersion: normalizeSchemaVersion(phase.schemaVersion),
    writeScope: normalizeWriteScope(phase.writeScope),
    createdAt: phase.createdAt || null,
    updatedAt: phase.updatedAt || null,
  };
}

/** @param {unknown} log */
export function normalizeWeightLogDocumentForRead(log = null) {
  if (!log || typeof log !== 'object') {
    return null;
  }

  const normalizedLog = normalizeWeightLog(log);

  if (!normalizedLog) {
    return null;
  }

  return {
    ...normalizedLog,
    id: normalizeText(log.id, normalizedLog.dayId),
    schemaVersion: normalizeSchemaVersion(log.schemaVersion),
    writeScope: normalizeWriteScope(log.writeScope),
    createdAt: log.createdAt || null,
    updatedAt: log.updatedAt || null,
  };
}

/** @param {unknown} summary */
export function normalizeDailyLogSummaryForRead(summary = null) {
  if (!summary || typeof summary !== 'object') {
    return null;
  }

  const normalizedSummary = normalizeDaySummary(summary);
  const dayId = normalizeText(
    normalizedSummary?.dayId || normalizedSummary?.id
  );

  if (!dayId) {
    return null;
  }

  return {
    ...normalizedSummary,
    id: normalizeText(normalizedSummary.id, dayId),
    dayId,
    schemaVersion: normalizeSchemaVersion(summary.schemaVersion),
    writeScope: normalizeWriteScope(summary.writeScope),
    createdAt: summary.createdAt || null,
    updatedAt: summary.updatedAt || null,
  };
}

/** @param {unknown} entry */
export function normalizeDailyLogEntryForRead(entry = null) {
  if (!entry || typeof entry !== 'object') {
    return null;
  }

  const normalizedEntry = normalizeDayEntry(entry);
  const entryId = normalizeText(normalizedEntry?.id);

  if (!entryId) {
    return null;
  }

  return {
    ...normalizedEntry,
    id: entryId,
    schemaVersion: normalizeSchemaVersion(entry.schemaVersion),
    writeScope: normalizeWriteScope(entry.writeScope),
    createdAt: entry.createdAt || null,
    updatedAt: entry.updatedAt || null,
  };
}

/**
 * @param {string} uid
 * @param {unknown} userData
 */
export function normalizeUserDocumentForRead(uid, userData = null) {
  if (!userData || typeof userData !== 'object') {
    return null;
  }

  return {
    ...userData,
    uid: normalizeText(userData.uid, uid),
    email: normalizeText(userData.email),
    displayName: normalizeText(userData.displayName),
    photoURL: normalizeText(userData.photoURL),
    onboardingCompleted: Boolean(userData.onboardingCompleted),
    preferences: normalizeUserPreferencesForRead(userData.preferences),
    autoLog: normalizeAutoLogState(userData.autoLog),
    profile: normalizeProfileBlockForRead(userData.profile),
    activeTarget: normalizeActiveTargetProjectionForRead(userData.activeTarget),
    schemaVersion: normalizeSchemaVersion(userData.schemaVersion),
    writeScope: normalizeWriteScope(userData.writeScope),
    createdAt: userData.createdAt || null,
    updatedAt: userData.updatedAt || null,
  };
}

// FILE: /src/lib/firebase/schemaCompatibility.js
