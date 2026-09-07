# fitmacros React Native migration architecture decisions

These decisions are approved migration constraints. Future changes require an explicit user-approved ADR amendment; they must not be silently reversed by a later implementation session.

## ADR-001 — Universal React Native architecture

Status: **Accepted**

Decision: Expo + React Native + React Native Web becomes the long-term fitmacros application architecture.

Rationale: preserve one JavaScript/TypeScript product/business layer while moving iOS/Android away from WebView-rendered core UI.

Consequences:

- Vite/Capacitor remains active only until explicit Phase 1 cutover.
- new application/platform/UI migration code is TypeScript.
- React Native Web is the default shared web renderer, with explicit web-only React DOM allowed when technically appropriate.

## ADR-002 — One primary application repository

Status: **Accepted**

Decision: fitmacros must remain one primary universal product repository.

Rejected permanent alternatives:

- React/Vite web + separate React Native mobile product app
- React web + separate SwiftUI iOS + Kotlin Android product apps
- separate iOS and Android business-logic codebases

Controlled platform-specific files/adapters are allowed.

## ADR-003 — Native mobile rendering

Status: **Accepted**

Decision: iOS and Android core UI must use native React Native rendering.

Do not use a WebView/Expo DOM implementation as a shortcut for core product screens. WebView-based workarounds are migration inputs to understand product intent, not mechanisms to preserve.

## ADR-004 — Web remains first-class

Status: **Accepted**

Decision: Web and PWA remain supported production products after migration.

Consequences:

- canonical `fitmacros.app` paths remain stable.
- public SEO/static HTML remains mandatory.
- browser-specific semantic components and integrations are permitted where RNW would reduce quality.

## ADR-005 — Current production remains live during migration

Status: **Accepted**

Decision: React/Vite/Capacitor remains the live/reference implementation until explicit parity/cutover gates pass.

Consequences:

- do not delete Vite, Capacitor, `ios/`, `android/`, PWA runtime, or current production config during foundation work.
- backend changes during dual-client migration must remain backward compatible.
- legacy deployment/history must remain recoverable until cutover stability is confirmed.

## ADR-006 — Brain remains canonical

Status: **Accepted**

Decision: `src/core/engine/**` and domain contracts remain the canonical calculations/intelligence implementation.

Consequences:

- do not duplicate Brain formulas by platform.
- do not rewrite formulas while rewriting UI architecture.
- preserve existing scenario/boundary tests.
- output drift is a migration blocker unless separately approved as a product/Brain change.

## ADR-007 — Platform adapters own SDK differences

Status: **Accepted**

Decision: browser/native SDK differences belong behind shared contracts/adapters.

Examples:

- Firebase JS SDK web vs React Native Firebase native
- Paddle web vs RevenueCat native
- AdSense web vs future AdMob native
- browser camera/ZXing vs native Expo camera
- localStorage/IndexedDB web vs native storage APIs
- web analytics vs native analytics/crash providers

Screens/stores must not accumulate scattered provider branching.

## ADR-008 — Billing provider separation with shared entitlement

Status: **Accepted**

Decision:

- Web/PWA billing stays Paddle.
- Native billing moves from the current RevenueCat Capacitor plugin to RevenueCat React Native SDK.
- app-wide gating stays based on Firestore `users/{uid}/entitlements/premium`.

The UI does not directly grant durable entitlement.

## ADR-009 — Deployment model

Status: **Accepted**

Decision:

- Vercel remains planned Web/PWA hosting.
- Expo EAS becomes planned native build/distribution.
- App Store/TestFlight and Google Play remain native release endpoints.

EAS Update may be used only after explicit runtime/version/channel policy and only for compatible JS/assets changes.

## ADR-010 — Controlled specialization over forced visual identity

Status: **Accepted**

Decision: maximize sensible sharing, not 100% identical rendering.

Web and native may have different navigation, picker, keyboard, sheet, list, gesture, chart, and semantic implementations when needed. The invariant is same product meaning/data/business behavior, not identical low-level mechanisms.

## ADR-011 — Preserve PWA as a distinct web capability

Status: **Accepted**

Decision: PWA install/update/offline/service-worker behavior remains a web product capability after migration.

Native offline/lifecycle behavior must be designed separately rather than inheriting service-worker assumptions.

## ADR-012 — Preserve Firebase project, identity, data, Functions, and security model

Status: **Accepted**

Decision: migration reuses existing Firebase accounts, UIDs, Firestore data, Storage, Functions, rules, indexes, and entitlement documents.

Schema/API changes are not migration conveniences. Any unavoidable backend change must be backward compatible while legacy production is live or isolated to safe test environments.

## ADR-013 — Preserve current web integration owners

Status: **Accepted**

Decision: browser-only providers remain web-only within the universal repository.

Examples:

- Paddle
- AdSense
- GA4 web runtime
- Cloudflare Turnstile
- semantic/static public HTML
- Recharts web renderer if retained for parity

Native modules must not break StackBlitz/web export through top-level imports.

## ADR-014 — CNG-generated native projects are not the long-term source of truth

Status: **Accepted for target architecture; not yet implemented**

Decision: once Expo CNG becomes authoritative, persistent native config belongs in Expo config/plugins/modules rather than hand-maintained generated project folders by default.

Phase 1A exception: current committed Capacitor `ios/` and `android/` remain untouched because production/reference architecture is still Capacitor.

## ADR-015 — Current stable tests are migration assets

Status: **Accepted**

Decision: do not mass-convert stable Vitest pure-logic tests while simultaneously rewriting application UI.

Preserve proven tests first; add RN-specific test tooling around new UI. Test-runner consolidation can be a later dedicated cleanup only if it has clear benefit.

## ADR-016 — Migration checkpoints are complete-repository handoffs

Status: **Accepted**

Decision: every approved migration implementation produces one complete repository ZIP and updates the migration control files in the same checkpoint.

Future sessions must start from the latest approved checkpoint, never from the original Phase 1A baseline.

## ADR-017 — Temporary isolated Expo Router root during dual-runtime foundation

Status: **Resolved by Phase 1B.2**

Decision: Phase 1B.1 uses `src/expo-foundation/` as the Expo Router root instead of immediately converting `src/app/`.

Rationale: `src/app/` is currently the live React/Vite application owner and contains non-Expo-router modules. Expo Router treats files in its route root as pages, so pointing it at the legacy directory would either create invalid routes or require a broad production-routing move that is explicitly outside Phase 1B.1.

Constraints:

- `src/expo-foundation/` may contain only the minimal non-product `_layout.tsx` and `index.tsx` placeholder in this checkpoint.
- no business logic, Firebase access, feature screen, Brain consumer, billing, ads, analytics, or PWA code may be duplicated into it.
- Phase 1B.2 established the standard `src/app/` Expo Router tree and removed the temporary custom-root exception. The preserved Vite orchestration now lives under `src/legacy-app/`.
- the temporary root is not authorization for a permanent second frontend implementation.

## ADR-018 — Expo SDK 57 foundation compatibility baseline

Status: **Accepted for Phase 1B.1**

Decision: Phase 1B.1 targets the current stable Expo SDK 57 compatibility line verified on 2026-09-03: React Native 0.86, React 19.2.3, React Native Web 0.21.x, Expo Router 57, and Node >=22.13.x.

Rationale: the approved migration plan requires a stable, mutually compatible Expo/RN baseline and forbids opportunistic prerelease mixing.

Consequences:

- root dependencies add Expo/React Native/React Native Web/Router/dev-client foundations while legacy Vite/Capacitor remains present.
- new migration application/config code is TypeScript; existing Brain/domain/legacy UI JavaScript is not mass-converted.
- future SDK upgrades are dedicated audited checkpoints rather than incidental dependency updates.


## ADR-019 — Standard `src/app` ownership transfers to Expo Router

Status: **Accepted in Phase 1B.2**

Decision: the universal application uses Expo Router's standard `src/app/` route root. The current React/Vite orchestration is preserved under `src/legacy-app/` until production cutover.

Rationale: Expo documentation strongly prefers `src/app` and warns that custom router roots can be inconsistently understood by tooling. Moving only the legacy orchestration namespace is safer than growing a permanent custom Expo route root.

Constraints:

- `src/main.jsx` must continue bootstrapping `src/legacy-app/App.jsx` while Vite is production/reference.
- imports, validators, and durable docs that refer to the live legacy route manifest must point to `src/legacy-app/**`.
- moving the namespace is not permission to change legacy routing behavior.
- new `src/app/**` route files remain routing-only until their feature migration checkpoint is authorized.

## ADR-020 — Platform shell specialization starts at the routing boundary

Status: **Accepted in Phase 1B.2**

Decision: route-group shells share one contract while web and native framing resolve through `.web.tsx` and `.native.tsx` implementations under `src/navigation/shells/`.

Rationale: shell-level specialization is an intentional platform boundary and avoids scattering platform checks through future feature screens. Native safe-area framing belongs at the shell boundary; browser rendering must not inherit native-only mechanics.

Constraints:

- Phase 1B.2 shells contain no product feature, auth, Firebase, Brain, billing, ads, analytics, or PWA logic.
- navigation chrome, auth gating, startup resolution, tabs, headers, and migrated feature UI remain later work.
- platform-specific files must preserve one canonical URL/route contract.


## ADR-021 — Expo static web output with route-scoped SEO ownership

Status: **Accepted in Phase 1B.3**

Decision: the universal web target uses Expo Router static output. `src/app/+html.tsx` owns only global browser/PWA HTML concerns, while route-specific title, description, robots and canonical metadata resolve through a web-only SEO boundary.

Rationale: a single global canonical/title would be incorrect for fitmacros' public route set. During the dual-runtime migration, `RouteSeo.web.tsx` deliberately reads the verified current metadata contract under `src/legacy-app/seo/` rather than copying dozens of values into a second source of truth.

Constraints:

- this bridge is transitional ownership, not permission for permanent dependence on the legacy app.
- native code receives a no-op SEO implementation and must not import browser head APIs.
- public product content remains unmigrated in Phase 1B.3.
- production does not switch to Expo merely because static output is configured.

## ADR-022 — One web PWA service-worker contract spans the dual-runtime window

Status: **Accepted in Phase 1B.3**

Decision: retain the existing PWA service-worker behavior as the reference while making its build-asset recognition compatible with both Vite `/assets/` and Expo/Metro `/_expo/static/` output. Universal route startup mounts registration through a `.web` bootstrap; native resolves to a no-op.

Rationale: rewriting the worker during the routing foundation would add unnecessary cache/update risk. Supporting both build namespaces lets the migration be previewed without breaking the still-live Vite contract.

Constraints:

- Firebase/Auth/backend/billing/ads/analytics network-only behavior must remain intact.
- installed-PWA update/offline/recovery validation against a real Expo export remains required before cutover.
- native offline behavior must not reuse the service-worker model.

## ADR-023 — Vercel production configuration remains Vite-owned until cutover

Status: **Accepted in Phase 1B.3**

Decision: keep active `vercel.json` unchanged for the production/reference Vite application. `vercel.expo-preview.json` is a migration-only candidate for Expo static-output previews.

Rationale: Phase 1B.3 is a foundation checkpoint, not production cutover. The candidate preserves the existing security-header/CSP and Firebase auth-helper rewrite contracts while intentionally omitting Vite-specific `.html` and SPA fallback rewrites that would be wrong for Expo static output.

Constraints:

- do not replace active `vercel.json` or point `fitmacros.app` at Expo in this checkpoint.
- preview validation must prove canonical routes, root assets, headers, auth helper, noindex policy and PWA behavior before any later cutover.
- header/security changes must be reconciled deliberately if production Vite receives fixes during migration.

## ADR-024 — Migration adapters may delegate on web while native providers stay explicit pending

Status: **Accepted in Phase 1B.4**

Decision: Phase 1B.4 establishes typed `.web.ts` / `.native.ts` service boundaries before feature migration. During the dual-runtime window, web adapters may delegate directly to the verified current Firebase JS/Paddle/GA4/AdSense/consent/browser-camera owners instead of rewriting working provider logic. Native adapters must either use an already-approved universal dependency or remain explicitly `pending` with no implementation until their native provider integration is authorized.

Rationale: provider boundaries need to exist before features move, but installing every native SDK or rewriting stable web integrations in the same checkpoint would combine too many risks. An explicit pending adapter is safer than silently falling back to Capacitor, WebView, browser APIs, or a fake no-op for business-critical services.

Constraints:

- shared contracts contain no runtime SDK initialization or `Platform.OS` branching.
- Expo native adapters must not import the current Capacitor auth/billing/native bridges, Firebase JS web client, Paddle, AdSense, GA4 browser runtime, or browser camera/ZXing owners.
- deferred native providers are not reported as functional merely because their contract exists.
- no product feature, store, Brain/domain consumer, or Expo route may consume the new service boundaries until its authorized migration checkpoint.
- Firestore paths/schema semantics remain owned by the existing repositories/contracts; Phase 1B.4 does not duplicate or rename them.


## ADR-025 — Canonical Brain/domain remain authoritative behind a typed universal runtime

Status: **Accepted in Phase 1B.5**

Decision: `src/core/engine/**` remains the single canonical Brain implementation and `src/domain/**` remains the single canonical product-rule implementation. The universal application consumes them through `src/runtime/**` typed compatibility boundaries and `src/domain/indexPublic.js`; Phase 1B.5 does not translate formulas, duplicate domain rules, or move Brain computation into platform/provider layers.

Rationale: rewriting calculation logic at the same time as changing the rendering/runtime architecture would make output drift difficult to distinguish from migration defects. A typed wrapper preserves the proven JavaScript engine now while giving future React Native/TypeScript feature code a stable platform-neutral contract.

Constraints:

- `src/runtime/brain/**` may call only approved canonical Brain public surfaces; it must not copy physiology, target, adherence, consistency, guidance, projection, memory, or strategy formulas.
- `src/runtime/state/**` owns a normalized input snapshot contract only. It must not become a second Zustand store, persistence system, Firebase repository, or business-rule owner.
- `src/runtime/domain/**` re-exports the canonical domain public boundary; platform-specific domain copies are prohibited.
- the legacy `src/stores/coreEngine.selectors.js` may keep React/Zustand orchestration during the dual-runtime window, but its pure engine-output construction delegates to the universal runtime.
- canonical domain modules intended for universal import must not require browser-only globals at module/runtime boundaries. Capability-safe access is allowed when it preserves existing web semantics; it does not imply that native persistence behavior has been implemented.
- the 31 existing Brain scenarios and architecture boundaries are migration regression assets. The corrected Phase 1B.5 dependency-backed run passed the focused 45-test runtime suite and full 1347-test suite; later feature checkpoints must preserve that regression authority.
- Phase 1C strengthens this accepted architecture with explicit typed profile/target/history/program-phase and stable top-level Brain output contracts under `src/runtime/**`; these are type/interface boundaries only and do not move or rewrite canonical formulas. Formal Phase 1C acceptance remains tied to the focused scenario/boundary/typecheck gate.
- product features must not be migrated to this runtime until their authorized feature/subphase; Phase 1B.5 is compatibility infrastructure only.


## ADR-026 — Foundation integration uses deterministic local gates plus isolated CNG generation

Status: **Accepted in Phase 1B.6**

Decision: the final foundation checkpoint uses one deterministic source/integration guard, one explicit public-asset completeness guard, one composed dependency-backed integration command, and one isolated temporary-workspace Expo Prebuild validator. Expo Doctor remains separate because part of its result depends on external services.

Rationale: Phase 1B must end with proof that the previously separate routing/web/provider/Brain foundations coexist without beginning feature migration. Running Prebuild directly over committed Capacitor native projects would destroy the mixed-runtime safety boundary, while treating a transient Doctor network failure as a deterministic project failure would make the gate non-reproducible.

Constraints:

- Expo route files remain placeholders throughout Phase 1B.6.
- `expo:native:prebuild:validate` may generate native projects only outside the repository native directories and must verify the legacy directory hashes are unchanged.
- the asset guard must fail before Expo export if the repository/workspace is missing a registered public binary asset.
- Expo Doctor local findings are blocking; explicit network/server-only failures are documented external evidence.
- Xcode/Gradle compilation, native providers, devices, EAS, product feature migration, and production cutover remain later checkpoints.


## ADR-14 — Master-plan phase numbering is authoritative

Status: **Accepted 2026-09-04**

Decision: the phase names/numbers in `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf` are controlling. Historical internal labels `1B.1`–`1B.6` remain traceability names only and must never be used to rename or skip master-plan Phases 1C–1M.

Rationale: the internal checkpoints intentionally made foundation work smaller and reviewable, but they accidentally crossed master-plan ownership boundaries. Preserving the implementation while correcting the labels is safer than rolling back validated groundwork.

Consequences:

- already-approved routing/web/platform/Brain groundwork remains in source;
- each real master-plan phase must still be audited against every numbered requirement before acceptance;
- onboarding + Profile fundamentals remains Phase 1I;
- the next authorized phase after Phase 1A closure is the real Phase 1B;
- destructive native-project ownership transfer remains blocked until the Phase 1A Git recovery point is verified in the Git-backed workspace.

## ADR-027 — Phase 1B application variants use one Expo config selector

**Decision:** `FITMACROS_APP_VARIANT` selects exactly one of development, preview, or production in `app.config.ts`. Development uses `app.fitmacros.app.dev` / `fitmacros-dev`, preview uses `app.fitmacros.app.preview` / `fitmacros-preview`, and production preserves `app.fitmacros.app` / `fitmacros`. EAS profiles set the selector explicitly; config without the variable defaults to production.

**Why:** Phase 1B requires development builds to coexist with preview/production on a device without changing the canonical production identity. Provider registrations for the additional identifiers belong to later provider/auth/billing phases and are not fabricated in foundation work.

## ADR-028 — Phase 1B pins Node 22.23.1 while preserving npm and Functions contracts

**Decision:** `.nvmrc` and EAS build profiles pin Node `22.23.1`; `packageManager` remains `npm@10.9.2`, the committed lockfile remains authoritative, root `engines.node` keeps its existing `>=22` compatibility declaration, and Firebase Functions remain on engine major `22`.

**Why:** Expo SDK 57 requires Node 22.13.x or newer, and the SDK 57 EAS build image at this checkpoint uses Node 22.23.1. An exact development/build pin improves reproducibility without rewriting the Functions runtime contract or forcing a lockfile-only metadata change.

## ADR-029 — CNG ownership transfer is conditional on real Git recovery proof

**Status:** Superseded for Phase 1B item 4 by ADR-030 after explicit user approval on 2026-09-07. The underlying recoverability principle remains valid.

**Decision:** root `/ios` and `/android` are ignored as future CNG-generated roots and EAS excludes them from source upload. The Phase 1B candidate ZIP still contains the tracked legacy Capacitor projects because ZIP handoffs have no `.git`. The migration branch may remove those projects only after the immutable pre-migration tag and `migration/react-native-universal` branch are verified and pushed to `origin`.

**Why:** The master plan explicitly conditions native-project removal on a safe migration recovery point. Deleting the only preserved native baseline from a ZIP-only environment would be an irreversible sequencing error. After the external Git gate, generated Expo native roots are not long-term source of truth and remain ignored/untracked.


## ADR-030 — Phase 1B native ownership uses the approved full-backup recovery exception

**Status:** Accepted 2026-09-07

**Decision:** For master-plan Phase 1B item 4, the user explicitly approved the checksum-pinned full legacy baseline archive plus additional user-retained full legacy repository backups as sufficient recovery protection. No additional Git tag/branch recovery work is required for this completed checkpoint. Root `ios/` and `android/` are removed from repository source and Expo CNG owns generated native roots through `app.config.ts`, config/plugins and other durable native configuration.

**Why:** The product already has multiple complete legacy backups and the repeated Git/tag recovery exercise introduced operational complexity without improving actual recoverability. The master plan's safety intent is preserved by durable full-repository backups while the later explicit user instruction overrides only the Git-specific mechanism.

**Constraints:**

- `docs/migration/react-native/evidence/phase1b/native-ownership-backup-exception.json` is the machine-readable acceptance record.
- the known legacy baseline archive remains `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip` with SHA-256 `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`.
- no Git tag, branch or historical commit is claimed as verified by this exception.
- generated Expo `ios/` and `android/` roots remain ignored/untracked and are not long-term repository source.
- `src/main.jsx`, `src/legacy-app/**`, `capacitor.config.json`, Vite production web/PWA, Firebase/backend contracts, Brain/domain behavior and product features are not retired or migrated by this decision.
- Xcode/Gradle compile, simulator/device launch, EAS, store readiness and production cutover remain separate later gates.

## ADR-031 — Phase 1D data contracts are provider-neutral; native provider shells fail closed

**Status:** Accepted 2026-09-07

**Decision:** Phase 1D moves the durable application-facing auth/data contract away from provider-derived TypeScript shapes. Web adapters continue delegating to the existing Firebase JS repositories and HTTP API owners. Native auth/data entry points expose the same method shape without browser/Capacitor imports, remain explicitly unavailable, and fail closed until React Native Firebase provider activation is authorized and validated in a native-capable milestone.

Client environment migration is explicit name mapping: client-safe `VITE_*` names map to `EXPO_PUBLIC_*`; Functions/server-only environment families never map into `EXPO_PUBLIC_*`.

**Why:** Feature migration needs stable contracts before screens/stores move, but installing or claiming live native Firebase providers without a native consumer/build gate would add dependency risk and create false evidence. A non-null compile contract prevents platform shape drift while preserving the master plan's React Native Firebase target and Phase 2 provider-flow completion.

**Constraints:**

- `src/data/contracts/**` and `src/platform/auth/authService.contract.ts` contain no Firebase JS/RNFirebase/Capacitor runtime imports.
- current Firestore schema, Functions endpoint/server ownership, security rules, read/write policies and serializers remain unchanged.
- web continues using Firebase JS SDK and preserves emulator behavior.
- native source must not fall back to Firebase JS/browser providers; pending operations fail closed.
- RNFirebase app/auth/firestore/functions/storage remain the intended native provider family; live package/provider activation is not claimed by Phase 1D source structure alone.
- `functions/.env` and server-only secret/config families remain independent from Expo public environment mapping.
- product features/stores are not migrated to the new data service until their controlling phases.
