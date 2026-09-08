import { readClientEnvironment } from '../../runtime/config/clientEnvironment';

export const REVENUECAT_PUBLIC_ENV_KEYS = Object.freeze({
  testStoreApiKey: 'VITE_REVENUECAT_TEST_STORE_API_KEY',
  iosApiKey: 'VITE_REVENUECAT_IOS_PUBLIC_API_KEY',
  androidApiKey: 'VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY',
  offeringId: 'VITE_REVENUECAT_OFFERING_ID',
  entitlementId: 'VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID',
  monthlyPackageId: 'VITE_REVENUECAT_MONTHLY_PACKAGE_ID',
  annualPackageId: 'VITE_REVENUECAT_ANNUAL_PACKAGE_ID',
});

export const REVENUECAT_DEFAULTS = Object.freeze({
  offeringId: 'default',
  entitlementId: 'premium',
  monthlyPackageId: '$rc_monthly',
  annualPackageId: '$rc_annual',
});

const REVENUECAT_TEST_STORE_KEY_PREFIX = 'test_';

function readEnvValue(env, key, fallback = '') {
  return String(env?.[key] || fallback || '').trim();
}

function normalizePlatform(platform) {
  const normalizedPlatform = String(platform || '').trim().toLowerCase();

  if (normalizedPlatform === 'ios' || normalizedPlatform === 'android') {
    return normalizedPlatform;
  }

  return '';
}

export function readRevenueCatPublicConfig(env = readClientEnvironment()) {
  return Object.freeze({
    provider: 'revenuecat',
    testStoreApiKey: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.testStoreApiKey),
    iosApiKey: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.iosApiKey),
    androidApiKey: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.androidApiKey),
    offeringId: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.offeringId, REVENUECAT_DEFAULTS.offeringId),
    entitlementId: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.entitlementId, REVENUECAT_DEFAULTS.entitlementId),
    packageIds: Object.freeze({
      monthly: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.monthlyPackageId, REVENUECAT_DEFAULTS.monthlyPackageId),
      annual: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.annualPackageId, REVENUECAT_DEFAULTS.annualPackageId),
    }),
  });
}

export function getRevenueCatApiKeyForPlatform(config = readRevenueCatPublicConfig(), platform = '') {
  if (config.testStoreApiKey) {
    return Object.freeze({
      apiKey: config.testStoreApiKey,
      source: 'test_store',
    });
  }

  const normalizedPlatform = normalizePlatform(platform);

  if (normalizedPlatform === 'ios') {
    return Object.freeze({
      apiKey: config.iosApiKey,
      source: 'ios',
    });
  }

  if (normalizedPlatform === 'android') {
    return Object.freeze({
      apiKey: config.androidApiKey,
      source: 'android',
    });
  }

  return Object.freeze({
    apiKey: '',
    source: 'unknown',
  });
}

export function getRevenueCatConfigStatus(config = readRevenueCatPublicConfig(), platform = '') {
  const missingKeys = [];
  const normalizedPlatform = normalizePlatform(platform);
  const apiKeySelection = getRevenueCatApiKeyForPlatform(config, normalizedPlatform);

  if (!config.offeringId) {
    missingKeys.push('offeringId');
  }

  if (!config.entitlementId) {
    missingKeys.push('entitlementId');
  }

  if (!config.packageIds?.monthly) {
    missingKeys.push('monthlyPackageId');
  }

  if (!config.packageIds?.annual) {
    missingKeys.push('annualPackageId');
  }

  if (!apiKeySelection.apiKey) {
    if (normalizedPlatform === 'ios') {
      missingKeys.push('iosApiKey');
    } else if (normalizedPlatform === 'android') {
      missingKeys.push('androidApiKey');
    } else {
      missingKeys.push('nativeApiKey');
    }
  }

  return Object.freeze({
    provider: 'revenuecat',
    configured: missingKeys.length === 0,
    missingKeys: Object.freeze(missingKeys),
    apiKeySource: apiKeySelection.source,
    usesTestStore: apiKeySelection.source === 'test_store',
    hasTestStoreKey: Boolean(config.testStoreApiKey),
    testStoreKeyLooksValid: !config.testStoreApiKey || config.testStoreApiKey.startsWith(REVENUECAT_TEST_STORE_KEY_PREFIX),
  });
}
