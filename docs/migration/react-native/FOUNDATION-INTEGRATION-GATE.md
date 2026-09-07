# fitmacros historical internal Phase 1B.6 foundation integration gate

Last updated: 2026-09-04

## Purpose

This document preserves the historical internal `Phase 1B.6` composed regression gate. It is **not** the controlling master-plan Phase 1B acceptance ledger; that owner is `PHASE-1B-FOUNDATION.md`. The internal gate proves the already-present Expo/router/web/adapter/Brain groundwork behaves coherently while the existing React/Vite/Capacitor implementation remains production/reference.

The gate has four responsibilities:

1. prove the universal web foundation can export static web output and preserve the current PWA/SEO root-asset contract;
2. prove the current Brain/domain/runtime, route, shell, and provider boundaries still integrate without feature-layer leakage;
3. prove Expo CNG can prepare clean iOS and Android projects **outside** the committed Capacitor `ios/` and `android/` directories;
4. record anything that still requires a native-capable Mac/Android environment instead of pretending it was validated.

## Phase 1B.5 acceptance evidence carried into this gate

The corrected Phase 1B.5 repository was rerun by the user in StackBlitz with dependencies installed from the committed lockfile.

Verified results:

- `npm run expo:foundation:validate` passed, including routing, web source, platform-adapter, Brain/runtime, Expo config, and dependency compatibility checks.
- `expo install --check` reported dependencies are up to date.
- `npm run expo:brain:test` passed 10/10 files and 45/45 tests.
- `npm run expo:typecheck` passed with no TypeScript errors.
- `npm run lint` completed without an error.
- `npm run test` passed 246/246 files and 1347/1347 tests.
- the legacy `npm run build` completed successfully, transformed 3257 modules, prerendered all 29 public routes, and passed SEO validation.
- Expo Doctor reached 19/21 checks; the two failures were network/server-backed checks: Expo config schema fetch and React Native Directory metadata. No local Metro/config/package failure remained.

One Expo static export attempt stopped while copying `public/food-icons/chicken-breast.webp` because that binary file was absent from the StackBlitz workspace. The approved full-repository ZIP does contain the file, and the source-of-truth registry has an exact 110-to-110 match with `public/food-icons/*.webp`. Phase 1B.6 therefore adds an explicit asset-integrity gate so partial workspace imports fail before Expo export with a precise missing-file message.

## Gate commands

### Deterministic source gate

```bash
npm run expo:integration:source:validate
```

This checks the Phase 1B.6 ownership boundary plus the complete public asset inventory. It does not require native toolchains.

### Full dependency-backed foundation gate

```bash
npm run expo:integration:gate
```

The composed gate runs:

1. Phase 1B.6 source/asset validation;
2. all Phase 1B.1–1B.5 foundation validators and Expo dependency/config checks;
3. focused Brain/runtime parity tests;
4. TypeScript validation;
5. Expo static web export and exported-output validation;
6. isolated Expo CNG/prebuild validation;
7. legacy lint;
8. the full legacy Vitest suite;
9. the legacy Vite production build and SEO prerender validation.

Expo Doctor remains a separate command because two of its checks depend on external Expo/React Native Directory services and can fail for network/server reasons even when the local project is healthy:

```bash
npm run expo:doctor
```

A Doctor failure is not ignored. The exact failed checks must be recorded. Phase 1B.6 may only treat a Doctor result as externally blocked when the failures are demonstrably online-service failures and all local config/package/Metro checks are clean.

## First Phase 1B.6 StackBlitz gate evidence

The first full gate run passed source/integration validation, the exact 110-icon asset contract, the complete Phase 1B.1–1B.5 foundation chain, 45/45 focused Brain/runtime tests, and TypeScript. Expo static export then completed successfully and emitted 100 static route outputs.

Exported-output validation stopped on 29 title-only assertions. Inspection of `dist/index.html` confirmed the canonical title text was correct and Expo/React Helmet serialized it as `<title data-rh="true">…</title>`. The validator had been checking for the exact byte sequence `<title>…</title>`, so it rejected valid static metadata solely because of the harmless `data-rh` attribute.

The corrective rule remains strict: extract the `<title>` text and compare it exactly with the canonical SEO title while allowing attributes on the element. Wrong or missing title text still fails. No route metadata or SEO runtime behavior was changed. The corrected rerun subsequently passed exported-output validation and continued through isolated CNG, lint, the full test suite, and the legacy Vite build; that final evidence is recorded below.

## Final Phase 1B.6 acceptance evidence

The corrected StackBlitz rerun completed the deterministic integration gate end-to-end:

- source/integration validation passed with no feature migration or native ownership transfer;
- public asset integrity passed for all 110 canonical food icons plus required PWA/SEO root assets;
- the Phase 1B.1–1B.5 validator chain passed and Expo dependencies were reported up to date;
- focused Brain/runtime tests passed 45/45 and TypeScript passed;
- Expo static export generated 100 route outputs and `expo:web:validate` passed;
- isolated Expo CNG/prebuild generated clean native projects outside committed Capacitor `ios/` / `android/` and preserved those legacy directories;
- lint passed;
- the full Vitest suite passed 246/246 files and 1347/1347 tests;
- the legacy Vite build passed, prerendered 29 public routes, and passed SEO validation for all 29 crawler-readable routes.

Expo Doctor was intentionally run separately. It reached 18/21 in StackBlitz: the Expo config schema fetch and React Native Directory metadata checks failed because external services/network responses were unavailable, and one project-setup warning said `.expo` was not ignored. The canonical repository already has `.expo/` in root `.gitignore`, repository hygiene enforces that exact ignore rule, generated-artifact validation rejects `.expo`, and the accepted source ZIP contains no `.expo`. Therefore the warning is treated as StackBlitz workspace Git/generated-state drift rather than a missing repository rule. In a Git-backed workspace where `.expo` was previously tracked, untrack that generated directory locally before commit; do not add `.expo` to source.

**Historical acceptance:** the internal checkpoint labeled Phase 1B.6 passed its deterministic integration gate. After the 2026-09-04 master-plan reconciliation, this is retained as cross-foundation regression evidence only; it does not mean the controlling PDF's full Phase 1B or any later phase is automatically accepted.

## Public asset integrity gate

```bash
npm run expo:assets:validate
```

The validator checks:

- required manifest/PWA/SEO root files;
- every `/food-icons/*.webp` path registered by `src/domain/foodIcons.js`;
- that every registered file exists and is non-empty;
- that the registry and `public/food-icons/` directory match exactly, with no missing or orphaned WebP files.

This protects Expo export, Vite static delivery, and repository handoff from partial binary-asset uploads.

## Isolated native CNG/prebuild gate

```bash
npm run expo:native:prebuild:validate
```

This command is intentionally **not** a native compile. It creates a temporary clean copy, excludes the committed Capacitor native projects, symlinks the installed dependency tree, and runs Expo Prebuild only inside that temporary workspace. It then verifies that:

- clean Expo `ios/` and `android/` projects are generated;
- both generated projects retain `app.fitmacros.app` identity;
- the committed legacy Capacitor `ios/` and `android/` directory hashes are unchanged.

The temporary workspace is deleted after validation. For diagnostics only, set:

```bash
FITMACROS_KEEP_EXPO_PREBUILD_TEMP=1 npm run expo:native:prebuild:validate
```

Do not use this as permission to run `expo prebuild` directly in the repository root.

## What this gate does not prove

Phase 1B.6 does not claim any of the following until they are actually run in a native-capable environment:

- Xcode compilation;
- iOS Simulator launch;
- physical iPhone behavior;
- Android Gradle compilation;
- Android Emulator launch;
- physical Android behavior;
- EAS Build/Submit/Update;
- native provider parity for Firebase, RevenueCat, camera, notifications, storage, haptics, analytics, or ads.

Those items remain later native/provider/Phase 2 gates.

## Feature-migration boundary

The following boundary remains useful regression guidance after the accepted historical Phase 1B.6 checkpoint and until the corresponding later feature phases migrate each surface:

- all Expo route files remain placeholders;
- no product feature may import or initialize platform providers through the route tree;
- no feature is considered migrated merely because its shared Brain/domain/provider contract now exists;
- production web/PWA continues to use React/Vite and active `vercel.json`; native production cutover remains later;
- `vercel.expo-preview.json` remains migration-only.

The historical internal Phase 1B.6 gate remains approved as regression infrastructure. Phase 1B later closed on 2026-09-07 under the explicit backup-recovery ownership exception. The exact next authorized master-plan work is **Phase 1C — Migrate Brain/domain contracts first**. Onboarding + Profile fundamentals remains Phase 1I and is not authorized yet.
