const admin = require('firebase-admin');
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const Stripe = require('stripe');

const { resendApiKeySecret } = require('./resendHelpers');
const { parseAllowedOrigins, applySubmissionCors, enforceSubmissionGuards } = require('./submissionSecurityHelpers');
const { validateContactPayload, deliverContactSubmission } = require('./contactSubmissionHelpers');
const { validateFeedbackPayload, deliverFeedbackSubmission } = require('./feedbackSubmissionHelpers');

const {
  normalizeOrigin,
  isAllowedOrigin,
  validateReturnOrigin,
  buildCheckoutSessionParams,
  buildPortalSessionParams,
  buildSubscriptionSyncPayload,
} = require('./billingHelpers');
const {
  isObservabilityOriginAllowed,
  resolveObservabilityLogLevel,
  sanitizeObservabilityRecord,
} = require('./observabilityHelpers');

admin.initializeApp();

const db = admin.firestore();
const REGION = process.env.STRIPE_FUNCTIONS_REGION || 'us-central1';
const stripeSecretKeySecret = defineSecret('STRIPE_SECRET_KEY');
const stripeWebhookSecretSecret = defineSecret('STRIPE_WEBHOOK_SECRET');

const ENTITLEMENTS = Object.freeze({
  advancedInsights: true,
  unlimitedHistory: true,
  unlimitedTemplates: true,
  exports: true,
  aiCoaching: true,
  adFree: true,
});

const FREE_ENTITLEMENTS = Object.freeze({
  advancedInsights: false,
  unlimitedHistory: false,
  unlimitedTemplates: false,
  exports: false,
  aiCoaching: false,
  adFree: false,
});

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
    portalConfigurationId: String(
      process.env.STRIPE_PORTAL_CONFIGURATION_ID || ''
    ).trim(),
    allowedOrigins: parseAllowedOrigins(process.env.STRIPE_ALLOWED_ORIGINS),
  };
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

function webhookEventDocRef(eventId) {
  return db.doc(`stripe_webhook_events/${eventId}`);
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

function toTimestampOrNull(value) {
  if (!value) {
    return null;
  }

  if (typeof value === 'number') {
    return admin.firestore.Timestamp.fromMillis(value * 1000);
  }

  return null;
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
    ENTITLEMENTS,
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
    !isAllowedOrigin(requestOrigin, allowedOrigins)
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

    const { stripeMonthlyPriceId, allowedOrigins } = readStripeConfig();

    if (!stripeMonthlyPriceId) {
      res
        .status(500)
        .json({ error: 'Stripe monthly premium price id is not configured.' });
      return;
    }

    const authToken = await authenticateHttpRequest(req);

    if (!authToken?.uid) {
      res.status(401).json({ error: 'You must be signed in to upgrade.' });
      return;
    }

    const body = await readJsonBody(req);
    const requestOrigin = normalizeOrigin(req.headers.origin || '');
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
          priceId: stripeMonthlyPriceId,
          uid,
        })
      );

      await writeSubscriptionState(uid, {
        stripeCustomerId: customerId,
        checkoutSessionId: session.id,
        checkoutSessionStatus: 'created',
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


function readPublicSubmissionConfig() {
  return {
    allowedOrigins: parseAllowedOrigins(process.env.PUBLIC_ALLOWED_ORIGINS),
  };
}

async function verifyBearerToken(req) {
  const header = String(req.headers.authorization || '');
  if (!header.startsWith('Bearer ')) {
    throw new Error('Missing bearer token.');
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    throw new Error('Missing bearer token.');
  }
  return admin.auth().verifyIdToken(token);
}

exports.submitContactInquiry = onRequest(
  { region: REGION, secrets: [resendApiKeySecret] },
  async (req, res) => {
    const { allowedOrigins } = readPublicSubmissionConfig();
    applySubmissionCors(req, res, allowedOrigins);
    if (!enforceSubmissionGuards({ req, res, body: req.body, allowedOrigins, rateKey: `contact:${req.ip || 'unknown'}` })) {
      return;
    }
    const validated = validateContactPayload(req.body || {});
    if (validated.error) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      await deliverContactSubmission(validated.value, {
        route: '/contact',
        userAgent: String(req.headers['user-agent'] || '').trim(),
      });
      res.status(200).json({ message: 'Contact inquiry sent.' });
    } catch (error) {
      logger.error('contact_submission_failed', { message: error?.message || '' });
      res.status(500).json({ error: 'Unable to send your message right now.' });
    }
  }
);

exports.submitFeedback = onRequest(
  { region: REGION, secrets: [resendApiKeySecret] },
  async (req, res) => {
    const { allowedOrigins } = readPublicSubmissionConfig();
    applySubmissionCors(req, res, allowedOrigins);
    if (!enforceSubmissionGuards({ req, res, body: req.body, allowedOrigins, rateKey: `feedback:${req.ip || 'unknown'}` })) {
      return;
    }
    let authToken;
    try {
      authToken = await verifyBearerToken(req);
    } catch {
      res.status(401).json({ error: 'You must be signed in to send product feedback.' });
      return;
    }
    const validated = validateFeedbackPayload(req.body || {});
    if (validated.error) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      await deliverFeedbackSubmission(validated.value, { uid: authToken.uid, email: authToken.email || '' });
      res.status(200).json({ message: 'Feedback sent.' });
    } catch (error) {
      logger.error('feedback_submission_failed', { message: error?.message || '', uid: authToken.uid || '' });
      res.status(500).json({ error: 'Unable to send your feedback right now.' });
    }
  }
);
