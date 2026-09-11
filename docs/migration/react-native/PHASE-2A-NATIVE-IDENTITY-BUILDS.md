# Phase 2A — Native application identity, build variants and signing

Last updated: 2026-09-11

## Status

**Repository corrective implementation complete; dependency-backed rerun and external account/build evidence pending.**

The accepted forward repository is Expo-only at the application/runtime level. Phase 2A now establishes the durable native identity/build/signing policy needed before feature-specific native work proceeds. This phase does not implement native authentication providers, native navigation polish, RevenueCat, camera, notifications, AdMob or store release.

The master-plan Phase 1 hard-exit native viability evidence is intentionally satisfied through the first real Phase 2A development builds rather than being silently marked complete from source/prebuild checks.

### 2026-09-11 StackBlitz validation and corrective checkpoint

The exact Phase 2A repository was validated in StackBlitz before EAS linkage. `npm run dev`, the Phase 2A source validator, the resolved app-variant validator, development CNG prebuild and `npm run web:build` all passed; the web export produced 100 static routes. The aggregate Phase 2A command stopped at strict TypeScript with 10 errors in 8 files. Expo Doctor reached 17/21 and separately reported the deterministic SDK patch mismatch (`expo` 57.0.19 vs `~57.0.21`, `expo-router` 57.0.18 vs `~57.0.20`), two network/API checks, and a `.expo` Git-ignore/tracking warning.

The corrective repository now:

- provides one shared TypeScript declaration contract for web CSS and CSS Modules;
- types protected Feedback navigation through the canonical `StaticRoutePath` contract;
- declares the shared `ScreenCrashBoundary` props so `resetKeys` accepts real reset values instead of inferring `never[]`;
- constrains authenticated More navigation to the actual keys of `AUTHENTICATED_MORE_PATH_BY_SCREEN`;
- aligns the declared/locked Expo SDK 57 patch line to `expo ~57.0.21` and `expo-router ~57.0.20`, including the Expo patch-level transitive lock entries required by `expo@57.0.21`.

The source `.gitignore` already contains `.expo/`; this ZIP does not contain Git metadata, so whether `.expo` is tracked in the GitHub-backed workspace cannot be proven here. Do not duplicate the ignore rule. In the Git-backed StackBlitz repository, run `git ls-files .expo` and `git check-ignore -v .expo/ .expo/* 2>/dev/null || true`.

The dependency-free `npm run migration:phase2a:source:validate` also passes again in the corrective workspace, confirming that the native identity/build policy and signing-secret boundaries were not regressed by this fix. This source-only result does not substitute for the aggregate TypeScript/Doctor gates.

This AI environment cannot download the complete npm dependency tree. The corrected lock passed npm's offline lock-consistency phase and then stopped only because an uncached package tarball (`zustand@5.0.14`) was unavailable. Therefore the post-correction dependency-backed TypeScript/Doctor/prebuild/web gates remain **pending StackBlitz rerun**, not passed. EAS linkage must wait for that rerun.

## 1. Canonical native identities

The production identity remains the existing fitmacros application identity:

| Variant | Display name | iOS bundle identifier | Android application ID | URL scheme | EAS Update channel |
| --- | --- | --- | --- | --- | --- |
| development | `fitmacros dev` | `app.fitmacros.app.dev` | `app.fitmacros.app.dev` | `fitmacros-dev` | `development` |
| preview/internal | `fitmacros preview` | `app.fitmacros.app.preview` | `app.fitmacros.app.preview` | `fitmacros-preview` | `preview` |
| production | `fitmacros` | `app.fitmacros.app` | `app.fitmacros.app` | `fitmacros` | `production` |

Development and preview therefore coexist with production on the same device when platform registration/provisioning permits it. The production identifier must not be changed without explicit provider/store evidence and approval.

## 2. Native version and runtime compatibility policy

The native release line starts at app version `1.0.0`, with local CNG seed values:

- iOS build number: `1`
- Android version code: `1`

EAS uses remote app-version ownership and `production.autoIncrement=true` for store build numbers. The repository owns the user-facing app version while EAS owns monotonically increasing production build numbers.

`runtimeVersion` uses the Expo `appVersion` policy. Build profiles define separate `development`, `preview` and `production` channels before EAS Update is activated. This prevents updates from being routed across environment boundaries and gives every app-version release its own native runtime contract.

**EAS Update is not being activated by Phase 2A.** The repository does not add or configure `expo-updates` or an update URL in this phase. The runtime/channel contract is defined now so later activation cannot accidentally cross an incompatible native boundary.

## 3. EAS build profiles

`eas.json` owns the build variants:

- `development`: `expo-dev-client`, internal distribution, EAS-managed remote signing credentials, `development` channel.
- `development-simulator`: extends development and produces an iOS Simulator build without device signing.
- `preview`: production-like internal distribution, EAS-managed remote credentials, `preview` channel.
- `preview-simulator`: extends preview and produces an iOS Simulator build.
- `production`: store-capable signing, EAS-managed remote credentials, `production` channel, remote build-number auto-increment.

Node remains pinned to `22.23.1`, matching `.nvmrc` and the existing Expo SDK 57 foundation.

## 4. Signing and credential policy

fitmacros uses **EAS-managed remote credentials** for native build signing. Signing secrets do not belong in the repository or ZIP handoff.

The repository explicitly excludes:

- `credentials.json`
- Android keystores (`*.jks`, `*.keystore`)
- App Store Connect/private signing keys (`*.p8`, `*.p12`)
- provisioning profiles (`*.mobileprovision`)

Apple Developer, App Store Connect, Google Play Console and EAS credential records are external account state. A source ZIP cannot truthfully prove those accounts or credentials exist.

### External EAS/Apple setup path

After the repository is in StackBlitz/GitHub and EAS CLI authentication is available:

```text
npx eas-cli@latest login
npx eas-cli@latest project:info
# If project:info reports that the repository is not linked yet:
npx eas-cli@latest init
npx eas-cli@latest project:info
npx eas-cli@latest credentials --platform ios
```

For production/App Store work, ensure the existing production bundle identifier `app.fitmacros.app` is registered to the intended Apple Developer team and App Store Connect record. Development/preview identifiers may require separate App IDs/provisioning when installing those variants on physical iOS devices.

### External EAS/Google setup path

```text
npx eas-cli@latest login
npx eas-cli@latest project:info
# If project:info reports that the repository is not linked yet:
npx eas-cli@latest init
npx eas-cli@latest project:info
npx eas-cli@latest credentials --platform android
```

The production Play Console app must use `app.fitmacros.app`. Development and preview builds use separate package names and are internal EAS artifacts; they are not the production Play Store package.

No Google service-account JSON or signing keystore should be committed. Store-submission credentials belong in EAS/Play Console when Phase 2M reaches submission work.

## 5. CNG and development build evidence

Generated root `ios/` and `android/` remain temporary CNG output and are excluded from the source-of-truth repository.

Repository validation:

```text
npm run migration:phase2a:source:validate
npm run migration:phase2a:validate
npm run native:doctor
npm run native:prebuild:development
```

Local compile evidence:

```text
npm run native:compile:ios
npm run native:compile:android
```

`native:prebuild:development`, `native:prebuild:preview`, and `native:prebuild:production` all generate clean isolated CNG projects and verify the resolved application identity without committing generated roots. The development variant is the first required Phase 2A proof; preview/production prebuilds are configuration checks and do not authorize store distribution.

The iOS compile helper requires macOS/Xcode/CocoaPods. The Android compile helper requires Java plus the Android SDK/toolchain. Both generate an isolated development-variant CNG project and delete it after the compile unless the existing debug-preservation environment flag is explicitly enabled.

EAS development build evidence:

```text
npx eas-cli@latest build --platform ios --profile development
npx eas-cli@latest build --platform android --profile development
```

Optional iOS Simulator build:

```text
npx eas-cli@latest build --platform ios --profile development-simulator
```

Preview/internal builds after development builds are healthy:

```text
npx eas-cli@latest build --platform ios --profile preview
npx eas-cli@latest build --platform android --profile preview
```

Do not run a production build merely to satisfy Phase 2A development evidence. Production signing/build work should occur only when the production provider/store configuration is ready for that binary.

## 6. Phase 2A acceptance gate

Repository implementation is complete when all of the following are true:

- production identity remains `app.fitmacros.app` on both platforms;
- development/preview identities and schemes are distinct;
- CNG remains the native-project owner;
- EAS development/preview/production profiles are defined;
- runtimeVersion and update channels are defined before EAS Update use;
- signing secrets are excluded from source and EAS remote credentials are the configured signing source;
- Phase 2A source/config validation passes, including strict TypeScript and deterministic Expo dependency checks.

**Full Phase 2A evidence is not complete until actual development builds exist.** Before Phase 2B is considered stable, record:

- clean CNG generation after the Phase 2A config change;
- Expo Doctor/dependency compatibility;
- iOS development compile/build result;
- Android development compile/build result;
- at least one launch of the generated development client per platform, or an explicit platform-specific blocker recorded with evidence;
- EAS project linkage/credential state, without copying secrets into the repository.

These results belong in `docs/migration/react-native/evidence/phase2a/native-identity-builds.json`.

## 7. Explicit non-goals

Phase 2A does not:

- activate Google/Apple sign-in on native;
- configure universal links/App Links;
- replace native tab/stack placeholders with polished navigation;
- implement keyboard/sheet/gesture polish;
- implement native camera/scanners;
- activate RevenueCat native purchases;
- activate notifications/AdMob;
- submit to TestFlight or Google Play production.

Those remain later Phase 2 subphases under the original master plan.
