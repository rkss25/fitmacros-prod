const crypto = require('crypto');
const admin = require('firebase-admin');
const { onRequest } = require('firebase-functions/v2/https');
const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');

const { resendApiKeySecret, readResendConfig, isResendConfigured } = require('./resendHelpers');
const {
  normalizeOrigin: normalizeSubmissionOrigin,
  parseAllowedOrigins,
  parseAllowedOriginPatterns,
  applySubmissionCors,
  enforceSubmissionGuards,
  isAllowedOrigin: isSubmissionOriginAllowed,
} = require('./submissionSecurityHelpers');
const { validateContactPayload, deliverContactSubmission } = require('./contactSubmissionHelpers');
const {
  getIngressBudgetDecision,
  ingressBudgetId,
  isValidObservabilityEnvelope,
  resolveIngressCallerIp,
  selectObservabilityBudgetShard,
} = require('./publicIngressRateHelpers');
const { validateFeedbackPayload, deliverFeedbackSubmission } = require('./feedbackSubmissionHelpers');
const {
  normalizeNativeNotificationPreferences,
  isValidExpoPushToken,
  buildExpoPushMessage,
  isDeviceNotRegisteredResult,
} = require('./nativeNotificationHelpers');
const { deliverWelcomeEmail, getProfileAlias } = require('./welcomeEmailHelpers');
const {
  validateMagicLinkEmailPayload,
  buildMagicLinkActionCodeSettings,
  deliverMagicLinkSignInEmail,
} = require('./magicLinkEmailHelpers');
const { turnstileSecretKeySecret, readTurnstileConfig, isTurnstileConfigured, verifyTurnstileToken } = require('./submissionBotProtectionHelpers');
const { ACCOUNT_DELETION_MODES, buildAccountDeletionState, deriveAccountDeletionStatus, normalizeDeletionMode } = require('./accountDeletionHelpers');
const {
  buildGeminiFoodPhotoRequest,
  extractGeminiProviderError,
  extractGeminiText,
  getBarcodeCacheExpiresAt,
  isBarcodeNutritionResultUsable,
  normalizeBarcode,
  normalizeFoodPhotoEstimate,
  normalizeOpenFoodFactsProduct,
  parseJsonFromText,
  sanitizeCachedBarcodeProduct,
  shouldRetryGeminiFoodPhotoWithoutSchema,
  validateFoodPhotoRequest,
} = require('./foodScannerHelpers');

const {
  PREMIUM_ENTITLEMENTS,
  FREE_ENTITLEMENTS,
} = require('./billingEntitlements');

const {
  buildFoodScanFailedAttemptBlockedState,
  buildFoodScanFailedAttemptState,
  buildScannerReservationReleasePlan,
  buildUsageQuotaResponse,
  buildUsageQuotaState,
  getUsagePeriodInfo,
} = require('./usageQuotaHelpers');
const {
  DEFAULT_MAX_FOOD_IMAGE_BYTES,
  DEFAULT_MAX_FOOD_IMAGE_THUMBNAIL_BYTES,
  DEFAULT_MAX_MEAL_IMAGE_DATA_URL_BYTES,
  buildMealImageDataUrl,
  getFoodImageThumbnailStoragePath,
  validateReadMealImagePayload,
  validateUploadMealImagePayload,
} = require('./mealImageHelpers');

const {
  normalizeOrigin: normalizeBillingOrigin,
  isAllowedOrigin: isBillingOriginAllowed,
  validateReturnOrigin,
} = require('./billingHelpers');
const {
  normalizePaddleEnvironment,
  normalizeBillingInterval,
  resolvePaddleBaseUrl,
  buildPaddleCustomerPayload,
  buildPaddlePortalSessionPayload,
  resolvePaddleCheckoutPriceId,
  getPaddleCurrentPeriodEnd,
  getPaddleSubscriptionUid,
  getPaddleTransactionUid,
  getPaddleTrialEndsAt,
  getPrimaryPaddlePriceId,
  buildPaddleSubscriptionSyncPayload,
  isPaddleSubscriptionActive,
  isPaddleEntitlementCurrentlyActive,
  normalizePastDueGraceDays,
  selectBestPaddleSubscription,
  verifyPaddleWebhookSignature,
} = require('./paddleBillingHelpers');
const {
  DEFAULT_REVENUECAT_ENTITLEMENT_ID,
  buildRevenueCatSubscriptionSyncPayload,
  verifyRevenueCatWebhookAuthorization,
} = require('./revenueCatBillingHelpers');
const { checkBillingStateMutation, getPremiumReconciliationPolicy, isAllowedRevenueCatEnvironment, readProviderWebhookEvent } = require('./billingEventGuards');
const {
  FREE_TEMPLATE_LIMIT,
  buildTemplateCreateDocumentId,
  buildTemplateReadModel,
  normalizeCreateActionId,
  normalizeTemplateMutationInput,
} = require('./templateMutationHelpers');
const {
  DAILY_ADJUSTMENT_ENTRY_ID,
  ENTRY_SOURCE_TYPES: DAILY_LOG_ENTRY_SOURCE_TYPES,
  assertCanAccessDay,
  buildAdjustmentEntry,
  buildAutoLogSlotPayload: buildServerAutoLogSlotPayload,
  buildDailyLogEntryPayload: buildServerDailyLogEntryPayload,
  buildDailyLogSummaryPayload: buildServerDailyLogSummaryPayload,
  buildDaySummary: buildServerDaySummary,
  buildLoggedEntryFromTemplate: buildServerLoggedEntryFromTemplate,
  buildManualLogEntryId,
  buildManualLogIdempotencyKey,
  getEntryTotals: getServerDailyLogEntryTotals,
  getUtcDayKey,
  isZeroDayTotals: isZeroServerDayTotals,
  mergeDayTotals: mergeServerDayTotals,
  normalizeDailyContextSnapshot: normalizeServerDailyContextSnapshot,
  normalizeDayKey,
  normalizeDayTotals: normalizeServerDayTotals,
  normalizeHistoryPageSize: normalizeServerHistoryPageSize,
  resolveHistoryAccessWindow,
  serializeDailyLogEntry,
  serializeDailyLogSummary,
} = require('./dailyLogMutationHelpers');
const {
  buildAccountDeletionOpsContext,
  buildPublicSubmissionOpsContext,
  isObservabilityOriginAllowed,
  resolveObservabilityLogLevel,
  sanitizeObservabilityRecord,
} = require('./observabilityHelpers');
const {
  assertAdminToken,
  buildAdminAuditPayload,
  buildAdminJobRunPayload,
  normalizeLimit,
  serializeAdminAuditLog,
  serializeAdminJobRun,
  timestampToIso,
} = require('./adminHelpers');

admin.initializeApp();

const db = admin.firestore();
const REGION = process.env.PADDLE_FUNCTIONS_REGION || 'us-central1';
const paddleApiKeySecret = defineSecret('PADDLE_API_KEY');
const paddleWebhookSecretSecret = defineSecret('PADDLE_WEBHOOK_SECRET');
const revenueCatWebhookAuthorizationSecret = defineSecret('REVENUECAT_WEBHOOK_AUTHORIZATION');
const geminiApiKeySecret = defineSecret('GEMINI_API_KEY');
const ADMIN_JOB_RUN_RETENTION_LIMIT = 48;
const ADMIN_JOB_RUN_DEFAULT_RETENTION_LIMIT = 10;
const SERVER_ACCESS_TIERS = {
  ADMIN: 'admin',
  PREMIUM: 'premium',
  FREE: 'free',
};
const USAGE_QUOTA_COLLECTION = String(process.env.USAGE_QUOTA_COLLECTION || '_usageQuotas').trim() || '_usageQuotas';
const SCANNER_BONUS_COLLECTION = String(process.env.SCANNER_BONUS_COLLECTION || '_scannerSignupBonuses').trim() || '_scannerSignupBonuses';
const FOOD_SCAN_RESERVATIONS_COLLECTION = '_foodScanUsageReservations';
const SCANNER_USAGE_BONUS_VERSION = 1;
const FOOD_SCAN_FAILED_ATTEMPT_COLLECTION = String(process.env.FOOD_SCAN_FAILED_ATTEMPT_COLLECTION || '_foodScanFailedAttempts').trim() || '_foodScanFailedAttempts';
const FOOD_SCAN_FAILED_ATTEMPT_CONFIG = Object.freeze({
  freeAttempts: clampInteger(process.env.FOOD_SCAN_FAILED_ATTEMPT_FREE_RETRIES, 3, 0, 20),
  windowMs: clampInteger(process.env.FOOD_SCAN_FAILED_ATTEMPT_WINDOW_MS, 10 * 60 * 1000, 60 * 1000, 60 * 60 * 1000),
  idleResetMs: clampInteger(process.env.FOOD_SCAN_FAILED_ATTEMPT_IDLE_RESET_MS, 30 * 60 * 1000, 5 * 60 * 1000, 24 * 60 * 60 * 1000),
  firstCooldownMs: clampInteger(process.env.FOOD_SCAN_FAILED_ATTEMPT_FIRST_COOLDOWN_MS, 2 * 60 * 1000, 10 * 1000, 15 * 60 * 1000),
  repeatCooldownMs: clampInteger(process.env.FOOD_SCAN_FAILED_ATTEMPT_REPEAT_COOLDOWN_MS, 5 * 60 * 1000, 30 * 1000, 60 * 60 * 1000),
});

const USAGE_QUOTA_LIMITS = Object.freeze({
  food_photo: Object.freeze({
    type: 'food_photo',
    period: 'daily',
    countField: 'foodPhotoScanCount',
    bonusField: 'foodPhotoBonusRemaining',
    bonusUsedField: 'foodPhotoBonusUsed',
    freeLimit: clampInteger(process.env.FOOD_SCAN_FREE_DAILY_LIMIT, 3, 0, 100),
    premiumLimit: clampInteger(process.env.FOOD_SCAN_PREMIUM_DAILY_LIMIT, 30, 0, 500),
    signupBonus: clampInteger(process.env.FOOD_SCAN_SIGNUP_BONUS, 10, 0, 500),
    label: 'Meal Scan',
    code: 'food_scan_daily_limit_reached',
  }),
  barcode: Object.freeze({
    type: 'barcode',
    period: 'daily',
    countField: 'barcodeScanCount',
    bonusField: 'barcodeBonusRemaining',
    bonusUsedField: 'barcodeBonusUsed',
    freeLimit: clampInteger(process.env.BARCODE_SCAN_FREE_DAILY_LIMIT, 5, 0, 500),
    premiumLimit: clampInteger(process.env.BARCODE_SCAN_PREMIUM_DAILY_LIMIT, 50, 0, 1000),
    signupBonus: clampInteger(process.env.BARCODE_SCAN_SIGNUP_BONUS, 25, 0, 1000),
    label: 'Barcode Scan',
    code: 'barcode_daily_limit_reached',
  }),
  voice_log: Object.freeze({
    type: 'voice_log',
    period: 'daily',
    countField: 'voiceLogCount',
    bonusField: 'voiceLogBonusRemaining',
    bonusUsedField: 'voiceLogBonusUsed',
    freeLimit: clampInteger(process.env.VOICE_LOG_FREE_DAILY_LIMIT, 3, 0, 100),
    premiumLimit: clampInteger(process.env.VOICE_LOG_PREMIUM_DAILY_LIMIT, 30, 0, 500),
    signupBonus: clampInteger(process.env.VOICE_LOG_SIGNUP_BONUS, 10, 0, 500),
    label: 'Voice Log',
    code: 'voice_log_daily_limit_reached',
  }),
  meal_photo_edit_change: Object.freeze({
    type: 'meal_photo_edit_change',
    period: 'daily',
    countField: 'mealPhotoEditChangeCount',
    freeLimit: clampInteger(process.env.MEAL_PHOTO_EDIT_FREE_DAILY_LIMIT, 10, 0, 250),
    premiumLimit: clampInteger(process.env.MEAL_PHOTO_EDIT_PREMIUM_DAILY_LIMIT, 30, 0, 500),
    label: 'Meal photo changes',
    code: 'meal_photo_edit_daily_limit_reached',
    error: 'Meal photo change limit reached. Try again tomorrow.',
  }),
  profile_photo_change: Object.freeze({
    type: 'profile_photo_change',
    period: 'daily',
    countField: 'profilePhotoChangeCount',
    freeLimit: clampInteger(process.env.PROFILE_PHOTO_FREE_DAILY_LIMIT, 3, 0, 100),
    premiumLimit: clampInteger(process.env.PROFILE_PHOTO_PREMIUM_DAILY_LIMIT, 10, 0, 250),
    label: 'Profile photo changes',
    code: 'profile_photo_daily_limit_reached',
    error: 'Profile photo change limit reached. Try again tomorrow.',
  }),
  template_management: Object.freeze({
    type: 'template_management',
    period: 'weekly',
    countField: 'templateManagementCount',
    freeLimit: clampInteger(process.env.TEMPLATE_MANAGEMENT_FREE_WEEKLY_LIMIT, 10, 0, 100),
    premiumLimit: Infinity,
    label: 'Template edits and deletes',
    code: 'template_management_weekly_limit_reached',
    error: 'Weekly template management limit reached. Premium unlocks more template changes.',
  }),
  daily_log_management: Object.freeze({
    type: 'daily_log_management',
    period: 'weekly',
    countField: 'dailyLogManagementCount',
    freeLimit: clampInteger(process.env.DAILY_LOG_MANAGEMENT_FREE_WEEKLY_LIMIT, 10, 0, 100),
    premiumLimit: Infinity,
    label: 'Daily log edits and deletes',
    code: 'daily_log_management_weekly_limit_reached',
    error: 'Weekly daily-log edit limit reached. Premium unlocks more history changes.',
  }),
});
const SCANNER_USAGE_LIMITS = USAGE_QUOTA_LIMITS;
const ADMIN_CUSTOM_CLAIM_CACHE_TTL_MS = 5 * 60 * 1000;
const ADMIN_CUSTOM_CLAIM_CACHE_LIMIT = 1000;
const adminCustomClaimCache = new Map();
const ADMIN_JOB_RUN_RETENTION_LIMIT_BY_TYPE = {
  auto_backfill: 48,
  premium_billing_reconciliation: 10,
  template_access_reconciliation: 10,
};
const ADMIN_JOB_RUN_RETENTION_PRUNE_SCAN_MULTIPLIER = 2;
const ADMIN_AUDIT_LOG_RETENTION_DAYS = 90;
const PADDLE_WEBHOOK_EVENT_RETENTION_DAYS = 90;
const REVENUECAT_WEBHOOK_EVENT_RETENTION_DAYS = 90;
const FOOD_SCAN_RESERVATION_RETENTION_DAYS = 7;
const ACCOUNT_DELETION_SWEEPER_SCHEDULE = 'every 24 hours';
const ACCOUNT_DELETION_SWEEPER_BATCH_LIMIT = 100;
const SERVER_RETENTION_CLEANUP_SCHEDULE = 'every 24 hours';
const SERVER_RETENTION_CLEANUP_BATCH_LIMIT = 250;
const SERVER_RETENTION_CLEANUP_MAX_BATCH_LIMIT = 500;
const PREMIUM_BILLING_RECONCILIATION_SCHEDULE = 'every 6 hours';
const PREMIUM_BILLING_RECONCILIATION_BATCH_LIMIT = 250;
const PREMIUM_BILLING_RECONCILIATION_LOOKAHEAD_HOURS = 24;
const PREMIUM_BILLING_RECONCILIATION_QUEUE_LOCK_TTL_MS = 20 * 60 * 1000;
const PREMIUM_BILLING_RECONCILIATION_MAX_BATCH_LIMIT = 500;
const PREMIUM_BILLING_JOB_TYPE = 'premium_billing_reconciliation';
const TEMPLATE_ACCESS_JOB_TYPE = 'template_access_reconciliation';
const TEMPLATE_ACCESS_RECONCILIATION_SCHEDULE = 'every 6 hours';
const TEMPLATE_ACCESS_RECONCILIATION_BATCH_LIMIT = 250;
const TEMPLATE_ACCESS_RECONCILIATION_MAX_BATCH_LIMIT = 500;
const TEMPLATE_ACCESS_QUEUE_LOCK_TTL_MS = 20 * 60 * 1000;
const FREE_TEMPLATE_ACCESS_LIMIT = 10;
const MAX_TEMPLATE_LIBRARY_SIZE = 250;
const TEMPLATE_ACCESS_LOCK_REASON = 'free_template_limit';
const TRIAL_IDENTITY_RESERVATION_TTL_MS = 60 * 60 * 1000;
const PUBLIC_INGRESS_BUDGET_SHARDS = 16;
const MAGIC_LINK_CALLER_WINDOW_MS = 10 * 60 * 1000;
const MAGIC_LINK_CALLER_MAX_REQUESTS = 12;
const MAGIC_LINK_SHARD_MAX_REQUESTS = 30;
const OBSERVABILITY_BUDGET_WINDOW_MS = 60 * 1000;
const OBSERVABILITY_CALLER_MAX_REQUESTS = 30;
const OBSERVABILITY_SHARD_MAX_REQUESTS = 60;
const OBSERVABILITY_RATE_LIMIT_COLLECTION = '_observabilityIngressLimits';


function readSecretValue(secretDefinition, fallbackEnvName) {
  try {
    const secretValue = String(secretDefinition?.value?.() || '').trim();

    if (secretValue) {
      return secretValue;
    }
  } catch {
    // Secret values are only available in deployed/runtime contexts that bind them.
  }

  return String(process.env[fallbackEnvName] || '').trim();
}

function readPaddleConfig() {
  return {
    paddleApiKey: readSecretValue(paddleApiKeySecret, 'PADDLE_API_KEY'),
    paddleEnvironment: normalizePaddleEnvironment(process.env.PADDLE_ENV || 'sandbox'),
    paddleMonthlyPriceId: String(
      process.env.PADDLE_PREMIUM_MONTHLY_PRICE_ID || ''
    ).trim(),
    paddleAnnualPriceId: String(
      process.env.PADDLE_PREMIUM_ANNUAL_PRICE_ID || ''
    ).trim(),
    paddleMonthlyTrialPriceId: String(
      process.env.PADDLE_PREMIUM_MONTHLY_TRIAL_PRICE_ID || process.env.PADDLE_PREMIUM_MONTHLY_PRICE_ID || ''
    ).trim(),
    paddleAnnualTrialPriceId: String(
      process.env.PADDLE_PREMIUM_ANNUAL_TRIAL_PRICE_ID || process.env.PADDLE_PREMIUM_ANNUAL_PRICE_ID || ''
    ).trim(),
    paddleMonthlyNoTrialPriceId: String(
      process.env.PADDLE_PREMIUM_MONTHLY_NO_TRIAL_PRICE_ID || ''
    ).trim(),
    paddleAnnualNoTrialPriceId: String(
      process.env.PADDLE_PREMIUM_ANNUAL_NO_TRIAL_PRICE_ID || ''
    ).trim(),
    allowedOrigins: parseAllowedOrigins(process.env.PADDLE_ALLOWED_ORIGINS),
    paddlePastDueGraceDays: normalizePastDueGraceDays(
      process.env.PADDLE_PAST_DUE_GRACE_DAYS || '14'
    ),
  };
}

function readPaddleWebhookConfig() {
  return {
    paddleWebhookSecret: readSecretValue(
      paddleWebhookSecretSecret,
      'PADDLE_WEBHOOK_SECRET'
    ),
    webhookToleranceSeconds: Number.parseInt(
      process.env.PADDLE_WEBHOOK_TOLERANCE_SECONDS || '300',
      10
    ),
  };
}

function readRevenueCatWebhookConfig() {
  return {
    webhookAuthorization: readSecretValue(
      revenueCatWebhookAuthorizationSecret,
      'REVENUECAT_WEBHOOK_AUTHORIZATION'
    ),
    entitlementId: String(
      process.env.REVENUECAT_PREMIUM_ENTITLEMENT_ID ||
        process.env.VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID ||
        DEFAULT_REVENUECAT_ENTITLEMENT_ID
    ).trim() || DEFAULT_REVENUECAT_ENTITLEMENT_ID,
    allowedEnvironments: String(process.env.REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS || '').trim(),
  };
}

function getPaddleBaseUrl() {
  const { paddleEnvironment } = readPaddleConfig();
  return resolvePaddleBaseUrl(paddleEnvironment);
}

async function callPaddleApi(path, { method = 'GET', body } = {}) {
  const { paddleApiKey } = readPaddleConfig();

  if (!paddleApiKey) {
    throw new Error('Paddle API key is not configured in Firebase Functions.');
  }

  const response = await fetch(`${getPaddleBaseUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${paddleApiKey}`,
      'Content-Type': 'application/json',
      'Paddle-Version': '1',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      payload?.error?.detail ||
      payload?.error?.message ||
      payload?.error?.type ||
      `Paddle API request failed with ${response.status}.`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload?.data || payload;
}

function assertPaddleReady(res) {
  const { paddleApiKey } = readPaddleConfig();

  if (!paddleApiKey) {
    res.status(500).json({
      error: 'Paddle API key is not configured in Firebase Functions.',
    });
    return false;
  }

  return true;
}

function userDocRef(uid) {
  return db.doc(`users/${uid}`);
}

function entitlementDocRef(uid) {
  return db.doc(`users/${uid}/entitlements/premium`);
}

function billingProfileDocRef(uid) {
  return db.doc(`users/${uid}/private/billing_profile`);
}

function subscriptionStateDocRef(uid) {
  return db.doc(`users/${uid}/private/subscription_state`);
}

function trialEligibilityDocRef(uid) {
  return db.doc(`users/${uid}/private/trial_eligibility`);
}

function premiumBillingReconciliationQueueRef(uid) {
  return db.collection('premiumBillingReconciliationQueue').doc(String(uid || '').trim());
}

function premiumBillingReconciliationQueueCollectionRef() {
  return db.collection('premiumBillingReconciliationQueue');
}

function templateAccessReconciliationQueueRef(uid) {
  return db.collection('templateAccessReconciliationQueue').doc(String(uid || '').trim());
}

function templateAccessReconciliationQueueCollectionRef() {
  return db.collection('templateAccessReconciliationQueue');
}

function accountDeletionStateDocRef(uid) {
  return db.doc(`account_deletion_states/${uid}`);
}

function accountDeletionStatesCollectionRef() {
  return db.collection('account_deletion_states');
}

function paddleWebhookEventDocRef(eventId) {
  return db.doc(`paddle_webhook_events/${eventId}`);
}

function revenueCatWebhookEventDocRef(eventId) {
  return db.doc(`revenuecat_webhook_events/${eventId}`);
}

function userTemplatesCollectionRef(uid) {
  return db.collection(`users/${uid}/templates`);
}

function userTemplateDocRef(uid, templateId) {
  return db.doc(`users/${uid}/templates/${templateId}`);
}

function userDailyLogDocRef(uid, dayId) {
  return db.doc(`users/${uid}/daily_logs/${dayId}`);
}

function userDailyLogEntriesCollectionRef(uid, dayId) {
  return db.collection(`users/${uid}/daily_logs/${dayId}/entries`);
}

function userDailyLogEntryDocRef(uid, dayId, entryId) {
  return db.doc(`users/${uid}/daily_logs/${dayId}/entries/${entryId}`);
}

function userAutoLogSlotDocRef(uid, slotKey) {
  return db.doc(`users/${uid}/auto_log_slots/${slotKey}`);
}

async function findPaddleCustomerByEmail(email = '') {
  const normalizedEmail = String(email || '').trim();

  if (!normalizedEmail || normalizedEmail.endsWith('@users.fitmacros.local')) {
    return null;
  }

  const customers = await callPaddleApi(
    `/customers?email=${encodeURIComponent(normalizedEmail)}`
  );

  if (!Array.isArray(customers)) {
    return null;
  }

  return customers.find((customer) => String(customer?.id || '').startsWith('ctm_')) || null;
}

async function persistPaddleCustomerProfile(uid, profileRef, customer, email = '') {
  await profileRef.set(
    {
      ownerUid: uid,
      paddleCustomerId: String(customer?.id || '').trim(),
      email: email || '',
      schemaVersion: 1,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

function isUsableBillingEmail(email = '') {
  const normalized = String(email || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) &&
    !normalized.endsWith('@users.fitmacros.local');
}

async function getOrCreatePaddleCustomer(uid, email = '') {
  const profileRef = billingProfileDocRef(uid);
  const profileSnap = await profileRef.get();
  const existingCustomerId = profileSnap.get('paddleCustomerId');

  if (existingCustomerId) {
    return existingCustomerId;
  }

  const customerEmail = String(email || '').trim();

  if (!isUsableBillingEmail(customerEmail)) {
    const error = new Error('A verified email address is required before starting checkout.');
    error.status = 412;
    throw error;
  }

  const existingCustomer = await findPaddleCustomerByEmail(customerEmail);

  if (existingCustomer?.id) {
    await persistPaddleCustomerProfile(uid, profileRef, existingCustomer, email || '');
    return existingCustomer.id;
  }

  try {
    const customer = await callPaddleApi('/customers', {
      method: 'POST',
      body: buildPaddleCustomerPayload({
        uid,
        email: customerEmail,
      }),
    });

    await persistPaddleCustomerProfile(uid, profileRef, customer, customerEmail);
    return customer.id;
  } catch (error) {
    if (error?.status === 409 && email) {
      const duplicateCustomer = await findPaddleCustomerByEmail(email);
      if (duplicateCustomer?.id) {
        await persistPaddleCustomerProfile(uid, profileRef, duplicateCustomer, customerEmail);
        return duplicateCustomer.id;
      }
    }

    throw error;
  }
}

function toTimestampFromIsoOrNull(value) {
  const text = String(value || '').trim();

  if (!text) {
    return null;
  }

  const millis = Date.parse(text);

  if (!Number.isFinite(millis)) {
    return null;
  }

  return admin.firestore.Timestamp.fromMillis(millis);
}

function getBillingProviderFromEntitlement(data = {}) {
  return String(data.billingProvider || data.provider || '').trim().toLowerCase();
}

function isRevenueCatEntitlementCurrentlyActive(data = {}, options = {}) {
  const nowMs = Number(options.nowMs || Date.now());
  const provider = getBillingProviderFromEntitlement(data);

  if (provider !== 'revenuecat') {
    return false;
  }

  if (data.active !== true || data.plan !== 'premium') {
    return false;
  }

  const accessExpiresAtMs = timestampToMillis(data.accessExpiresAt || data.currentPeriodEnd || data.trialEndsAt || null);
  if (accessExpiresAtMs > 0 && accessExpiresAtMs <= nowMs) {
    return false;
  }

  const status = String(data.accessStatus || data.status || '').trim().toLowerCase();
  return ['active', 'trialing', 'past_due', 'canceled', 'paused_pending'].includes(status);
}

function isEntitlementCurrentlyActive(data = {}, options = {}) {
  return isPaddleEntitlementCurrentlyActive(data, options)
    || isRevenueCatEntitlementCurrentlyActive(data, options);
}

async function writeSubscriptionState(uid, payload) {
  await subscriptionStateDocRef(uid).set(
    {
      ownerUid: uid,
      schemaVersion: 1,
      ...payload,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}



async function applyBillingProviderState({
  uid, provider, entitlement = null, subscriptionState = null,
  event = null, snapshotStartedAtMs = 0,
} = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) throw new Error('Billing state owner uid is required.');
  const entitlementRef = entitlementDocRef(safeUid);
  const stateRef = subscriptionStateDocRef(safeUid);

  // The entitlement, subscription and provider clock share one transaction.
  return db.runTransaction(async (transaction) => {
    const [entitlementSnapshot, stateSnapshot] = await Promise.all([
      transaction.get(entitlementRef),
      transaction.get(stateRef),
    ]);
    const existingEntitlement = entitlementSnapshot.exists ? entitlementSnapshot.data() || {} : {};
    const existingSubscription = stateSnapshot.exists ? stateSnapshot.data() || {} : {};
    const decision = checkBillingStateMutation({
      provider,
      currentEntitlement: existingEntitlement,
      currentSubscription: existingSubscription,
      existingActive: isEntitlementCurrentlyActive(existingEntitlement),
      incomingActive: Boolean(entitlement?.active),
      event,
      snapshotStartedAtMs,
    });
    if (!decision.accepted) return { applied: false, reason: decision.reason };

    if (entitlement) {
      transaction.set(entitlementRef, {
        ...entitlement,
        ...decision.metadata,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        lastSyncedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    }
    if (subscriptionState) {
      transaction.set(stateRef, {
        ownerUid: safeUid,
        schemaVersion: 1,
        ...subscriptionState,
        ...decision.metadata,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    }
    return { applied: true };
  });
}

async function applyPaddleTransactionCompletion(uid, data, event) {
  const safeUid = String(uid || '').trim();
  const signedEvent = readProviderWebhookEvent('paddle', event);
  if (!signedEvent.id || !Number.isSafeInteger(signedEvent.occurredAtMs) || signedEvent.occurredAtMs <= 0) {
    throw new Error('Paddle transaction event requires valid id and occurred_at.');
  }
  const stateRef = subscriptionStateDocRef(safeUid);
  return db.runTransaction(async (transaction) => {
    const [entitlementSnapshot, stateSnapshot] = await Promise.all([
      transaction.get(entitlementDocRef(safeUid)),
      transaction.get(stateRef),
    ]);
    const entitlement = entitlementSnapshot.exists ? entitlementSnapshot.data() || {} : {};
    const state = stateSnapshot.exists ? stateSnapshot.data() || {} : {};
    const provider = getBillingProviderFromEntitlement(entitlement);
    // Completion is a checkout hint, not proof that a subscription is active.
    // Never advance the subscription-event clock with a transaction event:
    // Paddle can deliver a subscription.created with an earlier occurred_at.
    if (provider === 'revenuecat' || Boolean(state.paddleSubscriptionId) || isEntitlementCurrentlyActive(entitlement)) {
      return { applied: false, reason: 'subscription_already_established' };
    }
    const lastEventAtMs = Number(state.lastPaddleEventAtMs) || 0;
    const lastSnapshotAtMs = Number(state.lastPaddleSnapshotStartedAtMs) || 0;
    if (signedEvent.occurredAtMs <= Math.max(lastEventAtMs, lastSnapshotAtMs)) {
      return { applied: false, reason: 'stale_transaction_completion' };
    }
    transaction.set(stateRef, {
      ownerUid: safeUid,
      schemaVersion: 1,
      paddleCustomerId: String(data?.customer_id || '').trim(),
      paddleTransactionId: String(data?.id || '').trim(),
      checkoutSessionStatus: 'pending_subscription',
      billingSyncStatus: 'waiting_for_subscription_webhook',
      provider: 'paddle',
      billingProvider: 'paddle',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    return { applied: true };
  });
}

function getAccessStatusForPaddleSubscription(subscription = {}, active = false) {
  const status = String(subscription?.status || '').trim().toLowerCase();

  if (active) {
    return status || 'active';
  }

  if (status === 'trialing') return 'trial_expired';
  if (status === 'past_due') return 'past_due_expired';
  if (status === 'canceled' || status === 'cancelled') return 'canceled';
  if (status === 'paused') return 'paused';
  return status || 'expired';
}

function buildTrialIdentity(email = '') {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || normalizedEmail.endsWith('@users.fitmacros.local')) {
    return { normalizedEmail: '', normalizedEmailHash: '' };
  }

  return {
    normalizedEmail,
    normalizedEmailHash: crypto.createHash('sha256').update(normalizedEmail).digest('hex'),
  };
}

function trialIdentityDocRef(normalizedEmailHash) {
  return db.collection('trialIdentities').doc(String(normalizedEmailHash || '').trim());
}

function isFutureTimestampValue(value, nowMs = Date.now()) {
  return timestampToMillis(value) > nowMs;
}

function buildTrialIdentityUsagePatch({
  uid,
  email = '',
  customerId = '',
  subscriptionId = '',
  priceId = '',
  billingInterval = '',
  trialEndsAt = null,
  source = 'server',
} = {}) {
  const emailIdentity = buildTrialIdentity(email);

  if (!emailIdentity.normalizedEmailHash) {
    return null;
  }

  const now = admin.firestore.FieldValue.serverTimestamp();
  return {
    normalizedEmailHash: emailIdentity.normalizedEmailHash,
    ownerUid: String(uid || '').trim(),
    firstTrialUid: String(uid || '').trim(),
    trialUsed: true,
    trialReserved: false,
    trialEligibilityStatus: 'used',
    firstTrialCustomerId: String(customerId || '').trim() || null,
    firstTrialSubscriptionId: String(subscriptionId || '').trim() || null,
    firstTrialPriceId: String(priceId || '').trim() || null,
    firstTrialBillingInterval: String(billingInterval || '').trim() || null,
    trialEndedAt: trialEndsAt || null,
    trialMarkedSource: String(source || 'server').trim(),
    updatedAt: now,
    createdAt: now,
    schemaVersion: 1,
  };
}

async function markGlobalTrialIdentityUsed(details = {}) {
  const patch = buildTrialIdentityUsagePatch(details);

  if (!patch?.normalizedEmailHash) {
    return { claimed: false, reason: 'missing_email_hash' };
  }

  await trialIdentityDocRef(patch.normalizedEmailHash).set(patch, { merge: true });
  return { claimed: true, reason: 'trial_identity_marked_used' };
}

async function reserveGlobalTrialIdentityForCheckout({ uid, email = '', customerId = '', source = 'checkout_intent' } = {}) {
  const safeUid = String(uid || '').trim();
  const emailIdentity = buildTrialIdentity(email);

  if (!safeUid || !emailIdentity.normalizedEmailHash) {
    return { reserved: true, reason: 'no_global_identity_required' };
  }

  const ref = trialIdentityDocRef(emailIdentity.normalizedEmailHash);
  const nowMs = Date.now();

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.exists ? snapshot.data() || {} : {};
    const ownerUid = String(data.ownerUid || data.firstTrialUid || '').trim();
    const reservedByUid = String(data.reservedByUid || ownerUid || '').trim();
    const reservationActive = data.trialReserved === true && isFutureTimestampValue(data.reservationExpiresAt, nowMs);

    if (data.trialUsed === true) {
      return { reserved: false, trialUsed: true, reason: 'global_trial_identity_used' };
    }

    if (reservationActive && reservedByUid && reservedByUid !== safeUid) {
      return { reserved: false, trialUsed: true, reason: 'global_trial_identity_reserved' };
    }

    transaction.set(ref, {
      normalizedEmailHash: emailIdentity.normalizedEmailHash,
      ownerUid: ownerUid || safeUid,
      reservedByUid: safeUid,
      trialReserved: true,
      trialEligibilityStatus: 'reserved',
      paddleCustomerId: String(customerId || '').trim() || null,
      reservationSource: String(source || 'checkout_intent').trim(),
      reservationExpiresAt: admin.firestore.Timestamp.fromMillis(nowMs + TRIAL_IDENTITY_RESERVATION_TTL_MS),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: snapshot.exists ? (data.createdAt || admin.firestore.FieldValue.serverTimestamp()) : admin.firestore.FieldValue.serverTimestamp(),
      schemaVersion: 1,
    }, { merge: true });

    return { reserved: true, trialUsed: false, reason: snapshot.exists ? 'global_trial_identity_reserved_existing' : 'global_trial_identity_reserved' };
  });
}

async function writeLocalTrialIneligibleForUser(uid, details = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return;

  const now = admin.firestore.FieldValue.serverTimestamp();
  const emailIdentity = buildTrialIdentity(details.email || '');
  const trialUsed = details.trialUsed !== false;
  const payload = {
    ownerUid: safeUid,
    trialUsed,
    trialEligibilityStatus: trialUsed ? 'used' : 'temporarily_unavailable',
    trialEligibilityReason: String(details.reason || 'trial_ineligible').trim(),
    paddleCustomerId: String(details.paddleCustomerId || '').trim() || null,
    normalizedEmailHash: emailIdentity.normalizedEmailHash || null,
    schemaVersion: 1,
    updatedAt: now,
    createdAt: now,
  };

  await Promise.all([
    trialEligibilityDocRef(safeUid).set(payload, { merge: true }),
    writeSubscriptionState(safeUid, {
      trialUsed,
      trialEligible: false,
      trialEligibilityStatus: payload.trialEligibilityStatus,
      trialEligibilityReason: payload.trialEligibilityReason,
      normalizedEmailHash: payload.normalizedEmailHash,
    }),
  ]);
}

function subscriptionHasTrialEvidence(subscription = {}) {
  return Boolean(getPaddleTrialEndsAt(subscription));
}

async function markTrialUsedForUser(uid, details = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return;

  const now = admin.firestore.FieldValue.serverTimestamp();
  const emailIdentity = buildTrialIdentity(details.email || '');
  const trialEndsAt = details.trialEndsAt || null;
  const patch = {
    ownerUid: safeUid,
    trialUsed: true,
    trialEligibilityStatus: 'used',
    firstTrialSubscriptionId: String(details.subscriptionId || '').trim(),
    firstTrialCustomerId: String(details.customerId || '').trim(),
    firstTrialPriceId: String(details.priceId || '').trim(),
    firstTrialBillingInterval: String(details.billingInterval || '').trim() || null,
    trialStartedAt: details.trialStartedAt || now,
    trialEndedAt: trialEndsAt || null,
    trialMarkedSource: String(details.source || 'server').trim(),
    normalizedEmailHash: emailIdentity.normalizedEmailHash || null,
    schemaVersion: 1,
    updatedAt: now,
  };

  await Promise.all([
    trialEligibilityDocRef(safeUid).set({ createdAt: now, ...patch }, { merge: true }),
    writeSubscriptionState(safeUid, {
      trialUsed: true,
      trialEligibilityStatus: 'used',
      firstTrialSubscriptionId: patch.firstTrialSubscriptionId,
      firstTrialCustomerId: patch.firstTrialCustomerId,
      firstTrialPriceId: patch.firstTrialPriceId,
      trialStartedAt: patch.trialStartedAt,
      trialEndedAt: patch.trialEndedAt,
      normalizedEmailHash: patch.normalizedEmailHash,
    }),
    markGlobalTrialIdentityUsed({
      uid: safeUid,
      email: details.email || '',
      customerId: patch.firstTrialCustomerId,
      subscriptionId: patch.firstTrialSubscriptionId,
      priceId: patch.firstTrialPriceId,
      billingInterval: patch.firstTrialBillingInterval || '',
      trialEndsAt: patch.trialEndedAt || null,
      source: patch.trialMarkedSource || 'server',
    }),
  ]);
}

async function resolveTrialEligibilityForUser({ uid, email = '', paddleCustomerId = '', subscriptions = null } = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) {
    return { trialEligible: false, trialUsed: true, reason: 'missing_uid' };
  }

  const [trialSnap, stateSnap, entitlementSnap] = await Promise.all([
    trialEligibilityDocRef(safeUid).get(),
    subscriptionStateDocRef(safeUid).get(),
    entitlementDocRef(safeUid).get(),
  ]);

  if (trialSnap.get('trialUsed') === true || stateSnap.get('trialUsed') === true) {
    return { trialEligible: false, trialUsed: true, reason: 'trial_used' };
  }

  const localTrialEndsAt = trialSnap.get('trialEndedAt') || stateSnap.get('trialEndsAt') || entitlementSnap.get('trialEndsAt');
  const localTrialSubscriptionId = String(
    trialSnap.get('firstTrialSubscriptionId') || stateSnap.get('firstTrialSubscriptionId') || entitlementSnap.get('paddleSubscriptionId') || ''
  ).trim();

  if (localTrialEndsAt || String(stateSnap.get('status') || entitlementSnap.get('status') || '').trim().toLowerCase() === 'trialing') {
    await markTrialUsedForUser(safeUid, {
      email,
      customerId: paddleCustomerId || stateSnap.get('paddleCustomerId') || entitlementSnap.get('paddleCustomerId') || '',
      subscriptionId: localTrialSubscriptionId,
      priceId: stateSnap.get('paddlePriceId') || entitlementSnap.get('paddlePriceId') || '',
      trialEndsAt: localTrialEndsAt || null,
      source: 'local_trial_evidence',
    });
    return { trialEligible: false, trialUsed: true, reason: 'local_trial_evidence' };
  }

  const customerSubscriptions = Array.isArray(subscriptions)
    ? subscriptions
    : paddleCustomerId
      ? await fetchPaddleSubscriptionsForCustomer(paddleCustomerId)
      : [];
  const trialSubscription = customerSubscriptions.find(subscriptionHasTrialEvidence);

  if (trialSubscription) {
    await markTrialUsedForUser(safeUid, {
      email,
      customerId: String(trialSubscription.customer_id || paddleCustomerId || '').trim(),
      subscriptionId: String(trialSubscription.id || '').trim(),
      priceId: getPrimaryPaddlePriceId(trialSubscription),
      billingInterval: trialSubscription?.custom_data?.billingInterval || trialSubscription?.billing_cycle?.interval || '',
      trialEndsAt: toTimestampFromIsoOrNull(getPaddleTrialEndsAt(trialSubscription)),
      trialStartedAt: toTimestampFromIsoOrNull(trialSubscription?.started_at || trialSubscription?.created_at || ''),
      source: 'paddle_trial_history',
    });
    return { trialEligible: false, trialUsed: true, reason: 'paddle_trial_history' };
  }

  const reservation = await reserveGlobalTrialIdentityForCheckout({
    uid: safeUid,
    email,
    customerId: paddleCustomerId,
    source: 'premium_checkout_intent',
  });

  if (!reservation.reserved) {
    const globallyUsed = reservation.trialUsed !== false;
    await writeLocalTrialIneligibleForUser(safeUid, {
      email,
      paddleCustomerId,
      trialUsed: globallyUsed,
      reason: reservation.reason || 'global_trial_identity_used',
    });
    return { trialEligible: false, trialUsed: globallyUsed, reason: reservation.reason || 'global_trial_identity_used' };
  }

  const now = admin.firestore.FieldValue.serverTimestamp();
  const emailIdentity = buildTrialIdentity(email);
  await trialEligibilityDocRef(safeUid).set({
    ownerUid: safeUid,
    trialUsed: false,
    trialEligibilityStatus: 'eligible',
    paddleCustomerId: String(paddleCustomerId || '').trim() || null,
    normalizedEmailHash: emailIdentity.normalizedEmailHash || null,
    globalTrialIdentityStatus: reservation.reason || 'reserved',
    schemaVersion: 1,
    updatedAt: now,
    createdAt: now,
  }, { merge: true });

  return { trialEligible: true, trialUsed: false, reason: 'eligible' };
}

function buildFreeEntitlementPayload({
  reason = 'free',
  paddleCustomerId = '',
  paddleSubscriptionId = '',
  paddlePriceId = '',
  billingInterval = null,
  trialUsed = false,
  trialEligible = false,
} = {}) {
  return {
    active: false,
    plan: 'free',
    accessPlan: 'free',
    status: reason,
    accessStatus: reason,
    entitlements: FREE_ENTITLEMENTS,
    provider: 'paddle',
    billingProvider: 'paddle',
    paddleCustomerId: String(paddleCustomerId || '').trim(),
    paddleSubscriptionId: String(paddleSubscriptionId || '').trim(),
    paddlePriceId: String(paddlePriceId || '').trim(),
    billingInterval: billingInterval || null,
    trialUsed: Boolean(trialUsed),
    trialEligible: Boolean(trialEligible),
    checkoutMode: trialUsed ? 'paid_only' : 'trial',
    nextReconcileAt: null,
    reconcileReason: 'free_no_reconcile',
    accessExpiresAt: null,
    currentPeriodEnd: null,
    trialEndsAt: null,
    lastPaddleSyncAt: admin.firestore.FieldValue.serverTimestamp(),
    accessDecisionSource: reason,
  };
}

async function resolveStoredTrialFlags(uid, details = {}) {
  const safeUid = String(uid || '').trim();

  if (!safeUid) {
    return {
      trialUsed: Boolean(details.trialUsed),
      trialEligible: details.trialEligible === true,
    };
  }

  const [trialSnap, stateSnap, entitlementSnap] = await Promise.all([
    trialEligibilityDocRef(safeUid).get(),
    subscriptionStateDocRef(safeUid).get(),
    entitlementDocRef(safeUid).get(),
  ]);
  const trialUsed = Boolean(
    details.trialUsed
      || trialSnap.get('trialUsed')
      || stateSnap.get('trialUsed')
      || entitlementSnap.get('trialUsed')
  );

  return {
    trialUsed,
    trialEligible: details.trialEligible === true ? true : !trialUsed,
  };
}

async function writeFreeBillingAccess(uid, details = {}) {
  const trialFlags = await resolveStoredTrialFlags(uid, details);
  const payload = buildFreeEntitlementPayload({
    ...details,
    ...trialFlags,
  });

  const result = await applyBillingProviderState({
    uid,
    provider: 'paddle',
    entitlement: payload,
    subscriptionState: { ...payload, billingSyncStatus: details.reason || 'free' },
    snapshotStartedAtMs: details.snapshotStartedAtMs || Date.now(),
  });
  if (!result.applied) {
    logger.info('paddle_free_state_ignored', { uid, reason: result.reason });
    return result;
  }
  await refreshPremiumBillingReconciliationQueue(uid, payload, {
    source: details.source || details.reason || 'free_billing_access',
  });
  return result;
}

async function syncPaddleSubscriptionToFirestore(subscription, options = {}) {
  let resolvedUid = getPaddleSubscriptionUid(subscription);
  const customerId = String(subscription?.customer_id || '').trim();

  if (!resolvedUid && customerId) {
    const billingProfileSnapshot = await db
      .collectionGroup('private')
      .where('paddleCustomerId', '==', customerId)
      .limit(1)
      .get();

    if (!billingProfileSnapshot.empty) {
      resolvedUid = String(
        billingProfileSnapshot.docs[0].get('ownerUid') || ''
      ).trim();
    }
  }

  if (!resolvedUid) {
    logger.warn('paddle_subscription_sync_missing_uid', {
      subscriptionId: subscription?.id || '',
      customerId,
    });
    return;
  }

  const { paddlePastDueGraceDays } = readPaddleConfig();
  const payload = buildPaddleSubscriptionSyncPayload(
    subscription,
    PREMIUM_ENTITLEMENTS,
    FREE_ENTITLEMENTS,
    { pastDueGraceDays: paddlePastDueGraceDays }
  );
  const currentPeriodEnd = toTimestampFromIsoOrNull(
    getPaddleCurrentPeriodEnd(subscription)
  );
  const trialEndsAt = toTimestampFromIsoOrNull(getPaddleTrialEndsAt(subscription));
  const startedAt = toTimestampFromIsoOrNull(
    subscription?.started_at || subscription?.created_at || subscription?.createdAt
  );

  const subscriptionId = String(payload.subscriptionState.paddleSubscriptionId || subscription?.id || '').trim();
  const priceId = String(payload.subscriptionState.paddlePriceId || getPrimaryPaddlePriceId(subscription) || '').trim();
  const billingInterval = String(payload.subscriptionState.billingInterval || '').trim();
  const accessStatus = getAccessStatusForPaddleSubscription(subscription, payload.entitlement.active);
  const accessExpiresAt = trialEndsAt || currentPeriodEnd || null;
  const trialUsed = Boolean(trialEndsAt);
  const reconcileSchedule = buildPremiumBillingReconcileSchedule({
    active: payload.entitlement.active,
    status: accessStatus,
    currentPeriodEnd,
    trialEndsAt,
    accessExpiresAt,
    pastDueGraceDays: paddlePastDueGraceDays,
  });

  const commonBillingFields = {
    accessPlan: payload.entitlement.active ? 'premium' : 'free',
    accessStatus,
    accessExpiresAt,
    currentPeriodEnd,
    trialEndsAt,
    startedAt,
    trialUsed,
    trialEligible: !trialUsed,
    checkoutMode: trialUsed ? 'paid_only' : 'trial',
    ...reconcileSchedule,
    lastPaddleSyncAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  const result = await applyBillingProviderState({
    uid: resolvedUid,
    provider: 'paddle',
    entitlement: {
      ...payload.entitlement,
      ...commonBillingFields,
      accessDecisionSource: 'paddle_subscription_sync',
    },
    subscriptionState: { ...payload.subscriptionState, ...commonBillingFields },
    event: options.webhookEvent ? readProviderWebhookEvent('paddle', options.webhookEvent) : null,
    snapshotStartedAtMs: options.snapshotStartedAtMs || Date.now(),
  });
  if (!result.applied) {
    if (result.reason === 'invalid_event_order_data') {
      throw new Error('Paddle webhook requires valid event_id and occurred_at.');
    }
    if (result.reason === 'already_applied_event') {
      // The first invocation may have committed state and failed while
      // completing the queue/trial side effects. Retrying repairs these.
      await refreshPremiumBillingReconciliationQueue(resolvedUid, payload.entitlement, {
        source: 'paddle_webhook_replay_repair',
      });
      if (trialEndsAt) {
        await markTrialUsedForUser(resolvedUid, {
          customerId,
          subscriptionId,
          priceId,
          billingInterval,
          trialEndsAt,
          trialStartedAt: startedAt,
          source: 'paddle_subscription_sync',
        });
      }
    }
    logger.info('paddle_subscription_state_ignored', { uid: resolvedUid, subscriptionId, reason: result.reason });
    return result;
  }

  await refreshPremiumBillingReconciliationQueue(resolvedUid, {
    ...payload.entitlement,
    accessPlan: payload.entitlement.active ? 'premium' : 'free',
    accessStatus,
    accessExpiresAt,
    currentPeriodEnd,
    trialEndsAt,
    startedAt,
    trialUsed,
    trialEligible: !trialUsed,
    checkoutMode: trialUsed ? 'paid_only' : 'trial',
    ...reconcileSchedule,
  }, { source: 'paddle_subscription_sync' });

  if (trialEndsAt) {
    await markTrialUsedForUser(resolvedUid, {
      customerId,
      subscriptionId: subscriptionId,
      priceId,
      billingInterval,
      trialEndsAt,
      trialStartedAt: startedAt,
      source: 'paddle_subscription_sync',
    });
  }
  return result;
}


async function fetchPaddleSubscriptionsForCustomer(customerId = '') {
  const normalizedCustomerId = String(customerId || '').trim();

  if (!normalizedCustomerId) {
    return [];
  }

  const subscriptions = await callPaddleApi(
    `/subscriptions?customer_id=${encodeURIComponent(normalizedCustomerId)}`
  );

  return Array.isArray(subscriptions) ? subscriptions : [];
}

async function reconcilePaddleBillingForUser(uid) {
  const snapshotStartedAtMs = Date.now();
  const billingProfileSnapshot = await billingProfileDocRef(uid).get();
  const paddleCustomerId = String(
    billingProfileSnapshot.get('paddleCustomerId') || ''
  ).trim();
  const { paddlePastDueGraceDays } = readPaddleConfig();

  if (!paddleCustomerId) {
    const result = await writeFreeBillingAccess(uid, { reason: 'missing_customer', snapshotStartedAtMs });

    return { status: result.applied ? 'missing_customer' : result.reason, subscription: null };
  }

  const subscriptions = await fetchPaddleSubscriptionsForCustomer(paddleCustomerId);
  const subscription = selectBestPaddleSubscription(subscriptions, {
    pastDueGraceDays: paddlePastDueGraceDays,
  });

  if (!subscription) {
    const result = await writeFreeBillingAccess(uid, {
      reason: 'no_subscription',
      paddleCustomerId,
      snapshotStartedAtMs,
    });

    return { status: result.applied ? 'no_subscription' : result.reason, subscription: null };
  }

  const subscriptionWithUid = {
    ...subscription,
    custom_data: {
      ...(subscription.custom_data || {}),
      firebaseUid: getPaddleSubscriptionUid(subscription) || uid,
    },
  };

  const syncResult = await syncPaddleSubscriptionToFirestore(subscriptionWithUid, { snapshotStartedAtMs });
  if (!syncResult?.applied) return { status: syncResult?.reason || 'ignored', subscription: null };
  await writeSubscriptionState(uid, {
    billingSyncStatus: 'synced',
    checkoutSessionStatus: 'subscription_synced',
    lastManualSyncAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { status: 'synced', subscription: subscriptionWithUid };
}

function applyCors(req, res, allowedOrigins = readPaddleConfig().allowedOrigins) {
  const requestOrigin = normalizeBillingOrigin(req.headers.origin || '');

  if (isBillingOriginAllowed(requestOrigin, allowedOrigins)) {
    res.set('Access-Control-Allow-Origin', requestOrigin);
    res.set('Vary', 'Origin');
  }

  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Max-Age', '3600');
}


function applyObservabilityCors(req, res) {
  const requestOrigin = normalizeSubmissionOrigin(req.headers.origin || '');

  if (requestOrigin && isObservabilityOriginAllowed(requestOrigin)) {
    res.set('Access-Control-Allow-Origin', requestOrigin);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Credentials', 'true');
  }

  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  res.set('Access-Control-Max-Age', '3600');
}

function assertAllowedObservabilityOrigin(req, res) {
  const requestOrigin = normalizeSubmissionOrigin(req.headers.origin || '');

  if (requestOrigin && !isObservabilityOriginAllowed(requestOrigin)) {
    res.status(403).json({
      error: 'This origin is not allowed for observability ingest.',
    });
    return false;
  }

  return true;
}

function assertAllowedPaddleRequestOrigin(req, res) {
  const requestOrigin = normalizeBillingOrigin(req.headers.origin || '');
  const { allowedOrigins } = readPaddleConfig();

  if (!Array.isArray(allowedOrigins) || allowedOrigins.length === 0) {
    res.status(503).json({ error: 'Billing origin policy is not configured yet.' });
    return false;
  }

  if (!requestOrigin || !isBillingOriginAllowed(requestOrigin, allowedOrigins)) {
    res.status(403).json({ error: 'This origin is not allowed for billing.' });
    return false;
  }

  return true;
}

async function readJsonBody(req) {
  if (!req.rawBody?.length) {
    return {};
  }

  try {
    return JSON.parse(req.rawBody.toString('utf8'));
  } catch {
    return {};
  }
}

async function readHttpJsonBody(req) {
  const rawBody = await readJsonBody(req);
  if (rawBody && typeof rawBody === 'object' && Object.keys(rawBody).length > 0) {
    return rawBody;
  }

  return req.body && typeof req.body === 'object' ? req.body : {};
}

async function authenticateHttpRequest(req) {
  const authorizationHeader = String(req.headers.authorization || '').trim();

  if (!authorizationHeader.toLowerCase().startsWith('bearer ')) {
    return null;
  }

  const idToken = authorizationHeader.slice(7).trim();

  if (!idToken) {
    return null;
  }

  try {
    return await admin.auth().verifyIdToken(idToken);
  } catch (error) {
    logger.warn('billing_http_auth_failed', { message: error?.message || '' });
    return null;
  }
}

function readAdminOriginPolicy() {
  return {
    allowedOrigins: parseAllowedOrigins(
      process.env.ADMIN_ALLOWED_ORIGINS ||
        process.env.PUBLIC_ALLOWED_ORIGINS ||
        process.env.PADDLE_ALLOWED_ORIGINS ||
        ''
    ),
    allowedOriginPatterns: parseAllowedOriginPatterns(
      process.env.ADMIN_ALLOWED_ORIGIN_PATTERNS ||
        process.env.PUBLIC_ALLOWED_ORIGIN_PATTERNS ||
        ''
    ),
  };
}

function applyAdminCors(req, res) {
  const { allowedOrigins, allowedOriginPatterns } = readAdminOriginPolicy();
  applySubmissionCors(req, res, allowedOrigins, allowedOriginPatterns);
}

function enforceAdminHttpGuards(req, res) {
  const { allowedOrigins, allowedOriginPatterns } = readAdminOriginPolicy();
  const requestOrigin = normalizeSubmissionOrigin(req.headers.origin || '');
  const hasOriginPolicy = allowedOrigins.length > 0 || allowedOriginPatterns.length > 0;

  if (req.method === 'OPTIONS') {
    if (!hasOriginPolicy || !isSubmissionOriginAllowed(requestOrigin, allowedOrigins, allowedOriginPatterns)) {
      res.status(403).json({ error: 'Origin not allowed.' });
      return false;
    }

    res.status(204).send('');
    return false;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return false;
  }

  if (!hasOriginPolicy) {
    res.status(503).json({ error: 'Admin origin policy is not configured yet.' });
    return false;
  }

  if (!isSubmissionOriginAllowed(requestOrigin, allowedOrigins, allowedOriginPatterns)) {
    res.status(403).json({ error: 'Origin not allowed.' });
    return false;
  }

  return true;
}

async function authenticateAdminRequest(req) {
  const authToken = await verifyBearerToken(req);
  return assertAdminToken(authToken);
}

function adminAuditCollectionRef() {
  return db.collection('adminAuditLogs');
}

function adminJobRunsCollectionRef() {
  return db.collection('adminJobRuns');
}

async function getQueryCount(query) {
  if (typeof query?.count === 'function') {
    const snapshot = await query.count().get();
    return Math.max(0, Number(snapshot.data()?.count || 0));
  }

  const snapshot = await query.get();
  return snapshot.size;
}

function buildRetentionExpiresAt(days = 90, nowMs = Date.now()) {
  const safeDays = Math.max(1, Number(days || 90));
  return admin.firestore.Timestamp.fromMillis(nowMs + safeDays * 24 * 60 * 60 * 1000);
}

function buildRetentionCutoff(days = 90, nowMs = Date.now()) {
  const safeDays = Math.max(1, Number(days || 90));
  return admin.firestore.Timestamp.fromMillis(nowMs - safeDays * 24 * 60 * 60 * 1000);
}

function sanitizeAdminJobFailureCause(value = '') {
  return String(value || '')
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [redacted]')
    .replace(/pdl_[A-Za-z0-9_-]+/gi, '[redacted]')
    .replace(/sk_[A-Za-z0-9_-]+/gi, '[redacted]')
    .replace(/api[_-]?key[=:]\s*[^\s,;]+/gi, 'api_key=[redacted]')
    .replace(/token[=:]\s*[^\s,;]+/gi, 'token=[redacted]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 220);
}

function getAdminJobErrorMessage(error, fallback = 'job_failed') {
  return sanitizeAdminJobFailureCause(
    error?.message || error?.code || error?.reasonCode || fallback
  ) || fallback;
}

function appendAdminJobFailureCause(summary = {}, error, details = {}) {
  if (!summary || typeof summary !== 'object') return;
  const cause = getAdminJobErrorMessage(error, details.fallback || 'job_failed');
  if (!Array.isArray(summary.failureCauses)) {
    summary.failureCauses = [];
  }
  if (cause && !summary.failureCauses.includes(cause)) {
    summary.failureCauses.push(cause);
  }

  const retryAtIso = String(details.retryAtIso || '').trim();
  if (retryAtIso) {
    summary.retryAtIso = retryAtIso;
  }

  const backoffMinutes = Number(details.backoffMinutes || 0);
  if (Number.isFinite(backoffMinutes) && backoffMinutes > 0) {
    summary.retryBackoffMinutes = Math.round(backoffMinutes);
  }
}

function buildAdminJobRunRemarks(result = {}) {
  const status = String(result.status || '').trim().toLowerCase();
  const failures = Number(result.failures || 0);
  const rawCauses = Array.isArray(result.failureCauses)
    ? result.failureCauses
    : result.error
      ? [result.error]
      : [];
  const causes = Array.from(new Set(
    rawCauses
      .map((entry) => sanitizeAdminJobFailureCause(entry))
      .filter(Boolean)
  )).slice(0, 3);

  if (status !== 'failed' && failures <= 0 && causes.length === 0) {
    return '';
  }

  const failurePrefix = failures > 1 ? `${failures} failures` : '1 failure';
  const causeText = causes.length ? causes.join('; ') : 'No failure cause was captured.';
  const retryAtIso = String(result.retryAtIso || '').trim();
  const retryBackoffMinutes = Number(result.retryBackoffMinutes || 0);
  const retryText = Number.isFinite(retryBackoffMinutes) && retryBackoffMinutes > 0
    ? ` Retry scheduled after ${retryBackoffMinutes} minutes.`
    : retryAtIso
      ? ` Retry scheduled at ${retryAtIso}.`
      : '';

  return sanitizeAdminJobFailureCause(`${failurePrefix}: ${causeText}.${retryText}`);
}

async function writeAdminAuditLog(adminContext, details = {}) {
  const payload = buildAdminAuditPayload({
    admin: adminContext,
    ...details,
  });

  await adminAuditCollectionRef().add({
    ...payload,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    expiresAt: buildRetentionExpiresAt(ADMIN_AUDIT_LOG_RETENTION_DAYS),
  });
}

function normalizeAdminJobType(value) {
  return String(value || '').trim();
}

function getAdminJobRunRetentionLimit(type) {
  const normalizedType = normalizeAdminJobType(type);
  return ADMIN_JOB_RUN_RETENTION_LIMIT_BY_TYPE[normalizedType] || ADMIN_JOB_RUN_DEFAULT_RETENTION_LIMIT;
}

async function writeAdminJobRun(adminContext, details = {}) {
  const payload = buildAdminJobRunPayload({
    admin: adminContext,
    ...details,
  });

  const now = admin.firestore.FieldValue.serverTimestamp();

  await adminJobRunsCollectionRef().add({
    ...payload,
    createdAt: now,
    completedAt: now,
  });

  await pruneAdminJobRuns(payload.type).catch((error) => {
    logger.warn('admin_job_runs_prune_failed', {
      type: payload.type || '',
      message: error?.message || '',
    });
  });
}

async function pruneAdminJobRuns(type = '') {
  const normalizedType = normalizeAdminJobType(type);
  const retentionLimit = getAdminJobRunRetentionLimit(normalizedType);
  const scanLimit = Math.max(retentionLimit + 1, retentionLimit * ADMIN_JOB_RUN_RETENTION_PRUNE_SCAN_MULTIPLIER);
  let query = adminJobRunsCollectionRef().orderBy('createdAt', 'desc');

  if (normalizedType) {
    query = adminJobRunsCollectionRef()
      .where('type', '==', normalizedType)
      .orderBy('createdAt', 'desc');
  }

  const snapshot = await query.limit(scanLimit).get();
  const staleDocs = snapshot.docs.slice(retentionLimit);

  if (!staleDocs.length) {
    return { deleted: 0, type: normalizedType, retentionLimit };
  }

  const batch = db.batch();
  staleDocs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();

  return { deleted: staleDocs.length, type: normalizedType, retentionLimit };
}

async function deleteStaleCollectionDocs({
  collectionRef,
  retentionDays,
  limit = SERVER_RETENTION_CLEANUP_BATCH_LIMIT,
  collectionName = 'collection',
} = {}) {
  if (!collectionRef || typeof collectionRef.where !== 'function') {
    return { collectionName, checked: 0, deleted: 0, hasMore: false };
  }

  const safeLimit = Math.min(
    Math.max(Number(limit || SERVER_RETENTION_CLEANUP_BATCH_LIMIT), 1),
    SERVER_RETENTION_CLEANUP_MAX_BATCH_LIMIT
  );
  const cutoff = buildRetentionCutoff(retentionDays);
  const snapshot = await collectionRef
    .where('createdAt', '<=', cutoff)
    .orderBy('createdAt', 'asc')
    .limit(safeLimit)
    .get();

  if (snapshot.empty) {
    return { collectionName, checked: 0, deleted: 0, hasMore: false };
  }

  const batch = db.batch();
  snapshot.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();

  return {
    collectionName,
    checked: snapshot.size,
    deleted: snapshot.size,
    hasMore: snapshot.size >= safeLimit,
  };
}

async function runServerRetentionCleanup({ limit = SERVER_RETENTION_CLEANUP_BATCH_LIMIT } = {}) {
  const startedAtMs = Date.now();
  const [adminAuditLogs, paddleWebhookEvents, revenueCatWebhookEvents, foodScanReservations] = await Promise.all([
    deleteStaleCollectionDocs({
      collectionRef: adminAuditCollectionRef(),
      collectionName: 'adminAuditLogs',
      retentionDays: ADMIN_AUDIT_LOG_RETENTION_DAYS,
      limit,
    }),
    deleteStaleCollectionDocs({
      collectionRef: db.collection('paddle_webhook_events'),
      collectionName: 'paddle_webhook_events',
      retentionDays: PADDLE_WEBHOOK_EVENT_RETENTION_DAYS,
      limit,
    }),
    deleteStaleCollectionDocs({
      collectionRef: db.collection('revenuecat_webhook_events'),
      collectionName: 'revenuecat_webhook_events',
      retentionDays: REVENUECAT_WEBHOOK_EVENT_RETENTION_DAYS,
      limit,
    }),
    deleteStaleCollectionDocs({
      collectionRef: db.collection(FOOD_SCAN_RESERVATIONS_COLLECTION),
      collectionName: FOOD_SCAN_RESERVATIONS_COLLECTION,
      retentionDays: FOOD_SCAN_RESERVATION_RETENTION_DAYS,
      limit,
    }),
  ]);

  const completedAtMs = Date.now();
  return {
    status: 'completed',
    adminAuditLogs,
    paddleWebhookEvents,
    revenueCatWebhookEvents,
    foodScanReservations,
    deleted: Number(adminAuditLogs.deleted || 0)
      + Number(paddleWebhookEvents.deleted || 0)
      + Number(revenueCatWebhookEvents.deleted || 0)
      + Number(foodScanReservations.deleted || 0),
    hasMore: Boolean(adminAuditLogs.hasMore || paddleWebhookEvents.hasMore || revenueCatWebhookEvents.hasMore || foodScanReservations.hasMore),
    retentionDays: {
      adminAuditLogs: ADMIN_AUDIT_LOG_RETENTION_DAYS,
      paddleWebhookEvents: PADDLE_WEBHOOK_EVENT_RETENTION_DAYS,
      revenueCatWebhookEvents: REVENUECAT_WEBHOOK_EVENT_RETENTION_DAYS,
      foodScanReservations: FOOD_SCAN_RESERVATION_RETENTION_DAYS,
    },
    durationMs: completedAtMs - startedAtMs,
    completedAt: new Date(completedAtMs).toISOString(),
  };
}


async function getLatestAdminJobRun(type = '') {
  const normalizedType = normalizeAdminJobType(type);

  if (!normalizedType) {
    return null;
  }

  const snapshot = await adminJobRunsCollectionRef()
    .where('type', '==', normalizedType)
    .orderBy('createdAt', 'desc')
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  return serializeAdminJobRun(snapshot.docs[0]);
}

function buildJobOverviewStatus({ running = false, latestRun = null, fallbackFailures = 0 } = {}) {
  if (running) return 'running';

  const failures = Number(latestRun?.resultSummary?.failures ?? fallbackFailures ?? 0);
  const latestStatus = String(latestRun?.status || '').trim().toLowerCase();

  if (latestStatus === 'failed' || failures > 0) return 'warning';
  return 'ready';
}

function buildLatestJobOverviewFields({ running = false, latestRun = null, fallbackFailures = 0 } = {}) {
  const failures = Number(latestRun?.resultSummary?.failures ?? fallbackFailures ?? 0);

  return {
    status: buildJobOverviewStatus({ running, latestRun, fallbackFailures }),
    lastRunAt: latestRun?.completedAt || latestRun?.createdAt || '',
    lastRunStatus: latestRun?.status || '',
    lastRunMode: latestRun?.mode || '',
    failures: Number.isFinite(failures) ? failures : 0,
  };
}

function getPaddleBillingHealthState() {
  const monthlyPriceId = String(
    process.env.PADDLE_PREMIUM_MONTHLY_PRICE_ID ||
      process.env.VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID ||
      ''
  ).trim();
  const annualPriceId = String(
    process.env.PADDLE_PREMIUM_ANNUAL_PRICE_ID ||
      process.env.VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID ||
      ''
  ).trim();

  return monthlyPriceId && annualPriceId ? 'enabled' : 'offline';
}

function getFirebaseProjectId() {
  return String(
    process.env.GCLOUD_PROJECT ||
      process.env.GCP_PROJECT ||
      process.env.FIREBASE_CONFIG_PROJECT_ID ||
      ''
  ).trim();
}


const ADMIN_METRICS_CACHE_TTL_MS = 5 * 60 * 1000;
const ADMIN_METRICS_MAX_TREND_DAYS = 90;
const ADMIN_METRICS_SNAPSHOT_SCHEMA_VERSION = 6;
const ADMIN_ACTIVE_USER_WINDOW_DAYS = 7;


function adminDashboardSnapshotRef() {
  return db.doc('adminDashboardSnapshots/current');
}

function adminMetricsDailyCollectionRef() {
  return db.collection('adminMetricsDaily');
}

function adminMetricsDailyRef(dayKey) {
  return adminMetricsDailyCollectionRef().doc(String(dayKey || '').trim());
}

function buildEmptyDailyMovement(dayKey) {
  return {
    label: dayKey,
    dayKey,
    newUsers: 0,
    newFreeUsers: 0,
    premiumStarts: 0,
    premiumEnds: 0,
  };
}

function normalizeDailyMovementPoint(dayKey, data = {}) {
  const movement = data?.movement && typeof data.movement === 'object'
    ? data.movement
    : data;

  return {
    label: dayKey,
    dayKey,
    newUsers: Math.max(0, Number(movement?.newUsers || 0)),
    newFreeUsers: Math.max(0, Number(movement?.newFreeUsers || 0)),
    premiumStarts: Math.max(0, Number(movement?.premiumStarts || 0)),
    premiumEnds: Math.max(0, Number(movement?.premiumEnds || 0)),
  };
}

function padDatePart(value) {
  return String(value).padStart(2, '0');
}

function formatDayKey(date) {
  const utcDate = new Date(date);
  return `${utcDate.getUTCFullYear()}-${padDatePart(utcDate.getUTCMonth() + 1)}-${padDatePart(utcDate.getUTCDate())}`;
}

function parseDayKey(value) {
  const rawValue = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawValue)) {
    return null;
  }

  const date = new Date(`${rawValue}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + Number(days || 0));
  return next;
}

function enumerateDayKeys(startDayKey, endDayKey, maxDays = ADMIN_METRICS_MAX_TREND_DAYS) {
  const startDate = parseDayKey(startDayKey);
  const endDate = parseDayKey(endDayKey);

  if (!startDate || !endDate || startDate > endDate) {
    return [];
  }

  const days = [];
  let cursor = startDate;

  while (cursor <= endDate && days.length < maxDays) {
    days.push(formatDayKey(cursor));
    cursor = addDays(cursor, 1);
  }

  return days;
}

function resolveAdminMetricRange(body = {}) {
  const todayKey = formatDayKey(new Date());
  const requestedStart = parseDayKey(body?.startDate);
  const requestedEnd = parseDayKey(body?.endDate);

  if (requestedStart && requestedEnd && requestedStart <= requestedEnd) {
    const dayKeys = enumerateDayKeys(formatDayKey(requestedStart), formatDayKey(requestedEnd));
    return {
      rangeKey: 'custom',
      startDate: dayKeys[0] || todayKey,
      endDate: dayKeys[dayKeys.length - 1] || todayKey,
      dayKeys: dayKeys.length ? dayKeys : [todayKey],
    };
  }

  const endDate = parseDayKey(todayKey);
  const startDate = addDays(endDate, -6);
  const dayKeys = enumerateDayKeys(formatDayKey(startDate), todayKey, 7);

  return {
    rangeKey: '7',
    startDate: dayKeys[0] || todayKey,
    endDate: todayKey,
    dayKeys: dayKeys.length ? dayKeys : [todayKey],
  };
}

function timestampToMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return Number(value.toMillis()) || 0;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value;
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function isSnapshotFresh(snapshot, nowMs = Date.now()) {
  if (!snapshot.exists) return false;
  if (Number(snapshot.get('schemaVersion') || 0) !== ADMIN_METRICS_SNAPSHOT_SCHEMA_VERSION) return false;
  const updatedAtMs = timestampToMillis(snapshot.get('updatedAt'));
  return updatedAtMs > 0 && nowMs - updatedAtMs < ADMIN_METRICS_CACHE_TTL_MS;
}

function isPremiumEntitlementData(data = {}, options = {}) {
  return isEntitlementCurrentlyActive(data, options);
}

function timestampFromMillisOrNull(ms) {
  return Number.isFinite(ms) && ms > 0
    ? admin.firestore.Timestamp.fromMillis(ms)
    : null;
}

function buildPremiumBillingReconcileSchedule({
  active = false,
  status = '',
  currentPeriodEnd = null,
  trialEndsAt = null,
  accessExpiresAt = null,
  pastDueGraceDays = 14,
  nowMs = Date.now(),
} = {}) {
  if (!active) {
    return {
      nextReconcileAt: null,
      reconcileReason: 'free_no_reconcile',
    };
  }

  const normalizedStatus = String(status || '').trim().toLowerCase();
  const currentPeriodEndMs = timestampToMillis(currentPeriodEnd);
  const trialEndsAtMs = timestampToMillis(trialEndsAt);
  const accessExpiresAtMs = timestampToMillis(accessExpiresAt) || trialEndsAtMs || currentPeriodEndMs;
  const lookaheadMs = PREMIUM_BILLING_RECONCILIATION_LOOKAHEAD_HOURS * 60 * 60 * 1000;

  if (normalizedStatus === 'trialing') {
    if (trialEndsAtMs > 0) {
      return {
        nextReconcileAt: timestampFromMillisOrNull(Math.max(nowMs, trialEndsAtMs - lookaheadMs)),
        reconcileReason: 'trial_near_end',
      };
    }

    return {
      nextReconcileAt: timestampFromMillisOrNull(nowMs),
      reconcileReason: 'trial_missing_end',
    };
  }

  if (normalizedStatus === 'past_due') {
    if (currentPeriodEndMs > 0) {
      const graceMs = normalizePastDueGraceDays(pastDueGraceDays) * 24 * 60 * 60 * 1000;
      return {
        nextReconcileAt: timestampFromMillisOrNull(Math.max(nowMs, currentPeriodEndMs + graceMs)),
        reconcileReason: 'past_due_grace_end',
      };
    }

    return {
      nextReconcileAt: timestampFromMillisOrNull(nowMs),
      reconcileReason: 'past_due_missing_period_end',
    };
  }

  if (accessExpiresAtMs > 0) {
    return {
      nextReconcileAt: timestampFromMillisOrNull(Math.max(nowMs, accessExpiresAtMs - lookaheadMs)),
      reconcileReason: accessExpiresAtMs <= nowMs ? 'access_expired' : 'access_near_expiry',
    };
  }

  return {
    nextReconcileAt: timestampFromMillisOrNull(nowMs),
    reconcileReason: 'premium_missing_expiry',
  };
}


function buildPremiumBillingQueuePayload(uid, billingState = {}, options = {}) {
  const safeUid = String(uid || '').trim();
  const schedule = billingState.nextReconcileAt !== undefined
    ? {
        nextReconcileAt: billingState.nextReconcileAt || null,
        reconcileReason: String(billingState.reconcileReason || '').trim() || 'scheduled_reconcile',
      }
    : buildPremiumBillingReconcileSchedule({
        active: Boolean(billingState.active),
        status: billingState.accessStatus || billingState.status || '',
        currentPeriodEnd: billingState.currentPeriodEnd || null,
        trialEndsAt: billingState.trialEndsAt || null,
        accessExpiresAt: billingState.accessExpiresAt || null,
        pastDueGraceDays: billingState.pastDueGraceDays,
      });
  const policy = getPremiumReconciliationPolicy(billingState);
  const nextRunAt = policy.shouldSchedulePaddle ? schedule.nextReconcileAt || null : null;
  const eligible = Boolean(nextRunAt);

  return {
    uid: safeUid,
    ownerUid: safeUid,
    eligible,
    nextRunAt,
    nextReconcileAt: nextRunAt,
    reconcileReason: policy.reason || schedule.reconcileReason || 'scheduled_reconcile',
    provider: policy.provider,
    active: Boolean(billingState.active),
    plan: billingState.plan || billingState.accessPlan || 'free',
    billingStatus: billingState.status || billingState.accessStatus || 'free',
    queueStatus: eligible ? 'scheduled' : 'disabled',
    accessPlan: billingState.accessPlan || billingState.plan || 'free',
    accessStatus: billingState.accessStatus || billingState.status || 'free',
    accessExpiresAt: billingState.accessExpiresAt || null,
    currentPeriodEnd: billingState.currentPeriodEnd || null,
    trialEndsAt: billingState.trialEndsAt || null,
    paddleCustomerId: String(billingState.paddleCustomerId || '').trim() || null,
    paddleSubscriptionId: String(billingState.paddleSubscriptionId || '').trim() || null,
    paddlePriceId: String(billingState.paddlePriceId || '').trim() || null,
    billingInterval: billingState.billingInterval || null,
    trialUsed: Boolean(billingState.trialUsed),
    trialEligible: billingState.trialEligible === true,
    source: String(options.source || 'billing_state').trim(),
    schemaVersion: 1,
  };
}

async function refreshPremiumBillingReconciliationQueue(uid, billingState = {}, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return;

  // Triggers can arrive out of order; derive the queue from the canonical
  // entitlement in the same transaction that writes the queue.
  await db.runTransaction(async (transaction) => {
    const entitlementSnapshot = await transaction.get(entitlementDocRef(safeUid));
    const currentState = entitlementSnapshot.exists ? entitlementSnapshot.data() || {} : billingState;
    const payload = buildPremiumBillingQueuePayload(safeUid, currentState, options);
    transaction.set(premiumBillingReconciliationQueueRef(safeUid), {
      ...payload,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  });
}

async function getPremiumUserCountForMetrics() {
  const query = db.collectionGroup('entitlements')
    .where('active', '==', true)
    .where('plan', '==', 'premium');

  return getQueryCount(query);
}

function getRecentWindowStartMs(days = ADMIN_ACTIVE_USER_WINDOW_DAYS) {
  return Date.now() - Math.max(1, Number(days || ADMIN_ACTIVE_USER_WINDOW_DAYS)) * 24 * 60 * 60 * 1000;
}

async function getAdminUserProfileMetrics() {
  const recentStart = admin.firestore.Timestamp.fromMillis(getRecentWindowStartMs(ADMIN_ACTIVE_USER_WINDOW_DAYS));
  const usersRef = db.collection('users');
  const [totalUsers, onboardedUsers, newUsers7d, activeUsers] = await Promise.all([
    getQueryCount(usersRef),
    getQueryCount(usersRef.where('onboardingCompleted', '==', true)),
    getQueryCount(usersRef.where('createdAt', '>=', recentStart)),
    getQueryCount(usersRef.where('lastActiveAt', '>=', recentStart)),
  ]);

  return {
    totalUsers,
    onboardedUsers,
    newUsers7d,
    activeUsers,
  };
}

function clampPercent(value = 0) {
  return Math.max(0, Math.min(Number(value || 0), 100));
}

function buildAdminMetricsSummary({
  totalUsers = 0,
  premiumUsers = 0,
  activeUsers = 0,
  onboardedUsers = 0,
  newUsers7d = 0,
} = {}) {
  const safeTotalUsers = Math.max(0, Number(totalUsers || 0));
  const safePremiumUsers = Math.max(0, Number(premiumUsers || 0));
  const safeFreeUsers = Math.max(0, safeTotalUsers - safePremiumUsers);
  const safeActiveUsers = Math.max(0, Number(activeUsers || 0));
  const safeOnboardedUsers = Math.max(0, Number(onboardedUsers || 0));
  const safeNewUsers7d = Math.max(0, Number(newUsers7d || 0));
  const conversionRate = safeTotalUsers ? Number(clampPercent((safePremiumUsers / safeTotalUsers) * 100).toFixed(1)) : 0;
  const activationRate = safeTotalUsers ? Number(clampPercent((safeOnboardedUsers / safeTotalUsers) * 100).toFixed(1)) : 0;
  const activeRate = safeTotalUsers ? Number(clampPercent((safeActiveUsers / safeTotalUsers) * 100).toFixed(1)) : 0;

  return {
    totalUsers: safeTotalUsers,
    premiumUsers: safePremiumUsers,
    freeUsers: safeFreeUsers,
    activeUsers: safeActiveUsers,
    onboardedUsers: safeOnboardedUsers,
    newUsers7d: safeNewUsers7d,
    conversionRate,
    activationRate,
    activeRate,
    averageSessionMinutes: 0,
    averageTimeSpentMinutes: 0,
    averageActiveUsers: safeActiveUsers,
    averageConversionRate: conversionRate,
  };
}

function normalizeCachedAdminMetrics(data = {}) {
  return buildAdminMetricsSummary(data.summary || data.metrics?.summary || data);
}

function buildAdminMetricSources() {
  return {
    totalUsers: 'admin_metrics_aggregate_firestore_users',
    premiumUsers: 'admin_metrics_aggregate_premium_entitlements',
    activeUsers: 'firestore_users_last_active_at_count_last_7_days',
    newUsers7d: 'admin_metrics_daily_new_users_last_7_days',
    activationRate: 'admin_metrics_aggregate_onboarding_completed_over_total_users',
    conversionRate: 'admin_metrics_aggregate_premium_users_over_total_users',
    dailyMovement: 'admin_metrics_daily_movement_aggregates',
  };
}

function getAdminSnapshotSchema(data = {}) {
  return Number(data?.schemaVersion || 0);
}

async function readActiveUsers7dCount() {
  const recentStartAt = admin.firestore.Timestamp.fromMillis(
    getRecentWindowStartMs(ADMIN_ACTIVE_USER_WINDOW_DAYS)
  );
  const query = db.collection('users').where('lastActiveAt', '>=', recentStartAt);

  try {
    if (typeof query.count === 'function') {
      const aggregateSnap = await query.count().get();
      return Math.max(0, Number(aggregateSnap.data()?.count || 0));
    }
  } catch (error) {
    logger.warn('admin_active_user_count_aggregation_failed', {
      message: error?.message || '',
      code: error?.code || '',
    });
  }

  const fallbackSnap = await query.select().get();
  return fallbackSnap.size;
}

async function readDailyMovementPoints(dayKeys = []) {
  const refs = dayKeys.map((dayKey) => adminMetricsDailyRef(dayKey));

  if (!refs.length) {
    return [];
  }

  const snapshots = await db.getAll(...refs);
  return snapshots.map((snapshot, index) => {
    const dayKey = dayKeys[index];
    return snapshot.exists
      ? normalizeDailyMovementPoint(dayKey, snapshot.data() || {})
      : buildEmptyDailyMovement(dayKey);
  });
}

async function readNewUsers7dFromDailyAggregates() {
  const range = resolveAdminMetricRange({});
  const points = await readDailyMovementPoints(range.dayKeys);
  return points.reduce((sum, point) => sum + Number(point.newUsers || 0), 0);
}

function mergeDynamicAdminSummary(baseSummary = {}, dynamicSummary = {}) {
  return buildAdminMetricsSummary({
    ...baseSummary,
    ...dynamicSummary,
  });
}

async function refreshDynamicAdminSummary(baseSummary = {}) {
  const [activeUsers, newUsers7d] = await Promise.all([
    readActiveUsers7dCount(),
    readNewUsers7dFromDailyAggregates(),
  ]);

  return mergeDynamicAdminSummary(baseSummary, { activeUsers, newUsers7d });
}

async function computeAndPersistAdminMetricsSnapshot() {
  const [profileMetrics, premiumUsers] = await Promise.all([
    getAdminUserProfileMetrics(),
    getPremiumUserCountForMetrics(),
  ]);
  const baseSummary = buildAdminMetricsSummary({
    totalUsers: profileMetrics.totalUsers,
    premiumUsers,
    activeUsers: profileMetrics.activeUsers,
    onboardedUsers: profileMetrics.onboardedUsers,
    newUsers7d: profileMetrics.newUsers7d,
  });
  const todayKey = formatDayKey(new Date());
  const range = enumerateDayKeys(addDaysToDayKeyServer(todayKey, -ADMIN_METRICS_MAX_TREND_DAYS + 1), todayKey, ADMIN_METRICS_MAX_TREND_DAYS);
  const movementPoints = await buildAdminDailyMovementPoints(range);
  const sources = buildAdminMetricSources();
  const payload = {
    summary: baseSummary,
    sources,
    source: 'admin_metrics_aggregate_rebuild',
    schemaVersion: ADMIN_METRICS_SNAPSHOT_SCHEMA_VERSION,
    generatedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  const batch = db.batch();
  batch.set(adminDashboardSnapshotRef(), payload, { merge: true });

  movementPoints.forEach((point) => {
    batch.set(
      adminMetricsDailyRef(point.dayKey),
      {
        dayKey: point.dayKey,
        movement: {
          newUsers: point.newUsers,
          newFreeUsers: point.newFreeUsers,
          premiumStarts: point.premiumStarts,
          premiumEnds: point.premiumEnds,
        },
        schemaVersion: ADMIN_METRICS_SNAPSHOT_SCHEMA_VERSION,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  });

  await batch.commit();

  return refreshDynamicAdminSummary(baseSummary);
}

async function getAdminMetricsSummary(options = {}) {
  const forceRebuild = Boolean(options.forceRebuild);
  const snapshot = await adminDashboardSnapshotRef().get();
  const data = snapshot.exists ? snapshot.data() || {} : {};
  const hasCurrentSchema = snapshot.exists && getAdminSnapshotSchema(data) === ADMIN_METRICS_SNAPSHOT_SCHEMA_VERSION;

  if (!hasCurrentSchema || forceRebuild) {
    return computeAndPersistAdminMetricsSnapshot();
  }

  return refreshDynamicAdminSummary(normalizeCachedAdminMetrics(data));
}

function buildMetricSeries(points = [], key) {
  return points.map((point) => ({
    label: point.label,
    dayKey: point.dayKey,
    value: Number(point[key] || 0),
  }));
}

function getDayKeyFromTimestampValue(value) {
  const millis = timestampToMillis(value);
  return millis > 0 ? formatDayKey(new Date(millis)) : '';
}

function getPremiumStartDayKey(data = {}) {
  return getDayKeyFromTimestampValue(
    data.startedAt ||
      data.subscriptionStartedAt ||
      data.createdAt
  );
}

function getPremiumEndDayKey(data = {}) {
  const status = String(data.status || '').trim().toLowerCase();
  const plan = String(data.plan || '').trim().toLowerCase();
  const endedStatus = ['canceled', 'cancelled', 'inactive', 'expired', 'paused'].includes(status) ||
    data.active === false ||
    plan === 'free';

  if (!endedStatus || isPremiumEntitlementData(data)) {
    return '';
  }

  return getDayKeyFromTimestampValue(
    data.endedAt ||
      data.canceledAt ||
      data.cancelledAt ||
      data.expiredAt ||
      data.expiresAt ||
      data.currentPeriodEnd ||
      data.updatedAt
  );
}

async function buildAdminDailyMovementPoints(dayKeys = []) {
  const normalizedDayKeys = Array.isArray(dayKeys) && dayKeys.length
    ? dayKeys.slice(0, ADMIN_METRICS_MAX_TREND_DAYS)
    : resolveAdminMetricRange({}).dayKeys;

  return readDailyMovementPoints(normalizedDayKeys);
}

function buildAdminTrendPayloadFromPoints(points = [], range = {}) {
  const totalNewUsers = points.reduce((sum, point) => sum + Number(point.newUsers || 0), 0);
  const totalNewFreeUsers = points.reduce((sum, point) => sum + Number(point.newFreeUsers || 0), 0);
  const totalPremiumStarts = points.reduce((sum, point) => sum + Number(point.premiumStarts || 0), 0);
  const totalPremiumEnds = points.reduce((sum, point) => sum + Number(point.premiumEnds || 0), 0);
  const denominator = points.length || 1;

  return {
    range: {
      rangeKey: range.rangeKey || '7',
      startDate: range.startDate || points[0]?.dayKey || formatDayKey(new Date()),
      endDate: range.endDate || points[points.length - 1]?.dayKey || formatDayKey(new Date()),
      dayCount: points.length,
    },
    summary: {
      averageSessionMinutes: 0,
      averageTimeSpentMinutes: 0,
      rangeNewUsers: totalNewUsers,
      rangeNewFreeUsers: totalNewFreeUsers,
      rangePremiumStarts: totalPremiumStarts,
      rangePremiumEnds: totalPremiumEnds,
      averageDailyNewUsers: Number((totalNewUsers / denominator).toFixed(1)),
      averageDailyNewFreeUsers: Number((totalNewFreeUsers / denominator).toFixed(1)),
      averageDailyPremiumStarts: Number((totalPremiumStarts / denominator).toFixed(1)),
      averageDailyPremiumEnds: Number((totalPremiumEnds / denominator).toFixed(1)),
    },
    trends: {
      newUsers: {
        [range.rangeKey || '7']: buildMetricSeries(points, 'newUsers'),
      },
      newFreeUsers: {
        [range.rangeKey || '7']: buildMetricSeries(points, 'newFreeUsers'),
      },
      premiumStarts: {
        [range.rangeKey || '7']: buildMetricSeries(points, 'premiumStarts'),
      },
      premiumEnds: {
        [range.rangeKey || '7']: buildMetricSeries(points, 'premiumEnds'),
      },
    },
  };
}

async function getAdminMetricsTrends(range = {}) {
  const dayKeys = Array.isArray(range.dayKeys) && range.dayKeys.length
    ? range.dayKeys.slice(0, ADMIN_METRICS_MAX_TREND_DAYS)
    : resolveAdminMetricRange({}).dayKeys;
  const points = await readDailyMovementPoints(dayKeys);

  return buildAdminTrendPayloadFromPoints(points, {
    ...range,
    startDate: dayKeys[0],
    endDate: dayKeys[dayKeys.length - 1],
  });
}



const AUTO_LOG_JOB_TYPE = 'auto_backfill';
const AUTO_LOG_JOB_LOCK_ID = 'autoBackfill';
const AUTO_LOG_JOB_LOCK_TTL_MS = 15 * 60 * 1000;
const AUTO_LOG_JOB_DEFAULT_USER_LIMIT = 50;
const AUTO_LOG_JOB_DEFAULT_WRITE_LIMIT = 100;
const AUTO_LOG_JOB_SCHEDULE = 'every 30 minutes';
const AUTO_LOG_SCHEDULE_BATCH_LIMIT = 250;
const AUTO_LOG_SCHEDULE_LOOKAHEAD_DAYS = 45;
const AUTO_LOG_SCHEDULE_DEFAULT_MINUTE = 15;

function autoLogBackfillStateRef(uid) {
  return db.collection('autoLogBackfillState').doc(String(uid || '').trim());
}

function autoLogBackfillLockRef() {
  return db.collection('adminJobLocks').doc(AUTO_LOG_JOB_LOCK_ID);
}

function autoLogBackfillPreviewRef() {
  return db.collection('adminJobPreviews').doc(AUTO_LOG_JOB_LOCK_ID);
}


function autoLogScheduleDocId(uid, templateId) {
  return `${String(uid || '').trim()}__${String(templateId || '').trim()}`
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 220);
}

function autoLogScheduleRef(uid, templateId) {
  return db.collection('autoLogSchedules').doc(autoLogScheduleDocId(uid, templateId));
}

function autoLogSchedulesCollectionRef() {
  return db.collection('autoLogSchedules');
}

function normalizeText(value = '', fallback = '') {
  return String(value ?? fallback).trim();
}

function sanitizeFoodImageForServer(value = null) {
  if (!value || typeof value !== 'object') return null;
  const source = normalizeText(value.source || '');
  const storagePath = normalizeText(value.storagePath || '').slice(0, 500);
  const contentType = normalizeText(value.contentType || '').slice(0, 32);
  const allowedContentTypes = new Set(['image/webp', 'image/jpeg']);

  if (source !== 'uploaded' || !storagePath.startsWith('meal_images/')) {
    return null;
  }

  const width = Math.min(4096, Math.max(0, Math.round(Number(value.width || 0))));
  const height = Math.min(4096, Math.max(0, Math.round(Number(value.height || 0))));
  const sizeBytes = Math.min(250 * 1024, Math.max(0, Math.round(Number(value.sizeBytes || 0))));

  return {
    source: 'uploaded',
    storagePath,
    contentType: allowedContentTypes.has(contentType) ? contentType : 'image/webp',
    width,
    height,
    sizeBytes,
  };
}

function roundMacroValue(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 100) / 100 : 0;
}

function clampNonNegativeNumber(value) {
  return Math.max(roundMacroValue(value), 0);
}

function normalizeIsoDayKey(value = '') {
  const normalized = normalizeText(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : '';
}

function normalizeRecurringDaysOfWeek(value) {
  if (!Array.isArray(value)) {
    return [0, 1, 2, 3, 4, 5, 6];
  }

  return Array.from(new Set(value.map(Number).filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))).sort((a, b) => a - b);
}

function normalizeRecurringLogForServer(value = {}) {
  const isInfinite = value?.isInfinite !== false;
  const timingMode = value?.timingMode === 'custom_time' ? 'custom_time' : 'category_default';
  const scheduledMinute = Number(value?.scheduledMinuteOfDay);

  return {
    enabled: Boolean(value?.enabled),
    isInfinite,
    startDate: normalizeIsoDayKey(value?.startDate),
    endDate: isInfinite ? '' : normalizeIsoDayKey(value?.endDate),
    daysOfWeek: normalizeRecurringDaysOfWeek(value?.daysOfWeek),
    timingMode,
    scheduledMinuteOfDay: timingMode === 'custom_time' && Number.isInteger(scheduledMinute) && scheduledMinute >= 0 && scheduledMinute <= 1439
      ? scheduledMinute
      : null,
  };
}

function normalizeTemplateForServer(id, data = {}) {
  const recurringLog = normalizeRecurringLogForServer(data.recurringLog || {});

  if (!id || !recurringLog.enabled) {
    return null;
  }

  return {
    id,
    name: normalizeText(data.name || 'Meal', 'Meal').slice(0, 80) || 'Meal',
    category: normalizeText(data.category || 'uncategorized', 'uncategorized').slice(0, 40) || 'uncategorized',
    favorite: Boolean(data.favorite),
    foodIconId: sanitizeFoodImageForServer(data.foodImage) ? '' : normalizeText(data.foodIconId || '').slice(0, 80),
    foodImage: sanitizeFoodImageForServer(data.foodImage),
    description: normalizeText(data.description || '').slice(0, 2000),
    defaultServings: Math.max(roundMacroValue(data.defaultServings || 1), 0),
    proteinG: clampNonNegativeNumber(data.proteinG),
    carbsG: clampNonNegativeNumber(data.carbsG),
    fatG: clampNonNegativeNumber(data.fatG),
    kcal: clampNonNegativeNumber(data.kcal),
    recurringLog,
  };
}

function getWeekdayFromDayKey(dayKey) {
  const safeDayKey = normalizeIsoDayKey(dayKey);
  if (!safeDayKey) return -1;
  const date = new Date(`${safeDayKey}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? -1 : date.getUTCDay();
}

function isTemplateDueOnDayServer(template, dayKey) {
  const safeDayKey = normalizeIsoDayKey(dayKey);
  const recurringLog = template?.recurringLog || {};

  if (!template || !safeDayKey || !recurringLog.enabled) return false;
  if (!recurringLog.startDate || safeDayKey < recurringLog.startDate) return false;
  if (!recurringLog.isInfinite && recurringLog.endDate && safeDayKey > recurringLog.endDate) return false;

  return Array.isArray(recurringLog.daysOfWeek) && recurringLog.daysOfWeek.includes(getWeekdayFromDayKey(safeDayKey));
}

function buildAutoLogSlotKeyServer(templateId, dayKey) {
  const safeTemplateId = normalizeText(templateId);
  const safeDayKey = normalizeIsoDayKey(dayKey);
  return safeTemplateId && safeDayKey ? `${safeTemplateId}__${safeDayKey}` : '';
}

function resolveScheduledMinuteOfDayServer(template = {}) {
  const recurringLog = template.recurringLog || {};
  if (recurringLog.timingMode === 'custom_time' && Number.isInteger(recurringLog.scheduledMinuteOfDay)) {
    return recurringLog.scheduledMinuteOfDay;
  }

  const category = normalizeText(template.category).toLowerCase();
  if (category === 'breakfast') return 8 * 60;
  if (category === 'lunch') return 13 * 60;
  if (category === 'dinner') return 19 * 60;
  if (category === 'snack') return 16 * 60;
  return 12 * 60;
}

function buildAutoLoggedAtServer(dayKey, template = {}) {
  const safeDayKey = normalizeIsoDayKey(dayKey) || formatDayKey(new Date());
  const minuteOfDay = resolveScheduledMinuteOfDayServer(template);
  const hours = Math.floor(minuteOfDay / 60);
  const minutes = minuteOfDay % 60;
  const date = new Date(Date.UTC(
    Number(safeDayKey.slice(0, 4)),
    Number(safeDayKey.slice(5, 7)) - 1,
    Number(safeDayKey.slice(8, 10)),
    hours,
    minutes,
    0,
    0
  ));
  return Number.isNaN(date.getTime()) ? new Date() : admin.firestore.Timestamp.fromDate(date);
}

function buildTemplateSnapshotForServer(template = {}) {
  return {
    name: template.name,
    category: template.category,
    favorite: Boolean(template.favorite),
    foodIconId: template.foodImage ? '' : template.foodIconId || '',
    foodImage: template.foodImage || null,
    description: template.description || '',
    defaultServings: Number(template.defaultServings || 1),
    proteinG: Number(template.proteinG || 0),
    carbsG: Number(template.carbsG || 0),
    fatG: Number(template.fatG || 0),
    kcal: Number(template.kcal || 0),
    recurringLog: template.recurringLog || {},
  };
}

function buildAutoLogEntryForServer(template, dayKey, slotKey) {
  const servings = Math.max(Number(template.defaultServings || 1), 0);
  const loggedAt = buildAutoLoggedAtServer(dayKey, template);

  return {
    templateId: template.id,
    templateName: template.name || 'Meal',
    category: template.category || 'uncategorized',
    foodIconId: template.foodImage ? '' : template.foodIconId || '',
    foodImage: template.foodImage || null,
    description: template.description || '',
    servings,
    proteinG: roundMacroValue(Number(template.proteinG || 0) * servings),
    carbsG: roundMacroValue(Number(template.carbsG || 0) * servings),
    fatG: roundMacroValue(Number(template.fatG || 0) * servings),
    kcal: roundMacroValue(Number(template.kcal || 0) * servings),
    source: 'auto_log',
    autoLogSlotKey: slotKey,
    autoLoggedForDayKey: dayKey,
    loggedAt,
    templateSnapshot: buildTemplateSnapshotForServer(template),
    writeScope: 'daily_log_entry',
    schemaVersion: 1,
  };
}

function getEntryTotalsForServer(entry = {}) {
  return {
    proteinG: clampNonNegativeNumber(entry.proteinG),
    carbsG: clampNonNegativeNumber(entry.carbsG),
    fatG: clampNonNegativeNumber(entry.fatG),
    kcal: clampNonNegativeNumber(entry.kcal),
  };
}

function mergeTotalsForServer(base = {}, delta = {}) {
  return {
    proteinG: clampNonNegativeNumber(Number(base.proteinG || 0) + Number(delta.proteinG || 0)),
    carbsG: clampNonNegativeNumber(Number(base.carbsG || 0) + Number(delta.carbsG || 0)),
    fatG: clampNonNegativeNumber(Number(base.fatG || 0) + Number(delta.fatG || 0)),
    kcal: clampNonNegativeNumber(Number(base.kcal || 0) + Number(delta.kcal || 0)),
  };
}

function resolveUserTimeZone(profile = {}) {
  const candidate = normalizeText(
    profile.timeZone ||
      profile.timezone ||
      profile.preferences?.timeZone ||
      profile.preferences?.timezone ||
      profile.preferences?.ianaTimeZone ||
      ''
  );

  if (candidate) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: candidate }).format(new Date());
      return candidate;
    } catch {
      // Fall back below.
    }
  }

  return 'UTC';
}

function getLocalDayKeyForTimeZone(timeZone = 'UTC', now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(now).reduce((acc, part) => {
    acc[part.type] = part.value;
    return acc;
  }, {});
  return `${parts.year}-${parts.month}-${parts.day}`;
}


function addDaysToDayKeyServer(dayKey, offsetDays) {
  const safeDayKey = normalizeIsoDayKey(dayKey);
  const offset = Number(offsetDays || 0);
  if (!safeDayKey || !Number.isFinite(offset)) return '';

  const date = new Date(`${safeDayKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return formatDayKey(date);
}

function getTimeZoneOffsetMs(timeZone = 'UTC', date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(date).reduce((acc, part) => {
      acc[part.type] = part.value;
      return acc;
    }, {});

    const asUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour === '24' ? '0' : parts.hour),
      Number(parts.minute),
      Number(parts.second)
    );

    return asUtc - date.getTime();
  } catch {
    return 0;
  }
}

function zonedDayMinuteToUtcDate(dayKey, minuteOfDay = AUTO_LOG_SCHEDULE_DEFAULT_MINUTE, timeZone = 'UTC') {
  const safeDayKey = normalizeIsoDayKey(dayKey);
  if (!safeDayKey) return new Date();

  const minute = Math.min(Math.max(Number(minuteOfDay || 0), 0), 1439);
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  const localAsUtc = new Date(Date.UTC(
    Number(safeDayKey.slice(0, 4)),
    Number(safeDayKey.slice(5, 7)) - 1,
    Number(safeDayKey.slice(8, 10)),
    hours,
    minutes,
    0,
    0
  ));
  const offsetMs = getTimeZoneOffsetMs(timeZone, localAsUtc);
  return new Date(localAsUtc.getTime() - offsetMs);
}

function findNextAutoLogRun(template, timeZone = 'UTC', now = new Date(), options = {}) {
  const includeToday = options.includeToday !== false;
  const currentDayKey = getLocalDayKeyForTimeZone(timeZone, now);
  const startOffset = includeToday ? 0 : 1;

  for (let offset = startOffset; offset <= AUTO_LOG_SCHEDULE_LOOKAHEAD_DAYS; offset += 1) {
    const dayKey = addDaysToDayKeyServer(currentDayKey, offset);
    if (!dayKey || !isTemplateDueOnDayServer(template, dayKey)) continue;

    const scheduledMinute = offset === 0
      ? Math.max(resolveScheduledMinuteOfDayServer(template), AUTO_LOG_SCHEDULE_DEFAULT_MINUTE)
      : AUTO_LOG_SCHEDULE_DEFAULT_MINUTE;
    const runDate = offset === 0 ? now : zonedDayMinuteToUtcDate(dayKey, scheduledMinute, timeZone);

    return {
      dayKey,
      runDate,
      nextRunAtUtc: admin.firestore.Timestamp.fromDate(runDate),
    };
  }

  return null;
}

function getScheduleTemplateSnapshot(template = {}) {
  return {
    id: template.id,
    name: template.name || 'Meal',
    category: template.category || 'uncategorized',
    favorite: Boolean(template.favorite),
    foodIconId: template.foodImage ? '' : template.foodIconId || '',
    foodImage: template.foodImage || null,
    description: template.description || '',
    defaultServings: Number(template.defaultServings || 1),
    proteinG: Number(template.proteinG || 0),
    carbsG: Number(template.carbsG || 0),
    fatG: Number(template.fatG || 0),
    kcal: Number(template.kcal || 0),
    recurringLog: template.recurringLog || {},
  };
}

function normalizeScheduleTemplateSnapshot(templateId, snapshot = {}) {
  const template = normalizeTemplateForServer(templateId || snapshot.id, snapshot || {});
  return template || null;
}

function buildAutoLogSchedulePayload({ uid, profile = {}, premiumActive = false, template, source = 'server_sync', now = new Date(), includeToday = true } = {}) {
  const timeZone = resolveUserTimeZone(profile);
  const onboardingCompleted = profile.onboardingCompleted === true;
  const enabled = Boolean(template?.recurringLog?.enabled);
  const nextRun = enabled && premiumActive && onboardingCompleted
    ? findNextAutoLogRun(template, timeZone, now, { includeToday })
    : null;
  const eligible = Boolean(enabled && premiumActive && onboardingCompleted && nextRun?.nextRunAtUtc);

  return {
    uid,
    templateId: template?.id || '',
    enabled,
    eligible,
    premiumActive: Boolean(premiumActive),
    onboardingCompleted,
    timeZone,
    nextRunAtUtc: nextRun?.nextRunAtUtc || null,
    nextRunDayKey: nextRun?.dayKey || '',
    templateSnapshot: template ? getScheduleTemplateSnapshot(template) : null,
    source,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
}

async function readPremiumEntitlementForAutoLog(uid) {
  const snap = await db.doc(`users/${uid}/entitlements/premium`).get();
  return snap.exists ? snap.data() || {} : null;
}

function rememberAdminCustomClaim(uid, isAdmin, nowMs = Date.now()) {
  if (!uid) return Boolean(isAdmin);

  if (adminCustomClaimCache.size >= ADMIN_CUSTOM_CLAIM_CACHE_LIMIT) {
    const oldestKey = adminCustomClaimCache.keys().next().value;
    if (oldestKey) adminCustomClaimCache.delete(oldestKey);
  }

  adminCustomClaimCache.set(uid, {
    isAdmin: Boolean(isAdmin),
    expiresAtMs: nowMs + ADMIN_CUSTOM_CLAIM_CACHE_TTL_MS,
  });
  return Boolean(isAdmin);
}

async function isAdminUidByCustomClaim(uid, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return false;

  const cache = options.cache || adminCustomClaimCache;
  const nowMs = Number(options.nowMs) || Date.now();
  const cached = cache.get(safeUid);

  if (cached && Number(cached.expiresAtMs || 0) > nowMs) {
    return Boolean(cached.isAdmin);
  }

  try {
    const userRecord = await admin.auth().getUser(safeUid);
    const isAdmin = Boolean(userRecord?.customClaims?.admin);
    if (cache === adminCustomClaimCache) {
      return rememberAdminCustomClaim(safeUid, isAdmin, nowMs);
    }
    cache.set(safeUid, {
      isAdmin,
      expiresAtMs: nowMs + ADMIN_CUSTOM_CLAIM_CACHE_TTL_MS,
    });
    return isAdmin;
  } catch (error) {
    logger.warn('Unable to resolve Admin custom claim for server access check.', {
      uid: safeUid,
      code: error?.code || '',
      message: error?.message || '',
    });
    if (cache === adminCustomClaimCache) {
      return rememberAdminCustomClaim(safeUid, false, nowMs);
    }
    cache.set(safeUid, {
      isAdmin: false,
      expiresAtMs: nowMs + ADMIN_CUSTOM_CLAIM_CACHE_TTL_MS,
    });
    return false;
  }
}

async function resolveServerFeatureAccessForUser(uid, options = {}) {
  const safeUid = String(uid || '').trim();
  const nowMs = Number(options.nowMs) || Date.now();
  if (!safeUid) {
    return {
      accessTier: SERVER_ACCESS_TIERS.FREE,
      hasFullAccess: false,
      premiumActive: false,
      adminAccess: false,
      entitlement: null,
    };
  }

  const entitlement = await readPremiumEntitlementForAutoLog(safeUid);
  const premiumActive = isPremiumEntitlementData(entitlement || {}, { nowMs });

  if (premiumActive) {
    return {
      accessTier: SERVER_ACCESS_TIERS.PREMIUM,
      hasFullAccess: true,
      premiumActive: true,
      adminAccess: false,
      entitlement,
    };
  }

  const adminAccess = await isAdminUidByCustomClaim(safeUid, {
    cache: options.adminClaimCache,
    nowMs,
  });

  return {
    accessTier: adminAccess ? SERVER_ACCESS_TIERS.ADMIN : SERVER_ACCESS_TIERS.FREE,
    hasFullAccess: adminAccess,
    premiumActive: false,
    adminAccess,
    entitlement,
  };
}

async function writeDisabledAutoLogSchedule(uid, templateId, source = 'server_sync') {
  if (!uid || !templateId) return;
  await autoLogScheduleRef(uid, templateId).set({
    uid,
    templateId,
    enabled: false,
    eligible: false,
    premiumActive: false,
    onboardingCompleted: false,
    nextRunAtUtc: null,
    nextRunDayKey: '',
    source,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
}

async function updateAutoLogScheduleForTemplate({ uid, templateId, templateData, profile, premiumActive, source = 'server_sync', now = new Date(), includeToday = true } = {}) {
  const template = normalizeTemplateForServer(templateId, templateData || {});

  if (!template) {
    await writeDisabledAutoLogSchedule(uid, templateId, source);
    return { updated: true, enabled: false, eligible: false, createdEntries: 0 };
  }

  const payload = buildAutoLogSchedulePayload({ uid, profile, premiumActive, template, source, now, includeToday });
  await autoLogScheduleRef(uid, template.id).set(payload, { merge: true });
  return { updated: true, enabled: payload.enabled, eligible: payload.eligible, template, schedule: payload };
}

async function updateScheduleAfterProcessing({ uid, template, timeZone, source = 'scheduled', now = new Date() } = {}) {
  if (!uid || !template?.id) return null;
  const nextRun = findNextAutoLogRun(template, timeZone || 'UTC', now, { includeToday: false });
  const patch = {
    nextRunAtUtc: nextRun?.nextRunAtUtc || null,
    nextRunDayKey: nextRun?.dayKey || '',
    eligible: Boolean(nextRun?.nextRunAtUtc),
    lastRunAt: admin.firestore.FieldValue.serverTimestamp(),
    lastRunSource: source,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  await autoLogScheduleRef(uid, template.id).set(patch, { merge: true });
  return patch;
}

async function syncAutoLogSchedulesForUser(uid, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) {
    return { schedulesChecked: 0, createdEntries: 0, missingEntries: 0, skipped: true };
  }

  const now = options.now || new Date();
  const source = options.source || 'user_sync';
  const templateId = normalizeText(options.templateId || '');
  const immediate = options.immediate !== false;
  const [profileSnap, serverAccess] = await Promise.all([
    userDocRef(safeUid).get(),
    resolveServerFeatureAccessForUser(safeUid, { nowMs: now.getTime() }),
  ]);
  const profile = profileSnap.exists ? profileSnap.data() || {} : {};
  const premiumActive = Boolean(serverAccess.hasFullAccess);
  const templateDocs = [];

  if (templateId) {
    const templateSnap = await db.doc(`users/${safeUid}/templates/${templateId}`).get();
    if (!templateSnap.exists) {
      await writeDisabledAutoLogSchedule(safeUid, templateId, source);
      return { schedulesChecked: 1, createdEntries: 0, missingEntries: 0, disabledSchedules: 1 };
    }
    templateDocs.push(templateSnap);
  } else {
    const templateSnap = await db.collection(`users/${safeUid}/templates`).limit(MAX_TEMPLATE_LIBRARY_SIZE).get();
    templateDocs.push(...templateSnap.docs);
  }

  const summary = {
    schedulesChecked: 0,
    schedulesUpdated: 0,
    eligibleSchedules: 0,
    missingEntries: 0,
    createdEntries: 0,
    skippedDeleted: 0,
    existingEntries: 0,
    disabledSchedules: 0,
  };

  for (const templateDoc of templateDocs) {
    const update = await updateAutoLogScheduleForTemplate({
      uid: safeUid,
      templateId: templateDoc.id,
      templateData: templateDoc.data() || {},
      profile,
      premiumActive,
      source,
      now,
      includeToday: true,
    });

    summary.schedulesChecked += 1;
    summary.schedulesUpdated += update.updated ? 1 : 0;
    if (!update.enabled) {
      summary.disabledSchedules += 1;
      continue;
    }
    if (update.eligible) summary.eligibleSchedules += 1;

    if (!immediate || !update.template || !premiumActive || profile.onboardingCompleted !== true) continue;

    const timeZone = resolveUserTimeZone(profile);
    const dayKey = getLocalDayKeyForTimeZone(timeZone, now);
    if (!isTemplateDueOnDayServer(update.template, dayKey)) continue;

    const inspection = await inspectAutoLogSlot(safeUid, dayKey, update.template);
    if (inspection.status === 'deleted') {
      summary.skippedDeleted += 1;
      await updateScheduleAfterProcessing({ uid: safeUid, template: update.template, timeZone, source, now });
      continue;
    }
    if (!inspection.missing) {
      summary.existingEntries += 1;
      await updateScheduleAfterProcessing({ uid: safeUid, template: update.template, timeZone, source, now });
      continue;
    }

    summary.missingEntries += 1;
    const created = await createAutoLogSlotForServer(safeUid, dayKey, update.template, inspection.slotKey);
    if (created.created) summary.createdEntries += 1;
    await updateScheduleAfterProcessing({ uid: safeUid, template: update.template, timeZone, source, now });
  }

  return summary;
}

async function seedAutoLogSchedulesForPremiumUsers({ limit = AUTO_LOG_JOB_DEFAULT_USER_LIMIT, source = 'admin_seed' } = {}) {
  const userIds = await listPremiumUserIdsForAutoBackfill(limit);
  const summary = {
    usersSeeded: 0,
    schedulesSeeded: 0,
    eligibleSchedulesSeeded: 0,
  };

  for (const uid of userIds) {
    const result = await syncAutoLogSchedulesForUser(uid, {
      immediate: false,
      source,
    });
    summary.usersSeeded += 1;
    summary.schedulesSeeded += Number(result.schedulesUpdated || 0);
    summary.eligibleSchedulesSeeded += Number(result.eligibleSchedules || 0);
  }

  return summary;
}

async function listDueAutoLogSchedules(limit = AUTO_LOG_SCHEDULE_BATCH_LIMIT) {
  const safeLimit = Math.min(Math.max(Number(limit || AUTO_LOG_SCHEDULE_BATCH_LIMIT), 1), 500);
  const snapshot = await autoLogSchedulesCollectionRef()
    .where('eligible', '==', true)
    .where('nextRunAtUtc', '<=', admin.firestore.Timestamp.now())
    .orderBy('nextRunAtUtc', 'asc')
    .limit(safeLimit)
    .get();

  return snapshot.docs;
}

async function listPremiumUserIdsForAutoBackfill(limit = AUTO_LOG_JOB_DEFAULT_USER_LIMIT) {
  const safeLimit = Math.min(Math.max(Number(limit || AUTO_LOG_JOB_DEFAULT_USER_LIMIT), 1), 500);
  const premiumUserIds = [];
  const snapshot = await db.collectionGroup('entitlements')
    .where('active', '==', true)
    .where('plan', '==', 'premium')
    .limit(safeLimit)
    .get();

  for (const entitlementDoc of snapshot.docs) {
    if (premiumUserIds.length >= safeLimit) break;
    if (entitlementDoc.id !== 'premium') continue;
    if (!isPremiumEntitlementData(entitlementDoc.data() || {})) continue;

    const pathParts = entitlementDoc.ref.path.split('/');
    const usersIndex = pathParts.indexOf('users');
    const uid = usersIndex >= 0 ? pathParts[usersIndex + 1] : '';
    if (uid) premiumUserIds.push(uid);
  }

  return premiumUserIds;
}

async function listRecurringTemplatesForUser(uid) {
  const snapshot = await db.collection(`users/${uid}/templates`).limit(MAX_TEMPLATE_LIBRARY_SIZE).get();
  return snapshot.docs
    .map((templateDoc) => normalizeTemplateForServer(templateDoc.id, templateDoc.data() || {}))
    .filter(Boolean);
}

async function inspectAutoLogSlot(uid, dayKey, template) {
  const slotKey = buildAutoLogSlotKeyServer(template.id, dayKey);
  if (!slotKey) return { status: 'invalid', missing: false, slotKey };

  const slotRef = db.doc(`users/${uid}/auto_log_slots/${slotKey}`);
  const slotSnap = await slotRef.get();

  if (slotSnap.exists && String(slotSnap.get('status') || '') === 'deleted') {
    return { status: 'deleted', missing: false, slotKey };
  }

  if (slotSnap.exists && String(slotSnap.get('status') || '') === 'logged') {
    const entryId = normalizeText(slotSnap.get('entryId') || slotKey) || slotKey;
    const entrySnap = await db.doc(`users/${uid}/daily_logs/${dayKey}/entries/${entryId}`).get();
    return {
      status: entrySnap.exists ? 'existing' : 'missing_entry',
      missing: !entrySnap.exists,
      slotKey,
      entryId,
    };
  }

  return { status: 'missing_slot', missing: true, slotKey, entryId: slotKey };
}

async function createAutoLogSlotForServer(uid, dayKey, template, slotKey) {
  const dayRef = db.doc(`users/${uid}/daily_logs/${dayKey}`);
  const slotRef = db.doc(`users/${uid}/auto_log_slots/${slotKey}`);
  const entryRef = db.doc(`users/${uid}/daily_logs/${dayKey}/entries/${slotKey}`);
  const createdEntry = buildAutoLogEntryForServer(template, dayKey, slotKey);

  return db.runTransaction(async (transaction) => {
    const [slotSnap, entrySnap, daySnap] = await Promise.all([
      transaction.get(slotRef),
      transaction.get(entryRef),
      transaction.get(dayRef),
    ]);

    if (slotSnap.exists && String(slotSnap.get('status') || '') === 'deleted') {
      return { created: false, skipped: 'deleted_slot' };
    }

    if (entrySnap.exists) {
      transaction.set(
        slotRef,
        {
          templateId: template.id,
          dayId: dayKey,
          status: 'logged',
          entryId: entryRef.id,
          writeScope: 'auto_log_slot',
          clientMutationScope: admin.firestore.FieldValue.delete(),
          schemaVersion: 1,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          createdAt: slotSnap.exists ? slotSnap.get('createdAt') || admin.firestore.FieldValue.serverTimestamp() : admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      return { created: false, skipped: 'existing_entry' };
    }

    const currentSummary = daySnap.exists ? daySnap.data() || {} : {};
    const nextTotals = mergeTotalsForServer(currentSummary.totals || {}, getEntryTotalsForServer(createdEntry));
    const nextEntryCount = Math.max(0, Number(currentSummary.entryCount || 0)) + 1;
    const now = admin.firestore.FieldValue.serverTimestamp();

    transaction.set(entryRef, {
      ...createdEntry,
      createdAt: now,
      updatedAt: now,
    });
    transaction.set(
      slotRef,
      {
        templateId: template.id,
        dayId: dayKey,
        status: 'logged',
        entryId: entryRef.id,
        writeScope: 'auto_log_slot',
        clientMutationScope: admin.firestore.FieldValue.delete(),
        schemaVersion: 1,
        createdAt: slotSnap.exists ? slotSnap.get('createdAt') || now : now,
        updatedAt: now,
      },
      { merge: true }
    );
    transaction.set(
      dayRef,
      {
        dayId: dayKey,
        totals: nextTotals,
        entryCount: nextEntryCount,
        writeScope: 'daily_log_summary',
        clientMutationScope: admin.firestore.FieldValue.delete(),
        schemaVersion: 1,
        createdAt: daySnap.exists ? daySnap.get('createdAt') || now : now,
        updatedAt: now,
      },
      { merge: true }
    );

    return { created: true, slotKey };
  });
}

async function inspectUserAutoBackfill(uid, options = {}) {
  const profileSnap = await userDocRef(uid).get();
  const profile = profileSnap.exists ? profileSnap.data() || {} : {};

  if (profile.onboardingCompleted !== true) {
    return { uid, skipped: true, reason: 'not_onboarded', missingEntries: 0, dueEntries: [] };
  }

  const timeZone = resolveUserTimeZone(profile);
  const dayKey = normalizeIsoDayKey(options.dayKey) || getLocalDayKeyForTimeZone(timeZone, options.now || new Date());
  const templates = await listRecurringTemplatesForUser(uid);
  const dueTemplates = templates.filter((template) => isTemplateDueOnDayServer(template, dayKey));
  const dueEntries = [];

  for (const template of dueTemplates) {
    const inspection = await inspectAutoLogSlot(uid, dayKey, template);
    if (inspection.missing) {
      dueEntries.push({ uid, dayKey, timeZone, template, slotKey: inspection.slotKey });
    }
  }

  return {
    uid,
    skipped: false,
    dayKey,
    timeZone,
    templateCount: templates.length,
    dueTemplateCount: dueTemplates.length,
    missingEntries: dueEntries.length,
    dueEntries,
  };
}

async function claimAutoBackfillLock(source = 'manual') {
  const lockRef = autoLogBackfillLockRef();
  const nowMs = Date.now();
  const expiresAt = admin.firestore.Timestamp.fromMillis(nowMs + AUTO_LOG_JOB_LOCK_TTL_MS);

  return db.runTransaction(async (transaction) => {
    const lockSnap = await transaction.get(lockRef);
    const lockedUntilMs = timestampToMillis(lockSnap.get('expiresAt'));

    if (lockSnap.exists && lockedUntilMs > nowMs) {
      return {
        claimed: false,
        lockedBy: String(lockSnap.get('source') || ''),
        expiresAt: timestampToIso(lockSnap.get('expiresAt')),
      };
    }

    transaction.set(lockRef, {
      source,
      status: 'running',
      startedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    return { claimed: true };
  });
}

async function releaseAutoBackfillLock(status = 'completed') {
  await autoLogBackfillLockRef().set({
    status,
    releasedAt: admin.firestore.FieldValue.serverTimestamp(),
    expiresAt: admin.firestore.Timestamp.fromMillis(Date.now() - 1000),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
}

async function runAutoBackfillCore({ mode = 'dry_run', source = 'admin_manual', userLimit = AUTO_LOG_JOB_DEFAULT_USER_LIMIT, writeLimit = AUTO_LOG_JOB_DEFAULT_WRITE_LIMIT, adminContext = null } = {}) {
  const execute = mode === 'execute';
  const startedAtMs = Date.now();
  const dueScheduleDocs = await listDueAutoLogSchedules(userLimit || AUTO_LOG_SCHEDULE_BATCH_LIMIT);
  const summary = {
    mode: execute ? 'execute' : 'dry_run',
    source,
    schedulesChecked: 0,
    usersChecked: 0,
    usersNeedingBackfill: 0,
    missingEntries: 0,
    createdEntries: 0,
    skippedUsers: 0,
    skippedDeleted: 0,
    existingEntries: 0,
    dueSchedules: dueScheduleDocs.length,
    writeLimitReached: false,
  };
  const usersWithMissingEntries = new Set();
  const checkedUsers = new Set();
  const premiumEligibilityByUid = new Map();
  const adminClaimCache = new Map();

  async function resolveSchedulePremiumEligibility(uid) {
    if (!uid) {
      return false;
    }

    if (premiumEligibilityByUid.has(uid)) {
      return premiumEligibilityByUid.get(uid);
    }

    const access = await resolveServerFeatureAccessForUser(uid, {
      nowMs: startedAtMs,
      adminClaimCache,
    });
    premiumEligibilityByUid.set(uid, access.hasFullAccess);
    return access.hasFullAccess;
  }

  for (const scheduleDoc of dueScheduleDocs) {
    const schedule = scheduleDoc.data() || {};
    const uid = normalizeText(schedule.uid);
    const templateId = normalizeText(schedule.templateId);
    const template = normalizeScheduleTemplateSnapshot(templateId, schedule.templateSnapshot || {});
    const timeZone = normalizeText(schedule.timeZone || 'UTC', 'UTC') || 'UTC';
    const dayKey = normalizeIsoDayKey(schedule.nextRunDayKey) || getLocalDayKeyForTimeZone(timeZone, new Date(startedAtMs));

    summary.schedulesChecked += 1;
    if (uid) checkedUsers.add(uid);

    if (!uid || !template || !dayKey) {
      summary.skippedUsers += 1;
      if (execute && uid && templateId) {
        await writeDisabledAutoLogSchedule(uid, templateId, source);
      }
      continue;
    }

    const premiumActive = await resolveSchedulePremiumEligibility(uid);

    if (!premiumActive) {
      summary.skippedExpiredPremium = Number(summary.skippedExpiredPremium || 0) + 1;
      if (execute && uid && templateId) {
        await writeDisabledAutoLogSchedule(uid, templateId, `${source}_premium_expired`);
      }
      continue;
    }

    const inspection = await inspectAutoLogSlot(uid, dayKey, template);

    if (inspection.status === 'deleted') {
      summary.skippedDeleted += 1;
      if (execute) await updateScheduleAfterProcessing({ uid, template, timeZone, source, now: new Date(startedAtMs) });
      continue;
    }

    if (!inspection.missing) {
      summary.existingEntries += 1;
      if (execute) await updateScheduleAfterProcessing({ uid, template, timeZone, source, now: new Date(startedAtMs) });
      continue;
    }

    summary.missingEntries += 1;
    usersWithMissingEntries.add(uid);

    if (execute) {
      if (summary.createdEntries >= writeLimit) {
        summary.writeLimitReached = true;
        break;
      }

      const result = await createAutoLogSlotForServer(uid, dayKey, template, inspection.slotKey);
      if (result.created) {
        summary.createdEntries += 1;
      }
      await updateScheduleAfterProcessing({ uid, template, timeZone, source, now: new Date(startedAtMs) });
    }
  }

  summary.usersChecked = checkedUsers.size;
  summary.usersNeedingBackfill = usersWithMissingEntries.size;

  const completedAtMs = Date.now();
  const result = {
    ...summary,
    durationMs: completedAtMs - startedAtMs,
    generatedAt: new Date(completedAtMs).toISOString(),
  };

  await autoLogBackfillPreviewRef().set({
    ...result,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  return result;
}

async function runAutoBackfillJob({ mode = 'dry_run', source = 'admin_manual', adminContext = null } = {}) {
  const execute = mode === 'execute';
  const lock = execute ? await claimAutoBackfillLock(source) : { claimed: true };

  if (!lock.claimed) {
    return {
      mode,
      source,
      status: 'locked',
      running: true,
      usersChecked: 0,
      usersNeedingBackfill: 0,
      missingEntries: 0,
      createdEntries: 0,
      failures: 0,
      summary: 'Auto-backfill is already running.',
      lock,
    };
  }

  try {
    const seedSummary = source === 'admin_manual'
      ? await seedAutoLogSchedulesForPremiumUsers({ source: execute ? 'admin_run_seed' : 'admin_preview_seed' })
      : { usersSeeded: 0, schedulesSeeded: 0, eligibleSchedulesSeeded: 0 };
    const result = await runAutoBackfillCore({ mode, source, adminContext });
    const completedResult = {
      ...result,
      ...seedSummary,
      status: 'completed',
      running: false,
      summary: execute
        ? `Created ${result.createdEntries} auto-log entries.`
        : `Found ${result.missingEntries} missing auto-log entries.`,
    };
    await autoLogBackfillPreviewRef().set({
      ...completedResult,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    return completedResult;
  } catch (error) {
    logger.error('auto_log_backfill_failed', {
      source,
      mode,
      message: error?.message || '',
    });
    return {
      mode,
      source,
      status: 'failed',
      running: false,
      usersChecked: 0,
      usersNeedingBackfill: 0,
      missingEntries: 0,
      createdEntries: 0,
      failures: 1,
      summary: 'Auto-backfill failed.',
      error: String(error?.message || 'auto_backfill_failed').slice(0, 240),
    };
  } finally {
    if (execute) {
      await releaseAutoBackfillLock('completed');
    }
  }
}

async function listDuePremiumBillingQueueDocs(limit = PREMIUM_BILLING_RECONCILIATION_BATCH_LIMIT) {
  const safeLimit = Math.min(
    Math.max(Number(limit || PREMIUM_BILLING_RECONCILIATION_BATCH_LIMIT), 1),
    PREMIUM_BILLING_RECONCILIATION_MAX_BATCH_LIMIT
  );

  const snapshot = await premiumBillingReconciliationQueueCollectionRef()
    .where('eligible', '==', true)
    .where('nextRunAt', '<=', admin.firestore.Timestamp.now())
    .orderBy('nextRunAt', 'asc')
    .limit(safeLimit)
    .get();

  return snapshot.docs;
}

async function claimPremiumBillingQueueDoc(queueDoc, source = 'scheduled') {
  const nowMs = Date.now();
  const lockExpiresAt = admin.firestore.Timestamp.fromMillis(
    nowMs + PREMIUM_BILLING_RECONCILIATION_QUEUE_LOCK_TTL_MS
  );

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(queueDoc.ref);

    if (!snapshot.exists) {
      return { claimed: false, reason: 'missing_queue_doc' };
    }

    const data = snapshot.data() || {};
    const uid = String(data.uid || data.ownerUid || queueDoc.id || '').trim();
    const lockedUntilMs = timestampToMillis(data.lockedUntil);
    const nextRunAtMs = timestampToMillis(data.nextRunAt || data.nextReconcileAt);

    if (!uid) {
      return { claimed: false, reason: 'missing_uid' };
    }

    if (data.eligible !== true) {
      return { claimed: false, uid, reason: 'not_eligible' };
    }

    if (lockedUntilMs > nowMs) {
      return { claimed: false, uid, reason: 'locked' };
    }

    if (nextRunAtMs <= 0 || nextRunAtMs > nowMs) {
      return { claimed: false, uid, reason: 'not_due' };
    }

    const nextAttemptCount = Number(data.attemptCount || 0) + 1;

    transaction.set(queueDoc.ref, {
      uid,
      ownerUid: uid,
      queueStatus: 'running',
      lockedUntil: lockExpiresAt,
      lockedBy: source,
      lastPickedAt: admin.firestore.FieldValue.serverTimestamp(),
      attemptCount: nextAttemptCount,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    return {
      claimed: true,
      uid,
      attemptCount: nextAttemptCount,
      data,
    };
  });
}

async function completePremiumBillingQueueDoc(uid, result = {}, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return;

  await premiumBillingReconciliationQueueRef(safeUid).set({
    queueStatus: 'completed',
    lastResult: result.status || 'completed',
    lastError: null,
    lastRunAt: admin.firestore.FieldValue.serverTimestamp(),
    lastReconciledAt: admin.firestore.FieldValue.serverTimestamp(),
    lockedUntil: admin.firestore.Timestamp.fromMillis(Date.now() - 1000),
    lockedBy: null,
    source: options.source || 'premium_billing_reconciliation',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
}

async function failPremiumBillingQueueDoc(uid, error, claim = {}, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return;

  const attemptCount = Math.max(Number(claim.attemptCount || 1), 1);
  const backoffMinutes = Math.min(24 * 60, Math.max(15, 15 * (2 ** Math.min(attemptCount - 1, 5))));
  const retryAt = admin.firestore.Timestamp.fromMillis(Date.now() + backoffMinutes * 60 * 1000);
  const errorMessage = getAdminJobErrorMessage(error, 'premium_billing_reconciliation_failed');

  await premiumBillingReconciliationQueueRef(safeUid).set({
    uid: safeUid,
    ownerUid: safeUid,
    eligible: true,
    nextRunAt: retryAt,
    nextReconcileAt: retryAt,
    reconcileReason: 'retry_after_failure',
    queueStatus: 'failed',
    lastResult: 'failed',
    lastError: errorMessage,
    lastRunAt: admin.firestore.FieldValue.serverTimestamp(),
    lockedUntil: admin.firestore.Timestamp.fromMillis(Date.now() - 1000),
    lockedBy: null,
    source: options.source || 'premium_billing_reconciliation',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  return {
    retryAtIso: retryAt.toDate().toISOString(),
    backoffMinutes,
    errorMessage,
  };
}

function buildPremiumBillingJobRunSummary(result = {}) {
  return {
    dueQueueDocs: Number(result.dueQueueDocs || 0),
    queueDocsChecked: Number(result.queueDocsChecked || 0),
    locked: Number(result.locked || 0),
    reconciled: Number(result.reconciled || 0),
    activeAfterSync: Number(result.activeAfterSync || 0),
    freeAfterSync: Number(result.freeAfterSync || 0),
    skippedLocked: Number(result.skippedLocked || 0),
    skippedInvalid: Number(result.skippedInvalid || 0),
    failures: Number(result.failures || 0),
    hasMore: Boolean(result.hasMore),
    durationMs: Number(result.durationMs || 0),
  };
}

async function runPremiumBillingReconciliationCore({
  limit = PREMIUM_BILLING_RECONCILIATION_BATCH_LIMIT,
  source = 'scheduled_premium_billing_reconciliation',
} = {}) {
  const startedAtMs = Date.now();
  const safeLimit = Math.min(
    Math.max(Number(limit || PREMIUM_BILLING_RECONCILIATION_BATCH_LIMIT), 1),
    PREMIUM_BILLING_RECONCILIATION_MAX_BATCH_LIMIT
  );
  const dueQueueDocs = await listDuePremiumBillingQueueDocs(safeLimit);

  const summary = {
    source,
    dueQueueDocs: dueQueueDocs.length,
    queueDocsChecked: 0,
    locked: 0,
    reconciled: 0,
    activeAfterSync: 0,
    freeAfterSync: 0,
    skippedLocked: 0,
    skippedInvalid: 0,
    failures: 0,
    failureCauses: [],
    hasMore: dueQueueDocs.length >= safeLimit,
    generatedAt: new Date(startedAtMs).toISOString(),
  };

  for (const queueDoc of dueQueueDocs) {
    summary.queueDocsChecked += 1;
    const claim = await claimPremiumBillingQueueDoc(queueDoc, source);

    if (!claim.claimed) {
      if (claim.reason === 'locked') {
        summary.skippedLocked += 1;
      } else {
        summary.skippedInvalid += 1;
      }
      continue;
    }

    const uid = claim.uid;
    summary.locked += 1;

    try {
      const currentEntitlement = await readPremiumEntitlementForAutoLog(uid);
      if (!getPremiumReconciliationPolicy(currentEntitlement || claim.data).shouldSchedulePaddle) {
        await refreshPremiumBillingReconciliationQueue(uid, currentEntitlement || claim.data, {
          source: 'revenuecat_excluded_from_paddle_reconciliation',
        });
        summary.skippedInvalid += 1;
        continue;
      }
      const result = await reconcilePaddleBillingForUser(uid);
      await Promise.all([
        entitlementDocRef(uid).set({
          lastReconciledAt: admin.firestore.FieldValue.serverTimestamp(),
          lastReconcileStatus: result.status || 'completed',
        }, { merge: true }),
        subscriptionStateDocRef(uid).set({
          lastReconciledAt: admin.firestore.FieldValue.serverTimestamp(),
          lastReconcileStatus: result.status || 'completed',
        }, { merge: true }),
      ]);

      const refreshedEntitlement = (await entitlementDocRef(uid).get()).data() || {};
      summary.reconciled += 1;
      if (isPremiumEntitlementData(refreshedEntitlement, { nowMs: Date.now() })) {
        summary.activeAfterSync += 1;
      } else {
        summary.freeAfterSync += 1;
      }

      await completePremiumBillingQueueDoc(uid, result, { source });

      logger.info('premium_billing_queue_reconciled', {
        uid,
        status: result.status,
        source,
      });
    } catch (error) {
      summary.failures += 1;
      const failureResult = await failPremiumBillingQueueDoc(uid, error, claim, { source });
      appendAdminJobFailureCause(summary, error, failureResult);
      logger.error('premium_billing_queue_reconcile_failed', {
        uid,
        source,
        message: error?.message || '',
      });
    }
  }

  const completedAtMs = Date.now();

  return {
    ...summary,
    durationMs: completedAtMs - startedAtMs,
    completedAt: new Date(completedAtMs).toISOString(),
  };
}

function buildTemplateAccessQueuePayload(uid, options = {}) {
  const safeUid = String(uid || '').trim();
  const nextRunAt = options.nextRunAt === undefined
    ? admin.firestore.Timestamp.now()
    : options.nextRunAt;
  const eligible = options.eligible !== false && Boolean(nextRunAt);

  return {
    uid: safeUid,
    ownerUid: safeUid,
    eligible,
    nextRunAt: eligible ? nextRunAt : null,
    reconcileReason: String(options.reason || options.reconcileReason || 'template_access_changed').trim(),
    queueStatus: eligible ? 'scheduled' : 'disabled',
    triggerSource: String(options.source || 'server').trim(),
    schemaVersion: 1,
  };
}

async function refreshTemplateAccessReconciliationQueue(uid, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return;

  await templateAccessReconciliationQueueRef(safeUid).set({
    ...buildTemplateAccessQueuePayload(safeUid, options),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
}

async function listDueTemplateAccessQueueDocs(limit = TEMPLATE_ACCESS_RECONCILIATION_BATCH_LIMIT) {
  const safeLimit = Math.min(
    Math.max(Number(limit || TEMPLATE_ACCESS_RECONCILIATION_BATCH_LIMIT), 1),
    TEMPLATE_ACCESS_RECONCILIATION_MAX_BATCH_LIMIT
  );

  const snapshot = await templateAccessReconciliationQueueCollectionRef()
    .where('eligible', '==', true)
    .where('nextRunAt', '<=', admin.firestore.Timestamp.now())
    .orderBy('nextRunAt', 'asc')
    .limit(safeLimit)
    .get();

  return snapshot.docs;
}

async function claimTemplateAccessQueueDoc(queueDoc, source = 'scheduled') {
  const nowMs = Date.now();
  const lockExpiresAt = admin.firestore.Timestamp.fromMillis(
    nowMs + TEMPLATE_ACCESS_QUEUE_LOCK_TTL_MS
  );

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(queueDoc.ref);

    if (!snapshot.exists) {
      return { claimed: false, reason: 'missing_queue_doc' };
    }

    const data = snapshot.data() || {};
    const uid = String(data.uid || data.ownerUid || queueDoc.id || '').trim();
    const lockedUntilMs = timestampToMillis(data.lockedUntil);
    const nextRunAtMs = timestampToMillis(data.nextRunAt);

    if (!uid) return { claimed: false, reason: 'missing_uid' };
    if (data.eligible !== true) return { claimed: false, uid, reason: 'not_eligible' };
    if (lockedUntilMs > nowMs) return { claimed: false, uid, reason: 'locked' };
    if (nextRunAtMs <= 0 || nextRunAtMs > nowMs) return { claimed: false, uid, reason: 'not_due' };

    const nextAttemptCount = Number(data.attemptCount || 0) + 1;

    transaction.set(queueDoc.ref, {
      uid,
      ownerUid: uid,
      queueStatus: 'running',
      lockedUntil: lockExpiresAt,
      lockedBy: source,
      lastPickedAt: admin.firestore.FieldValue.serverTimestamp(),
      attemptCount: nextAttemptCount,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    return {
      claimed: true,
      uid,
      attemptCount: nextAttemptCount,
      data,
    };
  });
}

async function completeTemplateAccessQueueDoc(uid, result = {}, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return;

  await templateAccessReconciliationQueueRef(safeUid).set({
    uid: safeUid,
    ownerUid: safeUid,
    eligible: false,
    nextRunAt: null,
    queueStatus: 'completed',
    lastResult: result.status || 'completed',
    lastError: null,
    lastRunAt: admin.firestore.FieldValue.serverTimestamp(),
    lockedUntil: admin.firestore.Timestamp.fromMillis(Date.now() - 1000),
    lockedBy: null,
    triggerSource: options.source || 'template_access_reconciliation',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
}

async function failTemplateAccessQueueDoc(uid, error, claim = {}, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return;

  const attemptCount = Math.max(Number(claim.attemptCount || 1), 1);
  const backoffMinutes = Math.min(24 * 60, Math.max(15, 15 * (2 ** Math.min(attemptCount - 1, 5))));
  const retryAt = admin.firestore.Timestamp.fromMillis(Date.now() + backoffMinutes * 60 * 1000);
  const errorMessage = getAdminJobErrorMessage(error, 'template_access_reconciliation_failed');

  await templateAccessReconciliationQueueRef(safeUid).set({
    uid: safeUid,
    ownerUid: safeUid,
    eligible: true,
    nextRunAt: retryAt,
    reconcileReason: 'retry_after_failure',
    queueStatus: 'failed',
    lastResult: 'failed',
    lastError: errorMessage,
    lastRunAt: admin.firestore.FieldValue.serverTimestamp(),
    lockedUntil: admin.firestore.Timestamp.fromMillis(Date.now() - 1000),
    lockedBy: null,
    triggerSource: options.source || 'template_access_reconciliation',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  return {
    retryAtIso: retryAt.toDate().toISOString(),
    backoffMinutes,
    errorMessage,
  };
}

function getTemplateAccessSortMs(template = {}, fieldName = '') {
  return timestampToMillis(template[fieldName]);
}

function sortTemplatesForFreeAccess(a, b) {
  const aData = a.data || {};
  const bData = b.data || {};
  const rankFields = ['lastUsedAt', 'updatedAt', 'createdAt'];

  for (const fieldName of rankFields) {
    const delta = getTemplateAccessSortMs(bData, fieldName) - getTemplateAccessSortMs(aData, fieldName);
    if (delta !== 0) return delta;
  }

  return String(a.id || '').localeCompare(String(b.id || ''));
}

async function commitTemplateAccessBatch(batchState) {
  if (!batchState.count) return;
  await batchState.batch.commit();
  batchState.batch = db.batch();
  batchState.count = 0;
}

async function patchTemplateAccessDoc(batchState, ref, patch) {
  batchState.batch.set(ref, patch, { merge: true });
  batchState.count += 1;
  if (batchState.count >= 400) {
    await commitTemplateAccessBatch(batchState);
  }
}

function isBlankTemplateLockReason(value) {
  return String(value || '').trim() === '';
}

function isTemplateAccessPatchNeeded(templateData = {}, { shouldLock = false, rank = 0 } = {}) {
  const accessState = String(templateData.accessState || '').trim();
  const existingRank = Number(templateData.templateAccessRank || 0);

  if (existingRank !== Number(rank || 0)) {
    return true;
  }

  if (shouldLock) {
    return !(
      templateData.premiumLocked === true &&
      accessState === 'locked' &&
      String(templateData.premiumLockReason || '').trim() === TEMPLATE_ACCESS_LOCK_REASON &&
      Boolean(templateData.premiumLockedAt)
    );
  }

  return !(
    templateData.premiumLocked === false &&
    accessState === 'available' &&
    isBlankTemplateLockReason(templateData.premiumLockReason)
  );
}

async function reconcileTemplateAccessForUser(uid, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) {
    return { status: 'skipped', reason: 'missing_uid' };
  }

  const startedAtMs = Date.now();
  const serverAccess = await resolveServerFeatureAccessForUser(safeUid, { nowMs: startedAtMs });
  const premiumActive = Boolean(serverAccess.hasFullAccess);
  const templateSnapshot = await db.collection(`users/${safeUid}/templates`).limit(MAX_TEMPLATE_LIBRARY_SIZE).get();
  const templates = templateSnapshot.docs
    .map((templateDoc) => ({
      id: templateDoc.id,
      ref: templateDoc.ref,
      data: templateDoc.data() || {},
    }))
    .sort(sortTemplatesForFreeAccess);
  const allowedIds = new Set(
    premiumActive
      ? templates.map((template) => template.id)
      : templates.slice(0, FREE_TEMPLATE_ACCESS_LIMIT).map((template) => template.id)
  );
  const batchState = { batch: db.batch(), count: 0 };
  const now = admin.firestore.FieldValue.serverTimestamp();
  const summary = {
    uid: safeUid,
    status: 'completed',
    premiumActive,
    adminAccess: Boolean(serverAccess.adminAccess),
    accessTier: serverAccess.accessTier,
    templatesChecked: templates.length,
    templatesLocked: 0,
    templatesUnlocked: 0,
    templatesAlreadyCorrect: 0,
    templatesUpdated: 0,
    templatesSkippedNoop: 0,
    freeTemplateLimit: FREE_TEMPLATE_ACCESS_LIMIT,
    accessMode: serverAccess.accessTier === SERVER_ACCESS_TIERS.ADMIN ? 'admin_unlimited' : premiumActive ? 'premium_unlimited' : 'free_limited',
  };

  let rank = 0;
  for (const template of templates) {
    rank += 1;
    const shouldLock = !premiumActive && !allowedIds.has(template.id);
    const currentlyLocked = template.data.premiumLocked === true || template.data.accessState === 'locked';
    const patch = {
      premiumLocked: shouldLock,
      premiumLockReason: shouldLock ? TEMPLATE_ACCESS_LOCK_REASON : '',
      accessState: shouldLock ? 'locked' : 'available',
      templateAccessRank: rank,
      templateAccessUpdatedAt: now,
    };

    if (shouldLock) {
      patch.premiumLockedAt = currentlyLocked && template.data.premiumLockedAt
        ? template.data.premiumLockedAt
        : now;
      summary.templatesLocked += 1;
    } else {
      patch.premiumUnlockedAt = now;
      summary.templatesUnlocked += currentlyLocked ? 1 : 0;
    }

    if (currentlyLocked === shouldLock && Number(template.data.templateAccessRank || 0) === rank) {
      summary.templatesAlreadyCorrect += 1;
    }

    if (!isTemplateAccessPatchNeeded(template.data, { shouldLock, rank })) {
      summary.templatesSkippedNoop += 1;
      continue;
    }

    summary.templatesUpdated += 1;
    await patchTemplateAccessDoc(batchState, template.ref, patch);
  }

  await commitTemplateAccessBatch(batchState);

  return {
    ...summary,
    durationMs: Date.now() - startedAtMs,
  };
}

function buildTemplateAccessJobRunSummary(result = {}) {
  return {
    dueQueueDocs: Number(result.dueQueueDocs || 0),
    queueDocsChecked: Number(result.queueDocsChecked || 0),
    locked: Number(result.locked || 0),
    usersReconciled: Number(result.usersReconciled || 0),
    premiumUsersUnlocked: Number(result.premiumUsersUnlocked || 0),
    freeUsersCapped: Number(result.freeUsersCapped || 0),
    templatesChecked: Number(result.templatesChecked || 0),
    templatesLocked: Number(result.templatesLocked || 0),
    templatesUnlocked: Number(result.templatesUnlocked || 0),
    templatesUpdated: Number(result.templatesUpdated || 0),
    templatesSkippedNoop: Number(result.templatesSkippedNoop || 0),
    skippedLocked: Number(result.skippedLocked || 0),
    skippedInvalid: Number(result.skippedInvalid || 0),
    failures: Number(result.failures || 0),
    hasMore: Boolean(result.hasMore),
    durationMs: Number(result.durationMs || 0),
  };
}

async function runTemplateAccessReconciliationCore({
  limit = TEMPLATE_ACCESS_RECONCILIATION_BATCH_LIMIT,
  source = 'scheduled_template_access_reconciliation',
} = {}) {
  const startedAtMs = Date.now();
  const safeLimit = Math.min(
    Math.max(Number(limit || TEMPLATE_ACCESS_RECONCILIATION_BATCH_LIMIT), 1),
    TEMPLATE_ACCESS_RECONCILIATION_MAX_BATCH_LIMIT
  );
  const dueQueueDocs = await listDueTemplateAccessQueueDocs(safeLimit);

  const summary = {
    source,
    dueQueueDocs: dueQueueDocs.length,
    queueDocsChecked: 0,
    locked: 0,
    usersReconciled: 0,
    premiumUsersUnlocked: 0,
    freeUsersCapped: 0,
    templatesChecked: 0,
    templatesLocked: 0,
    templatesUnlocked: 0,
    templatesUpdated: 0,
    templatesSkippedNoop: 0,
    skippedLocked: 0,
    skippedInvalid: 0,
    failures: 0,
    failureCauses: [],
    hasMore: dueQueueDocs.length >= safeLimit,
    generatedAt: new Date(startedAtMs).toISOString(),
  };

  for (const queueDoc of dueQueueDocs) {
    summary.queueDocsChecked += 1;
    const claim = await claimTemplateAccessQueueDoc(queueDoc, source);

    if (!claim.claimed) {
      if (claim.reason === 'locked') summary.skippedLocked += 1;
      else summary.skippedInvalid += 1;
      continue;
    }

    summary.locked += 1;

    try {
      const result = await reconcileTemplateAccessForUser(claim.uid, { source });
      summary.usersReconciled += 1;
      summary.templatesChecked += Number(result.templatesChecked || 0);
      summary.templatesLocked += Number(result.templatesLocked || 0);
      summary.templatesUnlocked += Number(result.templatesUnlocked || 0);
      summary.templatesUpdated = Number(summary.templatesUpdated || 0) + Number(result.templatesUpdated || 0);
      summary.templatesSkippedNoop = Number(summary.templatesSkippedNoop || 0) + Number(result.templatesSkippedNoop || 0);
      if (result.premiumActive) summary.premiumUsersUnlocked += 1;
      else summary.freeUsersCapped += 1;

      await completeTemplateAccessQueueDoc(claim.uid, result, { source });
      logger.info('template_access_queue_reconciled', {
        uid: claim.uid,
        accessMode: result.accessMode,
        templatesChecked: result.templatesChecked,
        templatesLocked: result.templatesLocked,
        source,
      });
    } catch (error) {
      summary.failures += 1;
      const failureResult = await failTemplateAccessQueueDoc(claim.uid, error, claim, { source });
      appendAdminJobFailureCause(summary, error, failureResult);
      logger.error('template_access_queue_reconcile_failed', {
        uid: claim.uid,
        source,
        message: error?.message || '',
      });
    }
  }

  const completedAtMs = Date.now();

  return {
    ...summary,
    durationMs: completedAtMs - startedAtMs,
    completedAt: new Date(completedAtMs).toISOString(),
  };
}

async function buildQueueJobOverview({
  jobKey,
  label,
  description,
  schedule,
  collectionRef,
  dueField = 'nextRunAt',
  jobType,
  scope,
} = {}) {
  const dueQuery = collectionRef()
    .where('eligible', '==', true)
    .where(dueField, '<=', admin.firestore.Timestamp.now());
  const lockedQuery = collectionRef().where('queueStatus', '==', 'running');
  const [dueCount, lockedCount, latestRun] = await Promise.all([
    getQueryCount(dueQuery),
    getQueryCount(lockedQuery),
    getLatestAdminJobRun(jobType),
  ]);
  const running = lockedCount > 0;
  const latestFields = buildLatestJobOverviewFields({ running, latestRun });

  return {
    key: jobKey,
    type: jobType,
    label,
    description,
    scope,
    schedule,
    ...latestFields,
    running,
    due: dueCount,
    dueQueueDocs: dueCount,
    lockedQueueDocs: lockedCount,
    hasMore: false,
    summary: dueCount > 0 ? `${dueCount} due queue records.` : 'No due queue records.',
  };
}

async function buildServerJobsOverview() {
  const [autoBackfill, autoBackfillLatestRun, premiumBilling, templateAccess] = await Promise.all([
    buildAutoBackfillOverview(),
    getLatestAdminJobRun(AUTO_LOG_JOB_TYPE),
    buildQueueJobOverview({
      jobKey: 'premiumBillingReconciliation',
      label: 'Premium Billing Reconciliation',
      description: 'Keeps Premium access, Paddle lifecycle state, and downstream job gates in sync.',
      schedule: PREMIUM_BILLING_RECONCILIATION_SCHEDULE,
      collectionRef: premiumBillingReconciliationQueueCollectionRef,
      jobType: PREMIUM_BILLING_JOB_TYPE,
      scope: 'premium_billing',
    }),
    buildQueueJobOverview({
      jobKey: 'templateAccessReconciliation',
      label: 'Template Access Reconciliation',
      description: 'Locks or unlocks saved meal templates when Premium access changes.',
      schedule: TEMPLATE_ACCESS_RECONCILIATION_SCHEDULE,
      collectionRef: templateAccessReconciliationQueueCollectionRef,
      jobType: TEMPLATE_ACCESS_JOB_TYPE,
      scope: 'template_access',
    }),
  ]);
  const autoRunning = Boolean(autoBackfill.running);
  const autoLatestFields = buildLatestJobOverviewFields({
    running: autoRunning,
    latestRun: autoBackfillLatestRun,
    fallbackFailures: autoBackfill.failures,
  });

  return {
    autoBackfill: {
      ...autoBackfill,
      key: 'autoBackfill',
      type: AUTO_LOG_JOB_TYPE,
      label: 'Auto-log Backfill',
      description: 'Creates due server-owned recurring meal logs for eligible Premium users.',
      scope: 'auto_log',
      schedule: AUTO_LOG_JOB_SCHEDULE,
      ...autoLatestFields,
      running: autoRunning,
      due: Number(autoBackfill.dueSchedules || 0),
      dueQueueDocs: Number(autoBackfill.dueSchedules || 0),
    },
    premiumBillingReconciliation: premiumBilling,
    templateAccessReconciliation: templateAccess,
  };
}


async function buildAutoBackfillOverview() {
  const dueSchedulesQuery = autoLogSchedulesCollectionRef()
    .where('eligible', '==', true)
    .where('nextRunAtUtc', '<=', admin.firestore.Timestamp.now());
  const [previewSnap, lockSnap, dueSchedules] = await Promise.all([
    autoLogBackfillPreviewRef().get(),
    autoLogBackfillLockRef().get(),
    getQueryCount(dueSchedulesQuery),
  ]);
  const preview = previewSnap.exists ? previewSnap.data() || {} : {};
  const lockActive = lockSnap.exists && timestampToMillis(lockSnap.get('expiresAt')) > Date.now();
  const missingEntries = Number(preview.missingEntries || 0);

  return {
    previewStatus: dueSchedules > 0 || preview.status === 'completed' || missingEntries > 0 ? 'Ready for run' : 'Ready for dry run',
    usersNeedingBackfill: Number(preview.usersNeedingBackfill || 0),
    missingEntries,
    createdEntries: Number(preview.createdEntries || 0),
    existingEntries: Number(preview.existingEntries || 0),
    skippedDeleted: Number(preview.skippedDeleted || 0),
    skippedUsers: Number(preview.skippedUsers || 0),
    failures: Number(preview.failures || (preview.status === 'failed' ? 1 : 0) || 0),
    writeLimitReached: Boolean(preview.writeLimitReached),
    durationMs: Number(preview.durationMs || 0),
    dueSchedules,
    remainingDueSchedules: dueSchedules,
    schedulesChecked: Number(preview.schedulesChecked || 0),
    schedulesSeeded: Number(preview.schedulesSeeded || 0),
    usersSeeded: Number(preview.usersSeeded || 0),
    eligibleSchedules: Number(preview.eligibleSchedules || preview.eligibleSchedulesSeeded || dueSchedules || 0),
    running: lockActive,
    lastMode: String(preview.mode || ''),
    lastSource: String(preview.source || ''),
    lastGeneratedAt: String(preview.generatedAt || ''),
  };
}

function buildAdminMetricsCachePayload() {
  return {
    ttlSeconds: Math.round(ADMIN_METRICS_CACHE_TTL_MS / 1000),
  };
}

async function buildAdminOverviewMetrics() {
  return {
    summary: await getAdminMetricsSummary(),
    cache: buildAdminMetricsCachePayload(),
  };
}

async function buildAdminDailyUserMovementMetrics(body = {}) {
  const range = resolveAdminMetricRange(body);
  const trendPayload = await getAdminMetricsTrends(range);

  return {
    summary: trendPayload.summary,
    trends: trendPayload.trends,
    range: trendPayload.range,
    cache: buildAdminMetricsCachePayload(),
  };
}

async function buildAdminDashboardMetrics(body = {}) {
  const [overviewMetrics, movementMetrics, jobs] = await Promise.all([
    buildAdminOverviewMetrics(),
    buildAdminDailyUserMovementMetrics(body),
    buildServerJobsOverview(),
  ]);

  return {
    summary: {
      ...overviewMetrics.summary,
      ...movementMetrics.summary,
    },
    trends: movementMetrics.trends,
    range: movementMetrics.range,
    cache: buildAdminMetricsCachePayload(),
    jobs,
  };
}


function buildPremiumBillingManualSummary(result = {}, mode = 'execute') {
  if (mode === 'dry_run') {
    return `Found ${Number(result.dueQueueDocs || 0)} due Premium billing queue records.`;
  }

  return `Premium billing reconciliation processed ${Number(result.reconciled || 0)} due queue records.`;
}

function buildTemplateAccessManualSummary(result = {}, mode = 'execute') {
  if (mode === 'dry_run') {
    return `Found ${Number(result.dueQueueDocs || 0)} due template access queue records.`;
  }

  return `Template access reconciliation processed ${Number(result.usersReconciled || 0)} due users.`;
}

async function previewDueQueueServerJob({ listDue, limit, source, label }) {
  const startedAtMs = Date.now();
  const safeLimit = Math.max(Number(limit || 1), 1);
  const dueQueueDocs = await listDue(safeLimit);
  const completedAtMs = Date.now();

  return {
    mode: 'dry_run',
    source,
    status: 'completed',
    running: false,
    dueQueueDocs: dueQueueDocs.length,
    queueDocsChecked: 0,
    locked: 0,
    failures: 0,
    hasMore: dueQueueDocs.length >= safeLimit,
    durationMs: completedAtMs - startedAtMs,
    generatedAt: new Date(completedAtMs).toISOString(),
    completedAt: new Date(completedAtMs).toISOString(),
    summary: `Found ${dueQueueDocs.length} due ${label} queue records.`,
  };
}

function getServerJobDefinition(jobKeyOrType) {
  const normalized = normalizeAdminJobType(jobKeyOrType);

  const definitions = [{
    key: 'autoBackfill',
    type: AUTO_LOG_JOB_TYPE,
    label: 'Auto-log Backfill',
    scope: 'premium_auto_log',
    preview: ({ adminContext }) => runAutoBackfillJob({
      mode: 'dry_run',
      source: 'admin_manual',
      adminContext,
    }),
    run: ({ adminContext }) => runAutoBackfillJob({
      mode: 'execute',
      source: 'admin_manual',
      adminContext,
    }),
    buildSummary: buildAutoBackfillJobRunSummary,
    responseKey: 'autoBackfill',
    summarize: (result = {}, mode = 'execute') => result.summary || (mode === 'dry_run'
      ? `Found ${Number(result.missingEntries || 0)} missing auto-log entries.`
      : `Created ${Number(result.createdEntries || 0)} auto-log entries.`),
  }, {
    key: 'premiumBillingReconciliation',
    type: PREMIUM_BILLING_JOB_TYPE,
    label: 'Premium Billing Reconciliation',
    scope: 'premium_billing',
    preview: () => previewDueQueueServerJob({
      listDue: listDuePremiumBillingQueueDocs,
      limit: PREMIUM_BILLING_RECONCILIATION_BATCH_LIMIT,
      source: 'admin_manual_premium_billing_preview',
      label: 'Premium billing',
    }),
    run: () => runPremiumBillingReconciliationCore({
      source: 'admin_manual_premium_billing_reconciliation',
    }),
    buildSummary: buildPremiumBillingJobRunSummary,
    responseKey: 'premiumBillingReconciliation',
    summarize: buildPremiumBillingManualSummary,
  }, {
    key: 'templateAccessReconciliation',
    type: TEMPLATE_ACCESS_JOB_TYPE,
    label: 'Template Access Reconciliation',
    scope: 'template_access',
    preview: () => previewDueQueueServerJob({
      listDue: listDueTemplateAccessQueueDocs,
      limit: TEMPLATE_ACCESS_RECONCILIATION_BATCH_LIMIT,
      source: 'admin_manual_template_access_preview',
      label: 'template access',
    }),
    run: () => runTemplateAccessReconciliationCore({
      source: 'admin_manual_template_access_reconciliation',
    }),
    buildSummary: buildTemplateAccessJobRunSummary,
    responseKey: 'templateAccessReconciliation',
    summarize: buildTemplateAccessManualSummary,
  }];

  return definitions.find((definition) => definition.key === normalized || definition.type === normalized) || null;
}

async function runAdminServerJob({ mode = 'dry_run', jobKeyOrType = '', adminContext }) {
  const definition = getServerJobDefinition(jobKeyOrType);

  if (!definition) {
    const error = new Error('Unknown server job.');
    error.code = 'unknown_server_job';
    throw error;
  }

  const execute = mode === 'execute';
  const result = execute
    ? await definition.run({ adminContext })
    : await definition.preview({ adminContext });
  const status = result.status === 'failed' || Number(result.failures || 0) > 0 ? 'failed' : 'completed';
  const summary = definition.summarize(result, execute ? 'execute' : 'dry_run');
  const normalizedResult = {
    ...result,
    mode: execute ? 'execute' : 'dry_run',
    status,
    running: false,
    summary,
  };

  await writeAdminAuditLog(adminContext, {
    action: execute ? 'admin.server_job.run' : 'admin.server_job.preview',
    targetType: 'job',
    targetId: definition.type,
    status: status === 'failed' ? 'failed' : 'success',
    summary,
    metadata: {
      jobKey: definition.key,
      jobType: definition.type,
      mode: normalizedResult.mode,
      failures: Number(normalizedResult.failures || 0),
    },
  });

  await writeAdminJobRun(adminContext, {
    type: definition.type,
    mode: normalizedResult.mode,
    scope: definition.scope,
    status,
    summary,
    remarks: buildAdminJobRunRemarks(normalizedResult),
    resultSummary: definition.buildSummary(normalizedResult),
    metadata: {
      source: 'admin_manual',
      jobKey: definition.key,
    },
  });

  return {
    definition,
    result: normalizedResult,
  };
}

function buildAutoBackfillJobRunSummary(result = {}) {
  return {
    dueSchedules: Number(result.dueSchedules || 0),
    schedulesChecked: Number(result.schedulesChecked || 0),
    usersChecked: Number(result.usersChecked || 0),
    usersNeedingBackfill: Number(result.usersNeedingBackfill || 0),
    missingEntries: Number(result.missingEntries || 0),
    existingEntries: Number(result.existingEntries || 0),
    createdEntries: Number(result.createdEntries || 0),
    skippedDeleted: Number(result.skippedDeleted || 0),
    skippedUsers: Number(result.skippedUsers || 0),
    failures: Number(result.failures || (result.status === 'failed' ? 1 : 0) || 0),
    usersSeeded: Number(result.usersSeeded || 0),
    schedulesSeeded: Number(result.schedulesSeeded || 0),
    eligibleSchedulesSeeded: Number(result.eligibleSchedulesSeeded || 0),
    writeLimitReached: Boolean(result.writeLimitReached),
    durationMs: Number(result.durationMs || 0),
  };
}

async function runAdminHttpHandler(req, res, action, handler) {
  applyAdminCors(req, res);

  if (!enforceAdminHttpGuards(req, res)) {
    return;
  }

  let adminContext;

  try {
    adminContext = await authenticateAdminRequest(req);
    const body = await readJsonBody(req);
    await handler({ body, adminContext });
  } catch (error) {
    const status = Number(error?.status || 500);
    const code = String(error?.code || 'admin_request_failed');
    const message = status >= 500
      ? 'Unable to complete this admin request right now.'
      : String(error?.message || 'Unable to complete this admin request.');

    logger.error('admin_request_failed', {
      action,
      status,
      code,
      message: error?.message || '',
      adminUid: adminContext?.uid || '',
    });

    if (adminContext?.uid) {
      await writeAdminAuditLog(adminContext, {
        action,
        status: 'failed',
        summary: message,
        metadata: { code },
      }).catch((auditError) => {
        logger.warn('admin_audit_failure_log_failed', {
          action,
          message: auditError?.message || '',
        });
      });
    }

    res.status(status).json({ error: message, code });
  }
}

async function markPaddleWebhookEventProcessingStarted(event) {
  const eventId = String(event?.event_id || event?.id || '').trim();

  if (!eventId) {
    return { shouldProcess: true, duplicate: false };
  }

  const eventRef = paddleWebhookEventDocRef(eventId);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(eventRef);

    if (!snapshot.exists) {
      transaction.set(eventRef, {
        eventId,
        type: String(event?.event_type || event?.type || '').trim(),
        status: 'processing',
        attempts: 1,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        expiresAt: buildRetentionExpiresAt(PADDLE_WEBHOOK_EVENT_RETENTION_DAYS),
      });

      return { shouldProcess: true, duplicate: false };
    }

    const status = String(snapshot.get('status') || '').trim();
    const attempts = Number(snapshot.get('attempts') || 0);

    if (status === 'processed') {
      return { shouldProcess: false, duplicate: true };
    }

    transaction.set(
      eventRef,
      {
        type: String(event?.event_type || event?.type || '').trim(),
        status: 'processing',
        attempts: attempts + 1,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        expiresAt: buildRetentionExpiresAt(PADDLE_WEBHOOK_EVENT_RETENTION_DAYS),
      },
      { merge: true }
    );

    return { shouldProcess: true, duplicate: false };
  });
}

async function markPaddleWebhookEventProcessed(eventId, payload = {}) {
  if (!eventId) {
    return;
  }

  await paddleWebhookEventDocRef(eventId).set(
    {
      status: 'processed',
      processedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt: buildRetentionExpiresAt(PADDLE_WEBHOOK_EVENT_RETENTION_DAYS),
      ...payload,
    },
    { merge: true }
  );
}

async function markPaddleWebhookEventFailed(eventId, error) {
  if (!eventId) {
    return;
  }

  await paddleWebhookEventDocRef(eventId).set(
    {
      status: 'failed',
      errorMessage: String(error?.message || 'Webhook processing failed.'),
      failedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt: buildRetentionExpiresAt(PADDLE_WEBHOOK_EVENT_RETENTION_DAYS),
    },
    { merge: true }
  );
}

async function markRevenueCatWebhookEventProcessingStarted(event) {
  const eventId = String(event?.id || '').trim();

  if (!eventId) {
    return { shouldProcess: true, duplicate: false };
  }

  const eventRef = revenueCatWebhookEventDocRef(eventId);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(eventRef);

    if (!snapshot.exists) {
      transaction.set(eventRef, {
        eventId,
        type: String(event?.type || '').trim(),
        appUserId: String(event?.app_user_id || '').trim(),
        status: 'processing',
        attempts: 1,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        expiresAt: buildRetentionExpiresAt(REVENUECAT_WEBHOOK_EVENT_RETENTION_DAYS),
      });

      return { shouldProcess: true, duplicate: false };
    }

    const status = String(snapshot.get('status') || '').trim();
    const attempts = Number(snapshot.get('attempts') || 0);

    if (status === 'processed') {
      return { shouldProcess: false, duplicate: true };
    }

    transaction.set(eventRef, {
      type: String(event?.type || '').trim(),
      appUserId: String(event?.app_user_id || '').trim(),
      status: 'processing',
      attempts: attempts + 1,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt: buildRetentionExpiresAt(REVENUECAT_WEBHOOK_EVENT_RETENTION_DAYS),
    }, { merge: true });

    return { shouldProcess: true, duplicate: false };
  });
}

async function markRevenueCatWebhookEventProcessed(eventId, payload = {}) {
  if (!eventId) {
    return;
  }

  await revenueCatWebhookEventDocRef(eventId).set({
    status: 'processed',
    processedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    expiresAt: buildRetentionExpiresAt(REVENUECAT_WEBHOOK_EVENT_RETENTION_DAYS),
    ...payload,
  }, { merge: true });
}

async function markRevenueCatWebhookEventFailed(eventId, error) {
  if (!eventId) {
    return;
  }

  await revenueCatWebhookEventDocRef(eventId).set({
    status: 'failed',
    errorMessage: String(error?.message || 'RevenueCat webhook processing failed.').slice(0, 500),
    failedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    expiresAt: buildRetentionExpiresAt(REVENUECAT_WEBHOOK_EVENT_RETENTION_DAYS),
  }, { merge: true });
}

async function handleRevenueCatWebhookEvent(event) {
  const { entitlementId } = readRevenueCatWebhookConfig();
  const payload = buildRevenueCatSubscriptionSyncPayload(
    event,
    PREMIUM_ENTITLEMENTS,
    FREE_ENTITLEMENTS,
    { entitlementId }
  );

  if (!payload.entitlementMatched) {
    logger.info('revenuecat_webhook_ignored_entitlement', {
      eventId: payload.eventId,
      type: payload.eventType,
      entitlementId,
    });
    return { ignored: true, reason: 'entitlement_not_matched', uid: payload.uid || '' };
  }

  if (!payload.uid) {
    const error = new Error('RevenueCat webhook did not include a stable Firebase uid.');
    error.code = 'revenuecat_missing_uid';
    throw error;
  }

  const result = await applyBillingProviderState({
    uid: payload.uid,
    provider: 'revenuecat',
    entitlement: payload.entitlement,
    subscriptionState: payload.subscriptionState,
    event: readProviderWebhookEvent('revenuecat', event),
  });
  if (!result.applied) {
    if (result.reason === 'invalid_event_order_data') {
      throw new Error('RevenueCat webhook requires valid id and event_timestamp_ms.');
    }
    if (result.reason === 'already_applied_event') {
      await refreshPremiumBillingReconciliationQueue(payload.uid, payload.entitlement, {
        source: 'revenuecat_webhook_replay_repair',
      });
    }
    logger.info('revenuecat_subscription_state_ignored', { uid: payload.uid, eventId: payload.eventId, reason: result.reason });
    return { ignored: true, reason: result.reason, uid: payload.uid };
  }
  await refreshPremiumBillingReconciliationQueue(payload.uid, payload.entitlement, {
    source: 'revenuecat_webhook',
  });

  return { ignored: false, uid: payload.uid, active: payload.entitlement.active, status: payload.entitlement.status };
}


async function handlePaddleWebhookEvent(event) {
  const eventType = String(event?.event_type || event?.type || '').trim();
  const data = event?.data || {};

  switch (eventType) {
    case 'transaction.completed': {
      const firebaseUid = getPaddleTransactionUid(data);

      if (firebaseUid) {
        await applyPaddleTransactionCompletion(firebaseUid, data, event);
      }
      return;
    }
    case 'subscription.created':
    case 'subscription.trialing':
    case 'subscription.activated':
    case 'subscription.updated':
    case 'subscription.past_due':
    case 'subscription.paused':
    case 'subscription.resumed':
    case 'subscription.canceled': {
      await syncPaddleSubscriptionToFirestore(data, { webhookEvent: event });
      return;
    }
    default:
      logger.info('paddle_webhook_ignored_event', { type: eventType });
  }
}


exports.ingestObservabilityRecord = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    applyObservabilityCors(req, res);

    if (req.method === 'OPTIONS') {
      if (!assertAllowedObservabilityOrigin(req, res)) {
        return;
      }

      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed.' });
      return;
    }

    if (!assertAllowedObservabilityOrigin(req, res)) {
      return;
    }

    const body = await readJsonBody(req);
    if (!isValidObservabilityEnvelope(body)) {
      res.status(400).json({ accepted: false, code: 'invalid_observability_record' });
      return;
    }

    // The public endpoint is best effort: anonymous originless native clients
    // remain supported, but no submitted route/message can mint a new budget.
    const caller = resolveIngressCallerIp(req);
    const shard = selectObservabilityBudgetShard(caller, PUBLIC_INGRESS_BUDGET_SHARDS);
    try {
      const decision = await consumeDurableIngressBudgets(OBSERVABILITY_RATE_LIMIT_COLLECTION, [
        { id: ingressBudgetId('observability:caller', caller), windowMs: OBSERVABILITY_BUDGET_WINDOW_MS, limit: OBSERVABILITY_CALLER_MAX_REQUESTS },
        { id: ingressBudgetId('observability:global-shard', shard), windowMs: OBSERVABILITY_BUDGET_WINDOW_MS, limit: OBSERVABILITY_SHARD_MAX_REQUESTS },
      ]);
      if (!decision.allowed) {
        res.status(202).json({ accepted: true, throttled: true });
        return;
      }
    } catch {
      // Avoid amplifying a provider/Firestore outage into unbounded log writes.
      res.status(503).json({ accepted: false, code: 'observability_ingress_unavailable' });
      return;
    }

    const record = sanitizeObservabilityRecord(body);
    const level = resolveObservabilityLogLevel(record);

    const logPayload = {
      type: record.type,
      payload: record.payload,
      context: record.context,
      recordedAt: record.recordedAt,
      receivedAt: record.receivedAt,
      requestOrigin: normalizeSubmissionOrigin(req.headers.origin || ''),
      userAgent: String(req.headers['user-agent'] || '').slice(0, 256),
    };

    if (level === 'error') {
      logger.error('client_observability_record', logPayload);
    } else if (level === 'warn') {
      logger.warn('client_observability_record', logPayload);
    } else {
      logger.info('client_observability_record', logPayload);
    }

    res.status(202).json({ accepted: true });
  }
);

exports.createPaddlePortalSession = onRequest(
  {
    region: REGION,
    secrets: [paddleApiKeySecret],
  },
  async (req, res) => {
    applyCors(req, res);

    if (req.method === 'OPTIONS') {
      if (!assertAllowedPaddleRequestOrigin(req, res)) {
        return;
      }

      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed.' });
      return;
    }

    if (!assertAllowedPaddleRequestOrigin(req, res)) {
      return;
    }

    if (!assertPaddleReady(res)) {
      return;
    }

    const authToken = await authenticateHttpRequest(req);

    if (!authToken?.uid) {
      res
        .status(401)
        .json({ error: 'You must be signed in to manage billing.' });
      return;
    }

    try {
      const billingProfileSnapshot = await billingProfileDocRef(
        authToken.uid
      ).get();
      const paddleCustomerId = String(
        billingProfileSnapshot.get('paddleCustomerId') || ''
      ).trim();
      const subscriptionSnapshot = await subscriptionStateDocRef(authToken.uid).get();
      const paddleSubscriptionId = String(
        subscriptionSnapshot.get('paddleSubscriptionId') || ''
      ).trim();

      if (!paddleCustomerId) {
        res.status(412).json({
          error: 'No Paddle customer profile exists for this user yet.',
        });
        return;
      }

      const session = await callPaddleApi(
        `/customers/${paddleCustomerId}/portal-sessions`,
        {
          method: 'POST',
          body: buildPaddlePortalSessionPayload(paddleSubscriptionId),
        }
      );

      res.status(200).json({ url: session?.urls?.general?.overview || '' });
    } catch (error) {
      logger.error('paddle_portal_session_create_failed', {
        message: error?.message || '',
      });
      res
        .status(500)
        .json({ error: 'Unable to open subscription settings right now.' });
    }
  }
);


exports.createPremiumCheckoutIntent = onRequest(
  {
    region: REGION,
    secrets: [paddleApiKeySecret],
  },
  async (req, res) => {
    applyCors(req, res);

    if (req.method === 'OPTIONS') {
      if (!assertAllowedPaddleRequestOrigin(req, res)) {
        return;
      }

      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed.' });
      return;
    }

    if (!assertAllowedPaddleRequestOrigin(req, res)) {
      return;
    }

    if (!assertPaddleReady(res)) {
      return;
    }

    const authToken = await authenticateHttpRequest(req);

    if (!authToken?.uid) {
      res.status(401).json({ error: 'You must be signed in to start checkout.' });
      return;
    }

    try {
      const body = await readJsonBody(req);
      const billingInterval = normalizeBillingInterval(body?.billingInterval || 'monthly');
      const billingEmail = String(authToken.email || '').trim();

      if (!isUsableBillingEmail(billingEmail) || authToken.email_verified !== true) {
        res.status(412).json({
          error: 'A verified email address is required before starting checkout.',
        });
        return;
      }

      const customerId = await getOrCreatePaddleCustomer(authToken.uid, billingEmail);
      const subscriptions = await fetchPaddleSubscriptionsForCustomer(customerId);
      const eligibility = await resolveTrialEligibilityForUser({
        uid: authToken.uid,
        email: billingEmail,
        paddleCustomerId: customerId,
        subscriptions,
      });
      const checkoutMode = eligibility.trialEligible ? 'trial' : 'paid_only';
      const config = readPaddleConfig();
      const selectedPriceId = resolvePaddleCheckoutPriceId(billingInterval, checkoutMode, config);

      if (!selectedPriceId) {
        res.status(500).json({
          error: checkoutMode === 'paid_only'
            ? 'Paid Premium checkout is not configured yet.'
            : 'Premium trial checkout is not configured yet.',
          code: checkoutMode === 'paid_only'
            ? 'missing_paid_only_price'
            : 'missing_trial_price',
        });
        return;
      }

      await writeSubscriptionState(authToken.uid, {
        paddleCustomerId: customerId,
        provider: 'paddle',
        billingProvider: 'paddle',
        checkoutSessionStatus: 'checkout_intent_ready',
        lastCheckoutMode: checkoutMode,
        lastCheckoutBillingInterval: billingInterval,
        lastCheckoutPriceId: selectedPriceId,
        trialEligible: Boolean(eligibility.trialEligible),
        trialUsed: Boolean(eligibility.trialUsed),
        trialEligibilityStatus: eligibility.trialEligible ? 'eligible' : 'used',
        trialEligibilityReason: eligibility.reason || '',
        lastCheckoutIntentAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      res.status(200).json({
        customerId,
        priceId: selectedPriceId,
        billingInterval,
        checkoutMode,
        trialEligible: Boolean(eligibility.trialEligible),
        trialUsed: Boolean(eligibility.trialUsed),
        trialEligibilityReason: eligibility.reason || '',
      });
    } catch (error) {
      logger.error('premium_checkout_intent_failed', {
        uid: authToken.uid,
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to prepare Premium checkout right now.' });
    }
  }
);

exports.createPaddleCustomerProfile = onRequest(
  {
    region: REGION,
    secrets: [paddleApiKeySecret],
  },
  async (req, res) => {
    applyCors(req, res);

    if (req.method === 'OPTIONS') {
      if (!assertAllowedPaddleRequestOrigin(req, res)) {
        return;
      }

      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed.' });
      return;
    }

    if (!assertAllowedPaddleRequestOrigin(req, res)) {
      return;
    }

    if (!assertPaddleReady(res)) {
      return;
    }

    const authToken = await authenticateHttpRequest(req);

    if (!authToken?.uid) {
      res.status(401).json({ error: 'You must be signed in to upgrade.' });
      return;
    }

    try {
      const billingEmail = String(authToken.email || '').trim();

      if (!isUsableBillingEmail(billingEmail) || authToken.email_verified !== true) {
        res.status(412).json({
          error: 'A verified email address is required before starting checkout.',
        });
        return;
      }

      const customerId = await getOrCreatePaddleCustomer(
        authToken.uid,
        billingEmail
      );

      res.status(200).json({ customerId });
    } catch (error) {
      logger.error('paddle_customer_profile_create_failed', {
        message: error?.message || '',
      });
      res
        .status(500)
        .json({ error: 'Unable to prepare premium checkout right now.' });
    }
  }
);


exports.syncPaddleBillingState = onRequest(
  {
    region: REGION,
    secrets: [paddleApiKeySecret],
  },
  async (req, res) => {
    applyCors(req, res);

    if (req.method === 'OPTIONS') {
      if (!assertAllowedPaddleRequestOrigin(req, res)) {
        return;
      }

      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed.' });
      return;
    }

    if (!assertAllowedPaddleRequestOrigin(req, res)) {
      return;
    }

    if (!assertPaddleReady(res)) {
      return;
    }

    const authToken = await authenticateHttpRequest(req);

    if (!authToken?.uid) {
      res.status(401).json({ error: 'You must be signed in to sync billing.' });
      return;
    }

    try {
      const result = await reconcilePaddleBillingForUser(authToken.uid);
      const entitlementSnapshot = await entitlementDocRef(authToken.uid).get();
      const entitlement = entitlementSnapshot.exists ? entitlementSnapshot.data() || null : null;

      res.status(200).json({
        status: result.status,
        subscriptionId: String(result.subscription?.id || ''),
        entitlement,
      });
    } catch (error) {
      logger.error('paddle_billing_sync_failed', {
        uid: authToken.uid,
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to sync premium access right now.' });
    }
  }
);



function readMealImageRequestConfig() {
  const publicConfig = readPublicSubmissionConfig();
  return {
    allowedOrigins: publicConfig.allowedOrigins,
    allowedOriginPatterns: publicConfig.allowedOriginPatterns,
    rateLimitCollection: String(process.env.MEAL_IMAGE_RATE_LIMIT_COLLECTION || '_mealImageRateLimits').trim() || '_mealImageRateLimits',
    rateLimitWindowMs: clampInteger(process.env.MEAL_IMAGE_RATE_LIMIT_WINDOW_MS, 1_000, 500, 300_000),
    maxUploadBytes: clampInteger(process.env.MEAL_IMAGE_UPLOAD_MAX_BYTES, DEFAULT_MAX_FOOD_IMAGE_BYTES, 16 * 1024, 1024 * 1024),
    maxThumbnailBytes: clampInteger(process.env.MEAL_IMAGE_THUMBNAIL_MAX_BYTES, DEFAULT_MAX_FOOD_IMAGE_THUMBNAIL_BYTES, 4 * 1024, 256 * 1024),
    maxDataUrlBytes: clampInteger(process.env.MEAL_IMAGE_DATA_URL_MAX_BYTES, DEFAULT_MAX_MEAL_IMAGE_DATA_URL_BYTES, 16 * 1024, 1024 * 1024),
  };
}

function getDefaultStorageBucket() {
  const configuredBucket = String(
    process.env.MEAL_IMAGE_STORAGE_BUCKET ||
      process.env.FIREBASE_STORAGE_BUCKET ||
      ''
  ).trim();

  if (configuredBucket) {
    return admin.storage().bucket(configuredBucket);
  }

  return admin.storage().bucket();
}

async function readStorageFileContentType(file) {
  try {
    const [metadata] = await file.getMetadata();
    return String(metadata?.contentType || metadata?.metadata?.contentType || 'image/jpeg').trim() || 'image/jpeg';
  } catch {
    return 'image/jpeg';
  }
}



exports.uploadMealImage = onRequest(
  { region: REGION, timeoutSeconds: 30, memory: '512MiB' },
  async (req, res) => {
    const mealImageConfig = readMealImageRequestConfig();
    if (!assertProtectedRequestOrigin(req, res, mealImageConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    const authToken = await authenticateHttpRequest(req);
    if (!authToken?.uid) {
      res.status(401).json({ code: 'meal_image_auth_required', error: 'Sign in before adding a food photo.' });
      return;
    }

    const body = await readJsonBody(req);
    const validated = validateUploadMealImagePayload(body, authToken.uid, {
      maxBytes: mealImageConfig.maxUploadBytes,
      maxThumbnailBytes: mealImageConfig.maxThumbnailBytes,
    });

    if (!validated.ok) {
      res.status(validated.status).json({ code: validated.code, error: validated.error });
      return;
    }

    const rateAllowed = await enforceDurableSubmissionRateLimit(
      req,
      res,
      buildScopedRateKey('meal_image:upload', authToken.uid),
      mealImageConfig
    );
    if (!rateAllowed) return;

    try {
      const bucket = getDefaultStorageBucket();
      const file = bucket.file(validated.storagePath);
      await file.save(validated.buffer, {
        resumable: false,
        metadata: {
          contentType: validated.contentType,
          metadata: validated.customMetadata,
        },
      });

      if (validated.thumbnail?.buffer?.length) {
        await bucket.file(validated.thumbnail.storagePath).save(validated.thumbnail.buffer, {
          resumable: false,
          metadata: {
            contentType: validated.thumbnail.contentType,
            metadata: {
              ...validated.customMetadata,
              purpose: `${validated.customMetadata.purpose}:thumbnail`,
            },
          },
        });
      }

      logger.info('meal_image_uploaded', {
        uid: authToken.uid,
        storagePath: validated.storagePath,
        contentType: validated.contentType,
        sizeBytes: validated.sizeBytes,
        width: validated.width,
        height: validated.height,
        thumbnailPath: validated.thumbnail?.storagePath || '',
        thumbnailSizeBytes: validated.thumbnail?.sizeBytes || 0,
      });

      res.status(200).json({
        ok: true,
        foodImage: validated.metadata,
        dataUrl: buildMealImageDataUrl(validated.buffer, validated.contentType),
        thumbnailDataUrl: validated.thumbnail?.buffer?.length
          ? buildMealImageDataUrl(validated.thumbnail.buffer, validated.thumbnail.contentType)
          : '',
      });
    } catch (error) {
      logger.error('meal_image_upload_failed', {
        uid: authToken.uid,
        storagePath: validated.storagePath,
        message: error?.message || '',
        code: error?.code || '',
      });
      res.status(502).json({
        code: 'meal_image_storage_unavailable',
        error: 'Couldn’t reach food photo storage. Check your connection and try again.',
      });
    }
  }
);

exports.getMealImageDataUrl = onRequest(
  { region: REGION, timeoutSeconds: 30, memory: '512MiB' },
  async (req, res) => {
    const mealImageConfig = readMealImageRequestConfig();
    if (!assertProtectedRequestOrigin(req, res, mealImageConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    const authToken = await authenticateHttpRequest(req);
    if (!authToken?.uid) {
      res.status(401).json({ code: 'meal_image_auth_required', error: 'Sign in to view this food photo.' });
      return;
    }

    const body = await readJsonBody(req);
    const validated = validateReadMealImagePayload(body, authToken.uid, {
      maxBytes: mealImageConfig.maxDataUrlBytes,
    });

    if (!validated.ok) {
      res.status(validated.status).json({ code: validated.code, error: validated.error });
      return;
    }

    try {
      const bucket = getDefaultStorageBucket();
      const file = bucket.file(validated.storagePath);
      const [metadata] = await file.getMetadata();
      const sizeBytes = Number(metadata?.size || 0);
      if (sizeBytes > validated.maxBytes) {
        res.status(413).json({ code: 'meal_image_too_large', error: 'This food photo is too large to preview.' });
        return;
      }

      const [buffer] = await file.download();
      if (!buffer?.length || buffer.length > validated.maxBytes) {
        res.status(413).json({ code: 'meal_image_too_large', error: 'This food photo is too large to preview.' });
        return;
      }

      const contentType = String(metadata?.contentType || 'image/jpeg').trim() || await readStorageFileContentType(file);
      res.status(200).json({
        ok: true,
        dataUrl: buildMealImageDataUrl(buffer, contentType),
        contentType,
        sizeBytes: buffer.length,
      });
    } catch (error) {
      logger.warn('meal_image_data_url_failed', {
        uid: authToken.uid,
        storagePath: validated.storagePath,
        message: error?.message || '',
        code: error?.code || '',
      });
      res.status(error?.code === 404 ? 404 : 502).json({
        code: error?.code === 404 ? 'meal_image_not_found' : 'meal_image_storage_unavailable',
        error: 'Food photo is unavailable right now.',
      });
    }
  }
);

exports.deleteMealImage = onRequest(
  { region: REGION, timeoutSeconds: 30, memory: '256MiB' },
  async (req, res) => {
    const mealImageConfig = readMealImageRequestConfig();
    if (!assertProtectedRequestOrigin(req, res, mealImageConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    const authToken = await authenticateHttpRequest(req);
    if (!authToken?.uid) {
      res.status(401).json({ code: 'meal_image_auth_required', error: 'Sign in to manage this food photo.' });
      return;
    }

    const body = await readJsonBody(req);
    const validated = validateReadMealImagePayload(body, authToken.uid, {
      maxBytes: mealImageConfig.maxDataUrlBytes,
    });

    if (!validated.ok) {
      res.status(validated.status).json({ code: validated.code, error: validated.error });
      return;
    }

    try {
      const bucket = getDefaultStorageBucket();
      const thumbnailPath = getFoodImageThumbnailStoragePath(validated.storagePath);
      await Promise.all([
        bucket.file(validated.storagePath).delete({ ignoreNotFound: true }),
        thumbnailPath && thumbnailPath !== validated.storagePath
          ? bucket.file(thumbnailPath).delete({ ignoreNotFound: true })
          : Promise.resolve(),
      ]);
      res.status(200).json({ ok: true });
    } catch (error) {
      logger.warn('meal_image_delete_failed', {
        uid: authToken.uid,
        storagePath: validated.storagePath,
        message: error?.message || '',
      });
      res.status(502).json({ code: 'meal_image_delete_failed', error: 'Couldn’t remove this food photo right now.' });
    }
  }
);


exports.lookupBarcodeProduct = onRequest(
  { region: REGION },
  async (req, res) => {
    const scannerConfig = readScannerRequestConfig('barcode');
    if (!assertProtectedRequestOrigin(req, res, scannerConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    const authToken = await authenticateHttpRequest(req);
    if (!authToken?.uid) {
      res.status(401).json({ error: 'Sign in to scan barcodes.' });
      return;
    }

    const body = await readJsonBody(req);
    const barcode = normalizeBarcode(body?.barcode);
    if (!barcode) {
      res.status(400).json({ error: 'Enter a valid barcode.' });
      return;
    }

    const rateAllowed = await enforceDurableSubmissionRateLimit(
      req,
      res,
      buildScopedRateKey('scanner:barcode', authToken.uid),
      scannerConfig
    );
    if (!rateAllowed) {
      logger.warn('barcode_scan_rate_limited', {
        reason: 'app_rate_limit',
      });
      return;
    }

    const serverAccess = await resolveServerFeatureAccessForUser(authToken.uid);
    const usage = await reserveScannerUsage(authToken.uid, 'barcode', serverAccess);
    if (!usage.allowed) {
      logger.warn('barcode_scan_daily_limit_reached', {
        accessTier: usage.accessTier,
        limit: usage.limit,
        usedToday: usage.usedToday,
        bonusRemaining: usage.bonusRemaining,
      });
      sendScannerUsageLimitResponse(res, usage, 'barcode');
      return;
    }

    try {
      const cachedProduct = await readBarcodeCache(barcode);
      if (cachedProduct) {
        res.status(200).json({ ok: true, result: cachedProduct, cached: true });
        return;
      }

      const product = await lookupOpenFoodFactsProduct(barcode);
      if (!product) {
        res.status(404).json({ error: 'Product was not found. Enter details manually.' });
        return;
      }

      await writeBarcodeCache(barcode, product).catch((error) => {
        logger.warn('barcode_cache_write_failed', { barcodeHash: buildScopedRateKey('barcode', barcode), message: error?.message || '' });
      });

      res.status(200).json({ ok: true, result: product, cached: false });
    } catch (error) {
      logger.warn('barcode_lookup_failed', {
        barcodeHash: buildScopedRateKey('barcode', barcode),
        status: error?.status || null,
        message: error?.message || '',
      });
      res.status(error?.status === 404 ? 404 : 502).json({ error: 'Barcode lookup is unavailable. Try manual entry.' });
    }
  }
);

exports.estimateFoodPhoto = onRequest(
  { region: REGION, secrets: [geminiApiKeySecret], timeoutSeconds: 60, memory: '512MiB' },
  async (req, res) => {
    const scannerConfig = readScannerRequestConfig('food_photo');
    if (!assertProtectedRequestOrigin(req, res, scannerConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    const authToken = await authenticateHttpRequest(req);
    if (!authToken?.uid) {
      res.status(401).json({ error: 'Sign in to scan food photos.' });
      return;
    }

    const body = await readJsonBody(req);
    const validated = validateFoodPhotoRequest(body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const failedAttemptGate = await checkFoodPhotoFailedAttemptCooldown(authToken.uid);
    if (!failedAttemptGate.allowed) {
      const cooldownResponse = buildFailedAttemptCooldownResponse(failedAttemptGate);
      logger.warn('food_photo_failed_attempt_cooldown_active', {
        retryAfterMs: cooldownResponse.retryAfterMs,
        failedCount: failedAttemptGate.failedCount,
      });
      res.status(cooldownResponse.status).json(cooldownResponse);
      return;
    }

    const rateAllowed = await enforceDurableSubmissionRateLimit(
      req,
      res,
      buildScopedRateKey('scanner:food_photo', authToken.uid),
      scannerConfig
    );
    if (!rateAllowed) {
      logger.warn('food_photo_scan_rate_limited', {
        reason: 'app_rate_limit',
      });
      return;
    }

    const serverAccess = await resolveServerFeatureAccessForUser(authToken.uid);
    // Reserve the user's daily/bonus allowance and its recovery receipt atomically
    // before any request can reach the external AI provider.
    const reservationId = crypto.randomUUID();
    const usage = await reserveScannerUsage(authToken.uid, 'food_photo', serverAccess, { reservationId });
    if (!usage.allowed) {
      logger.warn('food_photo_scan_daily_limit_reached_before_provider', {
        accessTier: usage.accessTier,
        limit: usage.limit,
        usedToday: usage.usedToday,
        bonusRemaining: usage.bonusRemaining,
      });
      sendScannerUsageLimitResponse(res, usage, 'food_photo');
      return;
    }

    let providerSucceeded = false;
    try {
      const estimate = await callGeminiFoodPhotoEstimate(validated);
      providerSucceeded = true;
      try {
        await settleScannerUsageReservation(authToken.uid, reservationId);
      } catch (settleError) {
        // A successful, potentially billable provider call must retain its quota
        // debit even if the ephemeral receipt cleanup temporarily fails.
        logger.warn('food_photo_scan_reservation_settlement_failed', {
          code: settleError?.code || '',
          message: settleError?.message || '',
        });
      }

      await clearFoodPhotoFailedAttempts(authToken.uid);

      logger.info('food_photo_request_metadata', buildFoodPhotoRequestMetadata(validated, {
        accessTier: usage.accessTier,
        usageSource: usage.source,
        remainingToday: usage.remainingToday,
        bonusRemaining: usage.bonusRemaining,
      }));
      res.status(200).json({ ok: true, estimate });
    } catch (error) {
      if (!providerSucceeded) {
        try {
          await releaseScannerUsageReservation(authToken.uid, reservationId);
        } catch (refundError) {
          // Fail closed: do not claim an uncommitted refund. The recorded debit
          // still protects the external provider while operators investigate.
          logger.error('food_photo_scan_reservation_refund_failed', {
            code: refundError?.code || '',
            message: refundError?.message || '',
          });
        }
      }
      const errorResponse = buildFoodPhotoEstimateErrorResponse(error);
      const shouldRecordFailedAttempt = shouldRecordFoodPhotoFailedAttempt(errorResponse);
      const failedAttemptState = shouldRecordFailedAttempt
        ? await recordFoodPhotoFailedAttempt(authToken.uid, errorResponse.code)
        : { failedCount: 0, cooldownMs: 0 };
      logger.warn('food_photo_estimate_failed', {
        ...buildFoodPhotoEstimateFailureLog(error, errorResponse),
        failedAttemptCount: failedAttemptState.failedCount,
        failedAttemptCooldownMs: failedAttemptState.cooldownMs || 0,
        failedAttemptRecorded: shouldRecordFailedAttempt,
      });

      if (shouldRecordFailedAttempt && failedAttemptState.cooldownMs > 0) {
        const cooldownResponse = buildFailedAttemptCooldownResponse(failedAttemptState);
        res.status(cooldownResponse.status).json(cooldownResponse);
        return;
      }

      res.status(errorResponse.status).json({
        code: errorResponse.code,
        error: errorResponse.error,
      });
    }
  }
);


function createHttpError(status, code, message) {
  const error = new Error(message || code || 'Request failed.');
  error.status = Number(status || 500);
  error.code = String(code || 'request_failed');
  return error;
}

function sendMutationError(res, error, fallback = 'Unable to complete this request right now.') {
  const status = Number(error?.status || 500);
  const code = String(error?.code || 'request_failed');
  const message = status >= 500 ? fallback : String(error?.message || fallback);
  res.status(status).json({ ok: false, code, error: message });
}

function assertTemplateId(value = '') {
  const templateId = String(value || '').trim();
  if (
    !templateId ||
    templateId.length > 140 ||
    templateId.includes('/') ||
    !/^[A-Za-z0-9_-]+$/.test(templateId)
  ) {
    throw createHttpError(400, 'template_invalid_id', 'Saved meal id is invalid.');
  }
  return templateId;
}

async function assertTemplateMutationAccess(uid, action, serverAccess) {
  if (serverAccess?.hasFullAccess) {
    return { allowed: true };
  }

  if (action === 'create') {
    const snapshot = await userTemplatesCollectionRef(uid).limit(FREE_TEMPLATE_LIMIT + 1).get();
    if (snapshot.size >= FREE_TEMPLATE_LIMIT) {
      throw createHttpError(429, 'template_library_limit_reached', 'Free saved meal limit reached. Premium unlocks more saved meals.');
    }
    return { allowed: true };
  }

  if (action === 'manage') {
    const usage = await reserveUsageQuota(uid, 'template_management', serverAccess);
    if (!usage.allowed) {
      const error = createHttpError(429, usage.code || 'template_management_weekly_limit_reached', usage.error || 'Weekly template management limit reached. Premium unlocks more template changes.');
      error.usage = usage;
      throw error;
    }
    return usage;
  }

  return { allowed: true };
}


function getMutableServerCreatedAt(snapshot) {
  if (!snapshot?.exists) {
    return admin.firestore.FieldValue.serverTimestamp();
  }
  return snapshot.get('createdAt') || admin.firestore.FieldValue.serverTimestamp();
}

function getDailyLogEntryDocForManualLog(uid, dayId, idempotencyKey) {
  const stableEntryId = buildManualLogEntryId(idempotencyKey);
  return stableEntryId
    ? userDailyLogEntryDocRef(uid, dayId, stableEntryId)
    : userDailyLogEntriesCollectionRef(uid, dayId).doc();
}

function buildServerEntryWritePayload(entry) {
  return {
    ...buildServerDailyLogEntryPayload(entry),
    loggedAt: admin.firestore.FieldValue.serverTimestamp(),
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
}

function buildServerSummaryWritePayload(dayId, totals, entryCount, contextSnapshot = null, snapshot = null) {
  const payload = {
    ...buildServerDailyLogSummaryPayload(dayId, totals, entryCount, contextSnapshot),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  if (!snapshot?.exists || !snapshot.get('createdAt')) {
    payload.createdAt = admin.firestore.FieldValue.serverTimestamp();
  }

  return payload;
}

async function assertDailyLogManagementAccess(uid, serverAccess) {
  if (serverAccess?.hasFullAccess) {
    return { allowed: true };
  }

  const usage = await reserveUsageQuota(uid, 'daily_log_management', serverAccess);
  if (!usage.allowed) {
    const error = createHttpError(429, usage.code || 'daily_log_management_weekly_limit_reached', usage.error || 'Weekly daily-log edit limit reached. Premium unlocks more history changes.');
    error.usage = usage;
    throw error;
  }
  return usage;
}

async function logDailyEntryFromTemplateServer(uid, template, servings = 1, dayId = getUtcDayKey(), options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) throw createHttpError(401, 'daily_log_auth_required', 'Sign in to log food.');

  const serverAccess = await resolveServerFeatureAccessForUser(safeUid);
  const todayKey = normalizeDayKey(options.todayKey) || getUtcDayKey();
  const safeDayId = assertCanAccessDay(dayId, serverAccess, todayKey);
  const source = options?.source || DAILY_LOG_ENTRY_SOURCE_TYPES.MANUAL;
  const idempotencyKey = buildManualLogIdempotencyKey({
    uid: safeUid,
    dayId: safeDayId,
    source,
    clientActionId: options?.clientActionId || options?.idempotencyKey,
  });
  const dayRef = userDailyLogDocRef(safeUid, safeDayId);
  const entryRef = getDailyLogEntryDocForManualLog(safeUid, safeDayId, idempotencyKey);
  const entry = buildServerLoggedEntryFromTemplate(template, servings, {
    id: entryRef.id,
    source,
    loggedAt: new Date(),
  });
  const contextSnapshot = normalizeServerDailyContextSnapshot(options?.contextSnapshot || null);

  return db.runTransaction(async (transaction) => {
    const daySnap = await transaction.get(dayRef);
    const existingEntrySnap = await transaction.get(entryRef);
    const currentSummary = daySnap.exists
      ? serializeDailyLogSummary(daySnap.id, daySnap.data() || {}) || buildServerDaySummary(safeDayId)
      : buildServerDaySummary(safeDayId);

    if (existingEntrySnap.exists) {
      return {
        alreadyApplied: true,
        entry: serializeDailyLogEntry(existingEntrySnap.id, existingEntrySnap.data() || {}),
        summary: currentSummary,
      };
    }

    const nextTotals = mergeServerDayTotals(currentSummary?.totals, getServerDailyLogEntryTotals(entry), 'add');
    const nextEntryCount = Math.max(0, Number(currentSummary?.entryCount || 0)) + 1;
    const resolvedContextSnapshot = contextSnapshot || currentSummary?.contextSnapshot || null;

    transaction.set(entryRef, buildServerEntryWritePayload(entry));
    transaction.set(dayRef, buildServerSummaryWritePayload(safeDayId, nextTotals, nextEntryCount, resolvedContextSnapshot, daySnap), { merge: true });

    return {
      alreadyApplied: false,
      entry: {
        ...entry,
        id: entryRef.id,
        schemaVersion: 1,
        writeScope: 'daily_log_entry',
        loggedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      summary: buildServerDaySummary(safeDayId, nextTotals, nextEntryCount, { contextSnapshot: resolvedContextSnapshot }),
    };
  });
}

async function logCustomDailyEntryServer(uid, entryInput, dayId = getUtcDayKey(), options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) throw createHttpError(401, 'daily_log_auth_required', 'Sign in to log food.');

  const serverAccess = await resolveServerFeatureAccessForUser(safeUid);
  const todayKey = normalizeDayKey(options.todayKey) || getUtcDayKey();
  const safeDayId = assertCanAccessDay(dayId, serverAccess, todayKey);
  const source = options?.source || entryInput?.source || DAILY_LOG_ENTRY_SOURCE_TYPES.QUICK_LOG;
  const idempotencyKey = buildManualLogIdempotencyKey({
    uid: safeUid,
    dayId: safeDayId,
    source,
    clientActionId: options?.clientActionId || options?.idempotencyKey,
  });
  const dayRef = userDailyLogDocRef(safeUid, safeDayId);
  const entryRef = getDailyLogEntryDocForManualLog(safeUid, safeDayId, idempotencyKey);
  const entry = buildServerDailyLogEntryPayload({
    ...(entryInput || {}),
    id: entryRef.id,
    source,
    loggedAt: new Date(),
  });
  const contextSnapshot = normalizeServerDailyContextSnapshot(options?.contextSnapshot || null);

  return db.runTransaction(async (transaction) => {
    const daySnap = await transaction.get(dayRef);
    const existingEntrySnap = await transaction.get(entryRef);
    const currentSummary = daySnap.exists
      ? serializeDailyLogSummary(daySnap.id, daySnap.data() || {}) || buildServerDaySummary(safeDayId)
      : buildServerDaySummary(safeDayId);

    if (existingEntrySnap.exists) {
      return {
        alreadyApplied: true,
        entry: serializeDailyLogEntry(existingEntrySnap.id, existingEntrySnap.data() || {}),
        summary: currentSummary,
      };
    }

    const nextTotals = mergeServerDayTotals(currentSummary?.totals, getServerDailyLogEntryTotals(entry), 'add');
    const nextEntryCount = Math.max(0, Number(currentSummary?.entryCount || 0)) + 1;
    const resolvedContextSnapshot = contextSnapshot || currentSummary?.contextSnapshot || null;

    transaction.set(entryRef, buildServerEntryWritePayload(entry));
    transaction.set(dayRef, buildServerSummaryWritePayload(safeDayId, nextTotals, nextEntryCount, resolvedContextSnapshot, daySnap), { merge: true });

    return {
      alreadyApplied: false,
      entry: {
        ...entry,
        id: entryRef.id,
        schemaVersion: 1,
        writeScope: 'daily_log_entry',
        loggedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      summary: buildServerDaySummary(safeDayId, nextTotals, nextEntryCount, { contextSnapshot: resolvedContextSnapshot }),
    };
  });
}

async function upsertDailyAdjustmentServer(uid, targetTotals, dayId = getUtcDayKey(), options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) throw createHttpError(401, 'daily_log_auth_required', 'Sign in to adjust this day.');

  const serverAccess = await resolveServerFeatureAccessForUser(safeUid);
  await assertDailyLogManagementAccess(safeUid, serverAccess);
  const todayKey = normalizeDayKey(options.todayKey) || getUtcDayKey();
  const safeDayId = assertCanAccessDay(dayId, serverAccess, todayKey);
  const dayRef = userDailyLogDocRef(safeUid, safeDayId);
  const entryRef = userDailyLogEntryDocRef(safeUid, safeDayId, DAILY_ADJUSTMENT_ENTRY_ID);
  const contextSnapshot = normalizeServerDailyContextSnapshot(options?.contextSnapshot || null);

  return db.runTransaction(async (transaction) => {
    const daySnap = await transaction.get(dayRef);
    const adjustmentSnap = await transaction.get(entryRef);
    const currentSummary = daySnap.exists
      ? serializeDailyLogSummary(daySnap.id, daySnap.data() || {}) || buildServerDaySummary(safeDayId)
      : buildServerDaySummary(safeDayId);
    const existingAdjustment = adjustmentSnap.exists
      ? serializeDailyLogEntry(adjustmentSnap.id, adjustmentSnap.data() || {})
      : null;
    const baseTotals = existingAdjustment
      ? mergeServerDayTotals(currentSummary?.totals, getServerDailyLogEntryTotals(existingAdjustment), 'subtract')
      : normalizeServerDayTotals(currentSummary?.totals || {});
    const baseEntryCount = Math.max(Number(currentSummary?.entryCount || 0) - (existingAdjustment ? 1 : 0), 0);
    const adjustmentEntry = buildAdjustmentEntry(targetTotals, baseTotals);
    const deltaTotals = getServerDailyLogEntryTotals(adjustmentEntry);

    if (isZeroServerDayTotals(deltaTotals)) {
      if (existingAdjustment) {
        transaction.delete(entryRef);
      }
      const nextSummary = buildServerDaySummary(safeDayId, baseEntryCount === 0 ? normalizeServerDayTotals() : baseTotals, baseEntryCount, { contextSnapshot: contextSnapshot || currentSummary?.contextSnapshot || null });
      transaction.set(dayRef, buildServerSummaryWritePayload(safeDayId, nextSummary.totals, nextSummary.entryCount, nextSummary.contextSnapshot, daySnap), { merge: true });
      return { entry: null, removedEntryId: existingAdjustment ? DAILY_ADJUSTMENT_ENTRY_ID : '', summary: nextSummary };
    }

    const nextTotals = mergeServerDayTotals(baseTotals, deltaTotals, 'add');
    const nextEntryCount = baseEntryCount + 1;
    const resolvedContextSnapshot = contextSnapshot || currentSummary?.contextSnapshot || null;
    const nextSummary = buildServerDaySummary(safeDayId, nextTotals, nextEntryCount, { contextSnapshot: resolvedContextSnapshot });

    transaction.set(entryRef, {
      ...buildServerEntryWritePayload(adjustmentEntry),
      loggedAt: adjustmentSnap.exists ? (adjustmentSnap.get('loggedAt') || admin.firestore.FieldValue.serverTimestamp()) : admin.firestore.FieldValue.serverTimestamp(),
      createdAt: getMutableServerCreatedAt(adjustmentSnap),
    }, { merge: true });
    transaction.set(dayRef, buildServerSummaryWritePayload(safeDayId, nextTotals, nextEntryCount, resolvedContextSnapshot, daySnap), { merge: true });

    return {
      entry: {
        ...adjustmentEntry,
        id: DAILY_ADJUSTMENT_ENTRY_ID,
        schemaVersion: 1,
        writeScope: 'daily_log_entry',
        loggedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      removedEntryId: '',
      summary: nextSummary,
    };
  });
}

async function deleteDailyEntryServer(uid, entry, dayId = getUtcDayKey()) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) throw createHttpError(401, 'daily_log_auth_required', 'Sign in to delete this logged item.');
  const entryId = String(entry?.id || '').trim();
  if (!entryId) throw createHttpError(400, 'daily_log_entry_id_required', 'Daily log entry id is required for deletion.');

  const serverAccess = await resolveServerFeatureAccessForUser(safeUid);
  await assertDailyLogManagementAccess(safeUid, serverAccess);
  const safeDayId = assertCanAccessDay(dayId, serverAccess, getUtcDayKey());
  const entryRef = userDailyLogEntryDocRef(safeUid, safeDayId, entryId);
  const dayRef = userDailyLogDocRef(safeUid, safeDayId);

  return db.runTransaction(async (transaction) => {
    const entrySnap = await transaction.get(entryRef);
    const daySnap = await transaction.get(dayRef);
    if (!entrySnap.exists) throw createHttpError(404, 'daily_log_entry_not_found', 'This daily log entry no longer exists.');

    const persistedEntry = serializeDailyLogEntry(entrySnap.id, entrySnap.data() || {});
    const currentSummary = daySnap.exists
      ? serializeDailyLogSummary(daySnap.id, daySnap.data() || {}) || buildServerDaySummary(safeDayId)
      : buildServerDaySummary(safeDayId);
    const nextEntryCount = Math.max(Number(currentSummary?.entryCount || 0) - 1, 0);
    const nextTotals = mergeServerDayTotals(currentSummary?.totals, getServerDailyLogEntryTotals(persistedEntry), 'subtract');
    const nextSummary = buildServerDaySummary(safeDayId, nextEntryCount === 0 ? normalizeServerDayTotals() : nextTotals, nextEntryCount, { contextSnapshot: currentSummary?.contextSnapshot || null });

    transaction.delete(entryRef);

    if (persistedEntry?.source === DAILY_LOG_ENTRY_SOURCE_TYPES.AUTO_LOG && persistedEntry?.autoLogSlotKey) {
      transaction.set(userAutoLogSlotDocRef(safeUid, persistedEntry.autoLogSlotKey), {
        ...buildServerAutoLogSlotPayload({
          templateId: persistedEntry.templateId || '',
          dayId: persistedEntry.autoLoggedForDayKey || safeDayId,
          status: 'deleted',
          entryId: persistedEntry.id,
        }),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        deletedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    }

    transaction.set(dayRef, buildServerSummaryWritePayload(safeDayId, nextSummary.totals, nextSummary.entryCount, nextSummary.contextSnapshot, daySnap), { merge: true });
    return { entryId: persistedEntry.id, summary: nextSummary };
  });
}

async function getDailyLogDaySummaryServer(uid, dayId = getUtcDayKey()) {
  const serverAccess = await resolveServerFeatureAccessForUser(uid);
  const safeDayId = assertCanAccessDay(dayId, serverAccess, getUtcDayKey());
  const snapshot = await userDailyLogDocRef(uid, safeDayId).get();
  return snapshot.exists ? serializeDailyLogSummary(snapshot.id, snapshot.data() || {}) : null;
}

async function listDailyLogDayEntriesServer(uid, dayId = getUtcDayKey()) {
  const serverAccess = await resolveServerFeatureAccessForUser(uid);
  const safeDayId = assertCanAccessDay(dayId, serverAccess, getUtcDayKey());
  const snapshot = await userDailyLogEntriesCollectionRef(uid, safeDayId).orderBy('loggedAt', 'desc').get();
  return snapshot.docs.map((docSnap) => serializeDailyLogEntry(docSnap.id, docSnap.data() || {})).filter(Boolean);
}

async function listDailyLogSummariesPageServer(uid, options = {}) {
  const serverAccess = await resolveServerFeatureAccessForUser(uid);
  const pageSize = normalizeServerHistoryPageSize(options.pageSize);
  const todayKey = normalizeDayKey(options.todayKey) || getUtcDayKey();
  const accessWindow = resolveHistoryAccessWindow({
    serverAccess,
    todayKey,
    requestedStartDayKey: options.startDayKey,
    requestedEndDayKey: options.endDayKey,
  });
  const cursor = normalizeDayKey(options.cursor);
  let query = db.collection(`users/${uid}/daily_logs`).orderBy('dayId', 'desc');

  if (accessWindow.startDayKey) query = query.where('dayId', '>=', accessWindow.startDayKey);
  if (accessWindow.endDayKey) query = query.where('dayId', '<=', accessWindow.endDayKey);
  if (cursor) query = query.startAfter(cursor);
  query = query.limit(pageSize + 1);

  const snapshot = await query.get();
  const normalizedDays = snapshot.docs.map((docSnap) => serializeDailyLogSummary(docSnap.id, docSnap.data() || {})).filter(Boolean);
  const hasMore = normalizedDays.length > pageSize;
  const pageDays = hasMore ? normalizedDays.slice(0, pageSize) : normalizedDays;
  return {
    days: pageDays.sort((a, b) => String(b.dayId || '').localeCompare(String(a.dayId || ''))),
    nextCursor: hasMore ? String(pageDays[pageDays.length - 1]?.dayId || '').trim() || null : null,
    hasMore,
    pageSize,
    limited: accessWindow.limited,
    freeWindowStartDayKey: accessWindow.freeWindowStartDayKey,
  };
}

async function runProtectedDailyLogRequest(req, res, action, handler) {
  const quotaConfig = readScannerRequestConfig('usage_quota');
  if (!assertProtectedRequestOrigin(req, res, quotaConfig, { allowMissingOrigin: true })) return;

  const authToken = await authenticateHttpRequest(req);
  if (!authToken?.uid) {
    res.status(401).json({ ok: false, code: 'daily_log_auth_required', error: 'Sign in to continue.' });
    return;
  }

  try {
    const body = await readHttpJsonBody(req);
    await handler({ uid: authToken.uid, body });
  } catch (error) {
    logger.warn('daily_log_request_failed', {
      action,
      uid: authToken.uid,
      status: Number(error?.status || 500),
      code: String(error?.code || 'daily_log_request_failed'),
      message: error?.message || '',
    });
    sendMutationError(res, error, 'Unable to update daily logs right now.');
  }
}

async function createTemplateServer(uid, templateInput, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) throw createHttpError(401, 'template_auth_required', 'Sign in to save meals.');

  const clientActionId = normalizeCreateActionId(options.clientActionId || options.idempotencyKey);
  const templateId = buildTemplateCreateDocumentId(clientActionId);
  const templateRef = userTemplateDocRef(safeUid, templateId);
  const serverAccess = await resolveServerFeatureAccessForUser(safeUid);
  const payload = normalizeTemplateMutationInput(templateInput, safeUid);
  const now = new Date();

  return db.runTransaction(async (transaction) => {
    const existingSnapshot = await transaction.get(templateRef);

    if (existingSnapshot.exists) {
      return {
        alreadyApplied: true,
        template: buildTemplateReadModel(templateId, existingSnapshot.data() || {}, { createdAt: now, updatedAt: now }),
      };
    }

    const maximumCountSnapshot = await transaction.get(
      userTemplatesCollectionRef(safeUid).limit(MAX_TEMPLATE_LIBRARY_SIZE)
    );
    if (maximumCountSnapshot.size >= MAX_TEMPLATE_LIBRARY_SIZE) {
      throw createHttpError(429, 'template_library_capacity_reached', 'Saved meal library capacity reached. Remove an older saved meal before adding another.');
    }

    if (!serverAccess.hasFullAccess && maximumCountSnapshot.size >= FREE_TEMPLATE_LIMIT) {
      throw createHttpError(429, 'template_library_limit_reached', 'Free saved meal limit reached. Premium unlocks more saved meals.');
    }

    transaction.set(templateRef, {
      ...payload,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return {
      alreadyApplied: false,
      template: buildTemplateReadModel(templateId, payload, { createdAt: now, updatedAt: now }),
    };
  });
}

async function updateTemplateServer(uid, templateId, templateInput) {
  const safeUid = String(uid || '').trim();
  const safeTemplateId = assertTemplateId(templateId);
  if (!safeUid) throw createHttpError(401, 'template_auth_required', 'Sign in to update meals.');

  const serverAccess = await resolveServerFeatureAccessForUser(safeUid);
  await assertTemplateMutationAccess(safeUid, 'manage', serverAccess);

  const templateRef = userTemplateDocRef(safeUid, safeTemplateId);
  const payload = normalizeTemplateMutationInput(templateInput, safeUid);
  const now = new Date();

  return db.runTransaction(async (transaction) => {
    const existingSnapshot = await transaction.get(templateRef);
    if (!existingSnapshot.exists) {
      throw createHttpError(404, 'template_not_found', 'This saved meal no longer exists.');
    }

    const existingData = existingSnapshot.data() || {};
    transaction.set(templateRef, {
      ...payload,
      createdAt: existingData.createdAt || admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return buildTemplateReadModel(safeTemplateId, {
      ...existingData,
      ...payload,
      createdAt: existingData.createdAt || now,
      updatedAt: now,
    }, { createdAt: now, updatedAt: now });
  });
}

async function deleteTemplateServer(uid, templateId) {
  const safeUid = String(uid || '').trim();
  const safeTemplateId = assertTemplateId(templateId);
  if (!safeUid) throw createHttpError(401, 'template_auth_required', 'Sign in to delete meals.');

  const serverAccess = await resolveServerFeatureAccessForUser(safeUid);
  await assertTemplateMutationAccess(safeUid, 'manage', serverAccess);

  await userTemplateDocRef(safeUid, safeTemplateId).delete();
  return safeTemplateId;
}

async function runProtectedTemplateMutation(req, res, action, handler) {
  const quotaConfig = readScannerRequestConfig('usage_quota');
  if (!assertProtectedRequestOrigin(req, res, quotaConfig, { allowMissingOrigin: true })) return;

  const authToken = await authenticateHttpRequest(req);
  if (!authToken?.uid) {
    res.status(401).json({ ok: false, code: 'template_auth_required', error: 'Sign in to continue.' });
    return;
  }

  try {
    const body = await readHttpJsonBody(req);
    await handler({ uid: authToken.uid, body });
  } catch (error) {
    logger.warn('template_mutation_failed', {
      action,
      uid: authToken.uid,
      status: Number(error?.status || 500),
      code: String(error?.code || 'template_mutation_failed'),
      message: error?.message || '',
    });
    sendMutationError(res, error, 'Unable to update saved meals right now.');
  }
}


exports.getDailyLogDaySummary = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedDailyLogRequest(req, res, 'get_daily_log_day_summary', async ({ uid, body }) => {
      const summary = await getDailyLogDaySummaryServer(uid, body?.dayId);
      res.status(200).json({ ok: true, summary });
    });
  }
);

exports.listDailyLogDayEntries = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedDailyLogRequest(req, res, 'list_daily_log_day_entries', async ({ uid, body }) => {
      const entries = await listDailyLogDayEntriesServer(uid, body?.dayId);
      res.status(200).json({ ok: true, entries });
    });
  }
);

exports.listDailyLogSummariesPage = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedDailyLogRequest(req, res, 'list_daily_log_summaries_page', async ({ uid, body }) => {
      const page = await listDailyLogSummariesPageServer(uid, body || {});
      res.status(200).json({ ok: true, ...page });
    });
  }
);

exports.logDailyEntryFromTemplate = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedDailyLogRequest(req, res, 'log_daily_entry_from_template', async ({ uid, body }) => {
      const result = await logDailyEntryFromTemplateServer(uid, body?.template || {}, body?.servings, body?.dayId, {
        source: body?.source,
        clientActionId: body?.clientActionId || body?.idempotencyKey,
        contextSnapshot: body?.contextSnapshot || null,
      });
      res.status(200).json({ ok: true, ...result });
    });
  }
);

exports.logCustomDailyEntry = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedDailyLogRequest(req, res, 'log_custom_daily_entry', async ({ uid, body }) => {
      const result = await logCustomDailyEntryServer(uid, body?.entryInput || body?.entry || {}, body?.dayId, {
        source: body?.source,
        clientActionId: body?.clientActionId || body?.idempotencyKey,
        contextSnapshot: body?.contextSnapshot || null,
      });
      res.status(200).json({ ok: true, ...result });
    });
  }
);

exports.upsertDailyAdjustment = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedDailyLogRequest(req, res, 'upsert_daily_adjustment', async ({ uid, body }) => {
      const result = await upsertDailyAdjustmentServer(uid, body?.targetTotals || {}, body?.dayId, {
        contextSnapshot: body?.contextSnapshot || null,
      });
      res.status(200).json({ ok: true, ...result });
    });
  }
);

exports.deleteDailyEntry = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedDailyLogRequest(req, res, 'delete_daily_entry', async ({ uid, body }) => {
      const result = await deleteDailyEntryServer(uid, body?.entry || {}, body?.dayId);
      res.status(200).json({ ok: true, ...result });
    });
  }
);

exports.createTemplate = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedTemplateMutation(req, res, 'create_template', async ({ uid, body }) => {
      const result = await createTemplateServer(uid, body?.templateInput || body?.template || {}, {
        clientActionId: body?.clientActionId || body?.idempotencyKey,
      });
      res.status(200).json({ ok: true, ...result });
    });
  }
);

exports.updateTemplate = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedTemplateMutation(req, res, 'update_template', async ({ uid, body }) => {
      const template = await updateTemplateServer(uid, body?.templateId, body?.templateInput || body?.template || {});
      res.status(200).json({ ok: true, template });
    });
  }
);

exports.deleteTemplate = onRequest(
  { region: REGION },
  async (req, res) => {
    await runProtectedTemplateMutation(req, res, 'delete_template', async ({ uid, body }) => {
      const templateId = await deleteTemplateServer(uid, body?.templateId);
      res.status(200).json({ ok: true, templateId });
    });
  }
);

exports.checkUsageQuota = onRequest(
  { region: REGION },
  async (req, res) => {
    const quotaConfig = readScannerRequestConfig('usage_quota');
    if (!assertProtectedRequestOrigin(req, res, quotaConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    const authToken = await authenticateHttpRequest(req);
    if (!authToken?.uid) {
      res.status(401).json({ error: 'Sign in to continue.' });
      return;
    }

    const body = await readJsonBody(req);
    const type = String(body?.type || '').trim();
    const config = getUsageQuotaConfig(type);
    if (!config) {
      res.status(400).json({ code: 'usage_quota_invalid_type', error: 'Unknown usage limit.' });
      return;
    }

    const serverAccess = await resolveServerFeatureAccessForUser(authToken.uid);
    const usage = await getUsageQuota(authToken.uid, type, serverAccess);
    res.status(200).json(usage);
  }
);

exports.reserveUsageQuota = onRequest(
  { region: REGION },
  async (req, res) => {
    const quotaConfig = readScannerRequestConfig('usage_quota');
    if (!assertProtectedRequestOrigin(req, res, quotaConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    const authToken = await authenticateHttpRequest(req);
    if (!authToken?.uid) {
      res.status(401).json({ error: 'Sign in to continue.' });
      return;
    }

    const body = await readJsonBody(req);
    const type = String(body?.type || '').trim();
    const config = getUsageQuotaConfig(type);
    if (!config) {
      res.status(400).json({ code: 'usage_quota_invalid_type', error: 'Unknown usage limit.' });
      return;
    }

    const serverAccess = await resolveServerFeatureAccessForUser(authToken.uid);
    const usage = await reserveUsageQuota(authToken.uid, type, serverAccess);
    if (!usage.allowed) {
      res.status(429).json(usage);
      return;
    }

    res.status(200).json(usage);
  }
);

exports.paddleWebhook = onRequest(
  {
    region: REGION,
    secrets: [paddleWebhookSecretSecret],
  },
  async (req, res) => {
    const { paddleWebhookSecret, webhookToleranceSeconds } =
      readPaddleWebhookConfig();

    if (!paddleWebhookSecret) {
      logger.error('paddle_webhook_not_configured');
      res.status(500).send('Paddle webhook is not configured.');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).send('Method not allowed');
      return;
    }

    const signature = req.headers['paddle-signature'];

    if (!signature) {
      res.status(400).send('Missing Paddle signature header.');
      return;
    }

    if (!verifyPaddleWebhookSignature({
      rawBody: req.rawBody,
      signatureHeader: signature,
      secretKey: paddleWebhookSecret,
      toleranceSeconds: webhookToleranceSeconds,
    })) {
      logger.error('paddle_webhook_signature_failed');
      res.status(400).send('Webhook signature verification failed.');
      return;
    }

    let event;

    try {
      event = JSON.parse(req.rawBody.toString('utf8'));
    } catch (error) {
      res.status(400).send('Invalid webhook payload.');
      return;
    }

    const eventId = String(event?.event_id || event?.id || '').trim();
    const eventType = String(event?.event_type || event?.type || '').trim();

    try {
      const processingDecision = await markPaddleWebhookEventProcessingStarted(event);

      if (!processingDecision.shouldProcess) {
        logger.info('paddle_webhook_duplicate_ignored', {
          eventId,
          type: eventType,
        });
        res.json({ received: true, duplicate: true });
        return;
      }

      await handlePaddleWebhookEvent(event);
      await markPaddleWebhookEventProcessed(eventId, {
        type: eventType,
      });

      res.json({ received: true });
    } catch (error) {
      await markPaddleWebhookEventFailed(eventId, error);
      logger.error('paddle_webhook_processing_failed', {
        eventId,
        type: eventType,
        message: error?.message || '',
      });
      res.status(500).send('Webhook processing failed.');
    }
  }
);

exports.revenueCatWebhook = onRequest(
  {
    region: REGION,
    secrets: [revenueCatWebhookAuthorizationSecret],
  },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method not allowed');
      return;
    }

    const { webhookAuthorization } = readRevenueCatWebhookConfig();

    if (!webhookAuthorization) {
      logger.error('revenuecat_webhook_not_configured');
      res.status(500).send('RevenueCat webhook is not configured.');
      return;
    }

    if (!verifyRevenueCatWebhookAuthorization({
      authorizationHeader: req.headers.authorization,
      expectedAuthorization: webhookAuthorization,
    })) {
      logger.error('revenuecat_webhook_authorization_failed');
      res.status(401).send('RevenueCat webhook authorization failed.');
      return;
    }

    let body;

    try {
      body = req.rawBody?.length
        ? JSON.parse(req.rawBody.toString('utf8'))
        : req.body || {};
    } catch (error) {
      res.status(400).send('Invalid webhook payload.');
      return;
    }

    const event = body?.event || body || {};
    const { allowedEnvironments } = readRevenueCatWebhookConfig();
    if (!allowedEnvironments) {
      logger.error('revenuecat_webhook_environment_policy_missing');
      res.status(503).send('RevenueCat webhook environment policy is not configured.');
      return;
    }
    if (!isAllowedRevenueCatEnvironment(event?.environment, allowedEnvironments)) {
      logger.warn('revenuecat_webhook_environment_denied', { environment: String(event?.environment || '').slice(0, 24) });
      res.status(403).send('RevenueCat event environment is not allowed.');
      return;
    }
    const eventId = String(event?.id || '').trim();
    const eventType = String(event?.type || '').trim();

    try {
      const processingDecision = await markRevenueCatWebhookEventProcessingStarted(event);

      if (!processingDecision.shouldProcess) {
        logger.info('revenuecat_webhook_duplicate_ignored', {
          eventId,
          type: eventType,
        });
        res.json({ received: true, duplicate: true });
        return;
      }

      const result = await handleRevenueCatWebhookEvent(event);
      await markRevenueCatWebhookEventProcessed(eventId, {
        type: eventType,
        uid: result.uid || '',
        ignored: Boolean(result.ignored),
        reason: result.reason || '',
      });

      res.json({ received: true, ignored: Boolean(result.ignored) });
    } catch (error) {
      await markRevenueCatWebhookEventFailed(eventId, error);
      logger.error('revenuecat_webhook_processing_failed', {
        eventId,
        type: eventType,
        message: error?.message || '',
        code: error?.code || '',
      });
      res.status(500).send('Webhook processing failed.');
    }
  }
);

function clampInteger(rawValue, fallbackValue, minimum, maximum) {
  const parsedValue = Number.parseInt(String(rawValue || ''), 10);

  if (!Number.isFinite(parsedValue)) {
    return fallbackValue;
  }

  return Math.min(Math.max(parsedValue, minimum), maximum);
}

function readPublicSubmissionConfig() {
  return {
    allowedOrigins: parseAllowedOrigins(
      process.env.PUBLIC_SUBMISSION_ALLOWED_ORIGINS ||
        process.env.PUBLIC_ALLOWED_ORIGINS ||
        process.env.PADDLE_ALLOWED_ORIGINS
    ),
    allowedOriginPatterns: parseAllowedOriginPatterns(
      process.env.PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS ||
        process.env.PUBLIC_ALLOWED_ORIGIN_PATTERNS
    ),
    rateLimitCollection: String(process.env.PUBLIC_SUBMISSION_RATE_LIMIT_COLLECTION || '_publicSubmissionRateLimits').trim() || '_publicSubmissionRateLimits',
    rateLimitWindowMs: clampInteger(process.env.PUBLIC_SUBMISSION_RATE_LIMIT_WINDOW_MS, 10_000, 1_000, 300_000),
  };
}



function readScannerRequestConfig(type = 'barcode') {
  const publicConfig = readPublicSubmissionConfig();
  const defaultWindow = type === 'food_photo' ? 2_000 : 1_500;
  return {
    allowedOrigins: publicConfig.allowedOrigins,
    allowedOriginPatterns: publicConfig.allowedOriginPatterns,
    rateLimitCollection: String(process.env.SCANNER_RATE_LIMIT_COLLECTION || '_scannerRateLimits').trim() || '_scannerRateLimits',
    rateLimitWindowMs: clampInteger(
      type === 'food_photo'
        ? process.env.FOOD_SCAN_RATE_LIMIT_WINDOW_MS
        : process.env.BARCODE_SCAN_RATE_LIMIT_WINDOW_MS,
      defaultWindow,
      1_000,
      300_000
    ),
  };
}

function readBarcodeCacheConfig() {
  return {
    collection: String(process.env.BARCODE_PRODUCT_CACHE_COLLECTION || 'barcodeProductCache').trim() || 'barcodeProductCache',
  };
}

function readFoodPhotoScanConfig() {
  return {
    geminiApiKey: readSecretValue(geminiApiKeySecret, 'GEMINI_API_KEY'),
    model: String(process.env.GEMINI_FOOD_SCAN_MODEL || 'gemini-2.5-flash-lite').trim() || 'gemini-2.5-flash-lite',
    timeoutMs: clampInteger(process.env.FOOD_SCAN_TIMEOUT_MS, 20_000, 5_000, 60_000),
  };
}


function buildFoodPhotoEstimateErrorResponse(error = {}) {
  if (error?.code === 'not_configured') {
    return {
      status: 503,
      code: 'food_scan_not_configured',
      error: 'Meal scan is not configured yet. Use Manual for now.',
    };
  }

  if (error?.status === 429) {
    return {
      status: 429,
      code: 'food_scan_rate_limited',
      error: 'Meal scan is rate-limited right now. Try again later or use Manual.',
    };
  }

  if (error?.status === 401 || error?.status === 403) {
    return {
      status: 503,
      code: 'food_scan_provider_auth_failed',
      error: 'Meal scan is not configured yet. Use Manual for now.',
    };
  }

  if (error?.status === 400 || error?.providerStatus === 'INVALID_ARGUMENT') {
    return {
      status: 502,
      code: 'food_scan_request_invalid',
      error: 'Meal scan needs a server update. Use Manual for now.',
    };
  }

  if (error?.code === 'empty_estimate') {
    return {
      status: 422,
      code: 'food_scan_no_estimate',
      error: 'We couldn’t estimate this photo. Retake with the food clearly visible or use Manual.',
    };
  }

  if (error?.code === 'parse_failed') {
    if ([500, 502, 503, 504].includes(Number(error?.primaryStatus || error?.status || 0))) {
      return {
        status: 502,
        code: 'food_scan_provider_unavailable',
        error: 'Meal Scan is busy right now. Try again shortly.',
      };
    }

    return {
      status: 502,
      code: 'food_scan_parse_failed',
      error: 'Meal scan returned an unreadable estimate. Try again or use Manual.',
    };
  }

  if (error?.name === 'AbortError') {
    return {
      status: 504,
      code: 'food_scan_provider_unavailable',
      error: 'Meal Scan is busy right now. Try again shortly.',
    };
  }

  if ([500, 502, 503, 504].includes(Number(error?.status || 0))) {
    return {
      status: 502,
      code: 'food_scan_provider_unavailable',
      error: 'Meal Scan is busy right now. Try again shortly.',
    };
  }

  return {
    status: 502,
    code: 'food_scan_unavailable',
    error: 'Meal Scan is busy right now. Try again shortly.',
  };
}

function buildFoodPhotoEstimateFailureLog(error = {}, errorResponse = {}) {
  return {
    reason: error?.code || error?.message || 'unknown',
    status: error?.status || null,
    code: errorResponse.code,
    model: error?.model || null,
    requestMode: error?.requestMode || null,
    fallbackAttempted: Boolean(error?.fallbackAttempted),
    providerStatus: error?.providerStatus || null,
    providerCode: error?.providerCode || null,
    providerMessage: error?.providerMessage || null,
    primaryStatus: error?.primaryStatus || null,
    primaryProviderStatus: error?.primaryProviderStatus || null,
    primaryProviderCode: error?.primaryProviderCode || null,
    primaryProviderMessage: error?.primaryProviderMessage || null,
  };
}


function getUsageQuotaConfig(type = '') {
  const safeType = String(type || '').trim();
  return USAGE_QUOTA_LIMITS[safeType] || null;
}

function getScannerUsageConfig(type = 'barcode') {
  return getUsageQuotaConfig(type) || USAGE_QUOTA_LIMITS.barcode;
}

function getUsageQuotaDocRef(uid = '') {
  return db.collection(USAGE_QUOTA_COLLECTION).doc(String(uid || '').trim());
}

function buildInitialScannerBonusState(uid = '') {
  return {
    uid,
    bonusVersion: SCANNER_USAGE_BONUS_VERSION,
    foodPhotoBonusRemaining: SCANNER_USAGE_LIMITS.food_photo.signupBonus,
    barcodeBonusRemaining: SCANNER_USAGE_LIMITS.barcode.signupBonus,
    voiceLogBonusRemaining: SCANNER_USAGE_LIMITS.voice_log.signupBonus,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
}

function getScannerQuotaErrorMessage(config, limit, accessTier, bonusRemaining = 0) {
  const label = config.label || 'Scanner';
  const planLabel = accessTier === SERVER_ACCESS_TIERS.PREMIUM || accessTier === SERVER_ACCESS_TIERS.ADMIN
    ? 'Premium'
    : 'Free';
  if (accessTier === SERVER_ACCESS_TIERS.FREE && Number(bonusRemaining || 0) <= 0) {
    return `${label} daily limit reached. Free users get ${limit} per day. Upgrade for higher scanner limits.`;
  }
  return `${label} daily limit reached. ${planLabel} users get ${limit} per day.`;
}

function buildUsageQuotaPatch(config, state, increment = false) {
  const groupKey = state.groupKey;
  const countFieldPath = `${groupKey}.${config.countField}`;
  const patch = {
    uid: state.uid,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    [`${groupKey}.periodKey`]: state.periodKey,
    [`${groupKey}.resetAt`]: state.resetAt,
    [`${groupKey}.updatedAt`]: admin.firestore.FieldValue.serverTimestamp(),
  };

  if (!state.samePeriod) {
    patch[countFieldPath] = increment ? 1 : 0;
    return patch;
  }

  if (increment) {
    patch[countFieldPath] = admin.firestore.FieldValue.increment(1);
  }

  return patch;
}

function buildUsageQuotaErrorMessage(config, state) {
  if (config.error) return config.error;
  const limit = state.limit === Infinity ? '' : ` ${state.limit}`;
  const period = state.period === 'weekly' ? 'weekly' : state.period === 'monthly' ? 'monthly' : 'daily';
  return `${config.label || 'Usage'} ${period} limit reached.${limit ? ` Limit: ${limit}.` : ''}`;
}

async function getUsageQuota(uid, type, serverAccess = {}, options = {}) {
  const safeUid = String(uid || '').trim();
  const config = getUsageQuotaConfig(type);
  if (!safeUid || !config) {
    const error = new Error('usage_quota_invalid_request');
    error.code = 'usage_quota_invalid_request';
    throw error;
  }

  const now = options.now || new Date();
  const usageSnapshot = await getUsageQuotaDocRef(safeUid).get();
  const usageData = usageSnapshot.exists ? usageSnapshot.data() || {} : {};
  const periodInfo = getUsagePeriodInfo(config.period, now);
  const group = usageData[periodInfo.groupKey] || {};
  const state = buildUsageQuotaState({ config, group, access: serverAccess, now, increment: false });
  return {
    ...buildUsageQuotaResponse(state, {
      ...config,
      error: buildUsageQuotaErrorMessage(config, state),
    }),
    hasFullAccess: Boolean(serverAccess.hasFullAccess),
  };
}

async function reserveUsageQuota(uid, type, serverAccess = {}, options = {}) {
  const safeUid = String(uid || '').trim();
  const config = getUsageQuotaConfig(type);
  if (!safeUid || !config) {
    const error = new Error('usage_quota_invalid_request');
    error.code = 'usage_quota_invalid_request';
    throw error;
  }

  const now = options.now || new Date();
  const usageDocRef = getUsageQuotaDocRef(safeUid);

  return db.runTransaction(async (transaction) => {
    const usageSnapshot = await transaction.get(usageDocRef);
    const usageData = usageSnapshot.exists ? usageSnapshot.data() || {} : {};
    const periodInfo = getUsagePeriodInfo(config.period, now);
    const group = usageData[periodInfo.groupKey] || {};
    const state = buildUsageQuotaState({ config, group, access: serverAccess, now, increment: true });
    state.uid = safeUid;
    state.samePeriod = String(group?.periodKey || '') === state.periodKey;

    if (!state.allowed) {
      return {
        ...buildUsageQuotaResponse(state, {
          ...config,
          error: buildUsageQuotaErrorMessage(config, state),
        }),
        hasFullAccess: Boolean(serverAccess.hasFullAccess),
      };
    }

    if (!state.unlimited) {
      transaction.set(usageDocRef, buildUsageQuotaPatch(config, state, true), { merge: true });
    }

    return {
      ...buildUsageQuotaResponse(state, config),
      hasFullAccess: Boolean(serverAccess.hasFullAccess),
    };
  });
}


async function reserveScannerUsage(uid, type, serverAccess = {}, options = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) {
    const error = new Error('scanner_auth_required');
    error.code = 'scanner_auth_required';
    throw error;
  }

  const config = getScannerUsageConfig(type);
  const now = new Date();
  const usageDocRef = getUsageQuotaDocRef(safeUid);
  const bonusDocRef = db.collection(SCANNER_BONUS_COLLECTION).doc(safeUid);
  const reservationId = type === 'food_photo' ? String(options.reservationId || '').trim() : '';
  // Every food-photo debit must carry an atomic recovery receipt. Barcode and
  // other scanner types retain their existing receipt-free reservation path.
  if (type === 'food_photo' && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reservationId)) {
    throw new Error('food_photo_reservation_id_required');
  }
  const reservationRef = reservationId ? db.collection(FOOD_SCAN_RESERVATIONS_COLLECTION).doc(reservationId) : null;

  return db.runTransaction(async (transaction) => {
    const [usageSnapshot, bonusSnapshot] = await Promise.all([
      transaction.get(usageDocRef),
      transaction.get(bonusDocRef),
    ]);
    const usageData = usageSnapshot.exists ? usageSnapshot.data() || {} : {};
    const periodInfo = getUsagePeriodInfo(config.period, now);
    const group = usageData[periodInfo.groupKey] || {};
    const existingBonus = bonusSnapshot.exists ? bonusSnapshot.data() || {} : buildInitialScannerBonusState(safeUid);
    const currentBonusRemaining = Math.max(0, Number(existingBonus[config.bonusField] ?? config.signupBonus));
    const state = buildUsageQuotaState({ config, group, access: serverAccess, now, increment: true });
    state.uid = safeUid;
    state.samePeriod = String(group?.periodKey || '') === state.periodKey;

    if (state.allowed) {
      transaction.set(usageDocRef, buildUsageQuotaPatch(config, state, true), { merge: true });
      if (!bonusSnapshot.exists) {
        transaction.set(bonusDocRef, existingBonus, { merge: true });
      }
      if (reservationRef) {
        transaction.create(reservationRef, {
          uid: safeUid, type, status: 'reserved', source: 'daily_limit',
          groupKey: state.groupKey, periodKey: state.periodKey,
          countField: config.countField,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
      return {
        allowed: true,
        source: 'daily_limit',
        dayKey: state.periodKey,
        periodKey: state.periodKey,
        resetAt: state.resetAt,
        limit: state.limit,
        usedToday: state.used,
        remainingToday: state.remaining,
        bonusRemaining: currentBonusRemaining,
        accessTier: state.accessTier,
      };
    }

    if (!state.premiumLike && currentBonusRemaining > 0) {
      const bonusState = { ...state, allowed: true, used: state.currentCount + 1, remaining: 0 };
      transaction.set(usageDocRef, {
        ...buildUsageQuotaPatch(config, bonusState, true),
        [`${bonusState.groupKey}.${config.bonusUsedField}`]: admin.firestore.FieldValue.increment(1),
      }, { merge: true });
      transaction.set(bonusDocRef, {
        ...existingBonus,
        uid: safeUid,
        bonusVersion: SCANNER_USAGE_BONUS_VERSION,
        [config.bonusField]: admin.firestore.FieldValue.increment(-1),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
      if (reservationRef) {
        transaction.create(reservationRef, {
          uid: safeUid, type, status: 'reserved', source: 'signup_bonus',
          groupKey: state.groupKey, periodKey: state.periodKey,
          countField: config.countField,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
      return {
        allowed: true,
        source: 'signup_bonus',
        dayKey: bonusState.periodKey,
        periodKey: bonusState.periodKey,
        resetAt: bonusState.resetAt,
        limit: bonusState.limit,
        usedToday: bonusState.used,
        remainingToday: 0,
        bonusRemaining: currentBonusRemaining - 1,
        accessTier: bonusState.accessTier,
      };
    }

    return {
      allowed: false,
      code: config.code,
      error: getScannerQuotaErrorMessage(config, state.limit, state.accessTier, currentBonusRemaining),
      dayKey: state.periodKey,
      periodKey: state.periodKey,
      resetAt: state.resetAt,
      limit: state.limit,
      usedToday: state.currentCount,
      remainingToday: 0,
      bonusRemaining: currentBonusRemaining,
      accessTier: state.accessTier,
    };
  });
}

async function settleScannerUsageReservation(uid, reservationId) {
  const receiptRef = db.collection(FOOD_SCAN_RESERVATIONS_COLLECTION).doc(String(reservationId || '').trim());
  // A successful provider call has already consumed the reserved unit.
  // Deleting only the receipt never modifies the quota or signup bonus.
  await db.runTransaction(async (transaction) => {
    const receipt = await transaction.get(receiptRef);
    if (!receipt.exists) return;
    if (receipt.get('uid') !== uid || receipt.get('type') !== 'food_photo') {
      throw new Error('scanner_reservation_owner_mismatch');
    }
    transaction.delete(receiptRef);
  });
}

async function releaseScannerUsageReservation(uid, reservationId) {
  const safeUid = String(uid || '').trim();
  const receiptRef = db.collection(FOOD_SCAN_RESERVATIONS_COLLECTION).doc(String(reservationId || '').trim());
  const quotaRef = getUsageQuotaDocRef(safeUid);
  const bonusRef = db.collection(SCANNER_BONUS_COLLECTION).doc(safeUid);
  return db.runTransaction(async (transaction) => {
    const receiptSnap = await transaction.get(receiptRef);
    if (!receiptSnap.exists) return { released: false, reason: 'already_closed' };
    const receipt = receiptSnap.data() || {};
    if (receipt.uid !== safeUid || receipt.type !== 'food_photo') {
      throw new Error('scanner_reservation_owner_mismatch');
    }
    // Firestore transaction reads precede *all* writes, including the receipt deletion.
    const quotaSnap = await transaction.get(quotaRef);
    const quotaData = quotaSnap.exists ? quotaSnap.data() || {} : {};
    const group = quotaData.daily || {};
    const plan = buildScannerReservationReleasePlan(receipt, group);
    if (!plan.valid) throw new Error('scanner_reservation_invalid');

    const bonusSnap = plan.refundSignupBonus ? await transaction.get(bonusRef) : null;
    if (plan.refundSignupBonus && !bonusSnap.exists) {
      throw new Error('scanner_reservation_bonus_missing');
    }

    if (plan.refundCount && quotaSnap.exists) {
      const patch = {
        'daily.foodPhotoScanCount': admin.firestore.FieldValue.increment(-1),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      if (plan.refundBonusUsed) {
        patch['daily.foodPhotoBonusUsed'] = admin.firestore.FieldValue.increment(-1);
      }
      transaction.set(quotaRef, patch, { merge: true });
    }
    if (plan.refundSignupBonus) {
      transaction.update(bonusRef, {
        foodPhotoBonusRemaining: admin.firestore.FieldValue.increment(1),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    // The receipt is the one-shot refund authorization. Its deletion and any
    // quota/bonus restoration are atomic and safe under concurrent retries.
    transaction.delete(receiptRef);
    return { released: true, source: receipt.source, refundCount: plan.refundCount };
  });
}


function getFoodScanFailedAttemptDocRef(uid) {
  const safeUid = String(uid || '').trim();
  return db.collection(FOOD_SCAN_FAILED_ATTEMPT_COLLECTION).doc(safeUid || 'unknown');
}

function buildFailedAttemptCooldownResponse(state = {}) {
  const retryAfterMs = Math.max(0, Number(state.cooldownMs || 0));
  const retryAfterSeconds = formatRetryAfterSeconds(retryAfterMs);
  return {
    status: 429,
    code: 'food_scan_failed_attempt_cooldown',
    error: `Meal Scan is paused for ${retryAfterSeconds >= 60 ? `${Math.ceil(retryAfterSeconds / 60)} minute${Math.ceil(retryAfterSeconds / 60) === 1 ? '' : 's'}` : `${retryAfterSeconds} second${retryAfterSeconds === 1 ? '' : 's'}`}. Try a clearer photo shortly, or use Manual/Barcode instead.`,
    retryAfterSeconds,
    retryAfterMs: retryAfterSeconds * 1000,
  };
}


function shouldRecordFoodPhotoFailedAttempt(errorResponse = {}) {
  return ['food_scan_no_estimate', 'food_scan_parse_failed'].includes(String(errorResponse.code || ''));
}

async function checkFoodPhotoFailedAttemptCooldown(uid) {
  const ref = getFoodScanFailedAttemptDocRef(uid);
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const existing = snapshot.exists ? snapshot.data() || {} : {};
    const state = buildFoodScanFailedAttemptBlockedState(existing, {
      now: new Date(),
      config: FOOD_SCAN_FAILED_ATTEMPT_CONFIG,
    });

    if (state.resetStaleState && snapshot.exists) {
      transaction.delete(ref);
    }

    return state;
  });
}

async function recordFoodPhotoFailedAttempt(uid, reasonCode = '') {
  const ref = getFoodScanFailedAttemptDocRef(uid);
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const existing = snapshot.exists ? snapshot.data() || {} : {};
    const state = buildFoodScanFailedAttemptState(existing, {
      now: new Date(),
      config: FOOD_SCAN_FAILED_ATTEMPT_CONFIG,
    });

    transaction.set(ref, {
      uid,
      failedCount: state.failedCount,
      windowStartedAtMs: state.windowStartedAtMs,
      lastFailedAtMs: Date.now(),
      cooldownUntilMs: state.cooldownUntilMs || 0,
      cooldownLevel: state.cooldownLevel || 0,
      lastReasonCode: String(reasonCode || '').slice(0, 80),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    return state;
  });
}

async function clearFoodPhotoFailedAttempts(uid) {
  try {
    await getFoodScanFailedAttemptDocRef(uid).delete();
  } catch (error) {
    logger.warn('food_photo_failed_attempt_clear_failed', {
      message: error?.message || '',
    });
  }
}

function sendScannerUsageLimitResponse(res, usage, type = 'barcode') {
  const config = getScannerUsageConfig(type);
  res.status(429).json({
    code: usage.code || config.code,
    error: usage.error || getScannerQuotaErrorMessage(config, usage.limit, usage.accessTier, usage.bonusRemaining),
    limit: usage.limit,
    usedToday: usage.usedToday,
    remainingToday: usage.remainingToday,
    bonusRemaining: usage.bonusRemaining,
    dayKey: usage.dayKey,
    periodKey: usage.periodKey || usage.dayKey,
    resetAt: usage.resetAt || '',
  });
}

function buildFoodPhotoRequestMetadata(validated = {}, extra = {}) {
  const imageBase64 = String(validated.imageBase64 || '');
  const sizeBytes = Math.max(0, Math.round(Number(validated.sizeBytes || 0)));
  return {
    contentType: String(validated.contentType || ''),
    sizeBytes,
    sizeKb: Math.round(sizeBytes / 1024),
    width: Math.max(0, Math.round(Number(validated.width || 0))),
    height: Math.max(0, Math.round(Number(validated.height || 0))),
    base64Length: imageBase64.length,
    base64Kb: Math.round(imageBase64.length / 1024),
    ...extra,
  };
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    const text = await response.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { response, json, text };
  } finally {
    clearTimeout(timeout);
  }
}

async function readBarcodeCache(barcode) {
  const { collection } = readBarcodeCacheConfig();
  const snapshot = await db.collection(collection).doc(barcode).get();
  if (!snapshot.exists) return null;
  const data = snapshot.data() || {};
  const expiresAt = data.expiresAt?.toMillis?.() || 0;
  if (expiresAt && expiresAt < Date.now()) return null;
  return sanitizeCachedBarcodeProduct(data);
}

async function writeBarcodeCache(barcode, product) {
  if (!barcode || !product || !isBarcodeNutritionResultUsable(product)) return;
  const { collection } = readBarcodeCacheConfig();
  await db.collection(collection).doc(barcode).set({
    ...product,
    cachedAt: admin.firestore.FieldValue.serverTimestamp(),
    expiresAt: getBarcodeCacheExpiresAt(admin),
  }, { merge: true });
}

async function lookupOpenFoodFactsProduct(barcode) {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=code,product_name,product_name_en,generic_name,generic_name_en,brands,brands_tags,serving_size,serving_quantity,quantity,nutriments`;
  const { response, json } = await fetchJsonWithTimeout(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'User-Agent': 'fitmacros/1.0 (nutrition barcode lookup)',
    },
  }, 12_000);

  if (!response.ok) {
    const error = new Error('barcode_lookup_failed');
    error.status = response.status;
    throw error;
  }

  return normalizeOpenFoodFactsProduct(json, barcode);
}

async function callGeminiFoodPhotoEstimate({ imageBase64, contentType }) {
  const config = readFoodPhotoScanConfig();
  if (!config.geminiApiKey) {
    const error = new Error('gemini_not_configured');
    error.code = 'not_configured';
    throw error;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;
  try {
    return await callGeminiFoodPhotoEstimateAttempt({
      url,
      timeoutMs: config.timeoutMs,
      model: config.model,
      requestMode: 'structured_schema',
      requestBody: buildGeminiFoodPhotoRequest({ imageBase64, contentType }),
    });
  } catch (primaryError) {
    if (!shouldRetryGeminiFoodPhotoWithoutSchema(primaryError)) {
      throw primaryError;
    }

    try {
      return await callGeminiFoodPhotoEstimateAttempt({
        url,
        timeoutMs: config.timeoutMs,
        model: config.model,
        requestMode: 'json_prompt_fallback',
        requestBody: buildGeminiFoodPhotoRequest({ imageBase64, contentType }, { structuredOutput: false }),
      });
    } catch (fallbackError) {
      fallbackError.fallbackAttempted = true;
      fallbackError.primaryStatus = primaryError.status || null;
      fallbackError.primaryProviderStatus = primaryError.providerStatus || null;
      fallbackError.primaryProviderCode = primaryError.providerCode || null;
      fallbackError.primaryProviderMessage = primaryError.providerMessage || null;
      throw fallbackError;
    }
  }
}

async function callGeminiFoodPhotoEstimateAttempt({ url, requestBody, timeoutMs, model, requestMode }) {
  const { response, json, text } = await fetchJsonWithTimeout(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(requestBody),
  }, timeoutMs);

  if (!response.ok) {
    const providerError = extractGeminiProviderError(json, text);
    const error = new Error('food_scan_failed');
    error.status = response.status;
    error.model = model;
    error.requestMode = requestMode;
    error.providerStatus = providerError.providerStatus;
    error.providerCode = providerError.providerCode;
    error.providerMessage = providerError.providerMessage;
    throw error;
  }

  const parsed = parseJsonFromText(extractGeminiText(json));
  if (!parsed) {
    const error = new Error('food_scan_parse_failed');
    error.code = 'parse_failed';
    error.model = model;
    error.requestMode = requestMode;
    throw error;
  }

  const estimate = normalizeFoodPhotoEstimate(parsed);
  if (!estimate) {
    const error = new Error('food_scan_empty_estimate');
    error.code = 'empty_estimate';
    error.model = model;
    error.requestMode = requestMode;
    throw error;
  }

  return estimate;
}

function readMagicLinkEmailConfig() {
  const publicConfig = readPublicSubmissionConfig();
  return {
    allowedOrigins: publicConfig.allowedOrigins,
    allowedOriginPatterns: publicConfig.allowedOriginPatterns,
    rateLimitCollection: String(process.env.MAGIC_LINK_RATE_LIMIT_COLLECTION || '_magicLinkRateLimits').trim() || '_magicLinkRateLimits',
    rateLimitWindowMs: clampInteger(process.env.MAGIC_LINK_RATE_LIMIT_WINDOW_MS, 120_000, 30_000, 600_000),
  };
}

function isAllowedContinueUrl(continueUrl = '', allowedOrigins = [], allowedOriginPatterns = []) {
  try {
    const url = new URL(String(continueUrl || ''));
    return isSubmissionOriginAllowed(url.origin, allowedOrigins, allowedOriginPatterns);
  } catch {
    return false;
  }
}

function resolveRequestIp(req) {
  const forwardedFor = String(req.headers['x-forwarded-for'] || '').split(',').map((value) => value.trim()).filter(Boolean);
  if (forwardedFor.length > 0) return forwardedFor[0];
  return String(req.ip || '').trim() || 'unknown';
}

function buildSubmissionRateDocId(req, rateKey) {
  const requestOrigin = normalizeSubmissionOrigin(req.headers.origin || '');
  const rawKey = `${rateKey}|${resolveRequestIp(req)}|${requestOrigin}`;
  return crypto.createHash('sha256').update(rawKey).digest('hex');
}

function buildScopedRateKey(scope = '', value = '') {
  const safeScope = String(scope || 'rate_limit').trim() || 'rate_limit';
  const valueHash = crypto
    .createHash('sha256')
    .update(String(value || '').trim().toLowerCase())
    .digest('hex');

  return `${safeScope}:${valueHash}`;
}

function formatRetryAfterSeconds(milliseconds = 0) {
  return Math.max(1, Math.ceil(Number(milliseconds || 0) / 1000));
}

function buildRetryAfterMessage(retryAfterSeconds = 0) {
  const seconds = Math.max(1, Number(retryAfterSeconds || 0));
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = seconds % 60;
  const parts = [];

  if (minutesPart > 0) {
    parts.push(`${minutesPart} minute${minutesPart === 1 ? '' : 's'}`);
  }

  if (secondsPart > 0) {
    parts.push(`${secondsPart} second${secondsPart === 1 ? '' : 's'}`);
  }

  return `Please wait ${parts.join(' and ')} before trying again.`;
}

async function consumeDurableIngressBudgets(collectionName, budgets, nowMs = Date.now()) {
  if (!Array.isArray(budgets) || budgets.length < 1 || budgets.length > 4) {
    throw new Error('invalid_ingress_budget_set');
  }
  const refs = budgets.map((budget) => db.collection(collectionName).doc(budget.id));
  return db.runTransaction(async (transaction) => {
    // Firestore requires all reads before writes. The transaction retries if
    // concurrent requests claim the same caller or global budget.
    const snapshots = await Promise.all(refs.map((ref) => transaction.get(ref)));
    const decisions = budgets.map((budget, index) =>
      getIngressBudgetDecision(budget, snapshots[index].exists ? snapshots[index].data() || {} : {}, nowMs)
    );
    const blocked = decisions.filter((decision) => !decision.allowed);
    if (blocked.length > 0) {
      return { allowed: false, retryAfterMs: Math.max(...blocked.map((item) => item.retryAfterMs || 1000)) };
    }
    decisions.forEach((decision, index) => {
      transaction.set(refs[index], {
        ...decision.write,
        ...(budgets[index].submissionKey ? { submissionKey: budgets[index].submissionKey } : {}),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    });
    return { allowed: true, retryAfterMs: 0 };
  });
}

async function enforceDurableSubmissionRateLimit(req, res, rateKey, submissionConfig, options = {}) {
  const budgetSet = [{
    id: buildSubmissionRateDocId(req, rateKey),
    windowMs: submissionConfig.rateLimitWindowMs,
    limit: 1,
    mode: 'cooldown',
    submissionKey: rateKey,
  }, ...(options.additionalBudgets || [])];

  const decision = await consumeDurableIngressBudgets(submissionConfig.rateLimitCollection, budgetSet);
  if (!decision.allowed) {
    const retryAfterSeconds = formatRetryAfterSeconds(decision.retryAfterMs);
    res.status(429).json({
      code: 'rate_limit_exceeded',
      error: buildRetryAfterMessage(retryAfterSeconds),
      retryAfterSeconds,
      retryAfterMs: retryAfterSeconds * 1000,
    });
    return false;
  }

  return true;
}

function assertProtectedRequestOrigin(req, res, submissionConfig, options = {}) {
  const requestOrigin = normalizeSubmissionOrigin(req.headers.origin || '');
  const hasOriginPolicy = submissionConfig.allowedOrigins.length > 0 || submissionConfig.allowedOriginPatterns.length > 0;
  const allowMissingOrigin = Boolean(options.allowMissingOrigin);

  applySubmissionCors(req, res, submissionConfig.allowedOrigins, submissionConfig.allowedOriginPatterns);

  if (req.method === 'OPTIONS') {
    if (!hasOriginPolicy || !isSubmissionOriginAllowed(requestOrigin, submissionConfig.allowedOrigins, submissionConfig.allowedOriginPatterns)) {
      res.status(403).json({ error: 'Origin not allowed.' });
      return false;
    }
    res.status(204).send('');
    return false;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return false;
  }

  // Native iOS/Android HTTPS clients do not send the browser Origin header.
  // Endpoints that opt into this path still authenticate the Firebase bearer token
  // immediately after this transport guard. Browser requests that do provide Origin
  // continue to use the configured allowlist unchanged.
  if (!requestOrigin && allowMissingOrigin) {
    return true;
  }

  if (!hasOriginPolicy) {
    res.status(503).json({ error: 'Protected request origin policy is not configured yet.' });
    return false;
  }

  if (!isSubmissionOriginAllowed(requestOrigin, submissionConfig.allowedOrigins, submissionConfig.allowedOriginPatterns)) {
    res.status(403).json({ error: 'Origin not allowed.' });
    return false;
  }

  return true;
}

function isNativeAppRequest(req) {
  const requestOrigin = normalizeSubmissionOrigin(req.headers.origin || '');
  const platform = String(req.body?.platform || '').trim().toLowerCase();
  return !requestOrigin && (platform === 'ios' || platform === 'android');
}

function assertPublicSubmissionDeliveryReady(req, res, submissionType, options = {}) {
  const resendConfig = readResendConfig();
  const turnstileConfig = readTurnstileConfig();
  const requireBotProtection = options.requireBotProtection !== false;
  const opsContext = buildPublicSubmissionOpsContext({
    req,
    submissionType,
    payload: req.body || {},
    stage: 'delivery_readiness',
    outcome: 'blocked',
  });

  if (!isResendConfigured(resendConfig)) {
    logger.warn(`${submissionType}_submission_delivery_not_ready`, {
      ...opsContext,
      resendConfigured: false,
      turnstileConfigured: isTurnstileConfigured(turnstileConfig),
    });
    res.status(503).json({ error: 'Contact and feedback delivery is not configured yet.' });
    return false;
  }

  if (requireBotProtection && !isTurnstileConfigured(turnstileConfig)) {
    logger.warn(`${submissionType}_submission_bot_protection_not_ready`, {
      ...opsContext,
      resendConfigured: true,
      turnstileConfigured: false,
    });
    res.status(503).json({ error: 'Bot protection is not configured yet.' });
    return false;
  }

  return true;
}

async function verifySubmissionBotProtection(req, expectedAction) {
  return verifyTurnstileToken({
    token: req.body?.turnstileToken,
    remoteIp: resolveRequestIp(req),
    expectedAction,
  });
}

async function verifyBearerToken(req) {
  const header = String(req.headers.authorization || '');
  if (!header.startsWith('Bearer ')) throw new Error('Missing bearer token.');
  const token = header.slice('Bearer '.length).trim();
  if (!token) throw new Error('Missing bearer token.');
  return admin.auth().verifyIdToken(token);
}

async function deleteUserStoragePrefix(uid, prefixName) {
  const safeUid = String(uid || '').trim();
  const safePrefixName = String(prefixName || '').replace(/^\/+|\/+$/g, '');
  if (!safeUid || !safePrefixName) return { prefix: '', deleted: false };

  const prefix = `${safePrefixName}/${safeUid}/`;
  await getDefaultStorageBucket().deleteFiles({ prefix, force: true });
  return { prefix, deleted: true };
}

async function deleteUserScopedStorage(uid) {
  const results = await Promise.all([
    deleteUserStoragePrefix(uid, 'profile_photos'),
    deleteUserStoragePrefix(uid, 'meal_images'),
  ]);

  return {
    deletedPrefixes: results
      .filter((result) => result.deleted && result.prefix)
      .map((result) => result.prefix),
  };
}


function nativeNotificationPreferencesDocRef(uid) {
  return db.doc(`users/${uid}/notificationSettings/preferences`);
}

function nativePushTokensCollectionRef() {
  return db.collection('nativePushTokens');
}

async function deleteNativePushTokensForUser(uid) {
  const snapshot = await nativePushTokensCollectionRef().where('uid', '==', String(uid || '').trim()).get();
  if (snapshot.empty) return 0;
  const batch = db.batch();
  snapshot.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
  return snapshot.size;
}

async function sendNativeAccountAlert(uid, { title, body, route = '/profile' } = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) return { sent: 0, skipped: 'missing_uid' };
  const preferencesSnap = await nativeNotificationPreferencesDocRef(safeUid).get();
  const preferences = normalizeNativeNotificationPreferences(preferencesSnap.data() || {});
  if (!preferences.accountAlerts) return { sent: 0, skipped: 'disabled' };

  const tokenSnapshot = await nativePushTokensCollectionRef().where('uid', '==', safeUid).get();
  if (tokenSnapshot.empty) return { sent: 0, skipped: 'no_tokens' };
  const messages = tokenSnapshot.docs.map((doc) => ({ doc, message: buildExpoPushMessage({ expoPushToken: doc.get('expoPushToken'), title, body, route, purpose: 'account_alert' }) })).filter((item) => item.message);
  if (!messages.length) return { sent: 0, skipped: 'no_valid_tokens' };

  try {
    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(messages.map((item) => item.message)),
    });
    const payload = await response.json().catch(() => ({}));
    const tickets = Array.isArray(payload?.data) ? payload.data : [payload?.data].filter(Boolean);
    const cleanup = [];
    tickets.forEach((ticket, index) => {
      if (isDeviceNotRegisteredResult(ticket) && messages[index]?.doc) cleanup.push(messages[index].doc.ref.delete());
    });
    if (cleanup.length) await Promise.allSettled(cleanup);
    return { sent: response.ok ? messages.length : 0, status: response.status };
  } catch (error) {
    logger.warn('native_account_alert_delivery_failed', { uid: safeUid, message: error?.message || '' });
    return { sent: 0, skipped: 'delivery_failed' };
  }
}

async function purgeUserAccount(uid, existingState = {}) {
  const safeUid = String(uid || '').trim();
  if (!safeUid) {
    throw new Error('Account deletion requires a user id.');
  }

  const stateRef = accountDeletionStateDocRef(safeUid);
  const nowMs = Date.now();

  await stateRef.set({
    uid: safeUid,
    email: String(existingState.email || '').trim(),
    mode: String(existingState.mode || ACCOUNT_DELETION_MODES.IMMEDIATE),
    status: 'deleting',
    requestedAtMs: Number(existingState.requestedAtMs || nowMs),
    expiresAtMs: Number(existingState.expiresAtMs || 0) || null,
    purgeStage: 'storage',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  const storageCleanup = await deleteUserScopedStorage(safeUid);

  await stateRef.set({
    storageDeleted: true,
    storageDeletedAtMs: Date.now(),
    storageDeletedPrefixes: storageCleanup.deletedPrefixes,
    purgeStage: 'firestore',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  await deleteNativePushTokensForUser(safeUid);

  await db.recursiveDelete(db.doc(`users/${safeUid}`));

  await stateRef.set({
    firestoreDeleted: true,
    firestoreDeletedAtMs: Date.now(),
    purgeStage: 'auth',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  try {
    await admin.auth().deleteUser(safeUid);
  } catch (error) {
    if (error?.code !== 'auth/user-not-found') {
      throw error;
    }
  }

  await stateRef.set({
    uid: safeUid,
    email: String(existingState.email || '').trim(),
    mode: String(existingState.mode || ACCOUNT_DELETION_MODES.IMMEDIATE),
    status: 'deleted',
    requestedAtMs: Number(existingState.requestedAtMs || nowMs),
    expiresAtMs: Number(existingState.expiresAtMs || 0) || null,
    storageDeleted: true,
    storageDeletedPrefixes: storageCleanup.deletedPrefixes,
    firestoreDeleted: true,
    authDeleted: true,
    purgeStage: 'completed',
    deletedAtMs: nowMs,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: false });
}

async function runExpiredAccountDeletionSweep({ limit = ACCOUNT_DELETION_SWEEPER_BATCH_LIMIT } = {}) {
  const safeLimit = Math.min(Math.max(Number(limit || ACCOUNT_DELETION_SWEEPER_BATCH_LIMIT), 1), 500);
  const nowMs = Date.now();
  const snapshot = await accountDeletionStatesCollectionRef()
    .where('status', '==', 'pending')
    .where('expiresAtMs', '<=', nowMs)
    .orderBy('expiresAtMs', 'asc')
    .limit(safeLimit)
    .get();

  const result = {
    status: 'completed',
    checked: snapshot.size,
    deleted: 0,
    failures: 0,
    failedUids: [],
    hasMore: snapshot.size >= safeLimit,
  };

  for (const docSnapshot of snapshot.docs) {
    const uid = String(docSnapshot.id || docSnapshot.get('uid') || '').trim();
    if (!uid) continue;

    try {
      await purgeUserAccount(uid, docSnapshot.data() || {});
      result.deleted += 1;
    } catch (error) {
      result.failures += 1;
      result.failedUids.push(uid);
      logger.error('scheduled_account_deletion_failed', {
        uid,
        message: error?.message || '',
        code: error?.code || '',
      });
      await accountDeletionStateDocRef(uid).set({
        status: 'delete_failed',
        purgeStage: 'failed',
        deleteFailureMessage: String(error?.message || 'Account deletion failed.').slice(0, 500),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true }).catch(() => {});
    }
  }

  return result;
}

function buildDeletionStatusResponse(state = null) {
  return {
    status: state?.status || 'none',
    mode: state?.mode || '',
    requestedAtMs: Number(state?.requestedAtMs || 0) || null,
    expiresAtMs: Number(state?.expiresAtMs || 0) || null,
    deletedAtMs: Number(state?.deletedAtMs || 0) || null,
  };
}

async function resolveAccountDeletionLifecycle(authToken) {
  const uid = String(authToken?.uid || '').trim();
  if (!uid) return { status: 'none' };

  const stateRef = accountDeletionStateDocRef(uid);
  const snapshot = await stateRef.get();
  if (!snapshot.exists) return { status: 'none' };

  const data = snapshot.data() || {};
  const derivedStatus = deriveAccountDeletionStatus(data, Date.now());

  if (derivedStatus === 'expired') {
    await purgeUserAccount(uid, data);
    return buildDeletionStatusResponse({ ...data, status: 'deleted', deletedAtMs: Date.now() });
  }

  return buildDeletionStatusResponse({ ...data, status: derivedStatus });
}


async function reserveWelcomeEmailDelivery(uid) {
  const userRef = userDocRef(uid);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(userRef);
    if (!snapshot.exists) {
      throw new Error('User profile was not found.');
    }

    const userRecord = snapshot.data() || {};
    if (userRecord.onboardingCompleted !== true) {
      throw new Error('Complete onboarding before sending the welcome email.');
    }

    const welcomeEmailStatus = String(userRecord.welcomeEmailStatus || '').trim();
    if (userRecord.welcomeEmailSentAt || ['sending', 'sent'].includes(welcomeEmailStatus)) {
      return { shouldSend: false, userRecord };
    }

    transaction.set(
      userRef,
      {
        welcomeEmailStatus: 'sending',
        welcomeEmailLastAttemptAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return { shouldSend: true, userRecord };
  });
}

async function markWelcomeEmailSent(uid) {
  await userDocRef(uid).set(
    {
      welcomeEmailStatus: 'sent',
      welcomeEmailSentAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

async function markWelcomeEmailFailed(uid, error) {
  await userDocRef(uid).set(
    {
      welcomeEmailStatus: 'failed',
      welcomeEmailError: String(error?.message || 'welcome_email_failed').slice(0, 240),
      welcomeEmailLastAttemptAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}






function getBoolValue(data = {}, key) {
  return Boolean(data && data[key] === true);
}

async function updateAdminCurrentAggregate(deltas = {}) {
  const ref = adminDashboardSnapshotRef();

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const current = snapshot.exists ? normalizeCachedAdminMetrics(snapshot.data() || {}) : buildAdminMetricsSummary({});
    const nextSummary = buildAdminMetricsSummary({
      ...current,
      totalUsers: Number(current.totalUsers || 0) + Number(deltas.totalUsers || 0),
      premiumUsers: Number(current.premiumUsers || 0) + Number(deltas.premiumUsers || 0),
      onboardedUsers: Number(current.onboardedUsers || 0) + Number(deltas.onboardedUsers || 0),
      activeUsers: Number(current.activeUsers || 0),
      newUsers7d: Number(current.newUsers7d || 0),
    });

    transaction.set(ref, {
      summary: nextSummary,
      sources: buildAdminMetricSources(),
      source: 'admin_metrics_aggregate_trigger',
      schemaVersion: ADMIN_METRICS_SNAPSHOT_SCHEMA_VERSION,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  });
}

async function incrementAdminDailyMovement(dayKey, deltas = {}) {
  const safeDayKey = normalizeIsoDayKey(dayKey);
  if (!safeDayKey) return;

  const movementPatch = {};
  ['newUsers', 'newFreeUsers', 'premiumStarts', 'premiumEnds'].forEach((key) => {
    const value = Number(deltas[key] || 0);
    if (value) {
      movementPatch[key] = admin.firestore.FieldValue.increment(value);
    }
  });

  if (!Object.keys(movementPatch).length) return;

  await adminMetricsDailyRef(safeDayKey).set({
    dayKey: safeDayKey,
    movement: movementPatch,
    schemaVersion: ADMIN_METRICS_SNAPSHOT_SCHEMA_VERSION,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
}

async function syncAdminMetricsForUserWrite(event) {
  const uid = String(event.params.uid || '').trim();
  if (!uid) return;

  const beforeExists = Boolean(event.data?.before?.exists);
  const afterExists = Boolean(event.data?.after?.exists);
  const beforeData = beforeExists ? event.data.before.data() || {} : {};
  const afterData = afterExists ? event.data.after.data() || {} : {};
  const currentDelta = {
    totalUsers: 0,
    premiumUsers: 0,
    onboardedUsers: 0,
  };
  const movementPromises = [];

  if (!beforeExists && afterExists) {
    currentDelta.totalUsers += 1;
    if (getBoolValue(afterData, 'onboardingCompleted')) currentDelta.onboardedUsers += 1;

    const createdDayKey = getDayKeyFromTimestampValue(afterData.createdAt) || formatDayKey(new Date());
    movementPromises.push(incrementAdminDailyMovement(createdDayKey, {
      newUsers: 1,
      newFreeUsers: 1,
    }));
  } else if (beforeExists && !afterExists) {
    currentDelta.totalUsers -= 1;
    if (getBoolValue(beforeData, 'onboardingCompleted')) currentDelta.onboardedUsers -= 1;
  } else if (beforeExists && afterExists) {
    const beforeOnboarded = getBoolValue(beforeData, 'onboardingCompleted');
    const afterOnboarded = getBoolValue(afterData, 'onboardingCompleted');

    if (beforeOnboarded !== afterOnboarded) {
      currentDelta.onboardedUsers += afterOnboarded ? 1 : -1;
    }
  }

  const hasCurrentDelta = Object.values(currentDelta).some((value) => Number(value || 0) !== 0);
  await Promise.all([
    hasCurrentDelta ? updateAdminCurrentAggregate(currentDelta) : Promise.resolve(),
    ...movementPromises,
  ]);
}

async function syncAdminMetricsForPremiumEntitlementWrite(event) {
  const uid = String(event.params.uid || '').trim();
  if (!uid) return;

  const beforeExists = Boolean(event.data?.before?.exists);
  const afterExists = Boolean(event.data?.after?.exists);
  const beforeData = beforeExists ? event.data.before.data() || {} : {};
  const afterData = afterExists ? event.data.after.data() || {} : {};
  const beforePremium = beforeExists && isPremiumEntitlementData(beforeData);
  const afterPremium = afterExists && isPremiumEntitlementData(afterData);

  if (beforePremium === afterPremium) return;

  const premiumDelta = afterPremium ? 1 : -1;
  const eventDayKey = afterPremium
    ? (getPremiumStartDayKey(afterData) || formatDayKey(new Date()))
    : (getPremiumEndDayKey(afterData) || formatDayKey(new Date()));
  const movementDelta = afterPremium
    ? { premiumStarts: 1 }
    : { premiumEnds: 1 };

  const userSnap = await db.doc(`users/${uid}`).get();
  const userCreatedDayKey = userSnap.exists ? getDayKeyFromTimestampValue(userSnap.get('createdAt')) : '';

  if (afterPremium && userCreatedDayKey && userCreatedDayKey === eventDayKey) {
    movementDelta.newFreeUsers = -1;
  }

  await Promise.all([
    updateAdminCurrentAggregate({ premiumUsers: premiumDelta }),
    incrementAdminDailyMovement(eventDayKey, movementDelta),
  ]);
}

async function refreshAdminMetricsAggregates() {
  return computeAndPersistAdminMetricsSnapshot();
}

function stableJson(value) {
  if (value === undefined) return 'undefined';
  try {
    return JSON.stringify(value ?? null);
  } catch {
    return String(value ?? '');
  }
}

function hasTemplateBusinessFieldsChanged(beforeData = null, afterData = null) {
  if (!afterData) return true;
  if (!beforeData) return true;

  const trackedFields = [
    'name',
    'category',
    'foodIconId',
    'foodImage',
    'description',
    'favorite',
    'defaultServings',
    'proteinG',
    'carbsG',
    'fatG',
    'kcal',
    'recurringLog',
    'createdAt',
    'updatedAt',
  ];

  return trackedFields.some((fieldName) => stableJson(beforeData[fieldName]) !== stableJson(afterData[fieldName]));
}

exports.syncAdminMetricsOnUserWrite = onDocumentWritten(
  {
    region: REGION,
    document: 'users/{uid}',
    memory: '256MiB',
    timeoutSeconds: 120,
  },
  async (event) => {
    try {
      await syncAdminMetricsForUserWrite(event);
    } catch (error) {
      logger.error('admin_metrics_user_sync_failed', {
        uid: String(event.params.uid || ''),
        message: error?.message || '',
        code: error?.code || '',
      });
    }
  }
);

exports.syncAdminMetricsOnPremiumEntitlementWrite = onDocumentWritten(
  {
    region: REGION,
    document: 'users/{uid}/entitlements/premium',
    memory: '256MiB',
    timeoutSeconds: 120,
  },
  async (event) => {
    try {
      await syncAdminMetricsForPremiumEntitlementWrite(event);
    } catch (error) {
      logger.error('admin_metrics_premium_entitlement_sync_failed', {
        uid: String(event.params.uid || ''),
        message: error?.message || '',
        code: error?.code || '',
      });
    }
  }
);
exports.syncPremiumBillingQueueOnPremiumEntitlementWrite = onDocumentWritten(
  {
    region: REGION,
    document: 'users/{uid}/entitlements/premium',
    memory: '256MiB',
    timeoutSeconds: 120,
  },
  async (event) => {
    const uid = String(event.params.uid || '').trim();
    if (!uid) return;

    try {
      if (!event.data?.after?.exists) {
        await refreshPremiumBillingReconciliationQueue(uid, {
          active: false,
          plan: 'free',
          status: 'entitlement_deleted',
          accessPlan: 'free',
          accessStatus: 'entitlement_deleted',
          nextReconcileAt: null,
          reconcileReason: 'entitlement_deleted',
        }, { source: 'premium_entitlement_deleted_trigger' });
        return;
      }

      await refreshPremiumBillingReconciliationQueue(uid, event.data.after.data() || {}, {
        source: 'premium_entitlement_write_trigger',
      });
    } catch (error) {
      logger.error('premium_billing_queue_sync_failed', {
        uid,
        message: error?.message || '',
        code: error?.code || '',
      });
    }
  }
);

exports.syncTemplateAccessQueueOnPremiumEntitlementWrite = onDocumentWritten(
  {
    region: REGION,
    document: 'users/{uid}/entitlements/premium',
    memory: '256MiB',
    timeoutSeconds: 120,
  },
  async (event) => {
    const uid = String(event.params.uid || '').trim();
    if (!uid) return;

    try {
      await refreshTemplateAccessReconciliationQueue(uid, {
        reason: event.data?.after?.exists ? 'premium_entitlement_changed' : 'premium_entitlement_deleted',
        source: 'premium_entitlement_write_trigger',
      });
    } catch (error) {
      logger.error('template_access_queue_entitlement_sync_failed', {
        uid,
        message: error?.message || '',
        code: error?.code || '',
      });
    }
  }
);


exports.syncAutoLogScheduleOnTemplateWrite = onDocumentWritten(
  {
    region: REGION,
    document: 'users/{uid}/templates/{templateId}',
    memory: '256MiB',
    timeoutSeconds: 120,
  },
  async (event) => {
    const uid = String(event.params.uid || '').trim();
    const templateId = String(event.params.templateId || '').trim();

    if (!uid || !templateId) return;

    try {
      if (!event.data?.after?.exists) {
        await Promise.all([
          writeDisabledAutoLogSchedule(uid, templateId, 'template_deleted'),
          refreshTemplateAccessReconciliationQueue(uid, {
            reason: 'template_deleted',
            source: 'template_write_trigger',
          }),
        ]);
        return;
      }

      const beforeData = event.data?.before?.exists ? event.data.before.data() || {} : null;
      const afterData = event.data.after.data() || {};

      if (!hasTemplateBusinessFieldsChanged(beforeData, afterData)) {
        return;
      }

      await Promise.all([
        syncAutoLogSchedulesForUser(uid, {
          templateId,
          immediate: true,
          source: 'template_write_trigger',
        }),
        refreshTemplateAccessReconciliationQueue(uid, {
          reason: 'template_changed',
          source: 'template_write_trigger',
        }),
      ]);
    } catch (error) {
      logger.error('auto_log_template_schedule_sync_failed', {
        uid,
        templateId,
        message: error?.message || '',
      });
    }
  }
);



exports.syncAutoLogSchedulesOnUserProfileWrite = onDocumentWritten(
  {
    region: REGION,
    document: 'users/{uid}',
    memory: '256MiB',
    timeoutSeconds: 120,
  },
  async (event) => {
    const uid = String(event.params.uid || '').trim();
    if (!uid || !event.data?.after?.exists) return;

    try {
      await syncAutoLogSchedulesForUser(uid, {
        immediate: false,
        source: 'user_profile_write_trigger',
      });
    } catch (error) {
      logger.error('auto_log_profile_schedule_sync_failed', {
        uid,
        message: error?.message || '',
      });
    }
  }
);

exports.syncAutoLogSchedulesOnPremiumEntitlementWrite = onDocumentWritten(
  {
    region: REGION,
    document: 'users/{uid}/entitlements/premium',
    memory: '256MiB',
    timeoutSeconds: 120,
  },
  async (event) => {
    const uid = String(event.params.uid || '').trim();
    if (!uid) return;

    try {
      await syncAutoLogSchedulesForUser(uid, {
        immediate: false,
        source: 'premium_entitlement_write_trigger',
      });
    } catch (error) {
      logger.error('auto_log_entitlement_schedule_sync_failed', {
        uid,
        message: error?.message || '',
      });
    }
  }
);

exports.syncMyAutoLogNow = onRequest(
  {
    region: REGION,
    memory: '256MiB',
    timeoutSeconds: 120,
  },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    if (!assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: true })) return;

    const authToken = await authenticateHttpRequest(req);
    if (!authToken?.uid) {
      res.status(401).json({ error: 'You must be signed in to sync auto-log.' });
      return;
    }

    try {
      const body = await readJsonBody(req);
      const templateId = normalizeText(body.templateId || '');
      const result = await syncAutoLogSchedulesForUser(authToken.uid, {
        templateId,
        immediate: true,
        source: 'user_save_sync',
      });
      res.status(200).json({ ok: true, autoLogSync: result });
    } catch (error) {
      logger.error('sync_my_auto_log_now_failed', {
        uid: authToken.uid,
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to sync auto-log right now.' });
    }
  }
);

exports.scheduledPremiumBillingReconciliation = onSchedule(
  {
    region: REGION,
    schedule: PREMIUM_BILLING_RECONCILIATION_SCHEDULE,
    timeZone: 'UTC',
    memory: '256MiB',
    timeoutSeconds: 300,
  },
  async () => {
    const result = await runPremiumBillingReconciliationCore({
      source: 'scheduled_premium_billing_reconciliation',
    });

    await writeAdminJobRun(
      { uid: 'system', email: 'system@fitmacros.local', role: 'system' },
      {
        type: PREMIUM_BILLING_JOB_TYPE,
        mode: 'scheduled',
        scope: 'premium_billing',
        status: result.failures > 0 ? 'failed' : 'completed',
        summary: `Premium billing reconciliation processed ${result.reconciled} due queue records.`,
        remarks: buildAdminJobRunRemarks({ ...result, status: result.failures > 0 ? 'failed' : 'completed' }),
        resultSummary: buildPremiumBillingJobRunSummary(result),
        metadata: {
          source: 'scheduled',
          schedule: PREMIUM_BILLING_RECONCILIATION_SCHEDULE,
        },
      }
    );

    logger.info('premium_billing_reconciliation_completed', result);
  }
);

exports.scheduledTemplateAccessReconciliation = onSchedule(
  {
    region: REGION,
    schedule: TEMPLATE_ACCESS_RECONCILIATION_SCHEDULE,
    timeZone: 'UTC',
    memory: '256MiB',
    timeoutSeconds: 300,
  },
  async () => {
    const result = await runTemplateAccessReconciliationCore({
      source: 'scheduled_template_access_reconciliation',
    });

    await writeAdminJobRun(
      { uid: 'system', email: 'system@fitmacros.local', role: 'system' },
      {
        type: TEMPLATE_ACCESS_JOB_TYPE,
        mode: 'scheduled',
        scope: 'template_access',
        status: result.failures > 0 ? 'failed' : 'completed',
        summary: `Template access reconciliation processed ${result.usersReconciled} due users.`,
        remarks: buildAdminJobRunRemarks({ ...result, status: result.failures > 0 ? 'failed' : 'completed' }),
        resultSummary: buildTemplateAccessJobRunSummary(result),
        metadata: {
          source: 'scheduled',
          schedule: TEMPLATE_ACCESS_RECONCILIATION_SCHEDULE,
        },
      }
    );

    logger.info('template_access_reconciliation_completed', result);
  }
);

exports.scheduledAutoLogBackfill = onSchedule(
  {
    region: REGION,
    schedule: AUTO_LOG_JOB_SCHEDULE,
    timeZone: 'UTC',
    memory: '256MiB',
    timeoutSeconds: 540,
  },
  async () => {
    const result = await runAutoBackfillJob({
      mode: 'execute',
      source: 'scheduled',
      adminContext: {
        uid: 'system',
        email: 'system@fitmacros.local',
        role: 'system',
      },
    });

    await writeAdminJobRun(
      { uid: 'system', email: 'system@fitmacros.local', role: 'system' },
      {
        type: AUTO_LOG_JOB_TYPE,
        mode: 'scheduled',
        scope: 'premium_auto_log',
        status: result.status === 'failed' ? 'failed' : 'completed',
        summary: result.summary || 'Scheduled auto-backfill completed.',
        remarks: buildAdminJobRunRemarks({ ...result, status: result.status === 'failed' ? 'failed' : 'completed' }),
        resultSummary: buildAutoBackfillJobRunSummary(result),
        metadata: { source: 'scheduled' },
      }
    );
  }
);

exports.scheduledServerRetentionCleanup = onSchedule(
  {
    region: REGION,
    schedule: SERVER_RETENTION_CLEANUP_SCHEDULE,
    timeZone: 'UTC',
    memory: '256MiB',
    timeoutSeconds: 180,
  },
  async () => {
    const result = await runServerRetentionCleanup();

    logger.info('server_retention_cleanup_completed', result);
  }
);

exports.scheduledAccountDeletionSweep = onSchedule(
  {
    region: REGION,
    schedule: ACCOUNT_DELETION_SWEEPER_SCHEDULE,
    timeZone: 'UTC',
    memory: '256MiB',
    timeoutSeconds: 300,
  },
  async () => {
    const result = await runExpiredAccountDeletionSweep();

    logger.info('scheduled_account_deletion_sweep_completed', result);
  }
);

exports.adminPreviewAutoBackfill = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.auto_backfill.preview', async ({ adminContext }) => {
      const result = await runAutoBackfillJob({
        mode: 'dry_run',
        source: 'admin_manual',
        adminContext,
      });

      await writeAdminAuditLog(adminContext, {
        action: 'admin.auto_backfill.preview',
        targetType: 'job',
        targetId: AUTO_LOG_JOB_TYPE,
        status: result.status === 'failed' ? 'failed' : 'success',
        summary: result.summary || 'Auto-backfill dry run completed.',
        metadata: {
          usersChecked: result.usersChecked || 0,
          usersNeedingBackfill: result.usersNeedingBackfill || 0,
          missingEntries: result.missingEntries || 0,
        },
      });
      await writeAdminJobRun(adminContext, {
        type: AUTO_LOG_JOB_TYPE,
        mode: 'dry_run',
        scope: 'premium_auto_log',
        status: result.status === 'failed' ? 'failed' : 'completed',
        summary: result.summary || 'Auto-backfill dry run completed.',
        remarks: buildAdminJobRunRemarks({ ...result, status: result.status === 'failed' ? 'failed' : 'completed' }),
        resultSummary: buildAutoBackfillJobRunSummary(result),
        metadata: { source: 'admin_manual' },
      });

      res.status(200).json({ autoBackfill: result });
    });
  }
);

exports.adminRunAutoBackfill = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.auto_backfill.run', async ({ adminContext }) => {
      const result = await runAutoBackfillJob({
        mode: 'execute',
        source: 'admin_manual',
        adminContext,
      });

      await writeAdminAuditLog(adminContext, {
        action: 'admin.auto_backfill.run',
        targetType: 'job',
        targetId: AUTO_LOG_JOB_TYPE,
        status: result.status === 'failed' ? 'failed' : 'success',
        summary: result.summary || 'Auto-backfill run completed.',
        metadata: {
          usersChecked: result.usersChecked || 0,
          usersNeedingBackfill: result.usersNeedingBackfill || 0,
          missingEntries: result.missingEntries || 0,
          createdEntries: result.createdEntries || 0,
        },
      });
      await writeAdminJobRun(adminContext, {
        type: AUTO_LOG_JOB_TYPE,
        mode: 'execute',
        scope: 'premium_auto_log',
        status: result.status === 'failed' ? 'failed' : 'completed',
        summary: result.summary || 'Auto-backfill run completed.',
        remarks: buildAdminJobRunRemarks({ ...result, status: result.status === 'failed' ? 'failed' : 'completed' }),
        resultSummary: buildAutoBackfillJobRunSummary(result),
        metadata: { source: 'admin_manual' },
      });

      res.status(200).json({ autoBackfill: result });
    });
  }
);

exports.adminGetOverview = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.system.overview', async ({ body, adminContext }) => {
      const metrics = await buildAdminDashboardMetrics(body || {});

      await writeAdminAuditLog(adminContext, {
        action: 'admin.system.overview',
        targetType: 'system',
        status: 'success',
        summary: 'Admin overview loaded.',
        metadata: {
          rangeKey: metrics?.range?.rangeKey || '7',
          forceRefresh: Boolean(body?.forceRefresh),
        },
      });

      res.status(200).json({
        admin: {
          uid: adminContext.uid,
          email: adminContext.email,
          role: adminContext.role,
        },
        system: {
          region: REGION,
          projectId: getFirebaseProjectId(),
          backendAdminApis: 'enabled',
          adminAuditLogs: 'enabled',
          adminJobRuns: 'enabled',
          paddleBilling: getPaddleBillingHealthState(),
          roadmapManager: 'not_enabled',
          featureRequestManager: 'not_enabled',
          autoLogMaintenance: 'enabled',
          generatedAt: new Date().toISOString(),
        },
        metrics,
        jobs: metrics?.jobs || {},
      });
    });
  }
);

exports.adminGetOverviewSummary = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.system.overview_summary', async ({ adminContext }) => {
      const metrics = await buildAdminOverviewMetrics();

      await writeAdminAuditLog(adminContext, {
        action: 'admin.system.overview_summary',
        targetType: 'system',
        status: 'success',
        summary: 'Admin overview summary loaded.',
      });

      res.status(200).json({
        admin: {
          uid: adminContext.uid,
          email: adminContext.email,
          role: adminContext.role,
        },
        system: {
          region: REGION,
          projectId: getFirebaseProjectId(),
          backendAdminApis: 'enabled',
          adminAuditLogs: 'enabled',
          adminJobRuns: 'enabled',
          paddleBilling: getPaddleBillingHealthState(),
          roadmapManager: 'not_enabled',
          featureRequestManager: 'not_enabled',
          autoLogMaintenance: 'enabled',
          generatedAt: new Date().toISOString(),
        },
        metrics,
      });
    });
  }
);

exports.adminGetDailyUserMovement = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.metrics.daily_user_movement', async ({ body, adminContext }) => {
      const metrics = await buildAdminDailyUserMovementMetrics(body || {});

      await writeAdminAuditLog(adminContext, {
        action: 'admin.metrics.daily_user_movement',
        targetType: 'system',
        status: 'success',
        summary: 'Admin daily user movement loaded.',
        metadata: {
          rangeKey: metrics?.range?.rangeKey || '7',
        },
      });

      res.status(200).json({
        metrics,
      });
    });
  }
);

exports.adminGetAutoBackfillOverview = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.auto_backfill.overview', async ({ adminContext }) => {
      const jobs = await buildServerJobsOverview();
      const autoBackfill = jobs.autoBackfill;

      await writeAdminAuditLog(adminContext, {
        action: 'admin.auto_backfill.overview',
        targetType: 'system',
        status: 'success',
        summary: 'Admin auto-backfill overview loaded.',
        metadata: {
          dueSchedules: autoBackfill.dueSchedules,
          running: autoBackfill.running,
        },
      });

      res.status(200).json({
        jobs,
      });
    });
  }
);

exports.adminGetServerJobsOverview = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.server_jobs.overview', async ({ adminContext }) => {
      const jobs = await buildServerJobsOverview();

      await writeAdminAuditLog(adminContext, {
        action: 'admin.server_jobs.overview',
        targetType: 'system',
        status: 'success',
        summary: 'Admin server jobs overview loaded.',
        metadata: {
          jobCount: Object.keys(jobs || {}).length,
        },
      });

      res.status(200).json({ jobs });
    });
  }
);


exports.adminPreviewServerJob = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.server_job.preview', async ({ body, adminContext }) => {
      try {
        const { definition, result } = await runAdminServerJob({
          mode: 'dry_run',
          jobKeyOrType: body?.jobKey || body?.type || '',
          adminContext,
        });
        const jobs = await buildServerJobsOverview();

        res.status(200).json({
          job: result,
          jobs,
          [definition.responseKey]: result,
        });
      } catch (error) {
        if (error?.code === 'unknown_server_job') {
          res.status(400).json({ error: 'Unknown server job.', code: 'unknown_server_job' });
          return;
        }
        throw error;
      }
    });
  }
);

exports.adminRunServerJob = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.server_job.run', async ({ body, adminContext }) => {
      try {
        const { definition, result } = await runAdminServerJob({
          mode: 'execute',
          jobKeyOrType: body?.jobKey || body?.type || '',
          adminContext,
        });
        const jobs = await buildServerJobsOverview();

        res.status(200).json({
          job: result,
          jobs,
          [definition.responseKey]: result,
        });
      } catch (error) {
        if (error?.code === 'unknown_server_job') {
          res.status(400).json({ error: 'Unknown server job.', code: 'unknown_server_job' });
          return;
        }
        throw error;
      }
    });
  }
);



exports.adminRebuildMetricsAggregates = onRequest(
  {
    region: REGION,
    memory: '512MiB',
    timeoutSeconds: 540,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.metrics.rebuild', async ({ adminContext }) => {
      const summary = await refreshAdminMetricsAggregates();

      await writeAdminAuditLog(adminContext, {
        action: 'admin.metrics.rebuild',
        targetType: 'system',
        status: 'success',
        summary: 'Admin metrics aggregates rebuilt.',
        metadata: {
          totalUsers: summary.totalUsers,
          premiumUsers: summary.premiumUsers,
          activeUsers: summary.activeUsers,
        },
      });

      res.status(200).json({
        ok: true,
        summary,
      });
    });
  }
);

exports.adminGetAuditLogs = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.audit_logs.list', async ({ body }) => {
      const limit = normalizeLimit(body?.limit, { fallback: 25, min: 1, max: 50 });
      const snapshot = await adminAuditCollectionRef()
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();

      res.status(200).json({
        logs: snapshot.docs.map((doc) => serializeAdminAuditLog(doc)),
      });
    });
  }
);

exports.adminGetJobRuns = onRequest(
  {
    region: REGION,
  },
  async (req, res) => {
    await runAdminHttpHandler(req, res, 'admin.job_runs.list', async ({ body }) => {
      const type = normalizeAdminJobType(body?.type || '');
      const fallbackLimit = type ? getAdminJobRunRetentionLimit(type) : 25;
      const maxLimit = type ? Math.max(fallbackLimit, 50) : 50;
      const limit = normalizeLimit(body?.limit, { fallback: fallbackLimit, min: 1, max: maxLimit });
      let query = adminJobRunsCollectionRef().orderBy('createdAt', 'desc');

      if (type) {
        query = adminJobRunsCollectionRef()
          .where('type', '==', type)
          .orderBy('createdAt', 'desc');
      }

      const snapshot = await query.limit(limit).get();

      res.status(200).json({
        jobs: snapshot.docs.map((doc) => serializeAdminJobRun(doc)),
      });
    });
  }
);

exports.requestEmailSignInLink = onRequest(
  { region: REGION, secrets: [resendApiKeySecret] },
  async (req, res) => {
    const magicLinkConfig = readMagicLinkEmailConfig();
    applySubmissionCors(req, res, magicLinkConfig.allowedOrigins, magicLinkConfig.allowedOriginPatterns);
    if (!enforceSubmissionGuards({
      req,
      res,
      body: req.body,
      allowedOrigins: magicLinkConfig.allowedOrigins,
      allowedOriginPatterns: magicLinkConfig.allowedOriginPatterns,
      allowMissingOrigin: ['ios', 'android'].includes(String(req.body?.platform || '').trim().toLowerCase()),
    })) return;

    const validated = validateMagicLinkEmailPayload(req.body || {});
    if (validated.error) {
      res.status(400).json({ error: validated.error });
      return;
    }

    if (!isAllowedContinueUrl(
      validated.value.continueUrl,
      magicLinkConfig.allowedOrigins,
      magicLinkConfig.allowedOriginPatterns
    )) {
      res.status(400).json({ error: 'Return URL is not allowed.' });
      return;
    }

    if (!isResendConfigured(readResendConfig())) {
      logger.warn('magic_link_email_delivery_not_ready', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'magic_link_email',
        payload: { email: validated.value.email },
        stage: 'delivery_readiness',
        outcome: 'blocked',
        reason: 'resend_not_configured',
      }));
      res.status(503).json({ error: 'Email sign-in delivery is not configured yet.' });
      return;
    }

    try {
      const caller = resolveIngressCallerIp(req);
      const shard = selectObservabilityBudgetShard(caller, PUBLIC_INGRESS_BUDGET_SHARDS);
      const rateLimited = await enforceDurableSubmissionRateLimit(
        req,
        res,
        buildScopedRateKey('magic_link_email', validated.value.email),
        magicLinkConfig,
        { additionalBudgets: [
          { id: ingressBudgetId('magic_link:caller', caller), windowMs: MAGIC_LINK_CALLER_WINDOW_MS, limit: MAGIC_LINK_CALLER_MAX_REQUESTS },
          { id: ingressBudgetId('magic_link:global-shard', shard), windowMs: MAGIC_LINK_CALLER_WINDOW_MS, limit: MAGIC_LINK_SHARD_MAX_REQUESTS },
        ] }
      );
      if (!rateLimited) return;
    } catch (error) {
      logger.error('magic_link_email_rate_limit_failed', {
        ...buildPublicSubmissionOpsContext({
          req,
          submissionType: 'magic_link_email',
          payload: { email: validated.value.email },
          stage: 'rate_limit',
          outcome: 'failed',
          reason: error?.message || 'rate_limit_check_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to verify email sign-in limits right now.' });
      return;
    }

    try {
      const requestedAt = new Date();
      const signInLink = await admin.auth().generateSignInWithEmailLink(
        validated.value.email,
        buildMagicLinkActionCodeSettings({
          continueUrl: validated.value.continueUrl,
          platform: validated.value.platform,
          appVariant: validated.value.appVariant,
        })
      );

      await deliverMagicLinkSignInEmail({
        email: validated.value.email,
        signInLink,
        requestedAt,
      });

      logger.info('magic_link_email_sent', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'magic_link_email',
        payload: { email: validated.value.email },
        stage: 'delivery',
        outcome: 'succeeded',
      }));
      res.status(200).json({ message: 'Email sign-in link sent.' });
    } catch (error) {
      logger.error('magic_link_email_failed', {
        ...buildPublicSubmissionOpsContext({
          req,
          submissionType: 'magic_link_email',
          payload: { email: validated.value.email },
          stage: 'delivery',
          outcome: 'failed',
          reason: error?.code || error?.message || 'delivery_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to send the email sign-in link right now.' });
    }
  }
);

exports.sendWelcomeEmail = onRequest(
  { region: REGION, secrets: [resendApiKeySecret] },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    if (!assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: true })) return;

    let authToken;
    try {
      authToken = await verifyBearerToken(req);
    } catch {
      logger.warn('welcome_email_auth_failed', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'welcome_email',
        payload: {},
        stage: 'auth',
        outcome: 'rejected',
        reason: 'missing_or_invalid_bearer_token',
      }));
      res.status(401).json({ error: 'You must be signed in to finish setup.' });
      return;
    }

    const uid = String(authToken.uid || '').trim();
    const email = String(authToken.email || '').trim();

    if (!uid || !email) {
      res.status(400).json({ error: 'A signed-in account email is required.' });
      return;
    }

    if (!isResendConfigured(readResendConfig())) {
      logger.warn('welcome_email_delivery_not_ready', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'welcome_email',
        payload: { email },
        authToken,
        stage: 'delivery_readiness',
        outcome: 'blocked',
        reason: 'resend_not_configured',
      }));
      res.status(503).json({ error: 'Welcome email delivery is not configured yet.' });
      return;
    }

    let reservation;
    try {
      reservation = await reserveWelcomeEmailDelivery(uid);
    } catch (error) {
      logger.warn('welcome_email_reservation_failed', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'welcome_email',
        payload: { email },
        authToken,
        stage: 'reservation',
        outcome: 'rejected',
        reason: error?.message || 'reservation_failed',
      }));
      res.status(409).json({ error: error?.message || 'Welcome email cannot be sent yet.' });
      return;
    }

    if (!reservation.shouldSend) {
      res.status(200).json({ message: 'Welcome email was already sent.' });
      return;
    }

    try {
      await deliverWelcomeEmail({
        email,
        alias: getProfileAlias(reservation.userRecord),
      });
      await markWelcomeEmailSent(uid);
      logger.info('welcome_email_sent', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'welcome_email',
        payload: { email },
        authToken,
        stage: 'delivery',
        outcome: 'succeeded',
      }));
      res.status(200).json({ message: 'Welcome email sent.' });
    } catch (error) {
      await markWelcomeEmailFailed(uid, error);
      logger.error('welcome_email_failed', {
        ...buildPublicSubmissionOpsContext({
          req,
          submissionType: 'welcome_email',
          payload: { email },
          authToken,
          stage: 'delivery',
          outcome: 'failed',
          reason: error?.message || 'delivery_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to send the welcome email right now.' });
    }
  }
);

exports.submitContactInquiry = onRequest(
  { region: REGION, secrets: [resendApiKeySecret, turnstileSecretKeySecret] },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    applySubmissionCors(req, res, submissionConfig.allowedOrigins, submissionConfig.allowedOriginPatterns);
    if (!enforceSubmissionGuards({ req, res, body: req.body, allowedOrigins: submissionConfig.allowedOrigins, allowedOriginPatterns: submissionConfig.allowedOriginPatterns })) return;
    if (!assertPublicSubmissionDeliveryReady(req, res, 'contact')) return;

    try {
      await verifySubmissionBotProtection(req, 'contact_submit');
    } catch (error) {
      logger.warn('contact_submission_bot_protection_failed', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'contact',
        payload: req.body || {},
        stage: 'bot_protection',
        outcome: 'rejected',
        reason: error?.message || 'bot_protection_failed',
      }));
      res.status(400).json({ error: error?.message || 'Bot protection check failed.' });
      return;
    }

    try {
      const rateLimited = await enforceDurableSubmissionRateLimit(req, res, 'contact', submissionConfig);
      if (!rateLimited) return;
    } catch (error) {
      logger.error('contact_submission_rate_limit_failed', {
        ...buildPublicSubmissionOpsContext({
          req,
          submissionType: 'contact',
          payload: req.body || {},
          stage: 'rate_limit',
          outcome: 'failed',
          reason: error?.message || 'rate_limit_check_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to send your message right now.' });
      return;
    }

    const validated = validateContactPayload(req.body || {});
    if (validated.error) {
      logger.warn('contact_submission_validation_failed', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'contact',
        payload: req.body || {},
        stage: 'validation',
        outcome: 'rejected',
        reason: validated.error,
      }));
      res.status(400).json({ error: validated.error });
      return;
    }

    try {
      const deliveryResult = await deliverContactSubmission(validated.value, { route: '/contact', userAgent: String(req.headers['user-agent'] || '').trim() });
      logger.info('contact_submission_succeeded', {
        ...buildPublicSubmissionOpsContext({
          req,
          submissionType: 'contact',
          payload: { ...validated.value, route: '/contact' },
          stage: 'delivery',
          outcome: 'succeeded',
        }),
        supportEmailId: deliveryResult?.supportEmailId || '',
        confirmationEmailId: deliveryResult?.confirmationEmailId || '',
      });
      res.status(200).json({ message: 'Contact inquiry sent.' });
    } catch (error) {
      logger.error('contact_submission_failed', {
        ...buildPublicSubmissionOpsContext({
          req,
          submissionType: 'contact',
          payload: { ...validated.value, route: '/contact' },
          stage: 'delivery',
          outcome: 'failed',
          reason: error?.message || 'delivery_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to send your message right now.' });
    }
  }
);

exports.submitFeedback = onRequest(
  { region: REGION, secrets: [resendApiKeySecret, turnstileSecretKeySecret] },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    const nativeClientRequest = isNativeAppRequest(req);

    applySubmissionCors(req, res, submissionConfig.allowedOrigins, submissionConfig.allowedOriginPatterns);
    if (!enforceSubmissionGuards({
      req,
      res,
      body: req.body,
      allowedOrigins: submissionConfig.allowedOrigins,
      allowedOriginPatterns: submissionConfig.allowedOriginPatterns,
      allowMissingOrigin: nativeClientRequest,
    })) return;

    let authToken;

    if (nativeClientRequest) {
      // A native HTTPS client has no browser Origin and cannot complete web Turnstile.
      // Require Firebase authentication before granting the native exception; payload
      // validation and the durable rate limiter still apply exactly as they do on web.
      try {
        authToken = await verifyBearerToken(req);
      } catch {
        logger.warn('feedback_submission_auth_failed', buildPublicSubmissionOpsContext({
          req,
          submissionType: 'feedback',
          payload: req.body || {},
          stage: 'auth',
          outcome: 'rejected',
          reason: 'missing_or_invalid_bearer_token',
        }));
        res.status(401).json({ error: 'You must be signed in to send product feedback.' });
        return;
      }
    }

    if (!assertPublicSubmissionDeliveryReady(req, res, 'feedback', { requireBotProtection: !nativeClientRequest })) return;

    if (!nativeClientRequest) {
      try {
        await verifySubmissionBotProtection(req, 'feedback_submit');
      } catch (error) {
        logger.warn('feedback_submission_bot_protection_failed', buildPublicSubmissionOpsContext({
          req,
          submissionType: 'feedback',
          payload: req.body || {},
          stage: 'bot_protection',
          outcome: 'rejected',
          reason: error?.message || 'bot_protection_failed',
        }));
        res.status(400).json({ error: error?.message || 'Bot protection check failed.' });
        return;
      }
    }

    try {
      const rateLimited = await enforceDurableSubmissionRateLimit(req, res, 'feedback', submissionConfig);
      if (!rateLimited) return;
    } catch (error) {
      logger.error('feedback_submission_rate_limit_failed', {
        ...buildPublicSubmissionOpsContext({
          req,
          submissionType: 'feedback',
          payload: req.body || {},
          stage: 'rate_limit',
          outcome: 'failed',
          reason: error?.message || 'rate_limit_check_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to send your feedback right now.' });
      return;
    }

    if (!authToken) {
      try {
        authToken = await verifyBearerToken(req);
      } catch {
        logger.warn('feedback_submission_auth_failed', buildPublicSubmissionOpsContext({
          req,
          submissionType: 'feedback',
          payload: req.body || {},
          stage: 'auth',
          outcome: 'rejected',
          reason: 'missing_or_invalid_bearer_token',
        }));
        res.status(401).json({ error: 'You must be signed in to send product feedback.' });
        return;
      }
    }

    const validated = validateFeedbackPayload(req.body || {});
    if (validated.error) {
      logger.warn('feedback_submission_validation_failed', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'feedback',
        payload: req.body || {},
        authToken,
        stage: 'validation',
        outcome: 'rejected',
        reason: validated.error,
      }));
      res.status(400).json({ error: validated.error });
      return;
    }

    try {
      const deliveryResult = await deliverFeedbackSubmission(validated.value, { uid: authToken.uid, email: authToken.email || '' });
      logger.info('feedback_submission_succeeded', {
        ...buildPublicSubmissionOpsContext({
          req,
          submissionType: 'feedback',
          payload: validated.value,
          authToken,
          stage: 'delivery',
          outcome: 'succeeded',
        }),
        supportEmailId: deliveryResult?.supportEmailId || '',
        confirmationEmailId: deliveryResult?.confirmationEmailId || '',
      });
      res.status(200).json({ message: 'Feedback sent.' });
    } catch (error) {
      logger.error('feedback_submission_failed', {
        ...buildPublicSubmissionOpsContext({
          req,
          submissionType: 'feedback',
          payload: validated.value,
          authToken,
          stage: 'delivery',
          outcome: 'failed',
          reason: error?.message || 'delivery_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to send your feedback right now.' });
    }
  }
);

exports.getAccountDeletionStatus = onRequest(
  { region: REGION },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    if (!assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    let authToken;
    try {
      authToken = await verifyBearerToken(req);
    } catch {
      logger.warn('account_deletion_status_auth_failed', buildAccountDeletionOpsContext({
        req,
        stage: 'status',
        outcome: 'rejected',
        reason: 'missing_or_invalid_bearer_token',
      }));
      res.status(401).json({ error: 'You must be signed in to review account deletion.' });
      return;
    }

    try {
      const status = await resolveAccountDeletionLifecycle(authToken);
      logger.info('account_deletion_status_checked', buildAccountDeletionOpsContext({
        req,
        authToken,
        stage: 'status',
        outcome: 'succeeded',
        status: status.status || 'none',
        mode: status.mode || '',
      }));
      res.status(200).json(status);
    } catch (error) {
      logger.error('account_deletion_status_failed', {
        ...buildAccountDeletionOpsContext({
          req,
          authToken,
          stage: 'status',
          outcome: 'failed',
          reason: error?.message || 'status_read_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to read account deletion status right now.' });
    }
  }
);

exports.requestAccountDeletion = onRequest(
  { region: REGION },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    if (!assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    let authToken;
    try {
      authToken = await verifyBearerToken(req);
    } catch {
      logger.warn('account_deletion_request_auth_failed', buildAccountDeletionOpsContext({
        req,
        stage: 'request',
        outcome: 'rejected',
        reason: 'missing_or_invalid_bearer_token',
      }));
      res.status(401).json({ error: 'You must be signed in to delete your account.' });
      return;
    }

    const mode = normalizeDeletionMode(req.body?.mode || '');
    if (!mode) {
      logger.warn('account_deletion_request_validation_failed', buildAccountDeletionOpsContext({
        req,
        authToken,
        stage: 'request',
        outcome: 'rejected',
        reason: 'invalid_mode',
      }));
      res.status(400).json({ error: 'Choose either immediate or grace deletion.' });
      return;
    }

    const uid = String(authToken.uid || '').trim();

    try {
      const statusSnapshot = await subscriptionStateDocRef(uid).get();
      const subscriptionStatus = String(statusSnapshot.get('status') || '').trim();
      if (isPaddleSubscriptionActive(subscriptionStatus, {
        currentPeriodEnd: statusSnapshot.get('currentPeriodEnd'),
        trialEndsAt: statusSnapshot.get('trialEndsAt'),
        pastDueGraceDays: statusSnapshot.get('pastDueGraceDays'),
      })) {
        logger.warn('account_deletion_request_blocked_active_subscription', buildAccountDeletionOpsContext({
          req,
          authToken,
          stage: 'request',
          outcome: 'blocked',
          mode,
          status: 'active_subscription',
          reason: 'cancel_subscription_first',
        }));
        res.status(409).json({ error: 'Cancel your active subscription before deleting this account.' });
        return;
      }

      const currentLifecycle = await resolveAccountDeletionLifecycle(authToken);
      if (currentLifecycle.status === 'pending') {
        logger.warn('account_deletion_request_conflict', buildAccountDeletionOpsContext({
          req,
          authToken,
          stage: 'request',
          outcome: 'blocked',
          mode,
          status: 'pending',
          reason: 'already_in_grace_period',
        }));
        res.status(409).json({ error: 'This account is already in a deletion grace period.' });
        return;
      }

      const nextState = buildAccountDeletionState({ uid, email: authToken.email || '', mode, nowMs: Date.now() });
      const stateRef = accountDeletionStateDocRef(uid);
      await stateRef.set({ ...nextState, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: false });

      if (mode === ACCOUNT_DELETION_MODES.IMMEDIATE) {
        await purgeUserAccount(uid, nextState);
        logger.info('account_deletion_request_succeeded', buildAccountDeletionOpsContext({
          req,
          authToken,
          stage: 'request',
          outcome: 'succeeded',
          mode,
          status: 'deleted',
        }));
        res.status(200).json({ status: 'deleted', mode, deletedAtMs: Date.now() });
        return;
      }

      logger.info('account_deletion_request_succeeded', buildAccountDeletionOpsContext({
        req,
        authToken,
        stage: 'request',
        outcome: 'succeeded',
        mode,
        status: 'pending',
      }));
      void sendNativeAccountAlert(uid, { title: 'Account deletion scheduled', body: 'Your fitmacros account is scheduled for deletion. You can restore it during the grace period.', route: '/profile' });
      res.status(200).json({ status: 'pending', mode, expiresAtMs: nextState.expiresAtMs });
    } catch (error) {
      logger.error('account_deletion_request_failed', {
        ...buildAccountDeletionOpsContext({
          req,
          authToken,
          stage: 'request',
          outcome: 'failed',
          mode,
          reason: error?.message || 'request_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to process your deletion request right now.' });
    }
  }
);

exports.restoreAccountDeletion = onRequest(
  { region: REGION },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    if (!assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: isNativeAppRequest(req) })) return;

    let authToken;
    try {
      authToken = await verifyBearerToken(req);
    } catch {
      logger.warn('account_deletion_restore_auth_failed', buildAccountDeletionOpsContext({
        req,
        stage: 'restore',
        outcome: 'rejected',
        reason: 'missing_or_invalid_bearer_token',
      }));
      res.status(401).json({ error: 'You must be signed in to restore this account.' });
      return;
    }

    const uid = String(authToken.uid || '').trim();
    const stateRef = accountDeletionStateDocRef(uid);

    try {
      const snapshot = await stateRef.get();
      if (!snapshot.exists) {
        logger.info('account_deletion_restore_noop', buildAccountDeletionOpsContext({
          req,
          authToken,
          stage: 'restore',
          outcome: 'succeeded',
          status: 'none',
        }));
        res.status(200).json({ status: 'none' });
        return;
      }

      const data = snapshot.data() || {};
      const status = deriveAccountDeletionStatus(data, Date.now());
      if (status !== 'pending') {
        logger.warn('account_deletion_restore_conflict', buildAccountDeletionOpsContext({
          req,
          authToken,
          stage: 'restore',
          outcome: 'blocked',
          status,
          reason: 'restore_window_closed',
        }));
        res.status(409).json({ error: 'This account can no longer be restored.' });
        return;
      }

      await stateRef.delete();
      logger.info('account_deletion_restore_succeeded', buildAccountDeletionOpsContext({
        req,
        authToken,
        stage: 'restore',
        outcome: 'succeeded',
        status: 'restored',
      }));
      void sendNativeAccountAlert(uid, { title: 'Account restored', body: 'Your fitmacros account was restored successfully.', route: '/today' });
      res.status(200).json({ status: 'restored' });
    } catch (error) {
      logger.error('account_deletion_restore_failed', {
        ...buildAccountDeletionOpsContext({
          req,
          authToken,
          stage: 'restore',
          outcome: 'failed',
          reason: error?.message || 'restore_failed',
        }),
        message: error?.message || '',
      });
      res.status(500).json({ error: 'Unable to restore this account right now.' });
    }
  }
);


exports.getNativeNotificationPreferences = onRequest(
  { region: REGION },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    if (!isNativeAppRequest(req) || !assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: true })) return;
    let authToken;
    try { authToken = await verifyBearerToken(req); } catch { res.status(401).json({ error: 'Authentication required.' }); return; }
    const uid = String(authToken.uid || '').trim();
    const snapshot = await nativeNotificationPreferencesDocRef(uid).get();
    res.status(200).json({ preferences: normalizeNativeNotificationPreferences(snapshot.data() || {}) });
  }
);

exports.saveNativeNotificationPreferences = onRequest(
  { region: REGION },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    if (!isNativeAppRequest(req) || !assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: true })) return;
    let authToken;
    try { authToken = await verifyBearerToken(req); } catch { res.status(401).json({ error: 'Authentication required.' }); return; }
    const uid = String(authToken.uid || '').trim();
    const preferences = normalizeNativeNotificationPreferences(req.body?.preferences || {});
    await nativeNotificationPreferencesDocRef(uid).set({ ...preferences, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    res.status(200).json({ preferences });
  }
);

exports.registerNativePushToken = onRequest(
  { region: REGION },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    if (!isNativeAppRequest(req) || !assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: true })) return;
    let authToken;
    try { authToken = await verifyBearerToken(req); } catch { res.status(401).json({ error: 'Authentication required.' }); return; }
    const expoPushToken = String(req.body?.expoPushToken || '').trim();
    if (!isValidExpoPushToken(expoPushToken)) { res.status(400).json({ error: 'A valid Expo push token is required.' }); return; }
    const uid = String(authToken.uid || '').trim();
    const registrationId = crypto.createHash('sha256').update(expoPushToken).digest('hex');
    const nativeDeviceToken = String(req.body?.nativeDeviceToken || '').trim();
    await nativePushTokensCollectionRef().doc(registrationId).set({
      uid,
      expoPushToken,
      platform: String(req.body?.platform || '').slice(0, 20),
      deviceTokenHash: nativeDeviceToken ? crypto.createHash('sha256').update(nativeDeviceToken).digest('hex') : '',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    res.status(200).json({ registrationId });
  }
);

exports.unregisterNativePushToken = onRequest(
  { region: REGION },
  async (req, res) => {
    const submissionConfig = readPublicSubmissionConfig();
    if (!isNativeAppRequest(req) || !assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: true })) return;
    let authToken;
    try { authToken = await verifyBearerToken(req); } catch { res.status(401).json({ error: 'Authentication required.' }); return; }
    const registrationId = String(req.body?.registrationId || '').trim();
    if (!/^[a-f0-9]{64}$/.test(registrationId)) { res.status(400).json({ error: 'A valid registration id is required.' }); return; }
    const ref = nativePushTokensCollectionRef().doc(registrationId);
    const snapshot = await ref.get();
    if (snapshot.exists && String(snapshot.get('uid') || '') === String(authToken.uid || '')) await ref.delete();
    res.status(200).json({ ok: true });
  }
);
