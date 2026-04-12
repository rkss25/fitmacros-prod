# fitmacros Core Engine — Master Requirements

**Document type:** Approved master engineering requirements, science and product rationale, deterministic scoring specification, repo-specific migration contract, and cleanup governance  
**Project:** fitmacros  
**Scope:** Single-source-of-truth engine for physiology, targets, behavior, alignment, adaptive analysis, migration ownership, and repo cleanup  
**Status:** Current approved source of truth  
**Rule:** This document fully replaces earlier engine requirement drafts. There is no parallel active version.

---

# 1. Executive Summary

fitmacros is not only a logging interface. It is a decision system.

That means the application cannot tolerate multiple competing answers for the same person, same target, or same date range. If BMR, TDEE, recommended calories, macro targets, adherence, consistency, simulator output, onboarding guidance, profile targets, dashboard metrics, and future adaptive recommendations are allowed to drift across feature files, the product becomes untrustworthy.

The core engine exists to prevent that failure mode.

The governing principle is simple:

> The engine computes once. The product consumes many times.

This document defines the approved engine contract for fitmacros. It records:

- why the engine exists
- what the engine owns
- what the engine explicitly does not own
- which formulas and thresholds are locked
- how user-edited targets must be preserved
- how adaptive analysis must work
- how screens must migrate into engine consumption
- how the repo must be cleaned up during and after migration
- what is allowed temporarily
- what must be deleted

This is not only an architecture document. It is also a product-trust document and an execution-safety document.

---

# 2. Why This Engine Exists

## 2.1 The real problem is not missing features

Most product drift does not begin with missing charts or missing premium capabilities. It begins when two screens compute different answers for the same user.

Typical failure patterns include:

- one module computes BMR one way and another computes it differently
- one screen measures “consistency” as logging completion while another uses it as adherence
- the product offers editable targets but analytics still silently assumes engine-owned targets
- macros are mathematically valid but behaviorally unrealistic
- user overrides are allowed but not modeled explicitly, so later analysis becomes misleading

fitmacros is especially exposed to this because it aims to support both:

- beginner users who want recommendations
- advanced users who want control, customization, and still expect intelligent analysis

The engine exists to support both guidance and autonomy without corrupting the underlying truth model.

## 2.2 The engine is not an insights-only feature

This is a hard conceptual lock.

The engine is not a reporting add-on. It is the source of truth for all critical derivations across the product, including:

- physiology
- target recommendation
- target interpretation
- active-target adherence
- logging coverage
- calorie consistency
- target alignment
- simulator support
- projection support
- adaptive viability
- adaptive analysis
- future recommendation packaging
- future coaching explanations
- presentation-ready shared output models

If these values remain scattered through features, fitmacros will eventually become inconsistent and difficult to maintain.

---

# 3. Design Principles

## 3.1 Single source of truth
Any number that affects user understanding, trust, or decision-making must be derived in one place only.

## 3.2 Separation of concerns
- **Engine** computes business values
- **Domain** normalizes, validates, sanitizes, and supports persistence safety
- **Features/UI** render, format, animate, and arrange output

## 3.3 Determinism
The same input must produce the same output every time. No screen-level interpretation is allowed to modify engine-owned conclusions.

## 3.4 Explainability
The system must preserve enough structure to explain:

- what was recommended
- what is currently active
- how different those are
- what warnings exist
- how confident the system is
- why a recommendation exists

## 3.5 User autonomy without engine corruption
Editable targets are a product requirement, not an edge case. The engine must preserve user intent without pretending user edits do not exist.

## 3.6 Future date-awareness
Targeting architecture must support effective-date behavior so future dated adjustments and historical target resolution are not blocked.

## 3.7 Repo-operational migration
Architecture alone is not enough. The repo must transition in a controlled, screen-aware, deletion-aware manner so duplicate truths do not survive migration.

## 3.8 Persistence-path protection
The engine must remain compute-only in write-sensitive flows.

This is a hard rule derived from a verified production regression documented in `RECOVERY_REPORT.md`. During brain adaptation, onboarding/profile mutable form state was temporarily sourced from engine-derived target state rather than the persisted active target. That boundary inversion caused real onboarding/profile save instability and form resets.

Therefore:
- onboarding form initialization must use persisted profile/target truth
- profile edit form initialization must use persisted profile/target truth
- dirty-state comparison for save buttons must compare against persisted profile/target truth
- write payload construction must use persisted/domain-owned values
- engine output may be shown as guidance, recommendations, alignment, or diagnostics only
- engine output must not become the mutable source of truth for profile/onboarding persistence paths

## 3.9 Operational safety around Firestore
A separate production incident also occurred when live Firestore rules expired, denying reads/writes and surfacing as onboarding redirects, premium warnings, and logging failures.

Therefore:
- debugging must distinguish application-logic regressions from infrastructure/rules outages
- before blaming engine migration for profile/logging/premium failures, verify live Firestore permissions, deployed rules, and schema compatibility
- temporary permissive rules must never be left as the active long-term production/dev rule set

---

# 4. Scope of the Engine

## 4.1 In scope
The engine will own:

- BMR
- TDEE
- activity multiplier
- recommended calorie target
- recommended protein target
- recommended fat target
- recommended carb target
- active target passthrough
- target alignment
- logging coverage
- calorie consistency
- calorie adherence
- macro distribution status
- weight trend readiness and direction
- adaptive viability
- adaptive aggressiveness
- adaptive distribution quality
- adaptive confidence
- adaptive sustainability
- deterministic recommendation trigger packaging
- deterministic suggested adjustment packaging
- shared presentation-ready engine output fields

## 4.2 Out of scope
The engine does not directly own:

- Firestore access
- Firestore rules ownership or operational deployment state
- repository transport
- UI layout
- animation behavior
- styling
- component structure
- feature-specific display copy outside shared engine labels and neutral diagnostics

# 4.3 Rules and payload contract safety
Whenever persistence payloads change, Firestore rules and client payload builders must be updated together.

This is a hard requirement derived from a verified incident where daily-log and auto-log writes failed because strict Firestore rules no longer matched the client payload shape.

Required discipline:
- any new persisted field must be reviewed against `firestore.rules` before shipping
- any removed or optional field must be reflected in both client payload construction and rules validation
- auto-log, daily-log summary, adjustment, and target/profile writes must be regression-tested against the live rules contract
- rules/payload drift is treated as a production-breaking risk, not a minor ops detail

---

# 5. Core Ownership Model — Targets

## 5.1 Why a single target object is not enough

A flat target object only works if the system fully owns the target and the user never edits it. That is not fitmacros.

fitmacros needs to support:

- engine recommendations
- user acceptance of recommendations
- user overrides
- later target adjustments
- future dated target changes
- simulator-generated values
- profile target edits

A single target object cannot safely answer:

- where the target came from
- whether adherence should be measured against engine truth or user truth
- whether a customized target is still aligned enough to be acceptable
- whether the user is slightly customized or materially off-plan

## 5.2 Locked target model

```js
targets = {
  recommended,
  active,
  alignment,
}
```

### 5.2.1 `targets.recommended`
Engine-owned, physiology-informed, rules-governed recommendation.

### 5.2.2 `targets.active`
The target the user is actually following.

Minimum supported sources:
- `engine`
- `user_override`
- `adjustment`

Future tolerated sources:
- `coach_override`
- `historical_adjustment`
- `imported`

### 5.2.3 `targets.alignment`
Interpretation layer comparing recommended and active.

Alignment exists because difference is not automatically bad. It must explain difference neutrally.

## 5.3 Active overwrite rule
The engine must never silently overwrite `targets.active`.

The engine may:
- recompute `recommended`
- compute `alignment`
- issue warnings
- suggest adjustments

The engine must not mutate the user’s operational truth unless the user explicitly accepts a change.

Additionally:
- the engine must not be used as the source for onboarding/profile form hydration where the app should instead read persisted active-target truth
- any consumer that can save to profile/target must treat engine output as advisory/read-only unless the user explicitly applies a recommendation

---

# 6. Physiology Requirements

## 6.1 BMR formula
Use Mifflin–St Jeor.

### Male
`(10 × weightKg) + (6.25 × heightCm) - (5 × age) + 5`

### Female
`(10 × weightKg) + (6.25 × heightCm) - (5 × age) - 161`

## 6.2 Inputs
Requires:
- sex
- heightCm
- weightKg
- age derived from date of birth

## 6.3 Fallback
If required inputs are missing or invalid, return `null`, not `0`.

## 6.4 Rounding
Round only once at final output.

## 6.5 TDEE formula
`TDEE = BMR × activityMultiplier`

## 6.6 Activity multipliers
- sedentary = 1.2
- light = 1.375
- moderate = 1.55
- active = 1.725
- very_active = 1.9

## 6.7 Activity fallback
If activity level is unknown, default to `moderate`.

---

# 7. Calorie Recommendation Requirements

## 7.1 Goal adjustments
- cut = `tdee - 300`
- maintain = `tdee`
- gain = `tdee + 250`

## 7.2 Safeguards
- female minimum = 1200 kcal
- male minimum = 1400 kcal
- upper cap = `tdee + 1000`

## 7.3 Application order
1. compute goal-adjusted calories
2. apply sex-specific floor
3. apply surplus cap
4. round once

---

# 8. Protein Requirements

## 8.1 Locked rule
Protein must be based on current body weight by default.

It must not be based on target weight by default.

## 8.2 Default factors
- cut = 2.2 g/kg
- maintain = 1.85 g/kg
- gain = 2.0 g/kg

## 8.3 Protein floors
- cut floor = 1.8 g/kg
- maintain floor = 1.6 g/kg
- gain floor = 1.6 g/kg

## 8.4 Locked role
Protein is fixed and purpose-driven. It is not a balancing macro.

---

# 9. Macro Distribution Requirements

## 9.1 Locked hierarchy
1. Protein = fixed
2. Fat = bounded
3. Carbs = remainder

## 9.2 Fat initial factors
- cut = 0.7 g/kg
- maintain = 0.75 g/kg
- gain = 0.8 g/kg

## 9.3 Fat minimum
`fatMinG = max(35g, 20% of kcal / 9)`

## 9.4 Fat preferred max
`fatPreferredMaxG = 35% of kcal / 9`

## 9.5 Carb floor
`carbFloorG = 50`

## 9.6 Carb preferred max share
`carbPreferredMaxPercent = 0.60`

## 9.7 Deterministic fat expansion for carb control

If carb share exceeds the preferred maximum:

1. keep protein fixed
2. compute current carbs as remainder
3. compute carb calories above preferred max
4. transfer exactly that calorie amount to fat
5. convert transferred calories to fat grams by dividing by 9
6. clamp fat to preferred max
7. recompute carbs as remainder
8. if carbs remain high after fat hits preferred max, allow the high carb outcome and record distribution status

### Formulas

```js
carbCalories = carbsG * 4
carbShare = carbCalories / totalKcal
targetCarbCaloriesMax = totalKcal * carbPreferredMaxPercent
requiredCarbCaloriesReduction = carbCalories - targetCarbCaloriesMax
fatCaloriesToAdd = requiredCarbCaloriesReduction
fatGramsToAdd = fatCaloriesToAdd / 9
expandedFatG = Math.min(fatPreferredMaxG, currentFatG + fatGramsToAdd)
```

## 9.8 Distribution statuses
At minimum:
- `balanced_within_preferred_ranges`
- `fat_raised_to_reduce_carb_share`
- `carb_heavy_after_fat_expansion`
- `fat_floor_applied`

## 9.9 Final kcal reconciliation
After rounded macros are finalized:
- recompute kcal from rounded macros
- return this macro-derived kcal as final target kcal

Final target kcal must equal the calories implied by the final rounded macros.

---

# 10. Behavior Model Requirements

## 10.1 Locked split
The behavior model must separate:

```js
behavior = {
  loggingCoverage,
  calorieConsistency,
  calorieAdherence,
}
```

## 10.2 Logging coverage
Definition:
> How complete is the user’s logging across the selected period?

Formula:
`loggingCoverage = loggedDays / totalDays × 100`

Logged day rule:
`entryCount > 0`

## 10.3 Calorie consistency
Definition:
> On the days the user logged, how consistently did they land near their active calorie target?

Day-level formula:
`dailyCalorieConsistency = max(0, 100 - (abs(actualKcal - activeTargetKcal) / activeTargetKcal × 100))`

Period-level formula:
`calorieConsistency = average(dailyCalorieConsistency across logged days)`

Missing day rule:
- contributes `0` to logging coverage
- contributes `null` to calorie consistency

## 10.4 Calorie adherence
Always compute adherence against `targets.active`.

Formula:
`adherence = max(0, 100 - abs(actual - target) / target × 100)`

Direction:
- `on_target` within 5%
- `over`
- `under`

---

# 11. Alignment Requirements

## 11.1 Purpose
Alignment compares the chosen active target with the engine recommendation.

## 11.2 Component delta formula

```js
componentDeltaPercent =
  recommendedValue > 0
    ? (activeValue - recommendedValue) / recommendedValue
    : null

componentSeverityPercent = Math.abs(componentDeltaPercent)
```

## 11.3 Component status thresholds
- slight: `< 5%`
- moderate: `>= 5% and < 15%`
- strong: `>= 15% and < 25%`
- severe: `>= 25%`

## 11.4 Component direction
- `aligned` when absolute delta `< 5%`
- `higher` when active > recommended and not aligned
- `lower` when active < recommended and not aligned

## 11.5 Component score
`componentScore = max(0, 100 - (componentSeverityPercent * 100))`

## 11.6 Component structure

```js
{
  recommended,
  active,
  delta,
  deltaPercent,
  severityPercent,
  direction,
  status,
  score,
  warnings,
}
```

## 11.7 Overall weighting
- calories = 0.35
- protein = 0.35
- carbs = 0.15
- fat = 0.15

## 11.8 Overall score
`overallAlignmentScore = weighted component score sum`

Round once at final output.

## 11.9 Overall labels
- `well_aligned` if score >= 92 and no strong/severe warnings
- `slightly_misaligned` if score >= 80 and < 92
- `materially_misaligned` if score >= 65 and < 80
- `strongly_misaligned` if score < 65

## 11.10 Mandatory warnings
Always surface structured warnings for:
- calories below floor
- protein below floor
- fat below minimum
- fat above preferred maximum
- carbs above preferred carb share
- macro-derived kcal mismatch greater than 10%

## 11.11 Tone rule
Alignment must remain diagnostic and neutral, never punitive.

---

# 12. Weight Trend Requirements

## 12.1 Trend basis
Use rolling averages, not raw day-to-day movement.

## 12.2 Latest window
Latest 7-day average using the most recent 7-day window.

Requirement:
- at least 4 valid entries in the latest window

## 12.3 Prior window
Prior 7-day average using the immediately preceding 7-day window.

Requirement:
- at least 4 valid entries in the prior window

## 12.4 Readiness
Weight trend is ready only if:
- at least 8 valid weight entries exist over the last 14 days
- both windows have at least 4 valid entries

## 12.5 Delta
`deltaKg = latest7DayAvg - prior7DayAvg`

`deltaPercent = prior7DayAvg > 0 ? deltaKg / prior7DayAvg : null`

## 12.6 Direction
- `down` if delta < -0.1 kg
- `up` if delta > 0.1 kg
- `flat` otherwise

## 12.7 Goal-aware expectation context
The engine must preserve goal-aware expectation context for downstream interpretation:
- cut expects generally downward trend
- maintain expects generally flat trend
- gain expects generally upward trend

---

# 13. Adaptive Requirements

Adaptive is not a competing truth system.

It operates through:

```js
targets = {
  recommended,
  active,
  alignment,
}
```

Adaptive must evaluate the final chosen operational target, usually `targets.active`, while still using `recommended` and `alignment` as reference context.

## 13.1 Viability gate

### Statuses
- `valid`
- `questionable`
- `invalid`

### Invalid examples
- kcal < 800
- kcal > tdee + 1500
- proteinG <= 0
- fatG <= 0
- carbsG <= 0
- obviously broken macros like 1g/1g/1g
- unresolved macro-to-kcal mismatch so severe that analysis is not meaningful
- extremely poor logging quality

### Questionable examples
- kcal below sex-specific floor
- kcal < tdee - 800
- kcal > tdee + 800
- protein below 1.2 g/kg
- protein above 3.0 g/kg
- fat below 15% kcal
- fat above 45% kcal
- carbs below 30g
- carbs above 75% kcal
- low logging coverage
- insufficient weight data for trend-based conclusions

### Priority
1. any invalid condition -> invalid
2. else any questionable condition -> questionable
3. else valid

### Behavior
- invalid: `canAnalyze = false`, no normal confident analysis
- questionable: analysis allowed, confidence reduced
- valid: normal analysis

## 13.2 Aggressiveness

Definition:
> How far is the active calorie target from estimated maintenance demand?

Formulas:
`energyGap = activeKcal - tdee`
`energyGapPercent = tdee > 0 ? energyGap / tdee : null`

### Goal-aware interpretation

#### Cut
- balanced: deficit between 8% and 18%
- conservative: deficit > 0% and < 8%
- aggressive: deficit >= 18% and < 25%
- very_aggressive: deficit >= 25%
- misaligned_for_cut: no deficit or surplus

#### Maintain
- balanced: absolute gap <= 5%
- slightly_off_target: absolute gap > 5% and <= 10%
- misaligned_for_maintain: absolute gap > 10%

#### Gain
- balanced: surplus between 5% and 12%
- conservative: surplus > 0% and < 5%
- aggressive: surplus > 12% and <= 20%
- very_aggressive: surplus > 20%
- misaligned_for_gain: no surplus or deficit

### Aggressiveness score
Preferred midpoints:
- cut = 13% deficit
- maintain = 0%
- gain = 8% surplus

Formula:
`aggressivenessScore = max(0, 100 - (abs(actualGapPercent - preferredMidpointPercent) * 250))`

## 13.3 Distribution quality

Definition:
> How reasonable is the current active macro structure relative to engine guardrails?

Base score = 100.

### Penalties

#### Protein
- below goal floor: -30
- below recommended by > 10%: -20
- above 3.0 g/kg: -10

#### Fat
- below fat minimum: -30
- below 20% kcal: -20
- above preferred max: -10
- above 45% kcal: -20

#### Carbs
- below 30g: -20
- below 50g floor: -10
- above 60% kcal: -10
- above 75% kcal: -20

#### Coherence
- macro kcal mismatch > 10%: -30
- mismatch > 5% and <= 10%: -15

Clamp to zero.

### Labels
- `strong` >= 85
- `acceptable` >= 70 and < 85
- `fragile` >= 50 and < 70
- `poor` < 50

## 13.4 Confidence

Base confidence by viability:
- invalid = 0
- questionable = 45
- valid = 70

### Logging coverage adjustment
- +15 if coverage >= 80
- +10 if coverage >= 65 and < 80
- +5 if coverage >= 50 and < 65
- -10 if coverage < 35
- -20 if coverage < 20

### Calorie consistency adjustment
Only if consistency is not null:
- +10 if >= 85
- +5 if >= 70 and < 85
- 0 if >= 55 and < 70
- -10 if < 55

### Weight trend readiness
- +10 if ready
- 0 if not ready

### Data volume adjustment
Using logged days in the current recent analysis window:
- +5 if loggedDays >= 14
- 0 if loggedDays between 7 and 13
- -10 if loggedDays < 7

Final:
`confidenceScore = clamp(base + adjustments, 0, 100)`

Labels:
- `high` >= 80
- `moderate` >= 60 and < 80
- `low` >= 35 and < 60
- `very_low` < 35

## 13.5 Sustainability

Definition:
> Given the chosen target and recent execution quality, how sustainable does the setup appear?

Inputs:
- aggressiveness score
- distribution quality score
- logging coverage score
- calorie consistency score
- confidence score

If calorie consistency is null, substitute 40 for sustainability computation only.

Formula:

```js
sustainabilityScore =
  (aggressivenessScore * 0.30) +
  (distributionQualityScore * 0.20) +
  (loggingCoverageScore * 0.20) +
  (consistencyScoreForSustainability * 0.20) +
  (confidenceScore * 0.10)
```

Labels:
- `highly_sustainable` >= 85
- `sustainable` >= 70 and < 85
- `fragile` >= 50 and < 70
- `unsustainable` < 50

## 13.6 Recommendation triggers

Priority order:
1. `fix_target_first`
2. `improve_logging_first`
3. `consider_raising_calories`
4. `consider_lowering_calories`
5. `keep_current_target`
6. `consider_revised_recommendation`

### Trigger rules

#### fix_target_first
Use when:
- viability invalid
- or distribution quality poor
- or calories below floor
- or protein below floor

#### improve_logging_first
Use when:
- viability not invalid
- logging coverage < 35
- confidence label low or very_low

#### consider_raising_calories
Use when all apply:
- goal = cut
- aggressiveness aggressive or very_aggressive
- sustainability fragile or unsustainable
- distribution quality not poor

#### consider_lowering_calories
Use when:
- cut with conservative deficit and weak downward/flat trend
- or gain with very aggressive surplus and overly fast upward trend
- confidence moderate or high

#### keep_current_target
Use when:
- viability valid
- sustainability sustainable or highly_sustainable
- alignment not strongly misaligned
- confidence moderate or high

#### consider_revised_recommendation
Use when:
- alignment materially or strongly misaligned
- target still viable
- confidence moderate or high

## 13.7 Suggested adjustment packaging

Minimum structure:

```js
suggestedAdjustment: {
  type,
  effectiveDate,
  changes: {
    kcal,
    proteinG,
    carbsG,
    fatG,
  },
  confidence,
  reason,
}
```

Allowed initial types:
- `raise_calories`
- `lower_calories`
- `accept_recommended_targets`
- `repair_macro_distribution`
- `hold_current_targets`

Initial step sizing:
- calorie changes of 100 to 150 kcal
- preserve protein floors
- rebalance remainder through engine macro rules

## 13.8 Non-destructive rule
Adaptive outputs are advisory. They must not mutate active targets automatically.

---

# 14. Date-Aware Requirements

`targets.active` must tolerate:
- `effectiveDate`
- later time-aware resolution logic
- future historical target evaluation

Even if initial implementation resolves only one active target, architecture must not block effective-date expansion.

---

# 15. Governance Requirements

Governance must centralize all tunable values.

Minimum groups:
- formulas
- thresholds
- weights
- labels
- version or engine identifier field

## 15.1 Required governance groups

```js
ACTIVITY_MULTIPLIERS = { ... }

CALORIE_FLOORS = {
  FEMALE_MIN: 1200,
  MALE_MIN: 1400,
}

CALORIE_CAPS = {
  SURPLUS_OVER_TDEE_MAX: 1000,
}

PROTEIN_FACTORS = {
  CUT: 2.2,
  MAINTAIN: 1.85,
  GAIN: 2.0,
}

PROTEIN_FLOORS = {
  CUT: 1.8,
  MAINTAIN: 1.6,
  GAIN: 1.6,
}

MACRO_DISTRIBUTION = {
  CARB_PREFERRED_MAX_PERCENT: 0.60,
  FAT_PREFERRED_MAX_PERCENT: 0.35,
}

ALIGNMENT_WEIGHTS = {
  CALORIES: 0.35,
  PROTEIN: 0.35,
  CARBS: 0.15,
  FAT: 0.15,
}

ALIGNMENT_THRESHOLDS = {
  SLIGHT_DELTA_PERCENT: 0.05,
  MODERATE_DELTA_PERCENT: 0.15,
  STRONG_DELTA_PERCENT: 0.25,
}

AGGRESSIVENESS_TARGETS = {
  CUT: {
    PREFERRED_MIDPOINT_DEFICIT_PERCENT: 0.13,
    CONSERVATIVE_MAX_DEFICIT_PERCENT: 0.08,
    BALANCED_MAX_DEFICIT_PERCENT: 0.18,
    AGGRESSIVE_MAX_DEFICIT_PERCENT: 0.25,
  },
  MAINTAIN: {
    BALANCED_ABS_GAP_PERCENT: 0.05,
    SLIGHT_OFF_TARGET_ABS_GAP_PERCENT: 0.10,
  },
  GAIN: {
    PREFERRED_MIDPOINT_SURPLUS_PERCENT: 0.08,
    CONSERVATIVE_MAX_SURPLUS_PERCENT: 0.05,
    BALANCED_MAX_SURPLUS_PERCENT: 0.12,
    AGGRESSIVE_MAX_SURPLUS_PERCENT: 0.20,
  },
}

CONFIDENCE_THRESHOLDS = {
  HIGH_MIN: 80,
  MODERATE_MIN: 60,
  LOW_MIN: 35,
}

SUSTAINABILITY_WEIGHTS = {
  AGGRESSIVENESS: 0.30,
  DISTRIBUTION_QUALITY: 0.20,
  LOGGING_COVERAGE: 0.20,
  CALORIE_CONSISTENCY: 0.20,
  CONFIDENCE: 0.10,
}

WEIGHT_TREND = {
  WINDOW_DAYS: 7,
  MIN_VALID_PER_WINDOW: 4,
  MIN_VALID_IN_14_DAYS: 8,
  FLAT_DELTA_KG_THRESHOLD: 0.1,
}
```

## 15.2 Governance rule
No module may hardcode engine-owned thresholds outside governance.

---

# 16. Data Contracts

## 16.1 Engine input

```js
{
  profile: {
    dateOfBirth,
    sex,
    heightCm,
    currentWeightKg,
    targetWeightKg,
    activityLevel,
    goal,
  },

  activeTarget: {
    kcal,
    proteinG,
    carbsG,
    fatG,
    goal,
    source,
    effectiveDate,
  },

  dailyLogs: [
    {
      dayId,
      totals: { kcal, proteinG, carbsG, fatG },
      entryCount,
    },
  ],

  weightHistory: [
    {
      dayId,
      weightKg,
    },
  ],

  dateRange: {
    startDate,
    endDate,
  },

  todayKey: 'YYYY-MM-DD',

  options: {
    includeProjection: false,
    projectionInputs: null,
  },
}
```

## 16.2 Engine output

```js
{
  engineVersion,

  physiology: {
    bmr,
    tdee,
    activityMultiplier,
  },

  targets: {
    recommended: {
      kcal,
      proteinG,
      carbsG,
      fatG,
      goal,
      referenceWeightKg,
      macroDistributionMode,
      distributionStatus,
    },

    active: {
      kcal,
      proteinG,
      carbsG,
      fatG,
      goal,
      source,
      effectiveDate,
    },

    alignment: {
      calories,
      protein,
      carbs,
      fat,
      overall,
      warnings,
    },

    safeguards: {
      calorieFloor,
      calorieCap,
      proteinFloor,
      fatMin,
      fatPreferredMax,
      carbFloor,
      carbPreferredMaxPercent,
    },
  },

  behavior: {
    loggingCoverage: {
      score,
      loggedDays,
      totalDays,
      label,
    },

    calorieConsistency: {
      score,
      evaluatedDays,
      skippedDays,
      targetKcal,
      label,
    },

    calorieAdherence: {
      score,
      direction,
      label,
    },

    dailySeries: [
      {
        dayId,
        isLogged,
        entryCount,
        totals,
        loggingCoverageContribution,
        calorieConsistency,
        calorieAdherence,
      },
    ],
  },

  projection: null,

  progress: {
    weightTrend: {
      ready,
      direction,
      latest7DayAvg,
      prior7DayAvg,
      deltaKg,
      deltaPercent,
      reasons,
    },
  } | null,

  adaptive: {
    viability: {
      status,
      reasons,
      canAnalyze,
    },

    targetAnalysis: {
      basedOn,
      aggressiveness: {
        score,
        label,
        energyGap,
        energyGapPercent,
      },
      sustainability: {
        score,
        label,
      },
      distributionQuality: {
        score,
        label,
        notes,
      },
      confidence: {
        score,
        label,
        reasons,
      },
      weightTrend: {
        ready,
        direction,
        latest7DayAvg,
        prior7DayAvg,
        deltaKg,
        deltaPercent,
      },
      notes,
    } | null,

    recommendation: {
      type,
      confidence,
      rationale,
      suggestedChanges,
    } | null,

    suggestedAdjustment: {
      type,
      effectiveDate,
      changes,
      confidence,
      reason,
    } | null,
  },

  recommendations: null,
  presentation: {},
}
```

---

# 17. Repo-Specific Engine Migration Plan

This section is mandatory. It exists to prevent half-migrated truth.

## 17.1 Migration objective

The goal is not merely to add engine files. The goal is to transfer ownership of calculations out of screens and helpers into the engine without leaving silent duplicates behind.

Success means:
- each derived value has one owner
- screens consume engine output
- temporary adapters are explicitly time-boxed
- legacy helpers are deleted as soon as their final consumer is migrated

## 17.2 Migration principles

1. **Shared-component-first where safe**
   When multiple screens consume the same derived concept, migrate the shared source first.

2. **Consumer migration must follow ownership**
   Do not migrate display layers while leaving business calculations in feature code.

3. **No partial truth**
   If a consumer is migrated for a given value, that consumer must stop recomputing that value.

4. **Temporary adapters are allowed only when declared**
   Temporary adapter layers may exist for one wave only when needed to reduce breakage.

5. **Deletion is part of migration**
   Migration is incomplete if the old source still owns the same derivation after final consumer cutover.

6. **No screen-specific business hacks**
   If a value is business logic, it belongs in the engine or domain, not in the screen.

## 17.3 Migration tracks

There are two parallel tracks:

### Track A — Engine ownership migration
Move calculations into engine modules.

### Track B — Repo cleanup and boundary enforcement
Delete or downgrade legacy helpers as consumers move.

Both tracks must advance together.

## 17.4 Screen and feature migration matrix

### A. Shared physiology and target utilities
**Examples**
- BMR/TDEE helpers
- recommended calorie helpers
- recommended protein or macro helpers

**Current risk**
Often duplicated in simulator, onboarding, profile, projection, or dashboard layers.

**Future owner**
`src/core/engine/physiology` and `src/core/engine/targets`

**Migration order**
First

**Cleanup rule**
Delete legacy helper immediately after final shared consumer is re-pointed.

---

### B. Projection / simulator
**Current risk**
Projection commonly evolves private physiology or target formulas.

**Future owner**
Projection becomes an engine consumer of engine physiology and engine targets. Scenario-specific simulation may remain in engine projection, but not private competing formulas.

**Migration order**
Early, immediately after shared physiology and target foundations are stable

**Cleanup rule**
Delete duplicate BMR/TDEE/protein/target recommendation logic as soon as parity is confirmed.

---

### C. Dashboard / today hero metrics
**Current risk**
Dashboard cards or hero components often carry lightweight business math inside view models or primitives.

**Future owner**
Engine behavior, targets, and presentation-friendly output

**Migration order**
After physiology, targets, and behavior core are live

**Cleanup rule**
Remove card-level formula helpers once the dashboard consumes engine output.

---

### D. Onboarding target flow
**Current risk**
Onboarding may recommend targets independently from profile and simulator logic.

**Future owner**
Engine recommendation + alignment + adaptive viability evaluation of final chosen target

**Migration order**
After target ownership and alignment are stable

**Cleanup rule**
Delete onboarding-specific recommendation math. Keep only flow orchestration and user input collection.

---

### E. Profile target editing
**Current risk**
Profile editing may validate or interpret targets using feature-local heuristics.

**Future owner**
Engine alignment, viability, and active-target passthrough

**Migration order**
With onboarding or immediately after it

**Cleanup rule**
Delete feature-local target analysis once engine is source of truth.

---

### F. Insights analytics
**Current risk**
Insights often contains its own rules, buckets, consistency logic, or chart-level derivations.

**Future owner**
Engine behavior, progress, adaptive, and presentation-friendly shared output

**Migration order**
After behavior completion and adaptive core

**Cleanup rule**
Delete duplicate analytics helpers as each chart or card is re-pointed to engine output.

---

### G. Shared widgets / cards / selectors
**Current risk**
Thin selectors sometimes become stealth business logic owners.

**Future owner**
Selectors may remain thin adapters, but not owners of formulas.

**Migration order**
Continuous as consumers are migrated

**Cleanup rule**
Strip selectors down to mapping, formatting, and null-handling only.

## 17.5 Locked migration order

The approved safe order is:

1. engine shell and contracts
2. shared physiology ownership
3. shared target recommendation ownership
4. projection/simulator formula absorption
5. behavior core ownership
6. dashboard/today consumer migration
7. onboarding/profile target flow migration
8. weight trend and adaptive scoring
9. insights consumer migration
10. recommendations and presentation models
11. repo-wide cleanup and hardening

This order may be split into smaller commits, but it must not be reversed in a way that causes screens to outpace the engine ownership they depend on.

## 17.6 Temporary adapter policy

Temporary adapters are allowed only when all of the following are true:

- they reduce migration blast radius
- they do not recompute business truth differently
- they are documented in the wave plan
- they are explicitly marked temporary
- they are removed no later than the next migration wave touching that area

Allowed temporary adapter behavior:
- mapping old consumer props to engine input/output
- backwards-compatible output shaping
- null fallback shaping for untouched UI

Forbidden temporary adapter behavior:
- redefining formulas
- translating thresholds into different business outcomes
- adding screen-specific interpretation layers
- recomputing engine-owned values “for convenience”

## 17.7 Deletion rules during migration

For every migrated area, classify legacy logic into one of three states:

### Replace and delete now
Use when the migrated consumer is the last remaining owner or consumer.

### Keep one-wave adapter only
Use when another active consumer still depends on the old shape, but the truth has already moved to engine ownership.

### Keep temporarily because not yet migrated
Use only when a downstream feature still legitimately depends on the old implementation and that area is not yet in scope.

Anything not fitting these categories must be treated as accidental dead code and audited.

## 17.8 Cleanup checkpoints per wave

### After physiology/targets wave
Audit for:
- duplicate BMR logic
- duplicate TDEE logic
- duplicate recommended calorie logic
- duplicate protein logic
- target-weight-based default protein logic

### After behavior wave
Audit for:
- ambiguous consistency helpers
- duplicate logging coverage helpers
- duplicate adherence helpers
- card-level derived scoring

### After adaptive wave
Audit for:
- feature-level alignment severity rules
- feature-level confidence labels
- feature-level recommendation triggers
- raw-weight trend heuristics

### After insights migration
Audit for:
- duplicated bucket builders
- duplicate rolling average logic
- duplicate score interpretations
- chart-level business calculations

### Final hardening wave
Audit entire repo for:
- remaining formula drift
- cross-feature imports that violate ownership
- dead files
- dead functions
- dead imports
- boundary leaks

## 17.9 Boundary rules during migration

### Engine may import
- governance
- normalization
- domain helpers that are purely normalization/date-safe utilities

### Features may import
- engine orchestrator
- engine selectors or presentation-ready output
- thin adapters

### Features may not own
- physiology formulas
- recommendation formulas
- alignment formulas
- adaptive scoring formulas
- confidence thresholds
- recommendation trigger logic

### Domain may keep
- input validation
- normalization
- date utilities
- persistence-safe guards

### Domain may not keep long-term
- duplicate business derivation once migrated into engine ownership

## 17.10 Repo cleanup definition of done

The repo is not considered fully migrated until:

- no screen computes engine-owned business values independently
- temporary adapters are removed or explicitly limited to presentation shaping only
- legacy duplicate helpers are deleted
- dead functions and dead imports in touched scope are removed
- touched areas do not introduce new console or accessibility noise
- docs reflect actual architecture

---

# 18. Implementation Waves

## 18.1 Wave 1 — Engine shell
Create:
- engine structure
- contracts
- governance
- orchestrator stub
- placeholder modules
- tests for shape and imports

No consumer changes.

## 18.2 Wave 2 — Physiology + targets + behavior core
Implement:
- BMR
- TDEE
- recommended targets
- active target passthrough
- alignment
- logging coverage
- calorie consistency
- adherence against active target

Minimal consumer wiring only where necessary to eliminate duplicate shared formulas.

Cleanup checkpoint required after this wave.

## 18.3 Wave 3 — Projection/simulator absorption
Move simulation dependencies to consume engine physiology and targets. Projection-specific scenario logic may remain isolated, but private competing formulas must be removed.

Cleanup checkpoint required after this wave.

## 18.4 Wave 4 — Behavior completion
Move remaining day-series analytics, buckets, averages, and duplicated helpers into engine behavior/progress ownership.

## 18.5 Wave 5 — Adaptive scoring and recommendations
Implement:
- viability
- weight trend
- aggressiveness
- distribution quality
- confidence
- sustainability
- recommendation trigger logic
- suggested adjustment packaging

## 18.6 Wave 6 — Screen migration completion
Migrate:
- dashboard/today
- onboarding
- profile
- insights
- shared selectors/cards

Each touched screen must become a consumer only.

## 18.7 Wave 7 — Cleanup and hardening
Delete dead code, enforce import boundaries, remove duplicate truths, update docs, and confirm tests.

---

# 19. Acceptance Criteria

This master plan is not complete unless all of the following are true.

## 19.1 Engine truth
- physiology is engine-owned
- targets use recommended/active/alignment split
- protein uses current weight
- protein is not a balancing macro
- fat is bounded
- carbs are remainder with deterministic carb-control handling
- final kcal matches rounded macros

## 19.2 Behavior truth
- logging coverage and calorie consistency are separate
- missing days reduce coverage but become null for consistency
- adherence uses active target

## 19.3 Adaptive truth
- adaptive evaluates active target
- viability gate exists
- weight trend uses rolling averages
- confidence is score-based
- sustainability is weighted and deterministic
- recommendation triggers are engine-owned and non-destructive

## 19.4 Migration truth
- screen migration order is controlled
- no half-migrated duplicate truth remains in touched scope
- temporary adapters are time-boxed
- cleanup checkpoints are executed
- final repo hardening removes dead duplication

## 19.5 Architecture truth
- no feature recomputes engine-owned values after migration
- governance owns thresholds
- domain retains validation/normalization, not long-term duplicated business logic
- screens render and format, not derive

---

# 20. Final Locked Decisions

The following are now locked:

- `targets.recommended`
- `targets.active`
- `targets.alignment`
- protein anchored to current body weight by default
- protein is not a balancing macro
- fat is a bounded balancing lever
- carbs are remainder with deterministic soft control
- final target kcal reconciles with rounded macros
- logging coverage and calorie consistency are separate
- missing logging days produce coverage penalty but consistency null
- adherence compares actual intake versus active target
- alignment scoring is deterministic and weighted
- weight trend uses rolling average windows
- adaptive evaluates the chosen operational target
- adaptive uses recommended and alignment as reference context
- adaptive passes through a viability gate
- confidence is score-based
- sustainability is weighted
- recommendation triggers are deterministic and non-destructive
- screen migration must follow engine ownership transfer
- repo cleanup is part of the migration, not an optional ending

---

# 21. Final Principle

> The engine does not only calculate numbers.  
> It defines how fitmacros thinks, how screens must consume that thinking, and how the repo must stop carrying duplicate truths.

End of document.
