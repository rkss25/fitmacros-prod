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

The controlling master-plan numbering was reconciled on 2026-09-04 and corrected again after the Phase 1A waiver. Phases 1A–1K are accepted at the current 2026-09-08 migration checkpoint; Phase 1L continuous native compile-gate work is active and Phase 1M still owns production cutover. Phase 1B native ownership transferred to Expo CNG under the explicit user-approved backup-recovery exception. The ownership map below preserves approved groundwork without treating later Phase 1M/Phase 2 work as automatically accepted.

The repository contains both the live/reference Vite + Capacitor application and the in-progress Expo universal application inside one migration source of truth. This is a controlled dual-runtime migration state, not a permanent two-product architecture.

- `src/app/`: standard Expo Router route root for the universal application. Phase 1G gives `(public)` real static-web presentation; Phase 1H gives `(auth)` the migrated `/login` surface and shared session gates; Phase 1I routes `(onboarding)` and `(protected)` through the universal protected-feature boundary. `.web` group layouts own the persistent current authenticated runtime, while native route files remain browser-free React Native compile surfaces. Route-group names remain URL-invisible.
- `src/legacy-app/`: preserved React/Vite application orchestration that previously occupied `src/app/`. `src/main.jsx` continues to bootstrap this directory, so current production behavior remains unchanged.
- `src/navigation/`: universal routing-shell primitives and placeholder presentation. `PlatformRouteShell.web.tsx` and `PlatformRouteShell.native.tsx` establish deliberate web/native shell resolution without importing product features.
- `src/web/seo/`: migration-side web-only route metadata bridge and article static-parameter owner. Native resolves the SEO surface to a no-op.
- `src/web/pwa/`: web-only Expo PWA bootstrap; native resolves to a no-op.
- `src/platform/`: typed platform-service contracts plus `.web.ts` / `.native.ts` provider adapters for auth, billing, analytics, ads, consent, camera, local storage, links, haptics, notifications, bot protection and observability. Phase 1D keeps web auth delegated to current Firebase JS behavior while native auth exposes a browser-free, fail-closed RNFirebase-target compile shell; Phase 1J adds explicit web Turnstile/Sentry boundaries plus a web-only integration composition owner without activating those browser providers in native bundles.
- `src/data/contracts/`: Phase 1D provider-neutral Firebase repository/service contracts plus shared Firestore path and Functions endpoint contract catalogs. Business rules and backend implementation remain with existing domain/repository/Functions owners.
- `src/data/firebase/`: Phase 1D web adapter delegates to current Firebase JS repositories/API helpers; the native adapter exposes the same non-null method shape without browser/Capacitor imports, fails closed, and records React Native Firebase as the intended native provider family without falsely claiming live package/provider activation.
- `src/runtime/`: platform-neutral compatibility surface for accepted Phase 1C Brain/domain/state contracts plus the Phase 1D client-environment name bridge. `src/runtime/brain/**` delegates to the canonical Brain public runtime, `src/runtime/domain/**` re-exports the canonical domain public boundary, `src/runtime/state/**` defines plain input snapshots, and `src/runtime/config/clientEnvironment.ts` maps client-safe `VITE_*` names to `EXPO_PUBLIC_*` names without owning values or server secrets.
- `src/design/`: Phase 1E typed universal design tokens/theme model. It mirrors approved legacy color/macro/type/spacing/radius/control/shadow/motion/breakpoint roles for React Native consumers while `src/styles/tokens.css` remains the production/reference web source during the dual-runtime window.
- `src/components/primitives/`: Phase 1E universal presentation boundary for Pressable/Text/Button/Card/Input/Select/feedback/loading/icon/badge/row/section/toast/overlay plus shared ComposerContent and platform ComposerShells. It owns presentation/accessibility defaults only; feature/business logic remains outside this layer.
- `src/navigation/routes/`: Phase 1F typed universal path/indexing/deep-link-intent contract. It records verified route semantics without owning feature UI, auth/session decisions, SEO copy, or provider-specific link mechanics.
- `src/features/public/universal/`: Phase 1G public presentation boundary. Web uses semantic DOM plus the approved current public CSS/navigation/content owners for static crawlability and visual continuity; native uses a browser-free fallback/canonical web-link intent. Provider/auth/billing/ads runtime remains outside this layer.
- `src/features/protected/universal/`: Phase 1I protected-feature migration boundary. Web owns the transitional persistent `AuthenticatedFeatureRuntime.web` bridge into the exact current `AuthenticatedShell`/`AppShell` feature owners plus canonical tab/More-path synchronization. Native owns browser-free React Native route compile surfaces only; it does not import the legacy web runtime or claim native feature parity.
- `src/domain/indexPublic.js`: tree-shakeable public domain barrel for universal consumers; it re-exports existing domain owners instead of duplicating product rules.
- `src/app/+html.tsx`: global Expo web document/PWA head. Route-specific canonical/title/description metadata does not belong here.
- `app.config.ts`: Expo configuration source of truth with the standard `src/app` Router convention, Metro/static web output, canonical production identity `app.fitmacros.app`, and explicit development/preview/production variant identities selected by `FITMACROS_APP_VARIANT`.
- `metro.config.cjs`: Expo Metro baseline in CommonJS form so the root package can remain ESM without breaking Expo Doctor's Metro-config loader.
- `.easignore`: excludes generated root `ios/` and `android/` from EAS upload so CNG creates clean native projects from authoritative configuration.
- `eas.json`: development/preview/production EAS profiles select distinct application variants and pin Node `22.23.1`; no EAS release or production cutover is authorized by Phase 1B.
- `tsconfig.json` and `expo-env.d.ts`: strict TypeScript baseline for new migration code while allowing existing JavaScript to remain unchanged.
- `scripts/validate-expo-foundation.mjs`, `scripts/validate-expo-routing.mjs`, `scripts/validate-expo-web-foundation.mjs`, `scripts/validate-platform-service-adapters.mjs`, `scripts/validate-brain-runtime-compatibility.mjs`, `scripts/validate-phase1d-data-firebase.mjs`, and `scripts/validate-phase1e-design-system.mjs`, `scripts/validate-phase1f-routing.mjs`, `scripts/validate-phase1g-public-web.mjs`, `scripts/validate-phase1h-auth-session.mjs`, `scripts/validate-phase1i-protected-features.mjs`, and `scripts/validate-phase1j-web-integrations.mjs`: checkpoint guards for dependency/config ownership, canonical route coverage, dual-runtime preservation, static web/PWA/SEO configuration, provider leakage, canonical Brain/domain compatibility, Phase 1D data/environment contracts, Phase 1E approved-token/primitive/platform/accessibility ownership, Phase 1F route/indexing/deep-link boundaries, Phase 1G public/static-HTML/SEO/PWA migration boundaries, Phase 1H auth/session ownership, Phase 1I protected-feature web/native boundary ownership, and Phase 1J Paddle/AdSense/Turnstile/GA4/Sentry web-provider isolation.
- `public/`: remains the shared root-asset source for ads.txt, robots, sitemap, manifest, icons, offline shell, and service worker during the dual-runtime window.
- `vercel.json`: remains the active Vite production configuration until explicit cutover. `vercel.expo-preview.json` is a migration-only static Expo preview candidate and must not silently replace production.

- `scripts/validate-foundation-integration.mjs`: historical Phase 1B.6 ownership guard evolved for sequencing: it allows the approved Phase 1G public, Phase 1H auth and Phase 1I protected-feature boundaries only where explicitly expected, while continuing to reject arbitrary route-layer feature/provider leakage and production/native ownership drift.
- `scripts/validate-expo-public-assets.mjs`: exact public asset inventory guard, including the 110 canonical food-icon WebP files.
- `scripts/validate-expo-native-prebuild.mjs`: isolated temporary-workspace CNG generation check; it verifies clean native projects from configuration without making generated roots repository source.
- `scripts/compile-expo-native-development.mjs` and `scripts/open-native-smoke-route.mjs`: Phase 1L native-capable milestone helpers. Compilation uses isolated CNG workspaces; route smoke opens the development app scheme without making generated native roots repository source.
- `scripts/validate-phase1l-native-compile-gate.mjs`: lightweight dependency-free Phase 1L architecture/evidence guard. It never substitutes source checks for actual Xcode/Gradle compile or simulator/emulator launch evidence.
- `docs/migration/react-native/FOUNDATION-INTEGRATION-GATE.md`: historical internal composed foundation gate/evidence owner; preserve it as regression infrastructure while master-plan phases are audited in order.

Phase 1B removed the legacy committed `ios/` and `android/` roots under the explicit user-approved backup-recovery exception. Expo CNG is now authoritative for generated native projects; generated roots stay ignored/untracked and persistent native configuration belongs in `app.config.ts`, Expo config/plugins and other durable native owners. The checksum-pinned legacy archive and user-retained full backups preserve the former Capacitor native baseline.

## Cleanup rules

- Do not remove placeholders that still have active inbound references or documented product intent.
- Do not move validator-owned documents without updating the validator in the same change.
- Record actual deletions in `DELETIONS.md`.
- Archive historical information instead of deleting it when it still has traceability value.
- Run `npm run repo:hygiene:validate` before delivery.


### Phase 1H auth/session ownership — 2026-09-07

- `src/platform/auth/**` owns shared AuthService contracts and provider-specific web/native implementations.
- `src/stores/authStore.js` remains the current tested web auth orchestration owner but now consumes `AuthService.web` instead of Firebase Auth directly.
- `src/runtime/auth/**` owns the provider-neutral Expo app session state, onboarding-resolution semantics and post-auth route decisions.
- `src/navigation/auth/AuthRouteBoundary.tsx` applies those decisions to auth/onboarding/protected route groups.
- `src/features/auth/universal/**` owns platform presentation: web reuses the current `LoginScreen`; native uses React Native primitives while provider SDK activation remains Phase 2.
- Feature screens must not duplicate auth/onboarding decisions or import Firebase/native provider SDKs directly.

### Phase 1I protected-feature ownership — 2026-09-07

- `src/app/(protected)/_layout.web.tsx` and `(onboarding)/_layout.web.tsx` keep one `AuthenticatedFeatureRuntime.web` mounted across sibling web route changes.
- `src/features/protected/universal/protectedFeatureRegistry.ts` records the ten controlling feature groups and route-level web reference owners; it is evidence/ownership metadata, not a second business-logic implementation.
- `protectedRouteNavigation.ts` and `useLegacyProtectedRouteSync.web.ts` reuse canonical legacy tab/path and authenticated More-context contracts; `/more` remains non-canonical.
- `AuthenticatedFeatureRuntime.web.tsx` composes the current bootstrap/warmup/session/recovery/feedback runtime and current `AuthenticatedShell`/`AppShell` only on web.
- `AuthenticatedFeatureRouteScreen.native.tsx` is a browser-free React Native compile surface. Actual feature-native presentation and Phase 2 interaction/polish work remain separate.
