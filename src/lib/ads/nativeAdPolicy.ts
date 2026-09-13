import { adsConfig, getAdMobBannerUnitId, isAdMobLiveConfiguredForPlacement, shouldRenderAdPlacementForViewer } from '@/lib/config/adsConfig';

export type NativeAdEligibilityInput = Readonly<{
  placementKey: string;
  platform: 'ios' | 'android';
  hasConsentDecision: boolean;
  marketingConsent: boolean;
  premiumGatePending: boolean;
  hasAdFreeAccess: boolean;
  umpCanRequestAds: boolean;
}>;

export function getNativeAdEligibility(input: NativeAdEligibilityInput) {
  if (!input.placementKey) return Object.freeze({ allowed: false, reason: 'missing-placement' });
  if (!input.hasConsentDecision) return Object.freeze({ allowed: false, reason: 'consent-pending' });
  if (!input.marketingConsent && adsConfig.admob.allowNonPersonalizedWithoutMarketingConsent !== true) return Object.freeze({ allowed: false, reason: 'marketing-consent-required' });
  if (input.premiumGatePending) return Object.freeze({ allowed: false, reason: 'premium-gate-pending' });
  if (!shouldRenderAdPlacementForViewer(input.placementKey, { hasAdFreeAccess: input.hasAdFreeAccess })) return Object.freeze({ allowed: false, reason: 'premium-or-placement-disabled' });
  if (!input.umpCanRequestAds) return Object.freeze({ allowed: false, reason: 'ump-not-ready' });
  const live = isAdMobLiveConfiguredForPlacement(input.placementKey, input.platform);
  return Object.freeze({ allowed: true, reason: live ? 'live' : 'test', live, unitId: getAdMobBannerUnitId(input.placementKey, input.platform) });
}

export function getNativeAdRequestOptions(marketingConsent: boolean) {
  return Object.freeze({ requestNonPersonalizedAdsOnly: !marketingConsent });
}
