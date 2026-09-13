# Phase 1L - Continuous native compile gate

Last updated: 2026-09-08

## Status

**Accepted for sequencing by explicit user instruction on 2026-09-08.** Phase 1L has repository-owned native doctor, clean-CNG generation, isolated iOS/Android development compilation, protected-route launch helpers, and an explicit evidence ledger.

The pending Xcode/Gradle and simulator/emulator rows are carried into the Phase 1 hard exit gate rather than falsely marked passed. Phase 1M is now active.

## Master-plan requirement mapping

### 1. Expo Doctor at foundation/infrastructure milestones

Use:

```text
npm run native:doctor
```

This runs Expo Doctor, public Expo config resolution, and Expo dependency compatibility checking. A genuine configuration/dependency problem is a blocker. An upstream network/service/tooling failure must be recorded as such rather than treated as an application defect.

The normal Phase 1L source gate does **not** run Expo Doctor automatically. This keeps ordinary validation deterministic and avoids turning online tooling into a permanent development blocker.

### 2. Clean CNG + iOS/Android development compilation after meaningful native dependency/config changes

Clean generation remains available through:

```text
npm run native:prebuild:clean
```

Actual development compilation uses isolated temporary CNG workspaces so root `ios/` and `android/` never become repository source:

```text
npm run native:compile:ios
npm run native:compile:android
```

The iOS helper requires macOS/Xcode/CocoaPods and builds a Debug simulator target with code signing disabled. The Android helper requires the Android/JDK toolchain and runs the generated Gradle Debug assemble task.

Both helpers use the `development` app variant (`app.fitmacros.app.dev`, `fitmacros-dev`) and delete the temporary generated project after the command unless `FITMACROS_KEEP_NATIVE_COMPILE_TEMP=1` is explicitly set for debugging.

### 3. Representative protected-route launch at feature milestones

The representative protected route remains `/today`. After the approved Phase 2A–2E corrective integration, the native route now resolves through `DashboardNativeScreen.tsx`, which consumes the shared Dashboard view model/stores and React Native virtualized list layer while remaining browser-provider-free. Historical Phase 1L evidence from the earlier compile surface remains preserved, but future smoke checks must exercise the real native Today owner.

With a development build installed on the target simulator/emulator and the development Metro server available when needed, open the route with:

```text
npm run native:smoke:ios -- /today
npm run native:smoke:android -- /today
```

The Phase 1L launch requirement remains architectural: verify that route resolution/auth gating and the current real native Today owner do not produce a platform import/runtime crash. Do not add a development-only auth bypass. Phase-specific functional/device QA remains owned by the active Phase 2 validation matrix rather than being silently folded into this historical gate.

### 4. Native visual polish is not a Phase 1 acceptance requirement

Phase 1L deliberately checks architecture viability, not native visual parity. Phase 2 owns native navigation polish, keyboard/sheets/gestures, provider activation, device-specific UX, RevenueCat, camera, notifications and production-native release hardening.

## Simple validation policy

Normal repository validation stays intentionally small:

```text
npm run migration:phase1l:validate
```

That command is a dependency-free source/evidence ownership check only. It verifies the durable Phase 1L architecture and does not recursively replay older phase tests, Expo exports, Doctor, Xcode or Gradle.

Use the expensive evidence commands only when the master-plan trigger actually occurs:

| Trigger | Evidence action |
| --- | --- |
| foundation/infrastructure milestone | `npm run native:doctor` |
| meaningful native dependency/config change | `npm run native:prebuild:clean`, then iOS + Android development compile |
| feature milestone affecting universal/native runtime | representative `/today` launch on iOS + Android dev builds |
| docs/test-only work | no native compile rerun |
| web-only provider/UI work | no native compile rerun unless shared/native architecture also changed |

This policy is intentionally evidence-driven. Test-runner quirks, unavailable cloud services, or missing local native SDKs are not product defects; genuine native compile/import/runtime failures are blockers.

## Direct code audit performed for Phase 1L

The native boundary was reviewed before adding the historical gate and has been re-audited after the approved Phase 2A–2E corrective integration:

- `src/app/(protected)/(tabs)/today.tsx` resolves through the real `DashboardNativeScreen` owner;
- current native feature owners use React Native primitives, Expo Router, shared design primitives, shared stores/domain/Brain, and native platform adapters rather than a browser runtime;
- native protected surfaces do not import the retired web runtime, Firebase JS SDK repositories, Paddle, AdSense, Capacitor, browser storage, `window` or `document`;
- native auth/provider implementation now belongs to the accepted Phase 2B source checkpoint, with signing/provider/device evidence still truthfully pending;
- app identity/variant ownership remains in `app.config.ts` and `eas.json`;
- root native projects remain CNG-generated/ignored through `.gitignore` and `.easignore`;
- Expo/React Native Web is the current Vercel web owner; Vite/Capacitor are not restored by this native gate.

No product/business logic change was required by the historical Phase 1L gate itself. Later Phase 2 corrective integration is validated separately and must not be misrepresented as historical Phase 1L evidence.

## Evidence ledger

Machine/human evidence is recorded in:

`docs/migration/react-native/evidence/phase1l/native-compile-gate.json`

Do not change a native compile/launch row to `passed` without actual native-capable evidence. Prebuild/source checks are not substitutes for Xcode/Gradle compilation or simulator/emulator launch.

## Phase boundary

Phase 1L establishes the continuous native architecture gate only. The user accepted this implementation for sequencing on 2026-09-08. Production web cutover, final parity evidence and legacy retirement now belong to active Phase 1M; actual native compile/launch evidence remains required before Phase 1 can exit.
