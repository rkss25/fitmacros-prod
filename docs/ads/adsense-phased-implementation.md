# AdSense phased implementation

_Last updated: 2026-07-10_

This document records the production-safe display AdSlot rollout for fitmacros. It intentionally covers normal web display ads only.

## Scope freeze

In scope: manual display `AdSlot` placements in authenticated content screens, centralized publisher/slot/runtime/consent/premium gates, `public/ads.txt`, documentation, privacy/cookie copy, and validation coverage.

Out of scope: Rewarded or gamified ads, AdMob/native ad inventory, Auto Ads, public-page ads, and ads inside camera, scanner, composer, modal, onboarding, checkout, account deletion, or privacy-sensitive flows. Rewarded ads must be designed later as a separate fraud-protected credit system.

## Runtime decision order

Live AdSense requests are blocked unless every gate passes: global ads enabled, `VITE_ADSENSE_LIVE_ENABLED=true`, script enabled, placement enabled, not native shell, not localhost/WebContainer/StackBlitz/staging/preview, host exactly `fitmacros.app` or `www.fitmacros.app`, marketing consent accepted, ad-free entitlement resolved, user not premium/ad-free, and publisher plus placement slot ID configured.

The safety rule is to prevent the live script/request from loading when a gate fails. Do not load live AdSense and then hide it with CSS.

## Config ownership

- `src/lib/config/adsConfig.js` owns publisher ID, live kill switch, runtime host rules, placements, and per-placement slot environment keys.
- `src/lib/ads/adRuntimeGuards.js` owns production host, preview, WebContainer, staging, localhost, native-shell, and configured-placement decisions.
- `src/components/ads/AdSlot.jsx` owns consent and premium gates before live rendering.
- `src/lib/ads/adsQaRuntime.js` owns dev/local/WebContainer placeholder helpers only.

Feature screens should only pass a placement key. They must not hard-code publisher IDs, slot IDs, runtime host rules, or premium/consent exceptions.

## Publisher and slot IDs

Publisher fallback: `ca-pub-1133564146278621`.

`public/ads.txt` contains:

```text
google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0
```

Per-placement slot env vars: `VITE_ADSENSE_SLOT_DASHBOARD_MAIN`, `VITE_ADSENSE_SLOT_HISTORY_MAIN`, `VITE_ADSENSE_SLOT_INSIGHTS_MAIN`, `VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY`, and `VITE_ADSENSE_SLOT_TEMPLATES_MAIN`. Keep defaults blank until matching manual Display ad units exist. Do not restore the old shared slot ID across all placements.

## Rollout and rollback

Current stage is R0: guards, docs, tests, and `ads.txt` are ready, but `liveAdsEnabled` defaults to `false`. No live AdSense request should occur until production approval is confirmed, `VITE_ADSENSE_LIVE_ENABLED=true` is set on production, and real placement slot IDs are provided.

Rollback is one env/config change: set `VITE_ADSENSE_LIVE_ENABLED=false`. Per-placement rollback is removing that placement slot ID or disabling the placement in `adsConfig.js`.

## Crawler/demo account plan

After AdSense activation, create a dedicated non-admin free demo account with fake profile, logs, meals, templates, and insights data. Do not use a real customer account, admin account, or premium/ad-free account. Configure crawler access in AdSense after the account/site setup supports it.

## QA and invalid traffic rules

Allowed: placeholder previews in local/dev/WebContainer environments and automated tests proving guards block script loading.

Not allowed: clicking live ads, asking anyone to click live ads, repeatedly refreshing production to force impressions, loading live AdSense on local/preview/staging/native shells, or allowing QA bypass on production hosts.

## Validation

Run: `npm run ads:validate`, `npm run lint`, `npm run lint:typography`, `npm run lint:typography:contrast`, `npm run test`, `npm run build`, `npm run baseline:validate`, and `npm run mobile:validate`. When full test is too slow or times out, run targeted ads tests and report the full-test timeout honestly.
