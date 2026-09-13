# Phase 2C — native shell, navigation and state preservation

Status: **source implementation complete for the authorized Phase 2C scope on 2026-09-12; runtime/native validation intentionally deferred by explicit user instruction.** Phase 2C is not formally closed. Phase 2A/2B native, signing/provider, EAS and real-device evidence also remains open and is not relabeled as passed.

> **Post-checkpoint integration note — 2026-09-12:** the later approved Phase 2A–2E corrective pass preserved this Stack-over-Tabs architecture and replaced the migration-era protected feature bodies with real native feature owners. See `PHASE-2A-2E-NATIVE-FEATURE-INTEGRATION-CORRECTIVE.md`. Runtime/device evidence remains deferred.

## Controlling master-plan requirements

The original Universal React Native Migration Master Plan §7.3 defines five Phase 2C requirements:

1. use Expo Router native Stack/Tabs rather than React-state screen swapping;
2. preserve main-area navigation state and scroll position intentionally;
3. enable/verify iOS interactive back and Android back/predictive-back behavior supported by the native navigation path;
4. integrate native status/navigation bars and safe areas without browser fixed-nav calculations;
5. restore routes on resume/deep links without duplicate startup loaders.

This checkpoint implements the source architecture for those requirements. Device/runtime verification is deferred and remains explicit below.

## Source implementation

### 1. Stack-over-Tabs route topology

The protected native route tree now uses a real Expo Router stack around a dedicated primary tab group:

```text
(protected) native Stack
├── (tabs)
│   ├── today
│   ├── history
│   ├── quick-log
│   ├── insights
│   └── meals
├── profile
├── premium
├── notifications
├── projection-simulator
├── feedback
├── install-app
├── admin
└── wiki
```

The `(tabs)` route group is invisible in URLs, so the canonical product paths remain `/today`, `/history`, `/quick-log`, `/insights` and `/meals`. Secondary protected screens remain sibling stack routes rather than hidden tab entries.

`src/app/(protected)/_layout.web.tsx` is unchanged in ownership: web still uses `AuthenticatedSessionRuntime.web.tsx` + `AuthenticatedWebShell.web.tsx`. `src/app/(protected)/(tabs)/_layout.web.tsx` is intentionally a transparent `Slot`, so native tab architecture does not create a second web navigation system.

### 2. Intentional primary-tab state retention

`NativeProtectedTabs.tsx` uses Expo Router `Tabs` with:

- `backBehavior="history"`;
- `lazy: true`;
- `freezeOnBlur: true`;
- `popToTopOnBlur: false`;
- a stable `today` initial tab.

This keeps each visited primary route mounted in the navigator/state model instead of reconstructing app navigation through Zustand/React `activeTab` state. The existing retired Expo↔legacy active-tab bridge is not restored.

Runtime proof that real feature scroll offsets survive representative native tab switching is still required later because the current native protected feature bodies remain Phase 1 compile-safe surfaces rather than the final native list implementations.

### 3. Native stack/back ownership

`NativeProtectedStack.tsx` uses Expo Router `Stack`, keeps the tab navigator as the protected root, and places secondary destinations above it with native-stack headers and `gestureEnabled: true`. No custom `BackHandler`, browser history, `Platform.OS` business routing or React-state screen swapping was introduced.

`unstable_settings.initialRouteName` is declared at the protected stack and tab group boundaries so deep-linked secondary routes can be restored with an intentional protected root behind them rather than constructing a second navigation state machine.

Actual iOS interactive-back and Android back/predictive-back behavior remains a device/native-build evidence item.

### 4. Safe areas and system chrome

The root `SafeAreaProvider` remains authoritative. Primary tab scenes derive top and landscape side insets through `useSafeAreaInsets`, while the bottom-tab navigator owns its native bottom-bar geometry. Secondary stack screens keep the native-stack header as the top inset owner and apply bottom/landscape side insets at the stack content boundary instead of browser fixed-navigation calculations. The protected stack also owns the status-bar content style from the shared fitmacros light/dark theme. Android system navigation-bar appearance remains platform-default in this source checkpoint; device visual QA remains deferred rather than adding an unverified native dependency merely for cosmetic control.

No Android/iOS generated native project was edited; CNG ownership remains unchanged.

### 5. Auth/deep-link return intent without a second link listener

Phase 2B already established Expo Router/linking plus a provider-specific email-link listener. Phase 2C does **not** add a second ordinary-link subscription.

A native-specific `AuthRouteBoundary.native.tsx` now preserves a validated protected `returnTo` path when a logged-out deep link must pass through `/login` and, when necessary, `/onboarding`. `nativeAuthReturnIntent.ts` reuses the canonical `deepLinkIntent.ts` route contract and rejects public/auth/onboarding/unknown destinations. Once authentication/onboarding resolves, native navigation returns to the original protected path instead of always forcing `/today`.

Authenticated deep links that arrive while Firebase/session restoration is in progress remain on their original Expo Router route behind the existing single protected loading boundary; no additional startup loader/state machine was introduced.

## Code-audit evidence recorded now

The following dependency-free source audits pass in this repository:

- `node scripts/validate-phase2c-native-shell.mjs` — PASS;
- `node scripts/validate-phase2b-native-auth-links.mjs` — PASS;
- `node scripts/validate-phase1h-auth-session.mjs` — PASS;
- `node scripts/validate-phase1i-protected-features.mjs` — PASS;
- `node scripts/validate-expo-routing.mjs` — PASS;
- `node scripts/validate-phase1f-routing.mjs` — PASS;
- `node scripts/validate-phase1l-native-compile-gate.mjs --source-only` — PASS after reconciling its stale exact Expo-plugin string check with the already-approved Phase 2B variant-scoped native auth plugin list.

The historical route validators were updated only where the five canonical primary routes moved under the invisible `(tabs)` route group. Their canonical URL assertions remain unchanged.

## Deferred validation / evidence

By explicit user instruction, dependency-backed and native runtime validation is intentionally deferred until later substantial progress. The following are **not** claimed as passed:

- `npm run migration:phase2c:validate` (Vitest + strict TypeScript);
- clean CNG/prebuild after the full current dependency lock is reconciled;
- iOS compile/launch;
- Android compile/launch;
- EAS builds;
- real-device tab state/scroll restoration;
- iOS interactive-back behavior;
- Android back/predictive-back behavior;
- system-bar/safe-area visual QA on representative devices;
- foreground/resume/deep-link restoration QA;
- auth/onboarding `returnTo` lifecycle QA on devices.

Phase 2A/2B external gates remain pending exactly as previously recorded.

## Stop boundary

This was the Phase 2C stop boundary at delivery time. On 2026-09-12 the user explicitly accepted Phase 2C for sequencing for now and later authorized Phase 2D; the deferred Phase 2C runtime/native evidence above remains open.
