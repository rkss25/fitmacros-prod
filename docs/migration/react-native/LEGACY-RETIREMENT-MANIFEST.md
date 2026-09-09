# fitmacros legacy Vite/Capacitor retirement manifest

Status: **blocked — do not execute before stable Expo production verification**

Legacy recovery note (2026-09-09): a standalone frozen React/Vite rollback repository is now the required recovery safety mechanism before legacy ownership is removed from the forward Expo repository. This artifact must remain independent and deployable; do not use it as the source for forward migration work.

This file defines what Phase 1M may retire only after `fitmacros.app` has been explicitly promoted to the Expo web build and stable production verification has completed.

## Preconditions

Every precondition must be true before deleting anything listed below:

- Phase 1M cutover evidence gate is complete;
- user explicitly approved production cutover;
- Expo web is live on `fitmacros.app` through Vercel;
- production web/PWA/auth/data/integration monitoring is stable;
- rollback proof is retained;
- basic iOS/Android development compile/launch viability is evidenced;
- immutable legacy recovery archive/checkpoint remains available.

## Planned dependency retirement

After stable production verification only:

- `vite`
- `@vitejs/plugin-react`
- `@capacitor/cli`
- `@capacitor/core`
- `@capacitor/android`
- `@capacitor/ios`
- `@capacitor/app`
- `@capacitor/keyboard`
- `@capacitor-firebase/authentication`
- `@revenuecat/purchases-capacitor`

Do not remove a package merely because its name appears here. Re-audit current imports at retirement time; any still-legitimate historical/test/reference usage must be resolved deliberately.

## Planned bootstrap/config/script retirement

Candidates after stable production verification:

- `vite.config.js`
- root legacy `index.html`
- `src/main.jsx`
- `capacitor.config.json`
- legacy `cap:*` scripts in `package.json`
- legacy Capacitor/native readiness validators that no longer describe the active architecture
- legacy Vite prerender/build-only scripts that are unused by Expo and no longer retained for rollback/reference

Generated Capacitor native folders are not active migration source and must not be reintroduced.

## Must remain

Retirement must not delete or rewrite shared product/backend assets simply because they were also used by Vite/Capacitor:

- `src/core/engine/**`
- `src/domain/**`
- shared feature/business/data owners still consumed by Expo web
- Firebase Functions and Firestore/storage rules/indexes
- public SEO/PWA root assets
- current tests/fixtures that still protect shared behavior
- immutable migration/legacy recovery evidence

## Final retirement validation

After retirement, durable docs and validators must be updated so the active architecture no longer instructs future sessions to use Vite or Capacitor for production work. Historical migration evidence may still mention them for provenance.

Retirement is a separate post-production-verification implementation. This manifest is preparation only and does not authorize deletion in the current checkpoint.
