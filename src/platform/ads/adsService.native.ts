import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from 'expo-tracking-transparency';
import mobileAds, { AdsConsent, MaxAdContentRating } from 'react-native-google-mobile-ads';
import { Platform } from 'react-native';

import { adsConfig } from '@/lib/config/adsConfig';
import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { AdsService, AdsServiceImplementation, NativeAdsReadiness } from './adsService.contract';

let initializationPromise: Promise<NativeAdsReadiness> | null = null;
let readiness: NativeAdsReadiness = Object.freeze({ ready: false, canRequestAds: false, personalized: false, reason: 'not-initialized' });

async function maybeRequestTracking(marketingConsent: boolean): Promise<boolean> {
  if (Platform.OS !== 'ios' || !marketingConsent) return false;
  try {
    const current = await getTrackingPermissionsAsync();
    if (current.status === 'granted') return true;
    if (current.status !== 'undetermined') return false;
    const requested = await requestTrackingPermissionsAsync();
    return requested.status === 'granted';
  } catch {
    return false;
  }
}

async function initializeProvider(marketingConsent: boolean): Promise<NativeAdsReadiness> {
  if (!marketingConsent && adsConfig.admob.allowNonPersonalizedWithoutMarketingConsent !== true) {
    readiness = Object.freeze({ ready: false, canRequestAds: false, personalized: false, reason: 'marketing-consent-required' });
    return readiness;
  }

  try {
    const consentInfo = await AdsConsent.gatherConsent();
    const canRequestAds = Boolean(consentInfo?.canRequestAds);
    if (!canRequestAds) {
      readiness = Object.freeze({ ready: false, canRequestAds: false, personalized: false, reason: 'ump-consent-not-ready' });
      return readiness;
    }

    const trackingGranted = await maybeRequestTracking(marketingConsent);
    await mobileAds().setRequestConfiguration({
      maxAdContentRating: MaxAdContentRating.G,
      tagForChildDirectedTreatment: false,
      tagForUnderAgeOfConsent: false,
      testDeviceIdentifiers: adsConfig.admob.testDeviceIdentifiers,
    });
    await mobileAds().initialize();
    readiness = Object.freeze({ ready: true, canRequestAds: true, personalized: Boolean(marketingConsent && (Platform.OS !== 'ios' || trackingGranted)), reason: 'ready' });
    return readiness;
  } catch {
    readiness = Object.freeze({ ready: false, canRequestAds: false, personalized: false, reason: 'provider-initialization-failed' });
    return readiness;
  }
}

async function ensureReady(marketingConsent: boolean): Promise<NativeAdsReadiness> {
  if (readiness.ready) return readiness;
  if (!initializationPromise) initializationPromise = initializeProvider(marketingConsent).finally(() => { initializationPromise = null; });
  return initializationPromise;
}

const implementation: AdsServiceImplementation = Object.freeze({
  native: Object.freeze({ ensureReady, getReadiness: () => readiness }),
});

const adsService: AdsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({ service: 'ads', provider: 'admob-native', mode: 'active', available: true }),
  implementation,
});

export default adsService;
