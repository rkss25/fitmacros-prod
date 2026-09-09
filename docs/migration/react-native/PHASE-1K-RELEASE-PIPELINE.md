# Phase 1K - Vercel/build/release pipeline migration

Last updated: 2026-09-08

## Status

**Accepted by explicit user instruction on 2026-09-08.** Phase 1L was subsequently accepted, and Phase 1M now owns production-like preview, explicit production cutover and post-stability retirement. This historical Phase 1K document remains the release-pipeline contract.

Phase 1K deliberately prepares and validates the Expo release pipeline without switching the active production `vercel.json` or the legacy `npm run build` command. The master plan keeps React/Vite production ownership until the Phase 1M cutover rehearsal and explicit promotion approval.

## Master-plan requirement mapping

### 1. Expo static web build

- `npm run web:build` and `npm run expo:web:build` use `scripts/build-expo-web.mjs`.
- The runner validates public content/assets/source once, executes Expo static export with `expo export --platform web`, stamps the service worker, and validates exported output.
- The runner invokes leaf tools directly instead of recursively nesting `npm run` commands.

The existing generic `npm run build` remains the legacy Vite production command until Phase 1M so Phase 1K cannot accidentally cut over `fitmacros.app`.

### 2. Vercel static-output candidate

`vercel.expo-preview.json` is the Phase 1K Expo web deployment candidate:

- build command: `npm run web:build`
- output directory: `dist`
- install command: `npm ci`
- clean URLs enabled
- Firebase `/__/auth/*` helper rewrite preserved
- security/CSP, service-worker, crawler and protected-route headers preserved
- legacy Vite `.html` rewrites and SPA fallback are not carried into the Expo preview candidate

The active `vercel.json` remains production/reference configuration until Phase 1M.

### 3. Expo-aware validators

The existing validator families remain available and their release ownership is now Expo-aware rather than deleted:

- SEO/public content: Expo static HTML and public-content checks
- PWA: static assets, service worker and install checks
- ads/observability: existing provider release checks behind web adapters
- domain: existing `fitmacros.app` domain validator
- repo hygiene: CNG generated-root exclusions
- deployment/release workflow: Expo/Vercel/Firebase/EAS-aware classification

Normal migration validation is intentionally small: `npm run validate` checks Phase 1K architecture/release invariants plus TypeScript. Expensive export/native/provider suites are explicit diagnostics and are not recursively replayed as routine acceptance gates.

### 4. Release planner classification

`scripts/plan-release.mjs` classifies changed paths into:

- Vercel web deployment
- Firebase backend/full or Firestore-only deployment
- native runtime validation
- native binary/build requirement
- EAS Update candidate status (classification only; never auto-publish)
- dependency-install requirement
- documentation/test-only no-deploy work

The planner is advisory. It does not deploy or publish anything.

### 5. CNG-safe full-repository packaging

`npm run repo:zip-local` uses `scripts/package-local-repo-zip.sh` and preserves the repository source/config/docs/env contract while excluding generated/transient output:

- `node_modules`
- `functions/node_modules`
- `dist`
- `.expo`
- caches/coverage
- generated root `ios/` and `android/`

`app.config.ts`, `eas.json`, repo-owned environment files, lockfiles, docs and `.git` when present are preserved.

### 6. StackBlitz-first web development

The existing StackBlitz `npm install && npm run dev` workflow remains unchanged. Vite continues to serve the current production/reference web app during the migration window, while Expo web export is available through `npm run web:build` and `npm run web:preview`.

Platform-specific provider code stays behind `.web`/`.native` adapters. Phase 1K does not introduce native-provider imports into browser entry points.

## Validation policy

Routine validation must be deterministic and proportional to the change. The primary gate is:

```bash
npm run validate
```

Focused phase tests stay small. Broader historical regression suites remain available under explicit `:extended` commands and are used when their owning behavior changes or at a later release/cutover milestone.

For release-relevant changes, add only the checks required by `npm run release:plan -- <changed paths>`, for example:

```bash
npm run web:build
npm run native:doctor
npm run native:prebuild:clean
```

A stale mock, shared-process Firebase initialization collision, exact marketing-copy assertion or npm orchestration hang is a harness issue unless it demonstrates an actual product requirement is broken.

## Deferred to later phases

Phase 1K does **not**:

- promote Expo to the active production Vercel config;
- retire Vite or Capacitor;
- publish an EAS Update;
- complete native provider integrations;
- claim iOS/Android device parity.

Phase 1L owns the accepted continuous native compile gate. Phase 1M is now active and owns production-like preview, cutover rehearsal, explicit production promotion and legacy retirement.
