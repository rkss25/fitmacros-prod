# fitmacros Phase 1A verified baseline inventory

Last verified: 2026-09-03

Purpose: freeze the current React/Vite/Capacitor implementation contracts that later universal-migration checkpoints must preserve or deliberately replace. This is an inventory, not an implementation plan and not a source of secret values.

## Source checkpoint

- Input archive: `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- SHA-256: `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`
- Archive Git metadata: absent; no `.git` directory was included.
- Product identity: `fitmacros`
- Current native application/bundle identity: `app.fitmacros.app`
- Current canonical web domain contract: `fitmacros.app`

Do not copy environment values, API keys, tokens, webhook secrets, credentials, or signing material into migration documentation. This inventory records names/contracts only.

## Current dependency/runtime baseline

Exact resolved versions from the current root lockfile unless otherwise stated:

| Area | Verified baseline |
| --- | --- |
| React | 19.2.7 |
| React DOM | 19.2.7 |
| Vite | 6.4.3 |
| Zustand | 5.0.14 |
| Firebase JS SDK | 12.13.0 |
| Recharts | 3.9.2 |
| Capacitor core/iOS/Android | 8.4.1 |
| Capacitor Firebase Authentication | 8.3.0 |
| Capacitor Keyboard | 8.0.5 |
| RevenueCat Capacitor | 13.2.2 |
| ZXing browser | 0.1.5 |
| Node | repo contract `>=22`; `.nvmrc` = `22`; inspected runtime `v22.16.0` |
| npm | package manager contract `10.9.2`; inspected runtime `10.9.2` |
| Firebase Functions | separate Node 22 project under `functions/` |

The approved migration PDF records earlier patch versions for some dependencies. The current lockfile is authoritative for this legacy baseline.

## Repository scale

Verified directly from `src/`:

- JavaScript: 526 `.js` files / 87,747 lines.
- React JSX: 288 `.jsx` files / 44,250 lines.
- CSS: 127 files / 18,594 lines.
- Brain/core engine: 117 JS/JSX files / 27,046 lines.
- Source tests/specs: 245 under `src/`.
- Total repository tests/specs excluding dependency folders: 267.

## Architecture ownership map

| Contract | Current owner / reference |
| --- | --- |
| Client bootstrap | `src/main.jsx` |
| Route orchestration | current production/reference owners moved without behavior change to `src/legacy-app/routes.config.js`, `src/legacy-app/seo/routeManifest.js`, and `src/legacy-app/**`; universal Expo Router owns `src/app/**` from Phase 1B.2 |
| Brain | `src/core/engine/**` |
| Domain | `src/domain/**` |
| State | `src/stores/**` |
| Firebase client/repositories | `src/lib/firebase/**` |
| Shared UI | `src/components/**` |
| Feature composition | `src/features/**` |
| Firebase Functions | `functions/**` |
| Firestore security/schema paths | `firestore.rules`, `firebase.indexes.json`, `firebase.json` |
| PWA | `public/sw.js`, `public/manifest.webmanifest`, `public/offline.html`, `src/lib/pwa/**` |
| SEO/static public output | current production/reference owner `src/legacy-app/seo/**`, `scripts/**` validators/prerender helpers, `vercel.json`; Expo SEO/static foundation is present and accepted Phase 1B carry-forward evidence includes dependency-backed static export/web validation |
| Billing | `src/lib/billing/**`, `src/lib/firebase/paddleBilling.js`, Functions billing/webhook helpers |
| Ads | `src/lib/ads/**`, `src/lib/config/adsConfig.js`, `src/components/ads/**` |
| Consent | `src/lib/consent/**`, `src/components/consent/**` |
| Analytics/observability | `src/lib/observability/**` |
| Legacy native reference | `capacitor.config.json`, `src/lib/native/**`, plus checksum-pinned full legacy backups containing the former Capacitor `ios/**` and `android/**`; active migration native roots are CNG-generated/ignored |
| Charts | `src/lib/charts/**`, especially `src/lib/charts/rechartsAdapter.jsx`, and chart UI components |
| Release/package tooling | `scripts/**`, root `package.json` |

## Route contract

Verified current manifest: 45 route entries.

### Indexable public — 29

- `/`
- `/features`
- `/pricing`
- `/about`
- `/methodology`
- `/contact`
- `/support`
- `/articles`
- 16 canonical article slug routes generated from current article metadata
- `/roadmap`
- `/careers`
- `/terms`
- `/privacy`
- `/cookies`

### Public utility/noindex — 5

- `/login`
- `/faq`
- `/troubleshooting`
- `/status`
- `/delete-account`

### Protected/noindex — 11

- `/today`
- `/history`
- `/quick-log`
- `/insights`
- `/profile`
- `/premium`
- `/notifications`
- `/projection-simulator`
- `/meals`
- `/admin`
- `/wiki`

`vercel.json` also contains an explicit `/more` X-Robots-Tag rule. Future route migration must verify actual contextual `/more` behavior from current code before recreating it.

## Shared presentation contracts

- App shell/navigation: `src/components/layout/AppShell.jsx`, `TopNav.jsx`, `BottomNav.jsx`, `ContentFrame.jsx` and related tests.
- Shared food row: `src/components/ui/FoodEntryRow.jsx`, used across daily/history/quick-log/template contexts.
- Composer/sheet: `src/components/ui/BottomComposer.jsx` plus CSS/hooks/callers. Current implementation contains DOM focus/scroll locking, pointer gestures, `visualViewport`, CSS transforms, and Capacitor keyboard integration. Preserve product intent, not these WebView mechanisms, in React Native.
- Toast/feedback: current shared UI/system components and feature-owned action sequences.
- Charts: Recharts is currently routed through `src/lib/charts/rechartsAdapter.jsx`; chart calculations must remain independent from future renderer selection.

## Firebase/Auth baseline

### Client

- Firebase JS SDK initialization and emulator/runtime config: `src/lib/firebase/client.js` and related modules.
- Auth orchestration: `src/lib/firebase/auth.js`.
- Current provider mechanics include browser Google popup/redirect, Capacitor-native Google credential bridging, Facebook popup, and email-link flow using a server endpoint.
- Existing Firebase Auth users/UIDs remain migration invariants.

### Firestore rule paths

Current top-level/user-owned match contracts include:

- `adminAuditLogs/{logId}`
- `adminJobRuns/{jobId}`
- `trialIdentities/{identityHash}`
- `users/{uid}`
- `users/{uid}/private/{documentId}`
- `users/{uid}/brain_memory/{memoryId}`
- `users/{uid}/onboarding_records/{recordId}`
- `users/{uid}/targets/{targetId}`
- `users/{uid}/program_phases/{phaseId}`
- `users/{uid}/weight_logs/{dayId}`
- `users/{uid}/templates/{templateId}`
- `users/{uid}/daily_logs/{dayId}`
- `users/{uid}/daily_logs/{dayId}/entries/{entryId}`
- `users/{uid}/auto_log_slots/{slotKey}`
- `users/{uid}/entitlements/{entitlementId}`

The current Premium authority is `users/{uid}/entitlements/premium`.

### Exported Cloud Functions

Verified exports from `functions/index.js`:

- observability: `ingestObservabilityRecord`
- Paddle: `createPaddlePortalSession`, `createPremiumCheckoutIntent`, `createPaddleCustomerProfile`, `syncPaddleBillingState`, `paddleWebhook`
- RevenueCat: `revenueCatWebhook`
- meal images/scanner: `uploadMealImage`, `getMealImageDataUrl`, `deleteMealImage`, `lookupBarcodeProduct`, `estimateFoodPhoto`
- daily logs: `getDailyLogDaySummary`, `listDailyLogDayEntries`, `listDailyLogSummariesPage`, `logDailyEntryFromTemplate`, `logCustomDailyEntry`, `upsertDailyAdjustment`, `deleteDailyEntry`
- templates: `createTemplate`, `updateTemplate`, `deleteTemplate`
- quotas: `checkUsageQuota`, `reserveUsageQuota`
- auto-log/reconciliation: `syncAutoLogScheduleOnTemplateWrite`, `syncAutoLogSchedulesOnUserProfileWrite`, `syncAutoLogSchedulesOnPremiumEntitlementWrite`, `syncMyAutoLogNow`, `scheduledAutoLogBackfill`
- premium/template reconciliation: `scheduledPremiumBillingReconciliation`, `scheduledTemplateAccessReconciliation`
- retention/account lifecycle: `scheduledServerRetentionCleanup`, `scheduledAccountDeletionSweep`, `getAccountDeletionStatus`, `requestAccountDeletion`, `restoreAccountDeletion`
- admin metrics/jobs: `syncAdminMetricsOnUserWrite`, `syncAdminMetricsOnPremiumEntitlementWrite`, `syncPremiumBillingQueueOnPremiumEntitlementWrite`, `syncTemplateAccessQueueOnPremiumEntitlementWrite`, `adminPreviewAutoBackfill`, `adminRunAutoBackfill`, `adminGetOverview`, `adminGetOverviewSummary`, `adminGetDailyUserMovement`, `adminGetAutoBackfillOverview`, `adminGetServerJobsOverview`, `adminPreviewServerJob`, `adminRunServerJob`, `adminRebuildMetricsAggregates`, `adminGetAuditLogs`, `adminGetJobRuns`
- auth/email/public submissions: `requestEmailSignInLink`, `sendWelcomeEmail`, `submitContactInquiry`, `submitFeedback`

Future migration code must keep server-owned mutations/server trust boundaries intact.

## Billing baseline

### Web/PWA

- Provider: Paddle.
- Client owner: `src/lib/firebase/paddleBilling.js` and billing runtime abstractions.
- Checkout/portal state synchronizes through Firebase Functions rather than granting durable Premium directly in UI.
- Price/client identifiers are environment-owned; documentation records their environment variable names, not values.

### Current native/Capacitor preparation

- Provider: RevenueCat Capacitor plugin.
- Offering: `default`.
- Entitlement: `premium`.
- Monthly package: `$rc_monthly`.
- Annual package: `$rc_annual`.
- Verified product identifiers referenced by current tests/docs: `fitmacros_premium_monthly`, `fitmacros_premium_annual`.
- Durable Premium state still resolves through Firestore entitlement synchronization.

## Ads baseline

Current owner: `src/lib/config/adsConfig.js` plus `src/lib/ads/**` and `src/components/ads/**`.

Logical web placement IDs:

- `dashboardMain` — Today
- `historyMain` — History
- `insightsMain` — Insights
- `quickLogAfterSticky` — Quick Log
- `templatesMain` — Meals

Product-level current gates include Premium suppression and runtime guards that block native shells, localhost, WebContainers, staging, and preview deployments. AdSense publisher/slot values are environment-owned. `VITE_ADSENSE_LIVE_ENABLED` defaults false in source; Phase 1A did not change rollout state.

AdMob is not implemented as live native inventory in the current product; its current config is a future placeholder/boundary only.

## Consent baseline

- Storage owner: `src/lib/consent/consentStorage.js`.
- Base key: `fitmacros_consent_v1`.
- Current scoped key shape: `fitmacros_consent_v1:<scope>` where scope defaults to `guest`.
- Version: `1`.
- Categories: `necessary`, `analytics`, `marketing`.
- Necessary is always true; analytics/marketing remain explicit consent choices.

Native migration must preserve preference meaning while using platform-appropriate storage/privacy mechanisms.

## Analytics/observability baseline

Current event catalog owner: `src/lib/observability/eventCatalog.js`. Current analytics is consent-gated and destinations are defined per event rather than scattered through screens.

Verified event names:

`app_opened`, `app_bootstrapped`, `page_view`, `landing_view`, `features_viewed`, `pricing_viewed`, `public_cta_clicked`, `pricing_cta_clicked`, `signup_entry_clicked`, `login_viewed`, `dashboard_viewed`, `quick_log_opened`, `more_opened`, `templates_viewed`, `profile_viewed`, `notifications_viewed`, `projection_simulator_opened`, `auth_initialized`, `login_started`, `login_succeeded`, `login_failed`, `signup_completed`, `logout_started`, `logout_succeeded`, `logout_failed`, `profile_loaded`, `profile_saved`, `profile_save_failed`, `onboarding_completed`, `onboarding_completion_failed`, `target_loaded`, `target_saved`, `target_save_failed`, `templates_loaded`, `template_created`, `template_create_failed`, `template_updated`, `template_update_failed`, `template_deleted`, `template_delete_failed`, `template_used`, `first_macro_logged`, `quick_add_used`, `daily_log_completed`, `streak_progressed`, `food_log_created`, `food_log_create_failed`, `food_log_deleted`, `food_log_delete_failed`, `history_viewed`, `history_loaded`, `history_load_failed`, `insights_opened`, `premium_viewed`, `premium_state_changed`, `paywall_opened`, `premium_upgrade_clicked`, `checkout_started`, `purchase_completed`, `billing_portal_opened`, `release_health_snapshot_captured`, `startup_smoke_checklist_captured`, `startup_diagnostics_captured`, `operational_readiness_captured`, `performance_metric_captured`, `brain_strategy_lifecycle_changed`, `brain_memory_load_outcome`, `brain_memory_write_outcome`, `brain_observed_tdee_evaluated`, `brain_surface_guidance_suppressed`, `app_error`.

The web GA4 implementation currently lives in `src/lib/observability/analytics.js`; future native analytics must map from this shared event contract without duplicate publishing.

## PWA/public-root baseline

Critical root contracts verified in `public/`:

- `/ads.txt`
- `/robots.txt`
- `/sitemap.xml`
- `/manifest.webmanifest`
- `/offline.html`
- `/sw.js`
- brand/icons/assets beneath `public/brand/`
- other product static assets under `public/`

Current service worker: `public/sw.js`. Current registration/update/runtime helpers: `src/lib/pwa/**`.

The service-worker contract includes controlled cache/update/recovery behavior and provider/network exclusions. Native offline behavior must not be conflated with the PWA service worker.

## Vercel/web delivery baseline

Current owner: `vercel.json` plus Vite/prerender/validation scripts.

Verified intent:

- Vercel serves the current Vite/static/prerendered web/PWA output.
- public/indexable routes have explicit prerender/static handling.
- protected/application routes fall back to the SPA shell and remain noindex.
- Firebase Auth helper traffic under `/__/auth/*` has a dedicated rewrite.
- X-Robots-Tag and security/CSP headers are explicit migration contracts.
- `/ads.txt` has crawler/plain-text delivery handling.

Do not recreate these rules from memory; inspect the current `vercel.json` at the checkpoint where ownership is migrated.

## Brain/domain baseline

- Canonical Brain: `src/core/engine/**`.
- Canonical product rules: `src/domain/**`.
- Existing architecture/boundary guards: `src/lib/architecture/*Boundary*.test.js` and related tests.
- Existing named scenario fixture catalog: 31 scenarios in `src/core/engine/scenarios/**`.
- Current Brain status owner: `docs/updates/brain/status.md`.

The 31 scenario definitions are existing migration assets. Phase 1A closure now materializes their expected observable contracts in `evidence/phase1a/brain-domain-golden-baseline.json`, pinned to the immutable legacy archive and fixture hashes. The canonical 117-file Brain tree has the same deterministic fingerprint in the legacy baseline and current migration repository (excluding only the later added engine-owned runtime parity test), proving that migration groundwork did not rewrite canonical Brain behavior. Later 45/45 focused and 1347/1347 full-suite evidence remains carry-forward regression evidence.

## Client environment-variable families

Inventory names only; values remain in existing environment/config files and must not be copied into migration docs:

- application/release: `VITE_APP_ENV`, `VITE_APP_VERSION`
- Firebase: `VITE_FIREBASE_*`, `VITE_FIRESTORE_EMULATOR_PORT`
- Paddle: `VITE_PADDLE_*`
- RevenueCat: `VITE_REVENUECAT_*`
- AdSense: `VITE_ADSENSE_*`
- analytics/observability: `VITE_ANALYTICS_DEBUG`, `VITE_OBSERVABILITY_INGEST_URL`, `VITE_SENTRY_DSN`
- bot protection: `VITE_TURNSTILE_SITE_KEY`
- preview billing guard: `VITE_ENABLE_CLIENT_PREVIEW_BILLING`

Functions secrets/non-client environment remain separate server-owned configuration and must never be promoted into future `EXPO_PUBLIC_*` values.

## Testing/release baseline

Key current script families verified in `package.json`/repo docs:

- lint/typography checks
- Vitest test suite
- Functions tests
- Firestore emulator/rules tests
- Vite build/prerender
- production readiness/deployment/release workflow validators
- SEO/content/PWA/domain/ads/observability validators
- Capacitor/native readiness/release validators
- overlay/button/shared-contract validators
- release planner
- full-repository ZIP packaging

See `VALIDATION-MATRIX.md` for what ran in this Phase 1A environment and what remains deferred.

## Visual baseline evidence

Phase 1A closure captured six checksum-pinned public/static references directly from the immutable legacy archive's committed prerendered HTML, covering 390×844, 430×932, 768×1024 and 1440×900. See `evidence/phase1a/VISUAL-BASELINE.md` and `evidence/phase1a/screenshots/`.

Authenticated/protected runtime screenshots still cannot be truthfully generated in this sandbox: the managed Chromium available here blocks the local legacy runtime, and the tool environment has no authenticated fitmacros session/credentials. Synthetic images are not valid evidence.

The repository now carries an approved 20-state authenticated/mobile capture contract in `evidence/phase1a/runtime-visual-baseline.json` plus `npm run migration:phase1a:visual:capture`, a dependency-free guided Chrome/Chromium capture helper that operates against the real legacy Vite reference runtime without changing application code or storing credentials. The current onboarding implementation has no manual-target branch; that state is explicitly recorded as not applicable to the current reference rather than fabricated.

As of 2026-09-05, the user explicitly waived completion of those runtime PNGs for Phase 1A closure. The 20-state matrix remains preserved and incomplete; no missing runtime screenshot is claimed as passed evidence. Any later visual-regression use remains a reference, not permission to preserve known WebView defects.

## Phase 1B.1 migration-foundation delta

The legacy baseline above remains the current production/reference implementation. Phase 1B.1 adds these migration-only root owners without changing product behavior:

| Area | Added owner / configured baseline | Treatment |
| --- | --- | --- |
| Expo framework | `expo` SDK 57 line | universal migration foundation only |
| React Native | `react-native` 0.86.3 | Expo SDK 57 compatibility correction applied by `expo install --check`; no feature screens migrated |
| React Native Web | `react-native-web` 0.21 line | web renderer dependency; Phase 1B static web/PWA/SEO foundation is accepted with carry-forward dependency-backed export evidence |
| React / React DOM | 19.2.3 compatibility baseline | aligned with Expo SDK 57; legacy Vite regression validation remains required |
| Expo Router | 57 line + `expo-router/entry` | Phase 1B.2 now uses the standard `src/app/` route root; product routes remain placeholders only |
| Expo development client | `expo-dev-client` 57 line | CNG/development-build foundation; no native build claimed |
| Metro | `metro.config.cjs` via `expo/metro-config` | CommonJS config avoids Expo Doctor loading failure in the root ESM package; Vite remains active production build |
| TypeScript | `typescript` 6.0 line + Expo base tsconfig | new migration code only; JS Brain/domain/UI preserved |
| App configuration | `app.config.ts` | preserves `fitmacros` and `app.fitmacros.app`; no secrets included |
| EAS | `eas.json` | profile placeholders only; project/build/signing not configured in this checkpoint |


## Phase 1B.2 routing/platform-shell delta

Phase 1B.2 changes application namespace ownership without migrating product screens:

- `src/app/**` is now the standard Expo Router route tree.
- the current React/Vite orchestration formerly under `src/app/**` is preserved under `src/legacy-app/**`; `src/main.jsx` still loads `src/legacy-app/App.jsx`.
- explicit Expo route placeholders cover the verified canonical public/auth/protected paths, `/onboarding`, authenticated-context `/feedback` and `/install-app`, plus the dynamic `/articles/[slug]` shape.
- `/more` is deliberately not invented as a canonical Expo route because the current runtime does not resolve it as a canonical path; current More is a logical app destination/overlay.
- route-group layouts exist for `(public)`, `(auth)`, `(onboarding)`, and `(protected)`.
- `src/navigation/shells/PlatformRouteShell.web.tsx` and `.native.tsx` establish a deliberate platform shell boundary; native uses safe-area framing while web does not inherit native safe-area behavior.
- `.easignore` excludes generated `ios/` and `android/` roots from EAS/CNG source upload. Phase 1B later removed the committed Capacitor roots under the explicit backup-recovery exception; the checksum-pinned legacy archive preserves that native baseline.
- no Firebase, Brain/domain, billing, ads, analytics, PWA, SEO, auth-session, or feature implementation is imported into the new route tree in this checkpoint.


## Phase 1B.3 web/PWA/SEO delta

The current production/reference Vite web/PWA remains active. Phase 1B.3 adds only migration-side browser delivery foundations:

- Expo web output is configured as static in `app.config.ts`.
- `src/app/+html.tsx` owns global web/PWA HTML concerns without inventing route-specific canonical metadata.
- `src/web/seo/RouteSeo.web.tsx` bridges Expo route placeholders to the current legacy SEO metadata contract; the native counterpart is intentionally a no-op.
- all 16 verified article slugs feed `generateStaticParams` through `src/web/seo/articleStaticParams.ts`.
- `src/web/pwa/WebPlatformBootstrap.web.tsx` registers the existing fitmacros service worker on web; native receives no service-worker code.
- `public/sw.js` recognizes both Vite `/assets/` and Expo `/_expo/static/` build assets while preserving current network-only/cache safety rules.
- `vercel.expo-preview.json` is a migration-only Expo static preview candidate; active production `vercel.json` is unchanged.
- `scripts/validate-expo-web-foundation.mjs` checks both source configuration and, when `dist/` exists, generated route/assets/SEO/PWA evidence.

No public-page UI/content, authentication, Firebase data path, Brain/domain behavior, billing, ads runtime, analytics runtime or production hosting was migrated by this delta. Dependency-backed Expo export evidence remains pending in this AI environment.


## Phase 1B.4 platform-service delta

The legacy production/reference providers remain unchanged. Phase 1B.4 adds migration-side service boundaries only:

- `src/platform/**` owns typed `.web.ts` / `.native.ts` adapter seams for auth, billing, analytics, ads, consent, camera, local key/value storage, links, haptics, and notifications.
- `src/data/contracts/firebaseDataService.ts` describes the verified Firebase repository set without copying Firestore paths or document rules.
- `src/data/firebase/firebaseDataService.web.ts` delegates to current repository modules; the native counterpart reserves React Native Firebase and remains explicitly pending.
- web adapters keep Firebase JS/Paddle/GA4/AdSense/browser-camera behavior in their current owners.
- native adapters do not reuse Capacitor/browser providers. Only `expo-linking`, already installed by the Expo foundation, is active natively in this checkpoint.
- no feature, store, Brain/domain consumer, Firebase schema, Function endpoint, or production startup path is migrated to the adapters yet.


## Phase 1B.5 Brain/domain/runtime compatibility delta

- `src/core/engine/**` remains the canonical Brain and is not copied into the universal runtime. SHA-256 comparison against the Phase 1B.4 source confirmed every non-test canonical engine file is unchanged.
- `src/runtime/brain/**` is a TypeScript compatibility boundary over the existing Brain `publicRuntime` surface; it does not own formulas.
- `src/domain/indexPublic.js` is the canonical domain public barrel and `src/runtime/domain/domainRuntime.ts` re-exports it for universal consumers.
- `src/runtime/state/**` defines a platform-neutral input snapshot for profile/targets/logs/range/weight/phase/memory/strategy state without React, Zustand, Firebase, browser, or native SDK ownership.
- `src/stores/coreEngine.selectors.js` keeps the current legacy hook/store API but delegates the pure selected engine-output builder to the universal runtime.
- Among pre-existing canonical domain modules, `src/domain/templateUsageLimits.js` is the only file changed in this checkpoint; `src/domain/indexPublic.js` is newly added as a re-export-only public barrel. Direct `window.localStorage` access was replaced by a guarded `globalThis` capability probe so the module is import-safe outside a browser while retaining the same web quota/storage semantics when localStorage exists. This is not a native persistence implementation.
- `scripts/validate-brain-runtime-compatibility.mjs`, focused runtime/domain tests, and `universalRuntimeBoundary.test.js` guard against duplicated Brain logic and runtime/provider leakage.
- source validation confirms the catalog still contains exactly 31 named Brain scenarios; executable runtime parity is now closed by the accepted 45/45 focused and 1347/1347 full StackBlitz suites.

No Firebase schema, Function endpoint, target formula, adherence/consistency rule, guidance rule, projection formula, Brain memory/strategy semantics, product feature, or production startup path is migrated by this delta.


## Phase 1B.6 foundation integration delta

- Phase 1B.5 corrected StackBlitz acceptance evidence is now recorded: 45/45 focused Brain/runtime tests, clean TypeScript, 1347/1347 full tests, successful legacy Vite build, 29-route prerender/SEO pass, and dependencies up to date.
- the final Phase 1B.6 deterministic gate passed Expo export/SEO validation, isolated CNG/prebuild, lint, 45/45 focused Brain/runtime tests, TypeScript, 1347/1347 full tests, and the legacy Vite build/29-route SEO prerender. Expo Doctor separately reported two online-service failures; its `.expo` warning is workspace Git/generated-state drift because canonical `.gitignore` already contains `.expo/` and repo hygiene rejects generated/tracked `.expo`.
- the approved full repository contains all 110 `src/domain/foodIcons.js` WebP assets under `public/food-icons/`; one StackBlitz workspace missed `chicken-breast.webp`, so Phase 1B.6 adds exact asset-integrity validation before Expo export.
- `scripts/validate-foundation-integration.mjs` guards placeholder-only route ownership and prevents feature/provider migration during the gate.
- `scripts/validate-expo-native-prebuild.mjs` provides isolated CNG generation from configuration and does not claim Xcode/Gradle compilation. After Phase 1B ownership transfer, generated root native projects remain ignored/untracked.
- no dependency version, Firebase path/schema, Brain formula, feature behavior, production deployment config, or native project ownership changes in this delta.
