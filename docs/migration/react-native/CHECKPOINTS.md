# fitmacros React Native migration checkpoints

## Core principle

**Small implementation scope, complete repository checkpoint.**

A migration checkpoint is not complete because a few changed files exist. It is complete only when the authorized subphase is implemented, available validation has been run, migration status has been updated, and one complete repository ZIP is delivered.

## Source-of-truth protocol

Every migration step must:

1. start from the latest user-approved complete repository ZIP.
2. read `docs/dev-rule/development-session-rules.md` and the migration control docs.
3. verify current code owners/tests before editing.
4. implement only the authorized migration checkpoint.
5. run all validation available in the current environment.
6. record deferred checks truthfully.
7. update `STATUS.md`, `PARITY-MATRIX.md`, ADR/risk docs when relevant, `CHANGELOG.md`, and any other durable owners affected.
8. return one complete repository ZIP with project packaging rules preserved.
9. make that approved ZIP the next source of truth.

Never restart from an earlier checkpoint after a later one is approved.

## Expected sequence

```text
Phase 1A — migration control baseline
→ Phase 1B.1 — Expo universal foundation only
→ Phase 1B.2 — universal routing and platform shells
→ Phase 1B.3 — web/PWA/SEO foundation
→ Phase 1B.4 — platform service adapters
→ Phase 1B.5 — Brain/domain/runtime compatibility
→ Phase 1B.6 — foundation integration gate
→ Phase 1C+ — feature-by-feature migration
→ Phase 1 full web/PWA parity and cutover
→ Phase 2 — native mobile completion and polish
→ store release gates
```

Do not combine these because they share a parent phase.

## Git/deployment recovery requirement

The approved architecture requires an immutable legacy recovery point and a clear migration branch in the actual GitHub-backed repository.

The Phase 1A ZIP delivered to this environment contains no `.git` metadata, so this checkpoint cannot truthfully create or verify Git tags/branches.

Before Phase 1B.1 implementation is merged in the Git-backed workspace:

- create/confirm an immutable pre-migration tag for the approved legacy baseline.
- preserve a recoverable React/Vite production branch/deployment state.
- use a clearly named migration branch for Phase 1 work.
- record the chosen tag/branch names in `STATUS.md` at the next checkpoint.

Do not initialize a new unrelated Git history inside an archive merely to claim this requirement is complete.

## Checkpoint acceptance template

Every handoff should record:

### Source

- input ZIP name
- input ZIP SHA-256 when practical
- previous migration phase/status

### Scope

- exact authorized subphase
- explicit out-of-scope items

### Changed files

- full list
- architectural owner for each change

### Validation

- exact commands run
- pass/fail result
- exact blockers
- native/device validation deferred if not performed

### Release/deploy classification

- dependency install required: Yes/No
- Vercel deploy required: Yes/No
- Firebase deploy required: Yes/No
- EAS build/update required: Yes/No
- local iOS build required: Yes/No
- local Android build required: Yes/No

### Output

- complete repository ZIP
- SHA-256
- next authorized checkpoint

## Phase 1B.1 hard boundary

The next checkpoint may establish only the Expo universal foundation. It must not opportunistically migrate product screens, Brain formulas, Firebase schemas, billing behavior, ads, analytics, or production deployment.

## Production-fix reconciliation rule

If production React/Vite receives a fix after the migration fork:

1. record it in `LEGACY-PORT-LEDGER.md`.
2. determine whether the same product behavior exists in the migration architecture.
3. port/reimplement the behavior at the correct shared/domain/platform layer.
4. validate parity.
5. close the ledger row only with evidence.

Before production cutover, run a short reconciliation/freeze window so no legacy fix is lost.

## Phase 1B.1 checkpoint acceptance

Phase 1B.1 may be approved when:

1. the Expo SDK 57 / React Native / React Native Web / Router / TypeScript / dev-client foundation is present in the same root repository.
2. the current Vite/Capacitor application and production configuration remain intact.
3. the Expo placeholder contains no migrated product feature or canonical route tree.
4. app identity remains `fitmacros` / `app.fitmacros.app`.
5. `package-lock.json` is regenerated from the public npm registry in the same pass as the Phase 1B.1 package changes and the strict foundation/dependency checks pass.
6. available foundation/config/dependency/legacy validation is recorded truthfully.
7. native CNG/Xcode/Android/EAS checks that were not run are explicitly deferred.
8. one complete repository ZIP is delivered.

After approval, the next authorized checkpoint is **Phase 1B.2 — universal routing and platform shells only**. Phase 1B.2 must begin from this approved repository and must explicitly resolve the temporary `src/expo-foundation/` router-root exception rather than allowing a second route tree to grow accidentally.


## Phase 1B.2 checkpoint acceptance

Phase 1B.2 may be approved when:

1. the Phase 1B.1 package/lockfile state is synchronized and React Native is on the Expo SDK 57-compatible `0.86.3` resolution.
2. Expo Router uses the standard `src/app/` route root with no remaining `src/expo-foundation/` custom-root exception.
3. public, auth, onboarding, and protected route-group layouts exist and canonical route placeholders cover the verified legacy path contract without inventing `/more`.
4. the current Vite orchestration is preserved under `src/legacy-app/`, and `src/main.jsx` still boots it without product behavior changes.
5. web/native platform-shell boundaries exist outside feature UI and contain no migrated business/provider logic.
6. Metro config loads through the ESM-safe CommonJS `metro.config.cjs` path.
7. the committed Capacitor `ios/` and `android/` projects remain in the repo while `.easignore` prevents future EAS/CNG uploads from treating them as Expo native source.
8. available routing/foundation/legacy validation is recorded truthfully and native/device checks remain deferred unless actually run.
9. one complete repository ZIP is delivered.

After approval, the exact next authorized checkpoint is **Phase 1B.3 — web/PWA/SEO foundation only**.

## Phase 1B.3 checkpoint acceptance

Phase 1B.3 may be approved when:

1. Expo web uses Metro with `web.output = 'static'` and the current Vite build remains the production/reference build.
2. `src/app/+html.tsx` owns only global browser/PWA head requirements; route-specific title/description/robots/canonical behavior is emitted from the current verified SEO route contract through a web-only Expo Router head boundary.
3. the known article registry drives `generateStaticParams` so every current canonical article slug can be emitted as static HTML without duplicating the slug list.
4. the existing `public/` manifest, service worker, offline page, robots, sitemap, `ads.txt`, icons, and brand assets remain at stable root URLs in Expo static output.
5. the service worker recognizes Expo `/_expo/static/` build assets while preserving legacy Vite `/assets/` handling and the existing network-only safety rules.
6. service-worker registration is web-only and works whether hydration occurs before or after the browser `load` event; native does not import/register PWA behavior.
7. a migration-only Vercel candidate preserves the current security/header/auth-helper contract while omitting Vite-specific HTML rewrites and does not replace production `vercel.json`.
8. `npm run expo:web:build` successfully produces static `dist/` output and `npm run expo:web:validate` verifies route HTML, metadata/noindex behavior, article outputs, root assets, and the stamped service worker in a dependency-capable environment.
9. no public feature UI, Firebase/provider adapter, Brain/domain runtime, billing/ads/analytics/consent integration, or production deployment is mixed into the checkpoint.
10. one complete repository ZIP is delivered with all migration ledgers updated.

If item 8 cannot run in the implementation environment, the source implementation may be delivered as a checkpoint candidate but must remain explicitly marked as awaiting dependency-backed static-export evidence.

After approval, the exact next authorized checkpoint is **Phase 1B.4 — platform service adapters only**.

## Phase 1B.4 checkpoint acceptance

Phase 1B.4 may be approved when:

1. `src/platform/**` contains shared contracts and `.web.ts` / `.native.ts` provider boundaries for auth, billing, analytics, ads, consent, camera, local storage, links, haptics, and notifications.
2. `src/data/contracts/**` and `src/data/firebase/**` establish a Firebase repository provider boundary without duplicating Firestore paths/schema semantics.
3. web adapters delegate to the verified current Firebase JS/Paddle/GA4/AdSense/consent/browser-camera owners where those providers are already active.
4. native adapters do not reuse Capacitor/browser provider implementations; unavailable native providers are explicit pending boundaries rather than false parity.
5. no deferred native-provider dependency is installed merely to make the adapter tree look complete; provider installation belongs to the checkpoint that can validate the actual integration.
6. the already-approved `expo-linking` dependency may back the native link adapter.
7. product routes/features/stores/Brain/domain code do not begin consuming the adapters in this checkpoint.
8. `npm run expo:adapters:validate` and all available existing foundation/static validators pass, with dependency/native limitations recorded truthfully.
9. no production Vercel/Firebase deployment, Capacitor sync, EAS build, or production behavior change is performed for the adapter-only checkpoint.
10. one complete repository ZIP is delivered with migration ledgers updated.

After approval, the exact next authorized checkpoint is **Phase 1B.5 — Brain/domain/runtime compatibility only**.

## Phase 1B.5 checkpoint acceptance

Phase 1B.5 may be approved when:

1. `src/core/engine/**` remains the canonical Brain implementation and no formula/recommendation/projection/strategy behavior is redesigned for migration convenience.
2. a typed universal runtime boundary under `src/runtime/brain/**` delegates only to the existing public Brain runtime surface.
3. a platform-neutral runtime-state contract under `src/runtime/state/**` can supply Brain inputs without importing React hooks, Zustand stores, Firebase repositories, platform adapters, or browser/native SDKs.
4. `src/domain/indexPublic.js` and `src/runtime/domain/domainRuntime.ts` expose canonical domain rules without copying or branching business logic by platform.
5. the legacy `src/stores/coreEngine.selectors.js` keeps its public export/hook behavior while delegating its pure engine-output builder to the universal runtime boundary rather than maintaining duplicate orchestration.
6. remaining direct browser ownership inside canonical domain code is removed or reduced to cross-runtime-safe capability probing without changing product semantics; no native persistence parity is falsely claimed before the relevant storage-provider checkpoint.
7. the existing 31 named Brain scenarios remain present, and runtime parity tests compare universal runtime outputs against the canonical engine for those scenarios.
8. `npm run expo:brain:validate`, `npm run expo:brain:test`, `npm run expo:typecheck`, legacy Vite tests/build, and the available Expo foundation/web checks pass in a dependency-capable environment; Vite/Vitest and Expo/TypeScript must resolve the same `@ -> src` boundary, and platform-suffixed modules must typecheck without neutral runtime duplication.
9. no product feature, Firebase/provider implementation, billing/ads/analytics/consent behavior, production Vercel configuration, Firestore contract, or native dependency is migrated in this checkpoint.
10. one complete repository ZIP is delivered with migration ledgers updated.

If dependency-backed scenario/runtime tests cannot execute in the implementation environment, the source implementation may be delivered as a checkpoint candidate, but final Phase 1B.5 acceptance must retain that evidence as open rather than treating the source guard as a substitute for executable parity.

After approval, the exact next authorized checkpoint is **Phase 1B.6 — foundation integration gate only**.


## Phase 1B.6 checkpoint acceptance

Phase 1B.6 may be approved when:

1. Phase 1B.5 corrected dependency-backed evidence is accepted: foundation/config/dependency checks pass, focused Brain/runtime tests pass, TypeScript passes, the full legacy test suite passes, and the legacy Vite build/SEO prerender remains healthy.
2. `npm run expo:integration:source:validate` passes and proves the Expo route tree is still placeholder-only, `src/main.jsx` still boots the legacy app, production `vercel.json` remains Vite-owned, and the `.easignore` native-ownership boundary remains intact.
3. `npm run expo:assets:validate` confirms all required PWA/SEO root assets and exact parity between the canonical food-icon registry and `public/food-icons/*.webp`.
4. `npm run expo:web:build` completes from a full repository workspace and `npm run expo:web:validate` passes on generated static output.
5. `npm run expo:native:prebuild:validate` generates clean Expo iOS/Android projects only in its isolated temporary workspace, verifies `app.fitmacros.app`, and proves the committed Capacitor native projects were untouched.
6. `npm run expo:brain:test`, `npm run expo:typecheck`, `npm run lint`, `npm run test`, and `npm run build` pass from the same dependency state used by the gate.
7. Expo Doctor has no local project/config/Metro/package failure. External config-schema or React Native Directory failures may remain documented only when the output explicitly identifies network/server unavailability.
8. no feature screen, provider implementation, state store, Firebase contract, Brain formula, billing/ads/analytics/consent behavior, production Vercel config, or committed native project is migrated by the integration gate.
9. Xcode/Gradle compile, simulator/device, EAS, and native provider parity remain explicitly deferred unless actually run.
10. one complete repository ZIP is delivered with the Phase 1B.6 integration evidence and blockers documented.

**Acceptance status (2026-09-04): satisfied.** The corrected deterministic gate passed source/assets, the complete Phase 1B.1–1B.5 chain, 45/45 Brain/runtime tests, TypeScript, Expo static export + generated SEO/PWA validation, isolated CNG/prebuild, lint, 246/246 test files / 1347/1347 tests, and the legacy Vite build with 29-route prerender/SEO validation. Expo Doctor's two online-service failures remain documented; its `.expo` warning is a StackBlitz workspace Git-state discrepancy because the canonical repository already ignores and rejects `.expo` through source hygiene guards.

The exact next authorized checkpoint is **Phase 1C — feature-by-feature migration**, beginning with **onboarding + profile fundamentals**.
