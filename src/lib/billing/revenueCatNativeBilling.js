import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';
import { readClientEnvironment } from '../../runtime/config/clientEnvironment';
import {
  getRevenueCatApiKeyForPlatform,
  getRevenueCatConfigStatus,
  readRevenueCatPublicConfig,
} from './revenueCatConfig';
import { getNativeBillingPlatform } from './billingRuntime';

const PLAN_INTERVALS = Object.freeze(['monthly', 'annual']);
const PURCHASE_CANCELLED_ERROR_CODES = new Set([
  'PURCHASE_CANCELLED',
  'PURCHASE_CANCELLED_ERROR',
  'USER_CANCELLED',
]);

let sdkLoader = () => import('@revenuecat/purchases-capacitor');
let configuredState = null;
let packageCache = Object.freeze({});

function isTestEnvironment() {
  const environment = readClientEnvironment();
  return Boolean(environment.MODE === 'test' || environment.VITEST);
}

function sanitizeErrorMessage(error, fallback) {
  const message = String(
    error?.message
    || error?.localizedDescription
    || error?.readableErrorCode
    || error?.code
    || fallback
    || 'Native billing is temporarily unavailable.'
  ).trim();

  if (!message) {
    return fallback || 'Native billing is temporarily unavailable.';
  }

  return message.length > 180 ? `${message.slice(0, 177)}...` : message;
}

function isPurchaseCancelled(error) {
  const readableErrorCode = String(error?.readableErrorCode || '').trim().toUpperCase();
  const code = String(error?.code || '').trim().toUpperCase();

  return Boolean(
    error?.userCancelled === true
    || error?.userCancelled === 'true'
    || PURCHASE_CANCELLED_ERROR_CODES.has(readableErrorCode)
    || PURCHASE_CANCELLED_ERROR_CODES.has(code)
  );
}

function getProductPriceString(revenueCatPackage, fallbackPrice) {
  return String(
    revenueCatPackage?.product?.priceString
    || revenueCatPackage?.product?.localizedPriceString
    || fallbackPrice
    || ''
  ).trim();
}

function getProductIdentifier(revenueCatPackage) {
  return String(
    revenueCatPackage?.product?.identifier
    || revenueCatPackage?.product?.productIdentifier
    || revenueCatPackage?.productIdentifier
    || ''
  ).trim();
}

function getIntroTrialLabel(revenueCatPackage) {
  const product = revenueCatPackage?.product || {};
  const introPrice = product.introPrice || product.introductoryPrice || null;
  const discounts = Array.isArray(product.discounts) ? product.discounts : [];
  const trialDiscount = discounts.find((discount) => Number(discount?.price) === 0);
  const freePhase = product.defaultOption?.freePhase || product.subscriptionOptions?.find?.((option) => option?.freePhase)?.freePhase || null;
  const trialSource = introPrice || trialDiscount || freePhase;
  const cycles = Number(trialSource?.cycles || 0);
  const periodUnit = String(trialSource?.periodUnit || trialSource?.period?.unit || '').trim().toLowerCase();
  const periodNumberOfUnits = Number(trialSource?.periodNumberOfUnits || trialSource?.period?.numberOfUnits || 0);

  if (!trialSource) {
    return '';
  }

  if (periodUnit && periodNumberOfUnits > 0) {
    const unitLabel = periodNumberOfUnits === 1 ? periodUnit : `${periodUnit}s`;
    return cycles > 1 ? `${cycles} × ${periodNumberOfUnits} ${unitLabel}` : `${periodNumberOfUnits} ${unitLabel}`;
  }

  const period = String(trialSource?.period || '').trim();
  return period || 'trial available';
}

function findPackageByIdentifier(offering, packageId, fallbackKey) {
  const availablePackages = Array.isArray(offering?.availablePackages) ? offering.availablePackages : [];
  const configuredPackage = availablePackages.find((candidate) => candidate?.identifier === packageId);

  if (configuredPackage) {
    return configuredPackage;
  }

  return offering?.[fallbackKey] || null;
}

function getOfferingFromResult(offerings, offeringId) {
  const configuredOffering = offerings?.all?.[offeringId] || null;

  if (configuredOffering) {
    return configuredOffering;
  }

  if (offerings?.current?.identifier === offeringId) {
    return offerings.current;
  }

  return null;
}

function summarizeCustomerInfo(customerInfo, entitlementId) {
  const entitlement = customerInfo?.entitlements?.active?.[entitlementId]
    || customerInfo?.entitlements?.all?.[entitlementId]
    || null;

  return Object.freeze({
    entitlementId,
    entitlementActive: Boolean(entitlement?.isActive),
    activeSubscriptions: Object.freeze([...(customerInfo?.activeSubscriptions || [])]),
    managementURL: String(customerInfo?.managementURL || '').trim(),
    expirationDate: entitlement?.expirationDate || customerInfo?.latestExpirationDate || null,
    store: entitlement?.store || '',
    periodType: entitlement?.periodType || '',
  });
}

function mapNativePackage(revenueCatPackage, interval) {
  const title = interval === 'annual' ? 'Annual' : 'Monthly';
  const fallbackPrice = interval === 'annual' ? '$39.99' : '$4.99';

  return Object.freeze({
    key: interval,
    title,
    price: getProductPriceString(revenueCatPackage, fallbackPrice),
    cadence: interval === 'annual' ? '/ year' : '/ month',
    tagline: interval === 'annual' ? 'Recommended' : 'Flexible',
    highlighted: interval === 'annual',
    packageIdentifier: String(revenueCatPackage?.identifier || '').trim(),
    productIdentifier: getProductIdentifier(revenueCatPackage),
    trialLabel: getIntroTrialLabel(revenueCatPackage),
    nativePackage: revenueCatPackage,
  });
}

function buildNativeBillingContext({ environment = globalThis, env = readClientEnvironment() } = {}) {
  const isNative = getIsCapacitorNativeContext(environment);
  const platform = isNative ? getNativeBillingPlatform(environment) : '';
  const config = readRevenueCatPublicConfig(env);
  const configStatus = getRevenueCatConfigStatus(config, platform);
  const apiKeySelection = getRevenueCatApiKeyForPlatform(config, platform);

  return Object.freeze({
    isNative,
    platform,
    config,
    configStatus,
    apiKey: apiKeySelection.apiKey,
    apiKeySource: apiKeySelection.source,
    canUseNativeBilling: isNative && configStatus.configured,
  });
}

export function getRevenueCatNativeSupport(options = {}) {
  const context = buildNativeBillingContext(options);

  return Object.freeze({
    isNativeBillingRuntime: context.isNative,
    platform: context.platform,
    canUseNativeBilling: context.canUseNativeBilling,
    configured: context.configStatus.configured,
    missingKeys: context.configStatus.missingKeys,
    apiKeySource: context.apiKeySource,
    usesTestStore: context.configStatus.usesTestStore,
    offeringId: context.config.offeringId,
    entitlementId: context.config.entitlementId,
    packageIds: context.config.packageIds,
  });
}

async function getPurchasesSdk() {
  return sdkLoader();
}

export async function initializeRevenueCatNative({ appUserId, environment = globalThis, env = readClientEnvironment() } = {}) {
  const context = buildNativeBillingContext({ environment, env });
  const normalizedAppUserId = String(appUserId || '').trim();

  if (!context.isNative) {
    return Object.freeze({
      ok: false,
      code: 'not_native_runtime',
      message: 'RevenueCat native billing only runs in the iOS or Android app.',
    });
  }

  if (!normalizedAppUserId) {
    return Object.freeze({
      ok: false,
      code: 'missing_app_user_id',
      message: 'Sign in before starting native billing.',
    });
  }

  if (!context.configStatus.configured) {
    return Object.freeze({
      ok: false,
      code: 'missing_config',
      message: 'RevenueCat native billing is missing required public configuration.',
      missingKeys: context.configStatus.missingKeys,
    });
  }

  const sdk = await getPurchasesSdk();
  const Purchases = sdk?.Purchases;

  if (!Purchases?.configure) {
    return Object.freeze({
      ok: false,
      code: 'sdk_unavailable',
      message: 'RevenueCat SDK is unavailable in this build.',
    });
  }

  if (!configuredState) {
    await Purchases.configure({
      apiKey: context.apiKey,
      appUserID: normalizedAppUserId,
    });
    configuredState = Object.freeze({ apiKey: context.apiKey, appUserId: normalizedAppUserId });
  } else if (configuredState.apiKey === context.apiKey && configuredState.appUserId !== normalizedAppUserId && Purchases.logIn) {
    await Purchases.logIn({ appUserID: normalizedAppUserId });
    configuredState = Object.freeze({ apiKey: context.apiKey, appUserId: normalizedAppUserId });
  }

  return Object.freeze({
    ok: true,
    sdk,
    platform: context.platform,
    config: context.config,
    apiKeySource: context.apiKeySource,
  });
}

export async function fetchRevenueCatNativeOfferings({ appUserId, environment = globalThis, env = readClientEnvironment() } = {}) {
  try {
    const initialized = await initializeRevenueCatNative({ appUserId, environment, env });

    if (!initialized.ok) {
      return initialized;
    }

    const { Purchases } = initialized.sdk;
    const offerings = await Purchases.getOfferings();
    const offering = getOfferingFromResult(offerings, initialized.config.offeringId);

    if (!offering) {
      return Object.freeze({
        ok: false,
        code: 'offering_not_found',
        message: `RevenueCat offering "${initialized.config.offeringId}" was not found.`,
      });
    }

    const monthlyPackage = findPackageByIdentifier(offering, initialized.config.packageIds.monthly, 'monthly');
    const annualPackage = findPackageByIdentifier(offering, initialized.config.packageIds.annual, 'annual');
    const missingIntervals = [];

    if (!monthlyPackage) missingIntervals.push('monthly');
    if (!annualPackage) missingIntervals.push('annual');

    if (missingIntervals.length) {
      return Object.freeze({
        ok: false,
        code: 'packages_not_found',
        message: `RevenueCat offering is missing ${missingIntervals.join(' and ')} package configuration.`,
        missingIntervals: Object.freeze(missingIntervals),
      });
    }

    packageCache = Object.freeze({
      monthly: monthlyPackage,
      annual: annualPackage,
    });

    let customerInfo = null;
    try {
      customerInfo = (await Purchases.getCustomerInfo())?.customerInfo || null;
    } catch {
      customerInfo = null;
    }

    const plans = Object.freeze(PLAN_INTERVALS.map((interval) => mapNativePackage(packageCache[interval], interval)));

    return Object.freeze({
      ok: true,
      offeringIdentifier: offering.identifier,
      plans,
      packages: packageCache,
      customerInfo,
      entitlementSummary: summarizeCustomerInfo(customerInfo, initialized.config.entitlementId),
      apiKeySource: initialized.apiKeySource,
    });
  } catch (error) {
    return Object.freeze({
      ok: false,
      code: 'offerings_failed',
      message: sanitizeErrorMessage(error, 'Native Premium options are temporarily unavailable.'),
    });
  }
}

async function getNativePackageForPurchase({ interval, appUserId, environment, env }) {
  const normalizedInterval = PLAN_INTERVALS.includes(interval) ? interval : 'monthly';

  if (packageCache?.[normalizedInterval]) {
    return Object.freeze({ ok: true, nativePackage: packageCache[normalizedInterval] });
  }

  const offeringsResult = await fetchRevenueCatNativeOfferings({ appUserId, environment, env });

  if (!offeringsResult.ok) {
    return offeringsResult;
  }

  return Object.freeze({ ok: true, nativePackage: packageCache[normalizedInterval] });
}

export async function purchaseRevenueCatNativePackage({ interval, appUserId, environment = globalThis, env = readClientEnvironment() } = {}) {
  try {
    const initialized = await initializeRevenueCatNative({ appUserId, environment, env });

    if (!initialized.ok) {
      return initialized;
    }

    const packageResult = await getNativePackageForPurchase({ interval, appUserId, environment, env });

    if (!packageResult.ok || !packageResult.nativePackage) {
      return Object.freeze({
        ok: false,
        code: packageResult.code || 'package_unavailable',
        message: packageResult.message || 'Selected native Premium package is unavailable.',
      });
    }

    const result = await initialized.sdk.Purchases.purchasePackage({
      aPackage: packageResult.nativePackage,
    });
    const customerInfo = result?.customerInfo || null;

    return Object.freeze({
      ok: true,
      cancelled: false,
      customerInfo,
      productIdentifier: result?.productIdentifier || getProductIdentifier(packageResult.nativePackage),
      entitlementSummary: summarizeCustomerInfo(customerInfo, initialized.config.entitlementId),
    });
  } catch (error) {
    if (isPurchaseCancelled(error)) {
      return Object.freeze({
        ok: false,
        cancelled: true,
        code: 'purchase_cancelled',
        message: 'Purchase was cancelled.',
      });
    }

    return Object.freeze({
      ok: false,
      cancelled: false,
      code: 'purchase_failed',
      message: sanitizeErrorMessage(error, 'Native purchase could not be completed.'),
    });
  }
}

export async function restoreRevenueCatNativePurchases({ appUserId, environment = globalThis, env = readClientEnvironment() } = {}) {
  try {
    const initialized = await initializeRevenueCatNative({ appUserId, environment, env });

    if (!initialized.ok) {
      return initialized;
    }

    const result = await initialized.sdk.Purchases.restorePurchases();
    const customerInfo = result?.customerInfo || null;

    return Object.freeze({
      ok: true,
      customerInfo,
      entitlementSummary: summarizeCustomerInfo(customerInfo, initialized.config.entitlementId),
    });
  } catch (error) {
    return Object.freeze({
      ok: false,
      code: 'restore_failed',
      message: sanitizeErrorMessage(error, 'Purchases could not be restored right now.'),
    });
  }
}

export function __setRevenueCatSdkLoaderForTests(loader) {
  if (!isTestEnvironment()) {
    return;
  }

  sdkLoader = loader;
  configuredState = null;
  packageCache = Object.freeze({});
}

export function __resetRevenueCatNativeBillingForTests() {
  if (!isTestEnvironment()) {
    return;
  }

  sdkLoader = () => import('@revenuecat/purchases-capacitor');
  configuredState = null;
  packageCache = Object.freeze({});
}
