# fitmacros repository structure

## Current architecture

The current repository state is authoritative. Modernization Preview is the development priority and intended future presentation architecture.

Modernization is React Native first across desktop web, mobile web/PWA, iOS, and Android. Production UI migration and native release remain separately authorized programs. Historical migration control machinery is retired.

## Ownership boundaries

- `src/app/` — Expo Router entry points and route-group ownership.
- `src/modernization-preview/` — isolated deterministic Preview; no production Firebase auth/writes, billing, or entitlement side effects.
- `src/core/engine/` — canonical Brain calculations, guidance, scoring, physiology, and projection behavior.
- `src/domain/` — product-rule normalization independent of UI rendering.
- `src/runtime/` and `src/stores/` — shared runtime/state coordination.
- `src/data/`, `src/lib/firebase/`, `firestore.rules`, and `functions/` — persistence, security, and privileged behavior.
- `src/platform/` — cross-platform capability contracts and provider adapters. Platform variants are distinct implementations of shared contracts, not duplicate-cleanup candidates.
- `src/features/` and `src/components/` — feature composition and reusable UI; business logic remains in domain/data/runtime/service owners.
- `src/web/` and `public/` — web/PWA runtime and externally addressed assets.
- `app.config.ts`, `metro.config.cjs`, `eas.json`, and `vercel.json` — durable build configuration. Generated `ios/` and `android/` roots are ignored outputs.

## Repository hygiene

Search before creating a new owner. Shared responsibilities use shared skeletons; UI consumes semantic outputs; provider/browser/native mechanics belong behind platform capabilities.

`scripts/` contains build, validation, release-planning, and exceptional helpers. A script existing in the tree does not make it a normal development workflow.

Generated output, caches, installed dependencies, and local native projects stay untracked.
