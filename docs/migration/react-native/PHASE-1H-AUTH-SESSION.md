# Phase 1H — Authentication/session migration

Date: 2026-09-07
Status: implementation/source validation complete; dependency-backed focused rerun pending only for repaired test-harness mocks
Source baseline: `fitmacros-p1g.zip`
Source SHA-256: `3ba1463b5bcc4bbc864f8b5364fb21026eda454b84faacc0b6f00523edf46cb3`

> **Current checkpoint disposition — 2026-09-08:** Phase 1E–1J are accepted at the user-approved audited checkpoint. Any older text below describing recursive/chained validation, deferred acceptance, or a requirement to rerun already-proven prerequisite phases is retained only as historical evidence. Current validation is phase-local and proportional; `docs/migration/react-native/VALIDATION-MATRIX.md` and `PHASE-1E-J-CODE-AUDIT.md` record the controlling policy/evidence.

## Sequencing disposition

The user explicitly accepted Phase 1G for migration sequencing on 2026-09-07 and authorized Phase 1H. After reviewing the Phase 1H delivery, the user explicitly accepted Phase 1H for migration sequencing and authorized Phase 1I. The dependency-backed Phase 1E, Phase 1F, Phase 1G and Phase 1H gates remain deferred and must still be run/recorded; no deferred command is represented as a pass.

## 2026-09-08 focused-test harness correction

The user's Phase 1H run passed source validation and executed 50 tests successfully. Two suites (`src/stores/authStore.test.js` and `src/legacy-app/App.authTransitions.test.jsx`) failed during module setup before their own tests ran because their local `../lib/firebase/auth` mocks had not been updated when `AuthService.web` began consuming the already-existing `getPendingEmailLinkEmail` export. Both mocks now provide the inert empty-string implementation used for test setup. Production Firebase/AuthService code and session behavior are unchanged.

This is treated as stale fixture maintenance, not a product auth regression. The recalibrated final Phase 1J gate runs the Phase 1H focused suite once instead of repeatedly through recursive prerequisite validation.

## Controlling master-plan ledger

| # | Phase 1H requirement | Candidate implementation/evidence |
| --- | --- | --- |
| 1 | Restore current web Google/email/Facebook/magic-link behavior without overclaiming providers | `AuthSessionProvider.web.tsx` bridges the existing tested `authStore`; `authStore` now consumes `AuthService.web`, which delegates to the existing `src/lib/firebase/auth.js`. `/login` reuses the current `LoginScreen.jsx`, including Google popup/redirect behavior, Facebook popup behavior, email-link send/completion/retry behavior and current error copy. |
| 2 | Preserve Firebase UIDs and session semantics | No account/schema/provider migration was introduced. Web continues using the same Firebase JS Auth instance and existing `ensureUserProfileBootstrap` flow; no alternate identity store or UID mapping exists. |
| 3 | Shared AuthService/session model for web and native | Phase 1D `AuthService` contracts remain authoritative. New `src/runtime/auth/**` adds one app-level `AuthSessionContext`, web/native providers and deterministic onboarding/session-route model. |
| 4 | Preserve onboarding-vs-onboarded startup routing; avoid duplicate/fake loaders | `authSessionModel.ts` centralizes current onboarding bootstrap semantics, including degraded profile-read behavior. Route groups use one `AuthRouteBoundary`. Current branded loader copy remains intentionally empty; `LoadingIndicator` now accepts separate accessibility text without adding visible fake copy. |
| 5 | Keep auth UI/error states platform-neutral while provider mechanics stay in adapters | Expo `/login` enters `src/features/auth/universal/AuthLoginScreen`. Web reuses the exact current login surface; native uses universal primitives and shared session/actions while native provider SDK mechanics remain absent. Shared email-link presentation helpers remove duplicate copy/countdown logic. |
| 6 | Native provider completion stays Phase 2; Phase 1 native builds must not break on auth config | `AuthService.native` remains browser-free, `mode: pending`, `available: false` and fails closed with `native_auth_provider_pending`. `AuthSessionProvider.native` resolves a safe guest session without RNFirebase initialization, and native login renders disabled provider actions rather than crashing. Actual RNFirebase activation, native Google/Apple sign-in and email/deep-link provider completion remain Phase 2. |

## Architecture

- `src/platform/auth/**` owns provider-specific auth SDK mechanics and the shared service contract.
- `src/stores/authStore.js` remains the tested web session/auth orchestration owner during Phase 1, but now reaches Firebase Auth through `AuthService.web` rather than bypassing the adapter.
- `src/runtime/auth/**` owns provider-neutral app session state, onboarding resolution and route-gate semantics for Expo.
- `src/features/auth/**` owns sign-in presentation. Provider SDK imports do not belong in the universal UI.
- `src/navigation/auth/AuthRouteBoundary.tsx` applies the shared session decision to `(auth)`, `(onboarding)` and `(protected)` route groups.
- Public Expo chrome reads the shared session context for the existing guest `Sign In` vs authenticated `Open app` CTA behavior.

## Deliberate deferrals / non-claims

- The Phase 1H checkpoint itself did not migrate onboarding/protected feature UI. Phase 1I subsequently replaces those placeholders behind the same shared session gate; this later work does not alter Phase 1H's auth/session ownership.
- Native React Native Firebase provider activation is not claimed.
- Native Google/Apple sign-in, email magic-link return/deep-link provider completion, universal links and Android App Links remain Phase 2.
- No simulator/device/Xcode/Gradle/EAS auth validation is claimed from Workflow 1.
- No Firebase, Firestore, Functions, billing, ads, consent, analytics or production Vercel behavior was changed.

## Validation

AI/source validation:

```text
npm run migration:phase1h:source:validate
PASS
```

The formal Workflow 1 gate is:

```text
npm run migration:phase1h:validate
```

It intentionally runs the deferred Phase 1G gate first; Phase 1G in turn settles the deferred Phase 1F and Phase 1E gates. Only an actually passing dependency-backed run may close those formal gates.

## Sequencing handoff

Phase 1H is accepted for sequencing by explicit user instruction, with its formal gate still deferred. Phase 1I is authorized separately and must preserve this auth/session boundary rather than reimplement it.

## Static-export metadata ownership hardening — 2026-09-08

The first successful real Expo static export exposed that `/login` route metadata was mounted inside `AuthLoginScreen.web.tsx`, which is rendered only after `AuthRouteBoundary` permits its child. Static rendering intentionally begins with the session in `restoring`, so the boundary returned the loader and suppressed the login page's `noindex, follow` metadata. `/login` SEO now belongs to the auth route-group layout and renders before the auth gate. The login feature UI still owns the same Google/Facebook/email-link behavior; auth/session decisions were not changed.

The Phase 1H source validator now requires this static-safe ordering and rejects route SEO being moved back behind the auth gate.
