# Phase 2B — native authentication and links

Status: source implementation complete for the authorized Phase 2B scope on 2026-09-12; formal closure remains pending external signing/provider configuration, native builds, deployed association-file verification, and real-device lifecycle QA. Formal Phase 2A EAS/native build-and-launch evidence also remains open and is not relabeled as passed.

## Implemented source architecture

- `@react-native-firebase/app`, `auth`, and `firestore` are declared for the native runtime.
- Native Google sign-in exchanges the Google ID token through RNFirebase `GoogleAuthProvider.credential` / `signInWithCredential`; availability remains fail-closed when the required Android signing OAuth registration is absent.
- Sign in with Apple is implemented on iOS through Expo Apple Authentication and RNFirebase `AppleAuthProvider.credential`, preserving Firebase as the identity authority.
- `AuthService.native` owns provider mechanics; `AuthSessionProvider.native` remains provider-neutral and now owns auth observation, session restore, sign-out orchestration, email-link completion, and narrow profile bootstrap.
- `nativeProfileBootstrap.ts` uses RNFirebase Firestore while preserving the shared user bootstrap/read-normalization contract used to route an authenticated account to onboarding versus the protected app.
- Pending email-link email state is persisted with AsyncStorage. Native magic-link requests carry platform/app-variant metadata; the existing Firebase Function builds native Firebase action settings while preserving the web path.
- Canonical route intent continues through `deepLinkIntent.ts` / `LinksService.native`; Expo config owns iOS associated domains and Android App-Link intent filters.
- `generate-native-link-associations.mjs` generates AASA / `assetlinks.json` from real signing-derived inputs and rejects placeholder signing identities.
- Preview and production still do not borrow development Firebase client files.
- CNG remains authoritative; generated `ios/` / `android/` roots are not repository source of truth.

## Validation recorded in this source package

- `node scripts/validate-phase2b-native-auth-links.mjs` — PASS on 2026-09-12.
- `node scripts/validate-phase1h-auth-session.mjs` — PASS on 2026-09-12, confirming Phase 1H shared/session boundaries remain intact while native provider activation is isolated behind the approved seams.
- The user-provided final published baseline immediately before this implementation passed clean install, Phase 2A validation with strict TypeScript, development CNG prebuild, 100-route Expo web export, and Expo web startup on 2026-09-11.
- This delivery intentionally carries the previous `package-lock.json`; the user will regenerate it in StackBlitz from the updated `package.json` before running dependency-backed Phase 2B validation.

## External evidence still required before formal Phase 2B closure

- register the actual Android development signing SHA-1/OAuth client and refresh the development `google-services.json`; never guess fingerprints;
- configure preview/production Firebase native clients when those variants are ready rather than reusing development files;
- verify Apple Developer/Firebase provider configuration for the real signing/account state;
- generate and deploy the canonical AASA / Android `assetlinks.json` using the real Apple Team ID and Android SHA-256 certificate fingerprints;
- deploy the updated magic-link Function and verify native return-to-app behavior;
- run local Mac/EAS iOS and Android builds/launches;
- perform real-device login, cancel, failure, logout, relaunch, reinstall, token-refresh, provider-account and link edge-case QA.

Phase 2C is not started by this source package.
