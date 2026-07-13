# Phase 4 — performance, ads, and observability finalization

Updated: 2026-07-13

## Implemented

- Saved-meal template reads are bounded to 250 records in the client and Firebase Functions. The server rejects creates above that capacity for every access tier; existing free-plan limits remain unchanged.
- AppShell retains contextual route preloading but no longer preloads every authenticated screen after startup. The More overlay still receives a delayed idle preload.
- The performance validator rejects reintroduction of global all-route preloading.
- `ads:release:validate` requires explicit production publisher and slot IDs whenever live AdSense is enabled, verifies `ads.txt`, and preserves consent, premium, hostname, preview, and native-shell gates.
- `observability:validate` requires a remote production sink and ensures Firebase diagnostics route through the shared observability logger.
- `release:validate` includes the new Phase 4 gates.

## Deployment

Keep `VITE_ADSENSE_LIVE_ENABLED=false` until AdSense marks the site Ready. Live ads require `VITE_APP_ENV=production`, a valid publisher ID, and all five placement slot IDs.

Production must configure either `VITE_SENTRY_DSN` or `VITE_OBSERVABILITY_INGEST_URL`. Deploy Firebase Functions before or together with the client because the template capacity is server-enforced.

## Excluded

Rewarded ads, AdMob, Auto Ads, new placements, repository cleanup, and product redesign are not part of this phase.
