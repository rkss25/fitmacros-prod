# Native privacy disclosure source map

This is an implementation inventory for later App Store Connect Privacy Nutrition Labels and Google Play Data Safety review. It is **not** submission/compliance evidence.

Native providers currently include Firebase Analytics, Firebase Crashlytics, and Expo Notifications, alongside the existing RevenueCat, camera, Firebase data, and local-storage surfaces.

| Native capability | SDK / owner | Data / device access | Product purpose / gate |
| --- | --- | --- | --- |
| Analytics | `@react-native-firebase/analytics` | shared fitmacros event names/properties, Firebase UID set as provider user id | Product analytics only after Analytics consent; automatic collection/screen reporting disabled |
| Crash diagnostics | `@react-native-firebase/crashlytics` | crash/error diagnostics, Firebase UID only, release/environment attributes | Diagnostics in preview/production under current analytics/privacy consent; disabled in development |
| Notifications | `expo-notifications` + Firebase Functions + Expo Push Service | notification permission, Expo push token, hash of native device token, configured notification purposes | Contextual opt-in daily reminder and account alerts; no startup permission prompt |
| Billing | RevenueCat React Native | Firebase UID as RevenueCat app user id, purchase/store metadata | Native Premium purchase/restore; Firestore remains durable entitlement authority |
| Camera / image | Expo Camera + Image Manipulator | camera permission; barcode frames / user-captured meal photo | Assisted entry only after user invokes scanner/camera flow |
| Profile photo | `expo-image-picker` + Expo Image Manipulator + shared profile document | contextual photo-library or camera permission; user-selected/taken profile image encoded to the existing bounded profile-photo representation | Profile avatar/photo chosen explicitly by the user; no background capture and no new Firebase Storage owner in Increment 2 |
| Firebase identity/data | RNFirebase Auth/Firestore | account identity and fitmacros product data | Core authenticated product functionality |
| Local storage | AsyncStorage | non-sensitive consent/reminder/token-registration identifiers | Native persistence only; secrets/signing credentials are not stored here |
| Advertising | AdMob + Google UMP + Expo Tracking Transparency | ad request/device signals; ATT status on iOS; IDFA only if system authorization/provider behavior permits | Marketing/Personalization consent + UMP + Premium suppression; live ads require explicit production config |

Store disclosures must be re-checked against the exact production SDK versions/configuration before native release.
