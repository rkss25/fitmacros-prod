const crypto = require('crypto');
const admin = require('firebase-admin');
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');

const { resendApiKeySecret, readResendConfig, isResendConfigured } = require('./resendHelpers');
const {
  parseAllowedOrigins,
  parseAllowedOriginPatterns,
  applySubmissionCors,
  enforceSubmissionGuards,
  isAllowedOrigin: isSubmissionOriginAllowed,
} = require('./submissionSecurityHelpers');
const { validateContactPayload, deliverContactSubmission } = require('./contactSubmissionHelpers');
const { validateFeedbackPayload, deliverFeedbackSubmission } = require('./feedbackSubmissionHelpers');
const { deliverWelcomeEmail, getProfileAlias } = require('./welcomeEmailHelpers');
const {
  validateMagicLinkEmailPayload,
  buildMagicLinkActionCodeSettings,
  deliverMagicLinkSignInEmail,
} = require('./magicLinkEmailHelpers');
const { turnstileSecretKeySecret, readTurnstileConfig, isTurnstileConfigured, verifyTurnstileToken } = require('./submissionBotProtectionHelpers');
const { ACCOUNT_DELETION_MODES, buildAccountDeletionState, deriveAccountDeletionStatus, normalizeDeletionMode } = require('./accountDeletionHelpers');
const {
  PREMIUM_ENTITLEMENTS,
  FREE_ENTITLEMENTS,
} = require('./billingEntitlements');

const {
  normalizeOrigin,
  isAllowedOrigin: isBillingOriginAllowed,
  validateReturnOrigin,
} = require('./billingHelpers');
const {
  normalizePaddleEnvironment,
  resolvePaddleBaseUrl,
  buildPaddleCustomerPayload,
  buildPaddlePortalSessionPayload,
  getPaddleCurrentPeriodEnd,
  getPaddleSubscriptionUid,
  getPaddleTransactionUid,
  getPaddleTrialEndsAt,
  buildPaddleSubscriptionSyncPayload,
  isPaddleSubscriptionActive,
  normalizePastDueGraceDays,
  selectBestPaddleSubscription,
  verifyPaddleWebhookSignature,
} = require('./paddleBillingHelpers');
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
} = require('./adminHelpers');

admin.initializeApp();

const db = admin.firestore();
const REGION = process.env.PADDLE_FUNCTIONS_REGION || 'us-central1';
const paddleApiKeySecret = defineSecret('PADDLE_API_KEY');
const paddleWebhookSecretSecret = defineSecret('PADDLE_WEBHOOK_SECRET');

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

function accountDeletionStateDocRef(uid) {
  return db.doc(`account_deletion_states/${uid}`);
}

function paddleWebhookEventDocRef(eventId) {
  return db.doc(`paddle_webhook_events/${eventId}`);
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

async function writePremiumEntitlement(uid, payload) {
  await entitlementDocRef(uid).set(
    {
      ...payload,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastSyncedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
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

async function syncPaddleSubscriptionToFirestore(subscription) {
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

  await writePremiumEntitlement(resolvedUid, {
    ...payload.entitlement,
    currentPeriodEnd,
    trialEndsAt,
    startedAt,
  });

  await writeSubscriptionState(resolvedUid, {
    ...payload.subscriptionState,
    currentPeriodEnd,
    trialEndsAt,
    startedAt,
  });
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
  const billingProfileSnapshot = await billingProfileDocRef(uid).get();
  const paddleCustomerId = String(
    billingProfileSnapshot.get('paddleCustomerId') || ''
  ).trim();
  const { paddlePastDueGraceDays } = readPaddleConfig();

  if (!paddleCustomerId) {
    await writeSubscriptionState(uid, {
      provider: 'paddle',
      billingProvider: 'paddle',
      billingSyncStatus: 'missing_customer',
    });

    return { status: 'missing_customer', subscription: null };
  }

  const subscriptions = await fetchPaddleSubscriptionsForCustomer(paddleCustomerId);
  const subscription = selectBestPaddleSubscription(subscriptions, {
    pastDueGraceDays: paddlePastDueGraceDays,
  });

  if (!subscription) {
    await writeSubscriptionState(uid, {
      paddleCustomerId,
      provider: 'paddle',
      billingProvider: 'paddle',
      billingSyncStatus: 'no_subscription',
      checkoutSessionStatus: 'pending_subscription',
    });

    return { status: 'no_subscription', subscription: null };
  }

  const subscriptionWithUid = {
    ...subscription,
    custom_data: {
      ...(subscription.custom_data || {}),
      firebaseUid: getPaddleSubscriptionUid(subscription) || uid,
    },
  };

  await syncPaddleSubscriptionToFirestore(subscriptionWithUid);
  await writeSubscriptionState(uid, {
    billingSyncStatus: 'synced',
    checkoutSessionStatus: 'subscription_synced',
    lastManualSyncAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { status: 'synced', subscription: subscriptionWithUid };
}

function applyCors(req, res, allowedOrigins = readPaddleConfig().allowedOrigins) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');

  if (isBillingOriginAllowed(requestOrigin, allowedOrigins)) {
    res.set('Access-Control-Allow-Origin', requestOrigin);
    res.set('Vary', 'Origin');
  }

  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Max-Age', '3600');
}


function applyObservabilityCors(req, res) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');

  if (requestOrigin) {
    res.set('Access-Control-Allow-Origin', requestOrigin);
    res.set('Vary', 'Origin');
  }

  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  res.set('Access-Control-Max-Age', '3600');
}

function assertAllowedObservabilityOrigin(req, res) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');

  if (requestOrigin && !isObservabilityOriginAllowed(requestOrigin)) {
    res.status(403).json({
      error: 'This origin is not allowed for observability ingest.',
    });
    return false;
  }

  return true;
}

function assertAllowedPaddleRequestOrigin(req, res) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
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
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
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

async function writeAdminAuditLog(adminContext, details = {}) {
  const payload = buildAdminAuditPayload({
    admin: adminContext,
    ...details,
  });

  await adminAuditCollectionRef().add({
    ...payload,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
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
}

function getPaddleBillingHealthState() {
  const config = readPaddleConfig();
  const monthlyPriceId = config.paddleMonthlyPriceId || process.env.VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID || '';
  const annualPriceId = config.paddleAnnualPriceId || process.env.VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID || '';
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
const ADMIN_METRICS_MAX_AUTH_USERS = 10000;
const ADMIN_METRICS_MAX_TREND_DAYS = 90;

function adminDashboardSnapshotRef() {
  return db.doc('adminDashboardSnapshots/current');
}

function adminMetricsDailyCollectionRef() {
  return db.collection('adminMetricsDaily');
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
  const updatedAtMs = timestampToMillis(snapshot.get('updatedAt'));
  return updatedAtMs > 0 && nowMs - updatedAtMs < ADMIN_METRICS_CACHE_TTL_MS;
}

function isPremiumEntitlementData(data = {}) {
  const status = String(data.status || '').trim().toLowerCase();
  const plan = String(data.plan || '').trim().toLowerCase();
  const provider = String(data.provider || data.billingProvider || '').trim().toLowerCase();
  const hasPremiumPlan = plan === 'premium' || Boolean(data.active);
  const hasActiveStatus = ['active', 'trialing', 'past_due'].includes(status) || Boolean(data.active);
  const hasExpectedProvider = !provider || provider === 'paddle';

  return hasPremiumPlan && hasActiveStatus && hasExpectedProvider;
}

async function listAdminAuthUsersForMetrics() {
  const users = [];
  let pageToken = undefined;

  do {
    const page = await admin.auth().listUsers(1000, pageToken);
    users.push(...(page.users || []));
    pageToken = page.pageToken;
  } while (pageToken && users.length < ADMIN_METRICS_MAX_AUTH_USERS);

  return users.slice(0, ADMIN_METRICS_MAX_AUTH_USERS);
}

async function listPremiumUserIdsForMetrics() {
  const premiumUserIds = new Set();
  const snapshot = await db.collectionGroup('entitlements').get();

  snapshot.docs.forEach((entitlementDoc) => {
    if (entitlementDoc.id !== 'premium') {
      return;
    }

    if (!isPremiumEntitlementData(entitlementDoc.data() || {})) {
      return;
    }

    const pathParts = entitlementDoc.ref.path.split('/');
    const usersIndex = pathParts.indexOf('users');
    const uid = usersIndex >= 0 ? pathParts[usersIndex + 1] : '';

    if (uid) {
      premiumUserIds.add(uid);
    }
  });

  return premiumUserIds;
}

function buildAdminMetricsSummary({ totalUsers = 0, premiumUsers = 0, activeUsers = 0 } = {}) {
  const safeTotalUsers = Math.max(0, Number(totalUsers || 0));
  const safePremiumUsers = Math.max(0, Math.min(Number(premiumUsers || 0), safeTotalUsers));
  const safeFreeUsers = Math.max(0, safeTotalUsers - safePremiumUsers);
  const safeActiveUsers = Math.max(0, Number(activeUsers || 0));

  return {
    totalUsers: safeTotalUsers,
    premiumUsers: safePremiumUsers,
    freeUsers: safeFreeUsers,
    activeUsers: safeActiveUsers,
    conversionRate: safeTotalUsers ? Number(((safePremiumUsers / safeTotalUsers) * 100).toFixed(1)) : 0,
    averageSessionMinutes: 0,
    averageTimeSpentMinutes: 0,
    averageActiveUsers: safeActiveUsers,
    averageConversionRate: safeTotalUsers ? Number(((safePremiumUsers / safeTotalUsers) * 100).toFixed(1)) : 0,
  };
}

function normalizeCachedAdminMetrics(data = {}) {
  return buildAdminMetricsSummary(data.summary || data.metrics?.summary || data);
}

async function computeAndPersistAdminMetricsSnapshot() {
  const [authUsers, premiumUserIds] = await Promise.all([
    listAdminAuthUsersForMetrics(),
    listPremiumUserIdsForMetrics(),
  ]);
  const summary = buildAdminMetricsSummary({
    totalUsers: authUsers.length,
    premiumUsers: premiumUserIds.size,
    activeUsers: 0,
  });
  const todayKey = formatDayKey(new Date());
  const payload = {
    summary,
    source: 'admin_overview_snapshot',
    schemaVersion: 1,
    generatedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  await Promise.all([
    adminDashboardSnapshotRef().set(payload, { merge: true }),
    adminMetricsDailyCollectionRef().doc(todayKey).set(
      {
        dayKey: todayKey,
        summary,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    ),
  ]);

  return summary;
}

async function getAdminMetricsSummary(options = {}) {
  const forceRefresh = Boolean(options.forceRefresh);
  const snapshot = await adminDashboardSnapshotRef().get();

  if (!forceRefresh && isSnapshotFresh(snapshot)) {
    return normalizeCachedAdminMetrics(snapshot.data() || {});
  }

  return computeAndPersistAdminMetricsSnapshot();
}

function buildTrendPoint(dayKey, summary = {}) {
  const normalized = buildAdminMetricsSummary(summary);
  return {
    label: dayKey,
    dayKey,
    totalUsers: normalized.totalUsers,
    premiumUsers: normalized.premiumUsers,
    freeUsers: normalized.freeUsers,
    activeUsers: normalized.activeUsers,
  };
}

function buildMetricSeries(points = [], key) {
  return points.map((point) => ({
    label: point.label,
    dayKey: point.dayKey,
    value: Number(point[key] || 0),
  }));
}

async function getAdminMetricsTrends(range = {}, currentSummary = {}) {
  const dayKeys = Array.isArray(range.dayKeys) && range.dayKeys.length
    ? range.dayKeys.slice(0, ADMIN_METRICS_MAX_TREND_DAYS)
    : resolveAdminMetricRange({}).dayKeys;
  const startDayKey = dayKeys[0];
  const endDayKey = dayKeys[dayKeys.length - 1];
  const snapshot = await adminMetricsDailyCollectionRef()
    .where(admin.firestore.FieldPath.documentId(), '>=', startDayKey)
    .where(admin.firestore.FieldPath.documentId(), '<=', endDayKey)
    .get();
  const docsByDay = new Map(snapshot.docs.map((doc) => [doc.id, doc.data() || {}]));
  const todayKey = formatDayKey(new Date());
  const points = dayKeys.map((dayKey) => {
    const data = docsByDay.get(dayKey) || {};
    const summary = data.summary || (dayKey === todayKey ? currentSummary : {});
    return buildTrendPoint(dayKey, summary);
  });
  const activePoints = points.filter((point) => point.totalUsers || point.premiumUsers || point.freeUsers || point.activeUsers);
  const denominator = activePoints.length || points.length || 1;
  const averageActiveUsers = points.reduce((sum, point) => sum + Number(point.activeUsers || 0), 0) / denominator;
  const averageConversionRate = points.reduce((sum, point) => {
    return sum + (point.totalUsers ? (point.premiumUsers / point.totalUsers) * 100 : 0);
  }, 0) / denominator;

  return {
    range: {
      rangeKey: range.rangeKey || '7',
      startDate: startDayKey,
      endDate: endDayKey,
      dayCount: dayKeys.length,
    },
    summary: {
      averageSessionMinutes: 0,
      averageTimeSpentMinutes: 0,
      averageActiveUsers: Number(averageActiveUsers.toFixed(1)),
      averageConversionRate: Number(averageConversionRate.toFixed(1)),
    },
    trends: {
      totalUsers: {
        [range.rangeKey || '7']: buildMetricSeries(points, 'totalUsers'),
      },
      premiumUsers: {
        [range.rangeKey || '7']: buildMetricSeries(points, 'premiumUsers'),
      },
      freeUsers: {
        [range.rangeKey || '7']: buildMetricSeries(points, 'freeUsers'),
      },
      activeUsers: {
        [range.rangeKey || '7']: buildMetricSeries(points, 'activeUsers'),
      },
    },
  };
}

async function buildAdminDashboardMetrics(body = {}) {
  const range = resolveAdminMetricRange(body);
  const summary = await getAdminMetricsSummary({ forceRefresh: Boolean(body?.forceRefresh) });
  const trendPayload = await getAdminMetricsTrends(range, summary);

  return {
    summary: {
      ...summary,
      ...trendPayload.summary,
    },
    trends: trendPayload.trends,
    range: trendPayload.range,
    cache: {
      ttlSeconds: Math.round(ADMIN_METRICS_CACHE_TTL_MS / 1000),
    },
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
    },
    { merge: true }
  );
}


async function handlePaddleWebhookEvent(event) {
  const eventType = String(event?.event_type || event?.type || '').trim();
  const data = event?.data || {};

  switch (eventType) {
    case 'transaction.completed': {
      const firebaseUid = getPaddleTransactionUid(data);

      if (firebaseUid) {
        await writeSubscriptionState(firebaseUid, {
          paddleCustomerId: String(data?.customer_id || '').trim(),
          paddleTransactionId: String(data?.id || '').trim(),
          checkoutSessionStatus: 'pending_subscription',
          billingSyncStatus: 'waiting_for_subscription_webhook',
          provider: 'paddle',
          billingProvider: 'paddle',
        });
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
      await syncPaddleSubscriptionToFirestore(data);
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

    const record = sanitizeObservabilityRecord(await readJsonBody(req));
    const level = resolveObservabilityLogLevel(record);

    const logPayload = {
      type: record.type,
      payload: record.payload,
      context: record.context,
      recordedAt: record.recordedAt,
      receivedAt: record.receivedAt,
      requestOrigin: normalizeOrigin(req.headers.origin || ''),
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
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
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

async function enforceDurableSubmissionRateLimit(req, res, rateKey, submissionConfig) {
  const docId = buildSubmissionRateDocId(req, rateKey);
  const docRef = db.collection(submissionConfig.rateLimitCollection).doc(docId);
  const now = Date.now();

  try {
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(docRef);
      const lastRequestAtMs = Number(snapshot.get('lastRequestAtMs') || 0);

      if (lastRequestAtMs && now - lastRequestAtMs < submissionConfig.rateLimitWindowMs) {
        const error = new Error('rate_limit_exceeded');
        error.code = 'rate_limit_exceeded';
        error.retryAfterMs = Math.max(0, submissionConfig.rateLimitWindowMs - (now - lastRequestAtMs));
        throw error;
      }

      transaction.set(docRef, {
        lastRequestAtMs: now,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        submissionKey: rateKey,
      }, { merge: true });
    });
  } catch (error) {
    if (error?.code === 'rate_limit_exceeded') {
      const retryAfterSeconds = formatRetryAfterSeconds(error.retryAfterMs);
      res.status(429).json({
        code: 'rate_limit_exceeded',
        error: buildRetryAfterMessage(retryAfterSeconds),
        retryAfterSeconds,
        retryAfterMs: retryAfterSeconds * 1000,
      });
      return false;
    }
    throw error;
  }

  return true;
}

function assertProtectedRequestOrigin(req, res, submissionConfig) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
  const hasOriginPolicy = submissionConfig.allowedOrigins.length > 0 || submissionConfig.allowedOriginPatterns.length > 0;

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

function assertPublicSubmissionDeliveryReady(req, res, submissionType) {
  const resendConfig = readResendConfig();
  const turnstileConfig = readTurnstileConfig();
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

  if (!isTurnstileConfigured(turnstileConfig)) {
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

async function purgeUserAccount(uid, existingState = {}) {
  const stateRef = accountDeletionStateDocRef(uid);
  const nowMs = Date.now();

  await db.recursiveDelete(db.doc(`users/${uid}`));

  try {
    await admin.auth().deleteUser(uid);
  } catch (error) {
    if (error?.code !== 'auth/user-not-found') {
      throw error;
    }
  }

  await stateRef.set({
    uid,
    email: String(existingState.email || '').trim(),
    mode: String(existingState.mode || ACCOUNT_DELETION_MODES.IMMEDIATE),
    status: 'deleted',
    requestedAtMs: Number(existingState.requestedAtMs || nowMs),
    expiresAtMs: Number(existingState.expiresAtMs || 0) || null,
    deletedAtMs: nowMs,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: false });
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
          autoLogMaintenance: 'not_enabled',
          generatedAt: new Date().toISOString(),
        },
        metrics,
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
      const limit = normalizeLimit(body?.limit, { fallback: 25, min: 1, max: 50 });
      const snapshot = await adminJobRunsCollectionRef()
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();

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
      const rateLimited = await enforceDurableSubmissionRateLimit(
        req,
        res,
        buildScopedRateKey('magic_link_email', validated.value.email),
        magicLinkConfig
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
        buildMagicLinkActionCodeSettings({ continueUrl: validated.value.continueUrl })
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
    if (!assertProtectedRequestOrigin(req, res, submissionConfig)) return;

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
    applySubmissionCors(req, res, submissionConfig.allowedOrigins, submissionConfig.allowedOriginPatterns);
    if (!enforceSubmissionGuards({ req, res, body: req.body, allowedOrigins: submissionConfig.allowedOrigins, allowedOriginPatterns: submissionConfig.allowedOriginPatterns })) return;
    if (!assertPublicSubmissionDeliveryReady(req, res, 'feedback')) return;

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

    let authToken;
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
    if (!assertProtectedRequestOrigin(req, res, submissionConfig)) return;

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
    if (!assertProtectedRequestOrigin(req, res, submissionConfig)) return;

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
      if (isPaddleSubscriptionActive(subscriptionStatus)) {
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
    if (!assertProtectedRequestOrigin(req, res, submissionConfig)) return;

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
