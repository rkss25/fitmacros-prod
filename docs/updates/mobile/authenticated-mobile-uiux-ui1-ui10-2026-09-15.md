# Authenticated mobile UI/UX — UI-1 through UI-10 implementation checkpoint

Date: 2026-09-15  
Status: source implementation complete; dependency-backed/runtime validation partially open  
Authoritative plan: `docs/updates/mobile/fitmacros-authenticated-mobile-uiux-authoritative-masterplan-v2-2026-09-15.pdf`

## Source-of-truth rule

The pre-redesign repository supplied for this campaign is the frozen baseline. UI/UX development was performed in a separate working repository. This updated repository is the continuing source of truth after acceptance; it does not rewrite or relabel historical migration evidence.

The authoritative UI/UX sequence is UI-0 through UI-10. UI-0 was the approved design-direction/master-plan lock. This checkpoint implements the source changes for UI-1 through UI-10 in sequence.

## Implemented phase status

### UI-1 — Design foundations and semantic tokens

- Added additive mobile layout/density, semantic typography, icon, and interaction roles.
- Added semantic canvas/group/raised/pressed/selected/danger/disabled/focus theme roles.
- Added grouped/emphasis Card treatments and a shared danger Button intent while preserving existing defaults.
- Preserved legacy page/card token values to avoid a global uncontrolled restyle.

### UI-2 — Navigation shell and settings architecture

- Preserved Expo Router Stack-over-Tabs route topology.
- Primary native tabs now use icons plus labels and the visible `Log` label while retaining `/quick-log`.
- Primary tab screens no longer compete with duplicate in-content headers.
- Pushed secondary routes continue to use native stack title/back behavior.
- More is now a settings-style page-sheet surface with grouped Account, Preferences, Planning, Support, Legal, Account actions, and Session sections; it does not become a sixth tab.

### UI-3 — Shared mobile composition primitives

- Added/evolved semantic `GroupedSection`, `SectionHeader`, `ListRow`/`SettingsRow`, `SegmentedControl`, `MetricStrip`, `MacroSummary`, contextual action, status badge, food-row, empty-state, and inline-error composition.
- Existing Pressable, Button, Card, Text, form, composer, list, chart, haptic, and reduced-motion foundations remain the lower-level owners.

### UI-4 — Today reference screen

- Reorganized Today around one daily macro summary, Brain-backed guidance, and meal-category food sections.
- Breakfast/Lunch/Dinner/Snack grouping continues to come from the existing dashboard category model.
- Add-food, edit/delete, refresh, store, and mutation ownership remain intact.
- Ads render after primary useful content instead of interrupting the top summary.

### UI-5 — Logging hub and food-entry workflows

- Evolved the native Quick Log destination into the visible `Log` hub without changing the canonical route.
- Added search/discovery-oriented presentation for recent items, favorites, saved meals, barcode, meal photo, and manual entry.
- Known recent/template items can be re-logged quickly; detail/manual composition remains available when editing is needed.
- Existing barcode/photo/manual persistence and validation contracts are reused rather than reimplemented.

### UI-6 — Meals library

- Converted ordinary meal presentation to reusable library-row grammar.
- Row tap opens details/edit; a trailing add action logs quickly; auto-log status remains visible.
- Secondary/destructive actions use the contextual action contract with explicit accessible delete confirmation.
- Meal/template/auto-log business logic is unchanged.

### UI-7 — History

- Preserved the existing SectionList owner while adding 7/30/90-day range selection and a range summary.
- Converted entries to the shared flat food-row grammar.
- Daily adjustment moved into contextual hierarchy instead of a permanently dominant action.
- Existing adjustment persistence and refresh behavior remain intact.

### UI-8 — Insights and Projection

- Insights now supports 7/30/90-day range selection, one selected chart focus at a time, summary metrics, and existing Brain-backed guidance presentation.
- Projection places the projected result/chart above dense scenario controls and makes editing progressive/collapsible.
- Native SVG chart and projection-engine/domain ownership remain unchanged.

### UI-9 — Profile, More, Notifications, Premium, and Account

- Profile now uses grouped Account, Body & goal, Nutrition targets, and Privacy sections with focused editing instead of one permanent long form.
- Notifications use grouped settings rows and show permission explanation only when it is useful.
- Premium presents customer benefits, plan/status, plan choice, and restore without exposing provider/backend implementation language; RevenueCat/store authority remains internal.
- Account deletion/restore preserve grace/immediate deletion semantics while strengthening destructive hierarchy.
- Feedback, Install, and web-focused utility surfaces received light customer-facing presentation/copy cleanup without changing their platform boundaries.

### UI-10 — Cross-platform polish and validation infrastructure

- Synchronized native Maestro expectations to the visible `Log` tab label.
- Added `npm run uiux:source:validate` to protect the accepted UI-1 through UI-10 source contracts.
- Updated internal UI-system/navigation documentation to distinguish the approved authenticated-native semantic redesign from the historical migration-parity layer.
- No new design dependency was introduced.

## Protected architecture confirmed unchanged

The campaign does not move business authority into presentation code. Brain/domain logic, stores, RNFirebase repositories, server-authoritative account/quota/billing behavior, RevenueCat-native/Paddle-web ownership, AdMob-native/AdSense-web ownership, scanner/camera persistence contracts, native SVG chart renderer/contracts, `ComposerShell.native.tsx`, native date/time/form infrastructure, virtualized list ownership, haptic/reduced-motion adapters, and the Expo Router topology remain protected.

## Validation status

Source validation is evidence of source contracts only. It is not substitute evidence for real device/runtime/provider/store gates.

- `npm run uiux:source:validate`: expected/required for this checkpoint.
- `npm run migration:phase2a2m:source:validate`: required aggregate regression gate.
- `node ./scripts/validate-phase1e-design-system.mjs`: required compatibility gate.
- `node ./scripts/validate-phase2-native-release-parity.mjs`: required native release-parity source gate.
- `node ./scripts/validate-phase2m-source-preparation.mjs`: required Phase 2M source-preparation gate.
- `node ./scripts/validate-phase2m-e2e-source.mjs`: required source/E2E contract gate.
- `node ./scripts/validate-repo-hygiene.mjs`: required repository-hygiene gate.

Dependency-backed strict TypeScript, Vitest, Expo dependency, and web-build evidence must be reported from the actual delivery validation run. If package installation is unavailable in the delivery environment, those checks remain OPEN/DEFERRED rather than being inferred from source validation.

## Phase 2M release honesty

This UI/UX campaign does **not** close Phase 2M. Native runtime/device, provider/store, EAS/signing/distribution, deep-link/association, privacy, accessibility, and any still-authorized Firebase deployment evidence remain OPEN/DEFERRED unless separately executed and recorded. UI acceptance must never convert those gates into PASS.

## Delivery boundary

The first UI/UX handoff includes the untouched original baseline repository once and the updated full repository. Later accepted UI/UX work continues from the updated repository and normally delivers only that latest updated full repository.

## 2026-09-16 — Mobile-web visual parity corrective (latest continuing source)

**Status:** Implemented in source; live authenticated browser visual acceptance and dependency-backed validation are still OPEN. This corrective supersedes any earlier inference that UI-1–UI-10 achieved cross-platform visual parity merely because native source checks passed.

**Verified cause:** The protected web route components (`today.web.tsx`, `history.web.tsx`, `quick-log.web.tsx`, `insights.web.tsx`, `meals.web.tsx`) continued rendering their previous web feature components, and the authenticated web shell still used the older floating navigation/card presentation. The native redesign therefore could not be seen in the user's StackBlitz/mobile-web review workflow. The existing web feature components contain active behavior that must be preserved, so replacing their data/interaction logic with a second native implementation is not a safe fix.

**Corrective implementation:** The protected web shell now imports a scoped, mobile-only parity stylesheet and opts in through `data-uiux-web-parity`. The five tab routes add a shared screen frame with compact screen-title semantics; secondary utility routes opt into shared mobile styling without adding duplicate feature titles. Additive semantic attributes on the existing web Card, grouped sections, search toolbar, guidance and food row enable reusable styling without relying on unstable CSS-module class names. The mobile Today view renders one compact calorie/macro summary from `getDashboardScreenModel` and uses the existing Brain-backed guidance and meal-grouped log; its previous chart hero remains on desktop only. Mobile Log opens on Recent, exposes the already-implemented barcode, meal-photo, manual entry and Meals navigation actions, and preserves all existing form/scanner/store behavior. More adopts full-screen settings presentation on mobile with scoped focus trap, scroll lock and ARIA modal semantics, while preserving its desktop connected-menu presentation. On mobile, the ad slots follow useful primary content.

**Intentional boundaries:** This is a **mobile-web visual-parity source corrective**, not a new parallel feature architecture or a claim that desktop has been redesigned. Desktop layout, public/onboarding pages, the canonical `/quick-log` path and existing business/domain/Firebase, server, billing, scanner and chart owners are not replaced. Native UI-1–UI-10 source remains the accepted checkpoint; no native-source changes are part of this corrective. Existing web History range/overview and Insights range/chart functionality are reused rather than reimplemented. Full visual sign-off is dependent on actual StackBlitz/mobile browser review.

**Validation plan and evidence:** `npm run uiux:source:validate` now includes `scripts/validate-uiux-web-visual-parity.mjs`, which verifies route coverage, shared hooks, mobile-only scope, Today/Log/More composition, and preserved desktop/web shell integration. Retain Phase 1E compatibility, native migration/source, Phase 2M source, and repository-hygiene gates. Attempt strict TypeScript, Vitest and Expo/web build where dependencies are available; report blockers honestly. Authenticate on mobile-width StackBlitz, review Today/Log/History/Meals/Insights/More, check both themes and keyboard/focus/dynamic text; then verify desktop remains usable. These **manual visual and interaction gates remain OPEN** until actual evidence exists.

**Release-state separation:** UI/UX source acceptance does not mark Phase 2M native/device/provider/store/EAS/privacy/release validation as PASS. No Firebase deployment or production provider configuration occurs in this corrective.

### Corrective execution evidence — 2026-09-16

- PASS: `npm run uiux:source:validate` (both original UI-1–UI-10 source contracts and the new mobile-web visual-parity validator).
- PASS: `node scripts/validate-phase1e-design-system.mjs`, `node scripts/validate-phase2-native-release-parity.mjs`, `node scripts/validate-phase2m-source-preparation.mjs`, `node scripts/validate-phase2m-e2e-source.mjs`, `node scripts/validate-expo-web-foundation.mjs --source-only`, and `node scripts/validate-repo-hygiene.mjs`.
- PASS: TypeScript compiler syntax-only parsing of 26 touched JSX/TSX and web-route files. This is NOT the strict TypeScript typecheck.
- **OPEN (pre-existing source-validator mismatch):** `npm run migration:phase2a2m:source:validate` stops in an earlier Phase 2A–2E integration validator because it still demands `VirtualizedLogList` in native `QuickLogNativeScreen.tsx`. The already-accepted UI-1–UI-10 repository uses `VirtualizedScreenList` for this screen instead. This native file and that legacy validator were NOT changed in the visual parity corrective. A separate audited validator-contract reconciliation is needed; do not claim the aggregate gate PASS.
- **BLOCKED:** `npm ci --offline --ignore-scripts` requires uncached `zxing-wasm` tarball (`ENOTCACHED`); online `npm ci --ignore-scripts` encountered npm-registry `EAI_AGAIN` on Expo and related tarballs, then an npm exit-handler error. The partial `node_modules` tree was removed before packaging. Strict TypeScript, Vitest and an Expo/web production build therefore remain NOT RUN in this workspace.
- **OPEN:** No authenticated mobile-width StackBlitz render/screenshot, desktop comparison screenshot, iOS/Android simulator/device test, or manual VoiceOver/TalkBack/keyboard QA was executed. These are explicit follow-up acceptance gates; source tests cannot substitute for them. All Phase 2M release gates remain separately OPEN/DEFERRED.
