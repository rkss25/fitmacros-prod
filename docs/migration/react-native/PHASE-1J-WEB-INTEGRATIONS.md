# Phase 1J — Web-only integrations inside the universal repo

Date: 2026-09-07
Status: implementation candidate; formal dependency-backed validation deferred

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

### Deferred-chain validation attempt

The first home run of the chained formal validation reached the upstream Phase 1E TypeScript gate. Phase 1E source validation and its 8 focused tests passed, then repository `tsc --noEmit` reported 60 strict typing errors across 15 migration files. Because every later formal phase command chains Phase 1E, the subsequent Phase 1F–1J attempts stopped at that same upstream failure and are not separate phase-specific failures.

A focused behavior-preserving typing correction is now pending dependency-backed rerun. Phase 1J remains an implementation candidate; no formal Phase 1E–1J pass is recorded yet.

## Stop boundary

Stop at Phase 1J for this session. Phase 1K Vercel/build/release-pipeline migration is not authorized in this implementation. After this candidate is reviewed, run the deferred validation chain and prepare the requested continuation handoff for a new session.
