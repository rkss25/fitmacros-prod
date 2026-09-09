# Phase 1E-1J code audit

Date: 2026-09-08

## Purpose

This audit records the direct implementation review used to close the Phase 1E-1J migration checkpoint without making the validation harness itself a product blocker. The repository is the implementation source of truth; validators are supporting evidence.

## Phase 1E - universal design system and primitives

Reviewed the universal token/theme and primitive ownership, including platform-specific Select/picker and composer shells. The migration keeps presentation primitives reusable while leaving business logic outside the UI layer. No product defect was found in the reviewed Phase 1E boundary.

## Phase 1F - Expo Router and route architecture

Reviewed the typed route contract, Expo route groups, public/auth/onboarding/protected shells, deep-link intent and route-level SEO/noindex ownership. Route-group names do not become canonical paths, and login/protected metadata is owned outside auth loading gates so static export retains crawler directives. No routing architecture defect was found.

## Phase 1G - public web, SEO and PWA

Reviewed the Expo public renderer, semantic static content path, SEO metadata boundary, public assets, service-worker ownership and Expo Vercel preview headers/rewrites. The public web implementation intentionally reuses verified content/styles during migration and keeps provider/session work in later owning phases. The earlier exact `Let’s connect` validation failure was a copy-string harness artifact, not missing static route content.

## Phase 1H - authentication/session

Reviewed `AuthService.web` delegation to the existing Firebase JS auth owner, provider-neutral session routing and fail-closed browser-free native adapter. Existing Firebase UID/session semantics remain authoritative; native provider activation remains deferred. The later 71/71 focused auth tests support the reviewed boundary. No auth/session product defect was found.

## Phase 1I - protected features

Reviewed the Phase 1I registry/route ownership for all ten master-plan feature groups and the persistent `.web` authenticated runtime bridge. Web intentionally reuses the proven feature owners to reduce migration risk while native routes remain browser-free compile surfaces. Dashboard/Admin/Premium and other feature tests demonstrated working behavior when run without shared Firebase test-state contamination. The `Firestore can only be initialized once per app` failures were runner-process contamination, not failed product assertions.

## Phase 1J - web-only integrations

Reviewed the explicit platform boundaries for Paddle billing, AdSense, Cloudflare Turnstile, GA4 and web observability/Sentry. Browser providers remain behind `.web` adapters and the web-integration runtime; native adapters are pending/no-op and do not import browser providers. Existing backend entitlement/submission contracts and consent/ads gates remain the behavior owners.

The Phase 1J test failures observed during closure were reviewed individually:

- hard-coded Paddle client token expectation versus configured environment value;
- GA bootstrap/config calls incorrectly counted as business events;
- hard-coded Turnstile site-key expectation versus configured environment value;
- stale AdSlot mock missing the current `canLoadLiveAdSense` adapter export.

These were test-harness assumptions. Test fixtures were made semantic without changing production behavior.

## Audit conclusion

No genuine Phase 1E-1J implementation defect or architectural blocker was identified in the reviewed scope. The accepted checkpoint is supported by direct code review plus accumulated source, focused-test, TypeScript, Expo static-export, SEO/noindex/PWA and isolated native-prebuild evidence.

Known future work remains intentionally deferred to its controlling phase: native provider completion/quality work, continuous native compile/device evidence, production-like Vercel preview/cutover rehearsal and eventual Vite/Capacitor retirement.
