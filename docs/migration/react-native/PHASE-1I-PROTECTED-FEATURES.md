# Phase 1I — Protected feature migration sequence

## Corrective supersession — 2026-09-10

The earlier Phase 1I `.web` compatibility bridge through `AuthenticatedFeatureRuntime.web.tsx` → `AuthenticatedShell` → `AppShell` is **retired** from the forward repository. Expo Router protected route files now directly own web feature entry points through `AuthenticatedSessionRuntime.web.tsx` and `AuthenticatedWebShell.web.tsx`; canonical navigation is Expo Router-owned. Any bridge description below is historical evidence, not current architecture.

Phase 1I is still not fully complete: the existing protected web feature bodies are mostly DOM/CSS `.web` implementations and native protected routes still use generic compile surfaces. The remaining corrective Phase 1I work is to migrate those presentations to shared RN/RNW ownership in the original master-plan feature order without redesigning behavior.


Date: 2026-09-07
Status: implementation candidate complete; dependency-backed web validation and actual native compile/launch evidence pending
Source baseline: `fitmacros-p1h.zip`
Source SHA-256: `e1afc4631d9baa638691341011dc422424df15bf0226234dd17240a2b9968984`

> **Current checkpoint disposition — 2026-09-08:** Phase 1E–1J are accepted at the user-approved audited checkpoint. Any older text below describing recursive/chained validation, deferred acceptance, or a requirement to rerun already-proven prerequisite phases is retained only as historical evidence. Current validation is phase-local and proportional; `docs/migration/react-native/VALIDATION-MATRIX.md` and `PHASE-1E-J-CODE-AUDIT.md` record the controlling policy/evidence.

## Sequencing disposition

The user explicitly accepted Phase 1H for migration sequencing on 2026-09-07 and authorized Phase 1I. The formal dependency-backed Phase 1E, Phase 1F, Phase 1G and Phase 1H gates remain deferred and must still be run/recorded. This Phase 1I candidate does not rewrite any deferred command as passing evidence.

Phase 1I is web-parity-first. The existing React/Vite protected feature owners remain the exact behavioral/visual reference and are reused behind a web-only migration bridge. Native routes are browser-free React Native compile surfaces in this candidate; actual iOS/Android compile/launch evidence is still required before formal Phase 1I acceptance. Phase 2 remains responsible for native navigation, sheets, keyboard, gestures, charts, camera and provider-specific polish.

## Controlling master-plan ledger

| # | Phase 1I requirement | Candidate implementation/evidence |
| --- | --- | --- |
| 1 | Onboarding + Profile fundamentals | Expo `/onboarding` and `/profile` enter the shared authenticated feature boundary. Web reuses `OnboardingFlowScreen.jsx` and `ProfileScreen.jsx` through the persistent `AuthenticatedShell`/`AppShell` runtime. `AuthSessionProvider.web.tsx` now consumes the live profile-store snapshot so onboarding completion immediately updates the shared route gate instead of remaining pinned to auth-bootstrap data. Native routes remain browser-free compile surfaces pending actual native build evidence. |
| 2 | Today / daily logging | Expo `/today` resolves into the existing `DashboardScreen.jsx` through the current `AppShell`, preserving current daily-log stores, targets, shared rows, guidance and feedback behavior on web. The native route compiles against React Native primitives only; device/build proof remains pending. |
| 3 | History | Expo `/history` reuses the existing `HistoryScreen.jsx` web owner and its current range/query/delete/cache behavior. Native route source remains browser-free/compile-safe pending native build evidence. |
| 4 | Quick Log | Expo `/quick-log` reuses `QuickLogScreen.jsx`, preserving its current fast-entry/composer/logging behavior and assisted-entry launch points on web. Native route source remains browser-free/compile-safe pending native build evidence. |
| 5 | Meals/templates + auto-log | Expo `/meals` reuses `FoodLibraryScreen.jsx` and the existing template-store mutation/reconciliation owners. `syncMyAutoLogNow` and Premium auto-log gating remain in their current owners; no auto-log business logic was duplicated or moved into UI. |
| 6 | Insights + Projection | Expo `/insights` and `/projection-simulator` reuse `InsightsScreen.jsx` and `ProjectionSimulatorScreen.jsx`, preserving the canonical Brain/view-model boundaries and current chart meaning on web. Native chart selection/polish remains Phase 2. |
| 7 | Premium / billing UI | Expo `/premium` reuses `PremiumPlansScreen.jsx`, including the current billing runtime policy and Paddle web owner. RevenueCat/native purchase completion remains outside this Phase 1 web-parity bridge and is not initialized in native source. |
| 8 | Notifications, More/settings, account lifecycle | Expo `/notifications` reuses `NotificationsScreen.jsx`; the authenticated `MoreOverlay`/`MoreScreen` behavior remains mounted in the existing `AppShell`; authenticated More-context paths continue resolving through the current `AUTHENTICATED_MORE_PATH_BY_SCREEN`; delete-account/install/support/status/etc. behavior remains under the current owners. |
| 9 | Assisted entry/scanner web behavior | Quick Log and Meals retain `BarcodeScannerComposer.jsx` and `MealScannerComposer.jsx` web launch points and existing browser scanner behavior. Native camera/scanner implementation remains Phase 2 as required by the master plan. |
| 10 | Admin + Wiki + remaining protected utilities | Expo `/admin` and `/wiki` reuse `AdminScreen.jsx` and `FitmacrosWikiScreen.jsx`; current authorization/content behavior remains the web reference. Low-frequency protected/context utilities continue through the same authenticated runtime rather than being omitted. |

## Architecture

### Persistent web runtime bridge

`src/app/(protected)/_layout.web.tsx` and `src/app/(onboarding)/_layout.web.tsx` own one persistent `AuthenticatedFeatureRuntime.web` instance per route group. This is intentional: sibling protected route changes must not remount app bootstrap/warmup on every tab URL change.

`AuthenticatedFeatureRuntime.web.tsx` reuses the current production/reference runtime owners:

- `AuthenticatedShell`
- `AppShell`
- `useAppBootstrap`
- `useSessionDataWarmup`
- account-deletion guard/recovery
- network/runtime fallback
- shared feedback layer
- protected runtime state/content while route SEO/noindex metadata is owned by the enclosing web route-group layout

The bridge is `.web`-only. It does not make legacy DOM/Capacitor implementation a native dependency and does not move business logic into Expo route files.

### Route synchronization

`protectedRouteNavigation.ts` and `useLegacyProtectedRouteSync.web.ts` translate between canonical Expo paths and the existing tested tab/More-context state by reusing `appRouteByTab`, `getAppTabForPath` and `AUTHENTICATED_MORE_PATH_BY_SCREEN`. `/more` is still not invented as a canonical route.

### Native Phase 1 boundary

`AuthenticatedFeatureRouteScreen.tsx` is the browser-free universal React Native compile surface used by the non-web Phase 1I route entries. It deliberately does not import the legacy web runtime, Firebase JS SDK, Capacitor, browser globals or web PWA code. This is **not** a native feature-parity claim. Actual iOS/Android build/launch evidence is required before formal Phase 1I acceptance, and Phase 2 completes native-quality feature presentation/interactions.

## Deliberate non-changes / deferrals

- No Brain/domain formula or public Brain boundary changed.
- No Firestore schema/rules/index, Firebase Functions contract or server-owned mutation changed.
- No Paddle/RevenueCat entitlement contract changed; Phase 1I only restores the existing web Premium UI owner.
- No AdSense/consent/GA4/Turnstile integration hardening was pulled forward; those remain Phase 1J.
- No native Firebase/provider activation, native camera implementation, native billing purchase flow, native chart selection, native sheet/keyboard/gesture hardening or store release work was pulled forward.
- No production Vercel ownership change or React/Vite retirement occurred.
- No generated root `ios/` or `android/` directories were committed.

## Validation

AI/source evidence completed in the delivery environment:

```text
npm run migration:phase1i:source:validate
PASS
```

The source chain verifies all ten feature groups, 14 authenticated feature routes, persistent web runtime ownership, exact legacy/reference web owners, authenticated More-context parity, auto-log/Paddle/scanner preservation, the onboarding/profile session handoff, Expo routing boundaries and browser-free native compile surfaces.

Additional source/runtime-static checks performed for this candidate are recorded in `VALIDATION-MATRIX.md`. The delivery environment does not contain the repository dependency tree, so focused Vitest, repository `tsc --noEmit`, real Expo web export and CNG/native build execution are not claimed.

Formal dependency-backed command:

```text
npm run migration:phase1i:validate
```

That command intentionally settles the deferred Phase 1E → 1F → 1G → 1H validation chain before Phase 1I source/tests/typecheck/web export/CNG validation. **Actual iOS and Android compile/launch evidence remains a separate required native acceptance proof and cannot be inferred from CNG/prebuild source validation.**

## Stop boundary

Stop before Phase 1J. Phase 1J web-only provider integrations are not authorized by this Phase 1I candidate.

## Static-export protected SEO hardening — 2026-09-08

The real Expo export proved that protected route metadata cannot live inside `AuthenticatedFeatureRuntime.web.tsx`: during static rendering `AuthRouteBoundary` is still restoring the session and returns its loader before the runtime child mounts. The protected web route-group layout now resolves the current canonical pathname and renders `RouteSeo` before the protected auth gate. The onboarding web layout similarly preserves fallback noindex metadata before its onboarding gate. `AuthenticatedFeatureRuntime.web.tsx` continues to own protected application bootstrap/state/content, but no longer duplicates route metadata behind the gate.

This changes metadata placement only. Protected auth redirects, onboarding resolution, existing feature behavior and persistent authenticated runtime ownership are unchanged. Phase 1I source validation now guards the new separation.
