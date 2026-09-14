# Phase 2 native release parity — Increment 2

**Date:** 2026-09-14  
**Workflow:** Workflow 1 — StackBlitz/GitHub-backed source implementation  
**Status:** IMPLEMENTED — runtime/native/provider validation deferred

## Scope

This increment closes only verified first-release native parity gaps identified by the Workflow 1 completion audit. It does not broaden Phase 2L into speculative background/health work and it does not mark Phase 2M passed.

## Implemented

- Native Profile now exposes avatar/photo management through React Native primitives. `expo-image-picker` provides contextual library/camera selection; `expo-image-manipulator` prepares bounded embedded JPEG data; the existing shared `photoURL` + focus contract is preserved. No new Firebase Storage ownership or schema migration was introduced.
- Native profile-photo quota uses the existing authenticated Firebase Functions contract. Browser `localStorage` quota caching is not copied into native.
- Native account lifecycle now supports status, 7-day grace deletion, immediate deletion, restore, and a protected-runtime restore guard using the existing server-owned Functions. Normal product-store hydration is withheld while a deletion grace period is active.
- A navigation-owned native More/settings surface exposes existing canonical Profile, Premium, Notifications, Projection, support/contact/legal and account destinations without inventing a `/more` route or showing the PWA install prompt. Admin/Wiki stay intentionally web-focused.
- Native authenticated Function requests identify `platform` and the affected quota/account-lifecycle endpoints accept the established no-`Origin` native HTTPS request shape only while still requiring Firebase bearer authentication. Browser Origin allowlists remain unchanged.
- `profileImages`, `usageQuota`, and `accountLifecycle` are activated in the native data service. The remaining pending Firebase seams are `brainMemory`, `sessionWarmup`, `adminClaims`, and `adminApi`.

## Consumer audit disposition

- **Brain memory:** not activated. Current native Today/Insights/product runtime does not consume persisted Brain memory; adding only a repository would be dead infrastructure rather than restoring verified product behavior.
- **Session warmup:** not activated. Existing warmup/recovery consumers are browser lifecycle specific; native auth/runtime already owns native session startup.
- **Admin claims / admin API:** remain web-focused because native Admin/Wiki intentionally hand off to fitmacros.app and the master plan permits platform specialization.

## Validation truth

- `npm run migration:phase2:parity:source:validate` — PASS.
- `npm run migration:phase2a2l:source:validate` — PASS.
- `npm run repo:hygiene:validate` — PASS.
- `npm run expo:forward:validate` — PASS.
- `npm run migration:phase1l:source:validate` — PASS.
- `npm run migration:phase1m:source:validate` — PASS, with the documented runtime evidence rows still open.
- `node --test functions/nativeEndpointOriginGuards.test.js` — PASS, 5/5.
- Dependency-backed app tests / strict TypeScript — not re-proven in this AI workspace because root dependencies are unavailable.
- Clean CNG/native compile with `expo-image-picker`, native avatar runtime, account deletion/restore device behavior, and native network recovery — DEFERRED — Workflow 2.
- Firebase Functions deployment — NOT PERFORMED; requires explicit user authorization after the full Functions suite is replayed.

## Release implications

`expo-image-picker` is a native dependency/config-plugin change, so the older Stage 6 iOS/Android compile evidence remains historical evidence for the previous checkpoint only. The newest repository requires clean CNG/native build validation under Workflow 2 before any release claim.

The Functions source changed for native Origin handling on quota/account-lifecycle endpoints. Deployment must remain gated by the repository Functions test suite and explicit authorization.
