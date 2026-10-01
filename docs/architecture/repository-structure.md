# fitmacros repository structure

## Current architecture

The current checked-out repository is authoritative. Modernization Preview is the development priority. The Expo / React Native implementation is preserved as a frozen baseline; native development is deferred and future native work starts with a fresh audit. Historical migration control machinery is retired.

## Ownership boundaries

- `src/app/` — Expo Router entry points and route-group ownership.
- `src/modernization-preview/` — isolated deterministic Preview experience. It must not depend on production Firebase auth, writes, billing, or entitlement side effects.
- `src/core/engine/` — canonical Brain calculations, guidance, scoring, physiology, and projection behavior.
- `src/domain/` — product-rule normalization independent of UI rendering.
- `src/runtime/` and `src/stores/` — shared runtime/state coordination.
- `src/data/`, `src/lib/firebase/`, `firestore.rules`, and `functions/` — persistence contracts, client boundaries, security, and privileged behavior.
- `src/platform/` — web/native platform adapters. Platform file variants are distinct contracts, not duplicate-cleanup candidates.
- `src/features/` and `src/components/` — feature composition and reusable UI; business logic remains in domain/data/service owners.
- `src/web/` and `public/` — web/PWA/runtime and externally addressed assets.
- `app.config.ts`, `metro.config.cjs`, `eas.json`, and `vercel.json` — durable application/build configuration. Generated `ios/` and `android/` roots are ignored outputs.

## Repository hygiene

`scripts/` contains current build, validation, release-planning, and local helpers. Script references must resolve. `docs/` contains active guidance plus archived history. Generated output, caches, installed dependencies, and local native projects stay untracked. Record verified source removals in `DELETIONS.md` and user-visible baseline changes in `CHANGELOG.md`.
