# fitmacros Core Engine — Execution Status

CURRENT STATE

engine_status: engine_led_compute_owner_effectively_complete_with_persistence_safe_exceptions_locked

VERIFIED BASELINE
- engine now owns the main shared computation surface for physiology, targets, behavior, progress, adaptive scoring, recommendations, and presentation shaping
- major screens now consume engine output through public selectors, shared guidance surfaces, or engine-backed helpers
- projection still owns simulator-specific scenario orchestration, chart shaping, and some screen-facing packaging by design, while delegating more deterministic setup and helper work into engine
- domain/profile and domain/targets remain intentional normalization + persistence-safe adapters, not proof that the repo reverted away from the engine

IMPORTANT OWNERSHIP CLARIFICATION
- the engine is the primary compute owner for shared read/analysis logic across the app
- the engine is not the persistence owner for onboarding/profile mutable form hydration, dirty-state comparison, or Firestore write contracts
- onboarding/profile save flows must continue to hydrate mutable editable state from persisted domain state (`useActiveTarget()` / saved profile), not from engine-derived recommendation state
- engine output is approved for recommendations, guidance, insights, comparisons, and presentation-ready computed views
- engine output is not approved as the mutable source for persisted profile/target initialization unless explicitly re-architected and re-verified

DUPLICATE TRUTH (REMAINING / MATERIAL)
- no major shared calculation duplicate truth remains in the touched engine-consumer paths
- some intentional local deterministic derivation still remains in persistence-sensitive profile/domain paths so save flows stay aligned with persisted state and write contracts
- remaining non-engine logic is primarily feature-specific orchestration, presentation shaping, or persistence-safe adaptation

ADAPTERS (INTENTIONAL / STILL ALIVE)
- normalization and persistence-safe domain ownership still remains in `src/domain/profile.js`
- normalization and persistence-safe domain ownership still remains in `src/domain/targets.js`
- feature-level view-model/selectors remain as thin consumer adapters where screen contracts still need shaping

SAFE
- core engine modules
- shared selectors / shared guidance surfaces
- migrated major screen consumers
- persistence-safe onboarding/profile hydration from saved profile + persisted active target

RISKY
- projection feature because of simulator-specific complexity
- any future recommendation apply/write-back automation
- any change that pushes engine-derived target state back into onboarding/profile persistence paths
- any persistence payload change that is not checked against `firestore.rules`

NEXT WAVE
Wave 10H — final closeout / completion verification

FINAL STATE TARGET
engine_led_single_source_of_truth_for_shared_compute_with_persistence_boundaries_locked

## Critical incident correction — Brain adaptation regression vs Firestore outage

Status:
`verified_and_must_remain_documented`

What actually happened:
- the original onboarding/profile regression was caused by a brain-adaptation boundary violation, as documented in `RECOVERY_REPORT.md`
- onboarding and profile were changed to consume engine-derived target state in the persistence path (`useEngineTargetState(infoForm)`) instead of the persisted active target (`useActiveTarget()`)
- this caused form-state resets, save instability, and onboarding/profile persistence drift because mutable form hydration was sourced from engine-derived recommendations rather than persisted user target truth
- this was later fixed by restoring persisted-target ownership in the save/init path while keeping engine guidance read-only

Why this matters:
- this was not a theoretical architectural concern; it caused a real production regression
- future engine migration work must treat onboarding, profile, save flows, and any write path as persistence-owned boundaries first
- engine output may inform, compare, recommend, and explain, but must not become the mutable source for persisted form initialization or dirty-state comparison in onboarding/profile flows

Separate incident that must not be conflated with the regression above:
- a later Firestore outage was caused by an expired temporary live Firestore rule, which denied reads/writes across profile, daily logs, and premium entitlements
- that operational outage produced overlapping symptoms, but it was separate from the earlier brain-adaptation regression

Locked lesson:
- record and preserve these as two distinct incidents:
  1. brain adaptation regression = ownership inversion in onboarding/profile persistence path
  2. Firestore outage = live rules expiry / operational permission denial

## Wave 1 — Engine shell

Status:
`verified_in_code`

What this established:
- created the core engine module structure under `src/core/engine/`
- established composition/runtime entry points that later became the base for public consumption
- created the initial separation between engine-owned compute and feature/domain consumers

Why this still matters:
- this is the architectural starting point for all later compute migration
- later waves built on this shell rather than replacing it

## Wave 2 — Physiology + targets + behavior core

Status:
`verified_in_code`

What this established:
- engine ownership for core physiology derivation
- engine ownership for target derivation and alignment logic
- engine ownership for foundational behavior analysis helpers

Why this still matters:
- the repo now depends on engine-level physiology/target/behavior contracts instead of repeating those formulas per feature

## Wave 3 — Projection/simulator absorption foundation

Status:
`verified_in_code`

What this established:
- began moving projection/simulator deterministic logic into engine-owned helpers
- established projection as an engine consumer instead of a completely standalone formula owner
- prepared the repo for the more granular projection migration slices that followed in Wave 4

Why this still matters:
- this was the first step in removing simulator-specific duplicate nutrition logic from the feature layer

## Wave 4A — Projection absorption continuation baseline

Status:
`historical_baseline_reconstructed`

What this means:
- the prior execution file no longer preserved the pre-4B line-by-line notes
- based on the actual repo plus the implementation roadmap, Wave 4A is treated as the continuation point between the initial projection absorption foundation and the later detailed Wave 4B–4H slices
- no separate risky rollback is associated with this slice in the current repo

## Wave 4B — Projection deterministic setup absorption
- engine now owns baseline projection scenario-state construction
- projection feature now consumes engine-owned setup instead of owning that deterministic baseline locally
- heavy simulation/adaptive/presentation logic still remained feature-owned after this step

## Wave 4C — Projection simulation-core deterministic absorption
- engine now owns projection input normalization
- engine now owns projection macro-plan resolution
- projection feature now delegates deterministic simulation setup into engine before running the scenario loop
- scenario loop, plateau/adaptive analysis, sensitivities, chart shaping, and UI-facing insight packaging remain feature-owned for now

## Wave 4D — Behavior completion alignment

Status:
`verified_in_code_at_engine_level`

What this established:
- completed the engine-side behavior surface expected by the roadmap
- made later dashboard/history/insights migration possible without feature-level math ownership staying behind

Why this still matters:
- this is the bridge from projection-heavy migration into broader shared analytics ownership

## Wave 4E — Projection result interpretation absorption

Status:
`implemented_in_touched_scope`

What moved into engine in this slice:
- projection timeline label derivation
- macro-adjustment summary derivation
- scenario read interpretation
- target-date realism labeling
- target-date detail text derivation
- sensitivity timeline impact description

What remains feature-owned after this slice:
- plateau/adaptive packaging
- sensitivity collection assembly
- chart shaping
- screen-facing insight card packaging

## Wave 4F — Projection analysis helper absorption

Status:
`implemented_in_touched_scope`

What moved into engine in this slice:
- target-date calorie solving logic
- plateau risk evaluation logic
- sensitivity analysis helper construction

What remains feature-owned after this slice:
- adaptive recommendation packaging
- scenario insight card assembly
- chart shaping
- screen-facing copy packaging and simulator orchestration

## Wave 4G — Projection packaging-boundary cleanup

Status:
`implemented_in_touched_scope`

What moved into engine in this slice:
- adaptive recommendation derivation
- deterministic calorie-adjustment recommendation packaging
- deterministic suggested-macro packaging for projection recommendations

What remains feature-owned after this slice:
- scenario insight card assembly
- chart shaping
- screen-facing simulator orchestration
- UI copy/card packaging

## Wave 4H — Projection response-shaping cleanup

### Goal
Move the remaining pure deterministic scenario-track execution boundary out of `projectionEngine.js` and into engine while keeping chart shaping and screen-facing copy in feature.

### Status
`implemented`

### What Wave 4H introduced
- engine now owns deterministic scenario-track execution
- engine now owns directional bias shift derivation used by best/worst scenario variants
- projection feature now delegates track building to engine-owned helpers

### What Wave 4H intentionally kept in feature
- insight card assembly
- chart payload shaping
- screen-facing copy packaging
- simulator response assembly

## Wave 5A — Adaptive scoring and recommendation packaging foundation

Status:
`verified_in_code`

What this established:
- engine now contains adaptive analysis and recommendation modules as first-class compute owners
- presentation-ready output started becoming engine-owned rather than feature-local assembly only

Why this still matters:
- later dashboard/history/insights/profile guidance work depends on these engine surfaces already existing

## Wave 5B — Progress ownership foundation

Status:
`verified_in_code`

What this established:
- engine now contains progress analytics ownership needed by shared read surfaces
- this removed pressure to keep progress interpretation duplicated across screens

## Wave 5C — Recommendation surface completion baseline

Status:
`verified_in_code`

What this established:
- shared recommendation contracts became stable enough for downstream screen migration
- presentation shaping in engine became usable by feature consumers

## Wave 5D — Screen-consumer readiness baseline

Status:
`verified_in_code`

What this established:
- selectors / engine-facing contracts were ready for broader consumer migration
- this served as the bridge into the later detailed screen-level migration slices

## Wave 5E — History aggregate insights into engine behavior

Status: implemented

What changed in this slice:
- moved deterministic history aggregate insight calculation into engine behavior
- `HistoryScreen.jsx` now delegates total/average/adherence summary computation to `buildEngineHistoryInsights(...)`
- feature UI, layout, and editing flows remain unchanged

## Wave 5F — Dashboard adherence calculation boundary cleanup

Status: implemented

What changed in this slice:
- moved strict adherence percentage ownership into engine behavior
- dashboard hero primitive now consumes engine for that calculation instead of owning its own copy
- no UI or rendering behavior changed

Why this matters:
- removes duplicated deterministic adherence math
- keeps dashboard feature focused on tone/presentation, not shared calculation ownership

## Wave 5G/H — Warning cleanup in touched scope

Status: implemented

What changed in this slice:
- fixed dashboard `key`-prop spread warning in `CaloriesHeroCard.jsx`
- fixed auth test harness SVG/jsdom warning source in `LoginScreen.test.jsx`

What did not change:
- no app behavior
- no engine behavior
- no UI layout or rendering logic

## Wave 5J — Dashboard summary engine ownership

Status:
`implemented_in_touched_scope`

What moved into engine in this slice:
- remaining calories summary math
- intake ratio summary math
- raw BMR/TDEE summary lookup packaging

What remains feature-owned after this slice:
- dashboard labels
- dashboard formatting
- dashboard colors
- hero rendering and card layout

## Wave 5K — Dashboard profile summary engine ownership

Status:
`implemented_in_touched_scope`

What moved into engine in this slice:
- raw dashboard profile summary packaging
- goal/weight/BMR/TDEE raw fact ownership for dashboard consumers

What remains feature-owned after this slice:
- dashboard labels
- dashboard formatting
- dashboard colors
- hero rendering and card layout

## Wave 5L — Dashboard metric packaging engine ownership

Status:
`implemented_in_touched_scope`

What moved into engine in this slice:
- raw dashboard hero metric packaging
- raw dashboard macro card numeric packaging

What remains feature-owned after this slice:
- dashboard labels
- dashboard formatting
- dashboard colors
- hero rendering and card layout

## Wave 5M — History expanded-base totals engine ownership

Status:
`implemented_in_touched_scope`

What moved into engine in this slice:
- expanded day meal-entry base totals aggregation for kcal/protein/carbs/fat

What remains feature-owned after this slice:
- history layout
- adjustment editor UI
- summary formatting
- cards/list presentation

## Wave 5N — Target-state consumer migration boundary

Status:
`implemented_then_partially_rolled_back_after_verified_regression`

What moved into engine-consumer ownership in this slice:
- target store selectors exposed engine target-state construction for downstream consumers
- some consumers were migrated to engine `recommended + active + alignment` target-state shaping

What proved unsafe and was rolled back:
- onboarding/profile mutable form hydration and persistence comparison were moved onto engine-derived target state
- this created a real boundary violation documented in `RECOVERY_REPORT.md`
- onboarding/profile save paths must use persisted active-target ownership, not engine-derived mutable state

## Wave 6A — Engine foundation completion baseline

Status:
`verified_in_code`

What this established:
- physiology, targets, behavior, progress, adaptive logic, recommendations, and presentation are all present as active engine modules
- the engine is materially complete enough to serve as the shared compute center for the app

## Wave 6B — Consumer rollout + selector adoption

Status:
`verified_in_code`

What this established:
- major screens consume engine output through selectors, guidance surfaces, or engine-backed helpers
- the app is in an engine-led state rather than a feature-local formula state

## Wave 6C — Presentation/read-surface convergence

Status:
`verified_in_code`

What this established:
- engine presentation output is usable by multiple screen surfaces
- thin consumer shaping became the default direction for migrated reads

## Wave 7A — Insights migration baseline

Status:
`verified_in_code`

What this established:
- insights now rely on engine-backed analytics/view-model composition rather than standalone feature-local analysis ownership

## Wave 7B — Shared guidance convergence baseline

Status:
`verified_in_code`

What this established:
- guidance consumption across features is converging on shared surfaces rather than per-screen extraction patterns

## Wave 7C — Target/profile guidance read-only boundary stabilization

Status:
`verified_in_code`

What this established:
- profile/onboarding still receive guidance from engine while keeping persistence-safe editable state outside engine ownership

## Wave 7D — Selector / surface tightening baseline

Status:
`verified_in_code`

What this established:
- consumers were pushed toward approved selector/public-surface usage instead of deep engine access

## Wave 7E — Public boundary hardening

Status:
`verified_in_code`

What this established:
- public engine boundaries are enforced by architecture tests
- non-engine layers are constrained to the approved engine entry surfaces

## Wave 7F — Guidance convergence completion

Status:
`verified_in_code`

What this established:
- shared guidance surfaces/components now exist for engine-driven smart insight consumption
- per-screen ad hoc guidance extraction was reduced further

## Wave 8A — Selector hardening

Status:
`verified_in_code`

What this established:
- selector-based consumption is protected more explicitly
- consumers are discouraged from reaching into nested presentation objects directly

## Wave 8B — Regression suite + guidance guardrails

Status:
`verified_in_code`

What this established:
- architecture tests now protect engine boundaries, guidance boundaries, guidance surface boundaries, and retired daily-log paths
- the repo is materially harder to drift accidentally than it was before

## Wave 9A — Repo cleanup / dead adapter removal

Status:
`verified_in_code`

What this established:
- retired adapter paths were removed or locked behind boundary tests
- active consumers are aligned with the current store/domain path instead of older duplicate adapters

## Wave 9B — Persistence-boundary regression coverage + Firestore contract coverage + status normalization

Status:
`implemented_in_touched_scope`

What changed in this slice:
- added onboarding/profile regression tests proving editable state hydrates from persisted active target instead of engine-derived state
- added helper-level coverage around profile/target payload derivation
- added Firestore rules coverage for onboarding/profile/active-target payload contracts
- normalized the execution-status language so docs match the actual repo state more closely

Why this matters:
- protects the exact boundary that previously caused a real production regression
- makes it much harder for future engine work to silently push engine-derived state back into persistence-owned save flows

## Wave 9C — Projection apply-path engine ownership

Status:
`implemented_in_touched_scope`

What changed in this slice:
- moved projection apply-path macro derivation out of the screen layer and into engine projection helpers
- projection screen now consumes engine-owned apply logic through the public engine boundary
- added regression coverage for projection apply-path macro behavior

What remains feature-owned after this slice:
- scenario card assembly
- chart shaping
- remaining simulator-specific response packaging and screen-facing copy

Why this matters:
- removes one more piece of nutrition-rule ownership from the projection UI layer
- keeps projection moving toward engine-owned calculation with consumer-only screen behavior


## Wave 9D — Projection insight/chart packaging boundary cleanup

Status:
`implemented_in_touched_scope`

What changed in this slice:
- moved deterministic projection insight-card content derivation into engine projection helpers
- moved projection chart payload shaping into engine projection helpers
- projection feature now delegates those read-side packaging helpers through the public engine boundary instead of owning them locally

What remains feature-owned after this slice:
- simulator orchestration
- overlay/card rendering
- remaining screen-facing composition around the projection response

Why this matters:
- removes another block of deterministic projection interpretation from the feature layer
- keeps projection moving toward consumer-only screen behavior without touching persistence or save flows

## Wave 9E — Projection guidance runtime boundary cleanup

Status:
`implemented_in_touched_scope`

What changed in this slice:
- moved projection guidance-input shaping into engine projection helpers
- added a projection-specific public runtime entrypoint so the feature no longer assembles engine runtime input itself
- reduced `projectionGuidance.js` to a thin consumer wrapper over the public engine boundary

What remains feature-owned after this slice:
- simulator orchestration
- overlay/card rendering
- remaining projection-specific screen composition and copy

Why this matters:
- removes another deterministic read-side projection boundary from the feature layer
- keeps projection moving toward consumer-only behavior without touching persistence or save flows



## Re-baseline note — late Wave 9 labels vs forward program status

Status:
`documented_to_prevent_status_drift`

What this note clarifies:
- the repo continued to use `Wave 9x` labels for several approved projection closeout slices even though the implementation stream had already moved beyond the original Wave 9 cleanup/hardening intent
- those labels reflected continuation of the same unfinished projection migration track, not a rollback to an older repo or older architecture state
- the latest uploaded repo remained the source of truth; only the naming drifted

How to read the next entries:
- Waves `9F` through `9H` are preserved exactly as approved because they correspond to real implemented code in the repo
- they should be interpreted as the final projection closeout continuation immediately before the forward `Wave 10` track
- `Wave 10A` is the first clean forward label after that re-baseline

Why this note matters:
- it prevents future status edits from collapsing or renaming approved work in a way that obscures what actually landed in code
- it distinguishes naming drift from implementation rollback


## Wave 9F — Projection report/export deterministic packaging consolidation

Status:
`implemented_in_code`

What changed in this slice:
- moved projection detailed-report display-state packaging into engine projection helpers
- moved projection PDF/export document-model shaping into engine projection helpers
- reduced the overlay and PDF/export consumers to rendering and browser/export mechanics rather than deterministic packaging ownership

What remains feature-owned after this slice:
- overlay rendering and layout
- browser print/export mechanics
- remaining simulator orchestration and UI event flow

Why this matters:
- removes another block of deterministic report/export interpretation from the projection feature layer
- keeps projection moving toward consumer-only behavior without touching persistence or save flows

## Wave 9G — Projection full simulation-output packaging consolidation

Status:
`implemented_in_code`

What changed in this slice:
- moved combined projection simulation-output packaging into engine projection helpers
- projection feature now delegates deterministic output assembly for payload, insights, chart output, and checkpoint/scenario return shape through the public engine boundary
- reduced `projectionEngine.js` to a thin consumer wrapper around engine-owned simulation output

What remains feature-owned after this slice:
- screen orchestration
- UI event flow
- rendering/layout concerns

Why this matters:
- removes the last large deterministic projection response-assembly block from the feature layer
- makes the projection engine feature wrapper substantially thinner and more consumer-only

## Wave 9H — Projection scenario transition helper consolidation

Status:
`implemented_in_code`

What changed in this slice:
- moved deterministic projection scenario transitions into engine helpers, including birth-date to age hydration, macro-mode switching, adaptive-plan application, and target-date calorie application
- projection screen now delegates those state transitions through the public engine boundary instead of owning them inline inside UI handlers

What remains feature-owned after this slice:
- event wiring
- render/layout behavior
- simulator screen orchestration and ephemeral UI state

Why this matters:
- removes one more class of UI-owned business rules from the projection screen
- leaves projection much closer to a true consumer-only feature for deterministic read-side logic


## Wave 10A — Profile physiology compute ownership consolidation

Status:
`implemented_in_touched_scope`

What changed in this slice:
- consolidated profile-domain BMR, TDEE, and activity-multiplier read-side helpers onto the public engine physiology surface
- preserved the existing profile-domain API so onboarding/profile consumers did not need persistence-flow rewiring
- added regression coverage proving profile-domain physiology stays aligned with engine-owned computation

What remains outside engine after this slice:
- persistence validation and sanitization for profile writes
- editable form shaping and dirty-state comparison
- screen orchestration for onboarding/profile flows

Why this matters:
- reduces one more compute split between local domain helpers and the brain
- keeps persistence ownership intact while making the engine the real physiology source of truth for read-side derived values


## Wave 10B — Projection scenario transition ownership closeout

Status:
`implemented_in_code`

What changed in this slice:
- moved deterministic projection scenario transitions into engine helpers, including birth-date to age hydration, macro-mode switching, adaptive-plan application, and target-date calorie application
- projection screen now delegates those transitions through the public engine boundary instead of owning them inline in UI handlers
- removed one more class of projection business rules from `ProjectionSimulatorScreen.jsx`

What remains feature-owned after this slice:
- event wiring
- render/layout behavior
- simulator screen orchestration and ephemeral UI state

Why this matters:
- this closes a real remaining projection boundary gap that still existed in the current repo snapshot
- it keeps projection moving toward consumer-only behavior without touching persistence or save flows

## Wave 10C — projection closeout hardening

Status:
`implemented_in_touched_scope`

What this wave hardened:
- added projection-specific architecture coverage so projection feature files remain on public engine entrypoints only
- added explicit thin-wrapper guardrails for `projectionEngine.js` and `projectionGuidance.js`
- added public-runtime coverage for projection guidance execution
- removed the unused profile-only guidance wrapper so projection guidance stays on the single public runtime path

Why this matters:
- projection is now late-stage and the bigger risk is regression back into feature-owned business logic
- this wave protects the consumer-only direction already established by the earlier projection migration slices

What remains after this wave:
- final repo-wide closeout audit for any leftover deterministic logic outside engine
- final re-baseline / completion verification once that audit is done



## Wave 10D — Repo-wide consumer boundary hardening

Status:
`implemented_in_touched_scope`

What this wave hardened:
- added repo-wide consumer-boundary coverage for dashboard, history, insights, and projection wrappers
- clarified the split between engine-owned compute and feature-owned UI decoration / formatting responsibilities
- locked projection guidance to the dedicated public runtime path instead of ad hoc runtime assembly in feature code

Why this matters:
- the remaining risk after migration is drift back into feature-owned business logic, not missing engine modules
- this wave protects the main read-side consumers without touching persistence or save flows

## Wave 10E — Profile/onboarding persistence-boundary hardening

Status:
`implemented_in_touched_scope`

What this wave hardened:
- protected onboarding/profile mutable macro hydration so it continues to source from persisted active target ownership
- reinforced that engine guidance remains read-only in profile/onboarding flows
- added regression coverage around selector-level runtime input ownership so recommendation output stays additive rather than becoming the persistence source

Why this matters:
- this is the exact boundary that previously regressed in production
- the engine can recommend and explain here, but it must not own mutable persisted form initialization

## Wave 10F — Domain adapter boundary hardening

Status:
`implemented_in_touched_scope`

What this wave hardened:
- protected the two intentional domain exceptions (`src/domain/profile.js` and `src/domain/targets.js`) so they stay as persistence-safe adapters rather than becoming second compute owners
- reinforced that profile/targets domain read-side compute continues to delegate through the public engine surface

Why this matters:
- late-stage drift in the remaining allowed adapters is one of the last realistic ways this architecture could regress
- this wave keeps those exceptions narrow and explicit

## Wave 10G — Projection guidance closeout

Status:
`implemented_in_code`

What this wave changed:
- restored and locked projection guidance-input shaping onto engine-owned helpers
- restored and locked projection guidance runtime execution onto the public runtime boundary
- re-aligned projection guidance after the repo/source-of-truth export mismatch that had broken the app

Why this matters:
- it closes the last meaningful projection read-path gap while preserving UI-only orchestration in the feature layer
- it also documents the real lesson from the incident: feature consumers and engine exports must move together or not at all

## Wave 10H — Final closeout / completion verification

Status:
`implemented_in_touched_scope`

What this wave verified:
- added final repo-wide closeout guardrails for read-side consumer view models, profile/onboarding persistence boundaries, and intentional domain adapters
- strengthened selector/domain regression coverage so the last persistence-safe exceptions remain explicit and test-backed
- re-baselined this execution status against the actual current repo rather than older intermediate status copies

Final completion read:
- engine is now the effective compute owner for shared read/analysis logic across the app
- remaining non-engine logic is intentionally limited to UI orchestration, persistence-safe normalization/write preparation, and render-facing decoration
- future work should treat this initiative as closed unless a real code audit proves a new deterministic/business rule has appeared outside the approved engine boundary

## Wave 11A — Guidance surface correction + insights analysis redesign

Status:
`implemented_in_touched_scope`

What this wave changed:
- removed the shared generic guidance block from onboarding, profile, history, and projection so those screens no longer show the same engine message in the wrong context
- replaced Today guidance with a tactical, day-action card set driven by the user’s active target and today’s actual intake
- rebuilt Insights from a single guidance feed into a structured analysis section covering calories, macros, consistency, logging behaviour, weekend pattern detection, and adaptive outlook

Why this matters:
- Today and Insights now serve different jobs instead of sharing the same generic guidance surface
- adaptive interpretation is now framed around the user’s actual active target and current behaviour, not around pressuring the user to adopt the engine recommendation first
- the noisy recommendation-alignment / readiness messaging no longer leaks into screens where it does not belong

## Wave 11B — Surface analysis contract alignment + Today guidance completion

Status:
`implemented_in_touched_scope`

What this wave changed:
- introduced a dedicated engine-owned surface analysis layer for Today and Insights so those surfaces no longer own their interpretation builders inline in feature code
- moved Today tactical guidance shaping behind the public engine runtime boundary and changed the dashboard surface from `TODAY GUIDANCE` to `GUIDANCE`
- replaced Today’s flat competing card treatment with a prioritized expandable guidance list that opens with the primary recommendation first
- kept Projection stable on its existing engine-backed scenario path rather than refactoring it unnecessarily during this slice

Why this matters:
- this completes the part of the guidance/insights phase that Wave 11A did not fully finish: interpretation ownership is now moving through a brain-facing contract instead of staying feature-owned
- Today now behaves more like a ranked tactical coach, with one primary recommendation and only non-conflicting supporting recommendations
- the shared UI surface now matches the approved product direction without touching persistence ownership or onboarding/profile write flows

## Wave 11C — Today tactical intelligence upgrade

Status:
`implemented_in_touched_scope`

What this wave changed:
- rebuilt Today guidance into a stricter deterministic decision layer that classifies the day before recommending actions, instead of reacting to each macro independently
- made Today recommendations goal-aware for cut, maintain, and gain so the same remaining numbers no longer produce the same advice across all phases
- added hard gating for effectively-closed days so open carbs on paper no longer trigger same-day food suggestions when calories are practically gone
- added conditional template-fit scoring so saved meals are only suggested when they genuinely fit the remaining runway and dominant constraints
- wired Dashboard to pass saved templates into Today guidance and to refresh Today logs on mount through the selector boundary
- aligned the shared guidance renderer with the approved single-surface Today presentation: one grouped block, open by default, tuckable, with right-aligned line indicators

Why this matters:
- Today guidance now behaves more like a real tactical coach instead of a calculator that notices one macro at a time
- the engine can now recommend stopping, deferring unused carb runway to tomorrow, or using a saved template only when that is actually smarter than doing nothing
- the guidance surface is finally compatible with public release quality in both presentation and recommendation logic without touching persistence ownership or projection logic

## Wave 11D — Today guidance runtime boundary correction
- Status: completed
- Date: 2026-04-07
- Summary:
  - corrected the active Today guidance runtime path so Dashboard now consumes the engine-owned Today surface analysis instead of the legacy feature-owned guidance heuristic
  - preserved the approved grouped Today guidance presentation while making the engine path the actual source of truth for closed-day gating, goal-aware reasoning, and template suggestion suppression
- Files:
  - `src/features/dashboard/lib/todayGuidance.js`
  - `src/docs/brain/fitmacros_core_engine_execution_status.md`
- Notes:
  - this is a boundary correction only; no persistence ownership, projection flow, or insights presentation changes were made



## Wave 11E — Today ranking refinement + insights de-duplication
- Replaced Today's checklist-style emission with ranked recommendation selection and category suppression.
- Strengthened closed-day gating so defensive guidance and carry-forward logic survive while weak filler is dropped.
- Tightened template recommendation gating so saved meals only appear when they genuinely fit the remaining runway.
- Reworked Insights selection so overlapping macro stories collapse into fewer stronger analysis cards instead of repeating the same idea across many tiles.


## Wave 11F — Today summary de-duplication + Insights overlap suppression

- Status: implemented_in_touched_scope
- Date: 2026-04-09
- Summary:
  - Replaced `buildTodayRunwayLine` (checklist-style fragment concatenation) with `buildTodaySummaryOpener`, a single dominant-constraint-led sentence that leads with the most tactically relevant signal for the current state+goal combination
  - Fixed `analyzeTodaySurface` so the summary card carries its own independent opener rather than reusing `lines[0].description` — eliminates the visible duplication between the summary card and the first detail line
  - Added `INSIGHTS_MIN_SCORE = 55` threshold to `rankInsightCards` so weak adaptive cards (score 40) are suppressed when stronger findings fill the surface
  - Added calorie+trust positive-story merge in `analyzeInsightsSurface`: when calories are on target (gap ≤100 kcal), variance is clean (stdDev <300), and logging coverage is strong (≥85%), both cards collapse into a single higher-scoring `insights-pattern-clean` card instead of two near-identical positive signals
  - Updated `surfaceAnalysis.test.js`: fixed stale carry-forward assertion, added cut/gain/maintain differentiation test, added summary non-duplication test, added insights merge test, adaptive suppression test, and static-set variation test
  - Updated `InsightsSmartSection.test.jsx` to expect merged card title when pattern is clean
- Files:
  - `src/core/engine/surfaceAnalysis.js`
  - `src/core/engine/surfaceAnalysis.test.js`
  - `src/features/insights/components/InsightsSmartSection.test.jsx`
  - `src/docs/brain/fitmacros_core_engine_execution_status.md`
- Notes:
  - No persistence ownership changed
  - No projection logic changed
  - No UI layout or rendering changed
  - Runtime paths (publicRuntime → surfaceAnalysis) unchanged


## Wave 11G — Today duplicate line removal + status badge labels + adaptive execution framing

- Status: implemented_in_touched_scope
- Date: 2026-04-09
- Summary:
  - Removed `today-close-day` from `buildClosedDayLines` — this line duplicated the "stop here" message that `buildTodaySummaryOpener` already owns for closed days. Detail lines on closed days now only add new information: constraint specifics and carry-forward.
  - Added `getTodayStatusLabel` to engine — derives a meaningful status label (`"Closed"`, `"On track"`, `"Over"`, `"Under"`, `"Watch"`) from state+goal+remaining and attaches it as `statusLabel` on the summary card output.
  - Updated `EngineSmartInsightsList.jsx` — `getToneLabel` and `getToneBadgeStyle` now accept a `statusLabel` parameter; when present it overrides the generic `Warning/Info/On track` text with the goal-aware status label and its correct badge color.
  - Rewrote `buildAdaptiveCard` — no longer surfaces alignment-judgment language (`fix_target_first`, `consider_revised_recommendation`) that framed the user's own target as misaligned vs the engine recommendation. Card now reads execution vs the user's active goal: trend direction vs expected direction, adherence quality, logging confidence. Alignment-judgment recommendation types are gated into a neutral fallback or suppressed.
- Files:
  - `src/core/engine/surfaceAnalysis.js`
  - `src/components/ui/EngineSmartInsightsList.jsx`
  - `src/core/engine/surfaceAnalysis.test.js`
  - `src/docs/brain/fitmacros_core_engine_execution_status.md`
- Notes:
  - No persistence ownership changed
  - No projection logic changed
  - No UI layout or rendering changed
  - Runtime paths unchanged


## Wave 11H — Shared metric status vocabulary + Today badge cleanup + Insights grouped presentation

- Status: implemented_in_touched_scope
- Date: 2026-04-09
- Summary:
  - Created `getMetricStatus()` in the engine as the single source of truth for metric status labels (On target / Over / Close / Under / No data) with consistent color, background, and borderColor fields
  - Replaced `getCalorieTone()` in heroCardPrimitives with a thin wrapper around `getMetricStatus` — hero card now says "On target" instead of using a separate vocabulary
  - Replaced `getHighlightProgressTone()` in highlightsWidgets with a thin wrapper around `getMetricStatus` — highlight widgets now say "On target" instead of "On track", resolving the visible inconsistency between hero card and widgets
  - Removed per-line status badges from Today grouped guidance detail rows — only the summary header carries a badge; detail rows are supporting context that doesn't need individual status labels
  - Made Insights ANALYSIS use the same grouped presentation as Today guidance (grouped, defaultExpanded) so both surfaces share the same collapsible card pattern
  - Added `getMetricStatus` tests covering all five label states and consistent output shape
- Files:
  - `src/core/engine/surfaceAnalysis.js`
  - `src/core/engine/indexPublic.js`
  - `src/components/ui/EngineSmartInsightsList.jsx`
  - `src/features/dashboard/components/hero/heroCardPrimitives.js`
  - `src/features/dashboard/lib/highlightsWidgets.js`
  - `src/features/insights/components/InsightsSmartSection.jsx`
  - `src/core/engine/surfaceAnalysis.test.js`
  - `src/docs/brain/fitmacros_core_engine_execution_status.md`
- Notes:
  - No persistence ownership changed
  - No projection logic changed
  - getAdherenceTone (Macro Adherence hero) left unchanged — it measures adherence quality (Good/Caution/Poor), not metric status
  - Runtime paths unchanged


## Wave 11I — Today intelligence quality + Insights adaptive cleanup

- Status: implemented_in_touched_scope
- Date: 2026-04-09
- Summary:
  - Fixed Today status label: "Closed" is now "Done" (budget used up near target) vs "Over" (calories materially exceeded by >80 kcal). Previous logic returned "Closed" even when the user was 354 kcal over target.
  - Removed redundant runway-restatement detail lines from open and constrained days. The summary opener already leads with the kcal number and goal framing — detail lines now only add actionable constraint information (protein gap, fat pressure, etc.) instead of repeating the same number.
  - Reworked template suggestions: now suggests up to 2 distinct templates (best portion per template), with honest coverage text ("covers about X% of remaining runway") instead of claiming to "close the day" when the food doesn't cover the gap.
  - Killed the useless adaptive fallback "Adaptive read is available but limited" — `buildAdaptiveCard` now returns null when there is nothing meaningful to say. The insights surface shows fewer stronger cards instead of padding with a vague placeholder.
  - Tightened constrained day detail lines to avoid restating the kcal runway when the summary already covers it.
- Files:
  - `src/core/engine/surfaceAnalysis.js`
  - `src/core/engine/surfaceAnalysis.test.js`
  - `src/components/ui/EngineSmartInsightsList.jsx`
  - `src/docs/brain/fitmacros_core_engine_execution_status.md`
- Notes:
  - No persistence ownership changed
  - No projection logic changed
  - No UI layout or rendering changed beyond badge label vocabulary (Done/Over)
  - Runtime paths unchanged


## Wave 11J — Number-led guidance + smart insights header + adaptive execution fallback

- Status: implemented_in_touched_scope
- Date: 2026-04-09
- Summary:
  - Rewrote all Today summary titles to lead with the actual calorie balance: "Only 93 kcal left — the deficit is protected, hold here" or "354 kcal over budget — protect the deficit from here" instead of vague "Today is effectively closed"
  - Rewrote closed-day summary openers to include macro snapshot: "With just 93 kcal left in the calorie budget, the right move is to stop here. Meanwhile, protein 108 g over and fat 23 g over."
  - Added a dynamic insights header card (`insights-header`) as a smart umbrella title: "34 days analysed — calorie drift is the main pressure on the cut" instead of promoting the first analysis card to header position
  - Restored adaptive card with execution-quality fallback: when no trend/recommendation data is available, derives useful signal from adherence % and logging coverage % instead of returning null or a vague placeholder
  - Added protein adherence card when protein drift is ≥30g from target, with hit-rate context
  - Added logging consistency card when less than half the days in range were logged
  - Nearly-closed and constrained titles now also lead with actual kcal + constraint numbers
- Files:
  - `src/core/engine/surfaceAnalysis.js`
  - `src/core/engine/surfaceAnalysis.test.js`
  - `src/docs/brain/fitmacros_core_engine_execution_status.md`
- Notes:
  - No persistence ownership changed
  - No projection logic changed
  - No UI rendering changed — grouped card renderer already supports title+description detail rows
  - Runtime paths unchanged


## Wave 11K — Opener dedup fix + adaptive weight projection

- Status: implemented_in_touched_scope
- Date: 2026-04-09
- Summary:
  - Removed the macro snippet ("Meanwhile, protein X g over and fat Y g over") from the closed-day summary opener — this duplicated the protein/fat detail line directly below it. The opener now focuses on the calorie balance only; macro context lives in dedicated detail lines.
  - Replaced the adaptive execution-quality fallback with calorie-deficit-based weight projection: when 5+ logged days exist, the engine estimates weekly weight change from avg intake vs target using the 7700 kcal/kg formula, and notes protein adequacy for muscle preservation. Example: "Based on 7 weeks of data, estimated weight change is about −0.15 kg/week"
  - Adaptive card now shows weeks (for 14+ days) or days in the title for clearer time framing
  - Protein note in adaptive card says "High protein intake supports muscle preservation" when protein is ≥85% of target, or flags the gap when it's not
- Files:
  - `src/core/engine/surfaceAnalysis.js`
  - `src/docs/brain/fitmacros_core_engine_execution_status.md`
- Notes:
  - No persistence ownership changed
  - No projection logic changed
  - No UI rendering changed
  - Runtime paths unchanged


## Wave 11K-fix — Adaptive weight projection corrected to use TDEE

- Status: implemented_in_touched_scope
- Date: 2026-04-09
- Summary:
  - Fixed adaptive weight projection to calculate deficit/surplus against TDEE (from engine physiology), not against the calorie target. The target already bakes in the goal adjustment (cut = TDEE − 300, gain = TDEE + 250), so comparing intake vs target was double-counting the goal offset.
  - Example: TDEE 2500, cut target 2200, user eats 2300 → old logic said "100 kcal above target" (wrong framing), new logic says "in a deficit of 200 kcal vs TDEE" (correct — user is still losing weight).
  - Falls back to target-based comparison with a "complete your profile to unlock TDEE-based estimates" note when TDEE is not available.
  - Passes `engineOutput.physiology.tdee` through the calorie context into `buildAdaptiveCard`.
  - Restructured `buildAdaptiveCard` so TDEE projection runs first (before adaptive-system guards), fixing the issue where longer ranges with sparse logging but valid TDEE would skip the weight projection due to the adaptive confidence guard.
  - Raised TDEE-based card score to 86 and insight card cap from 5 to 6 so the weight projection is never squeezed out by lower-value cards.
  - Moved target-based fallback (no TDEE) into the adaptive guard block so it still triggers when the adaptive system has no confidence data.
- Files:
  - `src/core/engine/surfaceAnalysis.js`
  - `src/docs/brain/fitmacros_core_engine_execution_status.md`
- Notes:
  - No persistence ownership changed
  - No projection logic changed
  - No UI rendering changed
  - Runtime paths unchanged

## Wave 11M — Dashboard visual consistency micro-fixes

Status:
`implemented_in_touched_scope`

What changed in this slice:
- aligned calorie hero over-budget donut treatment with the approved macro excess visual language by keeping the calorie accent and lowering contrast on the completed target segment instead of switching to a separate pink/red excess arc
- updated Macro Split detail text so P / C / F labels now use the same colors as their represented segments
- gave Insights consistency and adherence badges distinct visual identities so they no longer visually collide with calorie and macro-related cards

Why this was done:
- preserve cross-widget visual consistency on Today
- improve scanability in Macro Split without changing the approved layout
- reduce badge-color overlap in Insights without changing engine logic or card selection behavior


## Wave 11N — Today carry-forward intelligence + tighter insight overlap

Status:
`implemented_in_touched_scope`

What changed in this slice:
- Added a constrained-day carry-forward rule for non-gain days where calories are still technically open but the remaining room is mostly paper-only. The Today summary now says that a clean stop is better than forcing a token finish, and template suggestions stay suppressed in that situation.
- Updated constrained-day detail logic so carb flexibility is not automatically framed as actionable room when the stronger recommendation is to carry that flexibility into tomorrow.
- Tightened template gating for those constrained carry-forward situations so the brain stops suggesting mathematically-fitting but strategically weak meals.
- Tightened Insights overlap handling so the protein-specific card is suppressed when the stronger macro-balance card is already telling the same protein story.
- Added regression coverage for both the constrained carry-forward path and the macro-balance vs protein-card suppression path.

Files:
- `src/core/engine/surfaceAnalysis.js`
- `src/core/engine/surfaceAnalysis.test.js`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No persistence ownership changed
- No projection logic changed
- No UI contract changed
- Runtime paths unchanged

## Wave 13F — Today TDEE-first closed-day opener + stronger summary/detail separation

Status:
`implemented_in_touched_scope`

What changed in this slice:
- added inferred TDEE fallback inside the Today engine so over-budget closed days can still explain whether intake is below or above maintenance even when explicit TDEE is not stored on the target
- rewrote the closed-day Today summary opener to prioritize TDEE/maintenance framing before macro tradeoff framing
- kept “stop here” language in the opener where needed for tactical clarity, while keeping protein/fat tradeoff ownership in the detail lines instead of duplicating it in the opener
- added regression coverage for inferred TDEE framing and for keeping the opener distinct from the protein/fat overshoot detail line

Files:
- `src/core/engine/surfaceAnalysis.js`
- `src/core/engine/surfaceAnalysis.test.js`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No persistence ownership changed
- No projection logic changed
- No UI contract changed
- Runtime paths unchanged


## Wave 13G — Today over-budget opener prioritizes TDEE framing

Status:
`implemented_in_touched_scope`

What changed in this slice:
- rewrote the closed over-budget Today summary opener so it leads with TDEE / maintenance framing before macro overshoot context
- kept macro tradeoff ownership in the detail lines so the opener no longer repeats the protein/fat story that already appears below
- preserved the tactical stop-here instruction while making the explanation smarter and more distinct

Files:
- `src/core/engine/surfaceAnalysis.js`
- `src/core/engine/surfaceAnalysis.test.js`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No persistence ownership changed
- No projection logic changed
- No UI contract changed
- Runtime paths unchanged


## Wave 16 — Adaptive personalization + repeated-pattern ownership

Status:
`implemented_in_touched_scope`

What changed in this slice:
- added repeated-pattern ownership inside the engine for Insights so recurring habits can now outrank one-off descriptive cards
- introduced recurring-pattern detection for repeated protein-heavy / carb-light days, repeated fat-heavy / carb-crowding days, and repeated weekend break patterns
- upgraded Insights selection so a strong recurring-pattern card suppresses weaker duplicate protein, macro-balance, or weekend cards when it already owns that story
- upgraded the Insights header so the surface can explicitly say when a repeated habit pattern is doing most of the damage

Files:
- `src/core/engine/surfaceAnalysis.js`
- `src/core/engine/surfaceAnalysis.test.js`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No persistence ownership changed
- No projection logic changed
- No UI contract changed
- Runtime paths unchanged


## Wave 17 — Today/Insights convergence + shared recurring-pattern memory

Status:
`implemented_in_touched_scope`

What changed in this slice:
- moved recurring-pattern ownership onto one shared engine memory path so Today and Insights now read the same recurring-pattern profile instead of Insights owning that history alone
- added minimal Dashboard context plumbing so the live Today runtime path now passes recent `historyDays` and the current `todayDayId` into `analyzeTodaySurface(...)`
- upgraded Today so it can explicitly call out when the current day is repeating the same protein-heavy / carb-light drift, fat-heavy / carb-crowding drift, or weekend overshoot pattern
- tightened duplicate gating so once a recurring-pattern line owns the story, weaker single-metric carb-room / macro-balance / weekend duplicates are suppressed unless they add new value
- upgraded the Insights header so the strongest recurring pattern is named directly instead of using only a generic repeated-habit summary

Files:
- `src/core/engine/surfaceAnalysis.js`
- `src/core/engine/surfaceAnalysis.test.js`
- `src/features/dashboard/lib/todayGuidance.js`
- `src/features/dashboard/DashboardScreen.jsx`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No persistence ownership changed
- No projection logic changed
- No UI contract changed
- Active runtime paths remain engine-owned

## Wave 18 — Today action-family calibration + correction-strategy refinement

Status:
`implemented_in_touched_scope`

What changed in this slice:
- added an engine-owned Today action-family classifier so the engine now chooses the correction strategy first instead of only narrating the remaining macros
- introduced Today action families for stop here, defer to tomorrow, lean recovery, controlled finish, and productive completion
- rewired Today summary description, plan line, and template gating around the selected action family
- tightened template-fit scoring so repeated protein-heavy / carb-light and fat-heavy / carb-crowding patterns are less likely to suggest foods that reinforce the same drift again
- added regression coverage for lean recovery selection, gain-day productive completion, and recurring-pattern-aware template suppression

Files:
- `src/core/engine/surfaceAnalysis.js`
- `src/core/engine/surfaceAnalysis.test.js`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No persistence ownership changed
- No projection logic changed
- No UI contract changed
- Runtime paths unchanged

## Wave 19 — surfaceAnalysis modularization without behavior change

Status:
`implemented_in_touched_scope`

What changed in this slice:
- turned `src/core/engine/surfaceAnalysis.js` into a thin public entry point that preserves the same exports
- extracted Today analysis internals into `src/core/engine/surfaceAnalysisModules/today.js`
- extracted Insights analysis internals into `src/core/engine/surfaceAnalysisModules/insights.js`
- extracted shared recurring-pattern ownership into `src/core/engine/surfaceAnalysisModules/recurringPatterns.js`
- extracted shared formatting and goal-profile utilities into `src/core/engine/surfaceAnalysisModules/shared.js`
- extracted metric badge/status vocabulary into `src/core/engine/surfaceAnalysisModules/metricStatus.js`
- kept runtime behavior unchanged while reducing monolith risk for future engine work

Files:
- `src/core/engine/surfaceAnalysis.js`
- `src/core/engine/surfaceAnalysisModules/shared.js`
- `src/core/engine/surfaceAnalysisModules/recurringPatterns.js`
- `src/core/engine/surfaceAnalysisModules/today.js`
- `src/core/engine/surfaceAnalysisModules/insights.js`
- `src/core/engine/surfaceAnalysisModules/metricStatus.js`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No persistence ownership changed
- No projection logic changed
- No UI contract changed
- Active runtime paths remain engine-owned


## Wave 20 — projection brain alignment

Status:
`implemented_in_touched_scope`

What changed in this slice:
- upgraded projection interpretation from a fixed checklist into engine-owned owner cards
- kept `Scenario read` as the stable lead insight while merging overlapping target-date, goal-outlook, and adaptive recommendation signals into `Projection outlook`
- merged protein, fat-floor, and carb-availability interpretation into `Macro support`
- merged plateau context and execution leverage into `Trade-off`
- preserved the existing projection UI contract while reducing repetitive insight output

Files:
- `src/core/engine/projection/projection.js`
- `src/core/engine/projection/projection.test.js`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No Today or Insights logic changed
- No projection UI contract changed
- Projection interpretation remains engine-owned


## Wave 22 — adaptive correction memory
- Added engine-owned correction response memory based on logged recovery patterns.
- Today, Insights, and Projection now consume shared correction-memory signals without changing UI contracts.
- Projection receives history context through feature-layer plumbing only.


## Wave 23 — confidence / firmness calibration
- Added engine-owned confidence and firmness calibration for Today, Insights, and Projection.
- Stronger repeated patterns now speak more decisively while weaker signals stay more conditional.
- UI contracts unchanged; calibration remains engine-owned.


## Wave 24 — narrative harmony + suppression polish
- Added shared strategic harmony wording so Today, Insights, and Projection sound more like the same coach.
- Tightened Today suppression so recurring-pattern ownership keeps weaker duplicate support lines out.
- Projection now distinguishes strategically preferred vs strategically fragile reads more explicitly.

## Wave 25 — kernel ownership clarification

Status:
`implemented_in_touched_scope`

What changed in this slice:
- made recurring-pattern interpretation explicitly kernel-owned while keeping the existing surface-module import path stable through re-exporting
- removed kernel-to-surface imports inside correction memory so kernel modules no longer depend on surface analysis modules
- moved projection Trade-off owner-card assembly onto the shared tradeoff scoring helper without changing the public projection output contract
- added regression coverage proving the surface recurring-pattern entry points stay aligned with the kernel owner and that projection trade-off wording is produced by the shared helper

Files:
- `src/core/engine/brainKernel/recurringPatterns.js`
- `src/core/engine/surfaceAnalysisModules/recurringPatterns.js`
- `src/core/engine/brainKernel/correctionMemory.js`
- `src/core/engine/brainKernel/tradeoffScoring.js`
- `src/core/engine/projection/projection.js`
- `src/core/engine/projection/projection.test.js`
- `src/core/engine/surfaceAnalysis.test.js`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No feature-layer interpretation was added
- No UI contract changed
- Active runtime paths remain engine-owned

## Wave 26 — correction-family kernel completion

Status:
`implemented_in_touched_scope`

What changed in this slice:
- moved final correction-family selection into the shared brain kernel so Today no longer owns the last routing step locally
- kept Today as the surface analyzer that prepares context, while the kernel now decides the family using the same thresholds and conditions as before
- added regression coverage proving constrained carry-forward, crowding recovery, and gain-specific productive completion still resolve to the same action families

Files:
- `src/core/engine/brainKernel/correctionFamilies.js`
- `src/core/engine/surfaceAnalysisModules/today.js`
- `src/core/engine/surfaceAnalysis.test.js`
- `src/docs/brain/fitmacros_core_engine_execution_status.md`

Notes:
- No UI contract changed
- No projection math changed
- No feature-layer interpretation was added
- Active runtime paths remain engine-owned
