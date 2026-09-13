# fitmacros post-Phase-2K validation campaign

## Current campaign progress — 2026-09-13

Stage 1 root lock reconciliation is complete in Workflow 1: accepted `package.json` and the regenerated root lock agree on all 40 runtime and 13 dev dependencies, and clean root install succeeds. The lock SHA-256 remains `9a7702c96da80317e6f05edea0e97a82992317fd162a6a5efdf90f0bc4b53fae`.

Stage 4 web/PWA replay is green. The native-provider route-graph leak and the StackBlitz-sensitive synthetic public-copy probe are corrected; `npm run web:build` passes through Expo static export of 110 routes and final export validation; `npm run dev` reaches the running web application without the previous Firebase/RevenueCat boundary failure.

Stage 2 strict TypeScript is now **PASS**. StackBlitz progressed from 76 errors across 30 files, to two residual web-auth narrowing errors, to a clean `npm run expo:typecheck` / `tsc --noEmit` result with zero errors.

Focused Phase 2 dependency-backed tests are green for Phase 2B–2H, Phase 2J and Phase 2K. Phase 2I's first run exposed a test-harness gap rather than a product failure: its app-side RevenueCat suites passed 9/9, but the existing Functions RevenueCat helper file was passed to Vitest even though the canonical Vitest include pattern excludes `functions/**`. The npm script is now corrected to run that Functions file with `node --test` before the same app-side Vitest suites.

`npm run expo:variants:validate` and `npm run expo:forward:validate` are both green. Functions dependencies have been installed successfully for validation and are now available for the remaining Functions/rules campaign.

**Next action:** rerun only `npm run migration:phase2i:test` in StackBlitz. If it passes, mark Phase 2B–2K focused tests complete and proceed to `npm run native:doctor` followed by the isolated `npm run native:prebuild:development` gate. Do not begin Phase 2L. Stage 5–11 remain open where they cover Functions/rules, native compile/launch, EAS, real-device, provider/store/privacy and authorized deployment evidence. See `evidence/validation/post-phase2k-workflow1-2026-09-13.json`.

Date: 2026-09-13  
Purpose: validate the accumulated accepted Phase 2A–2K source implementation before any further migration-phase implementation.

## Stop boundary

Do not implement Phase 2L or later work until this validation campaign has been run far enough to identify and resolve repository/native blockers. Source-level sequencing acceptance remains intact, but deferred checks must not be relabeled as passed.

## Stage 0 — source identity and environment

Before mutation, record:

```bash
node -v
npm -v
sha256sum package.json package-lock.json functions/package.json functions/package-lock.json
npm run migration:phase2a2k:source:validate
```

Expected repository Node pin: `22.23.1` from `.nvmrc`/EAS profiles. Use the pinned Node line for formal results.

## Stage 1 — root dependency/lock reconciliation

The accepted `package.json` is authoritative. The old root lockfile intentionally predates 21 accepted Phase 2 runtime dependencies.

In StackBlitz/GitHub-backed Workflow 1:

```bash
npm install --registry=https://registry.npmjs.org
npm ci --registry=https://registry.npmjs.org
```

Rules:

- keep the regenerated `package-lock.json` if install succeeds;
- do not remove accepted dependencies to make the old lockfile agree;
- do not run `npm audit fix --force` opportunistically;
- record any peer/dependency conflict exactly.

Install Functions independently:

```bash
npm --prefix functions ci --registry=https://registry.npmjs.org
```

The Functions package/lock declarations are already aligned in the audit source.

## Stage 2 — dependency-backed source/tests/typecheck

Run focused source gate first:

```bash
npm run migration:phase2a2k:source:validate
```

Then run the accumulated formal dependency-backed gate:

```bash
npm run migration:phase2a2k:validate
```

If the aggregate is noisy/repetitive during triage, isolate failures using the phase test scripts already in `package.json`, then rerun the aggregate after fixes. Do not weaken validators or strict TypeScript.

Also run:

```bash
npm run expo:variants:validate
npm run expo:forward:validate
```

## Stage 3 — Expo dependency/config/CNG

```bash
npm run native:doctor
npm run native:prebuild:development
```

Interpretation:

- deterministic config/dependency findings are repository blockers;
- clearly external/network Doctor failures should be recorded, not engineered around;
- clean CNG generation does not prove native compile/launch.

Root generated `ios/`/`android/` must remain non-authoritative/transient according to CNG workflow.

## Stage 4 — web/PWA regression after dependency reconciliation

```bash
npm run web:build
npm run dev
```

Smoke at minimum:

- `/`
- `/login`
- `/today`
- `/history`
- `/quick-log`
- `/meals`
- `/insights`
- `/profile`
- `/premium`
- `/notifications`

Confirm no new console/accessibility noise in touched universal/platform boundaries. Stop the dev server when complete.

## Stage 5 — Functions and Firestore safety

```bash
npm --prefix functions test
npm run test:rules
```

Do not deploy merely because tests pass. Deployment is a separate production mutation requiring explicit authorization.

The pending backend source includes native magic-link/action settings, native Function transport used by feature/scanner paths, notification preference/token/push behavior, and related accepted Functions changes. These must be tested together before deployment.

## Stage 6 — local native compile/launch (Workflow 2 / Mac)

After the exact reconciled repository is synchronized to the Mac:

```bash
npm ci --registry=https://registry.npmjs.org
npm --prefix functions ci --registry=https://registry.npmjs.org
npm run native:doctor
npm run native:prebuild:development
npm run native:compile:ios
npm run native:compile:android
```

Record compile separately from install/launch. Then launch the development client on representative simulator/emulator/device targets and record observed runtime results.

## Stage 7 — EAS development builds

Verify EAS linkage/credentials without exposing secrets, then:

```bash
npx eas-cli@latest project:info
npx eas-cli@latest credentials --platform ios
npx eas-cli@latest credentials --platform android
npx eas-cli@latest build --platform ios --profile development
npx eas-cli@latest build --platform android --profile development
```

Do not submit to stores as part of validation unless separately authorized.

## Stage 8 — external provider/link configuration

Verify with real values; never guess:

- Android development signing SHA-1 for Google OAuth;
- Android SHA-256 for App Links;
- Apple Team ID / associated-domain setup;
- Firebase iOS/Android preview + production app registrations/config;
- deployed AASA + `assetlinks.json`;
- Google/Apple auth provider console state;
- `EXPO_PUBLIC_EAS_PROJECT_ID` for Expo push tokens;
- RevenueCat production iOS/Android public SDK keys and real store products/offering mapping;
- AdMob platform App IDs + five real banner unit IDs when live ads are approved;
- UMP/ATT/test-device configuration;
- native analytics/Crashlytics production collection policy and privacy disclosures.

## Stage 9 — pending Firebase deployment (explicit authorization required)

After dependency-backed Functions/rules validation passes and the user explicitly authorizes deployment:

```bash
npm run test:rules
npm --prefix functions test
npm run firebase:deploy:backend
```

Record project, deployed resources and post-deploy smoke evidence. Do not claim deployment from source ZIP contents.

## Stage 10 — real-device QA matrix

Run at minimum on one current iPhone, one representative lower/mid Android and one current Android device when available.

### Auth / lifecycle

- Google / Apple / email magic link
- cancel/failure states
- logout
- relaunch/session restore
- reinstall
- token refresh
- account switching
- Universal Links / App Links

### Core product

- onboarding + profile save
- Today read/log/delete
- History load/pagination/delete/adjustment
- Quick Log custom add
- Meals create/edit/delete/log/auto-log
- Insights ranges/charts
- Projection simulation

### Native UX

- tab state + scroll preservation
- iOS back / Android system back
- keyboard focused-field visibility
- composer long-content scroll + drag dismissal
- rotation / hardware keyboard where applicable
- list high-volume responsiveness
- haptics/reduced motion
- chart scrub vs vertical scroll

### Camera / scanner

- first permission
- denied/permanently denied + Settings return
- background/foreground
- rotation
- torch / zoom / camera facing
- duplicate barcode suppression
- meal photo capture/compress/estimate/upload/save

### Billing

- offering/product mapping
- purchase cancel/success
- app-background verification return
- restore purchases
- account switch
- relaunch/reinstall entitlement recovery
- Firebase entitlement propagation

### Notifications / analytics / crash / consent

- no startup notification prompt
- contextual permission request
- local reminder
- push token registration/unregistration
- account-alert delivery/navigation
- analytics consent on/off
- no duplicate analytics delivery
- Crashlytics preview/production capture

### Ads / privacy

- Premium suppression before ad request
- no Marketing consent -> no ad request
- UMP path
- ATT contextual timing
- test/live unit policy
- banner loading/error/layout
- VoiceOver/TalkBack labels

## Stage 11 — release-parity gap review before Phase 2L

Explicitly decide the native-release disposition of the currently pending native repository members:

- Brain memory
- profile images/avatar
- session warmup
- usage quota
- admin claims
- account lifecycle / account deletion
- admin API

Admin/Wiki may remain web-focused when product requirements allow. Other capabilities must be classified as required, intentionally server/web-only, or truly unused before the release gate.

Also reconcile the stale `src/platform/consent/consentService.native.ts` pending status with the active Phase 2J consent runtime.

## Gate to resume implementation

Only after the validation campaign produces an understood current state should the migration-control workflow determine whether Phase 2L can begin. Failures must be classified and fixed at the authoritative layer; do not continue feature implementation around unresolved native build/runtime defects.
