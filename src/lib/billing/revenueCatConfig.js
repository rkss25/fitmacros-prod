export const REVENUECAT_PUBLIC_ENV_KEYS = Object.freeze({
  iosApiKey: 'VITE_REVENUECAT_IOS_PUBLIC_API_KEY',
  androidApiKey: 'VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY',
  entitlementId: 'VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID',
  iosMonthlyProductId: 'VITE_REVENUECAT_IOS_PREMIUM_MONTHLY_PRODUCT_ID',
  iosAnnualProductId: 'VITE_REVENUECAT_IOS_PREMIUM_ANNUAL_PRODUCT_ID',
  androidMonthlyProductId: 'VITE_REVENUECAT_ANDROID_PREMIUM_MONTHLY_PRODUCT_ID',
  androidAnnualProductId: 'VITE_REVENUECAT_ANDROID_PREMIUM_ANNUAL_PRODUCT_ID',
});

function readEnvValue(env, key) {
  return String(env?.[key] || '').trim();
}

export function readRevenueCatPublicConfig(env = import.meta.env) {
  return Object.freeze({
    provider: 'revenuecat',
    iosApiKey: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.iosApiKey),
    androidApiKey: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.androidApiKey),
    entitlementId: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.entitlementId),
    productIds: Object.freeze({
      ios: Object.freeze({
        monthly: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.iosMonthlyProductId),
        annual: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.iosAnnualProductId),
      }),
      android: Object.freeze({
        monthly: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.androidMonthlyProductId),
        annual: readEnvValue(env, REVENUECAT_PUBLIC_ENV_KEYS.androidAnnualProductId),
      }),
    }),
  });
}

export function getRevenueCatConfigStatus(config = readRevenueCatPublicConfig()) {
  const requiredValues = Object.freeze({
    iosApiKey: config.iosApiKey,
    androidApiKey: config.androidApiKey,
    entitlementId: config.entitlementId,
    iosMonthlyProductId: config.productIds?.ios?.monthly,
    iosAnnualProductId: config.productIds?.ios?.annual,
    androidMonthlyProductId: config.productIds?.android?.monthly,
    androidAnnualProductId: config.productIds?.android?.annual,
  });

  const missingKeys = Object.entries(requiredValues)
    .filter(([, value]) => !String(value || '').trim())
    .map(([key]) => key);

  return Object.freeze({
    provider: 'revenuecat',
    configured: missingKeys.length === 0,
    missingKeys: Object.freeze(missingKeys),
  });
}
