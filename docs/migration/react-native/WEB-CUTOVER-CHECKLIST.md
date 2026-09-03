# fitmacros Phase 1 web/PWA cutover checklist

This checklist is intentionally dormant during Phase 1A. It becomes the production gate only after all required Phase 1 migration work reaches parity.

Production cutover is prohibited until every required item is checked with evidence and the user explicitly approves cutover.

## Source and rollback

- [ ] Latest migration repository checkpoint is approved.
- [ ] Immutable legacy React/Vite recovery tag/branch is confirmed.
- [ ] Current production Vercel deployment identifier/hash is recorded.
- [ ] `LEGACY-PORT-LEDGER.md` has no unresolved production fixes.
- [ ] Rollback procedure has been rehearsed against a production-equivalent environment.

## Build and dependency reproducibility

- [ ] Clean `npm ci` succeeds from committed lockfile.
- [ ] Expo dependency/doctor/config checks pass or have an explicitly accepted upstream blocker.
- [ ] Expo web static export is reproducible from clean state.
- [ ] Repository validators pass against the new architecture.

## Route parity

- [ ] Every indexable public route is present at the same canonical path.
- [ ] `/login` and utility routes preserve noindex/resolver behavior.
- [ ] Every protected route is present and remains noindex/nofollow/noarchive.
- [ ] More/settings contextual routes behave as intended.
- [ ] old URLs do not break; redirects/rewrites are verified.

## SEO/static HTML

- [ ] Indexable public routes contain meaningful static HTML before client hydration.
- [ ] Titles/descriptions/canonicals/social metadata are correct.
- [ ] Article slugs and structured data are preserved.
- [ ] Sitemap route set matches intended indexable routes.
- [ ] `robots.txt` is correct.
- [ ] protected/user data cannot be indexed.

## PWA

- [ ] Manifest is reachable and installability passes.
- [ ] Service worker registration/update behavior passes.
- [ ] offline shell behavior passes.
- [ ] network-only provider paths remain network-only where required.
- [ ] stale-build recovery does not create reload loops.
- [ ] update activation/recovery has been tested on an actually installed PWA.

## Root/public files

- [ ] `/ads.txt` returns the required plain-text content/headers.
- [ ] `/robots.txt` is correct.
- [ ] `/sitemap.xml` is correct.
- [ ] manifest/icons are reachable.
- [ ] required `.well-known`/association assets are correct where applicable.

## Firebase/auth/data

- [ ] Existing Firebase users can sign in.
- [ ] Existing UIDs remain unchanged.
- [ ] Existing profile/log/target/template/Brain-memory/entitlement data is readable.
- [ ] writes remain schema-compatible with legacy data.
- [ ] server-owned Function mutation paths remain authoritative.
- [ ] Firebase auth helper rewrite/callback behavior is verified on Vercel.

## Brain/domain

- [ ] Brain scenario regression suite passes.
- [ ] architecture boundary tests pass.
- [ ] date/day-key behavior is verified.
- [ ] onboarding/targets/adherence/consistency/guidance/projection outputs match approved behavior.

## Core product flows

- [ ] onboarding
- [ ] Today/daily logging/adjustments/deletion
- [ ] History/ranges/historical targets
- [ ] Quick Log
- [ ] Meals/templates/auto-log
- [ ] Insights
- [ ] Projection
- [ ] Profile/photo/targets
- [ ] Premium entitlement display
- [ ] Notifications
- [ ] More/settings/account lifecycle
- [ ] scanner/assisted entry web behavior
- [ ] Admin/Wiki/remaining protected utilities

## Billing

- [ ] Paddle web checkout works in intended environment.
- [ ] customer portal behavior works.
- [ ] entitlement refresh/sync works.
- [ ] RevenueCat/native module is not initialized in web output.

## Ads/consent/analytics

- [ ] current AdSense rollout state is preserved.
- [ ] premium/ad-free users remain suppressed.
- [ ] consent gates work.
- [ ] analytics events remain consent-gated and not duplicated.
- [ ] public pages remain consistent with current ad policy.

## Security/accessibility/observability

- [ ] CSP/security headers are revalidated for new output/provider paths.
- [ ] no unintended provider origins were added.
- [ ] no new web console warnings in touched scope.
- [ ] semantic web/keyboard/focus/contrast checks pass.
- [ ] error/observability release identifiers are correct.

## Native viability required before Phase 1 retirement

- [ ] clean iOS development build compiles/launches from the universal repo.
- [ ] clean Android development build compiles/launches from the universal repo.
- [ ] representative protected route launches without platform import/runtime crash.

Native polish is not required for Phase 1 cutover, but architecture breakage is a blocker.

## Explicit approval

- [ ] User explicitly approves production web/PWA cutover.

Only after successful production verification may Vite/Capacitor be retired from the active frontend branch. Legacy recovery history remains preserved.
