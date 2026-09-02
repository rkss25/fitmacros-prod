# fitmacros unified advertising ADS-0 baseline

Updated: 2026-09-02

## Purpose

This document freezes the verified ADS-0 baseline for the unified AdSense + AdMob program before ADS-1 implementation. It is based on the newest uploaded repository, not the older LVC-7 ZIP named in the 26 Aug 2026 plan.

ADS-0 is audit/documentation only except for correcting repository-owned documentation/validation hygiene. It does not enable ads, create ad units, install a CMP, install an AdMob bridge, change billing, or alter native runtime behavior.

## Current source of truth

- Uploaded repository: `fitmacros_ads_txt_crawler_hardening_full_repo(1).zip`
- Uploaded repository SHA-256: `2ee795a166312e389d6e76b8f04ef374f759546bebe74ba66b950dc49f2518e4`
- This repository supersedes the older plan baseline `fitmacros_adsense_lvc7_review_pending_full_repo.zip` for implementation work.
- The current repository contains all LVC-0 through LVC-7 work plus the 2026-09-02 `/ads.txt` crawler-delivery hardening and the 2026-08-31 StackBlitz lockfile stability hardening.

## External AdSense state

Latest repository/user-confirmed account evidence available for this audit:

- AdSense site: `fitmacros.app`.
- Latest explicitly recorded site-review state remains `Review requested / Getting your site ready to show ads`, submitted 2026-08-25. No newer Ready/rejection result was supplied for this ADS-0 audit.
- Policy Center was last explicitly confirmed as `No current issues` immediately before the 2026-08-25 resubmission. A newer authenticated Policy Center read is not available from repository/public-web evidence.
- On 2026-09-02, AdSense Sites was user-confirmed to show `Ads.txt status: Not found` even though the public URL visibly returned the correct seller line.
- The current public `https://fitmacros.app/ads.txt` fetch returns the exact seller line as plain text. Google account-side crawl/status refresh remains external state and cannot be inferred from the repository.

Hard gate remains unchanged: do not set `VITE_ADSENSE_LIVE_ENABLED=true` unless AdSense marks the site Ready and ADS-3 is explicitly approved.

## Production AdSense configuration boundary

Latest user-confirmed Vercel Production values recorded by the repository:

- `VITE_APP_ENV=production`
- `VITE_ADSENSE_PUBLISHER_ID=ca-pub-1133564146278621`
- `VITE_ADSENSE_LIVE_ENABLED=false`

All five AdSense placement slot variables remain intentionally unset:

- `VITE_ADSENSE_SLOT_DASHBOARD_MAIN`
- `VITE_ADSENSE_SLOT_HISTORY_MAIN`
- `VITE_ADSENSE_SLOT_INSIGHTS_MAIN`
- `VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY`
- `VITE_ADSENSE_SLOT_TEMPLATES_MAIN`

The committed `.env` and `.env.development` files do not contain live AdSense publisher/slot configuration. Production advertising values remain deployment configuration rather than source fallbacks.

## Publisher ownership and ads.txt consistency

Verified repository values are consistent:

- `index.html` ownership meta: `ca-pub-1133564146278621`.
- `public/ads.txt`: `google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0`.
- `public/ads.txt` is UTF-8 text with no BOM and a trailing newline.
- `vercel.json` has a dedicated `/ads.txt` response contract with `Content-Type: text/plain; charset=utf-8`, `Cache-Control: public, max-age=0, must-revalidate`, and `X-Robots-Tag: all`.
- `public/robots.txt` allows general crawling and does not block `/ads.txt`.
- `scripts/validate-adsense-runtime.mjs` now enforces the repository-owned `/ads.txt` content/header/crawler contract.

This 2026-09-02 hardening changes delivery/crawler behavior only. The authorized seller line itself was not changed.

## Current five web placements and render behavior

`src/lib/config/adsConfig.js` still owns the five established placement keys:

| Placement key | Screen | Current placement `enabled` |
| --- | --- | --- |
| `dashboardMain` | Today | `true` |
| `historyMain` | History | `true` |
| `insightsMain` | Insights | `true` |
| `quickLogAfterSticky` | Quick Log | `true` |
| `templatesMain` | Meals | `true` |

Each corresponding authenticated screen declares only its placement key through the shared `AdSlot` component. Public routes remain free of `AdSlot` placements.

Current live rendering still fails closed unless all existing web gates pass:

1. fitmacros marketing consent exists and is accepted;
2. premium/ad-free entitlement is resolved and does not grant ad-free access;
3. global AdSense live mode is enabled;
4. AdSense script mode is enabled;
5. the placement is enabled;
6. runtime is not Capacitor/native, localhost, StackBlitz/WebContainer, staging, Vercel preview, or another non-allowed host;
7. host is `fitmacros.app` or `www.fitmacros.app`;
8. publisher ID and that placement's slot ID are configured.

With the current Production live switch false and slot IDs unset, no live AdSense request should occur.

## Current release-validator constraint

`scripts/validate-ads-release-config.mjs` still treats `VITE_ADSENSE_LIVE_ENABLED=true` as requiring all five numeric slot IDs. This is the verified ADS-1 gradual-rollout blocker.

The current `placement.enabled` flag is also not a dedicated production rollout switch: all five conceptual placements are enabled today for shared/QA placement behavior. ADS-1 must separate placement existence from explicit live rollout activation.

## Consent and CMP state

The repository has a fitmacros-owned consent model with `necessary`, `analytics`, and `marketing` preferences. `useConsentPreferences()` restores/persists that state, and `AdSlot` requires an affirmative marketing decision before a live web ad path can be reached.

No provider-specific Google CMP/TCF readiness state, `canRequestAds`-equivalent web provider contract, or Google privacy-options reopen flow exists in the current code. The repository therefore cannot claim ADS-2 provider-consent readiness.

An externally configured Google Privacy & messaging/CMP account state is not provable from this repository. ADS-2 must verify the current Google account configuration before implementation and must keep the local fitmacros marketing preference as the additional product-policy gate.

## Premium/ad-free entitlement state

`featureKeys.adFree` remains the single product entitlement key. `usePremiumGateState(featureKeys.adFree)` is the shared selector used by `AdSlot`.

The current behavior is fail-closed while billing is unresolved: `pending` is true while billing is not ready or is loading, and `AdSlot` returns before script loading. When ad-free access is allowed for a resolved Premium user, the placement also returns before script loading.

Native billing is provider-independent: RevenueCat feeds the existing normalized billing/entitlement architecture rather than creating a separate ad-specific premium system.

## AdSense script and runtime boundary

`src/lib/ads/adsense.js` dynamically creates the AdSense script only when the live `AdSlot` path is reached. `index.html` does not contain the global `adsbygoogle.js` runtime script.

`src/lib/ads/adRuntimeGuards.js` continues to block the Capacitor native shell before any live AdSense request. This boundary is intact and must be preserved when provider-neutral policy is introduced.

## Native, RevenueCat, and Capacitor baseline

Verified from `package-lock.json` and native projects:

- `@capacitor/core`: 8.4.1
- `@capacitor/android`: 8.4.1
- `@capacitor/ios`: 8.4.1
- `@capacitor/cli`: 8.4.1
- `@capacitor/keyboard`: 8.0.5
- `@revenuecat/purchases-capacitor`: 13.2.2 resolved in the lockfile (`package.json` range remains `^13.2.1`)
- Android minSdk: 24
- Android compileSdk: 36
- Android targetSdk: 36
- iOS deployment target: 15.0
- Capacitor/native application ID: `app.fitmacros.app`

The 26 Aug plan's RevenueCat `13.2.1` wording is therefore stale as an exact resolved-version statement; the current lockfile resolves 13.2.2 without a package-range change.

Current native release readiness remains incomplete for store release. Real-device/provider/store/signing work remains outside ADS-0.

## Current AdMob state

No AdMob/native Mobile Ads dependency exists in `package.json` or `package-lock.json`, and no AdMob SDK/plugin is configured in the native Android/iOS projects.

`adsConfig.admob` remains a placeholder only. It contains Google test banner IDs and blank app/unit IDs, but it is not an implemented native adapter.

One stale placeholder detail was found: `adsConfig.admob.bannerUnitIds` does not currently include `insightsMain`, even though the unified plan selects Insights as the first native placement. ADS-1 should replace this placeholder shape with explicit Android/iOS namespaces rather than patching screen code.

## Current ads observability

There is no ads-specific eligibility/request/load telemetry catalog today.

The existing observability transport is reusable: `publishObservabilityRecord()` can store/throttle/send bounded operational records without importing Firebase or requiring a new backend. However `trackEvent()` is analytics-consent-gated, so ADS-1 should not rely on the analytics wrapper as the only ad-health path. A user can permit fitmacros marketing while declining analytics, and live ad health still needs bounded operational visibility before ADS-3.

ADS-1 should therefore add a small ads telemetry wrapper over the existing observability transport, with allowlisted fields/reason codes and no user IDs, nutrition data, ad IDs, consent strings, or creative/click payloads.

## ADS-0 baseline validation

Pre-edit repository-owned validators were run before ADS-0 documentation changes:

- `npm run ads:validate` - passed.
- `npm run ads:release:validate` - passed with live ads disabled.
- `npm run production:readiness:validate` - passed.
- `npm run deployment:validate` - passed.
- `npm run release:workflow:validate` - passed.
- `npm run native:release:validate` - passed with the existing well-known/store-release warnings only.
- `npm run repo:hygiene:validate` - initially failed because the active `CHANGELOG.md` had 252 lines; a failed dependency-install attempt also temporarily created `node_modules`, which was removed before handoff. The changelog line-count issue is corrected as non-runtime hygiene in this ADS-0 documentation handoff.

A clean `npm ci` was attempted but the execution environment could not resolve npm registry package downloads (`EAI_AGAIN`). Do not treat this as an application test failure. Dependency-backed lint/test/build validation must be reported as environment-blocked unless a later retry succeeds.

Post-edit ADS-0 documentation validation:

- `npm run ads:validate` - passed.
- `npm run ads:release:validate` - passed with live ads disabled.
- `npm run production:readiness:validate` - passed.
- `npm run deployment:validate` - passed.
- `npm run release:workflow:validate` - passed.
- `npm run repo:hygiene:validate` - passed after the pre-existing changelog line-count hygiene issue was corrected without removing changelog content.
- `npm run native:release:validate` - passed; existing warnings remain for the not-yet-published Apple associated-domain and Android Digital Asset Links files.
- `npm run release:plan -- CHANGELOG.md docs/updates/adsense-site-review-status.md docs/updates/adsense-admob-ads0-baseline.md` - classified the handoff as docs-only: no Firebase deploy, no Vercel deploy, no native sync, and no dependency install required for the changed files.
- `npm run release:validate` was attempted. It passed repo hygiene, deployment workflow, release workflow, production readiness, and public-content validation, then stopped at `npm run lint` because `eslint` was unavailable after the clean `npm ci` failed with `EAI_AGAIN`. Focused Vitest suites and `npm run build` were therefore not reached.

## ADS-0 conclusion

No urgent advertising runtime regression was found. The 2026-09-02 `/ads.txt` crawler hardening is present and preserves the seller line and live-ad kill switch. LVC-0 through LVC-7 behavior is still present. No rollback of the five web placements, consent gate, ad-free gate, dynamic script lifecycle, public-page ad-free rule, or native-shell AdSense block was found.

The meaningful gaps are the planned ADS-1/ADS-2 gaps rather than a regression: provider-neutral eligibility does not exist, per-placement live rollout controls do not exist, the release validator still requires all five slots, provider consent/CMP state is not integrated, and ad-specific minimum telemetry does not exist.

## Proposed ADS-1 implementation boundary - pending user approval

### Root cause

The existing implementation safely answers "may this web AdSense slot render now?" but does not model advertising as a provider-neutral product policy. It also overloads `placement.enabled` as a conceptual placement switch while the release validator assumes all five slot IDs must be configured when the single global live flag is on. That architecture cannot support one-placement-at-a-time rollout or later native AdMob reuse without duplicating policy.

### Smallest safe correction

1. Add one shared provider-neutral eligibility result with stable bounded reason codes.
2. Add explicit web per-placement live rollout switches, default false, without changing the five placement keys or screen API.
3. Add Android/iOS AdMob config namespaces and independent platform live switches only; do not install a native SDK.
4. Add a runtime provider resolver: browser/PWA -> AdSense, Android/iOS Capacitor -> AdMob, unknown -> no provider.
5. Keep `featureKeys.adFree` / `usePremiumGateState` authoritative and keep unresolved entitlement fail-closed.
6. Add a provider-consent input/state to the eligibility contract that defaults fail-closed until ADS-2 supplies real web CMP readiness.
7. Add bounded ad eligibility telemetry through the existing observability transport rather than the analytics-consent-gated wrapper.
8. Update release validation so global AdSense live mode can pass with one or more explicitly live-enabled, configured placements; a live-enabled placement without a valid slot ID fails, and live-disabled placements may remain unset.
9. Preserve current QA placeholder behavior and production QA lockout.

### Proposed ADS-1 files

Expected implementation files, subject to final release-plan verification immediately before coding:

- `src/lib/config/adsConfig.js`
- `src/lib/config/adsConfig.test.js`
- `src/lib/ads/adEligibility.js` (new)
- `src/lib/ads/adEligibility.test.js` (new)
- `src/lib/ads/adTelemetry.js` (new)
- `src/lib/ads/adTelemetry.test.js` (new)
- `src/lib/ads/adRuntimeGuards.js` only if the provider-neutral router can reuse rather than wrap its existing runtime facts without widening AdSense access
- `src/lib/ads/adRuntimeGuards.test.js` if that shared runtime surface changes
- `src/components/ads/AdSlot.jsx`
- `src/components/ads/AdSlot.test.jsx`
- `scripts/validate-ads-release-config.mjs`
- `scripts/validate-adsense-runtime.mjs`
- `docs/ads/adsense-phased-implementation.md`
- `docs/updates/adsense-admob-ads0-baseline.md`
- `src/features/wiki/wikiContent/billing.js`
- `CHANGELOG.md`

No screen file is expected to need provider-selection or consent logic. If ADS-1 can preserve the current screen placement calls unchanged, it should.

### ADS-1 validation target

- clean `npm ci`
- `npm run lint`
- focused ads/config/billing/consent/observability tests
- `npm run ads:validate`
- `npm run ads:release:validate`
- `npm run production:readiness:validate`
- `npm run deployment:validate`
- `npm run release:workflow:validate`
- `npm run repo:hygiene:validate`
- `npm run build`
- `npm run release:validate`
- `npm run release:plan -- <all ADS-1 changed files>`

### ADS-1 deployment scope

Expected: frontend/shared code and Vercel deployment after approval. No Firebase deployment. No AdMob dependency installation. No native Android/iOS config change. Native `cap:sync` is not required for ADS-1 under the unified advertising plan unless the final approved change set unexpectedly touches native dependency/config files.

## Hard stop

ADS-1 is not implemented by this ADS-0 handoff. User approval is required before significant ADS-1 code changes.
