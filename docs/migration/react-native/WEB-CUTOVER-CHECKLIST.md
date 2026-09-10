# fitmacros Phase 1M web/PWA cutover checklist

Status: **Expo production active; forward legacy runtime retired; stability/native hard-exit pending**

The user explicitly approved direct production cutover on 2026-09-09 after the final audit and focused evidence. Do not turn this checklist into one giant recursive validation command; remaining items are live verification/stability evidence, not permission gates for another validation loop.

## Source, parity and rollback

- [x] Latest migration repository checkpoint is user-approved through Phase 1L sequencing.
- [x] Phase 1M parity ledger covers every current production/static route and production integration contract.
- [x] Immutable legacy recovery archive/checkpoint is retained by migration records.
- [ ] `LEGACY-PORT-LEDGER.md` is reconciled immediately before cutover/freeze.
- [x] Separate frozen legacy rollback repository exists and was successfully built in StackBlitz (`npm ci` + Vite build + 29 public prerenders + SEO validation).
- [ ] If a rollback rehearsal is repeated, use the frozen legacy repository artifact; do not reconstruct Vite/Capacitor in the forward repo.

- [x] Forward `npm run dev` / `build` / `preview` are Expo-owned.
- [x] Forward `src/legacy-app`, Vite application bootstrap/config and Capacitor runtime ownership are retired.
- [x] Expo Router directly owns protected web route entries and authenticated shell/navigation ownership.
- [ ] Protected feature presentation is fully migrated to shared RN/RNW ownership.
- [ ] Native protected routes are full feature-parity RN screens.

## Build and focused regression

- [ ] Clean dependency install succeeds from committed lockfile in the cutover environment.
- [x] `npm run migration:phase1m:test` passes — 92/92 on the cutover checkpoint.
- [x] `npm run expo:typecheck` passes.
- [x] `npm run web:build` produced the Expo static `dist/` output with 100 routes before the config switch; corrected cutover validator now supports the active Expo Vercel config.
- [ ] No unexplained application assertion/build failure remains.

## Production-like Vercel preview

- [x] `vercel.expo-preview.json` preserves production security/SEO header semantics.
- [x] Firebase `/__/auth/(.*)` helper rewrite is present.
- [x] Expo static clean-URL routing replaces legacy `.html`/SPA fallback rewrites.
- [ ] Preview is deployed with the intended production client-safe environment key classes.
- [ ] `npm run migration:phase1m:preview:smoke -- https://<preview-host>` passes.

## Route parity and SEO/static HTML

- [ ] Every indexable public route is reachable at the same canonical path.
- [ ] All 16 article slugs are reachable and statically meaningful before hydration.
- [ ] `/login` and utility routes preserve noindex behavior.
- [ ] onboarding/protected/context routes remain noindex/nofollow/noarchive as applicable.
- [ ] titles/descriptions/canonicals/social metadata are correct.
- [ ] sitemap/robots route set is correct and protected/user content is excluded.

## PWA and root assets

- [ ] Manifest and icons are reachable and installability passes.
- [ ] Installed-PWA service-worker registration/update activation passes.
- [ ] Offline shell/recovery works without reload loops.
- [ ] Firebase/Auth/Paddle/ads/analytics/observability provider paths remain network-only where required.
- [ ] `/ads.txt`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/sw.js` and required root assets return correctly.

## Firebase/auth/data/Functions

- [ ] Existing Firebase test account signs in through the Vercel preview.
- [ ] Provider login handoff does not insert a second full-screen auth-route loader before the protected bootstrap loader.
- [ ] BottomNav/TopNav/More protected navigation updates the canonical Expo URL and requested screen without bouncing back to `/today`.
- [ ] Existing UID/session/onboarding routing remains unchanged.
- [ ] Existing profile/log/target/template/Brain-memory/entitlement data is readable.
- [ ] Representative writes remain schema-compatible.
- [ ] server-owned Function mutations remain authoritative.
- [ ] Firebase auth callback/helper flow works through the Vercel rewrite.

## Brain/domain and core product

- [ ] Brain golden/focused regression passes.
- [ ] onboarding
- [ ] Today logging/adjustments/deletion
- [ ] History/ranges/historical targets
- [ ] Quick Log
- [ ] Meals/templates/auto-log
- [ ] Insights
- [ ] Projection
- [ ] Profile/targets/account lifecycle
- [ ] Premium entitlement display
- [ ] Notifications/More/settings
- [ ] scanner/assisted entry web behavior
- [ ] Admin/Wiki/remaining protected web utilities

## Billing, ads, consent, analytics and observability

- [ ] Paddle checkout works in the intended preview/test environment.
- [ ] Paddle customer portal and entitlement refresh/sync work.
- [ ] RevenueCat/other native provider code is not initialized by web.
- [ ] current AdSense rollout/config loads only when allowed.
- [ ] Premium/ad-free suppression remains correct.
- [ ] consent gating remains correct before analytics/ads initialization.
- [ ] representative analytics events are consent-gated and not duplicated.
- [ ] Turnstile-backed public submission succeeds/fails safely.
- [ ] observability release/environment identity is correct.

## Security/accessibility/runtime quality

- [ ] Root-shell correction is verified in both a normal browser profile and a fresh Incognito window; normal-browser rendering is now visibly restored, while a post-fix Incognito rerun remains outstanding.
- [ ] Public marketing/auth web surfaces retain the independent public theme regardless of authenticated light/dark/system or accent preference; the current public palette should visually match the approved dark baseline until redesign.
- [ ] Public header fitmacros gradient mark remains visible after static render + hydration.
- [ ] `/login` Google/Facebook/email controls remain readable in the independent public theme scope.
- [ ] Google popup login completes without an indefinite handoff loader or manual refresh.
- [ ] Representative protected pages receive the authenticated light/dark/system theme and accent without restyling public pages.
- [ ] After the initial authenticated bootstrap completes, Today/History/Quick Log/Insights/Meals navigation never replaces the mounted app with a full-screen loader.
- [ ] A genuinely cold protected screen may show its existing content skeleton, but an already-ready screen renders immediately with no forced minimum skeleton duration.
- [ ] Bottom navigation retains safe content clearance without any scrolling-content fade/mask or nav scrim.
- [ ] CSP/COOP/security headers remain correct; do not weaken the existing `same-origin-allow-popups` policy merely to suppress browser popup diagnostics.
- [ ] no unintended provider origin is introduced.
- [ ] no new console/accessibility noise exists in the touched/cutover scope.
- [ ] keyboard/focus/contrast/semantic checks are acceptable on representative public/auth/protected pages.

## Native viability required by the Phase 1 hard exit

- [ ] clean iOS development build compiles.
- [ ] clean Android development build compiles.
- [ ] representative protected route launches in iOS development build without platform import/runtime crash.
- [ ] representative protected route launches in Android development build without platform import/runtime crash.

Native product polish remains Phase 2; basic architecture viability is a Phase 1 blocker.

## Cutover authorization and post-cutover monitoring

- [x] User explicitly approved production web/PWA cutover on 2026-09-09 and waived a separate preview deployment in favor of direct production verification.
- [ ] Expo candidate is promoted to production Vercel ownership.
- [ ] live public/auth/protected/PWA/integration smoke passes on `fitmacros.app`.
- [ ] production monitoring remains stable for the agreed observation window.

Only after stable production verification may the legacy items in `LEGACY-RETIREMENT-MANIFEST.md` be removed from the active branch.
