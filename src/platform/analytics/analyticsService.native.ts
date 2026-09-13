import {
  getAnalytics,
  logEvent,
  setAnalyticsCollectionEnabled,
  setUserId,
  setUserProperties,
} from '@react-native-firebase/analytics';

import {
  clearAnalyticsUserContext,
  getAnalyticsUserContext,
  getTrackedEvents,
  initAnalyticsRuntime,
  setAnalyticsUserContext,
  trackEvent,
} from '@/lib/observability/analytics';
import { canTrackAnalytics, getConsentState, subscribeConsent } from '@/lib/consent/consentRuntime';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { AnalyticsService, AnalyticsServiceImplementation } from './analyticsService.contract';
import { normalizeNativeAnalyticsParams } from './nativeAnalyticsPayload';

const nativeAnalytics = getAnalytics();
let initialized = false;
let unsubscribeConsent: (() => void) | null = null;

export async function setNativeAnalyticsCollectionFromConsent(): Promise<void> {
  await setAnalyticsCollectionEnabled(nativeAnalytics, canTrackAnalytics());
}

export async function initializeNativeAnalyticsRuntime(): Promise<boolean> {
  if (initialized) return true;
  initialized = true;
  initAnalyticsRuntime();
  await setNativeAnalyticsCollectionFromConsent();
  unsubscribeConsent = subscribeConsent(() => {
    void setNativeAnalyticsCollectionFromConsent().catch(() => {});
  });
  return true;
}

export async function setNativeAnalyticsIdentity(userId: string | null, plan = 'free'): Promise<void> {
  const uid = String(userId || '').trim();
  setAnalyticsUserContext({ userId: uid || null, plan });
  await setUserId(nativeAnalytics, uid || null);
  await setUserProperties(nativeAnalytics, { plan: String(plan || 'free') });
}

export async function clearNativeAnalyticsIdentity(): Promise<void> {
  clearAnalyticsUserContext();
  await setUserId(nativeAnalytics, null);
  await setUserProperties(nativeAnalytics, { plan: 'free' });
}

export async function dispatchNativeAnalyticsRecord(record: { payload?: Record<string, unknown> }): Promise<boolean> {
  if (!canTrackAnalytics()) return false;
  const payload = record?.payload || {};
  const name = String(payload.name || '').trim();
  if (!name) return false;
  const { name: _ignored, ...rest } = payload;
  await logEvent(nativeAnalytics, name, normalizeNativeAnalyticsParams(rest));
  return true;
}

export function disposeNativeAnalyticsRuntime(): void {
  unsubscribeConsent?.();
  unsubscribeConsent = null;
  initialized = false;
}

const implementation: AnalyticsServiceImplementation = Object.freeze({
  initAnalyticsRuntime,
  setAnalyticsUserContext,
  clearAnalyticsUserContext,
  trackEvent,
  getTrackedEvents,
  getAnalyticsUserContext,
});

const analyticsService: AnalyticsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'analytics',
    provider: 'firebase-analytics-native',
    mode: 'active',
    available: true,
    reason: getConsentState().hasInteracted ? '' : 'Collection remains disabled until the user has made an analytics consent decision.',
  }),
  implementation,
});

export default analyticsService;
