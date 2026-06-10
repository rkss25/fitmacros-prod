const crypto = require('crypto');
const admin = require('firebase-admin');
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const Stripe = require('stripe');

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
  isSubscriptionActive,
  buildCheckoutSessionParams,
  buildPortalSessionParams,
  buildSubscriptionSyncPayload,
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
  verifyPaddleWebhookSignature,
} = require('./paddleBillingHelpers');
const {
  buildAccountDeletionOpsContext,
  buildPublicSubmissionOpsContext,
  isObservabilityOriginAllowed,
  resolveObservabilityLogLevel,
  sanitizeObservabilityRecord,
} = require('./observabilityHelpers');

admin.initializeApp();

const db = admin.firestore();
const REGION = process.env.STRIPE_FUNCTIONS_REGION || process.env.PADDLE_FUNCTIONS_REGION || 'us-central1';
const stripeSecretKeySecret = defineSecret('STRIPE_SECRET_KEY');
const stripeWebhookSecretSecret = defineSecret('STRIPE_WEBHOOK_SECRET');
const paddleApiKeySecret = defineSecret('PADDLE_API_KEY');
const paddleWebhookSecretSecret = defineSecret('PADDLE_WEBHOOK_SECRET');

let cachedStripeClient = null;
let cachedStripeClientKey = '';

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

function readStripeConfig() {
  return {
    stripeSecretKey: readSecretValue(stripeSecretKeySecret, 'STRIPE_SECRET_KEY'),
    stripeWebhookSecret: readSecretValue(
      stripeWebhookSecretSecret,
      'STRIPE_WEBHOOK_SECRET'
    ),
    stripeMonthlyPriceId: String(
      process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID || ''
    ).trim(),
    stripeAnnualPriceId: String(
      process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID || ''
    ).trim(),
    premiumTrialDays: Number.parseInt(
      process.env.STRIPE_PREMIUM_TRIAL_DAYS || '14',
      10
    ),
    portalConfigurationId: String(
      process.env.STRIPE_PORTAL_CONFIGURATION_ID || ''
    ).trim(),
    allowedOrigins: parseAllowedOrigins(process.env.STRIPE_ALLOWED_ORIGINS),
  };
}

function readPaddleConfig() {
  return {
    paddleApiKey: readSecretValue(paddleApiKeySecret, 'PADDLE_API_KEY'),
    paddleWebhookSecret: readSecretValue(
      paddleWebhookSecretSecret,
      'PADDLE_WEBHOOK_SECRET'
    ),
    paddleEnvironment: normalizePaddleEnvironment(process.env.PADDLE_ENV || 'sandbox'),
    paddleMonthlyPriceId: String(
      process.env.PADDLE_PREMIUM_MONTHLY_PRICE_ID || ''
    ).trim(),
    paddleAnnualPriceId: String(
      process.env.PADDLE_PREMIUM_ANNUAL_PRICE_ID || ''
    ).trim(),
    allowedOrigins: parseAllowedOrigins(
      process.env.PADDLE_ALLOWED_ORIGINS || process.env.STRIPE_ALLOWED_ORIGINS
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

function getStripeClient() {
  const { stripeSecretKey } = readStripeConfig();

  if (!stripeSecretKey) {
    return null;
  }

  if (cachedStripeClient && cachedStripeClientKey === stripeSecretKey) {
    return cachedStripeClient;
  }

  cachedStripeClient = new Stripe(stripeSecretKey);
  cachedStripeClientKey = stripeSecretKey;
  return cachedStripeClient;
}

function assertStripeReady(res) {
  if (!getStripeClient()) {
    res.status(500).json({
      error: 'Stripe secret key is not configured in Firebase Functions.',
    });
    return false;
  }

  return true;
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

function webhookEventDocRef(eventId) {
  return db.doc(`stripe_webhook_events/${eventId}`);
}

function paddleWebhookEventDocRef(eventId) {
  return db.doc(`paddle_webhook_events/${eventId}`);
}

async function getOrCreateStripeCustomer(uid, email = '', displayName = '') {
  const stripe = getStripeClient();
  const profileRef = billingProfileDocRef(uid);
  const profileSnap = await profileRef.get();
  const existingCustomerId = profileSnap.get('stripeCustomerId');

  if (existingCustomerId) {
    return existingCustomerId;
  }

  const customer = await stripe.customers.create({
    email: email || undefined,
    name: displayName || undefined,
    metadata: {
      firebaseUid: uid,
    },
  });

  await profileRef.set(
    {
      ownerUid: uid,
      stripeCustomerId: customer.id,
      email: email || '',
      displayName: displayName || '',
      schemaVersion: 1,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  return customer.id;
}

async function getOrCreatePaddleCustomer(uid, email = '', displayName = '') {
  const profileRef = billingProfileDocRef(uid);
  const profileSnap = await profileRef.get();
  const existingCustomerId = profileSnap.get('paddleCustomerId');

  if (existingCustomerId) {
    return existingCustomerId;
  }

  const customer = await callPaddleApi('/customers', {
    method: 'POST',
    body: buildPaddleCustomerPayload({
      uid,
      email: email || `${uid}@users.fitmacros.local`,
      displayName,
    }),
  });

  await profileRef.set(
    {
      ownerUid: uid,
      paddleCustomerId: customer.id,
      email: email || '',
      displayName: displayName || '',
      schemaVersion: 1,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  return customer.id;
}

function toTimestampOrNull(value) {
  if (!value) {
    return null;
  }

  if (typeof value === 'number') {
    return admin.firestore.Timestamp.fromMillis(value * 1000);
  }

  return null;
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

async function syncSubscriptionToFirestore(subscription) {
  const firebaseUid = String(
    subscription?.metadata?.firebaseUid ||
      subscription?.customer_metadata?.firebaseUid ||
      ''
  ).trim();

  let resolvedUid = firebaseUid;
  const customerId = String(subscription?.customer || '').trim();

  if (!resolvedUid && customerId) {
    const billingProfileSnapshot = await db
      .collectionGroup('private')
      .where('stripeCustomerId', '==', customerId)
      .limit(1)
      .get();

    if (!billingProfileSnapshot.empty) {
      resolvedUid = String(
        billingProfileSnapshot.docs[0].get('ownerUid') || ''
      ).trim();
    }
  }

  if (!resolvedUid) {
    logger.warn('stripe_subscription_sync_missing_uid', {
      subscriptionId: subscription?.id || '',
      customerId,
    });
    return;
  }

  const payload = buildSubscriptionSyncPayload(
    subscription,
    PREMIUM_ENTITLEMENTS,
    FREE_ENTITLEMENTS
  );

  await writePremiumEntitlement(resolvedUid, {
    ...payload.entitlement,
    currentPeriodEnd: toTimestampOrNull(subscription?.current_period_end),
  });

  await writeSubscriptionState(resolvedUid, {
    ...payload.subscriptionState,
    currentPeriodEnd: toTimestampOrNull(subscription?.current_period_end),
  });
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

  const payload = buildPaddleSubscriptionSyncPayload(
    subscription,
    PREMIUM_ENTITLEMENTS,
    FREE_ENTITLEMENTS
  );
  const currentPeriodEnd = toTimestampFromIsoOrNull(
    getPaddleCurrentPeriodEnd(subscription)
  );
  const trialEndsAt = toTimestampFromIsoOrNull(getPaddleTrialEndsAt(subscription));

  await writePremiumEntitlement(resolvedUid, {
    ...payload.entitlement,
    currentPeriodEnd,
    trialEndsAt,
  });

  await writeSubscriptionState(resolvedUid, {
    ...payload.subscriptionState,
    currentPeriodEnd,
    trialEndsAt,
  });
}

function applyCors(req, res) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');

  if (requestOrigin) {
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

function assertAllowedRequestOrigin(req, res) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
  const { allowedOrigins } = readStripeConfig();

  if (
    requestOrigin &&
    Array.isArray(allowedOrigins) &&
    allowedOrigins.length > 0 &&
    !isBillingOriginAllowed(requestOrigin, allowedOrigins)
  ) {
    res.status(403).json({ error: 'This origin is not allowed for billing.' });
    return false;
  }

  return true;
}

function assertAllowedPaddleRequestOrigin(req, res) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
  const { allowedOrigins } = readPaddleConfig();

  if (
    requestOrigin &&
    Array.isArray(allowedOrigins) &&
    allowedOrigins.length > 0 &&
    !isBillingOriginAllowed(requestOrigin, allowedOrigins)
  ) {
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
    logger.warn('stripe_http_auth_failed', { message: error?.message || '' });
    return null;
  }
}

async function markWebhookEventProcessingStarted(event) {
  const eventId = String(event?.id || '').trim();

  if (!eventId) {
    return { shouldProcess: true, duplicate: false };
  }

  const eventRef = webhookEventDocRef(eventId);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(eventRef);

    if (!snapshot.exists) {
      transaction.set(eventRef, {
        eventId,
        type: String(event?.type || '').trim(),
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
        type: String(event?.type || '').trim(),
        status: 'processing',
        attempts: attempts + 1,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return { shouldProcess: true, duplicate: false };
  });
}

async function markWebhookEventProcessed(eventId, payload = {}) {
  if (!eventId) {
    return;
  }

  await webhookEventDocRef(eventId).set(
    {
      status: 'processed',
      processedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      ...payload,
    },
    { merge: true }
  );
}

async function markWebhookEventFailed(eventId, error) {
  if (!eventId) {
    return;
  }

  await webhookEventDocRef(eventId).set(
    {
      status: 'failed',
      errorMessage: String(error?.message || 'Webhook processing failed.'),
      failedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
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

async function handleWebhookEvent(event) {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const firebaseUid = String(session?.metadata?.firebaseUid || '').trim();

      if (firebaseUid) {
        await writeSubscriptionState(firebaseUid, {
          stripeCustomerId: String(session?.customer || '').trim(),
          checkoutSessionId: String(session?.id || '').trim(),
          checkoutSessionStatus: 'completed',
        });
      }
      return;
    }
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      await syncSubscriptionToFirestore(event.data.object);
      return;
    }
    default:
      logger.info('stripe_webhook_ignored_event', { type: event.type });
  }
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
          checkoutSessionStatus: 'completed',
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
      const customerId = await getOrCreatePaddleCustomer(
        authToken.uid,
        String(authToken.email || '').trim(),
        String(authToken.name || '').trim()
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

exports.paddleWebhook = onRequest(
  {
    region: REGION,
    secrets: [paddleWebhookSecretSecret],
  },
  async (req, res) => {
    const { paddleWebhookSecret, webhookToleranceSeconds } = readPaddleConfig();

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

exports.createStripeCheckoutSession = onRequest(
  {
    region: REGION,
    secrets: [stripeSecretKeySecret],
  },
  async (req, res) => {
    applyCors(req, res);

    if (req.method === 'OPTIONS') {
      if (!assertAllowedRequestOrigin(req, res)) {
        return;
      }

      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed.' });
      return;
    }

    if (!assertAllowedRequestOrigin(req, res)) {
      return;
    }

    if (!assertStripeReady(res)) {
      return;
    }

    const {
      stripeMonthlyPriceId,
      stripeAnnualPriceId,
      premiumTrialDays,
      allowedOrigins,
    } = readStripeConfig();

    const authToken = await authenticateHttpRequest(req);

    if (!authToken?.uid) {
      res.status(401).json({ error: 'You must be signed in to upgrade.' });
      return;
    }

    const body = await readJsonBody(req);
    const requestOrigin = normalizeOrigin(req.headers.origin || '');
    const billingInterval = String(body?.billingInterval || 'monthly')
      .trim()
      .toLowerCase();

    if (!['monthly', 'annual'].includes(billingInterval)) {
      res.status(400).json({ error: 'A valid billing interval is required.' });
      return;
    }

    const selectedPriceId =
      billingInterval === 'annual' ? stripeAnnualPriceId : stripeMonthlyPriceId;

    if (!selectedPriceId) {
      res.status(500).json({
        error:
          billingInterval === 'annual'
            ? 'Stripe annual premium price id is not configured.'
            : 'Stripe monthly premium price id is not configured.',
      });
      return;
    }

    const returnOrigin = validateReturnOrigin(
      body?.returnUrl,
      requestOrigin,
      allowedOrigins
    );

    if (!returnOrigin) {
      res.status(400).json({ error: 'A valid return URL is required.' });
      return;
    }

    try {
      const stripe = getStripeClient();
      const uid = authToken.uid;
      const email = String(authToken.email || '').trim();
      const displayName = String(authToken.name || '').trim();
      const customerId = await getOrCreateStripeCustomer(
        uid,
        email,
        displayName
      );

      const session = await stripe.checkout.sessions.create(
        buildCheckoutSessionParams({
          customerId,
          returnOrigin,
          priceId: selectedPriceId,
          uid,
          billingInterval,
          trialPeriodDays: premiumTrialDays,
        })
      );

      await writeSubscriptionState(uid, {
        stripeCustomerId: customerId,
        checkoutSessionId: session.id,
        checkoutSessionStatus: 'created',
        checkoutBillingInterval: billingInterval,
        lastCheckoutCreatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      res.status(200).json({ url: session.url || '' });
    } catch (error) {
      logger.error('stripe_checkout_session_create_failed', {
        message: error?.message || '',
      });
      res
        .status(500)
        .json({ error: 'Unable to start premium checkout right now.' });
    }
  }
);

exports.createStripePortalSession = onRequest(
  {
    region: REGION,
    secrets: [stripeSecretKeySecret],
  },
  async (req, res) => {
    applyCors(req, res);

    if (req.method === 'OPTIONS') {
      if (!assertAllowedRequestOrigin(req, res)) {
        return;
      }

      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed.' });
      return;
    }

    if (!assertAllowedRequestOrigin(req, res)) {
      return;
    }

    if (!assertStripeReady(res)) {
      return;
    }

    const authToken = await authenticateHttpRequest(req);

    if (!authToken?.uid) {
      res
        .status(401)
        .json({ error: 'You must be signed in to manage billing.' });
      return;
    }

    const body = await readJsonBody(req);
    const requestOrigin = normalizeOrigin(req.headers.origin || '');
    const { portalConfigurationId, allowedOrigins } = readStripeConfig();
    const returnOrigin = validateReturnOrigin(
      body?.returnUrl,
      requestOrigin,
      allowedOrigins
    );

    if (!returnOrigin) {
      res.status(400).json({ error: 'A valid return URL is required.' });
      return;
    }

    try {
      const stripe = getStripeClient();
      const billingProfileSnapshot = await billingProfileDocRef(
        authToken.uid
      ).get();
      const stripeCustomerId = String(
        billingProfileSnapshot.get('stripeCustomerId') || ''
      ).trim();

      if (!stripeCustomerId) {
        res.status(412).json({
          error: 'No Stripe customer profile exists for this user yet.',
        });
        return;
      }

      const session = await stripe.billingPortal.sessions.create(
        buildPortalSessionParams({
          customerId: stripeCustomerId,
          returnOrigin,
          portalConfigurationId,
        })
      );

      res.status(200).json({ url: session.url || '' });
    } catch (error) {
      logger.error('stripe_portal_session_create_failed', {
        message: error?.message || '',
      });
      res
        .status(500)
        .json({ error: 'Unable to open subscription settings right now.' });
    }
  }
);

exports.stripeWebhook = onRequest(
  {
    region: REGION,
    secrets: [stripeSecretKeySecret, stripeWebhookSecretSecret],
  },
  async (req, res) => {
    const stripe = getStripeClient();
    const { stripeWebhookSecret } = readStripeConfig();

    if (!stripe || !stripeWebhookSecret) {
      logger.error('stripe_webhook_not_configured');
      res.status(500).send('Stripe webhook is not configured.');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).send('Method not allowed');
      return;
    }

    const signature = req.headers['stripe-signature'];

    if (!signature) {
      res.status(400).send('Missing Stripe signature header.');
      return;
    }

    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.rawBody,
        signature,
        stripeWebhookSecret
      );
    } catch (error) {
      logger.error('stripe_webhook_signature_failed', {
        message: error?.message || '',
      });
      res.status(400).send(`Webhook Error: ${error.message}`);
      return;
    }

    const eventId = String(event?.id || '').trim();

    try {
      const processingDecision = await markWebhookEventProcessingStarted(event);

      if (!processingDecision.shouldProcess) {
        logger.info('stripe_webhook_duplicate_ignored', {
          eventId,
          type: event.type,
        });
        res.json({ received: true, duplicate: true });
        return;
      }

      await handleWebhookEvent(event);
      await markWebhookEventProcessed(eventId, {
        type: event.type,
      });

      res.json({ received: true });
    } catch (error) {
      await markWebhookEventFailed(eventId, error);
      logger.error('stripe_webhook_processing_failed', {
        eventId,
        type: event?.type || '',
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
    allowedOrigins: parseAllowedOrigins(process.env.PUBLIC_ALLOWED_ORIGINS),
    allowedOriginPatterns: parseAllowedOriginPatterns(process.env.PUBLIC_ALLOWED_ORIGIN_PATTERNS),
    rateLimitCollection: String(process.env.PUBLIC_SUBMISSION_RATE_LIMIT_COLLECTION || '_publicSubmissionRateLimits').trim() || '_publicSubmissionRateLimits',
    rateLimitWindowMs: clampInteger(process.env.PUBLIC_SUBMISSION_RATE_LIMIT_WINDOW_MS, 10_000, 1_000, 300_000),
  };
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
      res.status(429).json({ error: 'Please wait a moment before trying again.' });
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
      await deliverContactSubmission(validated.value, { route: '/contact', userAgent: String(req.headers['user-agent'] || '').trim() });
      logger.info('contact_submission_succeeded', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'contact',
        payload: { ...validated.value, route: '/contact' },
        stage: 'delivery',
        outcome: 'succeeded',
      }));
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
      await deliverFeedbackSubmission(validated.value, { uid: authToken.uid, email: authToken.email || '' });
      logger.info('feedback_submission_succeeded', buildPublicSubmissionOpsContext({
        req,
        submissionType: 'feedback',
        payload: validated.value,
        authToken,
        stage: 'delivery',
        outcome: 'succeeded',
      }));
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
      if (isSubscriptionActive(subscriptionStatus)) {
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
