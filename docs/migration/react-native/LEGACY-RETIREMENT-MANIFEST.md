# fitmacros forward legacy-runtime retirement manifest

Status: **executed in the forward repository by explicit corrective user instruction on 2026-09-10**

This manifest records the forward-runtime retirement. It does **not** declare Phase 1 complete. Rollback safety is now external to the forward repository through the frozen artifact documented in `LEGACY-ROLLBACK-REPOSITORY.md`.

## Why retirement was executed now

The user explicitly directed development to stop stabilizing the transitional Vite/legacy compatibility runtime and make the forward repository genuinely Expo-owned, then fix Expo/RN issues in that architecture. Before this retirement, a standalone legacy rollback repository had already been created and the user successfully ran `npm ci` and `npm run build` against it in StackBlitz; Vite build, 29 public-page prerenders, and SEO validation passed.

## Retired forward ownership

The forward repository no longer owns the application through:

- `src/legacy-app/**`
- `src/main.jsx`
- root `index.html`
- `vite.config.js`
- `capacitor.config.json`
- `src/components/layout/AppShell.jsx` / `AppShell.module.css`
- `src/features/protected/universal/AuthenticatedFeatureRuntime.web.tsx`
- `src/features/protected/universal/useLegacyProtectedRouteSync.web.ts`
- the old Vite public prerender script
- `vercel.legacy.json`
- direct Vite application / Capacitor / RevenueCat-Capacitor dependencies and scripts

The forward commands are Expo-owned: `npm run dev` starts Expo web, `npm run build` produces the Expo static export, and `npm run preview` serves that export. `vercel.json` deploys Expo `dist`.

## Current replacement owners

- Expo Router routes: `src/app/**`
- authenticated web session: `src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx`
- authenticated web shell: `src/features/protected/universal/AuthenticatedWebShell.web.tsx`
- canonical protected navigation: `src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx`
- public/SEO route contract: `src/web/seo/routeManifest.js` plus Expo route/head ownership
- web/PWA bootstrap: `src/web/pwa/WebPlatformBootstrap.web.tsx`
- build/export: `scripts/build-expo-web.mjs`
- rollback: external frozen legacy repository artifact

## Shared product/backend owners that remain

Retirement did not remove or redesign the canonical Brain/domain/state/data/backend product implementation. In particular, `src/core/engine/**`, `src/domain/**`, shared stores/repositories, Firebase Functions, Firestore/storage rules/indexes, billing/ads/consent contracts, public assets and applicable tests remain.

## Phase 1 work still pending

Forward application ownership being Expo-only is necessary but insufficient for the Phase 1 hard exit. Remaining work includes:

- migrate protected feature presentation from existing DOM/CSS `.web` bodies to shared RN/RNW ownership in the master-plan Phase 1I order;
- replace generic native protected compile surfaces with real RN feature screens;
- complete stable production web/PWA parity evidence;
- complete final live SEO/PWA/provider smoke;
- obtain real iOS and Android development compile/launch evidence.

Do not reintroduce the retired runtime to solve forward issues. Fix those issues in Expo/RN ownership.
