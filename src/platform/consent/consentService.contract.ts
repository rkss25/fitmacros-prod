import type { PlatformServiceAdapter } from '../serviceAdapter';

type ConsentRuntimeModule = typeof import('@/lib/consent/consentRuntime');

type ConsentStorageModule = typeof import('@/lib/consent/consentStorage');

export type ConsentServiceImplementation = Readonly<{
  runtime: Pick<
    ConsentRuntimeModule,
    | 'getConsentState'
    | 'subscribeConsent'
    | 'restoreConsentState'
    | 'hasUserMadeConsentDecision'
    | 'canTrackAnalytics'
    | 'canTrackMarketing'
    | 'acceptAllConsent'
    | 'rejectNonEssentialConsent'
    | 'saveConsentPreferences'
  >;
  storage?: Pick<ConsentStorageModule, 'setConsentStorageScope' | 'readStoredConsentState' | 'writeStoredConsentState'>;
}>;

export type ConsentService = PlatformServiceAdapter<ConsentServiceImplementation>;
