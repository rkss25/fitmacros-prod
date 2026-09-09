# Phase 1J — Web-only integrations inside the universal repo

Date: 2026-09-08
Status: implementation candidate; Phase 1E formally validated; Phase 1F–1J formal chain pending rerun after the Expo/Vite client-environment bridge correction

> **Current checkpoint disposition — 2026-09-08:** Phase 1E–1J are accepted at the user-approved audited checkpoint. Any older text below describing recursive/chained validation, deferred acceptance, or a requirement to rerun already-proven prerequisite phases is retained only as historical evidence. Current validation is phase-local and proportional; `docs/migration/react-native/VALIDATION-MATRIX.md` and `PHASE-1E-J-CODE-AUDIT.md` record the controlling policy/evidence.

## 2026-09-08 final-gate orchestration recalibration

`npm run migration:phase1j:validate` is now a linear final acceptance gate rather than a recursively nested chain. It runs the Phase 1C–1J source audit once, each Phase 1E–1J focused test suite once, one strict TypeScript check, one isolated native-prebuild validation, one Expo static web build, the semantic Phase 1G exported-public-content check and full PWA validation. Individual Phase 1F–1I `:validate` commands are phase-local and no longer rerun earlier accepted phases.

No master-plan acceptance requirement was deleted: this change removes duplicate execution and false copy-string coupling only. Phase 1K remains outside scope.

## Sequencing authority

The user explicitly accepted Phase 1I for migration sequencing on 2026-09-07 and authorized Phase 1J as the final implementation phase for this session. The formal Phase 1E through Phase 1I dependency-backed gates remain deferred and must still be run/recorded. This document does not relabel those deferred commands as passing evidence.

React/Vite remains the production/reference web/PWA owner until Phase 1M cutover. Phase 1J only moves browser-provider ownership behind explicit web integration boundaries that are also consumable by the Expo web runtime.

## Controlling master-plan ledger

| # | Controlling Phase 1J requirement | Current implementation | Candidate state |
| --- | --- | --- | --- |
| 1 | Paddle checkout/portal remains web-only behind `BillingService.web`; preserve price/environment behavior and backend entitlement sync. | `src/platform/billing/billingService.web.ts` remains the sole migration-side Paddle provider adapter. Premium/Profile web surfaces now obtain Paddle provider methods through that adapter while current `paddleBilling.js`, Firebase Functions endpoints and `users/{uid}/entitlements/premium` ownership remain unchanged. `BillingService.native` remains RevenueCat-RN pending and contains no Paddle provider. | implemented |
| 2 | AdSense remains web-only behind a web ad renderer / `AdsService.web`; preserve ADS rollout, consent, Premium and placement gates; never initialize AdSense in native bundles. | `AdSlot.jsx` now obtains AdSense/provider runtime methods through `AdsService.web`. `AdPlacement.web.tsx` is the explicit transitional web renderer and `AdPlacement.native.tsx` is a native no-op. Existing `adsConfig`, consent, Premium/ad-free and runtime-host gates remain authoritative. | implemented |
| 3 | Cloudflare Turnstile remains web-specific where current public submission/bot-protection flows require it. | `src/platform/bot-protection/**` defines a Turnstile web adapter and native no-op boundary. Contact/Feedback/PublicBotProtection consume the web adapter, and the Expo `/contact` route now renders the current provider-backed Contact form instead of the Phase 1G static deferral note. Existing Functions submission/security contracts are unchanged. | implemented |
| 4 | GA4/gtag and current web observability remain web adapters behind shared event definitions and consent checks. | `analytics.js` keeps `eventCatalog` routing and `canTrackAnalytics()` gating but now exposes explicit idempotent `initAnalyticsRuntime()`. `AnalyticsService.web` owns that initializer and the Phase 1J web bootstrap starts it; `+html.tsx` still does not inject unconditional GA/AdSense runtime scripts. | implemented |
| 5 | Sentry/equivalent web error reporting stays platform-separated and uses consistent release/environment naming. | `src/platform/observability/**` adds web/native service boundaries plus a provider-neutral sink. Shared `transport.js` no longer imports browser Sentry directly. Sentry and shared observability context continue using the same `runtimeConfig.app.env` and `runtimeConfig.app.version` identity. | implemented |
| 6 | Browser-only providers must not be imported at top level by universal/native modules; StackBlitz/web export must not fail from native/runtime leakage. | `src/platform/web-integrations/webIntegrationRuntime.web.ts` is the explicit browser-provider composition owner for billing/ads/analytics/Turnstile/observability. Expo `WebPlatformBootstrap.web` and legacy Vite `main.jsx` use that same owner. Native/universal bootstrap/service/AdPlacement surfaces contain no Paddle, AdSense, GA, Turnstile or Sentry browser provider code. | implemented |

## Architecture notes

- Provider-specific web behavior is composed only by `.web` owners. Shared contracts/status/sink code contains no DOM/browser provider initialization.
- The current React/Vite production runtime continues using the same underlying provider implementations during the dual-runtime window; Phase 1J changes ownership boundaries, not provider/product semantics.
- Existing Paddle price IDs/environment and Functions entitlement synchronization remain in their current owners. No billing product IDs, Functions contracts or Firestore entitlement documents changed.
- Existing ADS rollout configuration, host restrictions, consent/Premium gates and AdSense publisher/placement semantics remain unchanged.
- Turnstile remains a browser-only anti-bot surface; native public submission/provider requirements are not introduced here.
- Native analytics/crash reporting, RevenueCat React Native and AdMob remain Phase 2 provider work.

## Validation

AI/source candidate validation for this delivery:

```text
npm run migration:phase1j:source:validate
PASS
```

The formal dependency-backed gate is:

```text
npm run migration:phase1j:validate
```

That command intentionally begins with `migration:phase1i:validate`, which in turn settles the previously deferred Phase 1E → 1F → 1G → 1H gates before Phase 1I and then Phase 1J focused tests/typecheck/Expo web export/PWA validation.

Actual native iOS/Android compile/launch evidence required by the broader Phase 1 feature/native gate is still separate; a source-only native boundary or CNG generation must not be represented as device/native runtime proof.

### Deferred-chain validation progress

The home validation work has now resolved the earlier TypeScript and Vitest-discovery blockers. Phase 1E passes its full formal dependency-backed gate. The next chained run also passes Phase 1F source/routing validation, 2/2 focused files / 8/8 TypeScript tests and repository `tsc --noEmit`, then reaches Expo static web export.

The Vite avatar-query blocker is already corrected: profile avatars use the existing `/avatars/*.svg` public assets and no `?url` imports remain. The Expo companion pins (`react-native-reanimated` 4.5.1 and `react-native-worklets` 0.10.1) and the scoped `xcode -> uuid` 11.1.1 override also remain intact.

The user's next real `npm run expo:web:build` proved that the prior public-copy blocker is cleared: the recursive public-folder probe passed, Expo Router entered static rendering and 2,345 modules bundled. The next failure occurred in the Node/static-render bundle because `runtimeConfig.js` dereferenced `VITE_APP_ENV` from an undefined Vite `import.meta.env` object.

That failure exposed one shared Phase 1D/1J integration root cause rather than a Paddle/AdSense/Turnstile behavior defect. The VITE→EXPO_PUBLIC mapping contract existed, but several existing provider/runtime owners still bypassed it. They now consume `readClientEnvironment()`; Vite keeps its current environment during the dual-client window, Expo receives the mirrored `EXPO_PUBLIC_*` values, and server-only environment remains separate. No provider ID, entitlement, ADS/consent gate, event schema or submission contract changed.

The Phase 1D source validator now verifies actual environment-boundary consumption, synchronized Vite/Expo aliases and absence of direct `import.meta` environment reads outside the shared boundary. `npm run migration:phase1c-j:source:validate` passes, and an isolated Node no-Vite fallback smoke passes. The next narrow dependency-backed check remains `npm run expo:web:build`; only after it passes should `npm run migration:phase1j:validate` be rerun. Phase 1J remains an implementation candidate; Phase 1G–1J are not inferred as formally passed from source evidence.

## Stop boundary

Stop at Phase 1J for this session. Phase 1K Vercel/build/release-pipeline migration is not authorized in this implementation. After this candidate is reviewed, run the deferred validation chain and prepare the requested continuation handoff for a new session.
