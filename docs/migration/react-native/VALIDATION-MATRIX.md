## 2026-09-14 — Workflow 2 first current local-Mac replay

| Gate | Result | Notes |
| --- | --- | --- |
| `npm ci` | **PASS** | 972 packages installed; npm reported 7 audit findings (5 moderate, 2 high). No `npm audit fix` / `--force` was run. |
| `npm run expo:deps:check` | **PASS** | Expo reports dependencies are up to date. |
| `npm run expo:typecheck` | **FAIL — corrective implemented** | 12 errors in `DeleteAccountNativeScreen.tsx` and `NativeMoreMenu.tsx`; corrected by explicit step-union typing, typed More-menu items, and supported absolute-fill style ownership. Replay required on the local Mac. |
| `npm run migration:phase2a2m:source:validate` | **PASS** | Accepted Phase 2 source architecture/parity remains intact. |
| `npm run repo:hygiene:validate` | **FAIL — local Git cleanup required** | Root `.DS_Store` is still tracked in the GitHub-linked repository even though `.gitignore` already ignores it. Clean handoff excludes it; run `git rm -f .DS_Store` and commit the deletion. |
| `npm run expo:forward:validate` | **PASS** | Expo-only forward architecture remains intact. |
| Phase 2M release gate | **OPEN** | Native build/device/accessibility/provider/store/backend/distribution evidence remains pending. |

## 2026-09-14 — Vercel root lockfile corrective validation

| Gate | Result | Notes |
| --- | --- | --- |
| Vercel clean install at GitHub commit `9d19790` | **FAIL — diagnosed** | `npm ci` reported `Missing: expo-image-picker@57.0.17 from lock file`; build did not reach Expo export. |
| `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` | **PASS** | Rewrote only root lock metadata into npm-canonical shape; dependency versions unchanged. |
| `npm ci --ignore-scripts --dry-run` | **PASS** | Corrected lockfile is accepted by the repository's npm 10.9.2 clean-install resolver. |
| `npm run migration:phase2a2m:source:validate` | **PASS** | Accepted Phase 2 source implementation remains intact after lock correction. |
| `npm run repo:hygiene:validate` | **PASS** | No transient/generated source introduced. |
| `npm run expo:forward:validate` | **PASS** | Expo/Vercel forward ownership unchanged. |
| Full dependency installation / web build in AI container | **BLOCKED — environment transport timeout** | A full install attempt did not complete in the sandbox; no web-build PASS is inferred here. Vercel redeploy is the authoritative online install/build replay. |
| Phase 2M runtime/release gate | **OPEN** | This corrective does not satisfy native/device/provider/store evidence. |

## 2026-09-14 — Phase 2M source-preparation validation

| Gate | Result | Notes |
| --- | --- | --- |
| `npm run migration:phase2m:source:validate` | **PASS** | accumulated Phase 2A–2L + Increment 2 parity + Phase 2M source-prep guards |
| migration-placeholder scan for normal native public/not-found flows | **PASS** | durable product copy only in touched user-facing routes |
| production RevenueCat fail-closed source policy | **PASS** | Test Store blocked in production; platform public SDK key required |
| live AdMob fail-closed source policy | **PASS** | explicit live toggle + App ID + placement unit ID required |
| clean root dependency install (`npm ci --ignore-scripts`) | **BLOCKED — AI workspace timeout** | install did not complete; partial `node_modules` removed; no dependency-backed PASS inferred |
| Phase 2M native build/device/accessibility/store/provider evidence | **DEFERRED — Workflow 2** | not inferable from source |
| Firebase deployment | **NOT PERFORMED** | full Functions replay + explicit authorization required |
| Phase 2M release gate | **OPEN** | source preparation is not release acceptance |

## 2026-09-14 — Increment 2 native parity validation

| Gate | Result | Notes |
| --- | --- | --- |
| `npm run migration:phase2:parity:source:validate` | **PASS** | profile/avatar, backend quota, account lifecycle, More/settings, pending-repository dispositions |
| `npm run migration:phase2a2l:source:validate` | **PASS** | accumulated Phase 2A–2L source chain including Increment 2 parity |
| `node --test functions/nativeEndpointOriginGuards.test.js` | **PASS — 5/5** | affected native no-Origin endpoints retain Firebase bearer-auth guard |
| `npm run repo:hygiene:validate` | **PASS** | repository-owned hygiene gate |
| `npm run expo:forward:validate` | **PASS** | Expo-forward ownership unchanged |
| `npm run migration:phase1l:source:validate` | **PASS** | source/evidence ownership only |
| `npm run migration:phase1m:source:validate` | **PASS** | three external/runtime evidence rows remain open |
| Increment 2 app-side focused Vitest | **BLOCKED — AI workspace** | root dependency install is not available; tests are authored for replay |
| Strict project TypeScript | **BLOCKED — AI workspace** | root dependency install is not available; do not infer PASS |
| Clean CNG/native build with `expo-image-picker` | **DEFERRED — Workflow 2** | Stage 6 compile evidence predates this native dependency |
| Real-device avatar/account deletion/restore | **DEFERRED — Workflow 2** | iOS/Android runtime evidence required |
| Full Functions suite + deployment | **DEFERRED / NOT DEPLOYED** | replay suite first; deployment requires explicit authorization |
| Phase 2M | **OPEN** | release evidence gate cannot pass in Workflow 1 |

# fitmacros migration validation matrix

## 2026-09-14 Phase 2L Increment 1 validation

| Gate | Result | Evidence / interpretation |
| --- | --- | --- |
| Historical Phase 1D data/Firebase source validator | **PASS** | Modernized to validate current Phase 2 RNFirebase ownership instead of requiring native providers to remain absent/pending. |
| Current platform service adapter validator | **PASS** | Shared contracts remain provider-neutral; web/native provider isolation remains enforced; current native providers are recognized. |
| `npm run migration:phase2l:source:validate` | **PASS** | RNFirebase/native offline ownership, explicit network-required Function semantics, no native PWA service-worker ownership, no speculative background/health/watch dependency, active consent architecture, and explicit secondary pending seams verified. |
| `npm run migration:phase2a2l:source:validate` | **PASS** | Full Phase 2A–2K source chain plus the new Phase 2L source policy passes without rolling back accepted work. |
| Repo hygiene / Expo-forward / Phase 1L source / Phase 1M source | **PASS** | Current source remains Expo-only forward, generated roots stay absent, and existing compile/cutover source guards remain green. |
| Focused Phase 2L tests | **BLOCKED IN AI WORKSPACE / REPLAY REQUIRED** | Source tests were added. The workspace dependency install did not complete and `vitest` was unavailable; no test PASS is claimed. |
| Strict `npm run expo:typecheck` | **BLOCKED IN AI WORKSPACE / REPLAY REQUIRED** | The incomplete dependency install left required type packages and `expo/tsconfig.base` unavailable. No PASS inferred from syntax/source validation. |
| Changed TS source syntax transpile | **PASS** | All changed/new TypeScript files transpile without syntax diagnostics using the available TypeScript compiler. |
| Native airplane-mode / network-loss / recovery | **DEFERRED — Workflow 2** | Requires simulator/device/runtime evidence. Server-owned Function operations are intentionally online-only and return a retryable network-required error instead of being queued. |
| Background / health / watch integration | **NOT IN FIRST-RELEASE SCOPE** | No demonstrated product requirement and no dependency/source added. |
| Phase 2M release gate | **OPEN** | Device/accessibility/store/provider/privacy/release evidence remains required. |

## 2026-09-13 post-Phase-2K Workflow 1 validation progress

| Gate | Result | Evidence / interpretation |
| --- | --- | --- |
| Root `package-lock.json` reconciliation | **PASS** | StackBlitz regenerated the lock from accepted `package.json`; top-level declarations match 40/40 runtime and 13/13 dev dependencies. SHA-256 `9a7702c96da80317e6f05edea0e97a82992317fd162a6a5efdf90f0bc4b53fae`. |
| Clean root install | **PASS** | `npm ci --registry=https://registry.npmjs.org` installs 972 packages / audits 973. Reported vulnerabilities remain a separate review item; no force-fix was applied. |
| Functions dependency install | **PASS for validation workspace** | `npm --prefix functions ci --registry=https://registry.npmjs.org` installs 252 packages / audits 253; reported 4 vulnerabilities remain a separate review item. |
| Expo development web runtime | **PASS — StackBlitz** | Router-server/web bundles complete and the application reaches `Running application "main"`; prior Firebase default-app and native RevenueCat web leak do not recur. |
| Corrected `npm run web:build` | **PASS — StackBlitz** | Public content/SEO/assets, 110 food icons / 147 readable public files, Expo static export of 110 routes, service-worker stamp and final Expo web export validation pass. |
| Phase 2A–2K source validation | **PASS** | Aggregate source validation is green; Phase 2J and 2K also passed independently after the StackBlitz long-chain stall. |
| Final `npm run expo:typecheck` | **PASS — 0 errors** | StackBlitz progression: 76 errors / 30 files → 2 errors / 1 file → clean `tsc --noEmit`. |
| Phase 2B focused tests | **PASS** | 10/10 Functions-side Node tests + 12/12 app-side Vitest tests. |
| Phase 2C focused tests | **PASS** | 12/12. |
| Phase 2D focused tests | **PASS** | 9/9. |
| Phase 2E focused tests | **PASS** | 3/3. |
| Phase 2F focused tests | **PASS** | 5/5. |
| Phase 2G focused tests | **PASS** | 7/7. |
| Phase 2H focused tests | **PASS** | 16/16 app-side + 38/38 Functions-side. |
| Phase 2I focused tests | **PASS** | Corrected harness replay executed the intended mixed suite: 4/4 Functions RevenueCat helper tests through `node --test` plus 9/9 app-side RevenueCat tests through Vitest. |
| Phase 2J focused tests | **PASS** | 4/4 Functions-side + 3/3 app-side. |
| Phase 2K focused tests | **PASS** | 2/2. |
| `npm run expo:variants:validate` | **PASS** | Development, preview and production identities/versions/runtime-update policy validate. |
| `npm run expo:forward:validate` | **PASS** | Expo Router/runtime/build ownership remains intact; Vite/Capacitor application ownership remains retired. |
| First current `npm run native:doctor` | **17/21; CORRECTIVE REQUIRED** | Two checks failed on explicit Expo/RN Directory network/API access; `.expo` warning conflicts with canonical repo ignore/absence and needs Git-state inspection; deterministic dependency check expects five one-patch SDK 57 upgrades. |
| Expo SDK 57 patch alignment corrective | **IMPLEMENTED — ONLINE REPLAY PENDING** | Aligns `expo ~57.0.22`, `expo-dev-client ~57.0.19`, `expo-linking ~57.0.10`, `expo-router ~57.0.21`, `expo-camera ~57.0.5`, direct lock entries and source-validator expectations only. |
| Phase 2L entry | **BLOCKED** | Online package/lock/Doctor replay, `.expo` Git-state inspection, CNG, full Functions/rules, native/EAS/device/provider/store/privacy/deployment evidence remain open. |

Full machine-readable provenance: `evidence/validation/post-phase2k-workflow1-2026-09-13.json`. Earlier phase rows below are historical checkpoint records; superseded root-lock/typecheck/test notes should be interpreted against this current entry.

## 2026-09-13 full Phase 2A–2K implementation audit checkpoint

A cross-phase source/code audit has been completed on the accepted Phase 2K repository. Overall implementation rating: **8.8/10**. `npm run migration:phase2a2k:source:validate` passes. The audit confirms real Expo/React Native ownership and real native product integration through Phase 2K, while also identifying the intentionally stale root dependency lock, missing current native/EAS/device evidence, pending Firebase deployment/provider configuration, secondary native repository parity questions and a stale native consent adapter status.

**Stop boundary:** do not begin Phase 2L until `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md` has been executed far enough to establish a clean/understood dependency, build and runtime state. See `FULL-IMPLEMENTATION-AUDIT-2026-09-13.md` and `evidence/audit/phase2a2k-full-implementation-audit-2026-09-13.json`.

## 2026-09-13 Phase 2K — native AdMob source implementation complete

Phase 2K is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_admob_source_complete`. Native iOS/Android now use AdMob through the shared ads policy; Web/PWA remains AdSense-owned. Real native placements are integrated into Today, History, Insights, Quick Log and Meals and remain suppressed until Marketing/Personalization consent is enabled and the Premium ad-free gate resolves false. Google UMP runs before provider initialization; iOS ATT is contextual rather than requested at startup. Live inventory fails closed unless explicit live App IDs/unit IDs are configured; otherwise Google test IDs are used.

Phase 2K itself changes no Firebase backend resource. The Phase 2J Functions deployment remains pending. Root lock/dependency reconciliation, native builds/device UMP/ATT/ad QA and store privacy verification remain deferred. See `PHASE-2K-NATIVE-ADMOB.md` and `evidence/phase2k/native-admob.json`.


## 2026-09-13 Phase 2J — native analytics, crashes, notifications and consent source implementation complete

Phase 2J is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_observability_notifications_consent_source_complete`. Shared analytics events feed RNFirebase Analytics under the existing consent runtime; Crashlytics owns native diagnostics without becoming a second analytics stream. Native consent uses AsyncStorage plus the existing Firestore preference contract. Expo Notifications implements contextual opt-in local reminders and authenticated transactional account alerts with server-owned token storage/cleanup. No startup permission prompt is introduced.

The Functions source now owns native notification preferences, token registration/unregistration, Expo push delivery and account-deletion token cleanup, so a later tested Firebase Functions deployment is required. Root dependency/lock reconciliation, native builds/device delivery proof and store privacy disclosure verification remain deferred. See `PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md` and `evidence/phase2j/native-observability-notifications-consent.json`.


## Phase 2G native charts source record — 2026-09-13

This historical Phase 2G record proves source integration only. It does not claim dependency-backed/native-device/performance acceptance. Phase 2H and Phase 2I remained preserved; Phase 2J had not started at that checkpoint. Phase 2J and Phase 2K were implemented later and are covered by the current audit entry above.

| Gate | Result | Notes |
| --- | --- | --- |
| `npm run migration:phase2g:source:validate` | PASS | shared chart contract, SVG native renderer, Today/Insights/Projection consumption, gesture/accessibility/reduced-motion source ownership, no Recharts/WebView native path |
| `npm run migration:phase2a2i:source:validate` | PASS | accumulated Phase 2A–2I source chain now includes the resumed Phase 2G without rolling back Phase 2H/2I |
| Phase 2G TS/TSX/JSX syntax-transpile audit | PASS | syntax/transpile only; not dependency-backed strict project typecheck |
| shared web/native chart presentation contract | PASS | Recharts web and SVG native share chart domains/ticks/series/reference metadata; Brain/domain formulas remain unchanged |
| native renderer selection | SOURCE COMPLETE | `react-native-svg` `15.15.4`; runtime performance evidence still open |
| native Today progress rings | SOURCE COMPLETE | real Dashboard macro-card consumer with Reanimated + progressbar accessibility |
| native Insights six chart types | SOURCE COMPLETE | calorie, macro intake, macro split, macro adherence, consistency/adherence and weight analysis |
| native Projection chart | SOURCE COMPLETE | canonical engine baseline/sustainable/adaptive paths + target reference line |
| touch/scrub + accessibility actions | SOURCE COMPLETE | horizontal pan/tap inspection, UI-thread crosshair, React tooltip updates only on index change, adjustable accessibility actions |
| root dependency/lock reconciliation | DEFERRED BY USER | `react-native-svg` is declared; regenerate the intentionally deferred lock from accepted `package.json` later |
| `npm run migration:phase2g:validate` | DEFERRED BY USER | focused chart tests + strict TypeScript require reconciled/installed dependencies |
| clean CNG / iOS / Android / EAS | DEFERRED / PENDING | fresh native binary required for the SVG native dependency; no build pass is claimed |
| real-device performance/scrub/accessibility QA | DEFERRED / PENDING | recent iPhone + lower/mid Android, 1Y/custom range, nested-list gesture, dark/light, reduced motion and VoiceOver/TalkBack remain open |
| Phase 2G Firebase deployment | NOT REQUIRED | Phase 2G changes no Firebase resource; existing earlier backend deployment requirement remains pending separately |

## Phase 2I native RevenueCat billing source record — 2026-09-13

This Phase 2I historical record proves source integration only. It does not claim dependency-backed, store-console, native-device or production-webhook acceptance. Phase 2G was pending at that checkpoint and was later implemented in the Phase 2G record above.

| Gate | Result | Notes |
| --- | --- | --- |
| `npm run migration:phase2i:source:validate` | PASS | RevenueCat RN SDK ownership, Firebase UID identity, exact catalog contract, purchase/restore, Firestore entitlement authority, production Test Store fail-closed behavior, web/native isolation and CNG Android launch mode |
| `npm run migration:phase2a2i:source:validate` | PASS | accepted Phase 2A–2H source chain plus Phase 2I at that checkpoint; Phase 2G was later added to the accumulated source composite |
| RevenueCat catalog source contract | PASS | offering `default`, entitlement `premium`, packages `$rc_monthly`/`$rc_annual`, products `fitmacros_premium_monthly`/`fitmacros_premium_annual` |
| Native durable-entitlement ownership | PASS | purchase/restore refreshes backend Firestore snapshot; UI has no direct durable entitlement write |
| Existing RevenueCat webhook source | PASS | webhook authorization, Firebase UID resolution and Firestore normalization remain present; no Phase 2I Functions rewrite |
| `npm run migration:phase2i:validate` | DEFERRED BY USER | requires reconciled/installed accepted dependency set for focused tests + strict TypeScript |
| clean CNG / iOS / Android / EAS builds | DEFERRED | fresh native binary required for `react-native-purchases` and Android config plugin |
| real App Store / Play purchase and restore | DEFERRED | platform products/keys, sandbox/internal tracks and device accounts not yet proven |
| production RevenueCat webhook end-to-end | DEFERRED | dashboard authorization/configuration, delivery and entitlement propagation must be proven before release |

## Phase 2H native camera/barcode/assisted-entry source record — 2026-09-13

This Phase 2H historical record proves source integration only. It does not claim dependency-backed/native-device acceptance. Phase 2G was pending at that checkpoint and was later implemented in the Phase 2G record above.

| Gate | Result | Notes |
| --- | --- | --- |
| `npm run migration:phase2h:source:validate` | PASS | Expo Camera/CNG ownership, permission/lifecycle behavior, native barcode/photo capture, shared scanner processing, real Quick Log/Meals consumption, native scanner/food-image repositories, authenticated Function transport and browser/native isolation |
| Phase 2H Functions origin/auth source audit | PASS | scanner/image endpoints permit missing Origin only for identified native requests and still require Firebase bearer auth |
| `node --test functions/foodScannerHelpers.test.js` | PASS — 28/28 | scanner normalization/provider request and estimate helper regressions |
| `node --test functions/mealImageHelpers.test.js` | PASS — 5/5 | meal-image validation/path/data-url helpers |
| `node --test functions/submissionSecurityHelpers.test.js` | PASS — 5/5 | browser Origin policy and explicitly enabled originless-native guard |
| `npm run migration:phase2a2h:source:validate` | PASS | accepted Phase 2A–2F source chain plus Phase 2H at that checkpoint; Phase 2G was later resumed and implemented |
| root dependency/lock reconciliation | DEFERRED BY USER | `expo-camera` and `expo-image-manipulator` are declared; regenerate the intentionally deferred lock from accepted `package.json` later |
| `npm run migration:phase2h:validate` | DEFERRED BY USER | focused scanner tests + strict TypeScript require reconciled/installed dependencies |
| clean CNG / iOS / Android / EAS | DEFERRED / PENDING | camera config/native modules require a fresh native binary; no build pass is claimed |
| real-device camera/permission/lifecycle QA | DEFERRED / PENDING | permission denied/settings return, camera unavailable, app bg/fg, rotation, torch/zoom, duplicate suppression, cancellation and accessibility remain open |
| Firebase Functions deployment | REQUIRED LATER, NOT PERFORMED | five scanner/image endpoints changed transport handling; deploy only after Functions validation |
## Phase 2F native animation/touch/haptics source record — 2026-09-13

This record proves source integration only. It does not claim dependency-backed/native-device acceptance.

| Gate | Result | Notes |
| --- | --- | --- |
| `npm run migration:phase2f:source:validate` | PASS | native Reanimated Pressable, active native haptics adapter, product haptic consumers, composer interruption/cancellation, reduced-motion contract, web/native provider isolation |
| `npm run migration:phase2a2f:source:validate` | PASS | accepted Phase 2A–2E corrective source gate plus Phase 2F source regression |
| Phase 2F TypeScript/TSX syntax-transpile audit | PASS | syntax/transpile only; not dependency-backed strict project typecheck |
| Phase 2F evidence/package JSON parse | PASS | machine-readable evidence and package declarations parse |
| high-risk ownership diff | PASS | no Phase 2F change to Brain/domain/stores/data/Functions/app config |
| root `ios/` / `android/` absence | PASS | CNG-generated native roots remain non-source artifacts |
| root dependency/lock reconciliation | DEFERRED BY USER | `expo-haptics` is declared; regenerate the intentionally deferred lock from accepted `package.json` later |
| `npm run migration:phase2f:validate` | DEFERRED BY USER | focused Vitest + strict TypeScript require installed/reconciled dependencies |
| CNG / iOS / Android / EAS / real-device motion-haptics QA | DEFERRED / PENDING | no runtime/device smoothness, haptic, reduced-motion or accessibility pass is claimed |
| Phase 2F Firebase deployment | NOT REQUIRED | Phase 2F changes no Firebase resource; existing corrective Functions deployment remains pending separately |

## Phase 2A–2E native feature-integration corrective source record — 2026-09-12

This record proves source integration, not native/device closure. It supersedes the earlier assumption that existence of Phase 2C–2E infrastructure alone was sufficient evidence of product-level integration.

| Gate | Result | Notes |
| --- | --- | --- |
| `npm run migration:phase2a2e:source:validate` | PASS | real native route owners, active core native repositories, actual Today/History/Quick Log/Meals/Onboarding/Profile integrations, native Function transport, account-state reset, Phase 2A–2E/routing/native-boundary regressions |
| corrective TS/TSX syntax-transpile audit | PASS | syntax/transpile only; not a dependency-backed project typecheck |
| `node --check functions/index.js` | PASS | modified Functions source parses |
| `node --test functions/submissionSecurityHelpers.test.js` | PASS | focused submission security including explicit originless-native guard |
| combined Functions tests | BLOCKED BY DEPENDENCIES | Functions dependencies are not installed in the packaging workspace; `firebase-functions/params` cannot resolve. Run `npm --prefix functions ci` before the authoritative Functions suite. |
| root dependency/lock reconciliation | DEFERRED BY USER | regenerate the intentionally stale root lock from accepted `package.json`; do not roll dependencies backward |
| strict TypeScript + focused Phase 2 tests | DEFERRED BY USER | required at the validation campaign |
| clean CNG / iOS / Android / EAS / device QA | DEFERRED / PENDING | no native-build/device pass is claimed |
| Firebase backend deployment | REQUIRED LATER, NOT PERFORMED | `functions/index.js` changed; deploy only after rules/Functions validation succeeds |

## Phase 2E source/code-audit record — 2026-09-12

The user accepted Phase 2C and Phase 2D for sequencing for now and explicitly authorized full Phase 2E implementation while deferring the larger dependency/native/device validation checkpoint. This record proves source architecture only.

| Gate | Result | Notes |
| --- | --- | --- |
| `node scripts/validate-phase2e-native-lists.mjs` | PASS | FlatList/SectionList owners, workload profiles, one-scroll-owner protected surface, native sticky-section ownership, no FlashList, browser/Capacitor isolation |
| `node scripts/validate-phase2d-native-interactions.mjs` | PASS | Phase 2D keyboard/form/composer scroll ownership remains intact |
| `node scripts/validate-phase2c-native-shell.mjs` | PASS | Phase 2C tab state-retention/navigation source contract remains intact |
| `node scripts/validate-phase2b-native-auth-links.mjs` | PASS | Phase 2B auth/link source seams remain intact; Android Google OAuth fingerprint readiness remains correctly pending |
| `node scripts/validate-phase1h-auth-session.mjs` | PASS | shared auth/session source contract remains intact |
| `node scripts/validate-expo-routing.mjs` | PASS | canonical route architecture remains intact |
| `node scripts/validate-phase1l-native-compile-gate.mjs --source-only` | PASS | native ownership/CNG boundary remains intact; no compile claim made |
| `node scripts/validate-expo-only-forward.mjs` | PASS | Expo-only forward runtime remains intact |
| Phase 2E focused Vitest + strict TypeScript | DEFERRED BY USER | test is authored; run with the later dependency/lock reconciliation tranche |
| high-volume iOS/Android frame-time, memory, sticky-header and scroll-state QA | DEFERRED / PENDING | real-device evidence required; no simulator/source result is relabeled as performance proof |

## Phase 2D source/code-audit record — 2026-09-12

The user explicitly authorized Phase 2D source implementation while deferring dependency-backed/native runtime validation until later substantial progress. This record distinguishes source proof from the still-pending runtime/device evidence.

| Gate | Result | Notes |
| --- | --- | --- |
| `node scripts/validate-phase2d-native-interactions.mjs` | PASS | native interaction provider, keyboard-aware form owner, Input intents, composer gesture/safe-area ownership, platform date/time field, actual native login integration, browser/Capacitor isolation |
| `node scripts/validate-phase2c-native-shell.mjs` | PASS | Phase 2C Stack-over-Tabs/navigation source contract remains intact |
| `node scripts/validate-phase2b-native-auth-links.mjs` | PASS | Phase 2B native auth/link seams remain intact; Android Google OAuth fingerprint readiness remains correctly fail-closed/pending |
| `node scripts/validate-phase1h-auth-session.mjs` | PASS | shared auth/session contract remains intact with the Phase 2D root interaction provider |
| `node scripts/validate-phase1e-design-system.mjs` | PASS | validator reconciled with the approved Phase 2D replacement of provisional native `KeyboardAvoidingView`; shared primitive/accessibility/platform boundaries remain enforced |
| `node scripts/validate-expo-routing.mjs` | PASS | canonical route architecture remains intact |
| `node scripts/validate-phase1l-native-compile-gate.mjs --source-only` | PASS | native CNG/evidence ownership remains intact; no compile claim made |
| `node scripts/validate-expo-only-forward.mjs` | PASS | Expo-only forward runtime remains intact; no Vite/Capacitor restoration |
| Phase 2D Admin Wiki JavaScript syntax check | PASS | changed Wiki content files parse cleanly; durable migration notes remain executable JavaScript data modules |
| Phase 2D focused Vitest + strict TypeScript | DEFERRED BY USER | tests are authored; run after root dependency/lock reconciliation |
| dependency install / lock regeneration | DEFERRED BY USER | accepted `package.json` is authoritative; existing root lock intentionally predates Phase 2B/2D dependencies |
| CNG / iOS / Android / EAS / device interaction QA | DEFERRED / PENDING | no runtime/native/device pass is claimed |

## Phase 2C source/code-audit record — 2026-09-12

The user explicitly deferred dependency-backed/native runtime validation until later substantial progress. This checkpoint records code/source proof only and does not close Phase 2C or any still-open Phase 2A/2B native/external gate.

| Gate | Result | Notes |
| --- | --- | --- |
| `node scripts/validate-phase2c-native-shell.mjs` | PASS | Stack-over-Tabs topology, canonical paths, state-retention configuration, native safe-area/status-bar ownership, auth return intent, unchanged web shell |
| `node scripts/validate-phase2b-native-auth-links.mjs` | PASS | Phase 2B auth/link seams remain intact |
| `node scripts/validate-phase1h-auth-session.mjs` | PASS | shared auth/session contract remains intact with native return-intent specialization |
| `node scripts/validate-phase1i-protected-features.mjs` | PASS | protected feature/web ownership remains intact after invisible `(tabs)` route grouping |
| `node scripts/validate-expo-routing.mjs` | PASS | canonical route set preserved |
| `node scripts/validate-phase1f-routing.mjs` | PASS | 32 static paths + 16 article slugs preserved |
| `node scripts/validate-phase1l-native-compile-gate.mjs --source-only` | PASS | stale exact plugin-string guard reconciled with accepted Phase 2B native plugin expansion |
| Phase 2C Vitest + strict TypeScript | DEFERRED BY USER | `npm run migration:phase2c:validate` retained for later dependency-backed replay |
| CNG / iOS / Android / EAS / device navigation QA | DEFERRED / PENDING | no native runtime claim made |


## Phase 2B source validation record — 2026-09-12

| Gate | Result | Notes |
| --- | --- | --- |
| `node scripts/validate-phase2b-native-auth-links.mjs` | PASS | native auth/link source contracts, CNG ownership, provider isolation, baseline incident files |
| `node scripts/validate-phase1h-auth-session.mjs` | PASS | Phase 1H web/shared session behavior preserved while Phase 2B activates native providers behind approved seams |
| dependency-backed Phase 2B tests/typecheck | PENDING | regenerate `package-lock.json` in StackBlitz from updated `package.json`, then install/run |
| development clean CNG prebuild after new native deps | PENDING THIS DELIVERY | rerun after StackBlitz dependency/lock reconciliation |
| Expo web build after new native deps | PENDING THIS DELIVERY | rerun after StackBlitz dependency/lock reconciliation |
| real iOS/Android build + device QA | EXTERNAL/PENDING | cannot be claimed from source/StackBlitz alone |

The immediately preceding published checkpoint passed `npm ci`, Phase 2A validation including strict TypeScript, development CNG generation and the 100-route Expo web build on 2026-09-11.


## Phase 2A corrective validation record — 2026-09-11

The user-provided StackBlitz baseline for the exact 2026-09-10 Phase 2A ZIP is now the active local/repository evidence:

| Gate | 2026-09-11 baseline | Corrective state |
| --- | --- | --- |
| `npm ci` | PASS | must rerun because dependency declarations/lock changed |
| `npm run migration:phase2a:source:validate` | PASS | **PASS again in the corrective workspace** |
| `npm run expo:variants:validate` | PASS | must rerun after dependency install |
| `npm run expo:typecheck` | FAIL — 10 errors in 8 files | deterministic CSS/navigation/boundary key types corrected; rerun pending |
| `npm run native:doctor` | 17/21 | deterministic Expo patch mismatch corrected in declarations/lock; network/API and `.expo` Git-state findings require retry/check |
| `npm run native:prebuild:development` | PASS | rerun required because Expo patch dependencies changed |
| `npm run web:build` | PASS — 100 static routes | rerun required because Expo patch dependencies changed |

This AI environment cannot complete the network-backed install. `npm ci --offline --ignore-scripts --no-audit --no-fund` accepted the corrected package/lock relationship and then failed with `ENOTCACHED` for `zustand@5.0.14`; that is environment evidence only and is **not** a substitute for the StackBlitz clean install or typecheck. The post-correction gate is therefore:

```text
npm ci
npm run migration:phase2a:validate
npm run native:doctor
npm run native:prebuild:development
npm run web:build
```

In the Git-backed workspace also run:

```text
git ls-files .expo
git check-ignore -v .expo/ .expo/* 2>/dev/null || true
```

Do not begin EAS linkage until aggregate TypeScript passes and no deterministic Doctor/dependency/Git-state finding remains. A Doctor retry may still document explicit Expo API/React Native Directory network failures as external if they reproduce after the deterministic issues are clear.

## Phase 2A validation policy — 2026-09-10

At the 2026-09-10 checkpoint, the Expo-forward web state was accepted for migration sequencing and Phase 2A became active. Repository-side Phase 2A validation is intentionally focused: `npm run migration:phase2a:source:validate` verifies native identities, variants, EAS profiles, runtime/channel policy, CNG ownership and signing-secret boundaries; `npm run migration:phase2a:validate` adds resolved Expo variant configuration plus TypeScript when dependencies are installed. `npm run native:doctor` and clean variant-specific CNG generation are required after installation.

Actual iOS/Android compile, EAS credential/project linkage and device/simulator launch are **external/native-capable evidence**, not source-validator claims. They remain pending until recorded in `evidence/phase2a/native-identity-builds.json`. Historical Phase 1 validation records below remain provenance and must not be interpreted as the current active phase.

## Historical Phase 1 validation records

### 2026-09-08 Phase 1M pre-cutover validation policy

Historical Phase 1A–1M entries below preserve their recorded evidence. The Expo-forward production checkpoint has since been accepted for sequencing and Phase 2A is now active; any still-open Phase 1 hard-exit evidence remains explicitly recorded rather than silently relabeled.

Normal validation remains intentionally small:

```text
npm run migration:phase1m:source:validate
npm run migration:phase1m:test
npm run expo:typecheck
```

`npm run validate`, `npm run ci:validate` and `npm run release:validate` use only the lightweight Phase 1M source/readiness guard plus TypeScript. They do not recursively replay earlier phases, invoke provider-heavy browser suites, build Expo web, run native toolchains or deploy anything.

The focused Phase 1M regression intentionally covers deterministic contracts only: Brain golden scenarios, environment mapping, Firebase schema compatibility, route/article/public content, service-worker policy, auth-session routing, protected-feature registry, billing/ads policy, observability transport and public submission behavior.

Cutover-only evidence remains separate because it depends on the real target environment: one Expo web build, production-like Vercel preview smoke, authenticated safe-account/provider/PWA checks, actual iOS/Android compile/launch viability, rollback rehearsal and explicit production approval. Pending external evidence is reported as pending by the source guard; it is not converted into a false product failure.

The current Phase 1M machine-readable evidence is under `evidence/phase1m/`. `parity-ledger.json` covers 48 static/article routes and 18 integration contracts. `cutover-evidence.json` keeps implementation parity, preview/runtime verification, native hard-exit evidence, explicit approval, production promotion, stable-production verification and legacy retirement as distinct gates.

## 2026-09-08 accepted Phase 1E–1J audit and Phase 1K validation policy

The user accepted the current Phase 1J repository checkpoint after direct Phase 1E–1J code audit plus accumulated implementation evidence. See `PHASE-1E-J-CODE-AUDIT.md`.

Routine validation is now intentionally small and deterministic. `npm run validate` / `npm run migration:phase1k:validate` checks the Phase 1K release-pipeline invariants, release-planner smoke scenarios and strict TypeScript. It does **not** recursively rerun accepted phases, provider-heavy UI suites, Expo export and native prebuild on every change.

Focused normal suites remain phase-local. Broader behavior suites are preserved under explicit `:extended` commands for touched-scope diagnostics and later release/cutover work. Real web export is `npm run web:build`; native diagnostics are `npm run native:doctor` and `npm run native:prebuild:clean`.

Known closure-time harness artifacts — exact marketing-copy matching, stale provider mocks, raw GA bootstrap call-count assumptions, environment-value literals, shared-process Firebase initialization and npm parent-process hangs — are not product failures by themselves. They block only when they demonstrate a real product, architecture, security, compile/build or explicit master-plan requirement failure.

### Phase 1K implementation evidence in the AI environment

- `node scripts/validate-phase1k-release-pipeline.mjs --source-only` — PASS.
- `node scripts/validate-phase1k-release-pipeline.mjs --smoke-only` — PASS.
- `node scripts/validate-phase1k-release-pipeline.mjs` — PASS.
- direct syntax checks for the new/changed Node release/build validators — PASS.
- dependency-backed Vitest/TypeScript/Expo execution is not claimed from this AI environment because the attempted dependency install did not complete. Existing user evidence for TypeScript, Expo static export and isolated native prebuild is carried forward; no production application/dependency code changed in Phase 1K.

## Non-negotiable validation rule

> Native compilation or device validation that cannot be performed in the current environment must be recorded as deferred. It must never be falsely reported as completed.

Every checkpoint records what actually ran, not what a future environment is expected to pass.

## Current Phase 1A disposition — 2026-09-05

**Phase 1A closed; item 4 explicitly waived by the user rather than passed by screenshot evidence.** Exact commit `8b51ec5465b22f3d07060d04f37852649a5cdcd8` was validated in a detached worktree. See `evidence/phase1a/EXACT-BASELINE-VALIDATION.md` for exact commands, timestamps, exits, environment, test counts and failure dispositions. This carry-forward evidence supersedes the earlier item-2 PARTIAL disposition without rerunning suites.

Root/Functions installation, 1345 root tests, 126 Functions tests, equivalent rules payload (43 tests), legacy build/SEO, domain and screen-access checks passed. Composite release/native gates, executable-mode checks, Functions audit, performance budget and generated Capacitor checks retain their explained failures. Blocked nested native checks remain unverified. No source/dependency fixes or native compile/launch are claimed.

The following historical records retain their original provenance. Their earlier source/control closure or pre-route-only interpretation does not supersede the current Phase 1A item 4 obligation.

### Phase 1A item 4 capture-tooling checks — 2026-09-05

- `node --check scripts/capture-phase1a-visual-baseline.mjs`: passed.
- `node scripts/capture-phase1a-visual-baseline.mjs --plan`: passed; printed the approved 20-state matrix and manual-target exception without launching a browser or changing evidence.
- `npm run migration:phase1a:source:validate`: exit 0; frozen Phase 1A evidence, the approved 20-state pending runtime capture manifest, manual-target exception, and phase mapping all validate without claiming formal closure.
- Historical pre-waiver `npm run migration:phase1a:validate`: exit 1 as intended at that time because all 20 runtime captures were pending.
- Historical pre-waiver `npm run migration:phase1a:visual:capture -- --verify`: exit 1 as intended; verified 0/20 runtime captures were present.
- 2026-09-05 user decision: runtime screenshot completion is explicitly waived for Phase 1A. `phase1a-item4-waiver.json` is now the acceptance evidence for item 4; no missing screenshot is relabeled as complete.
- `npm run repo:hygiene:validate`: exit 1 on the existing active-CHANGELOG size guard. The input ZIP already had a 253-line `CHANGELOG.md` against the <=250 guard; this checkpoint adds the required migration entry and does not opportunistically archive unrelated historical changelog content.
- `npm run release:plan -- <15 changed paths>`: exit 0. The generic planner classifies `package.json` as dependency/runtime-impacting because it cannot distinguish script-only edits; actual package dependency/version/lockfile state is unchanged, so no dependency install, Vercel deploy, Capacitor sync, Firebase deploy, EAS build/update, or native rebuild is required for this evidence/tooling checkpoint.
- Direct authenticated screenshot execution was not possible in this AI environment because the available managed browser/runtime cannot provide a legitimate interactive fitmacros session. No credentials, authenticated session, synthetic screenshot, application-code change, native ownership change, or baseline rerun was used to work around that restriction.

The source/evidence validator and formal acceptance gate are now intentionally distinct. A source validation pass is not Phase 1A acceptance.

### Focused documentation checks — 2026-09-05

- Historical pre-tooling `npm run migration:phase1a:validate`: exit 0; at that time it checked only frozen source/control evidence. This result is retained as provenance and no longer represents the current formal gate behavior.
- `git diff --check`: exit 0; no whitespace errors.
- `npm run release:plan -- <all eight changed documentation paths>`: exit 0; documentation-only classification, no deployment, native sync or dependency installation required. The planner's generic full-release recommendation is not run for this documentation-only scope.
- No baseline suites, builds, dependency installations, native commands or screenshot capture were rerun. No validation script was changed.

## Phase 1B closure evidence — 2026-09-07

**Phase 1B accepted; item 4 completed under the explicit user-approved backup-recovery exception.** The accepted recovery record is `evidence/phase1b/native-ownership-backup-exception.json`. Root `ios/` and `android/` are absent from repository source and remain ignored/generated CNG outputs. The exception deliberately does not claim Git tag/branch verification or native compile/launch evidence.

Current source/static checks after ownership transfer:

- `npm run migration:phase1b:source:validate` — PASS; all nine source requirements, including item 4 exception/ownership state, verified.
- `node scripts/validate-expo-foundation.mjs` — PASS.
- `node scripts/validate-expo-routing.mjs` — PASS.
- `node scripts/validate-expo-web-foundation.mjs --source-only` — PASS.
- `node scripts/validate-platform-service-adapters.mjs` — PASS.
- `node scripts/validate-brain-runtime-compatibility.mjs` — PASS; 31 canonical named Brain scenarios verified.
- `node scripts/validate-foundation-integration.mjs` — PASS.
- `node scripts/validate-expo-public-assets.mjs` — PASS; 110 canonical food icons plus required root PWA/SEO assets.
- `npm run deployment:validate` — PASS.
- `npm run release:workflow:validate` — PASS.
- `npm run baseline:validate` — PASS after adding the previously approved canonical `docs/dev-rule/development-workflows.md` to the durable dev-rule allowlist.

Current dependency-backed rerun limitation:

- two clean `npm ci` attempts in the AI environment exceeded the execution window before `node_modules` was produced;
- `npm run migration:phase1b:validate` therefore reached the now-passing Phase 1B source validator but stopped at `expo:variants:validate` because the local Expo dependency tree was unavailable;
- this is recorded as an environment/install limitation, not as a source/config failure and not as a pass.

Accepted carry-forward dependency-backed evidence from 2026-09-04 remains applicable because the 2026-09-07 closure checkpoint did not change dependency versions, `package-lock.json`, `app.config.ts`, `eas.json`, Brain/domain formulas, web foundation, platform adapters or product behavior: focused Brain/runtime 45/45, full Vitest 246/246 files / 1347/1347 tests, TypeScript, lint, Expo static export/web/PWA/SEO validation, isolated CNG/prebuild, legacy Vite build and 29-route SEO validation.

The formal `migration:phase1b:validate` script now maps to the comprehensive deterministic integration gate when dependencies are present. Expo Doctor remains separate because network/service-only failures are not deterministic source evidence.

## Phase 1C–1J current-source audit and Expo environment blocker — 2026-09-08

Current repository audit against master-plan Phase 1C through Phase 1J:

- Phase 1C canonical Brain/domain implementation remains unchanged. Its Phase 1C and earlier Brain/runtime compatibility guards were corrected to inspect only the Phase 1C-owned `src/runtime/brain/**`, `src/runtime/domain/**` and `src/runtime/state/**` layers instead of falsely treating later `src/runtime/auth/**` work as Brain/domain leakage.
- Phase 1D source/data/Firebase/environment validation — PASS.
- Phase 1E design-system source validation — PASS; its complete dependency-backed formal gate was already PASS in the home validation evidence below.
- Phase 1F route/source validation — PASS.
- Phase 1G public web/SEO/PWA source validation — PASS: 17 static public routes + 16 article slugs.
- Phase 1H auth/session source validation — PASS.
- Phase 1I protected-feature source validation — PASS: all 10 controlling groups / 14 authenticated feature routes represented with persistent web-runtime ownership and browser-free native compile shells.
- Phase 1J web-integration source validation — PASS: Paddle, AdSense, Turnstile, GA4, observability and browser-provider isolation.
- `npm run migration:phase1c-j:source:validate` is the current aggregate source audit for these accepted/candidate phases.

The user's next real Phase 1F `npm run expo:web:build` advanced beyond the previous `granola-bar.webp` ENOENT: the recursive public-folder probe passed, Expo Router entered static rendering and 2,345 modules bundled. The current failure is `Cannot read properties of undefined (reading 'VITE_APP_ENV')` from the static-render bundle.

Tracing confirmed that the Phase 1D VITE→EXPO_PUBLIC map existed but was not the active owner for several migrated runtime/provider consumers. The current candidate routes those reads through `src/runtime/config/clientEnvironment.ts`, mirrors each present client-safe Vite value under its Expo alias in `.env`/`.env.development`, preserves server-only environment separation, and rejects direct `import.meta` environment access outside the boundary.

Current corrective evidence: `npm run migration:phase1d:source:validate` PASS; `npm run migration:phase1c-j:source:validate` PASS; isolated no-Vite Node fallback smoke PASS. Dependency-backed Expo export could not be rerun in the AI environment because dependency installation did not complete reliably. No new Phase 1F–1J formal pass is claimed here. The next narrow command remains `npm run expo:web:build` in the dependency-capable source-of-truth environment.

## Deferred Phase 1E–1J home validation rerun — TypeScript fixed, Vitest discovery blocker found

Home evidence after the TypeScript corrective repository:

- `npm run migration:phase1e:validate` — **PASS** end to end: source validator, 2/2 focused files / 8/8 tests, `tsc --noEmit`, Expo public assets and Expo web source validation.
- `npm run migration:phase1j:validate` — **BLOCKED at Phase 1F focused-test discovery**, after the chained Phase 1E gate passed again and Phase 1F source/routing validation passed. Vitest returned `No test files found` for `routeContract.test.ts` and `deepLinkIntent.test.ts` because `vite.config.js` only included `.test.{js,jsx}`.
- This is not recorded as a Phase 1F route/test assertion failure and does not provide evidence for Phase 1G–1J acceptance, because those gates were not reached.
- Corrective action: canonical Vitest discovery now includes `.test.{js,jsx,ts,tsx}` under `src/` and `tests/`; the Phase 1F source validator also guards that requirement.

Formal Phase 1F–1J dependency-backed validation remains pending rerun.

## 1. Validation possible in ordinary AI / office / web-oriented environments

| Validation | Current owner/tool | When required | Evidence expected |
| --- | --- | --- | --- |
| Repository inspection | code/config/docs | Every checkpoint | verified file owners/versions/status |
| Dependency resolution | `npm ci` when dependencies are needed | package changes or dependency-backed validation | successful clean install from lockfile |
| Repository hygiene | `npm run repo:hygiene:validate` | every handoff | pass |
| Deployment workflow guard | `npm run deployment:validate` | release/deployment-related checkpoints | pass |
| Release workflow guard | `npm run release:workflow:validate` | every implementation handoff when practical | pass |
| Production readiness static gate | `npm run production:readiness:validate` | relevant checkpoints | pass or documented blocker |
| Baseline cleanup | `npm run baseline:validate` | legacy/reference changes and migration checkpoints | pass |
| Lint | `npm run lint` | code changes | pass |
| Typography guards | `npm run lint:typography`, `npm run lint:typography:contrast` | UI/style changes | pass |
| Unit/integration tests | `npm run test` | code changes | pass / exact failures |
| Brain scenarios/boundaries | included in test suite; focused runs allowed | Brain/domain/runtime migration and dependents | no output drift unless approved |
| Functions tests | `npm --prefix functions test` | backend changes; baseline when environment supports | pass |
| Firestore emulator tests | `npm run test:rules` | Firestore rules/index-related work | pass before deploy |
| Legacy Vite build | `npm run build` | Phase 1A/legacy changes and until retirement | reproducible build |
| Content/SEO | `npm run content:validate`, `npm run seo:validate` after build | web/public changes | canonical/static-content pass |
| PWA static/runtime | `npm run pwa:runtime`, `pwa:screen-access`, `install:validate`, full `pwa:validate` when dependencies/build available | web/PWA migration | pass |
| Ads | `npm run ads:validate`, `ads:release:validate` | ads/web foundation changes | pass under intended rollout state |
| Observability | `npm run observability:validate` | analytics/observability changes | pass |
| Overlay/sheet contract | `npm run overlay:validate` | composer/overlay work | pass |
| Domain migration guard | `npm run domain:validate` | domain/web host changes | pass |
| Legacy Capacitor validators | `npm run capacitor:validate`, native phase/readiness validators | until Capacitor retirement | pass for reference implementation |
| Release planner | `npm run release:plan -- <files>` | every handoff with known file list | correct deploy/build classification |
| Phase 1L Expo doctor | `npm run native:doctor` | every foundation/infrastructure milestone and meaningful native dependency/config change | pass or documented upstream/tooling blocker |
| Expo web export | `npm run web:build` | web release-output changes and Phase 1M cutover regression | static output + validators |
| Phase 1L native architecture source gate | `npm run migration:phase1l:validate` | every universal/native architecture milestone | direct source/evidence ownership pass; no recursive historical replay |

## 2. Validation requiring the home Mac / native environment

| Validation | Environment | Phase / trigger |
| --- | --- | --- |
| Clean CNG generation/prebuild | Expo/native-capable environment | Phase 1L meaningful native config/dependency changes |
| iOS development compile | macOS/Xcode/CocoaPods | `npm run native:compile:ios` at Phase 1L foundation and native dependency/config changes |
| iOS protected-route launch | Mac/Xcode + booted Simulator | `npm run native:smoke:ios -- /today` at Phase 1L feature milestones |
| Physical iPhone QA | real device | Phase 2 critical flows/release |
| Android development compile | Android SDK/JDK | `npm run native:compile:android` at Phase 1L foundation and native dependency/config changes |
| Android protected-route launch | Android SDK/adb + running emulator/device | `npm run native:smoke:android -- /today` at Phase 1L feature milestones |
| Physical Android QA | real device | Phase 2 critical flows/release |
| Native keyboard/focus | simulator + physical device | composers/forms Phase 2 |
| Native gestures/sheets | simulator + physical device | composer/navigation Phase 2 |
| Haptics | physical device | Phase 2 interaction polish |
| Native camera/barcode | physical device | Phase 2 assisted entry |
| RevenueCat native purchase/restore | Test Store/sandbox/TestFlight/Play internal as applicable | Phase 2 billing |
| Native deep links/universal/app links | simulator/device + hosted association files | Phase 2 auth/links |
| Notifications | device + provider/backend config | Phase 2 notifications |
| VoiceOver/TalkBack | physical/simulator accessibility tooling | Phase 2 release gate |
| Dynamic text/font scaling | iOS/Android | Phase 2 release gate |
| Performance/frame profiling | representative iPhone/Android hardware | Phase 2 |
| EAS Build | EAS | foundation/release checkpoints when authorized |
| TestFlight / Play internal | store distribution | Phase 2 release |

## Phase 1L current native compile-gate evidence — 2026-09-08

Phase 1L deliberately separates lightweight architecture validation from native-capable evidence. The normal gate does not recursively replay historical tests or attempt Xcode/Gradle inside StackBlitz.

Current evidence state:

- Phase 1L source/evidence guard: run from the delivered repository and record in `evidence/phase1l/native-compile-gate.json`;
- isolated clean CNG generation: **PASS** from user-provided 2026-09-08 `npm run expo:native:prebuild:validate` evidence;
- Expo Doctor: pending current milestone run; an upstream/network/tooling blocker may be recorded without being mislabeled as a product defect;
- iOS development compile: pending Workflow 2/native-capable Mac evidence;
- Android development compile: pending Android SDK/JDK evidence;
- iOS/Android `/today` launch smoke: pending installed development-build simulator/emulator evidence.

Passing source or CNG generation never substitutes for Xcode/Gradle compilation or route-launch proof. Native visual polish remains outside the Phase 1L gate.

## 2A. Phase 1A closure reconciliation — 2026-09-04

The controlling Phase 1A requirements were re-audited after the repository phase-numbering error was discovered. This closure pass does not rewrite historical test evidence or pretend ZIP-only artifacts contain Git history.

Added/verified closure evidence:

- immutable original legacy archive SHA-256: `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`;
- critical baseline file fingerprints in `evidence/phase1a/BASELINE-MANIFEST.md`;
- 45-route contract remains 29 indexable public + 5 public utility/noindex + 11 protected/noindex;
- 31 unique Brain/domain expected scenario contracts materialized in `evidence/phase1a/brain-domain-golden-baseline.json`;
- canonical 117-file Brain tree fingerprint is identical between the immutable legacy archive and current repository when the later engine-owned runtime-parity test is excluded;
- six checksum-pinned public/static screenshot references captured directly from immutable legacy prerendered HTML at 390×844, 430×932, 768×1024 and 1440×900;
- authenticated/protected visual capture was explicitly waived by the user for Phase 1A closure on 2026-09-05; the 20-state matrix remains preserved and incomplete rather than being falsely marked passed;
- Git recovery tag/branch/commit proof remains an explicit external gate because the archive/handoff ZIPs contain no `.git`;
- current carry-forward regression evidence remains the accepted 2026-09-04 45/45 focused Brain/runtime, 246/246 files / 1347/1347 full tests, TypeScript, lint, Expo export/CNG, legacy Vite build and 29-route SEO result.

`npm run migration:phase1a:source:validate` validates the checksum-pinned source/control evidence, preserved runtime capture plan, explicit item-4 waiver, and corrected master-plan phase mapping. `npm run migration:phase1a:validate` is the formal acceptance gate and now passes only when the waiver record is present and truthful or the runtime set is genuinely complete; it never treats missing screenshots as completed evidence.

## 3. Phase 1A run record — 2026-09-03

### Environment

- Node: `v22.16.0`
- npm: `10.9.2`
- Uploaded repository has no `.git` metadata.
- No Expo/RN dependencies exist by design.

### Passed

- `npm run repo:hygiene:validate`
- `npm run deployment:validate`
- `npm run release:workflow:validate`
- `npm run production:readiness:validate`
- `npm run baseline:validate`
- `npm run capacitor:validate`
- `npm run native:validate`
- `npm run domain:validate`
- `npm run content:validate`
- `npm run ads:validate`
- `npm run ads:release:validate`
- `npm run observability:validate`
- `npm run pwa:runtime`
- `npm run pwa:screen-access`
- `npm run install:validate`
- `npm run overlay:validate`
- `npm run release:plan -- <documentation files>` — docs-only classification: no Firebase deploy, no Vercel deploy, no Capacitor sync, no dependency install.

### Repository inventory evidence

- Verified baseline contracts are recorded in `BASELINE-INVENTORY.md`.
- Existing 31 Brain scenario definitions were located and preserved; executable output regeneration is deferred with the test suite.
- At the original 2026-09-03 run, visual reference screenshot capture was deferred because the application could not be cleanly installed/built in that sandbox. The 2026-09-04 closure pass later captured six public/static archive references; authenticated/protected visuals remain a hard pre-route external gate.

### Dependency install limitation

Clean installs were attempted.

Online `npm ci` did not finish within the sandbox execution window. A follow-up deterministic offline check confirmed the cache is incomplete:

- root offline `npm ci`: failed `ENOTCACHED` for `zustand-5.0.14.tgz`.
- Functions offline `npm ci`: failed `ENOTCACHED` for `yallist-4.0.0.tgz`.

Therefore dependency-backed checks that require a trustworthy complete `node_modules` tree are deferred rather than guessed.

### Deferred dependency-backed checks

- lint and typography lint
- Vitest suite
- Functions test suite
- Firestore emulator suite
- Vite production build / prerendered SEO validation
- full PWA validation if dependent on build output
- full native release composed validation
- release validation

### Performance validator result

`npm run performance:validate` was attempted and exited because `dist/assets` does not exist. This is expected when the build cannot run; the validator explicitly requires `npm run build` first.

### Native validation

No Xcode, Android Studio/Gradle, simulator, device, EAS, TestFlight, or Play validation was performed or claimed.

## Historical Phase 1B Git-runtime compatibility evidence

- Earlier StackBlitz experiments rejected several normal Git options and led to recovery-helper complexity.
- Those experiments are retained only as historical evidence.
- On 2026-09-07 the user explicitly approved the checksum-pinned full legacy archive plus additional full legacy backups as the recovery mechanism for Phase 1B item 4.
- Phase 1B acceptance no longer depends on recreating the earlier Git tag/branch proof; no Git ref is falsely reported as verified by the backup exception.

## 4. Earlier deferred evidence and Phase 1B.1 closure evidence

The user explicitly authorized Phase 1B.1 implementation while Phase 1A environment-limited evidence remained open. That authorization permits the scoped source work; it does not retroactively mark the deferred checks as passed.

The StackBlitz dependency-capable run provided by the user closed the Phase 1B.1 lockfile blocker:

1. `npm install` completed and generated a synchronized Expo-aware lockfile.
2. the legacy `npm run dev` Vite server started successfully.
3. `npm run expo:foundation:validate` reached and passed its source guard.
4. `expo config --type public` parsed the Expo SDK 57 / Router / iOS / Android / Web configuration successfully.
5. `expo install --check` corrected React Native from 0.86.2 to the SDK-compatible 0.86.3 and updated the dependency graph.
6. the user supplied the resulting `package.json` and `package-lock.json`; those files are the dependency source of truth for Phase 1B.2.

The same StackBlitz `expo-doctor` run reported one real Metro-config ESM/CommonJS loader problem, one expected mixed-repository CNG/native-directory warning, and two online-service failures. Phase 1B.2 fixes the Metro config and adds an EAS/CNG upload boundary; a fresh dependency-capable doctor rerun is still required before claiming Doctor clean.

## 5. Phase 1B.1 foundation validation contract

Required office/AI checks for this checkpoint:

- `node scripts/validate-expo-foundation.mjs`
- clean root dependency install from committed lockfile when environment permits
- `npm run expo:config`
- `npm run expo:deps:check`
- `npm run expo:doctor`
- existing legacy validators/tests/build relevant to proving React/Vite/Capacitor remains healthy
- `npm run release:plan -- <actual changed files>`
- package/hygiene validation after generated dependencies are removed from the handoff tree

Native/CNG acceptance is deliberately separate:

- never run `expo prebuild` over the committed Capacitor `ios/`/`android/` directories in this mixed checkpoint.
- clean CNG generation must use an isolated copy/worktree where legacy native folders cannot be overwritten.
- Xcode/Android/EAS compilation remains deferred unless actually run in a native-capable environment.


## 6. Phase 1B.2 routing/platform-shell validation contract

Required checks for this checkpoint:

- `node scripts/validate-expo-foundation.mjs`
- `npm run expo:routing:validate`
- `npm run expo:typecheck` when dependencies are installed
- `npm run expo:config`
- `npm run expo:deps:check`
- `npm run expo:doctor` with network-dependent failures distinguished from source failures
- current Vite lint/tests/build and route/SEO/PWA validators to prove the `src/app` -> `src/legacy-app` namespace relocation did not change production/reference behavior
- `npm run release:plan -- <actual changed files>`

Current AI-environment evidence for Phase 1B.2:

- `node scripts/validate-expo-foundation.mjs` — passed.
- `node scripts/validate-expo-routing.mjs` — passed; verified the standard route root, route groups, canonical static route coverage, dynamic article route shape, no invented `/more`, routing-only imports, and web/native shell boundary.
- syntax-only TypeScript parse check over `src/app/**` and `src/navigation/**` using global `tsc --noCheck` — passed; this checks parser/transpilation syntax only and is not a dependency-backed typecheck.
- repository/static validators passed after the legacy namespace move: `repo:hygiene:validate`, `deployment:validate`, `release:workflow:validate`, `production:readiness:validate`, `baseline:validate`, `capacitor:validate`, `native:validate`, `domain:validate`, `content:validate` (16 articles / 29 indexable routes), `ads:validate`, `ads:release:validate`, `observability:validate`, `pwa:runtime`, `pwa:screen-access`, `install:validate`, and `overlay:validate` (103 checks).
- `release:plan` analyzed the 129 Phase 1B.2 path changes and, as expected from the still-legacy classifier, recommended Vercel deploy and Capacitor sync. Those deploy/sync recommendations are not accepted as authoritative for the isolated migration namespace; no production deploy or Capacitor sync is authorized by this checkpoint.
- a clean `npm ci --ignore-scripts --registry=https://registry.npmjs.org` was attempted but exceeded this environment's 120-second execution window.
- `npm run expo:typecheck` was attempted afterward, but because dependencies were still absent it failed on missing Expo/React Native TypeScript bases/modules and JSX configuration. This is not recorded as a source typecheck failure or pass; it must be rerun after a successful install.
- dependency-backed `expo:config`, `expo:deps:check`, `expo:doctor`, Vite lint/tests/build, and full release checks remain subject to a dependency-capable environment and must not be reported as passed for the post-Phase-1B.2 edit until run.

Native/device validation remains deferred. Phase 1B.2 does not authorize production EAS, App Store, Play, Firebase, or Vercel deployment.


## 7. Phase 1B.3 web/PWA/SEO validation contract

Required source-level checks:

- `node scripts/validate-expo-foundation.mjs`
- `npm run expo:routing:validate`
- `npm run expo:web:source:validate`
- current repository/deployment/release/PWA/content/ads/observability structural validators
- syntax/type validation for touched Expo TypeScript where dependencies permit

Required dependency-backed web proof before the Phase 1B.3 web foundation is treated as export-validated:

1. successful clean root install from the committed lockfile;
2. `npm run expo:web:build`;
3. generated `dist/` contains the required root public assets and `/_expo/static/`;
4. every required static/public/protected route emits the expected HTML path;
5. public route title/description/canonical/robots values match the current contract;
6. utility and protected routes remain noindex;
7. all 16 verified article slugs export;
8. exported service worker is build-stamped and passes the Expo-output PWA checks;
9. `npm run expo:doctor` / dependency checks are rerun in an environment with reliable Expo/registry network access.

Current AI-environment evidence for Phase 1B.3:

- Expo foundation source validator — passed.
- Expo routing validator — passed.
- Expo web/PWA/SEO source validator — passed.
- syntax-only TypeScript parse over touched TS/TSX — passed; this is not a dependency-backed typecheck.
- existing structural validators passed: repository hygiene, deployment/release workflow, production readiness, baseline cleanup, Capacitor/native readiness, domain, public content (16 articles / 29 indexable routes), ads/runtime release, observability, PWA runtime/screen access/install, and overlay contract (103 checks).
- online `npm ci` attempts did not finish within the execution window; deterministic offline install failed because required Expo packages were not cached.
- therefore `expo:web:build`, generated-HTML validation, Expo Doctor, dependency-backed typecheck, Vite lint/tests/build and full release validation are **deferred, not passed**.

Native compilation/device validation is not required for the Phase 1B.3 web foundation and remains deferred. No EAS, Firebase, or Vercel production deployment is authorized by this checkpoint.

## 8. Phase 1B.4 platform-service adapter validation contract

Required source-level checks:

- `npm run expo:adapters:validate`
- `node scripts/validate-expo-foundation.mjs`
- `npm run expo:routing:validate`
- `npm run expo:web:source:validate`
- repository/deployment/release/PWA/content/ads/observability structural validators
- syntax/type validation for new `src/platform/**` and `src/data/**` TypeScript when dependencies permit

The adapter validator must prove:

1. every approved service has paired `.web.ts` and `.native.ts` boundaries plus a shared contract;
2. shared contracts contain no provider runtime imports or browser/native branching;
3. web auth/data/Paddle/GA4/AdSense/consent/camera adapters delegate to verified existing owners rather than reimplementing product behavior;
4. native adapters do not import Capacitor, Firebase JS web runtime, Paddle, AdSense, GA4 browser runtime, or browser camera/ZXing owners;
5. React Native Firebase, RevenueCat React Native, Expo Camera, AsyncStorage/SecureStore, Expo Haptics, Expo Notifications, and AdMob remain uninstalled until explicitly authorized;
6. the native link adapter may use `expo-linking` because that dependency already belongs to the approved Expo foundation;
7. `src/app/**`, `src/features/**`, `src/stores/**`, `src/core/**`, and `src/domain/**` do not consume the new adapters during this adapter-only checkpoint.

Current AI-environment dependency evidence for Phase 1B.4:

- a clean online `npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org` was attempted and exceeded the 180-second execution window; no generated `node_modules` tree is included in the handoff.
- the dependency graph itself was not changed by Phase 1B.4, and the synchronized `package-lock.json` remains byte-for-byte unchanged from the approved Phase 1B.3 checkpoint.

Dependency-backed checks remain required when a complete install is available:

- `npm run expo:typecheck`
- `npm run expo:doctor`
- `npm run expo:web:build` (also closes the still-open Phase 1B.3 static-export evidence)
- current Vite lint/tests/build and applicable release validation

No native provider functionality may be claimed from source structure alone. Xcode/Android/EAS/device validation remains deferred unless it is actually performed.


## 9. Phase 1B.5 Brain/domain/runtime compatibility validation contract

Required source-level checks for this checkpoint:

- `npm run expo:brain:validate`
- `node scripts/validate-expo-foundation.mjs`
- `npm run expo:routing:validate`
- `npm run expo:web:source:validate`
- `npm run expo:adapters:validate`
- existing repository/deployment/release/PWA/content/ads/observability structural validators
- syntax/type validation for new `src/runtime/**` TypeScript when dependencies permit

The Brain/runtime validator must prove:

1. the canonical `src/core/engine/**` public runtime remains the only Brain calculation owner and the universal runtime delegates to it instead of copying formulas;
2. `src/runtime/**` contains no React UI, Zustand store, Firebase/provider SDK, browser global, or native SDK ownership;
3. `src/domain/indexPublic.js` is a public barrel over the existing canonical domain modules rather than a second product-rule implementation;
4. the legacy `src/stores/coreEngine.selectors.js` keeps its existing consumer API while delegating the pure engine-output builder to the universal runtime;
5. domain code imported by the universal runtime does not directly assume browser-only storage/cookie/media globals;
6. the existing 31 named Brain scenarios remain present and the universal runtime parity test exercises their engine steps against the canonical public runtime;
7. no product feature/Expo route is migrated to the new runtime in this compatibility-only checkpoint.

Final corrected Phase 1B.5 evidence:

- StackBlitz `npm ci` completed from the committed lockfile.
- `npm run expo:foundation:validate` passed through routing, web source, platform adapters, Brain/runtime source, Expo config, and dependency compatibility.
- `npm run expo:brain:test` passed 10/10 files and 45/45 tests.
- `npm run expo:typecheck` passed.
- `npm run lint` completed without an error.
- `npm run test` passed 246/246 files and 1347/1347 tests.
- `npm run build` passed, including 29-route prerender and SEO validation.
- Expo Doctor had no local config/Metro/package failure; its remaining two failures were explicit online fetch/server failures.
- Expo web export reached asset-copy work but the StackBlitz workspace was missing one binary public icon. That issue is now owned by the Phase 1B.6 asset/export gate, not by the Brain/runtime checkpoint.

Phase 1B.5 is accepted.

No native Brain implementation exists separately, so Xcode/Android/EAS/device validation is not a formula-parity substitute. Native runtime compilation remains deferred until an authorized native-capable gate actually runs it.


## 10. Phase 1B.6 foundation integration validation contract

Required deterministic/source checks:

- `npm run expo:integration:source:validate`
- `npm run expo:assets:validate`
- all Phase 1B.1–1B.5 source validators through `npm run expo:foundation:validate`

Required dependency-backed integration evidence:

- `npm run expo:brain:test`
- `npm run expo:typecheck`
- `npm run expo:web:build`
- `npm run expo:native:prebuild:validate`
- `npm run lint`
- `npm run test`
- `npm run build`

The convenience composition is:

```bash
npm run expo:integration:gate
```

Expo Doctor remains separately recorded because it includes non-deterministic online checks:

```bash
npm run expo:doctor
```

Acceptance rule for Doctor: local package/config/Metro findings must be fixed. A failure may be classified as external only when Doctor explicitly reports an Expo API or React Native Directory network/server failure and all deterministic local gates pass.

Final Phase 1B.6 dependency-backed acceptance evidence:

- source/integration and exact 110-icon public-asset validation passed;
- the complete Phase 1B.1–1B.5 foundation/config/dependency chain passed and Expo dependencies were reported up to date;
- focused Brain/runtime tests passed 45/45 and `tsc --noEmit` passed;
- Expo static export completed with 100 static route outputs and generated web/PWA/SEO validation passed;
- isolated CNG/prebuild passed without modifying committed Capacitor native projects;
- lint passed;
- full Vitest passed 246/246 files and 1347/1347 tests;
- the legacy Vite production build passed, prerendered 29 public routes, and passed 29-route SEO validation;
- Expo Doctor separately reached 18/21: two failures were explicit external-service/network checks, while the `.expo` warning is recorded as StackBlitz workspace Git/generated-state drift because canonical `.gitignore` already contains `.expo/`, repository hygiene enforces it, and the accepted handoff contains no `.expo`.

Native boundary:

- `expo:native:prebuild:validate` is clean **generation**, not compilation.
- it uses a temporary workspace; after Phase 1B ownership transfer the generated root `ios/` / `android/` remain disposable/ignored CNG outputs rather than repository source.
- Xcode, Gradle, simulators, devices, and EAS remain home/native-capable evidence.

## 11. Real master-plan Phase 1B candidate — 2026-09-04

The nine-item Phase 1B ledger is owned by `PHASE-1B-FOUNDATION.md`; historical internal `1B.1`–`1B.6` sections above remain regression evidence only.

Repository-side validation completed in the AI handoff environment:

- `npm run migration:phase1b:source:validate` — passed for items 1–3 and 5–9; item 4 reported the expected external Git/native-ownership blocker.
- `npm run migration:phase1b:validate` — intentionally exited with status 2 at item 4 before dependency-backed work, proving the formal gate cannot falsely accept a ZIP-only checkout while legacy native roots remain.
- First GitHub-backed StackBlitz recovery attempt: `migration:phase1b:git:find-baseline` reached the real repository but StackBlitz reported `git: 'rev-list' is not a git command`; this is a tool-runtime compatibility finding, not a baseline mismatch. The helper was corrected to identify commits from `git log` and compare precomputed Git blob IDs through `git rev-parse`, while the verifier no longer depends on `git show`/`git ls-remote`.
- `node scripts/validate-expo-foundation.mjs` — passed after variant/Node/CNG source-contract updates.
- `node scripts/validate-foundation-integration.mjs` — passed; no unauthorized product feature migration was detected.
- `node scripts/validate-platform-service-adapters.mjs` — passed.
- `npm run migration:phase1a:validate` — passed, preserving the frozen baseline evidence.
- syntax checks for the new/changed Phase 1B validators — passed.
- `package-lock.json` remains unchanged because Phase 1B adds no dependency versions.

That 2026-09-04 candidate record is historical. Phase 1B later closed on 2026-09-07 under the explicit backup-recovery native-ownership exception documented near the top of this matrix. The current AI environment again could not complete `npm ci`; accepted dependency-backed foundation evidence is carried forward only because dependency/config/product owners were unchanged by the closure checkpoint. Expo Doctor remains a separate network-sensitive diagnostic, with local project findings blocking and explicit external service failures documented separately.


## 12. Phase 1C Brain/domain contracts validation contract — 2026-09-07

Master-plan Phase 1C acceptance requires all seven section 6.3 requirements to be true at once. The repository now exposes three focused commands:

```bash
npm run migration:phase1c:source:validate
npm run migration:phase1c:test
npm run migration:phase1c:validate
```

`migration:phase1c:source:validate` proves source ownership and evidence invariants without requiring dependency installation:

1. canonical Brain/domain implementation remains under `src/core/engine/**` + `src/domain/**` and stays JavaScript under `allowJs: true` / `checkJs: false`;
2. the universal Brain runtime delegates only through `core/engine/publicRuntime` and the domain runtime re-exports `domain/indexPublic`;
3. explicit public types exist for profile, target provenance/macros, daily history, weight history, program phases, date ranges, Brain inputs and stable top-level Brain output;
4. the Phase 1A frozen scenario fixture hash remains unchanged and exactly 31 unique scenarios remain;
5. target-provenance, historical-target, observed-TDEE, strategy-review/cooldown and conflict-suppression Brain v2 hardening scenarios remain present;
6. Today/Insights/Projection consumer boundary tests remain present and constrain consumers to approved public engine surfaces;
7. `src/runtime/**` remains free of UI/store/provider/browser/native SDK ownership.

`migration:phase1c:test` runs the canonical `src/core/engine`, `src/domain`, universal `src/runtime` tests plus the relevant Brain/consumer architecture boundaries. Equivalent-input output drift is a blocker; tests/baselines must not be weakened to hide drift.

`migration:phase1c:validate` composes the source contract, focused regression suite and repository `expo:typecheck` (`tsc --noEmit`). This is the **formal Phase 1C acceptance command**.

Current AI-environment evidence:

- `npm run migration:phase1c:source:validate` — PASS;
- isolated TypeScript compilation of non-test `src/runtime/**` using the container's TypeScript compiler — PASS;
- canonical Brain tree and domain tree deterministic hashes were identical before/after the Phase 1C implementation change;
- `npm ci` timed out twice in this AI environment, so current `vitest` and repository `expo:typecheck` results are not claimed.

Acceptance state: **ACCEPTED — 2026-09-07**. Workflow 1 StackBlitz ran `npm run migration:phase1c:validate`: source validation passed; 56/56 test files and 404/404 tests passed; `tsc --noEmit` passed with no errors. Phase 1D is authorized.


## 13. Phase 1D data/Firebase/environment validation contract — 2026-09-07

Phase 1D exposes three focused commands:

```bash
npm run migration:phase1d:source:validate
npm run migration:phase1d:test
npm run migration:phase1d:validate
```

`migration:phase1d:source:validate` proves the seven section 6.4 source contracts:

1. provider-neutral auth/data service interfaces cover current profile/onboarding/daily log/history/template/target/entitlement/Brain-memory/weight/image/quota/submission/scanner/account/admin owners;
2. web data/auth delegates to existing Firebase JS repositories and preserves emulator ownership in `src/lib/firebase/client.js`;
3. native data/auth entry points are browser/Capacitor-free, expose non-null compile-safe shells, fail closed, and record React Native Firebase as the intended provider family without falsely claiming live provider activation;
4. shared Functions endpoint contracts remain exported from `functions/index.js`, and no privileged/server implementation moves into client data/UI;
5. client-safe VITE names have explicit EXPO_PUBLIC mappings;
6. Functions environment/server-only key families remain separate and are not promoted to EXPO_PUBLIC;
7. focused import tests exist for web/native data, native auth and environment mapping.

`migration:phase1d:test` runs the new import/environment tests plus existing Firebase schema/security/server-contract and public-submission tests. Firestore emulator/rules deployment tests are not required because Phase 1D changes no rules/indexes/backend behavior.

`migration:phase1d:validate` composes source validation, platform service adapter validation, focused regression/import tests and `tsc --noEmit`.

Acceptance state: **ACCEPTED — 2026-09-07**. Workflow 1 StackBlitz ran `npm run migration:phase1d:validate` after the candidate ZIP was produced:

- Phase 1D data/Firebase/environment source validation — PASS;
- platform service adapter validation — PASS;
- focused tests — **8/8 files, 30/30 tests passed**;
- `tsc --noEmit` — PASS.

The focused run included `clientEnvironment`, web/native `firebaseDataService`, native auth, Firebase schema/security/daily-log server-contract, and public-submission API tests. No Firebase deploy was required. Phase 1E is authorized.


## 14. Phase 1E universal design-system/UI-primitive validation contract — 2026-09-07

Phase 1E exposes:

```bash
npm run migration:phase1e:source:validate
npm run migration:phase1e:test
npm run migration:phase1e:validate
```

`migration:phase1e:source:validate` checks the controlling section 6.5 presentation contracts:

1. typed color/typography/spacing/radius/shadow/motion/breakpoint tokens exist and key approved values are cross-checked against the legacy CSS token source;
2. one public universal primitive barrel exposes Pressable, Text, Button, Card, Input, Select/picker, feedback/loading, icon, badge, row, section, toast and overlay interfaces;
3. universal/native primitive source uses React Native `StyleSheet` and is guarded against React DOM, Firebase JS, Capacitor, browser globals and CSS-module leakage;
4. macro color semantics and current light/dark roles remain explicit;
5. picker/input specialization is platform-correct: semantic browser `<select>` on web, React Native presentation in universal/native source, and `inputMode` remains available to native/mobile inputs;
6. ComposerContent is shared while web/native ComposerShell presentation is split, and legacy BottomComposer remains present as the production/reference implementation;
7. accessibility defaults are present for role/state, labels/hints, minimum touch targets, live feedback and modal semantics.

`migration:phase1e:test` is deliberately focused on pure token/theme/primitive contracts so Phase 1E does not require migrating production screens merely to test the foundation.

`migration:phase1e:validate` composes the Phase 1E source validator, focused tests, repository `expo:typecheck` and the existing Expo web source-safety validator. This is the **formal Workflow 1 Phase 1E acceptance command**.

Current AI-environment evidence:

- `node scripts/validate-phase1e-design-system.mjs` — **PASS**;
- TypeScript syntax transpile of all **29** new Phase 1E `.ts`/`.tsx` files using the available global compiler — **PASS**;
- `npm ci` did not complete within the execution window; therefore local Vitest, repository `tsc --noEmit` and Expo dependency-backed validation are **not claimed**.

Acceptance state: **user-accepted for sequencing / formal Workflow 1 gate deferred**. The user explicitly authorized Phase 1F on 2026-09-07 without claiming that `npm run migration:phase1e:validate` had passed. That command remains required and is chained by the Phase 1F formal gate.


## 15. Phase 1F Expo Router/web route architecture validation contract — 2026-09-07

Phase 1F exposes:

```bash
npm run migration:phase1f:source:validate
npm run migration:phase1f:test
npm run migration:phase1f:validate
```

`migration:phase1f:source:validate` checks the controlling section 6.6 route contracts and then runs the existing Expo route-root guard. It verifies:

1. 32 static runtime route definitions cover the verified public/auth/onboarding/protected/context path surface without exposing Expo route-group names;
2. indexable public and public/auth/protected noindex sets match the legacy manifest, while verified runtime-only `/feedback` and `/install-app` remain protected/noindex and `/more` is not invented as a route;
3. every route remains in the correct `(public)`, `(auth)`, `(onboarding)` or `(protected)` group; the authorized Phase 1G public renderer may replace only `(public)` placeholders while auth/onboarding/protected routes remain routing-only placeholders until their controlling phases;
4. `/articles/[slug]` exports `generateStaticParams` from the existing article registry (16 current slugs);
5. `+html.tsx` owns global web head/PWA tags but does not emit one global canonical or unconditionally initialize AdSense/GA before Phase 1J consent/provider work;
6. web/native route shells remain decoupled through platform files, with native safe-area ownership and native PWA bootstrap no-op;
7. path-level deep-link intent is platform/provider-neutral and resolves through the universal route contract for later Phase 2 link binding.

`migration:phase1f:test` covers the typed route contract and deep-link intent without importing React, browser globals or native providers.

`migration:phase1f:validate` intentionally starts with `migration:phase1e:validate`, then runs Phase 1F source checks/tests, repository TypeScript, and `expo:web:build`. The web build provides real static-export evidence for route HTML, noindex/canonical behavior and article static-param output while reusing the existing Expo SEO/PWA validators.

Current AI-environment evidence:

- `npm run migration:phase1f:source:validate` — **PASS**;
- Phase 1F route source validation — **PASS: 32 static paths + 16 article slugs**;
- existing `npm run expo:routing:validate` — **PASS**.

Acceptance state: **user-accepted for sequencing / dependency-backed formal gate deferred**. After reviewing the delivered Phase 1F implementation and confirming all seven items were delivered, the user explicitly authorized Phase 1G on 2026-09-07. The formal command remains `npm run migration:phase1f:validate`; Phase 1G's formal gate chains it. No passing dependency-backed Phase 1F or native compile/device result is fabricated.

## 16. Phase 1G public website / SEO / PWA validation contract — 2026-09-07

Phase 1G exposes:

```bash
npm run migration:phase1g:source:validate
npm run migration:phase1g:test
npm run migration:phase1g:validate
```

`migration:phase1g:source:validate` verifies the controlling section 6.7 public-web contracts without depending on a generated `dist/` tree:

1. all 17 verified static `(public)` routes render through the migrated public surface instead of `RoutePlaceholder`, while auth/onboarding/protected route groups remain outside Phase 1G;
2. all 16 known article slugs still come from the canonical article registry and `/articles/[slug]` retains `generateStaticParams`;
3. public rendering reuses current fitmacros content/navigation/CSS owners rather than redesigning or copying SEO/provider logic into route files;
4. route SEO continues through the verified metadata bridge with canonical/robots behavior, and no later auth/Turnstile/Firebase/Paddle/AdSense/analytics provider runtime leaks into the public renderer;
5. `/ads.txt`, `/robots.txt`, `/sitemap.xml`, manifest, icons, offline shell and service worker remain stable root-owned assets;
6. `vercel.expo-preview.json` preserves the current security/X-Robots header baseline plus the Firebase auth-helper rewrite while `vercel.json` remains production-owned by the live Vite application;
7. the service worker recognizes Expo `/_expo/static/` and legacy `/assets/`, preserves network-only provider paths, bounded runtime caching, content-type safety, explicit waiting-worker activation and controlled offline fallback, with no forced registration reload loop;
8. the full-mode validator inspects exported public/article HTML for meaningful crawlable route content before hydration and verifies the required PWA/SEO assets remain at `dist/` root.

`migration:phase1g:test` retains current public content/article/SEO/PWA regression suites. `migration:phase1g:validate` intentionally starts with `migration:phase1f:validate`, then runs the Phase 1G source/test/type gates, a real Expo static web export, post-export Phase 1G HTML/root-asset validation and the existing PWA validator. Because the Phase 1F formal gate itself starts with Phase 1E, this **one Workflow 1 command settles the deferred Phase 1E, Phase 1F and Phase 1G dependency-backed evidence in order**.

Current AI-environment evidence:

- `node scripts/validate-phase1g-public-web.mjs --source-only` — **PASS: 17 static public routes + 16 article slugs**;
- `npm run migration:phase1f:source:validate` — **PASS: 32 static runtime paths + 16 article slugs**;
- `npm run expo:routing:validate` — **PASS** with the authorized Phase 1G public boundary;
- `npm run expo:web:source:validate` — **PASS**, including 110 canonical food icons and root PWA/SEO source assets;
- `npm run expo:integration:source:validate` — **PASS**;
- TypeScript syntax transpile of the touched Phase 1G TS/TSX source using the available compiler — **PASS**;
- dependency-backed Vitest, repository `tsc --noEmit`, real Expo static export and installed-PWA/device evidence are **not claimed** from this AI environment.

Acceptance state: **user-accepted for sequencing / dependency-backed formal gate deferred**. The formal Workflow 1 command remains `npm run migration:phase1g:validate`; later approved phases do not turn that deferred command into a pass. React/Vite remains the production/reference web/PWA implementation.



## 17. Phase 1H authentication/session validation contract — 2026-09-07

Phase 1H exposes:

- `npm run migration:phase1h:source:validate` — verifies shared session ownership, current web provider delegation, login migration, onboarding/protected route guards, text-free loader semantics, public chrome auth awareness, browser/native import separation, fail-closed native auth and Phase 2 provider deferral;
- `npm run migration:phase1h:test` — focused session model, login presentation, Firebase Auth/provider, auth store, loader-transition and native-auth compile-shell regressions;
- `npm run migration:phase1h:validate` — intentionally starts with the deferred Phase 1G formal gate (which chains Phase 1F and Phase 1E), then runs Phase 1H source validation, focused tests and repository TypeScript.

Current AI-environment evidence:

- `npm run migration:phase1h:source:validate` — **PASS**;
- Phase 1G/1F/source/web/adapters regression validators inside that source gate — **PASS**;
- dependency-backed Vitest/full `tsc --noEmit`/Expo export are not claimed until the formal Workflow 1 command is actually run;
- simulator/device/Xcode/Gradle/EAS native auth validation is not claimed.

Acceptance state: **user-accepted for sequencing / formal Workflow 1 gate deferred**. Phase 1G and Phase 1H deferred formal gates still have to be recorded; later approved phases do not rewrite them as passes.


## 18. Phase 1I protected-feature migration validation contract — 2026-09-07

Phase 1I exposes:

```bash
npm run migration:phase1i:source:validate
npm run migration:phase1i:test
npm run migration:phase1i:validate
```

`migration:phase1i:source:validate` verifies the controlling section 6.9 feature sequence without changing product behavior:

1. all 14 onboarding/protected Expo route entries use the approved universal authenticated feature boundary and preserve canonical paths;
2. all ten controlling feature groups have explicit ownership in the Phase 1I registry;
3. persistent `(protected)` and `(onboarding)` `.web` layouts own one authenticated runtime bridge so sibling route changes do not repeatedly remount app bootstrap/warmup;
4. web parity reuses the exact current `AuthenticatedShell`/`AppShell` and existing feature owners rather than creating second feature implementations;
5. canonical tab/path and authenticated More-context contracts are reused and `/more` is not invented;
6. onboarding completion feeds the shared Phase 1H session gate from the live profile-store snapshot;
7. current auto-log reconciliation/Premium gating, Paddle billing UI ownership and barcode/meal scanner web launch points remain present;
8. native route surfaces remain React Native/Expo-only and reject browser globals, Firebase JS, Capacitor, the legacy web runtime and web PWA imports;
9. earlier routing/foundation validators are widened only for the explicitly approved Phase 1I boundary, not arbitrary feature imports.

`migration:phase1i:test` focuses on the new registry/route-navigation contracts plus the existing feature tests for onboarding/profile, Today, History, Quick Log, Meals, Insights, Projection, Premium, More/install help, scanners, Admin and Wiki.

`migration:phase1i:validate` intentionally starts with `migration:phase1h:validate`, then runs Phase 1I source checks, focused tests, repository TypeScript, Expo static web export and isolated CNG/prebuild validation. CNG/prebuild success is **not** actual iOS/Android compile or launch evidence.

Current delivery-environment evidence:

- `npm run migration:phase1i:source:validate` — **PASS**;
- chained Phase 1H/1G/1F source checks — **PASS**;
- `npm run expo:routing:validate` — **PASS**;
- `npm run expo:adapters:validate` — **PASS**;
- `npm run expo:integration:source:validate` — **PASS** after evolving the historical foundation guard only for the approved Phase 1I boundary;
- `npm run pwa:validate` — **PASS**;
- changed/new Phase 1I TypeScript syntax transpile — **PASS**;
- changed JavaScript validator syntax/package JSON parse — **PASS**.

The delivery environment has no repository `node_modules`, so Vitest, repository `tsc --noEmit`, real Expo web export and dependency-backed CNG execution are not claimed here. No Xcode, Gradle, simulator, device or EAS compile/launch evidence was produced.

Acceptance state: **user-accepted for sequencing; formal dependency-backed + actual native compile/launch evidence deferred**. The user explicitly authorized Phase 1J without claiming that the Phase 1I dependency-backed/native evidence had passed.


## 19. Phase 1J web-only integrations validation contract — 2026-09-07

Phase 1J exposes:

```bash
npm run migration:phase1j:source:validate
npm run migration:phase1j:test
npm run migration:phase1j:validate
```

`migration:phase1j:source:validate` verifies all six controlling section 6.10 requirements and chains the earlier Phase 1I source/adapters/integration guards. It verifies:

1. Paddle checkout/portal remains web-only behind `BillingService.web`, while current price/environment/Functions entitlement owners remain unchanged and the native billing adapter contains no Paddle browser provider;
2. AdSense provider/runtime methods are accessed through `AdsService.web` plus explicit `AdPlacement.web` / native no-op rendering, with existing ADS, consent, host and Premium/ad-free gates retained;
3. Cloudflare Turnstile is isolated behind a web bot-protection adapter, native is a no-op, and Expo `/contact` renders the existing provider-backed Contact form without changing the Functions submission/security contract;
4. GA4 startup is explicit/idempotent through `AnalyticsService.web`, event publication remains driven by the shared event catalog and `canTrackAnalytics()`, and `+html.tsx` does not inject unconditional GA/AdSense runtime scripts;
5. browser Sentry is isolated behind `ObservabilityService.web`; shared observability transport reaches it only through a provider-neutral configured sink and uses the same `runtimeConfig.app.env` / `runtimeConfig.app.version` identity;
6. `webIntegrationRuntime.web.ts` is the browser-provider composition owner used by Expo web and the still-live Vite bootstrap, while native/universal paths reject Paddle, AdSense, GA, Turnstile, Sentry and browser-global leakage.

`migration:phase1j:test` focuses on current Paddle/billing, ads/runtime guards, analytics/consent initialization, provider-neutral observability transport, Turnstile/public submission and related regressions.

`migration:phase1j:validate` intentionally starts with `migration:phase1i:validate`, which itself chains the deferred Phase 1E → 1F → 1G → 1H gates. It then runs Phase 1J source checks, focused tests, repository TypeScript, Expo web static export and PWA validation. This is the one dependency-backed command requested after this session's final implementation checkpoint; actual iOS/Android compile/launch evidence remains separate where required by the broader Phase 1 native gate.

Current AI-environment evidence:

- `npm run migration:phase1j:source:validate` — **PASS** after evolving the historical Phase 1G Contact validator to accept the explicitly authorized Phase 1J live form while still rejecting direct provider mechanics;
- chained Phase 1I/1H/1G/1F source checks — **PASS**;
- `npm run expo:adapters:validate` — **PASS** including bot-protection/observability web/native boundaries;
- `npm run expo:integration:source:validate` — **PASS**;
- dependency-backed Vitest, repository `tsc --noEmit`, real Expo web export and final PWA build validation are not claimed until the formal command runs in the user's dependency-backed environment.

Acceptance state: **implementation candidate complete; formal Phase 1J dependency-backed validation deferred**. Phase 1J is the final implementation phase authorized for this session. Stop before Phase 1K; after validation, prepare the requested continuation handoff.

## 20. Deferred Phase 1E–1J validation attempt and corrective hardening — 2026-09-07

Home/dependency-backed validation was attempted from the Phase 1J candidate. The first real blocker is the shared repository TypeScript gate inside Phase 1E, not six independent phase failures.

Observed run evidence:

- `npm ci` — **PASS**; 942 packages installed. The React Native Worklets peer-resolution warning and npm audit findings were warnings only and are not changed in this corrective scope.
- `npm run migration:phase1e:source:validate` — **PASS**.
- `npm run migration:phase1e:test` — **PASS: 2/2 files, 8/8 tests**.
- `npm run expo:typecheck` — **FAIL: 60 errors / 15 files**.
- Phase 1F, 1G, 1H, 1I and 1J formal commands were invoked afterward but each stopped at the same chained Phase 1E `expo:typecheck`; no later phase-specific dependency-backed result is inferred from those repetitions.

The corrective candidate is intentionally type-contract-only and behavior-preserving. It fixes:

1. impossible `PropsWithChildren<Record<string, never>>` declaration shims for platform-resolved auth wrappers;
2. React Native 0.86 `StyleSheet.absoluteFill` typing and nullable `Pressable.disabled`;
3. missing semantic `spacingTokens.page` using the already-approved 24px spacing value and canonical `systemBackground` consumers;
4. explicit `.d.ts` migration shims for stable legacy JavaScript public/auth/UI components consumed by strict TSX, preventing default-`null`/empty-array inference from collapsing props to `null`, `undefined`, or `never`;
5. typed legacy protected-route map indexing;
6. removal of the no-longer-supported empty `CenteredLoader.message` prop;
7. safe narrowing of the native auth service implementation while preserving fail-closed Phase 2 provider deferral;
8. explicit public article section compatibility typing.

Corrective source evidence available in the AI environment:

- `npm run migration:phase1j:source:validate` — **PASS**, including Phase 1I → 1H → 1G → 1F source regressions, Expo route/adapters and foundation-integration source checks.
- A full repository `tsc --noEmit` cannot be claimed in the AI environment because its dependency install did not complete; the home dependency-backed rerun is authoritative.

Rerun order after deploying the corrective repository:

```bash
npm run migration:phase1e:validate
npm run migration:phase1j:validate
```

The second command intentionally chains the remaining Phase 1F → 1J gates. Stop and report the first new failure rather than repeatedly invoking every later command after an earlier chained gate fails.

## 21. Home validation progress — Phase 1E passed; Phase 1F Expo export blocker corrected — 2026-09-07

The next home rerun established materially stronger dependency-backed evidence:

- dependency restoration with `npm install --prefer-offline --no-audit --no-fund` — **PASS** after an earlier `npm ci` network fetch failure had left `node_modules` incomplete;
- `npm run expo:typecheck` — **PASS**;
- chained `npm run migration:phase1e:validate` — **PASS end to end**, including source validation, 2/2 files / 8/8 focused tests, strict TypeScript and Expo web source validation;
- Phase 1F source/routing validation — **PASS**;
- Phase 1F focused tests — **PASS: 2/2 files, 8/8 tests**; this confirms the `.test.ts/.tsx` discovery correction works;
- Phase 1F repository TypeScript — **PASS**;
- Phase 1F Expo static web export — **FAIL** at module resolution because Expo/Metro cannot resolve the Vite-specific import `../../assets/profile-avatars/fitmacros-runner-001.svg?url` reachable through `AuthenticatedFeatureRuntime.web`.

Corrective action in the current candidate:

1. remove all 15 profile-avatar `?url` imports and reuse the already-existing, byte-identical `public/avatars/*.svg` URLs;
2. explicitly pin the Expo SDK 57 companion dependency pair `react-native-reanimated` 4.5.1 + `react-native-worklets` 0.10.1 instead of allowing npm to resolve the incompatible peer-only 4.6.0 + 0.12.1 pair;
3. scope `xcode`'s transitive deprecated `uuid@7.0.3` to `uuid@11.1.1` through npm `overrides`, retaining CommonJS compatibility for the current `xcode` consumer;
4. guard the avatar boundary in the Phase 1I source validator and the dependency/lockfile contract in the Phase 1J source validator.

Acceptance state after this evidence: **Phase 1E formal dependency-backed gate passed. Phase 1F formal gate remains pending rerun of its Expo web export and remaining chained checks. Phase 1G–1J formal gates remain pending and must not be inferred as passed.**

Next dependency-backed command after installing the corrected lockfile:

```bash
npm run migration:phase1j:validate
```

Run the chained command once and stop on the first remaining real blocker. Do not independently rerun every later phase after an upstream failure.

## 22. Home validation progress — public copy passed; Expo client-environment blocker corrected — 2026-09-08

The user's latest installed Workflow 1 run produced the following real evidence:

- `npm install --prefer-offline --no-audit --no-fund` — **PASS / up to date**;
- `npm run expo:web:build` prerequisites (`content:validate`, `seo:generate`, `expo:web:source:validate`) — **PASS**;
- public-asset integrity + recursive public-folder copyability — **PASS**, including all 110 canonical food icons;
- Expo Router static-render startup — reached successfully;
- server bundle — **2,345 modules bundled**;
- static render — **FAIL** on `Cannot read properties of undefined (reading 'VITE_APP_ENV')`.

Root cause: the Phase 1D client environment contract was declarative but not yet the active runtime owner. `runtimeConfig.js` and other migrated web/runtime providers still read Vite `import.meta.env` directly. Expo's static renderer does not provide that Vite environment object.

Corrective candidate:

1. make `readClientEnvironment()` the shared Vite/Expo client environment owner;
2. keep existing Vite keys for the live legacy runtime and mirror present client-safe values to mapped `EXPO_PUBLIC_*` aliases;
3. route Firebase runtime config/test-mode detection, Paddle, Turnstile, AdSense/QA, resilient-read dev logging, PWA production detection, RevenueCat config and admin billing health through the shared boundary;
4. reject direct `import.meta` environment access elsewhere in `src/**` and verify Vite/Expo alias parity without printing values;
5. preserve Functions/server-only environment separation.

AI/source evidence after the correction:

- `npm run migration:phase1d:source:validate` — **PASS**;
- `npm run migration:phase1c-j:source:validate` — **PASS**;
- standalone TypeScript compile of `clientEnvironment.ts` with the available global compiler — **PASS**;
- isolated Node static-render-style fallback smoke with no Vite `import.meta.env` — **PASS**.

The next command remains:

```bash
npm run expo:web:build
```

Only after that passes should the full chain run:

```bash
npm run migration:phase1j:validate
```

Stop on the first new failure. Phase 1K remains out of scope.



## 23. Home validation progress — Expo export succeeds; static noindex placement corrected — 2026-09-08

Real StackBlitz evidence from the current source-of-truth candidate:

- `npm run expo:web:build` passed public content validation, SEO generation, Expo web/source/public-asset validation and the 110-icon recursive copyability probe;
- Expo Node/static bundle completed, Expo web bundle completed, **100 static routes** were generated, `dist/` was written, and the service worker was stamped;
- the post-export validator then failed exactly 12 metadata assertions: `/login` lacked its utility `noindex` directive and the 11 canonical protected routes lacked `noindex, nofollow, noarchive`;
- a subsequent `npm run migration:phase1j:validate` was not hung: it passed Phase 1E formally, passed Phase 1F source/routing validation, passed **8/8** Phase 1F focused tests and TypeScript, reran Expo export quickly, and stopped at the same 12 post-export assertions.

Root cause: route metadata was correctly defined but mounted behind `AuthRouteBoundary`. Static auth state is `restoring`, so the boundary's loader prevented gated `RouteSeo` instances from rendering. The corrective candidate moves `/login` metadata into the auth route layout, protected path-aware metadata into the protected web layout, and onboarding fallback noindex into its web layout, all before the respective auth gates. The gated login/protected feature runtimes no longer own duplicate route metadata. Phase 1F/1H/1I source validators enforce the ordering and the aggregate Phase 1C–1J source audit passes.

Current acceptance state: **Phase 1E formally passed; Phase 1F–1J still pending dependency-backed completion.** Next narrow command: `npm run expo:web:build`. If it passes, run `npm run migration:phase1j:validate`. Do not start Phase 1K.

## 24. Phase 1M production cutover correction — 2026-09-09

User-provided final pre-cutover evidence:

- `npm run migration:phase1m:source:validate` — **PASS**;
- focused Phase 1M regression — **13/13 files, 92/92 tests PASS**;
- `npm run expo:typecheck` — **PASS**;
- `npm run web:build` — **PASS**, including Expo static export of 100 routes and post-export SEO/PWA validation;
- `npm run migration:phase1m:rehearse` — **PASS**, exact legacy Vercel bytes restored.

The user then explicitly approved direct production cutover. The first GitHub→Vercel deployment failed before Expo export because `validate-public-content.mjs` still required the legacy Vite `/home.html`, explicit article `.html` rewrites and SPA fallback. This was a validator/deployment-ownership defect, not an Expo application failure; Vercel retained the previous Ready production deployment.

Corrective repository behavior:

1. active `vercel.json` is the reviewed Expo `web:build`/`dist` configuration;
2. exact pre-cutover config is preserved as `vercel.legacy.json` for rollback;
3. public-content, Phase 1K/1M/foundation/release validators are deployment-aware and no longer require Vite rewrites after cutover approval;
4. production public-content and web smoke validators check semantic static HTML/noindex/security behavior rather than Vite-specific shell markers;
5. the Expo build bridges only allowlisted client-safe `VITE_*` values to missing `EXPO_PUBLIC_*` aliases so existing Vercel client configuration can survive the transition without exposing server secrets;
6. separate preview deployment was explicitly waived by the user; live production smoke and stability remain pending.

Do not rerun historical recursive phase chains. After Vercel reports the corrected deployment Ready, run only the short live production smoke and representative authenticated browser checks. Legacy retirement remains blocked until production is stable.

## 2026-09-13 — native validation infrastructure corrective matrix update

| Gate | Current result | Evidence / next action |
| --- | --- | --- |
| Clean root install after Expo patch alignment | PASS | Workflow 1 `npm ci` installed 972 packages. |
| Strict TypeScript | PASS | `npm run expo:typecheck` returned 0 errors. |
| Expo dependency compatibility | PASS for direct SDK packages | `npx expo install --check` reports `Dependencies are up to date`. |
| Expo Doctor | PARTIAL / understood | 17/21; two online checks failed from network responses, `.expo/` warning conflicts with Git evidence, nested CLI `57.0.23` mismatch corrected in this checkpoint and awaits replay. |
| Isolated development CNG prebuild | BLOCKED -> corrective implemented | First replay failed because temporary validation copy omitted `plugins/`; validator now copies local config plugins. Replay required. |
| Root generated native projects | PASS | `ios/` and `android/` remain absent under CNG ownership. |
| Phase 2L | BLOCKED | Continue post-Phase-2K validation before any new migration phase. |

## 2026-09-13 — Android scheme / RevenueCat compatibility matrix update

| Gate | Current result | Evidence / next action |
| --- | --- | --- |
| Clean root install / Expo dependency alignment | PASS | `npm ci` and `expo install --check` are green after SDK 57 / nested CLI reconciliation. |
| Expo Doctor local dependency check | PASS | Nested `@expo/cli` mismatch is resolved; remaining Doctor findings are `.expo` false-positive vs Git evidence plus two external network checks. |
| Isolated development CNG generation | PASS before scheme hardening | iOS/Android generated successfully with `app.fitmacros.app.dev`; root native directories remained absent. |
| Android RevenueCat launch mode | CORRECTIVE IMPLEMENTED | Existing CNG plugin keeps `MainActivity` on `singleTop` per RevenueCat purchase-resume guidance. |
| Android custom URI scheme | CORRECTIVE IMPLEMENTED / REPLAY REQUIRED | Same plugin now adds `VIEW` + `DEFAULT` + `BROWSABLE` filter for the configured fitmacros scheme; prebuild validator now rejects missing scheme or missing `singleTop`. |
| Phase 2L | BLOCKED | Complete corrected CNG replay and remaining native/device/provider gates first. |

## 2026-09-14 — Phase 2 final source-completion validation

| Gate | Result | Evidence / interpretation |
| --- | --- | --- |
| Phase 2M E2E source guard | PASS | `.maestro/phase2m/**` covers signed-out auth entry and authenticated navigation/Profile-account/integration smoke without credentials or an auth bypass. |
| Aggregate Phase 2A–2M source validation | PASS | `npm run migration:phase2a2m:source:validate`. |
| Clean dependency install in AI container | BLOCKED | npm registry tarball resolution returned `EAI_AGAIN`; incomplete `node_modules` removed. |
| Strict TypeScript + dependency-backed app tests | DEFERRED — Workflow 2 | Requires successful current dependency install. |
| Current CNG + iOS/Android compile/install/launch | DEFERRED — Workflow 2 | Must be refreshed after `expo-image-picker`; historical Stage 6 compile evidence is not reused as current proof. |
| Maestro runtime | DEFERRED — Workflow 2 | Repository flow source is present; execution requires installed development builds and a persisted test-account session for authenticated flows. |
| Real-device/accessibility/provider/store/backend/internal testing | DEFERRED / external | Recorded individually in `evidence/phase2m/release-gate.json`. |
| Phase 2M executable release gate | OPEN / expected non-zero | Gate correctly refuses PASS while 17 required rows remain blocked/deferred. |

