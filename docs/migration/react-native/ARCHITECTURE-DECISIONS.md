## ADR — 2026-09-14 Phase 2M is an evidence gate, not a source-feature phase

**Decision:** Treat Workflow 1 Increment 3 as Phase 2M source preparation only. Add source guards, remove genuine user-facing migration placeholders, protect production fail-closed configuration and update release evidence, but do not invent native capabilities or mark Phase 2M passed.

**Rationale:** The master plan defines Phase 2M around native builds/devices, accessibility, providers/stores, internal distribution and production release verification. Those claims require Workflow 2/EAS/store evidence. Source-only work can make the repository ready for that campaign but cannot replace it.

**Result:** `migration:phase2m:source:validate` is explicitly a preparation gate. The release checklist and evidence JSON retain all runtime/external rows as OPEN/DEFERRED.

## ADR — 2026-09-14 Increment 2 first-release native parity boundaries

**Decision:** Close Profile avatar/photo, Function-backed quota, account lifecycle and More/settings discoverability using existing shared contracts and server authority. Do not activate Brain-memory/session-warmup/Admin repositories without a real native consumer.

**Rationale:** The migration master plan requires product parity but explicitly permits platform specialization. Repository pending markers are not themselves product requirements. Activating only verified consumers avoids duplicate business logic and dead native infrastructure.

**Profile-photo boundary:** Native uses Expo picker/manipulator but preserves the existing bounded embedded/self-hosted `photoURL` representation and shared profile store. No new Storage/schema owner is introduced in this increment.

**Account/quota boundary:** Firebase Functions remain authoritative. Native HTTPS calls identify platform and may omit browser Origin only when they still pass Firebase bearer authentication.

**Navigation boundary:** More/settings is a native navigation affordance over existing canonical routes, not a new `/more` URL or a copied web install menu.

**Validation consequence:** `expo-image-picker` changes native dependency/CNG inputs; prior Stage 6 compile proof is historical and must be refreshed in Workflow 2.

# fitmacros React Native migration architecture decisions

## ADR — 2026-09-14 — Phase 2L native offline policy stays RNFirebase-first and does not invent background queues

**Decision:** Native Firestore-backed data continues to use React Native Firebase/native Firestore persistence and local state. Server-owned Firebase Function operations remain online-required authenticated HTTPS operations. The client does not add a durable mutation queue/background worker merely to make those server operations appear offline-capable.

**Why:** The authoritative Phase 2L plan explicitly separates native offline behavior from the PWA service worker and allows background work only for a real product requirement. Current fitmacros security/data architecture intentionally keeps several mutations/provider operations server-owned, so silently queuing them on-device would introduce new conflict, idempotency, lifecycle and privacy behavior outside the approved product contract.

**Consequences:** Transport failure for native Function operations is normalized to `native_function_network_required` with retryable semantics. Real network-loss/recovery UX remains a Workflow 2 runtime gate. No background, health, widget, Live Activity or watch dependency is added.

## ADR — 2026-09-14 — Native consent service reflects the active Phase 2J runtime without taking persistence ownership

**Decision:** `consentService.native.ts` is active and exposes the existing shared consent runtime. It does not implement a second native storage layer. `useConsentPreferences.native` remains the native persistence coordinator through AsyncStorage and the existing Firestore preference contract.

**Why:** Phase 2J already implemented working native consent behavior; the old service status was stale migration metadata. Duplicating persistence inside the service would create competing state/storage owners and increase privacy risk.

**Consequences:** Provider/status metadata now matches runtime truth, shared consent semantics remain unchanged, and native persistence/device behavior still requires Workflow 2 evidence.

## 2026-09-13 Phase 2K — native AdMob source implementation complete

Phase 2K is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_admob_source_complete`. Native iOS/Android now use AdMob through the shared ads policy; Web/PWA remains AdSense-owned. Real native placements are integrated into Today, History, Insights, Quick Log and Meals and remain suppressed until Marketing/Personalization consent is enabled and the Premium ad-free gate resolves false. Google UMP runs before provider initialization; iOS ATT is contextual rather than requested at startup. Live inventory fails closed unless explicit live App IDs/unit IDs are configured; otherwise Google test IDs are used.

Phase 2K itself changes no Firebase backend resource. The Phase 2J Functions deployment remains pending. Root lock/dependency reconciliation, native builds/device UMP/ATT/ad QA and store privacy verification remain deferred. See `PHASE-2K-NATIVE-ADMOB.md` and `evidence/phase2k/native-admob.json`.


## 2026-09-13 Phase 2J — native analytics, crashes, notifications and consent source implementation complete

Phase 2J is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_observability_notifications_consent_source_complete`. Shared analytics events feed RNFirebase Analytics under the existing consent runtime; Crashlytics owns native diagnostics without becoming a second analytics stream. Native consent uses AsyncStorage plus the existing Firestore preference contract. Expo Notifications implements contextual opt-in local reminders and authenticated transactional account alerts with server-owned token storage/cleanup. No startup permission prompt is introduced.

The Functions source now owns native notification preferences, token registration/unregistration, Expo push delivery and account-deletion token cleanup, so a later tested Firebase Functions deployment is required. Root dependency/lock reconciliation, native builds/device delivery proof and store privacy disclosure verification remain deferred. See `PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md` and `evidence/phase2j/native-observability-notifications-consent.json`.


## ADR — 2026-09-13 — Phase 2G native charts use React Native SVG behind a shared chart presentation contract

**Decision:** Native core fitmacros charts use `react-native-svg` while web/PWA continues to use Recharts. A platform-neutral `chartPresentationModel` and shared scale helpers define series meaning, domains, ticks, reference lines, interaction intent and accessibility summaries so renderers cannot become business-logic owners.

**Why:** Current fitmacros native chart workloads are bounded line/stacked-area/progress visualizations with calculations already owned by Brain/view-models. SVG provides native iOS/Android drawing, Gesture Handler/Reanimated compatibility and straightforward semantic layering without a WebView or duplicating calculations. It also keeps renderer complexity lower than introducing a broader canvas stack before real profiling proves that complexity necessary.

**Consequences:** Today/Insights/Projection now have real native chart consumers. High-frequency crosshair motion stays UI-thread-owned and React selection updates occur only when the nearest data index changes. Native charts use system reduced-motion semantics and adjustable accessibility actions. The renderer decision remains behind the shared contract: real-device frame-time/memory/accessibility evidence is still required, and a later renderer substitution is allowed only if profiling demonstrates a concrete need. Phase 2H/2I remain preserved; Phase 2J is not pulled forward.

## ADR — 2026-09-13 — Phase 2H uses Expo Camera natively while scanner/provider/save contracts stay shared/backend-owned

**Decision:** Native assisted entry uses `expo-camera`/`CameraView` for iOS/Android barcode recognition and still-photo capture, with `expo-image-manipulator` for device-side meal-photo resizing/compression. Web retains its browser media + ZXing adapter. Scanner normalization/result/error mapping stays shared, and provider lookup, AI estimation, quotas/rate limits and food-image storage stay behind the existing Firebase Functions/server contracts.

**Why:** Reusing browser camera/ZXing or a WebView on iOS/Android would preserve the implementation constraints the React Native migration is intended to remove. Moving provider/quota/storage authority into UI would instead violate existing security/data boundaries. The selected split maximizes native rendering/camera lifecycle while preserving one product contract.

**Consequences:** `app.config.ts` owns persistent CNG camera permission/plugin configuration; generated native roots remain disposable. Native HTTPS calls require a Firebase-authenticated originless transport seam because React Native does not provide browser Origin semantics, while browser Origin enforcement remains unchanged. `expo-camera` requires a new native binary. At the Phase 2H historical checkpoint, Phase 2G remained pending; it was later resumed and implemented without changing this camera decision.
## ADR-2B-001 — Native authentication provider boundary

Status: **Accepted / implemented in Phase 2B source**

Decision: iOS/Android authentication uses React Native Firebase behind `AuthService.native`; provider SDK mechanics do not move into feature UI, stores, or business/domain code. Google and Apple obtain native provider credentials and exchange them into the existing Firebase Auth identity model so existing Firebase UIDs/accounts remain authoritative. Native profile bootstrap uses RNFirebase Firestore only for the narrow startup routing requirement.

Decision: canonical native link behavior remains Expo Router / `LinksService.native` / shared route-intent owned. Expo/CNG owns associated-domain and App-Link config; deployed association files are generated from real signing identities, never placeholders.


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

## ADR-032 — Phase 1E mirrors approved design roles into typed universal tokens and platform presentation shells

**Status:** User-accepted for sequencing 2026-09-07; formal Phase 1E validation deferred (`npm run migration:phase1e:validate`)

**Decision:** During the dual-runtime migration, the existing production CSS token/component system remains the executable visual reference while `src/design/**` provides a typed React Native representation of approved design roles for universal code. Universal UI infrastructure lives under `src/components/primitives/**` and uses React Native primitives/`StyleSheet` by default. Browser/native differences are isolated through platform files where semantics genuinely differ, including semantic web Select and platform ComposerShell implementations. Composer content is shared independently from presentation.

**Why:** Phase 1E needs a stable reusable presentation boundary before route/feature migration, but replacing legacy CSS/UI in-place would create visual drift and prematurely couple feature migration to infrastructure work. Mirroring approved roles allows later universal screens to consume one typed design system while production remains unchanged until parity work is explicitly authorized.

**Constraints:**

- `src/styles/tokens.css`, `src/styles/globals.css` and existing `src/components/ui/**` remain the production/reference implementation until later feature/cutover gates.
- Phase 1E does not redesign color, spacing, type, radius, motion or macro semantics; token changes require evidence against the approved reference.
- universal/native primitive source must not import browser-only providers, CSS modules, Firebase JS, Capacitor or DOM globals.
- web-specific DOM is allowed only where browser semantics require it; native-only dependencies must not leak into web source.
- shared accessibility defaults belong in primitives, including meaningful control roles/state, minimum touch targets, labels/hints and modal/live-feedback semantics.
- `BottomComposer` is not ported line-by-line. Shared `ComposerContent` plus web/native `ComposerShell` establishes ownership; Phase 2 remains responsible for full native gesture/keyboard/sheet hardening.
- no production feature screen or route is migrated merely because a Phase 1E primitive exists.


## ADR-033 — Phase 1F owns one typed route contract while legacy SEO metadata remains the transition reference

**Status:** User-accepted for sequencing 2026-09-07 after Phase 1F delivery review; formal Phase 1F gate deferred (`npm run migration:phase1f:validate`)

**Decision:** `src/navigation/routes/routeContract.ts` is the universal migration owner for canonical/runtime pathname classification, route-group shell intent and indexability policy. Expo file routes remain under `(public)`, `(auth)`, `(onboarding)` and `(protected)` and are validated against the current legacy route manifest/runtime context paths. Route-specific SEO copy/canonical generation continues to bridge from the verified legacy SEO metadata during this phase rather than duplicating the entire metadata catalog.

**Why:** Phase 1F needs one reusable path contract for Expo navigation and future native deep-link resolution, but moving public content/SEO ownership before Phase 1G would mix route architecture with public-page migration. A typed path contract plus explicit validator cross-checks gives later universal screens and link adapters a stable route surface while keeping current production behavior authoritative.

**Constraints:**

- route-group names never appear in user-facing paths;
- `/more` is not invented as a route merely because a historical Vercel noindex header exists;
- public canonical metadata remains route-scoped on web and native SEO remains a no-op;
- all non-indexable auth/onboarding/protected/context paths remain noindex in both route metadata and Expo preview HTTP headers;
- `deepLinkIntent.ts` owns path-level intent only and must not bind `expo-linking`, universal links, App Links, provider callbacks or platform schemes before their controlling native phase;
- provider-specific AdSense/analytics initialization does not move into `+html.tsx` unconditionally; consent-gated web integration remains Phase 1J;
- route placeholders are architecture scaffolding only and do not claim Phase 1G or Phase 1I feature parity.

## ADR-034 — Phase 1G uses semantic web public rendering inside Expo while preserving shared content and platform boundaries

**Status:** Phase 1G implementation candidate 2026-09-07; formal gate pending `npm run migration:phase1g:validate`

**Decision:** The Expo `(public)` web route group now renders real static marketing/article/legal/help content through `src/features/public/universal/PublicRouteScreen.web.tsx` and `PublicSiteChrome.web.tsx`. The web implementation deliberately uses semantic DOM and the existing approved public CSS/class/navigation/content owners because static crawlability, responsive browser behavior and the current visual reference are web requirements. A separate browser-free native fallback preserves canonical fitmacros public-link intent instead of forcing the DOM marketing site through React Native native rendering.

**Why:** Phase 1G is a web/PWA parity phase, not a visual redesign and not an authorization to move later provider/session behavior. Reusing the canonical article/growth/info/methodology/legal data and current public class system reduces content and visual drift while keeping the Expo repository universal. Platform specialization at the presentation boundary follows the master plan's explicit allowance for semantic web components where React Native Web would reduce public-site quality.

**Constraints:**

- public route files stay thin and delegate to the shared Phase 1G public surface; business/provider logic does not move into route files;
- existing public content registries and legacy legal/content owners remain the transition reference until later consolidation is separately justified;
- route title/description/canonical/robots metadata stays behind `RouteSeo.web.tsx` and the verified SEO contract rather than being duplicated into the public renderer;
- Contact Turnstile/submission wiring, auth-aware header/session state, cookie preference controls, Paddle, AdSense and analytics runtime remain Phase 1H/1J work and must not be pulled into Phase 1G to create false integration parity;
- `public/**` remains the root owner of manifest/icons/robots/sitemap/ads/offline/service-worker assets during the dual-runtime window;
- `vercel.json` remains the live Vite production configuration; `vercel.expo-preview.json` is migration-preview evidence only until the Phase 1M cutover gate;
- public CSS reuse is a parity strategy during migration, not a permanent requirement that native screens consume DOM/CSS;
- native public marketing presentation may be specialized later, but it must not duplicate product/domain/provider logic;
- Phase 1G does not authorize Phase 1H auth/session migration, Phase 1I protected feature migration, Phase 1J provider integration, production cutover or generated native project work.



## ADR — Phase 1H shared auth/session boundary — 2026-09-07

**Decision:** Keep provider SDK mechanics in `src/platform/auth/**`, preserve the tested web `authStore` as Phase 1 orchestration, and expose one provider-neutral app session/onboarding model from `src/runtime/auth/**` to Expo routing and UI.

**Why:** Reimplementing Firebase Auth/session/bootstrap logic inside Expo screens would create a competing authority and risk UID/provider/startup drift. The web adapter can delegate to the current Firebase JS owner while the native adapter safely exposes the same app-level shape without activating RNFirebase before Phase 2.

**Consequences:**

- `authStore` consumes `AuthService.web` rather than importing Firebase Auth directly;
- Expo route groups consume `AuthSessionContext`/`AuthRouteBoundary`, not provider SDKs or the legacy store;
- web `/login` reuses the current verified login surface; native `/login` uses universal primitives but provider actions remain unavailable/fail-closed until Phase 2;
- current onboarding bootstrap/degraded-read behavior and text-free loader semantics are centralized rather than duplicated;
- actual onboarding/protected feature migration remains Phase 1I; native Google/Apple/link provider completion remains Phase 2.


## ADR — Phase 1I web parity uses a transitional `.web` legacy-feature bridge

**Date:** 2026-09-07  
**Status:** User-accepted for sequencing 2026-09-07; formal Phase 1I dependency-backed/native evidence deferred

### Decision

For Phase 1I, Expo web protected routes reuse the exact current `AuthenticatedShell`/`AppShell` and existing tested feature screens behind `AuthenticatedFeatureRuntime.web.tsx` instead of translating all protected JSX/CSS into new React Native Web presentation in one broad rewrite. `(protected)/_layout.web.tsx` and `(onboarding)/_layout.web.tsx` own the persistent runtime so sibling route changes do not repeatedly remount bootstrap/warmup. Native routes do **not** import this bridge; they use browser-free React Native compile surfaces.

### Why

Phase 1I is web-parity-first and contains ten large feature groups. Reusing the executable current web owners is the lowest-regression path to preserve exact logging, auto-log, Brain, billing, scanner and account behavior while the legacy site remains production/reference. A simultaneous screen rewrite would duplicate business integration risk and make regression attribution harder.

### Constraints

- The bridge is `.web`-only and may not become a native dependency.
- Business/domain/Firebase contracts remain in their existing shared/data owners; the bridge is presentation/runtime composition only.
- Route files may enter feature UI only through the approved Phase 1I boundary.
- The bridge does not retire React/Vite or satisfy Phase 1M cutover by itself.
- Actual native compile/launch evidence is still required before Phase 1I formal acceptance; Phase 2 completes native-quality feature UI/mechanics.
- Later retirement/consolidation of this transitional bridge requires explicit migration evidence and may not be performed opportunistically.

## ADR-035 — Phase 1J composes browser providers only through explicit `.web` platform boundaries

**Status:** Phase 1J implementation candidate 2026-09-07; formal gate pending `npm run migration:phase1j:validate`

**Decision:** Paddle, AdSense, Cloudflare Turnstile, GA4 and browser Sentry remain the current web providers, but migration-side ownership is explicit: provider mechanics live behind `src/platform/**.web.ts` adapters and `src/platform/web-integrations/webIntegrationRuntime.web.ts` composes their startup. Universal/native modules consume contracts/no-op or pending native adapters and never import browser providers at top level. Shared observability transport reaches Sentry only through a provider-neutral configured sink.

**Why:** Phase 1J must restore browser integrations in the Expo web runtime without allowing them to leak into iOS/Android bundles or duplicating product semantics. Reusing the current provider owners behind narrow web adapters preserves tested billing/ads/consent/submission/analytics behavior while giving the universal repository a stable platform boundary.

**Constraints:**

- Paddle price/environment behavior and backend entitlement synchronization remain in their existing owners; no client grants durable entitlement.
- AdSense stays subject to existing ADS rollout, host, consent and Premium/ad-free gates; native AdPlacement is a no-op until Phase 2 AdMob work is authorized.
- Turnstile remains web-only and current public Functions submission/security contracts are unchanged.
- GA4 initialization must be explicit and consent-aware; `+html.tsx` must not inject unconditional GA/AdSense runtime scripts.
- Sentry environment/release identity stays aligned with shared `runtimeConfig.app.env` and `runtimeConfig.app.version`.
- `webIntegrationRuntime.web.ts` may import web adapters; universal/native files must not import Paddle/AdSense/gtag/Turnstile/Sentry browser runtime or browser globals.
- React/Vite remains production/reference until Phase 1M; Phase 1J does not authorize Phase 1K build/release ownership changes.

## ADR-036 — Phase 1K prepares the Expo release pipeline without performing the Phase 1M production cutover

**Date:** 2026-09-08  
**Status:** Phase 1K implemented; Phase 1M production promotion deferred

### Decision

Phase 1K introduces the Expo static release path through `scripts/build-expo-web.mjs`, `npm run web:build`, `npm run web:preview` and `vercel.expo-preview.json`, while keeping the active `vercel.json` and generic legacy `npm run build` under the current React/Vite production contract until Phase 1M.

Primary migration validation is intentionally direct and lightweight: Phase 1K release/build invariants plus strict TypeScript. Broader behavior suites are explicit `:extended` diagnostics, and web export/native prebuild are touched-scope or milestone checks rather than recursively nested prerequisites.

### Why

The master plan requires the Expo/Vercel release pipeline in Phase 1K but separately assigns production-like preview, cutover rehearsal, explicit promotion and Vite/Capacitor retirement to Phase 1M. Switching the active production config during Phase 1K would collapse those safety gates. The earlier validation-harness experience also demonstrated that deeply nested npm/test trees add orchestration risk without increasing confidence when the underlying code has already been reviewed and independently validated.

### Consequences

- `web:build` owns one linear Expo export/post-processing flow and does not recursively call npm scripts.
- `vercel.expo-preview.json` targets `dist/`, clean URLs and the preserved security/auth/PWA header contract.
- `release:plan` distinguishes Vercel, Firebase/Firestore, native validation/build, EAS Update candidacy, dependency installation and no-deploy scopes; it never deploys or publishes.
- CNG handoff packaging excludes generated native roots and transient build/dependency output while preserving repository source/config/docs/env.
- StackBlitz keeps its existing Vite development startup during the migration window.
- Production `fitmacros.app` stays on the legacy Vite contract until Phase 1M explicit approval.
- Vite/Capacitor retirement is not authorized by this ADR.

## ADR-037 — Phase 1L uses explicit milestone-native evidence, not recursive validation

**Status:** Active Phase 1L implementation decision — 2026-09-08

**Decision:** The continuous native compile gate is split into a lightweight dependency-free source/evidence guard plus explicit native-capable milestone actions: Expo Doctor, clean CNG generation, isolated iOS/Android development compilation, and representative protected-route launch. The normal `validate` command does not run Xcode, Gradle, Expo Doctor, web export, or historical phase suites automatically.

**Why:** Phase 1L exists to prevent native architecture drift, not to turn native toolchain availability or test-runner orchestration into a permanent development blocker. Native compile and launch evidence is meaningful only in an environment that actually has the required SDK/simulator/emulator; source/prebuild checks must never be mislabeled as equivalent proof.

**Consequences:**

- `migration:phase1l:validate` is a small source/evidence ownership guard.
- `native:doctor` is run at foundation/infrastructure and meaningful native dependency/config milestones.
- `native:prebuild:clean`, `native:compile:ios`, and `native:compile:android` are run when native dependency/config changes make binary viability relevant.
- feature milestones use the development-build `/today` launch helpers on iOS and Android to catch platform import/runtime crashes.
- compile helpers operate in isolated temporary CNG workspaces; root `ios/` and `android/` remain generated/ignored.
- Phase 1L does not add an auth bypass, claim native visual parity, activate deferred providers, or start Phase 1M cutover.

## ADR-038 — Phase 1M separates pre-cutover evidence, production approval and legacy retirement

**Status:** Active Phase 1M decision — 2026-09-08

**Decision:** Phase 1M uses explicit evidence ledgers and concern-specific checks rather than one recursive release harness. Migration implementation parity is recorded separately from production-like preview/live evidence. The active legacy `vercel.json` remains production-authoritative until every required pre-cutover gate is evidenced and the user gives separate explicit production-cutover approval. Vite/Capacitor retirement remains a later, separately blocked action until the Expo production deployment has been verified stable.

**Why:** A source/test pass cannot prove Vercel runtime behavior, authenticated data compatibility, installed-PWA update/offline behavior, provider integrations or native development-build viability. Conversely, missing access to those external environments must not make ordinary source validation fail. Separating the evidence classes preserves real safety without recreating the oversized validation-harness problem.

**Consequences:**

- `evidence/phase1m/parity-ledger.json` is the machine-readable route/integration coverage owner; implementation disposition and cutover evidence are distinct fields.
- `evidence/phase1m/cutover-evidence.json` tracks focused regression, production-like preview, SEO/PWA/integration, rollback, native hard-exit, explicit approval, production verification and retirement independently.
- `migration:phase1m:source:validate` is dependency-free and reports external/runtime gates as pending rather than failing source readiness.
- `migration:phase1m:test` contains deterministic contract tests only; browser/provider/account/install/native checks stay explicit and environment-appropriate.
- `migration:phase1m:rehearse` is no-side-effect and proves exact local Vercel config rollback without modifying the repository or deploying.
- `vercel.expo-preview.json` is the production-like Expo candidate; active `vercel.json` may not be replaced until the explicit production-cutover approval gate.
- retirement of Vite/Capacitor/bootstrap/config/scripts is prohibited until stable Expo production verification and must follow `LEGACY-RETIREMENT-MANIFEST.md`.

## ADR-039 — Approved production web ownership moves to Expo/React Native Web while legacy Vite remains rollback-only

**Date:** 2026-09-09  
**Status:** Active Phase 1M cutover decision

**Decision:** After explicit user approval, `vercel.json` now owns the Expo/React Native Web static production pipeline (`npm run web:build` → `dist`). `vercel.expo-preview.json` remains the reviewed matching candidate and `vercel.legacy.json` preserves the exact pre-cutover Vite rollback configuration until stable production verification. Legacy `.html` rewrites and the SPA fallback are no longer valid requirements for the active Expo deployment.

The Vercel web build may temporarily reuse existing **client-safe** `VITE_*` environment variables by applying only the explicit allowlist in `src/runtime/config/clientEnvironment.ts` to missing `EXPO_PUBLIC_*` aliases before Expo export. Existing `EXPO_PUBLIC_*` values win; server-only/Functions keys are never promoted. Native/EAS environments continue to own their `EXPO_PUBLIC_*` configuration directly.

**Why:** The first approved production attempt failed before Expo export because a public-content validator still encoded the retired Vite routing contract. Restoring those rewrites would have regressed the intended Expo static-routing architecture. Correcting the validator and preserving an exact rollback config is safer than carrying Vite deployment mechanics into the new production owner.

**Consequences:**

- active production routing/build validation must understand Expo clean static routes;
- Vite-specific SEO/prerender validators validate `vercel.legacy.json` when the active config is Expo;
- short live production smoke replaces a separate preview requirement because the user explicitly waived the preview step for this cutover;
- Vite/Capacitor code and dependencies remain rollback/reference material until stable Expo production verification, then may be retired under the Phase 1M manifest;
- this decision does not alter product UI, Brain, Firebase contracts, billing/ads/consent semantics, or native provider scope.

## ADR-039 — Expo static web uses the Expo Router full-height root reset

**Date:** 2026-09-09  
**Status:** Corrective Phase 1 production-runtime decision

### Decision

`src/app/+html.tsx` must render `ScrollViewStyleReset` from `expo-router/html`. The custom fitmacros metadata/PWA head remains owned by the same root document, while route/global CSS continues to be imported through the Expo root/layout graph rather than from `+html.tsx`.

### Why

The production Expo static export contained meaningful HTML and loaded its assets, but the browser displayed only the application background with no runtime error in both normal and Incognito sessions. The custom root document had only `min-height` rules and omitted the React Native Web full-screen root contract used by Expo Router/React Navigation. Expo's documented reset supplies the required full-height/flex root behavior without changing feature presentation or business logic.

### Constraints

- This is a web document-shell correction, not a redesign or protected-feature migration.
- Do not move global application CSS into `+html.tsx`; Expo Router's layout dependency graph remains the CSS owner.
- Do not alter Brain, Firebase, billing, ads, consent, route semantics, or native provider deferrals as part of this fix.
- Live production rendering must be reverified after deployment before Phase 1 cutover evidence advances.
## ADR-040 — Public web owns an independent public theme

**Date:** 2026-09-10  
**Status:** Active product/theme-boundary decision

### Decision

Public marketing and unauthenticated web surfaces rendered through `PublicSiteChrome.web.tsx` own a separate public theme boundary. The chrome declares `data-public-theme="default"` and loads a dedicated public-theme token definition. The initial public palette is seeded from the currently approved authenticated dark appearance to preserve visual parity during migration, but the public theme does not consume or mutate the authenticated application's `data-theme`, theme preference, or accent configuration.

### Why

The public website is a branded marketing surface that needs presentation ownership independent from the authenticated product. Authenticated fitmacros intentionally supports user-selectable light/dark/system themes and accent configuration. The public site should be free to evolve during a later redesign without changing authenticated theme behavior, so it owns a local public theme definition rather than reusing the authenticated `dark` selector or theme store.

### Consequences

- public marketing/auth web pages remain visually aligned with the current dark appearance for now, regardless of authenticated theme preference;
- authenticated light/dark/system and accent selection remain unchanged;
- the public theme owns its own palette/token overrides and may diverge later during redesign;
- public web does not read/write the authenticated theme or accent preference;
- native public fallback behavior and Phase 2 native theming are unchanged;
- no business, Firebase, billing, ads, consent, or routing behavior changes.

## ADR-041 — Expo Router is the sole protected web navigation authority during corrective migration

**Status:** Accepted 2026-09-10.

**Decision:** In the forward Expo web runtime, canonical protected navigation is initiated through Expo Router. The legacy UI store remains a temporary presentation mirror only: the current pathname may update `activeTab` / More-context state so `AuthenticatedShell` and `AppShell` can render the existing feature owners, but store changes must not independently push a competing route. Existing DOM components use `ProtectedNavigationContext` so Expo can supply router-owned navigation while the frozen/legacy runtime retains its store-only fallback.

**Reason:** The prior bidirectional `useLegacyProtectedRouteSync.web.ts` let two routing authorities react to each other. Live navigation could show an intermediate loader and collapse back to `/today`. One authority removes the loop without prematurely rewriting protected feature UI.

**Auth companion rule:** An explicit login-provider handoff must not insert an additional full-screen `AuthRouteBoundary` loader. `/login` stays mounted during the handoff, then the protected runtime may show the one real startup/bootstrap loader after routing.

**Non-goals:** This ADR does not finish protected RN/RNW screen migration, remove `AuthenticatedShell`, retire Vite/Capacitor, or implement Phase 2 native navigation/provider polish.

## ADR-042 — Protected route changes keep app chrome mounted and bottom navigation has no fade layer

**Status:** Accepted 2026-09-10.

**Decision:** The Expo web protected runtime may show one full-screen bootstrap loader for a newly authenticated user session before the first protected application bootstrap completes. Once that user object has completed bootstrap, subsequent protected route changes or background/bootstrap retries must keep the authenticated shell mounted rather than replacing it with `CenteredLoader`. Existing per-screen readiness skeletons are allowed only for genuinely unresolved first-load module/data state and must release immediately when ready; no artificial minimum skeleton duration is permitted.

The bottom navigation retains its fixed pill, safe-area inset, keyboard/composer hide behavior and physical content clearance, but the historical scrolling-content fade system is removed. `ContentFrame` does not mask content and `BottomNav` does not add a scrim/fade pseudo-element.

**Why:** A full-screen loader on every tab made normal navigation appear slow even when the stores already held usable data. The app already has route-shaped readiness skeletons for truly cold content, so a second global loader was redundant. The user also explicitly rejected the bottom-nav fade visual treatment.

**Consequences:** Normal protected navigation should feel immediate when data/chunks are warm; a cold screen may still show its content skeleton. This decision does not change Expo Router authority, authenticated theme configuration, public theme ownership, overlay/menu geometry, business logic, Firebase/provider boundaries, or Phase 2 native polish scope.

## ADR-041 — The forward repository is Expo-only; legacy rollback is external

**Date:** 2026-09-10  
**Status:** Accepted by explicit user instruction; supersedes earlier transitional dual-runtime ownership decisions for the forward repository.

**Decision:** Expo Router is the sole application router and Expo owns normal development, web build/preview and Vercel production output. The forward repository retires `src/legacy-app`, Vite application bootstrap/config, Capacitor application/runtime ownership, the transitional `AuthenticatedFeatureRuntime.web` / `AuthenticatedShell` / `AppShell` bridge, and local legacy Vercel rollback configuration. The verified legacy recovery implementation exists only as the separately frozen rollback repository documented in `LEGACY-ROLLBACK-REPOSITORY.md`.

**Rationale:** The compatibility bridge had become a second routing/layout authority and was generating regressions that would be thrown away by the intended architecture. With a proven standalone rollback repo, continuing to harden the bridge created more risk than completing the target architecture. Forward issues must now be fixed in Expo/RN ownership.

**Consequences:**

- `npm run dev`, `npm run build`, `npm run preview` and Vercel production are Expo-owned.
- protected web route entries render directly under the Expo authenticated session/shell and Expo navigation provider;
- shared neutral contracts live outside any legacy namespace;
- web-only integrations may remain `.web`/DOM where the master plan explicitly permits them;
- historical ADRs describing active Vite/Capacitor/AuthenticatedShell ownership remain provenance only and are superseded for current-state interpretation;
- Phase 1 remains open until protected presentation reaches shared RN/RNW ownership, native protected routes reach real feature parity, and stable-production/native hard-exit evidence passes.

## ADR-043 — Phase 2A uses co-installable native identities, EAS-managed signing and app-version runtime compatibility

**Date:** 2026-09-10  
**Status:** Active Phase 2A decision

### Decision

The production native identity remains `app.fitmacros.app` on both iOS and Android. Development and preview use `app.fitmacros.app.dev` / `app.fitmacros.app.preview` with `fitmacros-dev` / `fitmacros-preview` URL schemes so internal builds can coexist with production. The native release line begins at app version `1.0.0`; production store build numbers are owned remotely by EAS and auto-incremented.

All EAS build profiles use EAS-managed remote signing credentials. Signing keys, keystores, provisioning profiles and App Store Connect private keys are not repository source. Root `ios/` and `android/` remain generated CNG output.

`runtimeVersion` uses the Expo `appVersion` policy. EAS build profiles define `development`, `preview` and `production` channels now, before OTA activation. Phase 2A does not enable EAS Update or add `expo-updates`; later update activation must preserve these runtime/channel boundaries and must not cross an incompatible native runtime.

### Why

Phase 2A must make the same Expo repository buildable as distinct development, preview/internal and production binaries without creating a second app implementation or leaking signing secrets into source. Explicit runtime/channel ownership prevents later OTA work from becoming an uncontrolled compatibility path.

### Consequences

- first real iOS/Android development builds become the deferred native-viability evidence for the Phase 1 hard-exit record;
- EAS project linkage and Apple/Google credentials remain external account evidence, never guessed from source;
- simulator profiles are available without changing production identifiers;
- later Phase 2 native providers, navigation polish, billing, camera, notifications, ads and store submission remain separate subphases.


## 2026-09-12 — Phase 2C protected navigation uses native Stack-over-Tabs; Expo Router remains link authority

**Decision:** The five primary protected areas (Today, History, Quick Log, Insights, Meals) live in an invisible Expo Router `(tabs)` group rendered by the native Tabs navigator. Secondary protected routes remain siblings in the surrounding native Stack. Web keeps its existing `AuthenticatedWebShell.web.tsx` + `ExpoProtectedNavigationProvider.web.tsx` ownership and sees the `(tabs)` group only through a transparent web `Slot`.

**Why:** This satisfies the master-plan Phase 2C requirement for native Stack/Tabs and state preservation without resurrecting React-state screen swapping, changing canonical URLs, or forcing the browser shell into native. Primary tab state belongs to React Navigation/Expo Router; product state stays in product stores.

**State policy:** visited tabs remain navigator-owned with lazy mounting, freeze-on-blur and no pop-to-top-on-blur; Android tab-back uses history. Secondary screens push above the persistent tabs through the native stack. Runtime scroll-position proof is deferred to real native feature/device validation.

**Link/auth policy:** Expo Router continues to own ordinary Universal/App Link navigation. Phase 2B's auth provider owns Firebase email-action interception only. A native auth-boundary return path carries a validated protected canonical pathname through login/onboarding when authentication is required; no second link subscription or navigation state machine is added.

**Safe-area/system chrome policy:** the root SafeAreaProvider remains shared; primary tab scenes consume top inset and the native tab bar owns bottom geometry. Secondary stack screens use native headers. Status-bar content style follows the shared fitmacros theme. Generated native roots are not edited.

**Validation status:** source validators pass; dependency-backed TypeScript/CNG/native/device evidence is intentionally deferred by explicit user instruction. This decision does not formally close Phase 2C and does not authorize Phase 2D.

## ADR-044 — Phase 2D native interactions use provider/root primitives, handle-owned sheet gestures and platform date/time controls

**Date:** 2026-09-12  
**Status:** Active Phase 2D source decision; runtime/device evidence deferred

### Decision

Native keyboard and gesture infrastructure is installed once through `NativeInteractionProvider.native.tsx`: `GestureHandlerRootView` owns the gesture runtime and Keyboard Controller's `KeyboardProvider` owns native keyboard coordination. Web resolves the pass-through provider and never initializes these native SDKs.

The shared `Input` contract gains semantic `keyboardIntent` rather than embedding field-purpose conditionals in screens. Native resolution maps those intents to keyboard/input mode, return-key and autofill/content-type defaults while preserving explicit caller overrides. Native scrollable forms use the shared `FormScrollView.native.tsx` Keyboard Controller owner. The native login email field is the first real application surface migrated to this boundary.

The existing `ComposerContent` / `ComposerShell` separation remains authoritative. Native composer content owns vertical scrolling; sheet drag dismissal is recognized only from the dedicated top handle. Gesture-linked translation runs through Gesture Handler + Reanimated shared values, and completed UI-runtime dismissal schedules the React-side close action through `react-native-worklets` rather than deprecated `runOnJS`. The whole content panel is deliberately not made draggable, avoiding a competing pan recognizer over long form scrolling.

Date/time input is a shared field contract with platform renderers. Native uses Expo UI's date/time picker; web retains semantic browser date/time inputs. Calendar/time values are converted with local-field helpers rather than forced through UTC serialization.

### Why

Phase 2D must replace WebView-era viewport/keyboard workarounds with native interaction ownership without duplicating business logic across the four fitmacros composer workflows. Central provider/form/composer seams make later native feature migration consume one behavior contract and keep browser-only mechanisms in web owners.

### Consequences

- Phase 2D adds native runtime dependencies and therefore requires a fresh install/lock reconciliation plus new native binaries at the later validation checkpoint.
- No generated CNG `ios/` or `android/` directories become repository source.
- Web/PWA `BottomComposer` behavior remains untouched and web-owned.
- Composer drag/scroll/keyboard quality is not declared device-verified until real iOS/Android QA is recorded.
- Phase 2E list/scroll architecture remains separate and is not implicitly authorized by this decision.

## ADR-045 — Phase 2E native screens use bounded FlatList/SectionList owners; FlashList requires measured need

**Date:** 2026-09-12  
**Status:** Active Phase 2E source decision; runtime/device performance evidence deferred

### Decision

Native protected screens use one primary virtualized vertical owner where possible. General screen feeds use `VirtualizedScreenList` over React Native `FlatList`; grouped History uses `VirtualizedHistoryList` over one `SectionList` with native sticky section headers. Log-style rows use the shared `VirtualizedLogList` boundary. Feature/business logic remains outside these list components.

Phase 2E centralizes conservative `screen`, `feed`, `dense` and `history` render profiles. These are source defaults only and may be tuned later from device evidence. `getItemLayout` is opt-in through `createFixedItemLayout()` and must be used only when row height is actually fixed; dynamic content must not be forced into guessed geometry.

Nested independently scrolling History day-entry lists are not part of the native architecture. Day grouping belongs to one SectionList. Composer/form scrolling remains separately scoped to the Phase 2D overlay/form owners and is not treated as a second screen-level list.

FlashList is not adopted in Phase 2E. It may be reconsidered only if representative iPhone/Android profiling shows a material benefit and the maintenance/web-native tradeoff remains acceptable.

### Why

The native application should use platform list primitives instead of recreating browser max-height/nested-scroll cards. A single list owner improves scroll correctness, state preservation and future profiling, while keeping feature rows and mutations independent from rendering mechanics. Deferring FlashList avoids adding another runtime before a measured problem exists.

### Consequences

- current protected native compile surfaces no longer own a direct `ScrollView`;
- native History source architecture is SectionList/sticky-header based rather than nested day-card scrolling;
- Phase 2C tab state retention remains the navigation-level owner of mounted list/scroll state;
- Phase 2D composer/form scrolling remains unchanged and scoped to its interaction surface;
- source render profiles are not performance acceptance evidence;
- recent-iPhone and representative lower/mid-Android frame-time/memory profiling remain required before Phase 2E can be formally closed;
- Phase 2F touch/animation/haptics remains a separate, explicitly authorized phase.
## ADR-046 — Native Phase 2 feature routes consume shared product owners; core native data is active

**Date:** 2026-09-12  
**Status:** Active corrective decision; runtime/device evidence deferred

### Decision

The Phase 2C–2E infrastructure is not considered sufficiently integrated merely because native Stack/Tabs, composer primitives, or virtualized-list wrappers exist. Core native routes must consume the real shared fitmacros stores/domain/Brain/view-model contracts and the native platform adapters required by those routes.

The native Firebase data service therefore activates the core profile/onboarding/target/daily-log/history/template/entitlement/weight/program-phase repositories plus the server contracts needed by auto-log, feedback and welcome-email flows. Platform implementation belongs in `*.native.ts`; shared stores and business/domain logic remain platform-neutral.

### Native HTTPS Functions rule

Browser Origin is not an authentication primitive and is not reliably present on native app HTTPS requests. A protected Function may opt into `allowMissingOrigin` only when it immediately requires valid Firebase bearer authentication and retains request/payload/rate-limit protections. Requests that do provide a browser Origin still pass the existing allowlist. Public browser submission flows do not inherit this exception. Native feedback uses Firebase authentication instead of browser Turnstile; browser feedback retains Turnstile.

### Consequences

- no return to placeholder-native routes as a substitute for real integration;
- no Firebase JS SDK or browser globals in native repository owners;
- no duplicated Brain/domain rules in native UI;
- native account/UID changes clear user-scoped shared caches before hydration;
- Functions source changes require the normal tested Firebase deployment workflow before dependent native runtime release;
- native charts, RevenueCat purchases and camera/scanner stay in their controlling phase boundaries; Phase 2G/2H/2I are now source-implemented while notifications/analytics and AdMob remain later phases.

## ADR — 2026-09-13 — Phase 2F native interaction motion is shared, UI-thread-owned and haptics are intent-driven

**Decision:** Native control press feedback is owned by the shared React Native `Pressable.native.tsx` / motion-profile boundary using Reanimated scale/opacity shared values. Native haptics are exposed only through the platform haptics adapter and are opt-in by semantic intent (`selection`, `success`, `warning`, `error`). Gesture-linked composer movement remains Reanimated/Gesture Handler-owned with interruption/cancellation handling. Reduced motion follows the OS preference through Reanimated rather than feature-local conditionals.

**Why:** Phase 2F is native interaction quality, not permission for screens to create independent animation/haptic systems. Shared ownership keeps feedback consistent, prevents per-frame React state, avoids web/native leakage and lets accessibility behavior remain central. Haptics must communicate selection/outcome meaning; they are not decoration on every tap.

**Consequences:**

- web haptics remains a no-op and `expo-haptics` must not enter web-specific source;
- ordinary native buttons inherit shared press motion, while raw `Pressable` defaults to no physical transform unless a role opts in;
- successful mutation haptics fire after success, not before async work completes;
- current composer drag is cancellation-safe; future swipe/reorder/carousel gestures must satisfy the same interruptible UI-thread contract instead of introducing JS-frame loops;
- `expo-haptics` is a native dependency, so dependency reconciliation and a fresh native binary are required before runtime validation;
- Phase 2G remained a separate chart-renderer decision and was later implemented independently, preserving the Phase 2F interaction boundary.


## ADR — 2026-09-13 — Phase 2I native billing uses RevenueCat React Native with Firebase entitlement authority

**Decision:** iOS/Android purchase and restore use `react-native-purchases` behind the native billing platform adapter. RevenueCat customer identity is the signed-in Firebase UID. The accepted catalog contract is offering `default`, entitlement `premium`, packages `$rc_monthly` / `$rc_annual`, and products `fitmacros_premium_monthly` / `fitmacros_premium_annual`.

**Durable entitlement rule:** RevenueCat `CustomerInfo` may provide immediate purchase/restore feedback, but client UI never writes durable Premium access. `users/{uid}/entitlements/premium`, normalized by the existing RevenueCat webhook, remains the cross-platform source of truth for feature gating.

**Environment rule:** Test Store fallback is allowed only outside the production app variant. Production requires the platform-specific RevenueCat public SDK key and fails closed when it is absent.

**Android rule:** persistent MainActivity purchase-resume configuration belongs in Expo CNG. `withRevenueCatAndroidLaunchMode.cjs` sets generated launch mode to `singleTop`; generated `android/` remains non-authoritative.

**Web rule:** Paddle remains web/PWA-only. Native files do not initialize Paddle checkout/portal, and web files do not initialize the RevenueCat native SDK.

**Validation rule:** this ADR records source architecture only. Store products/keys, native builds, real transactions/restores and webhook delivery remain deferred evidence until actually proven.

## ADR — 2026-09-14 — Phase 2M native E2E uses real development sessions, not an auth bypass

**Decision:** Phase 2M owns Maestro flows under `.maestro/phase2m/`. The signed-out flow may clear local app state and verify the authentication entry surface. Authenticated flows require a persisted real development test-account session and must not introduce a production auth bypass, hard-coded UID, token or credential into application source or test files.

**Why:** The release gate must test the actual auth/session boundary. A test-only production bypass would invalidate the very identity/runtime behavior Phase 2M is supposed to prove.

## ADR — 2026-09-14 — Phase 2M closure is machine-readable and fail-closed

**Decision:** `docs/migration/react-native/evidence/phase2m/release-gate.json` is the final Phase 2 evidence ledger and `scripts/validate-phase2m-release-gate.mjs` is the executable closure guard. Any required status other than `passed` keeps the gate open. Even when all rows become passed, the ledger itself must be explicitly changed to `PASS` after review before the command succeeds.

**Why:** Phase 2M combines automated tests with device/account/store evidence. A fail-closed ledger prevents a later session from inferring release readiness from source validators or historical native builds.

