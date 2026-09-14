# fitmacros Phase 2L — offline, background and future health integration

Date: 2026-09-14  
Workflow: Workflow 1 — Online Repo  
Status: `source_policy_implemented_runtime_validation_deferred`

## Controlling scope

The authoritative migration master plan defines Phase 2L narrowly:

- native offline behavior belongs to RNFirebase Firestore persistence/local state rather than the PWA service-worker model;
- background processing is added only for a real product requirement;
- HealthKit/Health Connect, widgets, Live Activities, Apple Watch and Wear OS remain later capabilities unless explicitly brought into scope;
- speculative future integrations must not block the first mobile release.

This checkpoint implements only the source policy that current product behavior actually requires. It does not add a background task library, health provider, watch/widget target, Live Activity, or durable offline mutation queue.

## Current native offline ownership

The native data path is already active through React Native Firebase for app/auth/Firestore. `nativeFirebasePlan.ts` now records that current truth instead of the obsolete Phase 1D compile-shell state.

Firestore-backed native reads/writes continue to rely on the native Firestore SDK/local persistence behavior. The PWA service worker remains a web-only concern and is not imported by native runtime files.

Several product mutations remain intentionally server-owned Firebase Function calls. Current native examples include daily-log mutations/reads, template mutations, scanner/provider work, food-image server operations, notification operations and auto-log sync. Those operations cannot be made truly offline merely by Firestore persistence.

`nativeHttp.native.ts` therefore now classifies this boundary explicitly:

- network is required;
- no durable client mutation queue exists;
- transport/network failure returns `native_function_network_required` with a user-readable retryable message;
- retry remains owned by the calling product flow rather than a speculative background worker.

Real airplane-mode/network-loss/recovery behavior remains a Workflow 2 device/runtime validation item under Phase 2M.

## Native consent corrective

Phase 2J already activated the actual native consent runtime through the shared consent state, `useConsentPreferences.native`, AsyncStorage and the existing Firestore preference contract. The old `consentService.native.ts` still described a pending/unavailable service.

That stale adapter is now reconciled with the active runtime. It exposes the shared consent runtime as active while deliberately **not** taking storage ownership. Native persistence remains in the existing Phase 2J hook so there is still one consent state model and one native persistence path.

## Remaining secondary native Firebase capability gaps

Increment 1 does not blindly activate the remaining compile-safe fallbacks. The following remain intentionally explicit pending seams until their real native consumer/parity work is implemented:

- `brainMemory`
- `profileImages`
- `sessionWarmup`
- `usageQuota`
- `adminClaims`
- `accountLifecycle`
- `adminApi`

Those are handled by the separate consumer/parity completion increment. Their continued presence is not interpreted as a Phase 2L offline requirement.

## Source validation

New repository commands:

```bash
npm run migration:phase2l:source:validate
npm run migration:phase2l:test
npm run migration:phase2l:validate
npm run migration:phase2a2l:source:validate
```

The Phase 2L source validator checks:

- active RNFirebase app/auth/Firestore ownership;
- current Phase 1D/platform-adapter validators no longer assert historical pre-provider state;
- no native PWA service-worker/cache ownership;
- explicit network-required/no-durable-queue semantics for authenticated Function transport;
- no speculative background/health/watch dependency;
- native consent status matches the active Phase 2J architecture without duplicate persistence;
- the seven secondary native Firebase capabilities above remain explicit pending seams during this increment.

## Validation truth

At implementation time:

- `npm run migration:phase1d:source:validate` — **PASS**
- `npm run migration:phase2l:source:validate` — **PASS**
- `npm run migration:phase2a2l:source:validate` — **PASS**
- `npm run repo:hygiene:validate` — **PASS**
- `npm run expo:forward:validate` — **PASS**
- `npm run migration:phase1l:source:validate` — **PASS**
- `npm run migration:phase1m:source:validate` — **PASS**; it still reports the three expected runtime evidence rows pending
- changed TypeScript source syntax-transpile check — **PASS**
- dependency-backed focused tests — **BLOCKED in this AI workspace** because the dependency install did not complete and `vitest` was unavailable; no test PASS is inferred
- strict project TypeScript — **BLOCKED in this AI workspace** because the incomplete install left required type packages/Expo base config unavailable; no typecheck PASS is inferred
- native airplane-mode/network-loss/recovery QA — **DEFERRED — Workflow 2**
- Phase 2M release gate — **OPEN**

## Deployment impact

- Firebase deployment: **No**
- Firestore rules/indexes deployment: **No**
- Vercel runtime dependency: **No**; normal GitHub/Vercel deployment may publish the shared source/docs with the rest of the repo
- new native binary dependency: **No**
- Workflow 2 native rebuild: not required because of a new dependency, but the newest repository must be used for the already-pending native runtime/network validation campaign
