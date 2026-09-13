import Constants from 'expo-constants';
import { Platform } from 'react-native';
import Purchases, {
  PURCHASES_ERROR_CODE,
  type CustomerInfo,
  type PurchasesPackage,
} from 'react-native-purchases';

import {
  getRevenueCatApiKeyForPlatform,
  getRevenueCatConfigStatus,
  readRevenueCatPublicConfig,
} from '@/lib/billing/revenueCatConfig';
import {
  getRevenueCatUserMessage,
  isRevenueCatEntitlementActive,
  selectRevenueCatOffering,
  type RevenueCatBillingInterval,
  type RevenueCatNativeConfiguration,
  type RevenueCatNativeOperationResult,
  type RevenueCatNativePlansResult,
} from '@/lib/billing/revenueCatNativeModel';

export type {
  RevenueCatNativeConfiguration,
  RevenueCatNativeOperationResult,
  RevenueCatNativePlansResult,
} from '@/lib/billing/revenueCatNativeModel';

const publicConfig = readRevenueCatPublicConfig();
const platform = Platform.OS === 'ios' || Platform.OS === 'android' ? Platform.OS : '';
const appVariant = String(Constants.expoConfig?.extra?.appVariant || '').trim().toLowerCase();
const allowTestStore = appVariant !== 'production';
const configStatus = getRevenueCatConfigStatus(publicConfig, platform, { allowTestStore });
const apiKeySelection = getRevenueCatApiKeyForPlatform(publicConfig, platform, { allowTestStore });

let configuredApiKey = '';
let activeAppUserId = '';

function normalizeUserId(value: unknown): string {
  return String(value || '').trim();
}

function assertNativeConfiguration(): string {
  if (!configStatus.configured || !apiKeySelection.apiKey || !platform) {
    const reason = configStatus.testStoreBlocked && !apiKeySelection.apiKey
      ? 'A production build requires the platform-specific RevenueCat public SDK key.'
      : 'Native store billing is not configured for this build.';
    throw new Error(reason);
  }

  return apiKeySelection.apiKey;
}

function expectedCatalog() {
  return {
    offeringId: publicConfig.offeringId,
    packageIds: publicConfig.packageIds,
    productIds: publicConfig.productIds,
  } as const;
}

async function ensureRevenueCatUser(appUserId: string): Promise<void> {
  const uid = normalizeUserId(appUserId);
  if (!uid) {
    throw new Error('A signed-in Firebase user is required for native billing.');
  }

  const apiKey = assertNativeConfiguration();

  if (!configuredApiKey) {
    Purchases.configure({
      apiKey,
      appUserID: uid,
    });
    configuredApiKey = apiKey;
    activeAppUserId = uid;
    return;
  }

  if (configuredApiKey !== apiKey) {
    throw new Error('RevenueCat configuration changed while the app was running. Restart the app before purchasing.');
  }

  if (activeAppUserId === uid) {
    return;
  }

  await Purchases.logIn(uid);
  activeAppUserId = uid;
}

async function loadConfiguredPackages(appUserId: string) {
  await ensureRevenueCatUser(appUserId);
  const offerings = await Purchases.getOfferings();
  const selection = selectRevenueCatOffering(offerings, expectedCatalog());

  if (!selection.valid) {
    const details = [
      selection.missingPackageIds.length
        ? `missing packages: ${selection.missingPackageIds.join(', ')}`
        : '',
      selection.mismatchedProductIds.length
        ? `unexpected products: ${selection.mismatchedProductIds.join(', ')}`
        : '',
    ].filter(Boolean).join('; ');

    throw new Error(
      details
        ? `RevenueCat offering ${publicConfig.offeringId} is not ready (${details}).`
        : `RevenueCat offering ${publicConfig.offeringId} is unavailable.`,
    );
  }

  const offering = offerings.all?.[publicConfig.offeringId]
    || (offerings.current?.identifier === publicConfig.offeringId ? offerings.current : null);

  if (!offering) {
    throw new Error(`RevenueCat offering ${publicConfig.offeringId} is unavailable.`);
  }

  return {
    selection,
    packages: offering.availablePackages,
  };
}

function findPackage(
  packages: readonly PurchasesPackage[],
  interval: RevenueCatBillingInterval,
): PurchasesPackage {
  const packageIdentifier = publicConfig.packageIds[interval];
  const selected = packages.find((candidate) => candidate.identifier === packageIdentifier);

  if (!selected) {
    throw new Error(`RevenueCat package ${packageIdentifier} is unavailable.`);
  }

  return selected;
}

function buildOperationResult(
  customerInfo: CustomerInfo,
  productIdentifier = '',
): RevenueCatNativeOperationResult {
  return Object.freeze({
    ok: true,
    cancelled: false,
    entitlementActive: isRevenueCatEntitlementActive(customerInfo, publicConfig.entitlementId),
    productIdentifier: String(productIdentifier || '').trim(),
    message: '',
  });
}

function buildFailureResult(
  error: unknown,
  fallback: string,
): RevenueCatNativeOperationResult {
  const code = String((error as { code?: unknown })?.code || '');
  const cancelled = code === String(PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR)
    || Boolean((error as { userCancelled?: unknown })?.userCancelled);

  return Object.freeze({
    ok: false,
    cancelled,
    entitlementActive: false,
    productIdentifier: '',
    message: cancelled ? 'Purchase cancelled.' : getRevenueCatUserMessage(error, fallback),
  });
}

export function getRevenueCatNativeConfiguration(): RevenueCatNativeConfiguration {
  return Object.freeze({
    configured: Boolean(configStatus.configured && platform),
    platform,
    appVariant,
    apiKeySource: configStatus.apiKeySource,
    usesTestStore: configStatus.usesTestStore,
    missingKeys: Object.freeze([...configStatus.missingKeys]),
    testStoreBlocked: configStatus.testStoreBlocked,
  });
}

export async function configureRevenueCatForUser(appUserId: string): Promise<void> {
  await ensureRevenueCatUser(appUserId);
}

export async function resetRevenueCatUser(): Promise<void> {
  if (!configuredApiKey || !activeAppUserId) return;

  try {
    await Purchases.logOut();
  } finally {
    activeAppUserId = '';
  }
}

export async function getRevenueCatNativePlans(appUserId: string): Promise<RevenueCatNativePlansResult> {
  try {
    const { selection } = await loadConfiguredPackages(appUserId);
    return Object.freeze({
      ok: true,
      plans: selection.plans,
      offeringIdentifier: selection.offeringIdentifier,
      usesTestStore: configStatus.usesTestStore,
      message: '',
    });
  } catch (error) {
    return Object.freeze({
      ok: false,
      plans: Object.freeze([]),
      offeringIdentifier: '',
      usesTestStore: configStatus.usesTestStore,
      message: getRevenueCatUserMessage(error, String((error as Error)?.message || 'Store plans are unavailable right now.')),
    });
  }
}

export async function purchaseRevenueCatNativePackage({
  interval,
  appUserId,
}: {
  interval: RevenueCatBillingInterval;
  appUserId: string;
}): Promise<RevenueCatNativeOperationResult> {
  try {
    const { packages } = await loadConfiguredPackages(appUserId);
    const selectedPackage = findPackage(packages, interval);
    const purchaseResult = await Purchases.purchasePackage(selectedPackage);
    return buildOperationResult(
      purchaseResult.customerInfo,
      selectedPackage.product.identifier,
    );
  } catch (error) {
    return buildFailureResult(error, 'The purchase could not be completed right now.');
  }
}

export async function restoreRevenueCatNativePurchases({
  appUserId,
}: {
  appUserId: string;
}): Promise<RevenueCatNativeOperationResult> {
  try {
    await ensureRevenueCatUser(appUserId);
    const customerInfo = await Purchases.restorePurchases();
    return buildOperationResult(customerInfo);
  } catch (error) {
    return buildFailureResult(error, 'Purchases could not be restored right now.');
  }
}

export async function getRevenueCatCustomerInfo(appUserId: string): Promise<CustomerInfo> {
  await ensureRevenueCatUser(appUserId);
  return Purchases.getCustomerInfo();
}
