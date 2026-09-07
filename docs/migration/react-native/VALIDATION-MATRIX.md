# fitmacros React Native migration validation matrix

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
| Future Expo doctor | `npx expo-doctor` after Expo exists | every foundation/native dependency milestone | clean or documented upstream blocker |
| Future Expo web export | future repo command based on `npx expo export --platform web` | 1B.3 onward | static output + validators |
| Future architecture/platform-boundary tests | added during 1B.* | every platform adapter change | web bundle avoids native init; native entry avoids browser globals |

## 2. Validation requiring the home Mac / native environment

| Validation | Environment | Phase / trigger |
| --- | --- | --- |
| Clean CNG generation/prebuild | Mac + Expo/native toolchain | 1B.1 and meaningful native config changes |
| Xcode compile | macOS/Xcode | foundation and native dependency/config changes |
| iOS Simulator launch | Mac/Xcode | foundation and feature milestones |
| Physical iPhone QA | real device | Phase 2 critical flows/release |
| Android Gradle compile | Android SDK/Studio | foundation and native dependency/config changes |
| Android Emulator launch | Android SDK/Studio | foundation and feature milestones |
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

Phase 1D is the active candidate. Its focused commands are:

```bash
npm run migration:phase1d:source:validate
npm run migration:phase1d:test
npm run migration:phase1d:validate
```

`migration:phase1d:source:validate` proves the seven section 6.4 source contracts:

1. provider-neutral auth/data service interfaces cover the current profile/onboarding/daily log/history/template/target/entitlement/Brain-memory/weight/image/quota/submission/scanner/account/admin owners;
2. the web data/auth implementation delegates to the existing Firebase JS repositories and preserves emulator ownership in `src/lib/firebase/client.js`;
3. native data/auth entry points are browser/Capacitor-free, expose non-null compile-safe shells, fail closed, and lock React Native Firebase as the intended provider family without falsely claiming package/provider activation;
4. shared Functions endpoint contracts remain exported from `functions/index.js`, and no privileged/server implementation moves into client data/UI;
5. client-safe VITE names have explicit EXPO_PUBLIC mappings;
6. Functions environment/server-only key families remain separate and are not promoted to EXPO_PUBLIC;
7. focused import tests exist for web/native data, native auth and environment mapping.

`migration:phase1d:test` runs the new import/environment tests plus existing Firebase schema/security/server-contract and public-submission tests. Firestore emulator/rules deployment tests are not required because Phase 1D changes no rules/indexes/backend behavior.

`migration:phase1d:validate` composes the source contract, focused regression/import suite and `tsc --noEmit`. This is the formal Workflow 1 acceptance command.

Current AI-environment evidence:

- `node scripts/validate-phase1d-data-firebase.mjs` — PASS;
- `node scripts/validate-platform-service-adapters.mjs` — PASS after reconciling the historical Phase 1B.4 guard with the new Phase 1D non-null native compile shells;
- isolated strict TypeScript compilation of the touched data/auth/environment TypeScript — PASS;
- dependency-backed Vitest/repository Expo typecheck — pending in StackBlitz because the handoff excludes `node_modules`.

Acceptance state: **candidate / Workflow 1 formal gate pending**. If `npm run migration:phase1d:validate` passes, reconcile Phase 1D acceptance together with the next Phase 1E implementation delivery rather than creating a documentation-only checkpoint.
