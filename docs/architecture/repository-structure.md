# fitmacros repository structure

> **Current architecture supersession — 2026-09-10**
> The forward repository is Expo-owned: Expo Router owns routing; Expo owns normal web dev/build/preview/Vercel output; direct Expo route files own protected web feature entry points; `AuthenticatedSessionRuntime.web.tsx` and `AuthenticatedWebShell.web.tsx` own the authenticated web shell. `src/legacy-app`, Vite application bootstrap/config, Capacitor runtime/config, `AuthenticatedShell`, and `AppShell` are retired from the forward tree. Any older dual-runtime descriptions below are historical migration context only. Rollback is the separately frozen legacy artifact. Protected feature bodies still need completion toward shared RN/RNW ownership before Phase 1 hard exit.


This document defines the durable repository ownership boundaries after the Phase 5 cleanup pass. The current code remains the implementation source of truth.

## Root

The root contains deploy/runtime configuration, package manifests, the active changelog, the deletion ledger, and the main application entry points. Historical implementation notes do not belong at root.

## `src/`

- `src/core/engine/`: shared guidance, scoring, projection, physiology, and recommendation logic.
- `src/domain/`: product rules and normalized domain behavior that are independent of React rendering.
- `src/stores/`: Zustand state ownership and orchestration.
- `src/lib/`: infrastructure adapters, Firebase repositories, runtime configuration, observability, and reusable hooks.
- `src/components/`: shared UI, layout, lists, ads, consent, system, and premium primitives.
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

## Current Expo forward architecture

The forward repository is no longer dual-runtime. Expo Router and Expo build/runtime ownership are authoritative. The separate frozen legacy repository is rollback material only.

- `src/app/`: Expo Router route root. Public, auth, onboarding and protected route groups preserve canonical URLs without exposing group names. Protected `.web` route files directly render their current feature owners.
- `src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx`: authenticated web bootstrap/warmup/session/recovery owner. One genuine startup boundary is allowed; ordinary route changes must not become app-level loading transitions.
- `src/features/protected/universal/AuthenticatedWebShell.web.tsx`: authenticated web shell around direct route content. It owns shared TopNav, ContentFrame, More overlay, BottomNav, Premium prompt context and route crash boundaries.
- `src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx`: canonical protected web navigation owner. No `activeTab` router or legacy fallback is permitted in the forward runtime.
- `src/lib/ui/authenticatedWebGeometry.js`: shared authenticated web geometry contract for anchored overlays/menus/modals/popovers.
- `src/web/seo/`: current web route metadata/static-parameter ownership. Native route SEO resolves to a no-op.
- `src/web/pwa/`: Expo web PWA bootstrap; native resolves to a no-op.
- `src/platform/`: `.web` / `.native` service/provider boundaries for auth, billing, analytics, ads, consent, camera, storage, links, haptics, notifications, bot protection and observability.
- `src/data/contracts/` and `src/data/firebase/`: platform-neutral repository contracts plus web/native Firebase adapters.
- `src/runtime/`: platform-neutral Brain/domain/state/environment compatibility boundaries.
- `src/design/` and `src/components/primitives/`: shared RN/RNW design tokens and primitives. Protected feature bodies still need to migrate onto this shared presentation layer before the Phase 1 hard exit.
- `src/components/lists/`: Phase 2E RN/RNW list mechanics. `VirtualizedScreenList`/`VirtualizedLogList` use FlatList; `VirtualizedSectionList`/`VirtualizedHistoryList` use SectionList with native sticky-section ownership. This layer owns scrolling/virtualization only, not feature business logic.
- `src/features/public/universal/`: public web/static presentation plus independent public-page theme ownership; native uses a browser-free public fallback/link intent where appropriate.
- `src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx`: current browser-free React Native protected compile surface. Phase 2E migrated its screen-level scrolling to the shared FlatList owner; this is still not full native feature parity.
- `src/core/engine/**` and `src/domain/**`: canonical shared Brain/product-rule owners; never duplicate per platform.
- `app.config.ts`, `metro.config.cjs`, `.easignore`, `eas.json`: Expo/CNG configuration. Generated root `ios/` / `android/` remain ignored outputs rather than source of truth.
- `vercel.json`: active Expo static-web production configuration. `vercel.expo-preview.json` is the matching preview/reference configuration.
- `docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md`: recovery ownership for the separately frozen Vite/Capacitor repository.

The retired forward paths `src/legacy-app`, `src/main.jsx`, root `index.html`, `vite.config.js`, `capacitor.config.json`, `AppShell`, and the old protected compatibility runtime must stay absent. Historical documents may name them only as migration provenance.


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
- `AuthenticatedFeatureRouteScreen.tsx` is a browser-free React Native compile surface. Actual feature-native presentation and Phase 2 interaction/polish work remain separate.
