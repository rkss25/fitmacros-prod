# Phase 1D — Data, Firebase and environment abstraction

Last updated: 2026-09-08

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.4.

Phase 1D establishes the universal data/auth/environment boundary without changing the production React/Vite client, Firebase schema, Functions behavior, or product feature consumers.

## Acceptance state

**Phase 1D is accepted.** The candidate contained in the `fitmacros-p1d` handoff subsequently passed the complete Workflow 1 StackBlitz formal gate on 2026-09-07:

```text
npm run migration:phase1d:validate
```

Evidence:

- Phase 1D data/Firebase/environment source validation — PASS;
- platform service adapter validation — PASS;
- focused tests — **8/8 files, 30/30 tests passed**;
- `tsc --noEmit` — PASS.

The focused run included:

- `src/runtime/config/clientEnvironment.test.js`
- `src/data/firebase/firebaseDataService.web.test.js`
- `src/data/firebase/firebaseDataService.native.test.js`
- `src/platform/auth/authService.native.test.js`
- `src/lib/firebase/schemaCompatibility.test.js`
- `src/lib/firebase/securityContract.test.js`
- `src/lib/firebase/dailyLogRepo.serverContract.test.js`
- `src/features/public/lib/publicSubmissionApi.test.js`

No Firebase deployment was required because Phase 1D changed no Firestore schema/rules/indexes or Functions implementation.

## Entry condition

Phase 1C is accepted. Its Workflow 1 formal gate passed 56/56 test files, 404/404 tests, and `tsc --noEmit` on 2026-09-07.

## Phase 1D requirement ledger

| # | Master-plan requirement | Accepted implementation | State |
| ---: | --- | --- | --- |
| 1 | Define platform-neutral repository/service contracts for auth, profile, daily logs/history, meals/templates, targets, billing entitlements, Brain memory, weight logs, images, quotas, submissions and other current Firebase owners | `src/platform/auth/authService.contract.ts` is provider-neutral; `src/data/contracts/firebaseDataService.ts` contracts profile, onboarding, daily logs/history, targets, templates, entitlements, Brain memory, weights, images, phases, session warmup, quotas, auto-log, admin claims, welcome email, public submissions, scanner, account lifecycle and admin APIs. `firebaseSchema.ts` and `functionsContract.ts` preserve shared path/server contracts. | **accepted** |
| 2 | Create `.web` implementations using current Firebase JS behavior; preserve emulator/read-write policy contracts | `firebaseDataService.web.ts` delegates to existing Firebase JS repositories and current HTTP API owners. Existing `src/lib/firebase/client.js` remains the web/reference client and retains Auth/Firestore/Functions emulator wiring and current read/write/security/schema owners. | **accepted** |
| 3 | Create native implementations using React Native Firebase only as needed for continuous compile validation; Phase 2 completes provider flows | `firebaseDataService.native.ts` and `authService.native.ts` expose non-null, browser-free compile contracts that fail closed while provider status remains `pending`. `nativeFirebasePlan.ts` records the intended RNFirebase app/auth/firestore/functions/storage provider family. Live provider/package/device validation is deliberately not claimed. | **accepted for Phase 1D compile-shell scope; live provider deferred** |
| 4 | Keep Functions HTTP contracts and server-owned mutations stable | `functionsContract.ts` records current client/server endpoint names; the Phase 1D validator verifies they remain exported from `functions/index.js`. No privileged/server mutation moved into Expo/UI. | **accepted** |
| 5 | Map client-safe `VITE_*` variables to `EXPO_PUBLIC_*`/app config; never promote server secrets | `src/runtime/config/clientEnvironment.ts` is now the active dual-runtime owner: Vite continues through its existing `import.meta` values during the legacy window, while Expo falls back to statically analyzable `process.env.EXPO_PUBLIC_*` values mapped onto the same legacy client-safe shape. `.env` and `.env.development` keep existing client-safe values mirrored under their Expo aliases; server-only values are excluded. | **accepted + 2026-09-08 corrective hardening** |
| 6 | Preserve Functions environment/secrets independently from Expo/Vercel client environment | Server-only Paddle/Resend/origin/allowlist families remain excluded from public mapping; `functions/.env` remains independently server-owned. | **accepted** |
| 7 | Add tests proving web imports do not initialize native-only modules and native entry points do not require browser globals | Web/native data import tests, native auth fail-closed tests, environment tests, security/schema/server-contract tests and source validators passed in the formal Workflow 1 gate. | **accepted** |

## Native provider interpretation

Phase 1D does not claim that real iOS/Android Firebase login or Firestore read/write has been exercised. The accepted architecture is deliberately narrower:

- web continues using existing Firebase JS SDK behavior;
- native source exposes the provider-neutral contract without browser Firebase JS or Capacitor leakage;
- pending native calls fail closed;
- React Native Firebase remains the intended native provider family;
- native provider activation/device validation remains a later native-capable milestone.

## Stable data/server contracts

Shared migration contracts record:

- Firestore user/document path templates in `src/data/contracts/firebaseSchema.ts`;
- current client-visible and server-owned Functions endpoint names in `src/data/contracts/functionsContract.ts`;
- provider-neutral repository method groups in `src/data/contracts/firebaseDataService.ts`.

These contracts are migration guards, not new backend ownership. Existing `src/lib/firebase/**`, `functions/**`, Firestore rules/indexes and domain serializers remain authoritative for behavior.

## Environment mapping

The mapping layer contains names only; no environment values are copied into source/docs. Client-safe Vite families map to corresponding Expo public names, while Functions/server-only values remain in server secret/environment management. During the dual-client migration window, `readClientEnvironment()` is the single runtime bridge: Vite uses the current `import.meta` client environment, while Expo static/client rendering uses the mirrored `EXPO_PUBLIC_*` values. Direct `import.meta` environment access outside this boundary is rejected by the Phase 1D source validator.

The repository environment files retain the existing Vite keys for the still-live legacy application and now mirror each present client-safe key under its mapped `EXPO_PUBLIC_*` name. The validator checks name/value parity without printing environment values and continues to reject `EXPO_PUBLIC_*` keys from `functions/.env`.

## 2026-09-08 corrective hardening evidence

A real Workflow 1 Expo static-export run reached static rendering and failed on `VITE_APP_ENV` because the mapping contract existed but downstream migrated runtime/provider owners were still dereferencing Vite-only environment state. The correction routes runtime config, Firebase web setup, Paddle, Turnstile, AdSense/QA, resilient-read development logging, PWA production detection, RevenueCat public/native config and the admin Paddle-health check through the shared client environment boundary. This is a Phase 1D environment-ownership correction, not a provider/business-logic rewrite.

Current evidence for the correction:

- `npm run migration:phase1d:source:validate` — **PASS**;
- `npm run migration:phase1c-j:source:validate` — **PASS** after the correction;
- isolated Node smoke with no Vite `import.meta.env`, loading the repository Expo aliases and asserting mapped app/Firebase/Paddle/Turnstile values plus production metadata — **PASS**;
- dependency-backed `npm run expo:web:build` — **pending rerun in the user's installed Workflow 1 environment**.

The historical 2026-09-07 Phase 1D Workflow 1 gate remains valid evidence for the then-current candidate, but the later real Expo export exposed a coverage gap in requirement 5 that the old source validator did not detect. The strengthened validator now guards actual consumption as well as mapping declaration.

## Stop boundary

Phase 1D is closed. Product screens/stores are not migrated to the new repositories, Firebase schema/Functions are unchanged, and live native provider activation remains deferred. Phase 1E may build on the accepted contracts without reopening Phase 1D unless direct contradictory evidence appears.
