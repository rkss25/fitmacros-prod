---
name: fitmacros-expo-native
description: Handle fitmacros Expo/React Native configuration, native dependencies, CNG/Prebuild, development builds, Xcode/Gradle/EAS validation, native runtime troubleshooting, and generated-native projects. Use for Expo/native platform work; defer migration sequencing, evidence claims, and Git/native ownership authorization to the sibling fitmacros skills.
---

# fitmacros Expo and native workflow

Follow root `AGENTS.md`. Read sibling `../fitmacros-migration-control/SKILL.md` for migration sequencing, `../fitmacros-validation-evidence/SKILL.md` for checks and proof, and `../fitmacros-git-native-safety/SKILL.md` for Git/recovery/native ownership operations when applicable. Repository paths below are root-relative. This skill does not authorize migration progression, ownership transfer, or release.

Use `docs/dev-rule/development-workflows.md` for development mechanics. Workflow 1 is StackBlitz/web-capable only; Workflow 2 makes Mac/native tooling available; Workflow 3 applies only when the user explicitly chooses a direct local coding agent. Do not duplicate those workflow definitions or add Git/sync steps simply because native tooling is involved.

## Establish current platform and source owners

fitmacros targets one universal Expo + React Native repository for Web/PWA, iOS, and Android. The known migration baseline includes Expo SDK 57 and CNG; do not use that historical statement as installed-version evidence. Inspect current `package.json`, `package-lock.json`, `app.config.ts`, `eas.json`, and `.nvmrc` before asserting versions. Distinguish declared ranges, locked resolutions, and actually installed tools/packages.

Inspect applicable Metro/TypeScript configuration, config plugins, platform adapters, and repository validators to identify authoritative owners. Do not opportunistically upgrade Expo, React Native, React, React Native Web, Node, npm, native SDKs, or related dependencies. Known warnings require a demonstrated blocker before dependency changes are considered.

Resolve the requested variant from `app.config.ts`, `eas.json`, environment selection, and related validators. Preserve development, preview, and production separation. Production identity remains `app.fitmacros.app` unless current authoritative configuration or user instruction proves otherwise. Do not silently change bundle identifiers, Android application IDs, schemes, EAS profiles, environment separation, or Firebase native app identities. Report inconsistent identity/configuration rather than guessing a replacement.

## Select Expo checks and bound CNG

Inspect current `package.json` scripts and the selected helpers before choosing commands. Select relevant config resolution, dependency compatibility, Doctor, TypeScript, Metro, static web export, variant, CNG, iOS, Android, or EAS checks; never invent command names. Use validation-evidence to record pass/fail and distinguish source checks, generation, compilation, and runtime proof.

For Doctor failures, identify repository/config defects versus network-backed or external metadata failures. Inspect existing ignore/config entries before changing them. Do not duplicate entries or alter dependencies merely to silence external warnings or improve cleanliness.

Distinguish four ownership states: authoritative Expo source/configuration; isolated/generated CNG validation projects; legacy Capacitor roots preserved in recovery artifacts; and the accepted Expo CNG ownership state where root native projects are generated/ignored rather than repository source. Root directory presence or Expo configuration does not establish permission to regenerate.

Before every Prebuild/CNG operation:

1. Read git-native-safety and classify isolated generation versus actual ownership transfer.
2. Inspect the repository-approved script/helper, child operations, output location, and expected cleanup behavior. Prefer isolated repository helpers over direct in-place Prebuild.
3. Verify generation and cleanup cannot overwrite committed legacy roots or unique work/evidence. Stop if an operation could overwrite those roots without the required specific authorization and ownership gates.

CNG success proves generation/config compatibility only. It proves neither iOS/Android compilation, simulator/device launch, runtime behavior, nor auth/data/native integration correctness. Route generated-project cleanup and ownership transfer through git-native-safety.

## Apply platform-specific workflows

### iOS

Inspect installed Xcode and selected command-line tools, relevant SDKs, and simulator/device targets; inspect CocoaPods when the selected build path uses it. Use clean isolated generated/native state when required. Record exact scheme, configuration, build destination, device, and OS. Verify compilation separately from install, launch, and observed runtime behavior. Web/static or StackBlitz results are not iOS validation.

### Android

Inspect JDK, Android SDK/platform/build-tools availability, emulator/device state, and Gradle configuration generated by the current Expo/CNG stack. Record exact build task/variant, target/API, device, and toolchain. Verify Gradle compile separately from installation and emulator/device launch. Do not change global JDK/SDK/tool versions without a demonstrated compatibility requirement and appropriate task scope.

### EAS

Use EAS only when the task requires cloud/native build validation or release preparation. Before Build, inspect `eas.json`, `app.config.ts`, selected variant/profile, environment and credential prerequisites, and whether native dependency/config changes require a new binary. Keep signing credentials and secrets out of logs/docs. Record the actual build identity/profile and outcome via validation-evidence; EAS success does not prove physical-device runtime behavior.

Do not use EAS Update to substitute for a native binary when native runtime/config/dependencies changed. Do not submit or store-release without explicit authorization. Build validation is not distribution approval.

## Keep durable fixes in authoritative source

Universal/web modules must not initialize native-only SDKs at top level. Use `.native.*`, `.ios.*`, `.android.*`, or platform adapter/service boundaries for native providers, and `.web.*` or browser adapters for web providers. Avoid scattering `Platform.OS` business decisions across features and avoid WebView/DOM workarounds for core native UI.

When adding or diagnosing a native dependency, verify current Expo SDK compatibility, web isolation, and required config plugin/native configuration. Inspect maintenance/support status only when it affects the task. Do not upgrade unrelated dependencies.

Do not permanently hand-edit generated Xcode/Android projects for settings owned by `app.config.ts`, config plugins, Expo modules, or other authoritative source. Manual generated-project experiments are diagnostic only: identify the finding and move the durable fix into its source owner before acceptance, then regenerate and validate it. If no durable owner is established, report the gap rather than accepting a disposable patch.

## Diagnose the first failing layer

Classify the failure stage: dependency/install; Expo config; CNG generation; CocoaPods; Xcode compile/link; Gradle/configuration; Android compile/link; install/launch; JS/Metro runtime; native-module initialization; permissions/entitlements; auth/deep-link/provider configuration; or device/environment.

Locate the first failing layer from actual logs, not downstream symptoms. Inspect its authoritative config/source owner, apply the smallest architecture-correct authorized fix, and rerun the narrow failing stage first. Keep generated-file changes diagnostic. Rerun cumulative native gates only after focused failures are resolved and at the acceptance point required by validation-evidence. Report environment blockers without disguising them as repository fixes.

## Required task output

For every Expo/native task, report:

1. **Task target** — requested platform behavior or validation.
2. **Current platform/config state** — verified versions, variant/profile, and relevant environment.
3. **Exact authoritative owners** — source/config/plugin/module paths.
4. **Operation type** — source/config, isolated CNG, iOS build, Android build, EAS, or runtime/device; list all applicable types.
5. **Native ownership status** — distinguish committed legacy roots and generated/authorized Expo state.
6. **Commands/actions selected** — exact inspected commands and purpose.
7. **Expected proof boundary** — what those operations can and cannot establish.
8. **Actual results** — observed evidence only; mark pending before execution.
9. **Remaining unverified platform behavior** — especially compile, launch, integration, and other universal targets.
10. **Durable fix location** — authoritative owner, diagnostic-only experiment, or no fix needed.
11. **Whether a native binary/rebuild is required** — explain from actual native/runtime/config/dependency changes; mark uncertainty rather than assuming OTA suffices.
12. **Stop boundary** — authorized endpoint and unresolved blockers; do not continue to ownership transfer, deployment, or another phase automatically.
