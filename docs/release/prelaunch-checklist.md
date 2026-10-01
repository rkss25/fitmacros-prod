# fitmacros pre-launch checklist

Use this checklist together with the current code and `npm run release:validate`. It is not a substitute for platform-console or physical-device verification.

## Repository

- Run `npm run release:plan -- --git` or provide the changed-file list to classify required deployments before handoff.
- Run `npm run repo:hygiene:validate`.
- Confirm `CHANGELOG.md` contains recent active changes only.
- Confirm historical notes remain under `docs/archive/`.
- Confirm no generated `dist`, `node_modules`, native build outputs, or OS/editor artifacts are included in the handoff ZIP.

## Web release

- Run `npm run production:readiness:validate`.
- Run `npm run release:validate`.
- Confirm production observability configuration.
- Confirm AdSense remains disabled until account/site approval and all production slot IDs are configured.
- Confirm Vercel production environment points to the intended Firebase project.

## Firebase release

- Deploy Functions and Firestore rules together when server-owned repository paths changed.
- Verify deployed rules match the repo version.
- Verify RevenueCat/Paddle webhook secrets and endpoints.
- Verify account deletion and scheduled cleanup functions.

## Native release

- Native development is currently deferred. Do not use the frozen Expo / React Native baseline as native release evidence.
- When native work resumes, begin with a fresh code audit, then run current Expo diagnostics and clean CNG generation before native compile/release diagnosis. Generated root `ios/` and `android/` are temporary outputs, not repository source.
- Verify the EAS project and remote signing credentials for the intended build profile; never commit signing secrets.
- Verify Apple associated domains and Android Digital Asset Links using real signing identifiers.
- Complete physical-device checks for auth, email links, keyboard, navigation, safe areas, camera/scanner, purchase, restore, background/resume, and offline behavior.

## Store submission

- Verify production RevenueCat products and entitlement mapping.
- Verify App Store and Play Store privacy disclosures, screenshots, metadata, signing, and review accounts.
- Do not claim release readiness from repository validation alone.
