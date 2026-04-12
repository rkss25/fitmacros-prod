# fitmacros brain v3 — guidance, insights, and surface-specific analysis requirements

## document purpose

This document defines the next product-development phase built on top of the completed fitmacros brain.

This is **not** a brain-foundation document.
This is **not** a restart.
This is **not** a rewrite-from-scratch.

The brain initiative has already been completed as the shared compute and interpretation foundation. The purpose of this document is to define the next layer correctly:

- how Today should use the brain
- how Insights should use the brain
- how Projection should use the brain
- how guidance should be surfaced
- how analysis should be structured
- what responsibilities belong in features vs the brain

This document exists because the current product behavior showed a key architectural weakness:

- the brain was treated too much like a source of reusable fragments
- features still owned too much interpretation logic and too much surface-specific decision behavior
- generic guidance was reused across surfaces where it did not make product sense

The next step is to correct that.

---

## core product principle

The brain should not merely provide calculations that each feature interprets differently.

Instead:

- each feature prepares a **surface-specific request**
- the brain performs the **analysis and interpretation**
- the feature renders the **surface-specific response**

In other words:

- **Today** sends the brain a Today-scoped request
- **Insights** sends the brain a filtered-dataset request
- **Projection** sends the brain a scenario request

The brain then answers differently depending on the surface.

This is the core architectural principle that must guide all implementation in this phase.

---

## non-negotiable architecture principle

### one brain, multiple request modes, surface-specific outputs

The architecture must evolve toward:

- one shared brain
- multiple surface-specific request modes
- different output shapes depending on the question being asked

The correct mental model is:

- the feature says: **here is the context and the question**
- the brain says: **here is the analysis, interpretation, recommendation, and confidence**

The incorrect mental model is:

- the brain gives fragments
- each feature decides what those fragments mean

That incorrect model is what caused product drift and inconsistent guidance.

---

## source-of-truth principle

The brain remains the compute source of truth for:

- physiology
- targets derivation
- behavior analysis
- progress analysis
- adaptive logic
- recommendations
- interpretation
- surface-specific analysis output

Persistence does **not** move into the brain.

Saved user state remains owned by the appropriate persistence/domain/store layers, including:

- profile
- onboarding completion
- active target
- logs
- settings
- subscription state where applicable

The feature layer remains responsible for:

- UI state
- filters
- date-range controls
- tabs
- dropdowns
- browser/export mechanics
- persistence-safe form state
- interaction wiring
- rendering/layout

The feature layer must **not** own shared interpretation logic.

---

## scope of this phase

This phase covers:

1. Today guidance redesign
2. Insights redesign into multi-module analysis
3. correction of recommendation/alignment framing
4. proper surface-specific brain request/response design
5. removal of generic shared guidance from the wrong surfaces

This phase does **not** cover:

- changing persistence ownership
- changing Firestore rules unless explicitly required
- changing onboarding/profile save ownership
- redesigning the full app visually from scratch
- broad unrelated refactors

---

## current problems being corrected

### problem 1 — generic shared guidance was overused

Generic shared guidance was surfaced in places where it did not fit the user’s actual intent, including:

- onboarding
- profile
- projection
- history

This made the product feel repetitive, noisy, and conceptually confused.

### problem 2 — Today guidance was not actually smart

Today guidance was producing isolated observations such as:

- protein is already covered
- carbs still has room
- the day is still recoverable

Those may be individually true, but they can become contradictory when read together.

The problem is that Today guidance behaved like separate rule checks rather than a ranked interpretation engine.

### problem 3 — Insights was too shallow

Insights behaved too much like:

- one generic guidance section
- one statement
- one repeated interpretation shape

Instead of behaving like a real analysis center.

### problem 4 — recommendation alignment was overexposed

The product behavior implied that adaptive analysis becomes less useful unless the user follows recommended targets.

That is incorrect.

Adaptive analysis must analyze the user’s **actual active target**, not pressure the user into accepting recommendations before the app can think properly.

### problem 5 — feature-owned interpretation drift

Some parts of the app still leaned toward:

- feature-layer interpretation
- feature-layer assembly of conclusions
- feature-layer surface logic that belongs in the brain

This phase corrects that by making the brain the owner of surface-specific interpretation contracts.

---

## required brain interaction model

The brain must support surface-specific analysis contracts.

This can be implemented either as multiple public contracts or as one orchestrated contract that accepts a surface parameter.

Acceptable directions include:

- `analyzeToday(context)`
- `analyzeInsights(context)`
- `analyzeProjection(context)`

Or:

- `runBrainAnalysis({ surface, scope, inputs })`

The exact naming is flexible.

The architectural rule is not.

### required properties of the model

The model must ensure:

1. the feature prepares request context
2. the brain performs interpretation
3. the brain returns a surface-specific answer shape
4. the feature renders the answer without re-owning the logic

---

## required surface contracts

## 1. Today contract

### purpose

Today is tactical.

The question is:

- what happened today so far?
- what is left today?
- what matters most right now?
- what is the best next action today?

### request inputs

Today analysis may use inputs such as:

- active target
- today’s logged entries
- today’s totals so far
- today’s remaining calories/macros
- today’s time/day state if relevant
- recent context only if truly needed

### required output shape

Today output should include:

- daily state
- primary daily constraint
- primary recommendation
- supporting recommendations
- reasoning / explanation
- confidence if useful
- optional cautions

### required behavioral rules

Today guidance must:

- synthesize calories, protein, carbs, and fat together
- identify the **main constraint** first
- prioritize one coherent primary recommendation
- allow only supporting recommendations that do not contradict the primary recommendation
- suppress locally-true but globally-conflicting advice

### examples of the intended behavior

If:

- calories are tight
- protein is already more than covered
- fat is already over
- carbs still have some room

Then Today should not output three disconnected cards.

It should output something like:

- primary: finish lean and controlled
- support 1: do not chase more protein
- support 2: if eating again, keep it low-fat

### UI requirements for Today

The section title should be:

- `GUIDANCE`

Not:

- `TODAY GUIDANCE`

The tab already establishes the Today context.

The UI should prefer:

- an accordion / expandable recommendation list
- or another compact prioritized list treatment

It should **not** prefer:

- multiple separate guidance cards that compete with each other visually and logically

---

## 2. Insights contract

### purpose

Insights is analytical.

The question is:

- what has been happening in the data?
- why is it happening?
- how important is it?
- what patterns are emerging?
- what does this imply for the user’s goal?

### request inputs

Insights analysis may use inputs such as:

- filtered log dataset
- selected date range
- active target
- weigh-ins
- logging metadata
- adherence/consistency information
- selected filters or scope controls

### required output shape

Insights must return structured modules, not one generic statement.

At minimum, the design should support analysis modules like:

- calories
- protein
- carbs
- fat
- consistency vs adherence
- logging behavior
- food patterns / food choices
- progress / weight trend
- adaptive outlook
- confidence / data quality

### required per-module structure

Each module should support fields such as:

- title
- status / severity
- key finding
- supporting metrics
- interpretation
- optional suggested action
- optional confidence

### content requirements

Insights should try to cover as many meaningful angles as the available data supports.

This should feel like a real analysis surface, not a placeholder AI sentence.

Possible analysis dimensions include:

- calorie adherence
- protein adherence
- carbs/fat distribution
- weekday vs weekend patterns
- overage/undereating patterns
- consistency vs adherence
- skipped/partial logging patterns
- data confidence
- food structure efficiency for the current goal
- recurring meals or patterns that help or hurt adherence
- weight trend direction
- adaptive outlook given current behavior

### adaptive analysis rule

Adaptive analysis in Insights must be based on:

- the actual active target
- actual logged behavior
- actual progress evidence

Recommendation alignment may appear only as:

- supporting context
- a setup-quality note
- a confidence modifier
- a secondary diagnostic

It must **not** appear as:

- a prerequisite for meaningful adaptive analysis
- a nagging primary story
- an implied requirement to adopt recommended values before the brain can help

---

## 3. Projection contract

### purpose

Projection is scenario-based.

The question is:

- if the user follows this parameter set, what outcome is likely?
- what trade-offs are present?
- what are the sensitivities?
- what is the likely trajectory?

### request inputs

Projection may use inputs such as:

- scenario parameters
- simulated target
- user profile
- chosen horizon
- forecast assumptions

### required output shape

Projection output may include:

- scenario outcome
- expected trajectory
- trade-offs
- sensitivities
- cautions
- scenario recommendations
- confidence

### boundary requirement

Projection must remain a surface-specific request to the brain.

Projection should not own its own shadow interpretation model if the logic is shared or deterministic enough to belong in the brain.

UI-specific rendering, export mechanics, and interaction flow may remain in the feature layer.

---

## guidance placement rules

### guidance should remain in

- Today
- Insights

### generic shared guidance should not appear in

- onboarding
- profile
- projection
- history

If those surfaces need contextual help, it must be narrowly scoped to that surface’s job.

Examples:

- onboarding: setup help / explanation
- profile: edit-time target explanation if needed
- projection: scenario notes only
- history: historical summaries only

Not a generic reused guidance block.

---

## recommendation alignment rules

### mandatory rule

Recommendation alignment is supporting context only.

It must never become the core framing for:

- Today tactical guidance
- adaptive interpretation
- overall product usefulness

### allowed uses

Recommendation alignment may influence:

- confidence
- caution wording
- quality of suggestions
- secondary diagnostics

### prohibited uses

Recommendation alignment must not:

- dominate Today guidance
- feel like moral judgment
- feel like the app is forcing recommendation adoption
- block adaptive analysis of the actual active target

---

## interpretation hierarchy requirements for Today

Today must operate using a ranked decision model.

### required order

1. determine overall daily state
2. determine the main limiting factor / primary constraint
3. generate the best next action
4. generate only non-conflicting supporting recommendations
5. suppress conflicting or redundant advice

### prohibited design

Today must not:

- emit independent macro observations without synthesis
- show multiple cards that contradict each other
- produce several locally-correct messages with no final interpretation layer

---

## feature responsibilities vs brain responsibilities

### feature responsibilities

Features may own:

- date-range selection
- filter controls
- tabs
- dropdown UI state
- expansion/collapse state
- print/export mechanics
- browser-specific behavior
- persistence-safe form state
- screen layout
- visual presentation

### brain responsibilities

The brain should own:

- interpretation
- prioritization
- analysis modules
- guidance ranking
- adaptive outlook
- confidence logic
- cross-signal synthesis
- surface-specific answer shaping

### prohibited feature ownership

Features should not own:

- core interpretation logic
- shadow recommendation systems
- competing adaptive reasoning
- cross-macro synthesis logic that belongs in shared brain analysis

---

## implementation constraints

This work must be done in a safe, incremental, reviewable way.

### required constraints

- build on the latest repo only
- preserve approved work
- no persistence ownership changes unless explicitly required
- no unrelated refactors
- shared-layer-first where appropriate
- minimal regression risk
- append-only execution status updates

### testing requirements

Any implementation must update or add tests that verify:

- guidance only appears on the intended surfaces
- Today guidance is synthesized and non-contradictory
- Insights renders structured analysis rather than a single generic block
- recommendation alignment is not the primary framing for adaptive usefulness
- the surface-specific brain contract remains intact

---

## delivery requirements for future implementation

Any future implementation response must:

- deliver ZIP only
- include full updated files only
- preserve exact folder structure
- include every affected file
- avoid snippets and patch fragments

If ZIP fails, only then provide full file contents in chat.

---

## final implementation objective

When this phase is complete:

- Today will feel tactical and coherent
- Insights will feel analytical and multi-dimensional
- Projection will remain scenario-specific without becoming a shadow brain
- guidance will only appear where it makes product sense
- recommendation alignment will become supporting context instead of dominant framing
- features will prepare requests, while the brain will answer them

That is the intended end state.
