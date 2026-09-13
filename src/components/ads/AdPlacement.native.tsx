import { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';

import { featureKeys } from '@/domain/features';
import useConsentPreferences from '@/lib/hooks/useConsentPreferences';
import { getNativeAdEligibility, getNativeAdRequestOptions } from '@/lib/ads/nativeAdPolicy';
import adsService from '@/platform/ads/adsService.native';
import { usePremiumGateState } from '@/stores/billingStore.selectors';
import { Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';

type AdPlacementProps = Readonly<{ placementKey?: string }>;

export default function AdPlacement({ placementKey = '' }: AdPlacementProps) {
  const consentPreferences = useConsentPreferences();
  const adFreeGate = usePremiumGateState(featureKeys.adFree);
  const [providerReady, setProviderReady] = useState(false);
  const [providerCanRequestAds, setProviderCanRequestAds] = useState(false);
  const marketingConsent = Boolean(consentPreferences.consent?.marketing);
  const platform = Platform.OS === 'ios' ? 'ios' : 'android';

  useEffect(() => {
    let active = true;
    if (!placementKey || !consentPreferences.hasDecision || !marketingConsent || adFreeGate.pending || adFreeGate.allowed) {
      setProviderReady(false); setProviderCanRequestAds(false); return () => { active = false; };
    }
    void adsService.implementation?.native?.ensureReady(marketingConsent).then((result) => {
      if (!active) return;
      setProviderReady(result.ready);
      setProviderCanRequestAds(result.canRequestAds);
    });
    return () => { active = false; };
  }, [adFreeGate.allowed, adFreeGate.pending, consentPreferences.hasDecision, marketingConsent, placementKey]);

  const eligibility = useMemo(() => getNativeAdEligibility({
    placementKey,
    platform,
    hasConsentDecision: consentPreferences.hasDecision,
    marketingConsent,
    premiumGatePending: adFreeGate.pending,
    hasAdFreeAccess: adFreeGate.allowed,
    umpCanRequestAds: providerReady && providerCanRequestAds,
  }), [adFreeGate.allowed, adFreeGate.pending, consentPreferences.hasDecision, marketingConsent, placementKey, platform, providerCanRequestAds, providerReady]);

  if (!eligibility.allowed || !('unitId' in eligibility) || !eligibility.unitId) return null;

  return (
    <View accessibilityLabel="Sponsored" style={styles.container}>
      <Text variant="caption" tone="secondary">Sponsored</Text>
      <BannerAd unitId={eligibility.unitId} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} requestOptions={getNativeAdRequestOptions(marketingConsent)} />
    </View>
  );
}

const styles = StyleSheet.create({ container: { alignItems: 'center', gap: spacingTokens.xs, marginVertical: spacingTokens.sm, width: '100%' } });
