# fitmacros frozen legacy rollback repository

Date frozen: 2026-09-09
Status: verified recovery artifact; not the active development repository

## Purpose

This document records the separately frozen React/Vite rollback repository that protects recovery while the forward repository is completed as Expo + React Native + React Native Web. The rollback artifact is recovery material only and must not be used as the active development source.

## Frozen artifact

Artifact: `fitmacros-phase1-legacy-rollback-2026-09-09.zip`

Source corrective baseline SHA-256:

`a374f5682ab4ec137205f1768bd0ff6d9de7e1b24578223b148d0790acd0a517`

Frozen rollback ZIP SHA-256 recorded at creation:

`af47b9fbe23233743bf4f7538a826e03bcc63a23bf93fe3cd9e5fbb03267846e`

The frozen artifact intentionally keeps Vite, `src/main.jsx`, `src/legacy-app/**`, the legacy DOM/CSS application, Capacitor compatibility/dependencies and the legacy Vercel deployment contract. Its active `vercel.json` is the preserved legacy configuration.

## Verified rollback build evidence

On 2026-09-09 the frozen rollback repository was loaded in StackBlitz and the user ran:

```bash
npm ci
npm run build
```

Observed result:

- dependency install completed;
- Vite 6.4.3 production build completed successfully;
- 29 public routes were pre-rendered;
- SEO validation passed for all 29 crawler-readable public routes;
- the service worker build id was stamped successfully.

This satisfies the independent legacy build proof required before retiring legacy application ownership from the forward Expo repository.

## Recovery rule

Do not reintroduce Vite/Capacitor/`src/legacy-app` into the forward repository for rollback safety. If an emergency frontend rollback is required, deploy the separately frozen legacy artifact or the corresponding known-good legacy deployment. Backend compatibility must still be considered before any rollback.

## Forward ownership

The active forward repository is Expo-owned. Expo Router owns application routing, Expo owns normal development and web build/preview commands, generated native projects are CNG-owned, and retired Vite/Capacitor application owners must stay absent.
