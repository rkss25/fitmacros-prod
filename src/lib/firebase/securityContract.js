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
  ACTIVE_TARGET: 'active_target',
  TARGET_HISTORY: 'target_history',
  TEMPLATE_LIBRARY: 'template_library',
  DAILY_LOG_SUMMARY: 'daily_log_summary',
  DAILY_LOG_ENTRY: 'daily_log_entry',
  AUTO_LOG_SLOT: 'auto_log_slot',
  ONBOARDING_RECORD: 'onboarding_record',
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

export function buildUserProfilePatch(profile) {
  return {
    profile: {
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

export function buildUserOnboardingPatch(completed = true) {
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

export function buildUserBootstrapDocument(user) {
  return {
    uid: normalizeText(user?.uid),
    email: normalizeText(user?.email),
    displayName: normalizeText(user?.displayName),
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
    autoLog: {
      lastAutoLogCheckDayKey: '',
      lastEntitlementSyncDayKey: '',
      lastPremiumState: 'free',
      lastTemplateStateSignature: '',
      lastActiveDayKey: '',
      pendingDayKeys: [],
      unresolvedDayKeys: [],
    },
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.USER_PROFILE),
  };
}

export function buildTargetDocumentPayload(target) {
  return {
    goal: target.goal,
    proteinG: target.proteinG,
    carbsG: target.carbsG,
    fatG: target.fatG,
    kcal: target.kcal,
    currentWeightKg: target.currentWeightKg,
    targetWeightKg: target.targetWeightKg,
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.TARGET_HISTORY),
  };
}

export function buildActiveTargetPatch(targetId, target) {
  return {
    activeTarget: {
      targetId,
      goal: target.goal,
      proteinG: target.proteinG,
      carbsG: target.carbsG,
      fatG: target.fatG,
      kcal: target.kcal,
      currentWeightKg: target.currentWeightKg,
      targetWeightKg: target.targetWeightKg,
      ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.ACTIVE_TARGET),
    },
  };
}

export function buildTemplateDocumentPayload(template) {
  return {
    name: template.name,
    category: template.category,
    favorite: template.favorite,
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

export function buildDailyLogSummaryPayload(dayId, totals, entryCount) {
  return {
    dayId: normalizeText(dayId),
    totals: {
      proteinG: totals.proteinG,
      carbsG: totals.carbsG,
      fatG: totals.fatG,
      kcal: totals.kcal,
    },
    entryCount,
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.DAILY_LOG_SUMMARY),
  };
}

export function buildDailyLogEntryPayload(entry) {
  return {
    templateId: entry.templateId || null,
    templateName: entry.templateName,
    category: entry.category,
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
