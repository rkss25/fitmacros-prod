# fitmacros post-Phase-2K validation campaign

## Current campaign progress — 2026-09-13

Stage 1 root dependency/lock reconciliation is operational in Workflow 1: clean root install succeeds and the accepted dependency set is installed. A new Doctor-driven patch-alignment corrective now changes five Expo SDK 57 direct dependencies and corresponding direct lock entries, so the previous lock hash is historical and a fresh online install/lock verification is required before Stage 1 can be considered current again.

Stage 4 web/PWA replay is green on the pre-alignment checkpoint. The native-provider route-graph leak and StackBlitz-sensitive synthetic public-copy probe are corrected; `npm run web:build` passes through Expo static export of 110 routes and final export validation; `npm run dev` reaches the running web application without the previous Firebase/RevenueCat boundary failure. Because Expo/router/camera/dev-client/linking patches changed, web/type/source checks must be replayed after install before carrying this evidence forward to the new checkpoint.

Stage 2 strict TypeScript is **PASS** on the pre-alignment checkpoint. StackBlitz progressed from 76 errors across 30 files, to two residual web-auth narrowing errors, to a clean `npm run expo:typecheck` / `tsc --noEmit` result with zero errors.

Focused Phase 2 dependency-backed tests are green through **Phase 2K**. The corrected Phase 2I mixed harness replay executed 4/4 Functions RevenueCat helper tests plus 9/9 app-side RevenueCat tests. Functions dependencies are installed successfully for validation.

Stage 3 Expo dependency/config work is now active. The first current `npm run native:doctor` reached 17/21 checks: two explicit external network/API checks failed; the `.expo` warning conflicts with canonical repository ignore/absence and requires direct Git tracking inspection; and the deterministic dependency check expects `expo ~57.0.22`, `expo-dev-client ~57.0.19`, `expo-linking ~57.0.10`, `expo-router ~57.0.21`, and `expo-camera ~57.0.5`. This corrective repository aligns exactly those five package declarations, direct lock entries and source-validator expectations.

**Next action:** in StackBlitz run a clean online install and verify the regenerated/installed dependency graph, then rerun `npm run expo:typecheck`, the affected source gates, `npm run web:build`, `npx expo install --check`, and `npm run native:doctor`. Also inspect `.expo` with `git check-ignore -v .expo .expo/* || true` and `git ls-files .expo`. Only after deterministic local Doctor/dependency findings are clean or understood should `npm run native:prebuild:development` run. Do not begin Phase 2L. Stage 5–11 remain open for Functions/rules, native compile/launch, EAS, real-device, provider/store/privacy and authorized deployment evidence. See `evidence/validation/post-phase2k-workflow1-2026-09-13.json`.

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

### Stage 3 corrective checkpoint — 2026-09-13

The direct Expo SDK 57 patch alignment has passed Workflow 1 clean install, strict TypeScript, affected source checks, variants/forward validation, static web export, and `expo install --check`. Two deterministic infrastructure issues were then isolated before native generation:

1. the accepted lock still described `expo@57.0.22` as depending on `@expo/cli ^57.0.23` and resolved nested CLI `57.0.23`, while the current Expo package requires `^57.0.24`;
2. the isolated prebuild validator omitted the local `plugins/` directory, so the RevenueCat Android launch-mode config plugin could not resolve in the temporary CNG workspace.

Both are corrected without product/runtime changes. The next Stage 3 acceptance replay is intentionally narrow:

```bash
npm ci --registry=https://registry.npmjs.org
npx expo install --check
npm run native:doctor
npm run native:prebuild:development
```

Do not advance to Phase 2L from source checks alone. A successful isolated development prebuild must generate both native projects in the temporary workspace, confirm `app.fitmacros.app.dev`, clean up the workspace, and leave root `ios/` / `android/` absent.

### Stage 3 Android scheme / RevenueCat compatibility corrective — 2026-09-13

The first successful isolated development CNG generation exposed a native integration conflict rather than a generation failure: Expo's built-in Android scheme writer only appends schemes to `singleTask` activities, while RevenueCat requires the purchase-owning Activity to use `standard` or `singleTop` so external payment verification does not cancel purchases. fitmacros intentionally keeps `MainActivity` on `singleTop`.

The existing `plugins/withRevenueCatAndroidLaunchMode.cjs` now owns the matching custom-scheme intent filter in addition to launch mode. It adds the configured fitmacros scheme to `MainActivity` with `VIEW`, `DEFAULT`, and `BROWSABLE` while leaving configured HTTPS App Links untouched. `scripts/validate-expo-native-prebuild.mjs` now rejects a generated Android project unless both the expected variant scheme and `singleTop` are present.

Next Workflow 1 acceptance command:

```bash
npm ci --registry=https://registry.npmjs.org
npm run native:prebuild:development
```

A pass must confirm `app.fitmacros.app.dev`, `singleTop`, `fitmacros-dev`, clean iOS/Android generation in the temporary workspace, and no root generated native directories. Do not begin Phase 2L from source checks alone.
