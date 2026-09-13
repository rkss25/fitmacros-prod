export type RevenueCatBillingInterval = 'monthly' | 'annual';

export type RevenueCatNativePlan = Readonly<{
  interval: RevenueCatBillingInterval;
  packageIdentifier: string;
  productIdentifier: string;
  title: string;
  description: string;
  priceString: string;
  price: number | null;
  currencyCode: string;
}>;


export type RevenueCatNativeConfiguration = Readonly<{
  configured: boolean;
  platform: 'ios' | 'android' | '';
  appVariant: string;
  apiKeySource: string;
  usesTestStore: boolean;
  missingKeys: readonly string[];
  testStoreBlocked: boolean;
}>;

export type RevenueCatNativePlansResult = Readonly<{
  ok: boolean;
  plans: readonly RevenueCatNativePlan[];
  offeringIdentifier: string;
  usesTestStore: boolean;
  message: string;
}>;

export type RevenueCatNativeOperationResult = Readonly<{
  ok: boolean;
  cancelled: boolean;
  entitlementActive: boolean;
  productIdentifier: string;
  message: string;
}>;

export type RevenueCatOfferingSelection = Readonly<{
  offeringIdentifier: string;
  plans: readonly RevenueCatNativePlan[];
  missingPackageIds: readonly string[];
  mismatchedProductIds: readonly string[];
  valid: boolean;
}>;

type PackageLike = Readonly<{
  identifier?: string | null;
  product?: Readonly<{
    identifier?: string | null;
    title?: string | null;
    description?: string | null;
    priceString?: string | null;
    price?: number | null;
    currencyCode?: string | null;
  }> | null;
}>;

type OfferingLike = Readonly<{
  identifier?: string | null;
  availablePackages?: readonly PackageLike[] | null;
}>;

type OfferingsLike = Readonly<{
  current?: OfferingLike | null;
  all?: Readonly<Record<string, OfferingLike | null | undefined>> | null;
}>;

export type RevenueCatExpectedCatalog = Readonly<{
  offeringId: string;
  packageIds: Readonly<Record<RevenueCatBillingInterval, string>>;
  productIds: Readonly<Record<RevenueCatBillingInterval, string>>;
}>;

function normalize(value: unknown): string {
  return String(value ?? '').trim();
}

function resolveOffering(offerings: OfferingsLike, offeringId: string): OfferingLike | null {
  const configured = offerings?.all?.[offeringId] || null;
  if (configured) return configured;

  const current = offerings?.current || null;
  if (normalize(current?.identifier) === offeringId) {
    return current;
  }

  return null;
}

function buildPlan(interval: RevenueCatBillingInterval, pkg: PackageLike): RevenueCatNativePlan {
  const product = pkg.product || {};
  const productIdentifier = normalize(product.identifier);
  const title = normalize(product.title) || (interval === 'annual' ? 'Annual Premium' : 'Monthly Premium');

  return Object.freeze({
    interval,
    packageIdentifier: normalize(pkg.identifier),
    productIdentifier,
    title,
    description: normalize(product.description),
    priceString: normalize(product.priceString) || 'Price unavailable',
    price: Number.isFinite(Number(product.price)) ? Number(product.price) : null,
    currencyCode: normalize(product.currencyCode),
  });
}

export function selectRevenueCatOffering(
  offerings: OfferingsLike,
  expected: RevenueCatExpectedCatalog,
): RevenueCatOfferingSelection {
  const offeringId = normalize(expected?.offeringId);
  const offering = resolveOffering(offerings || {}, offeringId);

  if (!offering) {
    return Object.freeze({
      offeringIdentifier: '',
      plans: Object.freeze([]),
      missingPackageIds: Object.freeze([
        normalize(expected?.packageIds?.monthly),
        normalize(expected?.packageIds?.annual),
      ].filter(Boolean)),
      mismatchedProductIds: Object.freeze([]),
      valid: false,
    });
  }

  const packages = Array.isArray(offering.availablePackages)
    ? offering.availablePackages
    : [];
  const plans: RevenueCatNativePlan[] = [];
  const missingPackageIds: string[] = [];
  const mismatchedProductIds: string[] = [];

  (['monthly', 'annual'] as const).forEach((interval) => {
    const packageId = normalize(expected.packageIds?.[interval]);
    const productId = normalize(expected.productIds?.[interval]);
    const pkg = packages.find((candidate) => normalize(candidate?.identifier) === packageId);

    if (!pkg) {
      if (packageId) missingPackageIds.push(packageId);
      return;
    }

    const plan = buildPlan(interval, pkg);
    if (productId && plan.productIdentifier !== productId) {
      mismatchedProductIds.push(`${interval}:${plan.productIdentifier || 'missing'}!=${productId}`);
      return;
    }

    plans.push(plan);
  });

  return Object.freeze({
    offeringIdentifier: normalize(offering.identifier) || offeringId,
    plans: Object.freeze(plans),
    missingPackageIds: Object.freeze(missingPackageIds),
    mismatchedProductIds: Object.freeze(mismatchedProductIds),
    valid: plans.length === 2 && missingPackageIds.length === 0 && mismatchedProductIds.length === 0,
  });
}

export function isRevenueCatEntitlementActive(
  customerInfo: unknown,
  entitlementId: string,
): boolean {
  if (!customerInfo || typeof customerInfo !== 'object') return false;

  const active = (customerInfo as {
    entitlements?: { active?: Record<string, unknown> };
  }).entitlements?.active;

  return Boolean(active && active[normalize(entitlementId)]);
}

export function getRevenueCatUserMessage(error: unknown, fallback: string): string {
  const message = normalize((error as { message?: unknown })?.message);
  if (!message) return fallback;

  if (/network|offline|connection|internet/i.test(message)) {
    return 'Unable to reach the app store right now. Check your connection and try again.';
  }

  if (/not available|not allowed|payments disabled|purchase not allowed/i.test(message)) {
    return 'Purchases are not available for this device or store account.';
  }

  return fallback;
}
