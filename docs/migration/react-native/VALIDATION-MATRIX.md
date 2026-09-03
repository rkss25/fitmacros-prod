# fitmacros React Native migration validation matrix

## Non-negotiable validation rule

> Native compilation or device validation that cannot be performed in the current environment must be recorded as deferred. It must never be falsely reported as completed.

Every checkpoint records what actually ran, not what a future environment is expected to pass.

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
- Visual reference screenshot capture is deferred because the application could not be cleanly installed/built in this sandbox.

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

## 4. Phase 1A deferred evidence carried into Phase 1B.1

The user explicitly authorized Phase 1B.1 implementation while Phase 1A environment-limited evidence remained open. That authorization permits the scoped source work; it does not retroactively mark the deferred checks as passed.

Before Phase 1B.1 can be accepted in a dependency-capable environment:

1. run the public-registry root install required by `development-session-rules.md` so the Phase 1B.1 `package-lock.json` is generated from the new package manifest.
2. run a clean root install from that committed lockfile.
3. run current legacy lint/tests/build/release validation to ensure the React/Vite/Capacitor reference still reproduces.
4. run the new Expo config/dependency/doctor checks.
5. preserve all Phase 1A and Phase 1B.1 control documentation while closing evidence; do not advance into 1B.2 until this checkpoint is approved.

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
