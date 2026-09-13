# Phase 2K — native ads / AdMob

Status: `source_implementation_complete_runtime_validation_deferred`

Checkpoint: `native_admob_source_complete`

Phase 2K activates native AdMob behind the existing fitmacros product ad policy. Web/PWA continues to use AdSense; iOS/Android use `react-native-google-mobile-ads`. The native renderer is integrated into Today, History, Insights, Quick Log and Meals using the same placement keys as web while preserving native list/scroll ownership.

The product-level gates remain authoritative: no native ad SDK initialization/request occurs before a consent decision with Marketing/Personalization enabled, and Premium `adFree` access suppresses placements. The provider additionally runs Google's UMP flow before initialization. On iOS, ATT is requested only after the fitmacros marketing gate and UMP can request ads; ATT denial does not override the user's product experience or create an ad-free entitlement. The source retains a non-personalized request option for policy flexibility, but current fitmacros policy deliberately renders no ads when Marketing/Personalization consent is off.

Live native ads fail closed. `EXPO_PUBLIC_ADMOB_LIVE_ENABLED=true`, a real platform App ID and a real placement unit ID are all required to use live units. Otherwise the source resolves Google's official test App IDs/unit IDs. CNG owns App IDs and delayed app measurement; generated native projects remain uncommitted.

The privacy source map now includes AdMob, Google's User Messaging Platform (UMP), App Tracking Transparency (ATT) and IDFA implications. Store disclosure, UMP production configuration, ATT wording, real unit/App IDs and test-device behavior remain release evidence, not source-pass claims.

Deferred evidence remains: root lock/dependency reconciliation, focused tests/strict TypeScript, Expo Doctor/CNG, native/EAS builds, UMP behavior by geography, ATT behavior on physical iOS devices, Premium/consent suppression, test-device configuration, live unit verification, policy/store privacy review and real-device layout/performance/accessibility QA.
