# fitmacros frozen legacy rollback repository

Date frozen: 2026-09-09

## Purpose

This repository is recovery material for the pre-corrective fitmacros React/Vite web application. It exists so the forward repository can complete the Expo/React Native Phase 1 architecture without retaining legacy application ownership solely for rollback safety.

Do not continue normal development from this repository. The forward Expo repository remains the active product/migration line.

## Source checkpoint

This artifact was created from the uploaded corrective baseline `fitmacros-phase1-corrective-baseline-2026-09-09.zip` with SHA-256:

`a374f5682ab4ec137205f1768bd0ff6d9de7e1b24578223b148d0790acd0a517`

The baseline already retained the legacy application runtime and preserved its prior Vercel deployment contract as `vercel.legacy.json`.

## Freeze operation

Only the rollback ownership/configuration was changed:

1. the baseline repository was copied intact;
2. `vercel.json` was replaced with the exact bytes from `vercel.legacy.json`;
3. rollback-identification documentation was added/updated.

The application implementation was not refactored, redesigned or cleaned up.

## Runtime/deployment ownership

This frozen repository intentionally preserves:

- Vite as `npm run dev`;
- Vite as `npm run build`;
- Vite as `npm run preview`;
- `src/main.jsx` and the legacy React application bootstrap;
- `src/legacy-app/**` ownership required by the legacy application;
- existing DOM/CSS feature implementations;
- Capacitor compatibility/dependencies and existing legacy native bridges;
- existing Firebase/Functions/data/Brain/billing/ads/consent behavior;
- the legacy Vercel rewrite/header/security contract as active `vercel.json`.

Expo migration files that were already present in the source checkpoint are left untouched. Their presence does not make this artifact the active Expo migration repository.

## Rollback deployment

A rollback deployment from this artifact should use the repository's normal Vercel project flow. `vercel.json` is already the legacy deployment configuration, so no manual config swap should be required before deploying this frozen copy.

Before using rollback in an incident, verify the deployment target/environment is the intended fitmacros production project and preserve the current production deployment identifier so returning to the forward build remains possible.

## Validation evidence at freeze

The freeze is considered structurally valid only when:

- `vercel.json` and `vercel.legacy.json` compare byte-for-byte equal;
- dependency installation succeeds;
- the legacy `npm run build` completes successfully;
- the resulting production build contains the expected Vite application entry and prerendered public HTML outputs.

Validation results for the delivered artifact are reported in the implementation handoff that created the ZIP.

## Freeze validation result — 2026-09-09

Completed in the AI workspace:

- `vercel.json` vs `vercel.legacy.json`: **PASS, byte-for-byte equal**;
- legacy script ownership (`dev`, `build`, `preview`): **PASS**;
- required legacy owners (`index.html`, `vite.config.js`, `src/main.jsx`, `src/legacy-app/App.jsx`, `capacitor.config.json`): **PASS**;
- deployment-neutral public-content validation: **PASS** for 16 articles across 29 indexable public routes;
- legacy Vercel Firebase auth-helper rewrite and SPA fallback: **PASS**.

Dependency-backed build verification could not be rerun in the AI container because `npm ci` could not resolve `registry.npmjs.org` (`EAI_AGAIN`). This is an environment/network failure, not an application validation failure. Because dependencies could not be installed, `npm run build` was not executed here.

Before legacy ownership is stripped from the forward repository, run the frozen artifact in StackBlitz (or another networked Node 22 environment) with:

```bash
npm ci
npm run build
```

The forward corrective migration must remain blocked on that one rollback-build proof rather than assuming it.
