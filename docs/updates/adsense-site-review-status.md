# AdSense site review status

_Last updated: 2026-07-10_

This status note records the external Google AdSense/Vercel setup state after the production-safe AdSlot runtime hardening work. Code remains the source of truth for implementation behavior; this file tracks operational steps that happen outside the repo.

## Current status

- `fitmacros.app` is added in Google AdSense.
- `public/ads.txt` is deployed and `https://fitmacros.app/ads.txt` is publicly reachable with `google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0`.
- AdSense site ownership is verified.
- AdSense review has been requested and the site status is **Getting ready**.
- Google CMP was selected for European regulations consent messaging with the 3-choice message: Consent, Do not consent, and Manage options.
- Auto Ads is off and should remain off for this rollout.
- Vercel Production should keep `VITE_ADSENSE_LIVE_ENABLED=false` while Google review is pending.
- `VITE_ADSENSE_PUBLISHER_ID=ca-pub-1133564146278621` may be present in Vercel Production; it is a public publisher ID, not a secret.

## Do not do while review is pending

- Do not turn on `VITE_ADSENSE_LIVE_ENABLED=true`.
- Do not enable Auto Ads.
- Do not add placeholder slot IDs such as `your_today_slot_id`.
- Do not add AdSense script snippets globally to `index.html` now that ownership is verified.
- Do not place ads on public pages.
- Do not test by clicking ads or asking anyone to click ads.

## Later, once AdSense says Ready

1. Create manual Display ad units:
   - `fm_web_today_dashboard_main`
   - `fm_web_history_main`
   - `fm_web_insights_main`
   - `fm_web_quick_log_after_sticky`
   - `fm_web_meals_templates_main`
2. Copy the real numeric slot IDs into Vercel Production env vars:
   - `VITE_ADSENSE_SLOT_DASHBOARD_MAIN`
   - `VITE_ADSENSE_SLOT_HISTORY_MAIN`
   - `VITE_ADSENSE_SLOT_INSIGHTS_MAIN`
   - `VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY`
   - `VITE_ADSENSE_SLOT_TEMPLATES_MAIN`
3. Enable only one low-risk placement first, preferably `insightsMain`, by setting only its slot ID.
4. Set `VITE_ADSENSE_LIVE_ENABLED=true` in Vercel Production.
5. Redeploy production so Vite bakes the env changes into the frontend bundle.
6. Test as a free user with marketing consent accepted on `https://fitmacros.app` only.
7. Verify premium/ad-free users, undecided consent, rejected marketing consent, localhost, Vercel preview, staging, StackBlitz/WebContainer, iOS shell, and Android shell still load no live AdSense script.
8. Prepare a non-admin free crawler/demo account with fake data and configure AdSense crawler access if required for authenticated pages.
9. Add Today and History after the first placement is stable; keep Quick Log and Meals last because they are closest to tap-heavy logging flows.
10. If anything looks risky, roll back by setting `VITE_ADSENSE_LIVE_ENABLED=false` and redeploying.

## Runtime owners

- `src/lib/config/adsConfig.js` owns publisher/slot/env config and the live kill switch.
- `src/lib/ads/adRuntimeGuards.js` owns production host, preview, WebContainer, staging, localhost, and native-shell blocking.
- `src/components/ads/AdSlot.jsx` owns consent and premium/ad-free gates before script loading.
- `docs/ads/adsense-phased-implementation.md` owns the durable rollout and rollback checklist.
