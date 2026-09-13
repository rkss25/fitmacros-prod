# Phase 2E — native lists, scrolling and performance

Status: `source_implementation_complete_runtime_validation_deferred`

Date: 2026-09-12

> **Post-checkpoint integration note — 2026-09-12:** the later approved Phase 2A–2E corrective pass replaces the earlier migration-card consumer with real native workloads: Today uses `VirtualizedLogList`, History uses `VirtualizedHistoryList`, and Quick Log/Meals consume shared native virtualized owners. Real-device profiling remains deferred. See `PHASE-2A-2E-NATIVE-FEATURE-INTEGRATION-CORRECTIVE.md`.

## Controlling requirements

The original Universal React Native Migration Master Plan §7.5 defines five Phase 2E requirements:

1. use one primary vertical scroll owner per screen where possible;
2. use `FlatList` / `SectionList` for virtualized logs/history and adopt FlashList only if profiling proves a material benefit while preserving maintainability;
3. avoid nested independently scrolling day-card lists unless interaction design genuinely requires them;
4. preserve sticky headers/navigation through native list APIs instead of fixed DOM shells;
5. profile recent iPhone and representative low/mid Android hardware, with performance acceptance based on measured frame time rather than simulator impressions.

The user explicitly accepted the Phase 2C and Phase 2D source checkpoints for sequencing and authorized full Phase 2E implementation while continuing the code-audit-first approach. The repository therefore implements the complete Phase 2E **source architecture** now, while real-device profiling and dependency/native runtime validation remain intentionally deferred.

## Source implementation

### 1. One primary vertical screen owner

`src/components/lists/VirtualizedScreenList.tsx` is now the shared virtualized vertical-screen owner. It wraps React Native `FlatList` and owns the bounded render profile, keyboard dismissal/tap semantics and content-inset behavior. It deliberately does not embed browser viewport logic, fixed-position DOM navigation or a second vertical scroller.

At the original Phase 2E checkpoint, the migration-era protected feature surface used `VirtualizedScreenList` instead of `ScrollView`. The later corrective integration now applies the same one-primary-owner architecture to real Today, History, Quick Log and Meals workloads rather than using the placeholder surface as the product consumer.

Phase 2D composer/forms keep their own scoped keyboard-aware `FormScrollView` because an open composer is a separate overlay interaction surface, not a second screen-level scroll owner. Phase 2E does not replace that correct Phase 2D ownership.

### 2. FlatList / SectionList workload owners

The shared Phase 2E list layer now contains:

- `VirtualizedScreenList` — general `FlatList` screen owner;
- `VirtualizedSectionList` — general `SectionList` owner with native sticky-section behavior;
- `VirtualizedLogList` — the fitmacros food/log-row list owner using the feed workload profile;
- `VirtualizedHistoryList` — the grouped History owner using one `SectionList` and native sticky day headers.

The list layer owns scrolling/virtualization only. It does not own food-log mutations, History range rules, Firebase access, Brain calculations, premium gates or feature-specific row rendering. Those remain in their existing product/domain/store/data owners.

FlashList is deliberately **not** added. The master plan allows it only after profiling demonstrates a material benefit. There is no such device evidence yet, so adding another list runtime now would be premature.

### 3. No nested scrolling day-card architecture

`VirtualizedHistoryList` explicitly models History as one `SectionList`: day grouping is represented by sections, and native sticky section headers belong to the list. History day cards must not create independently scrolling nested entry lists under this contract.

This replaces the architectural temptation to copy the existing browser max-height/nested-scroll presentation directly into native. The web `LIST_SCROLL_CONFIG` remains a web presentation contract; native does not reuse its constrained inner-scroll mechanism.

### 4. Native sticky headers and preserved tab state

`VirtualizedSectionList` enables native `stickySectionHeadersEnabled` by default. Sticky day/group headers therefore use the React Native list implementation rather than fixed/sticky DOM CSS.

Phase 2C tab-state behavior remains intact: primary native tabs still use lazy mounting, `freezeOnBlur: true`, and `popToTopOnBlur: false`. The list component remains mounted with the tab, allowing its native scroll position/state to persist naturally instead of serializing scroll offsets into Zustand or recreating the retired `activeTab` bridge.

### 5. Conservative render profiles pending real-device tuning

`listPerformance.ts` centralizes conservative source defaults for `screen`, `feed`, `dense`, and `history` workloads. It also maps the current fitmacros workload families for Today entries, History day groups, History entries, Quick Log results and meal templates.

These values are intentionally **starting profiles, not claimed performance proof**. Feature owners may opt into a profile, and callers can override the bounded values through the list boundary when later device evidence justifies it.

`createFixedItemLayout()` is available only as an explicit optimization for rows proven to have a genuinely fixed height. The Phase 2E list components do not guess row heights or force `getItemLayout` on dynamic content. This avoids trading scroll correctness for an unmeasured optimization.

## Source audit evidence recorded now

Dependency-free/source checks:

- `node scripts/validate-phase2e-native-lists.mjs` — **PASS**;
- Phase 2D native interaction source regression — **PASS**;
- Phase 2C native shell/navigation source regression — **PASS**;
- Phase 2B native auth/link source regression — **PASS**;
- Phase 1H auth/session source regression — **PASS**;
- Expo routing source regression — **PASS**;
- Phase 1L source-only native-boundary regression — **PASS**;
- Expo-forward architecture regression — **PASS**;
- generated root `ios/` / `android/` remain absent;
- no FlashList dependency/import was added;
- no Brain/domain/store/data/Functions implementation was changed;
- web/PWA feature list implementations and `src/lib/ui/scrollBehavior.js` remain web-owned.

The focused Phase 2E unit test is authored for render-profile normalization and fixed-layout offset behavior. Under the user's deferred-validation direction it is not claimed as executed until dependencies/lock state are reconciled.

## Deferred runtime/performance evidence

The following remain deliberately open and must not be relabeled as passing evidence:

- root dependency installation and package-lock reconciliation from the accepted package declarations;
- `npm run migration:phase2e:test`;
- strict TypeScript on the installed dependency set;
- clean CNG/prebuild after the accumulated Phase 2B/2D native dependency changes;
- iOS compile/launch and Android compile/launch;
- EAS native build evidence;
- realistic high-volume Today/History/Quick Log/Meals datasets on native builds;
- measured scroll frame-time/jank on a recent iPhone;
- measured scroll frame-time/jank on representative lower/mid Android hardware;
- memory behavior during long History/log sessions;
- runtime proof that tab switching preserves representative list scroll positions;
- sticky History header behavior with real day-group content;
- accessibility QA for virtualized rows and sticky headers;
- confirmation whether default render profiles require tuning;
- evidence for or against any future FlashList adoption.

All still-open Phase 2A/2B/2C/2D formal/native/device evidence remains pending exactly as recorded in their phase ledgers.

## Release classification

Phase 2E adds no new runtime dependency and changes no Firebase resource. The Phase 2D dependency set still requires later lock reconciliation and a new native binary before native release, but Phase 2E itself does not add another native module or config plugin.

- Firebase deployment required for Phase 2E: **No**.
- New Phase 2E dependency: **No**.
- Native validation required before release: **Yes**.
- New native binary required because of Phase 2E alone: **No**; the accumulated Phase 2D dependency changes already require one.
- Vercel validation/deploy if this universal source is promoted to web/PWA: **Yes, through the normal web release path**.
- Deployment performed in this implementation: **No**.

## Stop boundary

Phase 2E does not start Phase 2F. Native press-state polish, haptics, reduced-motion behavior, gesture animation refinement and other touch/motion work belong to Phase 2F and require separate user authorization.
