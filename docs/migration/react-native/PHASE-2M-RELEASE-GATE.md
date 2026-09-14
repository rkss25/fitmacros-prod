# Phase 2M native release gate

**Date created:** 2026-09-14  
**Gate status:** **OPEN**  
**Machine-readable ledger:** `docs/migration/react-native/evidence/phase2m/release-gate.json`

## Purpose

This is the final gate for the authoritative Phase 2 plan. Source implementation is necessary but insufficient. Phase 2M passes only after the newest accepted repository has current evidence for tests, native builds/runtime, devices, accessibility, providers/stores, backend deployment where required, internal distribution and production-submission readiness.

## Repository commands

### Source and gate integrity

```bash
npm run migration:phase2a2m:source:validate
npm run migration:phase2m:release:gate
```

The first command must pass. The second command is expected to fail while any required evidence row is not `passed`.

### Dependency-backed application validation

```bash
npm ci
npm run expo:deps:check
npm run expo:typecheck
npm run migration:phase2a2k:validate
npm run migration:phase2l:validate
npm run migration:phase2:parity:validate
```

Run focused gates while diagnosing; do not weaken or delete a failing test merely to advance the release gate.

### Current CNG/native build validation

```bash
npm run native:doctor
npm run native:prebuild:development
npm run native:compile:android
npm run native:compile:ios
```

The compile helpers use isolated CNG workspaces. Keep `react-native-google-mobile-ads` exactly `16.3.4` unless a separate compatibility upgrade is explicitly justified and proven.

### Simulator smoke

After installing the current development artifacts and starting Metro/dev client as required:

```bash
npm run native:smoke:android -- /today
npm run native:smoke:ios -- /today
```

Also smoke representative protected routes and verify actual screen behavior rather than treating URL-open success alone as a product pass.

### Maestro

```bash
npm run native:e2e:maestro:auth-entry
npm run native:e2e:maestro:authenticated
```

The signed-out flow clears state. Sign back in with the dedicated development test account before running the authenticated suite. Do not add a production auth bypass for test convenience.

## Required human/device/provider evidence

The machine-readable ledger remains authoritative for closure. It includes:

1. source + dependency-backed unit/integration gates;
2. current CNG iOS/Android compilation and simulator install/launch;
3. Maestro and scripted product-flow QA;
4. current iPhone plus representative lower/mid and current Android coverage;
5. VoiceOver/TalkBack, dynamic type, reduced motion, focus and touch targets;
6. native Google/Apple/magic-link lifecycle and Universal/App Links;
7. RevenueCat production products/keys/offering, purchase/restore and webhook entitlement propagation;
8. Expo Notifications/APNs/FCM plus consent-aware Analytics/Crashlytics delivery;
9. AdMob live IDs, UMP, ATT/IDFA, test-device and privacy behavior;
10. full current Functions/rules validation and explicitly authorized deployment/post-deploy verification where the newest source requires it;
11. EAS credentials/builds/signing;
12. TestFlight and Play internal testing;
13. store privacy/data-safety/metadata/review requirements;
14. explicit final production-submission approval.

## Firebase safety

Do not deploy Firebase merely to satisfy a checklist. Run the current backend suites first. Any Functions deployment still requires explicit user authorization and must be followed by post-deploy verification.

## Closure rule

Phase 2 and Phase 2M may be marked complete only when:

- every required `release-gate.json` evidence row is `passed`;
- the ledger status itself is changed from `OPEN` to `PASS` after review;
- `npm run migration:phase2m:release:gate` returns success;
- the final status/checkpoint/validation/changelog docs record the actual evidence rather than inferred or historical proof.
