# fitmacros React Native migration parity matrix

Status: product feature parity remains legacy-reference/not-started. Historical internal checkpoints 1B.1–1B.6 are retained as traceability labels only; their work maps across master-plan Phases 1B/1C/1D/1F/1G and does not authorize protected feature migration.

Migration status values:

- `legacy reference` — current React/Vite/Capacitor implementation is the verified source behavior.
- `not started` — target Expo/RN implementation does not exist yet.
- future statuses must be evidence-based: `in progress`, `web parity verified`, `native compile verified`, `native device verified`, `complete`, or `approved exception`.

Reuse classification:

- `direct likely` — logic/data code is already platform-neutral enough to reuse with limited structural changes.
- `contract reuse` — behavior/interface should be preserved, but provider/runtime implementation changes.
- `conceptual rebuild` — UI/DOM/CSS/WebView mechanism must be reimplemented in RN primitives.

## A. Route and product screen inventory

| Area / route | Current implementation owner | Current status | Migration category | Required parity | Reuse likely | Conceptual reimplementation | Platform specialization | Migration status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Landing `/` | `src/features/public/LandingScreen.jsx`, `PublicRouter.jsx`, route manifest/prerender | Active public canonical route | public web/SEO | Content, responsive layout, CTA/navigation, static HTML, canonical metadata | contract/content reuse | UI layer | Web semantic/static implementation expected | legacy reference / not started |
| Features `/features` | `src/features/public/FeaturesScreen.jsx` | Active public canonical route | public web/SEO | Content, navigation, static HTML, SEO | contract/content reuse | UI layer | Web semantic/static implementation expected | legacy reference / not started |
| Pricing `/pricing` | `src/features/public/PricingScreen.jsx` | Active public canonical route | public web/billing presentation | Plan presentation, navigation, static HTML, SEO; provider logic stays separated | contract reuse | UI layer | Web Paddle links/checkout behavior | legacy reference / not started |
| About `/about` | `src/features/public/AboutScreen.jsx` | Active public canonical route | public web/SEO | Content/trust/navigation/metadata | contract/content reuse | UI layer | Web semantic HTML acceptable | legacy reference / not started |
| Methodology `/methodology` | `src/features/public/MethodologyScreen.jsx`, `methodologyContent.js` | Active public canonical route | public web/SEO | Current methodology content and evidence framing | direct content reuse | UI layer | Web semantic HTML expected | legacy reference / not started |
| Contact `/contact` | `InfoPageScreen`, `publicContentRuntime`, Functions submission path | Active public canonical route | public web + backend integration | Form/content/error/success/security/Turnstile contract | contract reuse | form UI | Web Turnstile/provider specialization | legacy reference / not started |
| Support `/support` | `InfoPageScreen`, public content | Active public canonical route | public web/SEO | Content/navigation/static HTML | direct content reuse | UI layer | web-first | legacy reference / not started |
| Articles `/articles` | `ArticlesScreen.jsx`, article registry/content | Active public canonical hub | public web/SEO | 16 article discovery, semantics, links, static HTML | direct content reuse | UI layer | web-first semantic output | legacy reference / not started |
| Article detail `/articles/:slug` | `ArticleDetailScreen.jsx`, `features/public/articles/**` | 16 canonical article routes | public web/SEO | Exact slugs/content/metadata/schema/discoverability | direct content reuse | UI layer | web static route rendering | legacy reference / not started |
| Roadmap `/roadmap` | `RoadmapScreen.jsx` | Active public canonical route | public web/SEO | Content/navigation/metadata | content reuse | UI layer | web-first | legacy reference / not started |
| Careers `/careers` | public content + router | Active public canonical route | public web/SEO | Content/navigation/metadata | content reuse | UI layer | web-first | legacy reference / not started |
| Terms `/terms` | `src/features/legal/TermsScreen.jsx` | Active public canonical/legal route | legal/public | Current legal content and canonical route | content reuse | UI layer | web semantic; native may link/app-render as approved | legacy reference / not started |
| Privacy `/privacy` | `src/features/legal/PrivacyScreen.jsx` | Active public canonical/legal route | legal/public | Current privacy content and route | content reuse | UI layer | platform wording may require truthful native additions | legacy reference / not started |
| Cookies `/cookies` | public info content/runtime | Active public canonical route | legal/consent | Current web cookie content | content reuse | UI layer | native copy must not falsely describe cookies | legacy reference / not started |
| Login `/login` | `src/features/auth/LoginScreen.jsx`, `src/lib/firebase/auth.js` | Public noindex auth resolver | auth/session | Same Firebase users, provider/error/startup semantics | contract reuse | UI layer | Firebase JS web vs native provider adapters | legacy reference / not started |
| FAQ `/faq` | public info runtime | Utility noindex route | support | Content and route access behavior | content reuse | UI layer | web-first / app link possible | legacy reference / not started |
| Troubleshooting `/troubleshooting` | public info runtime | Utility noindex route | support | Content and route access behavior | content reuse | UI layer | web-first / app link possible | legacy reference / not started |
| Status `/status` | public info runtime | Utility noindex route | support | Content and route access behavior | content reuse | UI layer | web-first | legacy reference / not started |
| Delete Account `/delete-account` | `DeleteAccountScreen.jsx`, Functions endpoints | Utility noindex account route | account lifecycle | Request/status/restore/security semantics | contract reuse | UI layer | provider-neutral backend; platform presentation may differ | legacy reference / not started |
| Onboarding `/onboarding` | `OnboardingFlowScreen.jsx` + components/store/domain/Brain | Authenticated routing state | core feature | All current input steps, recommendation, persistence, welcome/startup transitions; master-plan manual-target expectation is **not present in the current legacy reference** and is a documented Phase 1A evidence exception rather than a fabricated baseline state | business/domain direct; UI conceptual | yes | native controls/gestures vs web desktop controls | legacy reference / not started |
| Today `/today` | `DashboardScreen.jsx` + dashboard components/stores/Brain | Protected noindex core route | core feature | Hero metrics, logs, target context, guidance, feedback, ad placement policy | domain/store reuse | UI conceptual | native list/interactions; web renderer | legacy reference / not started |
| History `/history` | `HistoryScreen.jsx` + components/store/repos | Protected noindex route | core feature | Ranges, grouping, historical targets, deletion, errors/cache | domain/store/repo contracts | UI conceptual | native virtualized list likely | legacy reference / not started |
| Quick Log `/quick-log` | `QuickLogScreen.jsx`, `QuickAddComposer.jsx` | Protected noindex route | core feature | Search/filter/fast logging/validation/feedback | domain/store contracts | UI/composer conceptual | native keyboard/sheet | legacy reference / not started |
| Meals `/meals` | `FoodLibraryScreen.jsx` + template components/store/repos | Protected noindex route | core/premium feature | Templates, create/edit/log, limits, auto-log, filters, feedback | domain/store contracts | UI/composer conceptual | native sheet/picker; web rendering | legacy reference / not started |
| Insights `/insights` | `InsightsScreen.jsx` + insight components/Brain/charts | Protected noindex route | intelligence/chart feature | Ranges, highlights, adherence/consistency, guidance, current chart meaning | Brain/view-model direct/contract | UI/chart conceptual | Recharts.web vs future native chart renderer | legacy reference / not started |
| Projection `/projection-simulator` | `ProjectionSimulatorScreen.jsx`, projection engine/controller, Brain boundaries | Protected noindex route | intelligence feature | Same formulas/target-aware interpretation/realism warnings | direct logic likely | UI/chart conceptual | platform rendering may differ | legacy reference / not started |
| Profile `/profile` | `ProfileScreen.jsx`, profile components/store/repos | Protected noindex route | account/core feature | Identity/profile fields, photo, targets, subscription access | domain/store/repo contract | UI/forms conceptual | native image picker/storage surface | legacy reference / not started |
| Premium `/premium` | `PremiumPlansScreen.jsx`, premium shared components, billing store/libs | Protected noindex route | billing/premium | Entitlement display, plan UX, purchase/restore per provider | entitlement contract reuse | UI conceptual | Paddle.web / RevenueCat.native | legacy reference / not started |
| Notifications `/notifications` | `NotificationsScreen.jsx` | Protected noindex route | utility | Existing in-app behavior | contract/content reuse | UI layer | native push is later additive capability | legacy reference / not started |
| More/settings `/more` logical destination | `MoreScreen.jsx`, `MoreOverlay.jsx`, `moreContextScreens.jsx` | App destination; Vercel noindex header exists; route ownership needs continued exact verification | navigation/utility | Existing menu sections and allowed contextual screens | contract reuse | UI/navigation conceptual | native navigation/sheet may differ | legacy reference / not started |
| Admin `/admin` | `AdminScreen.jsx`, `adminApi.js`, Functions admin endpoints | Protected noindex admin route | web/admin | Authorization and operational tooling | contract reuse | UI layer | may remain web-focused inside universal repo | legacy reference / not started |
| Wiki `/wiki` | `FitmacrosWikiScreen.jsx`, `wikiContent/**` | Protected noindex admin/documentation route | web/admin docs | Existing authorization/content/navigation behavior | content reuse | UI layer | may remain web-focused | legacy reference / not started |

### Route topology baseline

Verified from `src/legacy-app/seo/routeManifest.js`:

- 45 manifest routes total.
- 29 indexable public canonical routes.
- 5 public noindex routes (`/login` plus 4 utility routes).
- 11 protected noindex routes.
- `vercel.json` additionally contains an explicit noindex header for `/more`; route behavior must continue to be verified from app routing rather than inferred from the header.

## A.1 Phase 1B.2 route-shell checkpoint

Phase 1B.2 migrates **route ownership and shell boundaries only**, not the product screens listed above. The route files under `src/app/**` are placeholders whose job is to reserve the correct universal URL and shell. Current behavior remains owned by `src/legacy-app/**` plus the existing feature/component/store layers.

| Route class | Current production/reference owner | New universal owner | Phase 1B.2 result | Product parity status |
| --- | --- | --- | --- | --- |
| Indexable public static paths | `src/legacy-app/seo/routeManifest.js` + public features/prerender | `src/app/(public)/**` | canonical path placeholders established | feature/content/SEO not migrated |
| Articles | legacy article registry + route manifest | `src/app/(public)/articles/index.tsx` + `[slug].tsx` | hub + dynamic slug path shape established | static params/content/metadata deferred to 1B.3/feature migration |
| Login | legacy public router/auth feature | `src/app/(auth)/login.tsx` | auth shell path established | auth/session UI not migrated |
| Onboarding | legacy auth/bootstrap + onboarding feature | `src/app/(onboarding)/onboarding.tsx` | dedicated onboarding shell path established | onboarding behavior not migrated |
| Protected manifest routes | legacy route config/manifest + AppShell | `src/app/(protected)/**` | 11 canonical protected paths established | auth gating/navigation/product UI not migrated |
| Authenticated More-context URLs | legacy `authenticatedMoreScreenAccess.js` | protected placeholders for `/feedback` and `/install-app`; public utility/legal URLs remain under public route group | verified URL reservation only | contextual More behavior not migrated |
| Logical More destination | current `MoreScreen`/`MoreOverlay` state | no `/more` Expo route | no canonical route invented because current resolver does not expose one | navigation behavior deferred |
| Platform shell | current DOM/Capacitor shell behavior | `src/navigation/shells/PlatformRouteShell.*` | web/native shell boundary established; native safe area isolated | top/bottom nav, auth, keyboard, gestures, and feature chrome not migrated |

## B. Shared UI/system inventory

| System | Current implementation location | Current status | Migration category | Required parity | Reuse likely | Platform-specific expected | Migration status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| App shell | `src/components/layout/AppShell.jsx`, `ContentFrame.jsx` | Active shared shell with lazy screens/readiness/preload | shell | Navigation/content/crash/loading behavior | contract reuse | web/native shell split likely | legacy reference / not started |
| Top navigation | `TopNav.jsx` | Active | navigation | Labels/actions/visibility/route behavior | contract reuse | native header behavior may differ | legacy reference / not started |
| Bottom navigation | `BottomNav.jsx` | Active | navigation | Five primary tabs and app-state behavior | contract reuse | Expo Router native tabs/stack expected | legacy reference / not started |
| `FoodEntryRow` | `src/components/ui/FoodEntryRow.jsx` | Shared across Today/History/Quick Log/Meals | shared UI | Nutritional hierarchy, actions, async feedback, accessibility | content contract reuse | interaction wrapper may differ | legacy reference / not started |
| Composer system | `BottomComposer.jsx` + shared composer components | Active DOM/WebView sheet/modal contract | high-risk UI | Content, focus visibility, scroll, dismissal, actions, drag intent | content contract reuse | web shell + native sheet/gesture shell | legacy reference / not started |
| Quick Add composer | `features/quick-log/components/QuickAddComposer.jsx` | Active | feature composer | Existing fast log form/action semantics | domain/form contract reuse | native keyboard/sheet | legacy reference / not started |
| History adjustment editor | `features/history/components/HistoryAdjustmentEditor.jsx` | Active | feature composer | Adjustment validation/save/delete semantics | contract reuse | native sheet/form | legacy reference / not started |
| Meal composer | `MealComposerForm.jsx` + Meals screen ownership | Active | feature composer | Create/edit template fields/actions | contract reuse | native sheet/picker | legacy reference / not started |
| Consent sheet/banner | `components/consent/**`, `lib/consent/**` | Active | consent/platform | Preference semantics and gating outcomes | contract reuse | presentation/storage/provider can differ | Phase 1B.4 service boundary established; UI/native implementation not migrated |
| Dialog/overlay primitives | `components/ui/overlays/**`, `DialogOverlay.jsx`, `SheetOverlay.jsx` | Active | shared UI | focus, dismissal, scroll lock, accessibility | conceptual rebuild | yes | legacy reference / not started |
| Forms | `FormField`, `SharedFormControls`, specialized input components | Active | shared UI | validation, labels, input semantics | contract reuse | native inputs/pickers vs web HTML | legacy reference / not started |
| Date control | `FormattedDateField.jsx`, related tests | Active | shared UI | Same accepted dates/format/domain values | contract reuse | native date picker likely | legacy reference / not started |
| Toasts/feedback | `GlobalFeedbackLayer`, `ToastNotice`, UI store | Active | shared UI/state | Short feedback and async action semantics | store contract reuse | renderer differs | legacy reference / not started |
| Loaders/readiness | `CenteredLoader`, `ScreenSkeletons`, `InitialScreenReadinessBoundary`, auth loader messages | Active | shell/shared UI | Real lifecycle loading; no duplicate/fake loaders | contract reuse | renderer differs | legacy reference / not started |
| Charts | `src/lib/charts/rechartsAdapter.jsx`, `components/ui/charts/**`, feature charts | Active Recharts web architecture | chart | Numerical meaning, target lines, labels, accessibility summaries | data/view-model reuse | Recharts.web; future native renderer | legacy reference / not started |
| Ads | `components/ads/AdSlot.jsx`, `lib/ads/**`, `lib/config/adsConfig.js` | Active web AdSense gating; live rollout controlled | platform integration | placement/premium/consent/host gates | policy contract reuse | AdSense.web / AdMob.native later | Phase 1B.4 provider boundary established; feature renderer not migrated |
| Premium gating | `components/premium/**`, billing store/domain | Active | shared product policy | Firestore entitlement interpretation and UI gating | direct/contract reuse | billing provider differs | legacy reference / not started |
| PWA install/runtime | `lib/pwa/**`, manifest/service worker/offline page | Active | web/PWA | install/update/offline/recovery/access behavior | contract reuse | web only | legacy reference / not started |
| Scanner/camera | `features/assisted-entry/**`, `CameraComposerView`, `InAppCameraPanel`, ZXing/browser APIs | Active browser path | assisted entry | Provider/API/quota/save/error semantics | service contract reuse | browser camera vs expo-camera native | Phase 1B.4 camera boundary established; scanner feature/native camera not migrated |
| Responsive/mobile web | CSS modules/tokens + mobile validators | Active | web UI | Current breakpoints/layout intent | conceptual rebuild in RN styles | web/native specializations | legacy reference / not started |
| Accessibility | shared components, skip nav, tests/validators | Active guardrails | cross-cutting | labels/focus/touch/contrast/no new noise | behavior contract | semantic web vs RN accessibility props | legacy reference / not started |

## C. Backend/business/data inventory

| System | Current implementation location | Current status | Migration category | Required parity | Reuse likely | Platform-specific expected | Migration status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Firebase client config | `src/lib/firebase/client.js`, `src/lib/config/runtimeConfig*` | Active Firebase JS SDK client | data/platform | Same project/config semantics/emulator behavior | contract reuse | JS SDK web / RNFirebase native | Phase 1D candidate preserves Firebase JS web/emulator behavior, records shared schema/env contracts, and provides a browser-free RNFirebase-target native compile shell; live native provider activation not yet claimed |
| Firebase Auth | `src/lib/firebase/auth.js`, `authProviders.js`, `nativeGoogleAuth.js`, auth store | Active | auth/platform | Same UIDs/session/onboarding resolution/providers actually supported | contract reuse | web/native providers | Phase 1D candidate makes the auth contract provider-neutral, preserves Firebase JS web behavior and adds a fail-closed RNFirebase-target native compile shell; Phase 1H still owns real auth/session migration |
| Firestore rules | `firestore.rules` | Active fail-closed contract | backend/security | Same security semantics; backward compatible during dual-client window | direct preserve | none by UI platform | legacy reference / not started |
| Firestore indexes | `firebase.indexes.json` | Active | backend/data | Preserve required query indexes | direct preserve | none | legacy reference / not started |
| Storage rules | `storage.rules` | Active profile/meal image ownership | backend/security | Preserve access rules and object semantics | direct preserve | client provider differs | legacy reference / not started |
| Cloud Functions | `functions/index.js` + helper modules/tests | Active separate Node 22 project | backend | Preserve endpoints/server-owned mutations/webhooks | direct preserve | no Expo route replacement | legacy reference / not started |
| Profile data | `profileRepo`, `profileStore`, `domain/profile*` | Active | data/domain | Existing document compatibility and onboarding fields | direct/contract reuse | repo provider differs | legacy reference / not started |
| Targets | `targetRepo`, `targetStore`, `domain/targets.js`, Brain target modules | Active | data/domain/Brain | Target provenance/history/active semantics | direct reuse | none in business logic | legacy reference / not started |
| BMR/TDEE/macros | `src/core/engine/physiology/**`, metabolism/targets/domain macros; universal entry via `src/runtime/brain/**` | Active canonical logic; universal wrapper established | Brain/domain | Numerically equivalent outputs | direct canonical reuse through runtime | none | Phase 1B.5 runtime-compatible; feature consumers not migrated |
| Adherence/consistency | Brain behavior/progress/presentation modules; universal entry via `src/runtime/brain/**` | Active canonical logic; universal wrapper established | Brain | Same formulas and target-aware interpretation | direct canonical reuse through runtime | none | Phase 1B.5 runtime-compatible; feature consumers not migrated |
| Guidance/recommendations | Brain recommendations/presentation/surface modules; universal entry via `src/runtime/brain/**` | Active canonical logic; Today/Insights wrappers established | Brain | Same outputs for equivalent inputs | direct canonical reuse through runtime | presentation renderer only | Phase 1B.5 runtime-compatible; feature consumers not migrated |
| Projections | Brain projection + feature projection boundary; universal entry via `src/runtime/brain/**` | Active; universal projection wrapper established | Brain/domain | Same calculations/realism checks | direct canonical reuse through runtime | UI/chart only | Phase 1B.5 runtime-compatible; feature consumers not migrated |
| Brain memory/strategy | `src/core/engine/memory/**`, strategy lifecycle + stores/repos; neutral input snapshot under `src/runtime/state/**` | Active hardened Brain v2 contract; state input boundary established | Brain/data | Preserve memory/lifecycle/review receipts/suppression behavior | direct/contract reuse | persistence provider differs | Phase 1B.5 runtime-compatible; persistence/features not migrated |
| Daily logs | `dailyLogRepo`, `dailyLogs/**`, daily log store, Functions endpoints | Active | data/domain | Read/write payloads, server-owned mutations, historical target snapshots | contract reuse | SDK/provider differs | legacy reference / not started |
| Meals/templates | `templateRepo`, template store/domain, Functions template endpoints | Active | data/domain | Limits, mutations, images, logging semantics | contract reuse | SDK/UI differs | legacy reference / not started |
| Auto-log | `domain/autoLog.js`, `autoLogServerSync.js`, template/store/Functions scheduled logic | Active premium/server-sync architecture | data/domain/backend | Premium-only slots/reconciliation/scheduling/no ordering drift | direct/contract reuse | lifecycle triggers need care | legacy reference / not started |
| Weight logs | `weightLogRepo`, store/domain | Active | data/domain | Same day-key/weight history behavior | direct/contract reuse | provider differs | legacy reference / not started |
| Billing entitlement | `billingRepo`, billing store/domain, Functions billing helpers | Active | product policy/backend | `users/{uid}/entitlements/premium` remains gating authority | direct/contract reuse | Paddle web / RevenueCat native | legacy reference / not started |
| Paddle web billing | `src/lib/firebase/paddleBilling.js`, Functions Paddle endpoints/webhook | Active web provider | platform billing | Checkout/portal/environment/entitlement sync | contract reuse | web only | Phase 1B.4 web billing adapter delegates to current Paddle owner; UI not migrated |
| RevenueCat native billing | `src/lib/billing/revenueCat*`, Functions webhook | Active Capacitor implementation/test-store foundation | platform billing | Product/package/entitlement IDs and backend sync contract | contract reuse | replace Capacitor plugin with RN SDK | Phase 1B.4 reserves RevenueCat RN boundary; Capacitor provider is not reused |
| Analytics | `src/lib/observability/analytics.js`, `eventCatalog.js`, consent runtime | Active GA4/transport under consent | platform observability | Shared event names/properties/consent semantics | contract reuse | GA web / native provider later | Phase 1B.4 analytics provider boundary established; native provider pending |
| Consent storage | `src/lib/consent/**` | Active scoped localStorage web model | platform/privacy | Preference meanings and deterministic state | contract reuse | native storage/CMP differs | Phase 1B.4 consent/storage boundary established; native model pending |
| Ad policy | `adsConfig`, runtime guards, AdSlot | Active | product/platform policy | placement/premium/consent/host policy | contract reuse | provider renderer differs | Phase 1B.4 web policy/provider adapter established; AdMob pending |
| Public submissions | Functions contact/feedback/security/Turnstile helpers | Active | backend/web | Input/security/rate-limit behavior | direct preserve | web Turnstile surface | legacy reference / not started |
| Account deletion | Functions deletion/status/restore + screen | Active | backend/account | Same lifecycle/security/retention semantics | direct/contract reuse | UI platform differs | legacy reference / not started |

## D. Testing and release architecture inventory

| Area | Verified current owner/status | Migration requirement |
| --- | --- | --- |
| Unit/integration tests | Vitest 3.x, `vite.config.js` test config, 245 source test/spec files | Preserve pure logic tests first; do not mass-convert during UI rewrite. |
| Brain scenario suite | `src/core/engine/scenarios/**`, 31 named scenarios | Treat as migration golden/regression asset; output drift blocks dependent migration. |
| Architecture boundaries | `src/lib/architecture/*Boundary.test.js` | Preserve and extend to platform boundaries. |
| Firestore rule tests | `tests/firestore/**`, repo-owned emulator runner | Must pass before rules deployment. |
| Functions tests | `functions/*.test.js`, separate package lifecycle | Keep separate from frontend migration. |
| Repository validators | `scripts/validate-*.mjs`, package scripts | Update rather than delete when ownership changes. |
| PWA validators | PWA asset/runtime/install/screen-access validators | Rebuild for Expo output paths while preserving behavior. |
| Native validators | Capacitor/native phase/readiness validators | Remain valid for legacy reference until retirement; future Expo-aware validators added deliberately. |
| Release planner | `scripts/plan-release.mjs` | Future classifier must understand Vercel/Firebase/EAS/native binary/EAS Update/docs-only classes. |
| Packaging | `scripts/package-local-repo-zip.sh` | Preserve complete-repo handoff; future CNG generated dirs/build artifacts excluded when Expo owns native generation. |
| Env handling | `.env`, `.env.development`, `functions/.env`, runtime config | Phase 1D candidate maps client-safe VITE names explicitly to EXPO_PUBLIC names in `src/runtime/config/clientEnvironment.ts`; Functions/server-only key families remain separate and values are never copied into docs/source. |

## E. Current env-variable families to migrate later

Verified client-facing families in code/config include:

- `VITE_APP_*`
- `VITE_FIREBASE_*`
- `VITE_PADDLE_*`
- `VITE_REVENUECAT_*`
- `VITE_ANALYTICS_DEBUG`
- `VITE_SENTRY_DSN`
- `VITE_TURNSTILE_SITE_KEY`
- `VITE_ADSENSE_*`
- `VITE_OBSERVABILITY_INGEST_URL`

Functions/server-only families include Paddle/RevenueCat webhook and API secrets, Resend secrets, public-origin allowlists, and other backend configuration. These must never be promoted to `EXPO_PUBLIC_*` merely to simplify migration.

No env values are recorded in this documentation.

## Phase 1B.1 foundation checkpoint

Phase 1B.1 deliberately migrates **no product parity row**. The foundation exists only to prove repository/tooling ownership before route/feature work.

| Foundation item | Legacy owner preserved | New universal owner | Current result | Product parity status |
| --- | --- | --- | --- | --- |
| App runtime entry | `src/main.jsx` + Vite scripts | `package.json#main = expo-router/entry` for Expo commands | coexists; legacy remains production/reference | no feature migrated |
| Route root | current Vite orchestration now preserved at `src/legacy-app/**` | standard Expo `src/app/**` | Phase 1B.2 route groups/placeholders established | route structure migrated; product parity not started |
| Bundler | Vite | Metro via `metro.config.cjs` | both configs present; Vite remains production build | web cutover not started |
| Type system | JS/JSX legacy | strict TypeScript baseline with JS allowed | no mass conversion | behavior unchanged |
| Native configuration | legacy Capacitor baseline preserved in full-repo backups + `capacitor.config.json` retained during Phase 1 | `app.config.ts` + expo-dev-client/CNG | Phase 1B ownership transfer accepted; generated native roots are ignored/untracked | native compile parity deferred |
| Native build profiles | local Capacitor/Xcode/Gradle workflow | `eas.json` dev/preview/production placeholders | profiles declared; no EAS project/build | native release not started |
| Web/PWA | Vite/Vercel + current PWA/SEO | Expo static-web configuration + migration web/PWA/SEO adapters | source foundation implemented; dependency-backed export evidence pending | Phase 1B.3 candidate |
| Backend/data/Brain | existing Firebase + Brain/domain | `src/data/**` provider boundary; Brain/domain unchanged | Phase 1D candidate completes provider-neutral repository groups, shared schema/Functions contracts, Firebase JS web delegation and RNFirebase-target native compile shells | no product data consumer migrated; Brain parity preserved by non-change |


## Phase 1B.3 web/PWA/SEO foundation checkpoint

Phase 1B.3 establishes the browser delivery/metadata/PWA foundation without migrating page content or switching production hosting. The existing Vite site remains the executable product reference.

| Foundation item | Current/reference owner | New universal owner | Phase 1B.3 result | Remaining parity work |
| --- | --- | --- | --- | --- |
| Static web output | Vite production build | `app.config.ts` + Expo Router static output | `web.output = static` declared; `npm run expo:web:build` added | dependency-backed export must still be run in a capable environment |
| Global web HTML/PWA head | `index.html` + current public assets | `src/app/+html.tsx` | manifest, viewport, theme, favicon/touch icon and global browser metadata established | route/page content parity remains feature migration |
| Route SEO metadata | `src/legacy-app/seo/routeManifest.js` + `routeMetadata.js` | `src/web/seo/RouteSeo.web.tsx` | Expo route placeholders emit current title/description/robots/canonical semantics through a migration bridge | migrate the SEO contract out of legacy ownership only when a later checkpoint can preserve exact behavior |
| Native SEO boundary | not applicable | `src/web/seo/RouteSeo.native.tsx` | native no-op prevents browser head behavior leaking into native | native deep-link metadata belongs to later native work |
| Dynamic article export | 16 current article slugs/prerender flow | `src/web/seo/articleStaticParams.ts` + `/articles/[slug]` | `generateStaticParams` is sourced from the verified current registry | article UI/content itself is not migrated |
| Root public assets | `public/` | same `public/` contract under Expo export | ads.txt, robots, sitemap, manifest, icons and offline assets remain stable owners | exported-root evidence pending |
| PWA service worker | `public/sw.js` + legacy registration | shared web contract + `WebPlatformBootstrap.web.tsx` | worker recognizes both legacy `/assets/` and Expo `/_expo/static/`; late hydration registration is safe | install/offline/update behavior must be tested against actual Expo export before cutover |
| Vercel production | active `vercel.json` for Vite | `vercel.expo-preview.json` migration candidate | production file untouched; candidate preserves security headers/auth-helper rewrite while removing Vite SPA/static rewrites | production switch prohibited until cutover gate |
| Public page presentation | current Vite screens/content | Expo placeholders only | deliberately not migrated | feature/public-content migration later |
| Structured data / article body HTML | current Vite prerender pipeline | not yet migrated | no false parity claim | implement with actual public page migration |

Phase 1B.3 source-level migration status: **implemented and dependency-backed export evidence closed through the accepted Phase 1B.6 gate**. Expo static export generated 100 route outputs and the generated web/PWA/SEO validator passed.


## Phase 1B.4 platform service adapter checkpoint

Phase 1B.4 establishes provider seams only. It does not claim feature parity and does not move any store/screen/Brain consumer onto the new services yet.

| Service area | Current/reference owner | New universal boundary | Web state | Native state |
| --- | --- | --- | --- | --- |
| Auth | `src/lib/firebase/auth.js` | `src/platform/auth/**` | delegates to current Firebase JS Auth behavior | Phase 1D browser-free non-null compile shell targets RNFirebase Auth and remains unavailable/fail-closed until native provider activation |
| Firebase repositories | `src/lib/firebase/*Repo.js` and approved API helpers | `src/data/contracts/firebaseDataService.ts`, `firebaseSchema.ts`, `functionsContract.ts`, `src/data/firebase/**` | current repository/API owners exposed through provider-neutral contracts; shared path/server contracts recorded without changing behavior | Phase 1D browser-free non-null compile shell targets RNFirebase app/auth/firestore/functions/storage and remains unavailable/fail-closed until native provider activation |
| Billing | Paddle + current billing runtime | `src/platform/billing/**` | Paddle delegates retained | RevenueCat RN reserved; current Capacitor provider excluded |
| Analytics | `src/lib/observability/analytics.js` | `src/platform/analytics/**` | GA4/current observability delegates retained | native provider pending |
| Ads | AdSense runtime/policy | `src/platform/ads/**` | AdSense policy/provider delegates retained | AdMob reserved; pending |
| Consent | current consent runtime/storage | `src/platform/consent/**` | current semantics/storage delegates retained | native consent/storage pending |
| Camera | browser media + ZXing camera owner | `src/platform/camera/**` | current camera delegates retained | Expo Camera reserved; pending |
| Local key/value storage | direct browser localStorage owners | `src/platform/storage/**` | safe async localStorage boundary | AsyncStorage/SecureStore reserved; pending |
| Links | browser/native URL mechanics | `src/platform/links/**` | browser URL boundary | `expo-linking` active because it is already in the approved foundation dependency set |
| Haptics | none required on web | `src/platform/haptics/**` | intentional no-op | Expo Haptics reserved; pending |
| Notifications | browser/in-app behavior only | `src/platform/notifications/**` | browser capability/status boundary | Expo Notifications reserved; pending |

`src/app/**`, `src/features/**`, `src/stores/**`, `src/core/**`, and `src/domain/**` are guarded against consuming these adapters during Phase 1B.4. Product behavior therefore remains owned by the existing React/Vite/Capacitor implementation until later migration checkpoints.


## Phase 1B.5 Brain/domain/runtime compatibility delta

| Item | Current canonical owner | Universal migration owner | Required parity | Phase 1B.5 status |
| --- | --- | --- | --- | --- |
| Brain public runtime | `src/core/engine/publicRuntime.js`, `src/core/engine/indexPublic.js` | `src/runtime/brain/**` | Wrapper output must equal canonical output for equivalent inputs | source boundary complete; corrected StackBlitz focused parity suite passed 45/45 |
| Brain calculation formulas | `src/core/engine/**` | no duplicate owner | No formula/recommendation/target/projection drift | canonical non-test engine hashes unchanged from Phase 1B.4 |
| Domain rules | `src/domain/**` | `src/domain/indexPublic.js` + `src/runtime/domain/domainRuntime.ts` | Same product-rule semantics | public runtime barrel complete; only browser-storage capability probe changed |
| Engine/store bridge | `src/stores/coreEngine.selectors.js` | `src/runtime/brain/brainRuntime.ts` for pure engine-output construction | Existing store consumers retain output/API while pure orchestration becomes runtime-neutral | compatibility delegation implemented; store UI/hooks remain legacy |
| Runtime state input | legacy Zustand/Firebase-owned state sources | `src/runtime/state/**` snapshot contract | Shape/normalization only; no duplicated persistence or business decisions | source contract complete; consumers not migrated |
| Golden/regression scenarios | 31 named fixtures under `src/core/engine/scenarios/**` | `src/runtime/brain/brainRuntime.test.ts` compares universal wrapper to canonical runtime | All canonical scenario engine steps remain equivalent | all 31 scenarios verified; engine-owned universal parity coverage passed in corrected focused/full StackBlitz suites |
| Platform/runtime globals | domain modules intended for shared use | canonical domain code with capability-safe access | Import must not require browser-only globals | direct `window.localStorage` ownership removed from template usage-limit import path; native persistence parity not claimed |

Phase 1B.5 does **not** migrate Today, Insights, Projection, targets, meals, auto-log, or any other feature consumer to the new runtime. Their feature/UI parity rows remain legacy-reference/not-started until the authorized feature migration phases.


## Phase 1B.6 foundation integration gate

| Integration surface | Gate owner | Phase 1B.6 state | Remaining work before feature migration approval |
| --- | --- | --- | --- |
| Cross-phase source boundary | `scripts/validate-foundation-integration.mjs` | accepted; placeholder-only routes, legacy Vite ownership, production Vercel ownership, and CNG safety boundary validated | preserve through Phase 1C |
| Public/static binary assets | `scripts/validate-expo-public-assets.mjs` | accepted; 110/110 canonical food icons plus PWA/SEO root assets validated | preserve exact parity |
| Universal web export | `npm run expo:web:build` | accepted; 100 Expo static route outputs generated and web/PWA/SEO export validation passed | production cutover remains later |
| Universal Brain/runtime | `npm run expo:brain:test` | corrected StackBlitz run passed 45/45 focused tests; full suite passed 1347/1347 | no feature consumer migration yet |
| Clean native generation | `scripts/validate-expo-native-prebuild.mjs` | accepted; isolated CNG/prebuild passed, and Phase 1B later removed legacy committed native roots under the explicit backup-recovery exception | Xcode/Gradle compile still later |
| Production ownership | `src/main.jsx`, `vercel.json`, legacy React/Vite product owners | web/PWA production remains legacy/reference; native project source ownership moved to CNG | cutover prohibited until later web/native gates |
| Feature presentation/state | Expo route placeholders only | deliberately not migrated | no feature migration yet; onboarding + Profile fundamentals belongs to master-plan Phase 1I after Phases 1B–1H are accepted |

## Master-plan Phase 1B foundation ledger

Phase 1B is architecture foundation, not product-feature parity. Phase 1B is accepted and establishes Expo SDK 57/TypeScript/Router, `src/app` + Metro, static web output, `expo-dev-client`/CNG, production config identity, coexisting development/preview/production app variants, exact Node `22.23.1`, Expo validation scripts, platform dependency boundaries, and CNG ownership of generated native roots.

| Foundation concern | Legacy/reference owner | Universal candidate owner | Current state |
| --- | --- | --- | --- |
| App bootstrap/tooling | Vite + Capacitor reference | Expo SDK 57 + Expo Router + Metro | accepted foundation; production web/PWA remains legacy |
| Web output architecture | Vite build/prerender | Expo static export | accepted foundation; production cutover remains later |
| Native project ownership | legacy Capacitor roots preserved in checksum-pinned full backups | CNG-generated ignored roots | accepted under explicit 2026-09-07 backup-recovery exception; root `ios/`/`android/` removed from repository source |
| Production app identity | `app.fitmacros.app` | `app.fitmacros.app` | accepted/preserved |
| Development coexistence | legacy workflow | `app.fitmacros.app.dev` / `fitmacros-dev` | accepted foundation |
| Preview coexistence | legacy workflow | `app.fitmacros.app.preview` / `fitmacros-preview` | accepted foundation |
| Runtime toolchain | Node 22 major | `.nvmrc` + EAS Node `22.23.1`; npm lockfile preserved | accepted foundation |
| Provider isolation | legacy SDK imports by current owners | `src/platform/**` + `src/data/**` boundaries | accepted foundation; provider completion belongs to later phases |

No row above means a production feature has migrated. Phase 1B is accepted; Phase 1C is now the next authorized phase.


## Phase 1C Brain/domain contract candidate — 2026-09-07

| Contract area | Canonical owner | Universal public owner | Current Phase 1C candidate | Remaining acceptance evidence |
| --- | --- | --- | --- | --- |
| Brain formulas/orchestration | `src/core/engine/**` | `src/runtime/brain/**` delegates to `publicRuntime` | unchanged canonical source; stable top-level typed output added | `migration:phase1c:validate` |
| Domain product rules | `src/domain/**` | `src/domain/indexPublic.js` + `src/runtime/domain/**` | unchanged canonical rules; typed public domain models added | `migration:phase1c:validate` |
| Runtime state input | canonical domain/state shapes | `src/runtime/state/**` | profile/target/history/program-phase inputs are now explicitly typed | `migration:phase1c:validate` |
| Today / Insights / Projection Brain access | current feature view models | approved `indexPublic` / `publicRuntime` surfaces | existing consumer-boundary guards preserved; no feature migration performed | focused boundary tests in Phase 1C gate |
| Brain v2 hardening | canonical 31-scenario catalog | same canonical fixtures + universal parity test | provenance, historical target snapshots, observed TDEE, review receipts/cooldown and conflict suppression preserved | focused scenario tests in Phase 1C gate |

No product screen, Firebase repository, billing provider, web/native presentation, or feature state has migrated merely because the typed Brain/domain contract now exists. Feature parity remains owned by later controlling phases.
