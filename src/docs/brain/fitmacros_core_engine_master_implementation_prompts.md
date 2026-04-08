# fitmacros Core Engine — Master Implementation Prompt Pack

**Purpose:** Strict execution prompts for implementing the fitmacros core engine, migrating screens safely, and cleaning the repo while preserving approved work  
**Project:** fitmacros  
**Status:** Current approved execution prompt pack  
**Rule:** This prompt pack replaces earlier engine prompt packs. There is no parallel active prompt version.

---

# 1. Global Rules for Every Session

## 1.1 Source of truth
- the uploaded repository in the current session
- the latest approved repo changes in the current session
- the approved master requirements document for the core engine

## 1.2 Non-negotiable behavior
- do not revert approved work
- do not silently mix older logic with newly approved engine logic
- do not re-implement existing functionality without verifying current code first
- do not move business logic into UI files
- do not move persisted profile/target ownership into engine-derived mutable form state
- do not use engine-derived target state to initialize or dirty-check onboarding/profile forms that can save to Firestore
- do not diagnose onboarding, logging, or premium regressions as engine issues until live Firestore rules/permissions are verified
- do not move persisted profile/target ownership into engine-derived mutable form state
- do not use engine-derived target state to initialize or dirty-check onboarding/profile forms that can save to Firestore
- do not diagnose onboarding, logging, or premium regressions as engine issues until live Firestore rules/permissions are verified
- do not let screens or selectors continue owning engine formulas after migration
- do not use target weight as default protein reference
- do not use protein as a balancing macro
- do not silently mutate active targets
- do not postpone cleanup indefinitely once a truth owner has been migrated

## 1.3 Delivery rules
- every implementation response must include full updated files only
- no partial snippets
- no “insert this section” instructions
- prefer ZIP delivery
- if ZIP fails, provide full updated files in chat

## 1.4 Completion rule
A wave is not complete merely because new engine files compile. A wave is complete only when:
- engine ownership is established for that scope
- touched consumers stop re-deriving that truth
- duplicate truth in touched scope is removed or explicitly time-boxed behind a temporary adapter
- tests pass
- no unrelated areas were modified

## 1.5 Invalid implementation conditions
Implementation is invalid if any of the following happen:
- protein uses target weight by default
- “consistency” remains one ambiguous metric
- adherence is computed against recommended instead of active when active exists
- protein is used as a balancing macro
- final target kcal does not reconcile with rounded macros
- alignment severity is interpreted differently by different screens
- confidence is assigned subjectively in feature code
- recommendation triggers are duplicated outside engine
- raw single-day weight swings are used as the main trend signal
- active target is silently overwritten
- engine files are added but feature-level truth is left alive without explicit migration plan

---

# 2. Required Repository Analysis Before Coding

Before any significant change:

1. read the approved master requirements document
2. analyze the uploaded repository carefully
3. verify what engine structure already exists
4. verify what from the engine plan is already implemented
5. verify what was rolled back
6. identify duplicates still living in:
   - projection
   - simulator
   - onboarding
   - profile target logic
   - dashboard/today
   - insights
   - shared selectors/helpers/cards
7. identify risky areas where broad refactor would increase regression risk
8. provide a precise verified status summary before coding

Do not assume earlier wave completion. Verify actual current repo state.

---

# 3. Required Response Format for Every Implementation Session

Respond in this order:

## SECTION 1 — Current verified status
- what the code actually does now
- what from the approved engine plan already exists
- what remains missing
- what appears rolled back or duplicated
- architectural inconsistencies
- risks in touched scope

## SECTION 2 — Minimal safe implementation plan
- exact root cause
- what is being changed
- why the change is correct
- where the change belongs
- smallest safe fix
- affected files
- cleanup plan for touched scope
- risks and assumptions

## SECTION 3 — Delivery
- ZIP with full updated files only
- preserve folder structure
- if ZIP fails, provide full updated files in chat

## SECTION 4 — Change explanation
- file-by-file explanation
- why each file changed
- how it integrates with the existing architecture
- what cleanup was performed
- confirmation that unrelated areas were not modified

---

# 4. Engine Destination Module Map

Target structure:

```text
src/core/engine/
├── index.js
├── contracts.js
├── governance/
│   ├── formulas.js
│   ├── thresholds.js
│   ├── weights.js
│   ├── labels.js
│   └── version.js
├── normalization/
│   └── normalize.js
├── physiology/
│   └── physiology.js
├── targets/
│   └── targets.js
├── projection/
│   └── projection.js
├── behavior/
│   └── behavior.js
├── progress/
│   └── progress.js
├── adaptive/
│   └── adaptive.js
├── recommendations/
│   └── recommendations.js
└── presentation/
    └── presentation.js
```

Not every module must be fully implemented in the earliest wave, but structure must anticipate the final architecture.

---

# 5. Migration and Cleanup Operating Rules

## 5.1 Two-track operating model
Every migration wave must run on two tracks:

### Track A — Ownership migration
Move the truth into engine ownership.

### Track B — Cleanup and boundary enforcement
Remove duplicate truth in touched scope or explicitly time-box a temporary adapter.

Both tracks are mandatory.

## 5.2 Temporary adapter policy
A temporary adapter is allowed only when:
- it reduces regression risk
- it does not change business logic
- it is clearly marked temporary
- it is documented in the wave plan
- it is removed no later than the next wave touching that area

Temporary adapters may:
- map old props/input shapes to engine input
- shape engine output into old consumer contracts
- provide null-safe backward-compatible output shape

Temporary adapters may not:
- redefine formulas
- reinterpret thresholds
- recreate engine scores
- add screen-specific business logic

## 5.3 Cleanup classifications for any legacy code in touched scope
For every touched helper/file/function, classify it as one of:

- **replace_and_delete_now**
- **keep_one_wave_adapter_only**
- **keep_temporarily_not_yet_migrated**

Anything else is likely dead or ambiguous and must be audited.

## 5.4 Touched-scope cleanup rule
When a file is touched for migration:
- remove dead imports in that file
- remove dead functions in that file if safe
- remove duplicate engine-owned calculations in that file if migration completed
- do not opportunistically refactor unrelated business logic

## 5.5 Boundary rule
After a value becomes engine-owned, feature code may format or map it but may not re-derive it.

---

# 6. Approved Screen and Feature Migration Order

The safe order is locked:

1. engine shell and contracts
2. shared physiology ownership
3. shared target recommendation ownership
4. projection / simulator formula absorption
5. behavior core ownership
6. dashboard / today consumer migration
7. onboarding / profile target flow migration (read-only engine guidance allowed; persisted mutable form state must stay profile/target-owned)
8. weight trend and adaptive scoring
9. insights consumer migration
10. recommendation/presentation shaping
11. repo-wide cleanup and hardening

This order can be split into smaller commits, but do not invert it in ways that cause screens to migrate before the engine ownership they depend on.

---

# 7. Screen-Specific Migration Map

## 7.1 Shared physiology and target utilities
**Likely legacy duplicates**
- BMR/TDEE helpers
- target recommendation logic
- protein or macro split helpers

**Target owner**
- `engine/physiology`
- `engine/targets`

**Cleanup expectation**
Delete legacy shared duplicate helpers as soon as final consumer parity is confirmed.

---

## 7.2 Projection / simulator
**Likely legacy duplicates**
- private BMR/TDEE formulas
- scenario-specific target recommendation duplicating engine rules
- private macro-split logic

**Target owner**
- engine physiology and engine targets
- scenario simulation stays in engine projection, not feature code

**Cleanup expectation**
Remove competing private formulas immediately after parity is proven.

---

## 7.3 Dashboard / today
**Likely legacy duplicates**
- hero-card calculations
- local adherence/consistency helpers
- selector-level math

**Target owner**
- engine behavior
- engine targets
- engine adaptive/presentation output when available

**Cleanup expectation**
Convert components/selectors into consumers only. Remove local calculation helpers in touched scope.

---

## 7.4 Onboarding
**Likely legacy duplicates**
- recommendation logic
- target interpretation logic
- custom viability logic

**Target owner**
- engine targets
- engine alignment
- engine adaptive viability for final chosen target

**Cleanup expectation**
Delete onboarding-specific recommendation math. Preserve only flow and input orchestration.

---

## 7.5 Profile target editing
**Likely legacy duplicates**
- target validation beyond persistence-safe validation
- custom warning heuristics
- alignment-like logic

**Target owner**
- engine alignment
- engine adaptive viability

**Cleanup expectation**
Keep write-safe validation where necessary, but remove feature-owned business interpretation.

---

## 7.6 Insights
**Likely legacy duplicates**
- behavior scoring
- rolling averages
- bucket builders
- chart-level score interpretation
- trend helpers

**Target owner**
- engine behavior
- engine progress
- engine adaptive
- engine presentation/selectors

**Cleanup expectation**
Delete duplicate analytical helpers card by card as consumers are migrated.

---

## 7.7 Shared selectors/cards/primitives
**Likely legacy duplicates**
- “thin” selectors that became business logic owners

**Target owner**
- engine plus thin shaping adapters only

**Cleanup expectation**
Reduce selectors to mapping, formatting, and fallback shaping only.

---

# 8. WAVE 1 — Engine Shell

```text
You are continuing work on the fitmacros project. The latest repository ZIP and the approved master requirements document are attached.

## TASK: Wave 1 — Create the Engine Shell

Build the destination module structure, contracts, governance layer, and orchestrator stub for the Core Engine. This wave creates scaffolding only. No business logic is migrated. No consumers are changed.

## WHAT TO BUILD

### 1. Directory structure
Create the full destination engine structure.

### 2. contracts.js
Define JSDoc-typed shapes for:
- EngineInput
- EngineOutput
- buildEmptyEngineOutput()
- validateEngineInput(input)

EngineOutput must already reflect:
- targets.recommended
- targets.active
- targets.alignment
- behavior.loggingCoverage
- behavior.calorieConsistency

### 3. governance
Create governance files with formula registry, thresholds, weights, labels, and version/identifier.

Include approved values for:
- activity multipliers
- calorie floors and cap
- protein defaults and floors
- fat preferred max percent
- carb preferred max percent
- alignment thresholds
- aggressiveness targets
- confidence thresholds
- sustainability weights
- weight trend thresholds

### 4. index.js
Export runCoreEngine(input) stub:
- validate input
- return empty output on failure
- return empty output on success for now

### 5. module stubs
Each module exports placeholder functions and ownership comments.

### 6. tests
Create shell tests covering:
- valid return shape
- invalid input errors
- governance imports
- empty output structure

## CLEANUP RULES
- no consumer cleanup required in this wave because no consumer changes occur
- do not touch unrelated app files

## ACCEPTANCE CRITERIA
1. structure exists
2. runCoreEngine({}) does not throw
3. validateEngineInput({}) returns errors
4. governance imports cleanly
5. tests pass
6. existing app remains untouched
```

---

# 9. WAVE 2 — Physiology + Targets + Alignment + Behavior Core

```text
You are continuing work on the fitmacros project. Wave 1 is complete.

## TASK: Wave 2 — Implement Physiology, Target Ownership, Alignment, and Behavior Core

Build the single source of truth for:
- BMR
- TDEE
- recommended targets
- active target passthrough
- target alignment
- logging coverage
- calorie consistency
- adherence against active target

## IMPORTANT RULES
- Protein MUST use currentWeightKg by default
- Protein MUST NOT use targetWeightKg by default
- Protein MUST NOT be a balancing macro
- Targets MUST be split into recommended, active, alignment
- Adherence MUST use active target
- Missing day -> loggingCoverage contribution = 0, calorieConsistency = null
- Final recommended kcal MUST match final rounded macros
- Alignment MUST be deterministic and weighted

## WHAT TO BUILD

### 1. engine/physiology/physiology.js
Implement:
- computeBmr
- getActivityMultiplier
- computeTdee
- computePhysiology

Reuse existing age/date helpers from domain if already present.

### 2. engine/targets/targets.js
Implement:
- computeRecommendedCalories
- computeRecommendedProtein
- computeMacroSplit
- computeRecommendedTargets
- computeAlignmentComponent
- computeTargetAlignment
- buildAlignmentWarnings
- reconcileTargetCaloriesFromMacros

### 3. engine/behavior/behavior.js
Implement:
- computeAdherence
- computeLoggingCoverage
- computeCalorieConsistency
- computeBehavior

### 4. engine/normalization/normalize.js
Implement:
- buildRangeDayIds
- buildDayMap
- buildNormalizedDaySeries

Reuse existing shared date utilities if they already exist.

### 5. engine/index.js
Wire:
1. validate input
2. normalize day range
3. compute physiology
4. compute recommended targets
5. preserve active target
6. compute alignment
7. compute behavior core
8. return populated output

### 6. Minimal consumer wiring
Only wire the smallest safe consumers needed to stop duplicate shared formulas where they are clearly centralized.

## REQUIRED CLEANUP CHECKPOINT
After implementation, audit touched scope for:
- duplicate BMR logic
- duplicate TDEE logic
- duplicate recommended calorie logic
- duplicate default protein logic
- target-weight-based default protein logic
- ambiguous consistency helpers in touched consumers

Classify each touched duplicate as:
- replace_and_delete_now
- keep_one_wave_adapter_only
- keep_temporarily_not_yet_migrated

Delete what is safe immediately.

## TESTS
Add tests for:
- BMR/TDEE parity vs legacy
- protein uses current weight
- alignment output exists and is weighted
- final kcal reconciles with rounded macros
- missing day gives calorieConsistency = null
- loggingCoverage and calorieConsistency are distinct
- adherence uses active target

## ACCEPTANCE CRITERIA
1. physiology is engine-owned
2. recommended/active/alignment are populated
3. protein uses current weight
4. macro distribution follows approved hierarchy
5. final target kcal reconciles with macros
6. alignment is deterministic and weighted
7. loggingCoverage and calorieConsistency are separate
8. adherence uses active target
9. touched duplicate shared formulas are removed or explicitly time-boxed
10. no regressions
```

---

# 10. WAVE 3 — Projection / Simulator Absorption

```text
You are continuing work on fitmacros. Wave 2 is complete.

## TASK: Wave 3 — Absorb Projection and Simulator Formula Duplicates

Move simulation logic into engine/projection ownership or make it consume engine-owned physiology and target logic while preserving scenario-specific behavior.

## IMPORTANT RULES
- projection may simulate scenarios, but core physiology formulas must come from engine physiology
- projection/simulator must consume engine target rules
- do not let projection define its own competing protein logic
- do not let simulator define its own competing recommendation math
- build thin adapters only if required for migration safety

## WHAT TO BUILD
- identify all projection/simulator formula duplicates
- replace them with engine calls or engine-owned helpers
- preserve scenario-specific simulation logic where it is truly distinct
- keep output parity

## REQUIRED CLEANUP CHECKPOINT
Audit touched projection/simulator scope for:
- duplicate BMR/TDEE logic
- duplicate protein logic
- duplicate target recommendation logic
- duplicate macro split logic

Delete duplicate truth immediately once parity is proven.
Temporary adapters may shape output only.

## TESTS
- parity against current projection expectations
- no competing private BMR/TDEE formulas remain in touched scope
- projection respects current-weight-based default protein logic

## ACCEPTANCE CRITERIA
1. projection/simulator consume engine truth
2. no duplicate private physiology/target truth remains in touched scope
3. parity preserved
4. no UI redesign
```

---

# 11. WAVE 4 — Behavior Completion + Shared Analytics Ownership

```text
You are continuing work on fitmacros. Waves 1-3 are complete.

## TASK: Wave 4 — Complete Behavior Ownership and Remove Duplicate Analytics Helpers

Move all remaining day-series analytics and duplicate behavior helpers into engine behavior/progress ownership.

## WHAT TO BUILD
Complete engine/behavior and engine/progress with:
- averages
- variance if still needed
- streaks if still needed
- bucket builders for 1W / 1M / 6M / 1Y or current approved ranges
- rolling average helpers if needed outside adaptive
- any remaining shared analytics primitives that are still duplicated

## IMPORTANT RULES
- do not reintroduce ambiguous consistency naming
- feature files may keep formatting, not calculation
- do not let insights or dashboard keep private behavior truth

## REQUIRED CLEANUP CHECKPOINT
Audit touched scope for:
- duplicate logging coverage helpers
- duplicate consistency/adherence helpers
- duplicate bucket builders
- duplicate rolling average logic
- chart-level business calculations

Delete duplicates where migration is complete.

## ACCEPTANCE CRITERIA
1. behavior values come from engine
2. shared analytics helpers are engine-owned
3. touched duplicate helpers are removed
4. insights/dashboard/today can consume the same behavior numbers
```

---

# 12. WAVE 5 — Adaptive Scoring + Recommendation Packaging

```text
You are continuing work on fitmacros. Waves 1-4 are complete.

## TASK: Wave 5 — Implement Weight Trend, Adaptive Scoring, and Recommendation Packaging

Build:
- viability
- weight trend
- aggressiveness
- distribution quality
- confidence
- sustainability
- recommendation trigger logic
- suggested adjustment packaging

## IMPORTANT RULES
- adaptive analyzes the final chosen operational target, usually active
- recommended remains benchmark/reference context
- invalid targets must not receive normal confident adaptive analysis
- confidence must be score-based
- sustainability must be weighted and deterministic
- weight trend must use rolling averages, not raw day swings
- recommendations remain advisory and non-destructive

## WHAT TO BUILD

### engine/progress/progress.js or engine/adaptive/adaptive.js
Implement weight trend foundation using approved rolling window rules.

### engine/adaptive/adaptive.js
Implement:
- computeAdaptiveViability
- computeAggressiveness
- computeDistributionQuality
- computeAdaptiveConfidence
- computeSustainability
- computeAdaptiveTargetAnalysis
- buildAdaptiveRecommendation
- buildSuggestedAdjustment

### engine/index.js
Wire adaptive flow after behavior and progress readiness.

## REQUIRED CLEANUP CHECKPOINT
Audit touched scope for:
- feature-level alignment severity rules
- feature-level confidence labels
- feature-level recommendation triggers
- raw-weight trend heuristics
- feature-level sustainability labels

Delete duplicates or downgrade them to pure presentation mapping.

## TESTS
- viability invalid/questionable/valid
- weight trend readiness and direction
- aggressiveness by goal
- distribution quality penalties
- confidence scoring
- sustainability weighted score
- recommendation priority order
- active target remains untouched

## ACCEPTANCE CRITERIA
1. adaptive scores are deterministic
2. active target is primary analysis target
3. recommendation triggers are engine-owned
4. suggestedAdjustment is explicit and non-destructive
5. touched duplicate heuristics are removed
```

---

# 13. WAVE 6 — Dashboard / Today / Onboarding / Profile Consumer Migration

```text
You are continuing work on fitmacros. Waves 1-5 are complete.

## TASK: Wave 6 — Migrate Core Screens Into Engine Consumption

Migrate the highest-value screens and flows into engine consumption:

- dashboard
- today
- onboarding target flow
- profile target editing

## IMPORTANT RULES
- no screen may continue owning engine-owned formulas after migration
- selectors may remain thin adapters only
- preserve existing approved UX unless a touched consumer requires minimal wiring change
- no broad UI redesign

## WHAT TO BUILD
- update consumers to pull from engine output or thin engine selectors
- preserve existing component contracts where reasonable through adapters
- remove local business calculations in migrated screens/selectors

## REQUIRED CLEANUP CHECKPOINT
For each migrated screen/selector:
- remove dead imports
- remove duplicate local calculations
- classify any temporary adapters
- confirm no new console/accessibility noise in touched scope

## ACCEPTANCE CRITERIA
1. migrated screens are consumers only
2. onboarding/profile use engine truth for recommendation/alignment/viability
3. dashboard/today use engine truth for shared numbers
4. touched screen-level duplicate truth is removed
```

---

# 14. WAVE 7 — Insights Consumer Migration

```text
You are continuing work on fitmacros. Waves 1-6 are complete.

## TASK: Wave 7 — Migrate Insights to Engine-Owned Analytics

Make insights a consumer of engine behavior, progress, adaptive, and presentation-friendly output.

## IMPORTANT RULES
- insights may arrange and visualize output, but may not own core scoring
- do not rebuild business math in chart adapters
- keep UI concerns in feature layer only

## WHAT TO BUILD
- migrate insights cards/charts/selectors to engine-fed data
- move any remaining shared analytics helpers into engine if they are still true business logic
- keep feature-specific formatting or chart shaping thin

## REQUIRED CLEANUP CHECKPOINT
Audit touched scope for:
- duplicate bucket builders
- duplicate rolling average logic
- duplicate trend logic
- duplicate score interpretation
- chart-level business calculations

Delete or downgrade as appropriate.

## ACCEPTANCE CRITERIA
1. insights consumes engine truth
2. no duplicate analytical business logic remains in touched insights scope
3. screens share the same underlying metrics
```

---

# 15. WAVE 8 — Presentation Models + Thin Selectors

```text
You are continuing work on fitmacros. Waves 1-7 are complete.

## TASK: Wave 8 — Build Presentation-Friendly Engine Models and Thin Selectors

Shape engine output so screens become simpler consumers without re-deriving values.

## IMPORTANT RULES
- presentation models may shape engine output, not recompute it
- selectors may map and format, not own business logic
- keep recommendations neutral and diagnostic

## WHAT TO BUILD
- engine/presentation module
- thin shared selectors/adapters where useful
- standardized screen-consumable outputs for dashboard, today, insights, simulator, onboarding, and profile

## REQUIRED CLEANUP CHECKPOINT
Audit touched selector/presentation scope for:
- re-derivations
- duplicated thresholds
- duplicated label logic that should be engine-owned

## ACCEPTANCE CRITERIA
1. screens consume presentation-ready output or thin selectors
2. no business re-derivation sneaks back into selectors
3. touched duplication is removed
```

---

# 16. WAVE 9 — Repo Cleanup and Hardening

```text
You are continuing work on fitmacros. Waves 1-8 are complete.

## TASK: Wave 9 — Delete Dead Code, Enforce Boundaries, and Harden the Repo

Perform the final repo-wide cleanup and hardening pass.

## WHAT TO DELETE OR REDUCE
- duplicate physiology formulas outside engine
- duplicate target recommendation logic
- duplicate alignment logic
- duplicate adherence/coverage/consistency logic
- duplicate trend logic
- duplicate recommendation triggers
- stale temporary adapters
- dead files
- dead functions
- dead imports in touched scopes
- obsolete helper modules replaced by engine ownership

## BOUNDARY AUDIT
Search the repo for:
- BMR
- TDEE
- recommended calorie
- protein factor
- alignment thresholds
- confidence labels
- recommendation triggers
- rolling averages
- streak helpers
- consistency helpers
- adherence helpers

Verify no forbidden duplicate truth remains outside engine except allowed domain validation/normalization.

## DOCUMENTATION
Update architecture docs to explain:
- engine ownership
- import boundaries
- migration completion state
- how to add new formulas or thresholds safely
- how date-effective targets should evolve

## ACCEPTANCE CRITERIA
1. zero duplicate business derivation remains outside allowed engine/domain boundaries
2. stale temporary adapters are removed
3. docs are current
4. tests pass
5. import boundaries are clean
```

---

# 17. Required Test Strategy Across the Whole Plan

## 17.1 Engine shell
- import safety
- shape validation
- empty output

## 17.2 Physiology/targets
- BMR/TDEE parity
- protein uses current weight
- final kcal matches rounded macros
- alignment weighting and thresholds

## 17.3 Behavior
- logging coverage vs calorie consistency split
- missing day -> consistency null
- adherence uses active target

## 17.4 Projection/simulator
- parity preserved
- no competing private physiology/target formulas in touched scope

## 17.5 Weight trend/adaptive
- rolling windows
- readiness thresholds
- aggressiveness by goal
- distribution quality penalties
- confidence thresholds
- sustainability weighted score
- recommendation trigger priority
- active target remains untouched

## 17.6 Consumer migration
- consumers no longer re-derive touched values
- selectors remain thin
- touched UI flows still render and behave correctly

---

# 18. Final Reminder

The goal is not to make the engine compile.

The goal is to make fitmacros trustworthy, maintainable, and migration-safe.

That means:
- one truth owner per derived value
- no screen-level secret math
- no silent duplicate formulas
- no “temporary” adapters that become permanent
- no cleanup delayed forever
- no regression-prone broad refactors when a small safe migration will do

> The engine is the brain.  
> Features are the face.  
> Migration is the surgery.  
> Cleanup is part of healing, not optional aftercare.

End of document.


## 7.8 Onboarding / profile persistence flows
**Hard boundary**
- onboarding and profile screens may consume engine guidance, alignment, and recommendations as read-only output
- onboarding and profile screens must initialize mutable form state from persisted profile + persisted active target
- dirty checks, save enablement, and write payload construction must compare against persisted values, not engine-derived target-state wrappers

**Forbidden regression pattern**
- switching onboarding/profile form hydration from `useActiveTarget()` to `useEngineTargetState(...)` in the persistence path
- pushing engine-derived recommendation objects directly into save-owned form state

**Operational verification before coding**
- if the observed symptom includes permission-denied, premium entitlement warning, logging failure, or profile load failure, verify live Firestore rules/permissions first before changing engine consumers
