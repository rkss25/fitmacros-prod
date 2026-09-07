# Phase 1D — Data, Firebase and environment abstraction

Last updated: 2026-09-07

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.4.

Phase 1D establishes the universal data/auth/environment boundary without changing the production React/Vite client, Firebase schema, Functions behavior, or product feature consumers.

## Entry condition

Phase 1C is accepted. Its Workflow 1 formal gate passed 56/56 test files, 404/404 tests, and `tsc --noEmit` on 2026-09-07.

## Phase 1D requirement ledger

| # | Master-plan requirement | Current Phase 1D implementation | State |
| ---: | --- | --- | --- |
| 1 | Define platform-neutral repository/service contracts for auth, profile, daily logs/history, meals/templates, targets, billing entitlements, Brain memory, weight logs, images, quotas, submissions and other current Firebase owners | `src/platform/auth/authService.contract.ts` is provider-neutral; `src/data/contracts/firebaseDataService.ts` now explicitly contracts profile, onboarding, daily logs/history, targets, templates, entitlements, Brain memory, weights, images, phases, session warmup, quotas, auto-log, admin claims, welcome email, public submissions, scanner, account lifecycle and admin APIs. `firebaseSchema.ts` and `functionsContract.ts` preserve shared path/server contracts. | **candidate — source implemented** |
| 2 | Create `.web` implementations using current Firebase JS behavior; preserve emulator/read-write policy contracts | `firebaseDataService.web.ts` delegates to the existing Firebase JS repositories and current HTTP API owners instead of duplicating behavior. Existing `src/lib/firebase/client.js` remains the web/reference client and retains Auth/Firestore/Functions emulator wiring and current read/write/security/schema owners. | **candidate — source implemented** |
| 3 | Create native implementations using React Native Firebase only as needed for continuous compile validation; Phase 2 completes provider flows | `firebaseDataService.native.ts` and `authService.native.ts` now expose non-null, browser-free compile contracts that fail closed while provider status remains `pending`. `nativeFirebasePlan.ts` locks the intended RNFirebase app/auth/firestore/functions/storage module family. Live RNFirebase packages are deliberately not claimed as installed because no native data consumer/provider flow is active yet; Phase 2 completes provider flows and Phase 1L/native-capable milestones supply actual native build evidence. | **candidate — compile shell implemented; live provider not claimed** |
| 4 | Keep Functions HTTP contracts and server-owned mutations stable; do not move privileged Functions logic into Expo routes | `functionsContract.ts` records current client/server endpoint names; `validate-phase1d-data-firebase.mjs` verifies those exports remain in `functions/index.js`. No Functions implementation, webhook, privileged write, or server mutation moved into `src/app`, `src/data`, or UI. | **candidate — source implemented** |
| 5 | Map client-safe `VITE_*` variables to `EXPO_PUBLIC_*`/app config; never promote server secrets | `src/runtime/config/clientEnvironment.ts` defines explicit VITE→EXPO_PUBLIC mappings for client-safe app/Firebase/Paddle/RevenueCat/analytics/Sentry/Turnstile/AdSense identifiers and provides an Expo-safe reader using statically referenced `process.env.EXPO_PUBLIC_*` names. | **candidate — source implemented** |
| 6 | Preserve Functions environment/secrets independently from Expo/Vercel client environment | The universal mapping explicitly excludes server-only Paddle/Resend/origin/allowlist families; `functions/.env` remains server-owned and contains no `EXPO_PUBLIC_*` promotion. Functions/package/runtime ownership is unchanged. | **candidate — source implemented** |
| 7 | Add tests proving web imports do not initialize native-only modules and native entry points do not require browser globals | New web/native data import tests, native auth import/fail-closed tests, environment-mapping tests and the Phase 1D source validator enforce provider separation. The formal gate also runs selected existing schema/security/server-contract tests plus TypeScript. | **candidate — dependency-backed gate pending** |

## Native provider interpretation

Phase 1D does not claim that a real iOS/Android Firebase login or Firestore read/write has been exercised. The master plan allows Phase 2 to complete native provider flows and requires native build evidence at the continuous native compile milestone.

For this Phase 1D source checkpoint:

- web continues to use the existing Firebase JS SDK implementation;
- native source exposes the complete repository/auth contract without importing browser Firebase JS or Capacitor;
- calls fail closed until a native provider is actually activated;
- the intended native provider family is explicitly React Native Firebase;
- no RNFirebase package installation is fabricated in `package.json`/lockfile;
- future native provider activation must happen in a native-capable checkpoint and must not leak into the web bundle.

This keeps Workflow 1 honest while preventing feature code from depending on `null` repository/auth shapes.

## Stable data/server contracts

Shared migration contracts now record:

- Firestore user/document path templates in `src/data/contracts/firebaseSchema.ts`;
- current client-visible and server-owned Functions endpoint names in `src/data/contracts/functionsContract.ts`;
- provider-neutral repository method groups in `src/data/contracts/firebaseDataService.ts`.

These contracts are migration guards, not new backend ownership. Existing `src/lib/firebase/**`, `functions/**`, Firestore rules/indexes and domain serializers remain authoritative for current behavior.

## Environment mapping

The mapping layer contains names only; no environment values are copied into source/docs.

Examples:

- `VITE_APP_ENV` → `EXPO_PUBLIC_APP_ENV`
- `VITE_FIREBASE_*` → `EXPO_PUBLIC_FIREBASE_*`
- `VITE_PADDLE_*` → `EXPO_PUBLIC_PADDLE_*` (web adapter only)
- `VITE_REVENUECAT_*` → `EXPO_PUBLIC_REVENUECAT_*` (future native adapter)
- `VITE_ANALYTICS_DEBUG` → `EXPO_PUBLIC_ANALYTICS_DEBUG`
- `VITE_SENTRY_DSN` → `EXPO_PUBLIC_SENTRY_DSN`
- `VITE_TURNSTILE_SITE_KEY` → `EXPO_PUBLIC_TURNSTILE_SITE_KEY`

Server-owned secrets/config remain in Functions/Firebase secret/environment management and are not mapped into `EXPO_PUBLIC_*`.

## Phase 1D validation contract

Source/static:

```text
npm run migration:phase1d:source:validate
```

Focused regression/import/type gate:

```text
npm run migration:phase1d:test
npm run expo:typecheck
```

Formal Phase 1D gate:

```text
npm run migration:phase1d:validate
```

The formal gate is intentionally focused on this phase. Firebase/Firestore deployment is not part of Phase 1D because no backend/rules/index changes are made.

## Stop boundary

Phase 1D stops at the data/auth/environment abstraction and its formal gate. It does not migrate product screens/stores to the new repositories, change Firebase schema/Functions, install live native provider flows, or begin Phase 1E design-system migration until the Phase 1D gate passes.
