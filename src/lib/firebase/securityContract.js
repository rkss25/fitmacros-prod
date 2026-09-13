import { TARGET_SOURCES, normalizeTargetSource } from '../../domain/targets';
import { normalizeDailyContextSnapshot } from '../../domain/dailyLogs';
import { sanitizeFoodImageForWrite } from '../../domain/foodImages';
export const FIRESTORE_SCHEMA_VERSION = 1;

export const USER_ROOT_PROTECTED_FIELDS = [
  'billing',
  'entitlements',
  'roles',
  'role',
  'isAdmin',
  'admin',
  'usage',
  'security',
  'moderation',
  'audit',
  'subscription',
  'plan',
  'premium',
];

export const CLIENT_MUTATION_SCOPES = {
  USER_PROFILE: 'user_profile',
  USER_ONBOARDING: 'user_onboarding',
  USER_AUTO_LOG: 'user_auto_log',
  USER_PREFERENCES: 'user_preferences',
  USER_ACTIVITY: 'user_activity',
  ACTIVE_TARGET: 'active_target',
  TARGET_HISTORY: 'target_history',
  TEMPLATE_LIBRARY: 'template_library',
  DAILY_LOG_SUMMARY: 'daily_log_summary',
  DAILY_LOG_ENTRY: 'daily_log_entry',
  AUTO_LOG_SLOT: 'auto_log_slot',
  ONBOARDING_RECORD: 'onboarding_record',
  WEIGHT_LOG: 'weight_log',
  PROGRAM_PHASE: 'program_phase',
};

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

export function assertNoProtectedUserFields(
  input = {},
  context = 'client payload'
) {
  const offendingFields = USER_ROOT_PROTECTED_FIELDS.filter((field) =>
    Object.prototype.hasOwnProperty.call(input, field)
  );

  if (offendingFields.length) {
    throw new Error(
      `${context} attempted to write protected field(s): ${offendingFields.join(
        ', '
      )}.`
    );
  }
}

export function buildSchemaMetadata(scope) {
  return {
    schemaVersion: FIRESTORE_SCHEMA_VERSION,
    writeScope: scope,
  };
}


function validStringArray(value, maxLength = 12) {
  return Array.isArray(value)
    ? value.filter((entry) => typeof entry === 'string').slice(0, maxLength)
    : [];
}

function normalizeConsentPreferencesForWrite(consent = {}) {
  const updatedAt = Number(consent?.updatedAt);

  return {
    analytics: Boolean(consent?.analytics),
    marketing: Boolean(consent?.marketing),
    hasInteracted: Boolean(consent?.hasInteracted),
    updatedAt: Number.isFinite(updatedAt) ? Math.round(updatedAt) : null,
  };
}

function normalizePreferencesForWrite(preferences = {}) {
  return {
    unitSystem: preferences?.unitSystem === 'imperial' ? 'imperial' : 'metric',
    heroWidgets: validStringArray(preferences?.heroWidgets),
    highlightWidgets: validStringArray(preferences?.highlightWidgets),
    consent: normalizeConsentPreferencesForWrite(preferences?.consent),
  };
}

function normalizeAutoLogStateForWrite(autoLog = {}) {
  const pendingDayKeys = validStringArray(autoLog?.pendingDayKeys, 366);
  const unresolvedDayKeys = validStringArray(autoLog?.unresolvedDayKeys, 366);
  const lastPremiumState = autoLog?.lastPremiumState === 'premium' ? 'premium' : 'free';

  return {
    lastAutoLogCheckDayKey: normalizeText(autoLog?.lastAutoLogCheckDayKey),
    lastEntitlementSyncDayKey: normalizeText(autoLog?.lastEntitlementSyncDayKey),
    lastPremiumState,
    lastTemplateStateSignature: normalizeText(autoLog?.lastTemplateStateSignature),
    lastActiveDayKey: normalizeText(autoLog?.lastActiveDayKey),
    pendingDayKeys,
    unresolvedDayKeys,
  };
}

function isValidAutoLogPayload(autoLog) {
  return Boolean(
    autoLog &&
      typeof autoLog === 'object' &&
      !Array.isArray(autoLog) &&
      typeof autoLog.lastAutoLogCheckDayKey === 'string' &&
      typeof autoLog.lastEntitlementSyncDayKey === 'string' &&
      (autoLog.lastPremiumState === 'free' || autoLog.lastPremiumState === 'premium') &&
      typeof autoLog.lastTemplateStateSignature === 'string' &&
      (
        !Object.prototype.hasOwnProperty.call(autoLog, 'lastActiveDayKey') ||
        typeof autoLog.lastActiveDayKey === 'string'
      ) &&
      (
        !Object.prototype.hasOwnProperty.call(autoLog, 'pendingDayKeys') ||
        (
          Array.isArray(autoLog.pendingDayKeys) &&
          validStringArray(autoLog.pendingDayKeys, 366).length === autoLog.pendingDayKeys.length
        )
      ) &&
      (
        !Object.prototype.hasOwnProperty.call(autoLog, 'unresolvedDayKeys') ||
        (
          Array.isArray(autoLog.unresolvedDayKeys) &&
          validStringArray(autoLog.unresolvedDayKeys, 366).length === autoLog.unresolvedDayKeys.length
        )
      )
  );
}


function isFiniteClientNumber(value, min, max) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function isValidProfilePayload(profile) {
  return Boolean(
    profile &&
      typeof profile === 'object' &&
      typeof profile.sex === 'string' &&
      (profile.preferredName === undefined || typeof profile.preferredName === 'string') &&
      (profile.displayName === undefined || typeof profile.displayName === 'string') &&
      typeof profile.dateOfBirth === 'string' &&
      isFiniteClientNumber(profile.heightCm, 50, 300) &&
      isFiniteClientNumber(profile.weightKg, 10, 700) &&
      isFiniteClientNumber(profile.currentWeightKg, 10, 700) &&
      isFiniteClientNumber(profile.targetWeightKg, 10, 700) &&
      isFiniteClientNumber(profile.goalWeightKg, 10, 700) &&
      typeof profile.activityLevel === 'string' &&
      typeof profile.goal === 'string'
  );
}

function isValidTargetSource(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return Object.values(TARGET_SOURCES).includes(normalized);
}

function isValidActiveTargetPayload(activeTarget) {
  return Boolean(
    activeTarget &&
      typeof activeTarget === 'object' &&
      typeof activeTarget.targetId === 'string' &&
      activeTarget.targetId.trim() &&
      (
        !Object.prototype.hasOwnProperty.call(activeTarget, 'source') ||
        isValidTargetSource(activeTarget.source)
      ) &&
      typeof activeTarget.goal === 'string' &&
      isFiniteClientNumber(activeTarget.proteinG, 0, 1000) &&
      isFiniteClientNumber(activeTarget.carbsG, 0, 2000) &&
      isFiniteClientNumber(activeTarget.fatG, 0, 1000) &&
      isFiniteClientNumber(activeTarget.kcal, 0, 15000) &&
      isFiniteClientNumber(activeTarget.currentWeightKg, 10, 700) &&
      isFiniteClientNumber(activeTarget.targetWeightKg, 10, 700)
  );
}

function normalizeValidRootText(value, fallback = '', maxLength = Infinity) {
  return normalizeText(value, fallback).slice(0, maxLength);
}

/**
 * @param {{
 *   uid: string,
 *   existingUser?: unknown,
 *   authUser?: unknown,
 *   profile?: unknown,
 *   activeTarget?: unknown,
 *   onboardingCompleted?: boolean | null,
 *   writeScope?: string,
 *   createdAt?: unknown,
 *   updatedAt?: unknown,
 * }} options
 */
export function buildCanonicalUserDocument({
  uid,
  existingUser = null,
  authUser = null,
  profile = null,
  activeTarget = null,
  onboardingCompleted = null,
  writeScope = CLIENT_MUTATION_SCOPES.USER_PROFILE,
  createdAt,
  updatedAt,
}) {
  const existing = existingUser && typeof existingUser === 'object' ? existingUser : {};
  const canonicalDocument = {
    // The document path/auth uid is the source of truth. Do not preserve a stale
    // legacy root `uid`, because strict rules require the final user document to
    // match `/users/{uid}` and onboarding must be able to repair that mismatch.
    uid: normalizeValidRootText(uid),
    email: normalizeValidRootText(existing.email || authUser?.email, '', 320),
    displayName: normalizeValidRootText(existing.displayName, '', 120),
    photoURL: normalizeValidRootText(existing.photoURL || authUser?.photoURL, '', 800000),
    profilePhotoFocus: normalizeProfilePhotoFocus(existing.profilePhotoFocus),
    onboardingCompleted:
      typeof onboardingCompleted === 'boolean'
        ? onboardingCompleted
        : Boolean(existing.onboardingCompleted),
    preferences: normalizePreferencesForWrite(existing.preferences),
    ...buildSchemaMetadata(writeScope),
    createdAt,
    updatedAt,
  };

  if (existing.lastActiveAt) {
    canonicalDocument.lastActiveAt = existing.lastActiveAt;
  }

  if (typeof existing.lastActiveSource === 'string') {
    canonicalDocument.lastActiveSource = normalizeValidRootText(
      existing.lastActiveSource,
      'app_bootstrap',
      80
    );
  }

  if (isValidAutoLogPayload(existing.autoLog)) {
    canonicalDocument.autoLog = normalizeAutoLogStateForWrite(existing.autoLog);
  }

  const nextProfile = profile || existing.profile;
  if (isValidProfilePayload(nextProfile)) {
    const profilePreferredName = normalizeValidRootText(
      nextProfile.preferredName || nextProfile.displayName,
      '',
      120
    );
    canonicalDocument.profile = {
      ...(profilePreferredName
        ? { preferredName: profilePreferredName, displayName: profilePreferredName }
        : {}),
      sex: nextProfile.sex,
      dateOfBirth: nextProfile.dateOfBirth,
      heightCm: nextProfile.heightCm,
      weightKg: nextProfile.weightKg,
      currentWeightKg: nextProfile.currentWeightKg,
      targetWeightKg: nextProfile.targetWeightKg,
      goalWeightKg: nextProfile.goalWeightKg,
      activityLevel: nextProfile.activityLevel,
      goal: nextProfile.goal,
    };
  }

  const nextActiveTarget = activeTarget || existing.activeTarget;
  if (isValidActiveTargetPayload(nextActiveTarget)) {
    canonicalDocument.activeTarget = {
      targetId: nextActiveTarget.targetId,
      source: normalizeTargetSource(nextActiveTarget.source),
      goal: nextActiveTarget.goal,
      proteinG: nextActiveTarget.proteinG,
      carbsG: nextActiveTarget.carbsG,
      fatG: nextActiveTarget.fatG,
      kcal: nextActiveTarget.kcal,
      currentWeightKg: nextActiveTarget.currentWeightKg,
      targetWeightKg: nextActiveTarget.targetWeightKg,
      effectiveFromDayKey: String(nextActiveTarget.effectiveFromDayKey || '').trim(),
      ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.ACTIVE_TARGET),
    };
  }

  return canonicalDocument;
}

export function buildUserProfilePatch(profile) {
  const preferredName = normalizeValidRootText(
    profile.preferredName || profile.displayName,
    '',
    120
  );

  return {
    profile: {
      ...(preferredName
        ? { preferredName, displayName: preferredName }
        : {}),
      sex: profile.sex,
      dateOfBirth: profile.dateOfBirth,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      currentWeightKg: profile.currentWeightKg,
      targetWeightKg: profile.targetWeightKg,
      goalWeightKg: profile.goalWeightKg,
      activityLevel: profile.activityLevel,
      goal: profile.goal,
    },
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.USER_PROFILE),
  };
}

/**
 * @param {boolean} completed
 * @param {unknown} _metadata Reserved compatibility argument for existing callers.
 */
export function buildUserOnboardingPatch(completed = true, _metadata = null) {
  return {
    onboardingCompleted: Boolean(completed),
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.USER_ONBOARDING),
  };
}

export function buildUserAutoLogPatch(autoLog = {}) {
  return {
    autoLog: {
      lastAutoLogCheckDayKey: String(
        autoLog.lastAutoLogCheckDayKey || ''
      ).trim(),
      lastEntitlementSyncDayKey: String(
        autoLog.lastEntitlementSyncDayKey || ''
      ).trim(),
      lastPremiumState:
        autoLog.lastPremiumState === 'premium' ? 'premium' : 'free',
      lastTemplateStateSignature: String(
        autoLog.lastTemplateStateSignature || ''
      ).trim(),
      lastActiveDayKey: String(autoLog.lastActiveDayKey || '').trim(),
      pendingDayKeys: Array.isArray(autoLog.pendingDayKeys)
        ? autoLog.pendingDayKeys.filter((dayKey) => typeof dayKey === 'string')
        : [],
      unresolvedDayKeys: Array.isArray(autoLog.unresolvedDayKeys)
        ? autoLog.unresolvedDayKeys.filter((dayKey) => typeof dayKey === 'string')
        : [],
    },
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.USER_AUTO_LOG),
  };
}

// Builds a Firestore patch for user UI preferences (widget selections).
// Only whitelisted string array fields are accepted — no arbitrary data.
export function buildUserActivityPatch(source = 'app_bootstrap') {
  return {
    lastActiveSource: normalizeValidRootText(source, 'app_bootstrap', 80),
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.USER_ACTIVITY),
  };
}

export function buildUserPreferencesPatch(preferences = {}) {
  const sanitizeWidgetIds = (value) =>
    Array.isArray(value) ? value.filter((id) => typeof id === 'string') : null;

  const sanitizeConsent = (value) => {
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

  const heroWidgets = sanitizeWidgetIds(preferences.heroWidgets);
  const highlightWidgets = sanitizeWidgetIds(preferences.highlightWidgets);
  const consent = sanitizeConsent(preferences.consent);

  // Dot-notation keys are required by updateDoc for partial nested field updates.
  // Do NOT use these with setDoc — setDoc interprets them as literal field names.
  const patch = {};

  if (preferences.unitSystem === 'imperial' || preferences.unitSystem === 'metric') {
    patch['preferences.unitSystem'] = preferences.unitSystem;
  }

  if (heroWidgets !== null) patch['preferences.heroWidgets'] = heroWidgets;
  if (highlightWidgets !== null) patch['preferences.highlightWidgets'] = highlightWidgets;
  if (consent !== null) patch['preferences.consent'] = consent;

  return {
    ...patch,
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.USER_PREFERENCES),
  };
}


function normalizeProfilePhotoFocus(value) {
  if (!value || typeof value !== 'object') return null;
  return {
    x: clampProfilePhotoFocusPercent(value.x ?? value.focusX ?? 50),
    y: clampProfilePhotoFocusPercent(value.y ?? value.focusY ?? 50),
  };
}

function clampProfilePhotoFocusPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 50;
  return Math.min(100, Math.max(0, Math.round(number)));
}

export function buildUserBootstrapDocument(user) {
  return {
    uid: normalizeText(user?.uid),
    email: normalizeText(user?.email),
    displayName: '',
    photoURL: normalizeText(user?.photoURL),
    onboardingCompleted: false,
    preferences: {
      unitSystem: 'metric',
      heroWidgets: [],
      highlightWidgets: [],
      consent: {
        analytics: false,
        marketing: false,
        hasInteracted: false,
        updatedAt: null,
      },
    },
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.USER_PROFILE),
  };
}

export function buildTargetDocumentPayload(target) {
  return {
    source: normalizeTargetSource(target.source),
    goal: target.goal,
    proteinG: target.proteinG,
    carbsG: target.carbsG,
    fatG: target.fatG,
    kcal: target.kcal,
    currentWeightKg: target.currentWeightKg,
    targetWeightKg: target.targetWeightKg,
    effectiveFromDayKey: String(target.effectiveFromDayKey || '').trim(),
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.TARGET_HISTORY),
  };
}

export function buildActiveTargetPatch(targetId, target) {
  return {
    activeTarget: {
      targetId,
      source: normalizeTargetSource(target.source),
      goal: target.goal,
      proteinG: target.proteinG,
      carbsG: target.carbsG,
      fatG: target.fatG,
      kcal: target.kcal,
      currentWeightKg: target.currentWeightKg,
      targetWeightKg: target.targetWeightKg,
      effectiveFromDayKey: String(target.effectiveFromDayKey || '').trim(),
      ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.ACTIVE_TARGET),
    },
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.USER_PROFILE),
  };
}

export function buildTemplateDocumentPayload(template) {
  return {
    name: template.name,
    category: template.category,
    favorite: template.favorite,
    foodIconId: template.foodImage ? '' : template.foodIconId || '',
    foodImage: sanitizeFoodImageForWrite(template.foodImage),
    description: normalizeValidRootText(template.description, '', 2000),
    defaultServings: template.defaultServings,
    proteinG: template.proteinG,
    carbsG: template.carbsG,
    fatG: template.fatG,
    kcal: template.kcal,
    recurringLog: template?.recurringLog?.enabled
      ? {
          enabled: true,
          isInfinite: template?.recurringLog?.isInfinite !== false,
          startDate: String(template?.recurringLog?.startDate || '').trim(),
          endDate:
            template?.recurringLog?.isInfinite !== false
              ? ''
              : String(template?.recurringLog?.endDate || '').trim(),
          daysOfWeek: Array.isArray(template?.recurringLog?.daysOfWeek)
            ? template.recurringLog.daysOfWeek
                .map((entry) => Number(entry))
                .filter(
                  (entry) => Number.isInteger(entry) && entry >= 0 && entry <= 6
                )
            : [0, 1, 2, 3, 4, 5, 6],
          timingMode:
            template?.recurringLog?.timingMode === 'custom_time'
              ? 'custom_time'
              : 'category_default',
          scheduledMinuteOfDay:
            template?.recurringLog?.timingMode === 'custom_time' &&
            Number.isInteger(Number(template?.recurringLog?.scheduledMinuteOfDay))
              ? Math.min(
                  Math.max(Number(template.recurringLog.scheduledMinuteOfDay), 0),
                  1439
                )
              : null,
        }
      : {
          enabled: false,
          isInfinite: true,
          startDate: '',
          endDate: '',
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
          timingMode: 'category_default',
          scheduledMinuteOfDay: null,
        },
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.TEMPLATE_LIBRARY),
  };
}

export function buildDailyLogSummaryPayload(dayId, totals, entryCount, contextSnapshot = null) {
  const normalizedContextSnapshot = normalizeDailyContextSnapshot(contextSnapshot);

  return {
    dayId: normalizeText(dayId),
    totals: {
      proteinG: totals.proteinG,
      carbsG: totals.carbsG,
      fatG: totals.fatG,
      kcal: totals.kcal,
    },
    entryCount,
    ...(normalizedContextSnapshot ? { contextSnapshot: normalizedContextSnapshot } : {}),
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.DAILY_LOG_SUMMARY),
  };
}

export function buildDailyLogEntryPayload(entry) {
  return {
    templateId: entry.templateId || null,
    templateName: entry.templateName,
    category: entry.category,
    foodIconId: entry.foodImage ? '' : entry.foodIconId || '',
    foodImage: sanitizeFoodImageForWrite(entry.foodImage),
    description: normalizeValidRootText(entry.description, '', 2000),
    servings: entry.servings,
    proteinG: entry.proteinG,
    carbsG: entry.carbsG,
    fatG: entry.fatG,
    kcal: entry.kcal,
    source: entry.source,
    autoLogSlotKey: entry.autoLogSlotKey || '',
    autoLoggedForDayKey: entry.autoLoggedForDayKey || '',
    templateSnapshot: entry.templateSnapshot || null,
    ...(entry.adjustmentMeta ? { adjustmentMeta: entry.adjustmentMeta } : {}),
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.DAILY_LOG_ENTRY),
  };
}


export function buildWeightLogDocumentPayload(log) {
  return {
    dayId: normalizeText(log.dayId),
    weightKg: log.weightKg,
    source: normalizeText(log.source || 'profile').slice(0, 40),
    note: normalizeText(log.note || '').slice(0, 240),
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.WEIGHT_LOG),
  };
}

export function buildProgramPhaseDocumentPayload(phase) {
  return {
    phaseType: normalizeText(phase.phaseType || 'maintenance').slice(0, 24),
    status: normalizeText(phase.status || 'active').slice(0, 24),
    startDayKey: normalizeText(phase.startDayKey),
    endDayKey: normalizeText(phase.endDayKey || ''),
    targetWeightKg: Number(phase.targetWeightKg || 0),
    targetRateKgPerWeek: Number(phase.targetRateKgPerWeek || 0),
    calorieStrategy: normalizeText(phase.calorieStrategy || '').slice(0, 80),
    notes: normalizeText(phase.notes || '').slice(0, 240),
    targetId: normalizeText(phase.targetId || '').slice(0, 120),
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.PROGRAM_PHASE),
  };
}

export function buildAutoLogSlotPayload(slot) {
  return {
    templateId: String(slot?.templateId || '').trim(),
    dayId: String(slot?.dayId || '').trim(),
    status: String(slot?.status || 'logged').trim(),
    entryId: String(slot?.entryId || '').trim(),
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.AUTO_LOG_SLOT),
  };
}

export function buildOnboardingRecordPayload(record) {
  return {
    startDate: String(record.startDate || '').trim(),
    ...(String(record.displayName || '').trim()
      ? { displayName: String(record.displayName || '').trim().slice(0, 120) }
      : {}),
    sex: record.sex,
    dateOfBirth: record.dateOfBirth,
    heightCm: record.heightCm,
    currentWeightKg: record.currentWeightKg,
    targetWeightKg: record.targetWeightKg,
    activityLevel: record.activityLevel,
    goal: record.goal,
    age: record.age,
    bmr: record.bmr,
    tdee: record.tdee,
    kcal: record.kcal,
    proteinG: record.proteinG,
    carbsG: record.carbsG,
    fatG: record.fatG,
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.ONBOARDING_RECORD),
  };
}

// FILE: /src/lib/firebase/securityContract.js
