# Phase 2J — native analytics, crashes, notifications and consent

Status: `source_implementation_complete_runtime_validation_deferred`

Checkpoint: `native_observability_notifications_consent_source_complete`

Phase 2J activates native observability and notification capabilities without creating a second product event or consent model. Shared fitmacros analytics events remain canonical; the native observability sink dispatches those consent-gated records to Firebase Analytics. Native crash diagnostics use Firebase Crashlytics and deliberately do not mirror analytics records into Crashlytics. Development crash collection remains disabled and preview/production collection follows the current analytics/privacy consent decision.

Native consent persists non-sensitive local state through AsyncStorage and the existing authenticated `preferences.consent` profile contract. The Profile screen exposes native Analytics and Marketing/Personalization controls using platform-accurate wording instead of browser-cookie language.

Notifications use Expo Notifications. Permission is contextual: startup never prompts. The user must explicitly enable a purpose and save. Phase 2J implements an opt-in local daily logging reminder and opt-in transactional account alerts. Authenticated Functions own notification preferences and the global push-token registry. Only a SHA-256 token document identifier is retained client-side for unregister cleanup; the server stores the Expo delivery token and only a hash of the underlying native device token. Logout unregisters before Firebase sign-out and account deletion removes all token records for the UID. Expo `DeviceNotRegistered` tickets are cleaned up. Account-deletion grace scheduling/restoration are the first transactional alert sources.

The native privacy source map in `NATIVE-PRIVACY-DISCLOSURE-SOURCE-MAP.md` records SDK/data-purpose inputs for later App Store privacy nutrition labels and Play Data Safety work. It is a source inventory, not store-console validation evidence.

Deferred evidence remains: root lock/dependency reconciliation, focused tests and strict TypeScript with installed accepted dependencies, Expo Doctor/CNG, iOS/Android/EAS builds, Firebase Functions deployment, actual notification permission/token/delivery behavior on devices, logout/account-deletion token cleanup proof, analytics consent toggling, Crashlytics delivery, and VoiceOver/TalkBack QA.
