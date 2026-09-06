## 2026-09-06 — Phase 1B Git recovery helper reconciliation

Corrected the Phase 1B recovery helpers to use the already-approved exact Phase 1A baseline commit `8b51ec5465b22f3d07060d04f37852649a5cdcd8` recorded by the exact-baseline validation instead of rescanning Git history with a second hard-coded blob-fingerprint set. `migration:phase1b:git:find-baseline` now resolves that exact commit and checks legacy/migration markers directly. `migration:phase1b:git:verify` now requires the immutable `pre-rn-migration-2026-09-03` tag and `legacy/react-vite-production` branch to point to that exact commit, verifies the active `migration/react-native-universal` branch is synchronized to origin, and confirms both recovery refs are preserved remotely before native ownership transfer. No native roots, application code, dependencies, Firebase behavior, Brain/domain logic, or later migration phases were changed.

## 2026-09-05 — Phase 1A item 4 waiver and Phase 1B activation
- Recorded the user's explicit decision to waive the remaining Phase 1A item 4 authenticated/mobile runtime screenshots and proceed with the migration; the 20-state capture matrix remains preserved and incomplete rather than being relabeled as passed.
- Added machine-readable `phase1a-item4-waiver.json` evidence and updated the formal Phase 1A validator so closure is truthful under the explicit waiver without fabricating screenshot hashes/files.
- Marked Phase 1A closed and Phase 1B active in migration status/checkpoint/validation documentation. Phase 1B item 4 Git recovery and guarded CNG/native ownership transfer remains the next blocker; Phase 1C remains unauthorized until Phase 1B acceptance.
- No application UI, Brain/domain logic, Firebase behavior, billing, dependencies, native project contents, Expo CNG output, or production deployment behavior changed.

## 2026-09-05 — Phase 1A item 4 authenticated visual-capture preparation

Added a dependency-free Chrome/Chromium guided capture helper and a machine-readable 20-state runtime visual manifest covering the approved 390×844, 430×932, 768×1024 and 1440×900 reference viewports. Formal `migration:phase1a:validate` now fails until authenticated/mobile PNGs are present and hash-verified, while `migration:phase1a:source:validate` preserves a truthful source/evidence check during the pending external capture. Recorded the approved manual-target onboarding exception because the current legacy `OnboardingFlowScreen` has no such branch, and corrected stale high-level docs that still said Phase 1A was closed. No product UI, Brain/domain, Firebase, Functions, billing, ads, native ownership, dependencies, or existing public screenshot evidence changed.

## 2026-09-05 — Phase 1A documentation reconciliation

Recorded exact-baseline validation at `8b51ec5465b22f3d07060d04f37852649a5cdcd8`, with command provenance and explained failures preserved. Marked item 2 satisfied under the original plan's no-unexplained-failures requirement; retained item 4 as incomplete and corrected premature Phase 1A closure/next-action records. No baseline rerun, application/dependency/native/Git-ref change, Phase 1B ownership transfer or Phase 1C work.

## 2026-09-04 — Real master-plan Phase 1B Expo universal foundation candidate — Implemented the controlling nine-item Phase 1B repository work without reclassifying later phases: preserved stable Expo SDK 57/TypeScript/Router/Metro/static-web foundations, added development/preview/production install identities, pinned Node 22.23.1 in .nvmrc/EAS/tooling, strengthened Expo/CNG/platform-boundary validation, and added Git baseline locator/verifier plus fail-closed native-ownership transfer guards. Items 1–3 and 5–9 are repository-complete; item 4 remains intentionally blocked until the immutable pre-migration tag and migration branch are verified/pushed before tracked legacy ios/android are removed. No product feature, Firebase/backend, Brain formula, production Vercel, billing, ads, consent, or provider migration was performed. StackBlitz Git compatibility was then hardened twice: first to remove unsupported `git rev-list`/`git show`/`git ls-remote`, then again after the WebContainer Git shim rejected `git log --format`; the helpers now use plain `git log`, positional `git rev-parse`, direct `.git/HEAD` reading, plain `git remote`/`git fetch`, and plain `git status`, while native ownership transfer remains fail-closed.
## 2026-09-04 — React Native migration Phase 1A closure + master-plan phase reconciliation — Re-audited the repository against the controlling PDF after discovering that historical internal labels 1B.1–1B.6 had crossed later master-plan phase boundaries; pinned the immutable pre-migration archive and critical fingerprints, materialized all 31 Brain/domain golden expected contracts, captured six checksum-pinned public/static visual references across mobile/tablet/desktop widths, added a Phase 1A closure validator, and corrected migration governance so the next phase is the real nine-item Phase 1B while onboarding/Profile remains Phase 1I. Already-approved Expo/router/web/platform/Brain groundwork is preserved, no product/runtime/Firebase/native behavior changed, and Git recovery proof plus authenticated route screenshots remain explicit external safety gates rather than fabricated evidence.
## 2026-09-04 — React Native Phase 1B.5 corrective validation hardening — Reconciled the full StackBlitz validation results from the first 1B.5 candidate: aligned the `@ -> src` alias across Vite/Vitest and Expo/TypeScript, moved fixture-dependent Brain parity coverage into the engine-owned test layer without weakening the public-engine boundary, added type-only declarations for `.web/.native` modules, corrected the neutral shell type import and projection-wrapper typing, and strengthened validators. Canonical Brain production code, product behavior, Firebase, billing, ads, PWA semantics, native projects, and dependency versions remain unchanged; a clean dependency-backed rerun is still required before 1B.5 approval.
## 2026-09-04 — React Native universal migration Phase 1B.5 Brain/domain/runtime compatibility — Added a typed platform-neutral runtime over the unchanged canonical Brain/domain, extracted pure engine-output construction from the legacy Zustand selector into that runtime, added neutral state/domain public contracts plus 31-scenario parity/boundary guards, and made template usage-limit storage access browser-capability-safe without changing quota semantics. No product feature, Firebase/provider contract, Brain formula, production deployment, or native implementation was migrated; dependency-backed parity execution remains deferred in this AI environment.
## 2026-09-03 — React Native universal migration Phase 1B.4 platform service adapters — Added typed web/native provider boundaries for auth, Firebase repository access, billing, analytics, ads, consent, camera, local storage, links, haptics, and notifications; web adapters delegate to verified current owners, deferred native providers remain explicit pending without Capacitor/browser fallbacks, expo-linking backs the native link boundary, and no product feature/store/Brain/runtime behavior or production deployment was migrated.
## 2026-09-03 — React Native universal migration Phase 1B.3 web/PWA/SEO foundation — Configured Expo static web output, global +html PWA head, route metadata bridge, 16-article static params, web-only service-worker bootstrap with dual Vite/Expo asset handling, Expo web build/export validation, and a migration-only Vercel candidate config; production Vite/Capacitor/Firebase/features/providers remain unchanged, and dependency-backed Expo export validation remains deferred in the AI environment.
## 2026-09-03 — React Native universal migration Phase 1B.2 routing/shell foundation — Adopted the StackBlitz-generated Expo lockfile/package state with React Native 0.86.3, transferred the standard `src/app/` namespace to Expo Router, preserved the live Vite orchestration under `src/legacy-app/`, added public/auth/onboarding/protected route placeholders plus web/native shell boundaries, corrected Metro to ESM-safe `metro.config.cjs`, and added `.easignore` CNG protection for the committed Capacitor native projects. No product feature, Firebase/Brain/billing/ads/analytics/PWA behavior, production deployment, or native build was migrated.
## 2026-09-03 — React Native universal migration Phase 1B.1 Expo foundation — Added the Expo SDK 57 / React Native 0.86 / React Native Web / Expo Router / Metro / strict-TypeScript / expo-dev-client foundation, app.config.ts identity and EAS profile placeholders, an isolated two-file non-product Expo Router placeholder, and migration guardrails that preserve the live Vite/Capacitor app and prohibit CNG from overwriting its committed native projects. No product route, feature, Firebase contract, Brain logic, billing, ads, analytics, PWA/SEO behavior, or production deployment was migrated. Public-registry dependency/lockfile finalization is blocked by the current execution environment and remains an explicit Phase 1B.1 acceptance blocker; native compilation is also unclaimed/deferred.
## 2026-09-03 — React Native universal migration Phase 1A control baseline — Established `docs/migration/react-native/` with the machine-readable master plan, status/parity/ADR/risk/validation/checkpoint ledgers and future cutover/release controls; recorded the verified React/Vite/Capacitor/Firebase/PWA/billing/ads/analytics/Brain baseline; and added only the minimum development-rule migration precedence. Phase 1B was not started, no runtime/dependency/product behavior changed, and the current React/Vite/Capacitor implementation remains live/reference production until explicit cutover.
## 2026-09-02 — AdSense ads.txt crawler delivery hardening + ADS-0 baseline — Added explicit Vercel plain-text/revalidation/crawler headers for `/ads.txt`, strengthened AdSense validation so the authorized seller file cannot be blocked or served with the wrong response contract, documented the user-confirmed AdSense `Not found` state, and froze the newest unified-advertising ADS-0 audit/ADS-1 boundary; live ads remain disabled and no ad IDs, CMP/AdMob dependencies, billing, or native behavior changed.
## 2026-08-31 — StackBlitz lockfile stability hardening — Removed the redundant lockfile `packageManager` duplicate, kept `package.json#packageManager` as the npm 10.9.2 authority, and aligned readiness/docs so normal StackBlitz/npm startup does not dirty the lockfile; no application, Firebase, native, billing, nutrition, Brain, or advertising behavior changed.
## 2026-08-30 — Native runtime connectivity, keyboard, and dependency hardening
- Added `https://localhost` to the native-capable Firebase Function and observability origin allowlists so Capacitor Android v8 WebViews can complete protected bootstrap/API calls without falling into App Recovery. Paddle remains web-only.
- Strengthened native Phase 4/domain/deployment verification so the backend contract explicitly covers production web, iOS `capacitor://localhost`, and Android `https://localhost` origins.
- Corrected the shared Capacitor Keyboard bridge so `Keyboard.show()` is requested only on Android; iOS now relies on normal first-responder focus while retaining iOS resize/style/accessory-bar configuration and keyboard event listeners.
- Added focused keyboard-platform tests, removed the redundant `todayKey` hook dependency warning, and updated native hardening documentation/Wiki guidance.
- Patched the root development lockfile to compatible fixed releases for brace-expansion, js-yaml, nanoid, postcss, tar, and undici without changing `package.json` dependency ranges or introducing major upgrades. Firebase Functions dependencies were unchanged.
## 2026-08-30 — Post-LVC-7 repository cleanup and route-shell hardening
- Repaired all twelve known root test failures; separated homepage prerender output into `home.html` so protected routes keep the clean `index.html` SPA shell; removed repeated Vitest Firebase Auth/noPressEffect console noise; deleted two verified-unused source barrels; and hardened cleanup/package guardrails. Firebase rules, Functions, indexes, Storage rules, ads live state/slot IDs, billing, nutrition calculations, Brain decision logic, and native platform source/config were not intentionally changed; frontend deployment and native Capacitor sync are required, with no Firebase deploy.
## 2026-08-25 — AdSense Low Value Content Phase LVC-7 review submitted
- Closed LVC-6 with verified Search Console Domain ownership, successful 29-page sitemap processing, an indexed homepage, and representative live-inspection/indexing evidence across the hub, Methodology, cornerstone, Wave A, and Wave B content; confirmed AdSense Policy Center has no current issues and submitted a new review on 2026-08-25. AdSense now shows Review requested / Getting your site ready to show ads; live ads remain false, all slot IDs remain unset, public pages remain ad-free, and no further approval-chasing content/SEO changes should be made while review is pending.
## 2026-08-25 — AdSense Low Value Content Phase LVC-6 production/indexing gate started
- Started the operational LVC-6 gate from the completed LVC-5 16-guide/29-route repository, added a durable Vercel production/Search Console evidence checklist and focused priority-URL inspection set, and recorded that code should remain unchanged unless live verification exposes a concrete crawl/canonical/noindex/rendering defect. LVC-6 is not yet accepted: Vercel deployment, the real-domain crawler validator, Search Console live tests/sitemap evidence, and maturation evidence remain external/pending; Firebase is unchanged, native sync may remain deferred, live ads remain false, slot IDs remain unset, and AdSense resubmission remains blocked.
## 2026-08-25 — AdSense Low Value Content Phase LVC-5 technical content quality guardrails
- Added release-enforced public content validation for article metadata/dates/sections/sources/related links/canonical uniqueness/sitemap/static-route coverage, strengthened prerender checks for one canonical/JSON-LD/Article schema, semantic heading order, keyboard-focusable labeled internal links, and meaningful initial article HTML, plus a reusable post-deploy crawler validator for LVC-6. No article bodies, routes, Firebase, Brain, authenticated UI, native projects, public ads, or slot IDs changed; live ads remain false and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-4 Wave B and article discovery
- Added the four approved Wave B public guides, expanded the knowledge layer to 16 articles/29 intended indexable routes, introduced one shared four-pillar article taxonomy plus curated Start here and Decision guides paths, added Methodology-to-guide discovery, four explicit Vercel static rewrites, and LVC-4 route/content/prerender tests and validators. No thin category pages, public ads, slot IDs, Firebase, Brain, authenticated UI, or native project behavior changed; live ads remain false and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-3 Wave A knowledge expansion
- Added exactly six substantial Wave A public decision guides through the existing article/trust/SEO architecture: target quality vs execution, incomplete logging confidence, weight-trend interpretation, manual vs recommended targets, guarded observed TDEE, and historical target context; added two evidence references where needed, contextual links from all six cornerstone guides plus three semantic Features links, six explicit Vercel static rewrites, 12-article/25-route SEO/prerender validation, focused tests, and matching AdSense/Wiki documentation. LVC-4 was not started; no public ads, slot IDs, Firebase, Brain, authenticated UI, or native project behavior changed; live ads remain false and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-2 cornerstone guide upgrade
- Materially upgraded all six existing public guides with direct-answer introductions, concrete worked examples, decision frameworks, common mistakes, uncertainty/when-not-to-act sections, bounded fitmacros-specific reasoning, practical conclusions, and source-aware nutrition/physiology claims; corrected unsupported week-three, rigid phase-duration, and universal adherence-threshold language, added crawler-visible conclusions plus focused article/SEO guardrails, and updated AdSense status/Wiki docs. No new article URLs, public ads, slot IDs, Firebase, Brain, authenticated UI, or native project behavior changed; live ads remain false and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-1 trust foundation
- Added a shared public trust contract for all six articles with truthful fitmacros publisher/published/updated metadata, real source references, curated related reading, educational boundaries, and aligned Article schema dates; added a substantive canonical/prerendered `/methodology` page, About/Articles trust links, 19-route sitemap/static routing support, focused SEO/content-contract tests and validators, and matching AdSense status/Wiki documentation. The six article bodies remain for LVC-2; live ads stay false, slot IDs stay unset, authentication/Firebase/Brain/native projects are unchanged, and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-0 baseline freeze
- Froze the exact site-readiness repo/hash and current `Needs attention` / verified ownership / `Low value content` baseline; documented the 18-indexable-route/six-article state, user-confirmed Production AdSense env boundary with live ads false and five slot IDs intentionally unset, and a hard no-resubmission gate until LVC-6 production/crawl/Search Console evidence passes. Updated only AdSense docs, the Billing Wiki, and changelog; no Firebase, Brain, article content, SEO runtime, billing, authenticated UI, or native behavior changed.
## 2026-08-05 — AdSense site-readiness and public crawlability hardening
- Added crawler-readable prerendered HTML and explicit Vercel static routing for the homepage, public product pages, and all six original article routes; promoted article details into the canonical SEO manifest, 18-URL sitemap, semantic internal links, and Article/breadcrumb structured data.
- Added the static `google-adsense-account` ownership meta tag without loading the live AdSense runtime script, adding public ad placements, enabling Auto Ads, or weakening consent, premium/ad-free, host, preview, staging, WebContainer, and native-shell guards.
- Corrected public copy that could imply the web product was unfinished and expanded AdSense/SEO validators, route/structured-data/public-page tests, status docs, and the admin Wiki. No Firebase, Functions, Firestore, billing, nutrition, Brain, Projection, or native behavior changed.
## 2026-08-05 — Brain v2 Phase 7D corrective hardening passes 7D-R1–R5
- Separated terminal re-eligibility from rolling-window diagnostics with a material-evidence fingerprint; terminal strategies now ignore routine 30-day window movement and restart only after material target/program/evidence changes or cooldown expiry.
- Added account/range request-generation guards and corrected bounded deletion caching so stale coaching requests cannot overwrite current state and underfilled paginated ranges refetch without disturbing unrelated caches.
- Extended safe recovery to clear Brain memory, lifecycle, and target-review/setup progress while preserving auth/billing state, and preserved independent important warnings during shared strategy conflict suppression.
- Expanded the named Brain scenario catalog from 27 to 31 with focused lifecycle, planner, store, recovery, presentation, and telemetry coverage; updated Brain status, implementation docs, and the admin Wiki to keep release validation/deployment status explicit.
- No Firestore rule, Firebase Function, Storage rule, dependency, billing, ads, nutrition, Projection, native, or fitmacros.app production domain migration cleanup behavior changed in this corrective delta.
## 2026-07-27 — Brain v2 Phase 7D final strategy and data-window hardening
- Added one account-scoped, inclusive 30-day coaching-history window for active Brain strategy, durable memory, and observed-TDEE evaluation while keeping Insights custom reporting ranges analytical only.
- Made history caching range-aware by including user, limit, start day, and end day in request identity; preserved range context during pagination and limited mutations to caches containing the changed day.
- Persisted target provenance as `engine_recommended`, `user_override`, or `legacy_unspecified`; added Firestore validation and real target-review receipts for saved and retained target decisions.
- Closed strategy lifecycle gaps with same-day review completion, seven-day terminal cooldown, material-context/evidence re-eligibility, account cleanup, and advisory memory success criteria that do not block completion.
- Added a shared strategy/analysis conflict policy, privacy-safe Brain health telemetry, canonical-window architecture guards, target/store/provenance coverage, and expanded the named Brain catalog from 22 to 27 product scenarios.
- Preserved recommendation ownership and all no-auto-target guardrails. Firebase Functions, Storage rules, billing, ads, nutrition formulas, Projection calculations, and native platform projects were not changed.
## 2026-07-21 — Brain v2 Phase 7C shared Today and Insights strategy presentation
- Added one engine-owned strategy presentation adapter that translates the active Phase 7A/7B strategy into a shared focus title, immediate action, rationale, success criteria, lifecycle status, and review trigger.
- Integrated the adapter through the existing Today and Insights surface-presentation boundary, preserving all existing same-day guidance and range analysis while preventing duplicated strategy decisions or wording inside screens.
- Kept target adjustments review-only, preserved manual-target protection, hid inactive and terminal strategies from the current-plan UI, and used trigger-based review wording because lifecycle continuity remains transient.
- Added focused presentation, surface integration, shared status-chip, Today, Insights, and architecture-boundary coverage. No strategy persistence, Firebase resource, Function, Projection behavior, target mutation, billing, ads, or native implementation changed.
## 2026-07-20 — Brain v2 Phase 7B strategy lifecycle and scenario regression
- Added an engine-owned lifecycle contract for strategy start, continuation, completion, hysteresis holds, replacement, invalidation, review anchoring, strategy age, evidence strengthening/weakening, and completion traceability.
- Added deterministic lifecycle rules that preserve the original review window, keep same-day and terminal-state reevaluation idempotent, prevent daily recommendation switching during a three-day minimum hold window, and immediately replace stale strategy context after active-target or program-phase changes.
- Added completion evaluation for calendar windows, complete logging days, logging coverage, target review, and target setup review without treating a target change as user approval; target/program-phase invalidation takes precedence when completion and a context change occur together.
- Added one account-scoped transient Zustand snapshot so repeated core-engine runs can pass the previous strategy back into the pure lifecycle evaluator without adding Firestore, local-storage, or backend persistence.
- Added lifecycle contract, lifecycle scenario, store, selector, and engine integration tests. No Today/Insights UI, Projection behavior, Firebase resource, Function, billing, ads, native, nutrition formula, or target-application behavior changed.
## 2026-07-18 — Brain v2 Phase 7A strategy contract and planner foundation
- Added an engine-owned `brain_strategy_v1` contract under `src/core/engine/strategy/` with one primary objective, at most two supporting objectives, bounded actions, measurable success criteria, a review trigger, deterministic IDs, confidence, evidence traceability, and explicit safety guardrails.
- Added a pure deterministic planner that translates existing adaptive recommendations into multi-day review strategies without applying target changes, overriding manual targets, allowing memory to create a strategy by itself, or treating observed TDEE as independent authority.
- Added guarded memory-backed supporting objectives for recurring logging gaps, weekend drift, protein misses, fat crowding, calorie overshoot, and stable execution while preserving the recommendation-selected primary objective.
- Integrated the strategy additively into the core engine output, public engine boundary, empty contract, and store contract. No Today/Insights UI, Firestore schema, persistence, Projection behavior, billing, ads, or native behavior changed.
- Added focused strategy contract/planner tests and expanded the verified engine boundary to 34 test files / 263 tests.
- Added a verified Brain v2 audit report and roadmap documenting the current 8.6/10 maturity assessment and the remaining Phase 7B/7C, Projection, explainability, and QA work.
## 2026-07-18 — Phase 6C persisted-memory deployment recovery
- Reworked the persisted Brain-memory Firestore rule into a constant-cost owner-only checkpoint envelope: fixed `current` document ID, compatible top-level versions, non-empty fingerprint, bounded evidence metadata, timestamp validation, and a maximum of 12 opaque advisory patterns. The rule no longer indexes or evaluates each nested pattern, so one-pattern and twelve-pattern writes follow the same rule structure.
- Kept nested pattern safety at the existing engine/repository boundary: unsupported types are dropped, malformed values are bounded, fingerprints are verified, and `canTriggerTargetChangeAlone` is always forced to `false` before persisted memory can be consumed.
- Kept the fail-closed Firestore-only deployment workflow, exact Node 22 activation, standalone Firebase CLI boundary, and 42-test emulator gate. Firestore rules/indexes can be recovered without redeploying unchanged Functions.
- Removed the unused Firestore helper chain and the obsolete per-pattern rule validator/index checks. Updated deployment validation, Brain status, Wiki data-model documentation, and regression tests to match the final architecture.
- No Firebase Function source or dependency, Brain calculation, UI, billing, ads, native behavior, nutrition formula, target logic, or package dependency changed.
## 2026-07-17 — Firebase emulator Node-runtime correction
- Corrected the Phase 6C Firestore rules test workflow so `emulators:exec` invokes Vitest through the repository's absolute Node 22 binary instead of the standalone Firebase CLI's embedded Node 20 runtime.
- Added a repo-owned `run-firestore-rule-tests.sh` boundary with Node/version/install checks and explicit Firebase project selection.
- Preserved the standalone Firebase CLI deployment workflow and all Phase 6C Brain, Firestore rules, Functions, billing, ads, and native behavior. No Firebase Function source files changed.
- Corrected local handoff coverage so the root `package-lock.json` is included whenever the deployment-tooling patch is applied, keeping the pinned npm metadata aligned with production-readiness validation.
## 2026-07-17 — Firebase CLI deprecation-noise cleanup
- Replaced repeated `npx firebase-tools` execution with a repo-owned runner that requires the installed standalone Firebase CLI `15.24.0`.
- Added a repo-owned setup script using Firebase's official standalone installer for local and Cloud Shell environments.
- Routed Firestore emulator tests and Firebase deployment scripts through the same validated CLI boundary.
- Documented the remaining upstream `node-domexception` warning from the current peer-compatible Firebase Admin dependency chain instead of hiding it or forcing an unsafe override.
## 2026-07-16 — Brain v2 Phase 6C persisted durable memory
- Added a versioned, bounded Brain memory checkpoint at `users/{uid}/brain_memory/current`, with owner-only Firestore rules and emulator coverage.
- Added deterministic memory snapshot normalization, source fingerprinting, staleness decay, context-change downgrades, and reconciliation that keeps fresh computed evidence authoritative.
- Added a dedicated Firebase repository and Zustand store for passive loading, idempotent background saves, duplicate-write suppression, 15-minute write throttling, sign-out cleanup, and safe local recovery cleanup.
- Integrated persisted memory into the core engine through the existing store/selector boundary without moving Firebase access into the engine or allowing persisted memory to create recommendations or change targets.
- Updated Brain status and admin Wiki data-model/engine documentation. Account deletion already uses recursive user-document deletion, so the new subcollection is removed without a new Function implementation.
## 2026-07-16 — Brain v2 Phase 6B safe memory consumption
- Added an engine-owned memory guidance bridge that consumes only active, guidance-eligible computed memory and keeps all target-change safeguards intact.
- Allowed matching memory to modestly reprioritize existing Today and Insights candidates, attach deterministic evidence IDs, cap confidence when recurring logging gaps reduce trust, and suppress resolved recurring warnings.
- Allowed active fat-crowding memory to prefer the existing lean-recovery Today action family only when the current constrained macro state independently supports that action.
- Added memory evidence support to matching adaptive recommendations without changing recommendation type, priority, selected action, or target values.
- Added focused memory-guidance tests and expanded the named Brain scenario suite to 22 scenarios. No persistence, Firebase schema, new user-facing copy, Projection behavior, billing, ads, or native behavior changed.
## 2026-07-16 — Brain v2 Phase 6A computed durable memory foundation
- Added an engine-owned computed memory layer under `src/core/engine/memory/` for recurring risks, recurring strengths, confidence decay, contradiction handling, program-phase response, and guarded observed-TDEE context.
- Memory is deterministic, evidence-backed, recomputable from existing logs/targets/phases/outcomes, and explicitly non-persistent in this phase; it cannot independently change targets.
- Added active/emerging/resolved memory states so recent contradictory evidence can weaken or resolve older patterns instead of keeping them permanently active.
- Integrated memory additively into the core engine output, public engine exports, store contract, evidence model, and named Brain scenario suite without changing Today, Insights, Projection, recommendations, or user-facing copy.
- Added focused tests for isolated events, repeated weekend drift, logging gaps, protein misses/strengths, fat crowding, target-change confidence penalties, observed-TDEE memory guardrails, deterministic IDs, and no-persistence/no-auto-adjustment safety.
- Updated Brain and admin Wiki documentation. No Firebase schema, Firestore rules, persistence, billing, ads, native behavior, UI, strategy output, or Projection behavior changed.
## 2026-07-16 — Brain v2 Phase 5 observed TDEE foundation
- Added an engine-owned metabolism layer under `src/core/engine/metabolism/` that derives a guarded observed-TDEE estimate from reliable actual intake and distributed weight evidence.
- Kept formula TDEE authoritative, rejected implausible estimates, and added explicit confidence, data-quality, evidence-window, recommended-use, and no-auto-adjustment safety fields.
- Integrated metabolism additively into core engine output, store contracts, adaptive context, recommendation evidence, and the named Brain scenario suite without changing recommendation selection or user-facing UI.
- Added focused tests for insufficient windows/logging/weigh-ins, stable weight, loss/gain direction, target-change confidence reduction, noisy weights, plausibility rejection, deterministic evidence, and no target adjustment from low-confidence metabolism evidence.
- Updated Brain and admin Wiki documentation. No Firebase, persistence, billing, ads, native, Today copy, Insights copy, Projection behavior, durable memory, or strategy output changed.
## 2026-07-16 — Brain v2 Phase 4 Today surface decomposition
- Replaced the former 1,071-line Today surface implementation with a thin compatibility export and focused engine-owned modules for state, macro classification, action families, recurring-pattern suppression, template fit, candidate selection, copy, and final surface orchestration.
- Preserved the existing `analyzeTodaySurface()` API, recommendation ordering, card IDs, status labels, template scoring, and user-facing wording; deterministic parity was verified across 1,000 generated Today cases.
- Added focused module tests for Today state classification, action-family selection, recurring-pattern line suppression, and template-fit guardrails while keeping the Phase 3 scenario suite as the end-to-end regression boundary.
- Updated Brain and admin Wiki documentation. No nutrition formulas, UI, stores, Firebase, billing, ads, native behavior, Insights, Projection, observed TDEE, durable memory, or strategy output changed.
## 2026-07-15 - Test simplification and StackBlitz reliability pass
- Simplified the admin Wiki screen regression tests around a compact mocked wiki fixture so the suite still covers access, content, navigation, search, section jumps, and frame bounds without repeatedly rendering the full production Wiki content in slower StackBlitz test runs.
- Tightened the guidance surface architecture boundary test to detect actual `EngineSmartInsightsList` imports instead of documentation text mentions.
- Updated the native subscription guardrail test to match the current RevenueCat preparation copy and `Restore purchases` action while still blocking Paddle portal access in native runtime.
## 2026-07-14 — Brain v2 Phase 3 scenario regression suite

- Added a named Brain scenario catalog under `src/core/engine/scenarios/` covering 15 deterministic product-like coaching cases across engine recommendations, evidence, execution-vs-plan separation, Today guidance, Insights guidance, daily target snapshots, active program phases, and Projection realism.
- Added reusable scenario runner/assertion helpers so future Brain phases can protect selected recommendations, evidence IDs, blocked signals, execution basis, surface cards, and projection outputs before larger refactors.
- Updated Brain/Wiki documentation to record that scenario coverage is now the guardrail before Today decomposition, observed TDEE, durable memory, strategy, or Projection modularization. No UI, Firebase, billing, ads, native, formulas, Today decomposition, or Projection decomposition was included.

## 2026-07-14 — Brain v2 Phase 2 execution-vs-plan separation

- Added a shared execution state layer under `src/core/engine/execution/` that separates planned target averages, actual logged intake averages, reliability, deltas, and outcome readiness.
- Updated adaptive phase-energy interpretation to use actual logged intake only when execution reliability is sufficient, falling back to the planned target when logging coverage or logged-day volume is weak.
- Added additive behavior fields for logged-day calorie adherence, strict range calorie adherence, and execution reliability so missing logs reduce confidence instead of being silently treated as food failure.
- Updated Brain/Wiki documentation and engine tests for execution-aware adaptive analysis, low-coverage fallback, and cut/gain execution warnings. No UI redesign, Firebase, billing, ads, native, Today decomposition, or Projection decomposition was included.

## 2026-07-14 — Brain v2 Phase 1 evidence foundation

- Added shared Brain evidence primitives for deterministic signals, evidence records, data quality, decisions, and decision ledgers under `src/core/engine/evidence/`.
- Attached evidence IDs, signal IDs, data-quality metadata, confidence source, and decision metadata to adaptive recommendation candidates without changing existing recommendation payloads or UI behavior.
- Added focused engine tests for evidence construction, low-logging recommendation blocking, missing weight-trend confidence reduction, manual-target alignment evidence, and conflicting recommendation candidate resolution.
- Updated Brain/Wiki documentation to record that evidence metadata is now additive and engine-owned. No UI, Firebase, billing, ads, native, Today surface, or Projection behavior was changed.

## 2026-07-14 — Release decision and orchestration guardrails

## 2026-07-14 — Phase 8 production readiness gate

- Added a repository-owned production readiness validator covering runtime, lockfile registry safety, security headers, workflow scripts, and documentation alignment.
- Pinned the root Node/npm baseline and integrated readiness validation into the full release gate.
- Added a production-readiness baseline documenting manual launch checks and intentionally deferred incompatible or high-risk dependency upgrades.
- No application runtime, UI, Firebase business logic, billing behavior, ads behavior, or native platform behavior changed.

- Added `scripts/plan-release.mjs` plus `npm run release:plan` so changed files can be classified before answering whether Firebase, Vercel, native sync, dependency install, or docs-only follow-up is required.
- Added `scripts/validate-release-workflows.mjs` and included `release:workflow:validate` in the full release gate so release-planner/docs drift is caught automatically.
- Added `docs/release/release-workflow.md` and updated the development rules, README, docs map, and admin Wiki with the release-planning workflow.
- No Firebase Function code, Firestore rules, Storage rules, native platform files, UI behavior, billing logic, ads behavior, or nutrition logic was changed.

## 2026-07-14 — Firebase deployment verification guardrails

- Added `scripts/verify-firebase-backend.sh` to verify production-origin CORS preflight responses for server-owned daily-log and template Functions after deployment.
- Updated `deploy-firebase-backend.sh` and `deploy-firebase-full.sh` to run post-deploy backend verification automatically unless `FITMACROS_SKIP_FIREBASE_VERIFY=1` is explicitly set.
- Added `deployment:validate` and `firebase:verify:backend` package scripts, and included deployment workflow validation in `release:validate`.
- Updated the development rules, Firebase deployment guide, README, and release validator so future Firebase handoffs include the repo-owned deployment scripts and post-deploy verification instead of manually reconstructed terminal commands.

## 2026-07-14 — Firebase deployment workflow and runtime modernization

- Added full and backend Firebase deployment scripts with pinned Firebase CLI, lockfile safety, Functions install/tests, and coordinated resource deployment.
- Upgraded Functions from Node 20 to Node 22 and firebase-functions 6.6.0 to 7.2.5 while retaining peer-compatible firebase-admin 13.10.0.
- Simplified native sync to one Node 22+ runtime, regenerated the public-registry Functions lockfile, removed stale server-owned Firestore validation helpers, and cleared known rules warnings.
- Condensed development rules while preserving source-of-truth, office/home workflow, deployment ordering, validation, delivery, native, ads, and documentation requirements.

## 2026-07-13 — Local native sync Node runtime correction

- Corrected `scripts/sync-local-native-repo-from-zip.sh` so root app/Capacitor commands remain on Node 22+ while only `functions/` dependency installation uses Node 20.
- Added early runtime detection for both requirements to prevent the sync from replacing the local repo before a compatible setup is confirmed.

## 2026-07-13 — Local native sync Node 20 guard

- Updated `scripts/sync-local-native-repo-from-zip.sh` to verify the active Node runtime before replacing the local repo.
- The helper now switches to Node 20 automatically when nvm is available, matching `functions/package.json`; otherwise it stops before modifying the repo and prints the exact Node 20 command.
- Preserved the user-supplied root `package-lock.json`. No application, Firebase, UI, billing, ads, or native runtime code was changed.

## 2026-07-13 — Phase 5 repository cleanup and documentation consolidation

- Archived changelog history through July 8 under `docs/archive/2026-pre-release/` while keeping recent launch work in the active root changelog.
- Archived the completed Phase 4 implementation note and added durable repository-structure and pre-launch checklist documents.
- Parameterized local-native helper paths through `$HOME` and environment overrides, removing the committed username-specific absolute paths without changing the user's default folder layout.
- Added `repo:hygiene:validate` and included it in `release:validate` to guard against generated artifacts, personal paths, missing cleanup records, and active-changelog growth.
- Re-verified the audit cleanup candidates and preserved actively referenced placeholders, validator-owned native phase docs, product logic, UI behavior, Firebase paths, billing, ads, and native configuration.

## 2026-07-13 — Phase 4 performance, ads, and observability finalization

- Bounded client and server template reads to 250 records and added a server-enforced maximum library capacity.
- Removed global all-authenticated-route preloading while preserving contextual and delayed overlay preloads.
- Added live AdSense release configuration and production observability validators.
- Routed remaining Firebase client diagnostics through the shared observability logger.
- Added the Phase 4 checks to `release:validate` and documented deployment requirements.
# 2026-07-13 — Phase 2 high-priority pre-release hardening
## 2026-07-13 — Phase 3 native pre-release hardening

- Replaced default Capacitor iOS/Android launcher and splash assets with branded fitmacros artwork.
- Added iOS associated-domain entitlements and Android verified `/login` app-link intent filters plus the `fitmacros://login` fallback scheme.
- Added shared `@capacitor/app` URL handling and native Firebase email-link completion through the existing auth store.
- Changed Android MainActivity launch mode from `singleTask` to RevenueCat-compatible `singleTop`, disabled Android backup, and blocked cleartext traffic.
- Added `native:release:validate` and release-readiness documentation with explicit external signing, well-known-file, store-console, and physical-device QA requirements.

- Moved daily-log reads, history pages, template/custom food logging, adjustments, and deletes behind Firebase Functions through `src/lib/firebase/dailyLogRepo.js` and new server daily-log handlers.
- Denied direct client reads/writes to `users/{uid}/daily_logs/**` and denied direct client writes to `users/{uid}/auto_log_slots/**` so free history windows and weekly daily-log edit/delete quotas are backend-enforced.
- Added the `daily_log_management` weekly quota for free adjustment/delete actions while keeping premium/admin access unlimited through server feature access resolution.
- Hardened backend entitlement resolution so RevenueCat entitlements are recognized by server access checks and inactive cross-provider webhook events cannot downgrade an active entitlement from the other billing provider.
- Tightened AdSense runtime configuration so the publisher id is environment-owned with no source-code fallback, while preserving consent, premium/ad-free, host, preview, staging, and native-shell gates.
- Added a production observability sink requirement through runtime config validation so launch builds must configure either `VITE_SENTRY_DSN` or `VITE_OBSERVABILITY_INGEST_URL`.
- Fixed the existing `ConsentBanner` and `usePremiumPrompt` test cleanup issues and added daily-log server contract/helper tests.
- Updated release validation, README, and Wiki/Data Model/Billing docs. No UI redesign, onboarding flow, scanner/camera UX, simulator math, or broad repo cleanup was included.
# 2026-07-13 — Phase 1 pre-release blocker hardening

- Added native camera/photo privacy metadata for iOS and Android and hardened native readiness validation so missing camera permissions cannot pass again.
- Added backend RevenueCat webhook entitlement sync through Firebase Functions with webhook authorization, idempotency records, RevenueCat entitlement normalization, and client-domain support for backend-verified RevenueCat premium access.
- Moved saved meal template create/update/delete mutations behind Firebase Functions and denied direct client template writes in Firestore rules so free template limits and weekly template-management quotas are server-enforced.
- Hardened profile photo saves by rejecting over-size embedded image URLs instead of silently truncating them, and reduced the embedded profile-photo byte cap before base64 expansion.
- Expanded account deletion cleanup with Storage prefix deletion for profile photos and meal images plus a scheduled grace-period sweeper.
- Added a release validation gate, updated native/release validators, patched Functions production dependency vulnerabilities, and refreshed Billing/Data Model Wiki plus native billing docs.
- No broad UI redesign, onboarding flow, simulator math, food logging math, AdSense placement behavior, public page routing, or native keyboard/chrome behavior was changed.

# 2026-07-12 — Native keyboard event source correction

- Corrected the native keyboard/chrome contract so Capacitor native shells no longer treat visualViewport-only movement as keyboard-open; Android emulator scrolling or viewport movement should not hide TopNav and BottomNav unless Capacitor Keyboard reports an actual keyboard show event.
- Changed the shared native keyboard bridge to attempt the safe `Keyboard.show()` request for any Capacitor native platform after a focused text input receives focus, instead of limiting that request to Android only.
- Blocked AdSlot QA placeholder previews inside Capacitor native shells so native builds remain ad-free while AdSense review/live rollout stays web-only.
- Updated tests, native Phase 3 validation, AdSense validation, Wiki/docs, and this changelog. No Firebase, billing, auth, food logging, scanner/camera business logic, simulator math, onboarding, live AdSense rollout, or public-page ads were changed.

# 2026-07-12 — Native keyboard focus chrome guard fix

- Corrected a native shell regression where Capacitor focused-input state could hide both TopNav and BottomNav before the iOS/Android soft keyboard was actually visible.
- Removed `data-native-input-focused="true"` as a chrome-hide selector from TopNav, BottomNav, and ContentFrame masking while preserving real keyboard-open hiding through `data-virtual-keyboard-open="true"` and `data-native-keyboard-open="true"` plus composer hiding through `data-bottom-composer-open="true"`.
- Updated native Phase 3 validation/docs and the CSS/UI Wiki contract so future native fixes do not reintroduce focus-only nav hiding.
- No AdSense runtime, Firebase, billing, auth, food logging, scanner/camera business logic, simulator math, or onboarding behavior was changed.

# 2026-07-10 — AdSense review-state handoff and post-approval checklist

- Documented the user-confirmed Google AdSense operational state after deployment: `ads.txt` is live, site ownership is verified, site review is requested, Google CMP was selected for the European regulations message, and Auto Ads should remain off.
- Added `docs/updates/adsense-site-review-status.md` so the next development session knows what to wait for and exactly what to do once AdSense marks `fitmacros.app` as Ready; expanded `docs/ads/adsense-phased-implementation.md`, `docs/README.md`, `README.md`, and the admin Billing Wiki AdSense section with the Vercel env requirements, post-approval slot-ID rollout, authenticated-page crawler/demo-account follow-up, and rollback steps.
- Preserved the existing guarded AdSlot implementation, live-off default, manual-placement strategy, premium/ad-free promise, consent gate, native-shell block, public-page ad-free scope, Firebase rules/functions, billing logic, scanner/camera flows, onboarding, simulator, and native project files.
## 2026-07-13 — Emergency Firebase Backend Deploy Helper
- Removed the Functions-local `firebase-tools` dev dependency from `functions/package.json` so deploy-discovery installs do not pull the full Firebase CLI dependency tree.
- Pruned `functions/package-lock.json` to production Functions dependencies only.
- Updated the local native sync helper to install Functions production dependencies with `--omit=dev` for faster, safer Firebase SDK discovery.
- Added `scripts/deploy-firebase-backend.sh` for coordinated Functions, Firestore rules, and Firestore indexes deployment without running the full local native sync.
# 2026-07-01 — Native Phase 0/1 foundation guardrails
- Historical validator-owned checkpoint retained so native Phase 0/1 release validation can prove the foundation guardrail implementation is still represented in active handoff history.
# 2026-07-10 — Native Phase 5B RevenueCat Test Store integration
- Historical validator-owned checkpoint retained so native Phase 5B validation can prove the RevenueCat Test Store integration remains represented in active handoff history.
