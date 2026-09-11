# Phase 2B — native authentication and links

Status: in progress, authorized for migration sequencing on 2026-09-11. Formal Phase 2A EAS/native build-and-launch evidence remains deferred and must still be completed later; it is not relabeled as passed.

## Current checkpoint — development Firebase native registration

The development native identity remains `app.fitmacros.app.dev` on both iOS and Android. Firebase development client registrations were created inside the existing `fitmacros-219b1` Firebase project, so development builds continue to use the same Firebase backend, Auth users/UIDs, Firestore data, Functions and Storage as the production client registrations.

Repository-owned client configuration is stored under:

- `config/firebase/development/google-services.json`
- `config/firebase/development/GoogleService-Info.plist`

`app.config.ts` attaches those files only when `FITMACROS_APP_VARIANT=development`. Preview and production variants intentionally do not borrow the development Firebase client files. Their native client config remains a later variant-specific setup step.

The first Firebase-enabled isolated development prebuild exposed a validation-harness transport defect: `scripts/validate-expo-native-prebuild.mjs` copied `app.config.ts` into its temporary CNG workspace but did not copy `config/firebase/`, so Expo could not open the referenced iOS plist and aborted before Android generation completed. The validator now copies `config/firebase` into the isolated workspace. This does not change runtime configuration; a focused prebuild rerun is pending.

The Firebase client files are public application configuration, not signing credentials or server secrets. Signing secrets, Firebase service credentials and provider secrets remain external.

## Still pending in Phase 2B

- install/activate React Native Firebase app/auth/firestore providers behind the existing platform contracts;
- native Google credential exchange and development signing fingerprint registration;
- Sign in with Apple integration if required by the final provider mix/store policy;
- native auth session/profile bootstrap;
- native email-link completion and canonical deep-link handling;
- iOS Universal Links / Android App Links association evidence;
- real-device login, cancel, failure, logout, relaunch, reinstall and token-refresh QA.

No generated `ios/` or `android/` project is source of truth; CNG remains authoritative.
