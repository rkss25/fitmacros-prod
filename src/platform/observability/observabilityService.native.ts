import {
  getCrashlytics,
  log,
  recordError,
  setAttributes,
  setCrashlyticsCollectionEnabled,
  setUserId,
} from '@react-native-firebase/crashlytics';
import Constants from 'expo-constants';

import { canTrackAnalytics, subscribeConsent } from '@/lib/consent/consentRuntime';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { ObservabilityRecord, ObservabilityService, ObservabilityServiceImplementation } from './observabilityService.contract';

const crashlytics = getCrashlytics();
const appVariant = String(Constants.expoConfig?.extra?.appVariant || 'production');
const release = String(Constants.expoConfig?.version || '0.0.0');
let initialized = false;
let enabled = false;
let unsubscribeConsent: (() => void) | null = null;

function shouldCollect(): boolean {
  return appVariant !== 'development' && canTrackAnalytics();
}

async function syncCollection(): Promise<void> {
  enabled = shouldCollect();
  await setCrashlyticsCollectionEnabled(crashlytics, enabled);
}

async function initialize(): Promise<boolean> {
  if (initialized) return true;
  initialized = true;
  await syncCollection();
  await setAttributes(crashlytics, { app_variant: appVariant, release });
  unsubscribeConsent = subscribeConsent(() => { void syncCollection().catch(() => {}); });
  return true;
}

function isConfigured(): boolean { return true; }
function isEnabled(): boolean { return enabled; }

function captureRecord(record: ObservabilityRecord): boolean {
  if (!enabled || record?.type === 'analytics') return false;
  const payload = record?.payload || {};
  const message = String(payload.message || payload.event || record?.type || 'fitmacros diagnostic').slice(0, 500);
  const stack = String(payload.stack || '').trim();
  if (record?.type === 'error' || stack) {
    const error = new Error(message);
    if (stack) error.stack = stack;
    void recordError(crashlytics, error).catch(() => {});
  } else {
    void log(crashlytics, message).catch(() => {});
  }
  return true;
}

export async function setNativeCrashIdentity(uid: string | null, attributes: Record<string, string> = {}): Promise<void> {
  await setUserId(crashlytics, String(uid || ''));
  await setAttributes(crashlytics, attributes);
}

export async function clearNativeCrashIdentity(): Promise<void> {
  await setUserId(crashlytics, '');
}

const implementation: ObservabilityServiceImplementation = Object.freeze({ initialize, isConfigured, isEnabled, captureRecord });

const observabilityService: ObservabilityService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'observability',
    provider: 'firebase-crashlytics-native',
    mode: 'active',
    available: true,
    reason: appVariant === 'development' ? 'Crashlytics collection is intentionally disabled in development builds.' : '',
  }),
  implementation,
});

export default observabilityService;
