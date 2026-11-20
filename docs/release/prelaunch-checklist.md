# fitmacros pre-launch checklist

Use this checklist with current code and `npm run release:validate`. It is not a substitute for platform-console or physical-device verification.

## Repository

- Run `npm run release:plan -- --git` or classify the changed-file list.
- Run `npm run repo:hygiene:validate` and `node --test scripts/check-secret-exposure.test.mjs`.
- Verify environment values remain outside Git and the web build's exported-bundle scan passes; see `docs/release/secret-handling.md`.
- Run `npm run development:governance:validate`.
- Confirm no generated `dist`, `node_modules`, native build outputs, or OS/editor artifacts are included in handoff artifacts.

## Web release

- Run `npm run production:readiness:validate`.
- Run `npm run release:validate`.
- Confirm observability, ad gating, and intended Firebase/Vercel production configuration.

## Native release

- Modernization source is React Native first, but production native migration/release is separately authorized.
- Do not treat source validation or web rendering as native release evidence.
- For an authorized native build/release, run current Expo diagnostics and clean CNG generation.
- Verify signing, associated domains/Digital Asset Links, and physical-device auth, keyboard, navigation, safe areas, camera/scanner, purchases, restore, background/resume, and offline behavior.

## Store submission

Verify production products/entitlements, privacy disclosures, screenshots, metadata, signing, and review accounts. Do not claim release readiness from repository validation alone.
