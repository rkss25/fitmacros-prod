# FitMacros — Web Caching + Performance Governance

## Purpose

This document defines the FitMacros caching and performance posture for the public web and authenticated app shell.

The goal is not to maximize cache usage. The goal is to improve repeat-load performance **without ever treating stale client data as the source of truth for auth, onboarding, premium access, billing, or protected-route correctness**.

## Core rules

1. **Correctness first.** No optimization is allowed to weaken auth, onboarding, premium, billing, or route integrity.
2. **Persisted state is not cache.** Local persistence exists to improve continuity and resilience, not to become the authoritative source of truth for security-sensitive state.
3. **Public and protected paths are different problems.** Public pages may use controlled caching. Protected app state must stay correctness-driven.
4. **All runtime caching must be explicit.** FitMacros does not allow ad-hoc `Map` caches, hidden memoized globals, or one-off TTL logic scattered across feature files.
5. **Service worker is deferred.** Current FitMacros requirements do not justify the complexity and stale-state risk of a service worker.

## Current cache-adjacent behavior audit

### 1) Firebase auth persistence
- Firebase auth already persists session state through Firebase's client persistence mechanisms.
- This persistence supports session continuity but must never be treated as proof that the signed-in user still has valid protected-route, onboarding, or premium access.
- Route decisions must continue to be based on the current resolved auth/bootstrap state.

### 2) Local storage and session storage already in use
FitMacros already uses browser persistence for several best-effort UX concerns:

- `src/lib/consent/*`
  - Stores consent preferences.
  - Purpose: governance, not performance.
- `src/lib/runtime/recovery.js`
  - Uses session/local storage for recovery and resilience state.
  - Purpose: safety and restart continuity.
- `src/stores/uiStore.js`
  - Persists hero/highlight widget preferences locally and syncs them to Firestore when possible.
  - Purpose: UX continuity and cross-device preference sync.
- `src/features/history/HistoryScreen.jsx`
  - Persists expanded day/result toggles locally.
  - Purpose: UI continuity only.
- `src/features/quick-log/QuickLogScreen.jsx`
  - Persists section expansion state locally.
  - Purpose: UI continuity only.
- `src/features/profile/OnboardingFlowScreen.jsx`
  - Persists draft onboarding input locally.
  - Purpose: interrupted-flow recovery only.
- `src/components/layout/PublicChrome.jsx` and `PublicBackButton.jsx`
  - Use session storage to preserve public-route back-navigation history.
  - Purpose: public-shell navigation continuity only.

These patterns should remain, but they must **not** be expanded into a general-purpose trust model for protected state.

### 3) Existing in-memory behavior
- Zustand stores keep active app state in memory.
- Some screens/hooks memoize derived values for rendering performance.
- None of this currently forms a centralized runtime cache with TTL/invalidation. That is the G4 foundation introduced in this phase.

## Cache classification

### Safe to cache
These can be cached with explicit TTLs and invalidation rules:

- Versioned static assets emitted by the build
- Public page metadata and non-sensitive public content
- Public informational lookups that are non-sensitive and slow-changing
- Small runtime lookups that do not affect protected access decisions

### Must never be trusted as cached source of truth
These may be persisted or resolved client-side during normal app behavior, but they must **not** be modeled as cacheable truth:

- Auth state
- Onboarding completion gating
- Premium entitlement state
- Protected-route access state
- Billing-sensitive access logic
- Any user-scoped state whose staleness could unlock or hide product capability incorrectly

### Conditional / controlled
These require explicit TTL and invalidation design:

- Public metadata snapshots
- Public page content snapshots
- Non-sensitive runtime lookups
- Explicitly documented read-through caches using the shared runtime cache helper

## Persisted state is not cache

This rule is non-negotiable.

Examples:

- A value in `localStorage` saying onboarding was completed does **not** allow the app to skip authoritative bootstrap checks.
- A locally persisted premium flag does **not** grant premium access.
- A previously signed-in Firebase session does **not** guarantee protected-route access without the current bootstrap resolving cleanly.

Persisted state is allowed to improve continuity, but authoritative decisions must still be confirmed by the current runtime/bootstrap path.

## Approved runtime cache pattern

The only approved foundation for runtime caching is the shared helper in:

- `src/lib/runtime/cacheRuntime.js`

Approved pattern:

```js
await cacheRuntime.getCachedOrFetch({
  key: 'public:pricing',
  scope: cacheScopes.publicPage,
  ttlMs: 60_000,
  fetcher: async () => fetchPricingPageData(),
});
```

### Requirements for using the shared cache runtime
- every cache entry must have a key
- every cache entry must have a TTL
- every cache entry must declare a scope
- forbidden scopes must throw immediately
- fetchers must remain the source for refills when entries expire

## Invalidation triggers

Any user-state transition must invalidate user-scoped runtime caches.

At minimum, future implementations must invalidate on:

- login success
- sign out
- onboarding completion
- premium upgrade
- premium downgrade / cancellation
- account deletion flows

Public-page caches may survive those transitions. Runtime lookup caches that are user-scoped must not.

## Public vs protected separation

### Public web optimization
Safe candidates:
- public page metadata
- public legal/info pages
- safe public lookups
- static assets

### Protected app correctness
Protected routes must remain authoritative and correctness-driven:
- route access must continue to follow the current auth/bootstrap result
- onboarding completion must continue to be resolved from authoritative app state
- premium access must continue to follow current entitlement logic
- sign-out must clear or invalidate any user-scoped runtime caches

## Service worker decision

### Decision: defer
A service worker is intentionally **not** introduced at this stage.

### Why it is deferred
- FitMacros is still correctness-sensitive around auth, onboarding, premium, and protected routes.
- A service worker increases the risk of serving stale shells or assets in ways that are hard to diagnose.
- The current app does not yet need offline behavior strong enough to justify that complexity.
- Current wins are achievable through safer asset chunking, public-page optimization, and explicit runtime caching where justified.

A future service worker may be reconsidered only if:
- offline behavior becomes a product requirement,
- cache scopes remain static-asset-only at first,
- and protected business state is explicitly excluded.

## Future engineer guardrails

Before adding any cache:

1. What user-visible latency problem is being solved?
2. Is the value public, non-sensitive, and slow-changing?
3. Could stale data break auth, onboarding, premium, billing, or routing?
4. What is the TTL?
5. What invalidates it?
6. Why is the shared cache runtime sufficient or insufficient?
7. Can the optimization be reverted cleanly if it causes ambiguity?

If any answer is unclear, do not add the cache.

## Step-1 implementation outcome

This phase introduces:
- a formal governance document
- a shared runtime cache foundation for safe scopes only
- an explicit decision to defer service worker work

It does **not** yet expand caching across product flows. That is intentional.
