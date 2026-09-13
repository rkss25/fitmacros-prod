# Phase 2A–2E corrective — native feature integration

Date: 2026-09-12

Status: `source_implementation_complete_runtime_validation_deferred`

## Purpose

This corrective pass closes the gap identified by the post-Phase-2E code audit: Phase 2C–2E had established correct native navigation, interaction, and list infrastructure, but the protected native route bodies were still largely migration compile surfaces rather than the actual fitmacros product. The user explicitly approved a native-first correction before Phase 2F.

This pass does **not** rename or reorder the master-plan phases. It integrates the already-approved Phase 2A–2E foundation into real native feature routes while preserving all formal/deferred validation gates.

## Native product integration now present

The native route tree now renders real React Native feature owners for:

- Onboarding
- Profile
- Today
- History
- Quick Log
- Meals
- Insights
- Projection Simulator
- Premium
- Notifications
- Feedback
- Install App
- Admin / Wiki native utility handoff surfaces

Core routes no longer use `AuthenticatedFeatureRouteScreen` as their active product implementation.

### Phase 2C integration

Expo Router remains navigation authority. The existing native Stack-over-Tabs architecture is preserved, but its primary and secondary destinations now contain actual native feature surfaces rather than migration status cards.

### Phase 2D integration

The Phase 2D primitives are now consumed by product flows:

- Onboarding and Profile use the shared native form system and `DateTimeField`.
- History adjustments use `ComposerShell` and native inputs.
- Quick Log uses `ComposerShell` for real daily-log mutations.
- Meals uses native create/edit/log/auto-log forms and `DateTimeField` where a custom schedule time is required.

The web `BottomComposer` remains web-owned and unchanged.

### Phase 2E integration

The Phase 2E list architecture is now used by real datasets:

- Today uses `VirtualizedLogList` for real daily-log entries.
- History uses `VirtualizedHistoryList` / one `SectionList` for grouped days and entries.
- Quick Log uses native virtualized list ownership.
- Meals uses the shared native virtualized screen owner.

FlashList remains absent because the master plan requires measured benefit before adopting it.

## Native data ownership

`firebaseDataService.native.ts` now activates the core native repositories required by the integrated feature routes instead of returning pending placeholders for those domains.

Native implementations are provided for:

- profile
- onboarding records
- targets
- daily logs / History
- templates / meals
- billing entitlement observation
- weight logs
- program phases
- auto-log synchronization
- authenticated feedback submission
- welcome-email request

These implementations use React Native Firebase and existing server contracts. They do not import the browser Firebase JS SDK, DOM APIs, localStorage, Capacitor, or WebViews.

Specialized later-phase repositories that are not required by this corrective pass remain isolated behind their existing pending boundaries rather than being guessed or pulled forward.

## Authenticated native Function transport

The integration audit exposed a real cross-platform transport issue: native HTTPS requests do not carry a browser `Origin` header, while several authenticated Functions had browser-origin enforcement before authentication.

The Functions boundary now allows a missing Origin **only for explicitly opted-in authenticated native contracts**. Browser requests that do provide an Origin still pass through the existing allowlist. Firebase bearer authentication remains mandatory for the protected daily-log, template, auto-log, welcome-email, and native feedback paths.

Native feedback uses an authenticated Firebase bearer-token path because browser Turnstile is not a valid native-app primitive. Browser feedback retains its existing Origin + Turnstile policy. Payload validation and durable rate limiting remain in force.

Because `functions/index.js` changed, this corrective pass requires a Firebase Functions/backend deployment **after** the dependency-backed Functions/rules validation gate succeeds. No deployment is claimed in this source checkpoint.

## Native account lifecycle

`NativeProductRuntime` now clears user-scoped shared Zustand state at the authenticated native runtime boundary before hydrating the active Firebase UID. This prevents Profile, Target, Templates, Daily Log, Weight, Program Phase, or Billing state cached for one account from being reused after sign-out or account switch.

The auth-session contract also exposes `refreshProfile()` on both native and web implementations so onboarding/profile writes can refresh the authoritative route-gating profile without introducing a platform-specific navigation state machine.

## Shared business/domain preservation

This correction intentionally reuses existing shared stores, domain sanitizers, Brain/view-model/controller boundaries, and server-owned mutation contracts.

It does not duplicate fitmacros calculations into native UI, does not move privileged Firebase behavior into clients, and does not restore Vite, Capacitor, `src/legacy-app`, the retired `activeTab` bridge, generated native roots, or WebView core UI.

Insights uses the existing shared highlight/trend models. Final native chart rendering still belongs to Phase 2G. Projection Simulator consumes the shared projection controller/Brain. RevenueCat purchase flow, native scanner/camera, native analytics/notifications, and AdMob remain in their controlling later phases.

## Source audit performed

The following dependency-free composite passed in the delivery workspace:

```bash
npm run migration:phase2a2e:source:validate
```

That composite includes the corrective integration guard plus the existing Phase 2A, 2B, 2C, 2D, 2E, Expo routing, and Phase 1L source validators.

Additional source checks performed:

- corrective TypeScript/TSX syntax-transpile audit — PASS
- `node --check functions/index.js` — PASS
- focused `functions/submissionSecurityHelpers.test.js` — PASS
- combined Functions test attempt — dependency-blocked because Functions dependencies were intentionally not installed in the packaging workspace; `firebase-functions/params` could not resolve

Dependency-backed TypeScript, Vitest, Expo dependency checks/Doctor, CNG, native builds, EAS, real-device feature QA, and performance/accessibility validation remain intentionally deferred. They are not represented as passed.

## Deployment / build disposition

- Vercel deployment performed: **No**.
- Firebase deployment performed: **No**.
- Firebase Functions/backend deployment required before native flows rely on the changed transport behavior: **Yes**.
- New corrective-pass npm/native dependency: **No**. The already-known root lockfile reconciliation from Phase 2B/2D remains pending.
- New native binary required because of this corrective source pass alone: **No additional native package was added**, but the accumulated Phase 2D native dependency changes still require a fresh development binary before device validation.
- Phase 2F started: **No**.

## Formal gates still open

All previously deferred Phase 2A/2B signing/provider/native/EAS/device evidence remains open. Phase 2C–2E dependency/runtime/device/performance evidence also remains open. This corrective pass advances implementation completeness; it does not convert deferred evidence into passes.
