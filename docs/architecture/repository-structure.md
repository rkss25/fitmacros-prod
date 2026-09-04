# fitmacros repository structure

This document defines the durable repository ownership boundaries after the Phase 5 cleanup pass. The current code remains the implementation source of truth.

## Root

The root contains deploy/runtime configuration, package manifests, the active changelog, the deletion ledger, and the main application entry points. Historical implementation notes do not belong at root.

## `src/`

- `src/core/engine/`: shared guidance, scoring, projection, physiology, and recommendation logic.
- `src/domain/`: product rules and normalized domain behavior that are independent of React rendering.
- `src/stores/`: Zustand state ownership and orchestration.
- `src/lib/`: infrastructure adapters, Firebase repositories, runtime configuration, observability, and reusable hooks.
- `src/components/`: shared UI, layout, ads, consent, system, and premium primitives.
- `src/features/`: route and feature composition. Business rules should not be duplicated here when an engine/domain owner already exists.

## `functions/`

Firebase Functions are a separate Node project. Server-owned writes, billing webhooks, account deletion, public submissions, usage enforcement, and privileged reads live here. Root and Functions dependencies must be installed and audited separately.

## `scripts/`

Repository validators, build helpers, packaging helpers, and local-native workflow scripts live here. Scripts must not contain usernames or machine-specific absolute paths. Local paths are derived from `$HOME` or overridden with environment variables.

## `docs/`

- `docs/dev-rule/`: durable development rules.
- `docs/architecture/`: stable architecture and ownership references.
- `docs/migration/`: approved architecture-transition control, parity, risk, validation, and checkpoint documentation.
- `docs/release/`: current release and environment checklists.
- `docs/ads/`: durable ads implementation and rollout notes.
- `docs/updates/`: active status documents that are still operationally useful.
- `docs/archive/`: historical phase notes and changelog history retained for traceability but not treated as current instructions.

## Current dual-runtime migration groundwork

The historical internal Phase 1B.6 integration gate passed and remains valid regression evidence, but the controlling master-plan numbering was reconciled on 2026-09-04. Phase 1A source/control baseline is the current closed master-plan gate; the next phase to audit/complete is the real Phase 1B universal foundation. The ownership map below describes already-approved groundwork that must be preserved and mapped to its correct master-plan phase rather than treated as feature-migration authorization.

The repository contains both the live/reference Vite + Capacitor application and the in-progress Expo universal application inside one migration source of truth. This is a controlled dual-runtime migration state, not a permanent two-product architecture.

- `src/app/`: standard Expo Router route root for the universal application. It currently contains routing-only placeholder routes grouped under `(public)`, `(auth)`, `(onboarding)`, and `(protected)`.
- `src/legacy-app/`: preserved React/Vite application orchestration that previously occupied `src/app/`. `src/main.jsx` continues to bootstrap this directory, so current production behavior remains unchanged.
- `src/navigation/`: universal routing-shell primitives and placeholder presentation. `PlatformRouteShell.web.tsx` and `PlatformRouteShell.native.tsx` establish deliberate web/native shell resolution without importing product features.
- `src/web/seo/`: migration-side web-only route metadata bridge and article static-parameter owner. Native resolves the SEO surface to a no-op.
- `src/web/pwa/`: web-only Expo PWA bootstrap; native resolves to a no-op.
- `src/platform/`: typed platform-service contracts plus `.web.ts` / `.native.ts` provider adapters for auth, billing, analytics, ads, consent, camera, local storage, links, haptics, and notifications. Web adapters delegate to current verified owners; deferred native providers remain explicit `pending` adapters instead of importing Capacitor/browser implementations.
- `src/data/contracts/`: shared Firebase data-service contract for the current repository ownership set without duplicating Firestore paths/schema logic.
- `src/data/firebase/`: web adapter exposes the current Firebase JS repository set; native adapter reserves React Native Firebase and remains unavailable until its provider implementation is explicitly authorized.
- `src/runtime/`: platform-neutral compatibility surface for the canonical Brain/domain/state inputs. `src/runtime/brain/**` delegates to the existing Brain public runtime, `src/runtime/domain/**` re-exports the canonical domain public boundary, and `src/runtime/state/**` defines plain input snapshots without React/Zustand/Firebase/provider ownership.
- `src/domain/indexPublic.js`: tree-shakeable public domain barrel for universal consumers; it re-exports existing domain owners instead of duplicating product rules.
- `src/app/+html.tsx`: global Expo web document/PWA head. Route-specific canonical/title/description metadata does not belong here.
- `app.config.ts`: Expo application identity with the standard `src/app` router convention and static web output; the Phase 1B.1 custom route-root exception is removed.
- `metro.config.cjs`: Expo Metro baseline in CommonJS form so the root package can remain ESM without breaking Expo Doctor's Metro-config loader.
- `.easignore`: excludes the committed legacy Capacitor `ios/` and `android/` directories from future EAS/CNG uploads while preserving them in the repository.
- `eas.json`: development/preview/production EAS profile placeholders; no EAS project or release is configured by Phase 1B.2.
- `tsconfig.json` and `expo-env.d.ts`: strict TypeScript baseline for new migration code while allowing existing JavaScript to remain unchanged.
- `scripts/validate-expo-foundation.mjs`, `scripts/validate-expo-routing.mjs`, `scripts/validate-expo-web-foundation.mjs`, `scripts/validate-platform-service-adapters.mjs`, and `scripts/validate-brain-runtime-compatibility.mjs`: checkpoint guards for dependency/config ownership, canonical route coverage, dual-runtime preservation, static web/PWA/SEO configuration, generated-export evidence, provider leakage, and canonical Brain/domain/runtime compatibility.
- `public/`: remains the shared root-asset source for ads.txt, robots, sitemap, manifest, icons, offline shell, and service worker during the dual-runtime window.
- `vercel.json`: remains the active Vite production configuration until explicit cutover. `vercel.expo-preview.json` is a migration-only static Expo preview candidate and must not silently replace production.

- `scripts/validate-foundation-integration.mjs`: Phase 1B.6 source ownership guard that keeps Expo routes as placeholders and prevents production/native ownership drift.
- `scripts/validate-expo-public-assets.mjs`: exact public asset inventory guard, including the 110 canonical food-icon WebP files.
- `scripts/validate-expo-native-prebuild.mjs`: isolated temporary-workspace CNG generation check; it must never run Prebuild over committed Capacitor native directories.
- `docs/migration/react-native/FOUNDATION-INTEGRATION-GATE.md`: historical internal composed foundation gate/evidence owner; preserve it as regression infrastructure while master-plan phases are audited in order.

The committed `ios/` and `android/` directories remain Capacitor production/reference projects. Expo CNG must not overwrite them in place.

## Cleanup rules

- Do not remove placeholders that still have active inbound references or documented product intent.
- Do not move validator-owned documents without updating the validator in the same change.
- Record actual deletions in `DELETIONS.md`.
- Archive historical information instead of deleting it when it still has traceability value.
- Run `npm run repo:hygiene:validate` before delivery.
