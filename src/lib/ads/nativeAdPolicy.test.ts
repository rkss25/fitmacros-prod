import { describe, expect, it } from 'vitest';
import { getNativeAdEligibility, getNativeAdRequestOptions } from './nativeAdPolicy';

describe('nativeAdPolicy', () => {
  it('blocks before consent and for ad-free access', () => {
    const base = { placementKey: 'dashboardMain', platform: 'android' as const, hasConsentDecision: false, marketingConsent: false, premiumGatePending: false, hasAdFreeAccess: false, umpCanRequestAds: true };
    expect(getNativeAdEligibility(base).allowed).toBe(false);
    expect(getNativeAdEligibility({ ...base, hasConsentDecision: true, marketingConsent: true, hasAdFreeAccess: true }).allowed).toBe(false);
  });
  it('can build non-personalized request options without changing product-level eligibility', () => {
    expect(getNativeAdRequestOptions(false)).toEqual({ requestNonPersonalizedAdsOnly: true });
  });
});
