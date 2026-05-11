# Burned Calorie Estimator — Brain Handoff

## Status

This document is the source of truth for the Today hero `Burned` value.

The estimator is now implemented in the engine brain/domain layer through:

- `src/core/engine/presentation/presentation.js`
- exported as `buildEngineDashboardBurnEstimate`
- consumed by `src/features/dashboard/lib/dashboardViewModel.js`

The UI must not implement BMR, TDEE, TEF, active-window, or time-of-day burn logic.

## Product meaning

`Burned` means:

> estimated calories burned so far today

It does not mean:

- full-day TDEE
- wearable-tracked burn
- exercise-only burn
- exact physiological burn
- a simple elapsed-day fraction of TDEE

The value is a deterministic, population-average estimate designed for the Today screen. It should feel intelligent, stable, explainable, and consistent with the rest of the fitmacros brain.

## Architecture rule

The estimator belongs in the brain/domain layer.

Allowed:

- `src/core/engine/presentation/presentation.js`
- tests in `src/core/engine/presentation/presentation.test.js`
- view-model consumption in `src/features/dashboard/lib/dashboardViewModel.js`

Not allowed:

- implementing burn math inside React components
- adding BMR/TDEE/TEF logic to `TodaySummaryHeroCard.jsx`
- adding time-of-day burn curves inside CSS or UI files
- using local screen-specific hacks to override the brain result

The Today UI should only receive a prepared number such as:

```js
burnedCalories: burnEstimate.estimatedBurnedCalories
```

## Approved estimator formula

The estimator decomposes daily TDEE into three pools:

```text
estimatedBurnedCalories =
  restingBurnEstimate
  + activityBurnEstimate
  + tefBurnEstimate
```

The output is rounded to whole kcal and clamped to the resolved full-day TDEE.

```text
0 <= estimatedBurnedCalories <= tdee
```

## Inputs

Primary inputs:

- `physiology.bmr`
- `physiology.tdee`
- `target.bmr`
- `target.tdee`
- `target.kcal`
- `now`

Input priority:

1. Prefer `physiology.bmr` and `physiology.tdee`.
2. Fall back to `target.bmr` and `target.tdee`.
3. Fall back to `target.kcal` as an approximate TDEE only when no TDEE exists.
4. If BMR is missing but TDEE exists, estimate BMR as `70%` of TDEE.
5. If TDEE is lower than BMR, clamp TDEE upward to BMR so non-resting burn does not become negative.

## Pool calculation

```text
bmr = resolved BMR

tdee = max(resolved TDEE, bmr)

nonRestingPool = max(tdee - bmr, 0)

tefPool = min(tdee * 0.10, nonRestingPool * 0.35)

activityPool = nonRestingPool - tefPool
```

Notes:

- `bmr` is the daily resting pool.
- `tefPool` is a conservative thermic-effect allowance.
- `activityPool` is the remaining lifestyle/activity/NEAT pool.
- TEF is capped to avoid consuming too much of the non-resting pool for low-activity users.

## Resting burn curve

Resting burn is not a flat `BMR / 24` distribution.

The model uses a normalized sleep/wake weighting curve:

```text
00:00-06:00 sleep weight 0.85
06:00-23:00 awake weight 1.00
23:00-24:00 sleep weight 0.85
```

The weights affect the timing of accumulation only. The full-day resting total remains equal to BMR.

Implementation rule:

```text
restingBurnEstimate = bmr * weightedSleepWakeProgress(now)
```

## Activity curve

Activity burn is not distributed across the whole 24-hour day.

The model uses a population-average active-day curve:

```text
00:00  0%
06:00  0%
09:00  12%
18:00  78%
23:00  100%
24:00  100%
```

Implementation rule:

```text
activityBurnEstimate = activityPool * activityCurveProgress(now)
```

This creates:

- no activity accumulation during the assumed sleep window
- a slow morning ramp
- the largest accumulation across the active day
- completion near the end of the day

## TEF curve

TEF is included in the brain because it is part of total daily energy expenditure. It is not tied directly to logged food yet because that would make `Burned` jump when food is logged and could feel like the app rewards eating.

The current model uses a soft population-average meal curve:

```text
00:00  0%
07:00  0%
10:00  25%
12:00  25%
15:00  60%
18:00  60%
21:00  100%
24:00  100%
```

Implementation rule:

```text
tefBurnEstimate = tefPool * tefCurveProgress(now)
```

Future personalization can use actual food timing after quick log and logging behavior are mature.

## Current implementation output

`buildEngineDashboardBurnEstimate` returns:

```js
{
  estimatedBurnedCalories,
  activeBurnEstimate,
  dailyBurnEstimate,
  dailyActiveBurnEstimate,
  restingBurnEstimate,
  activityBurnEstimate,
  tefBurnEstimate,
  restingPool,
  activityPool,
  tefPool,
  nonRestingPool,
  minutesElapsed,
  restingProgress,
  activityProgress,
  tefProgress,
  bmr,
  tdee,
}
```

Compatibility notes:

- `activeBurnEstimate` currently aliases `estimatedBurnedCalories` for older dashboard consumers.
- `dailyActiveBurnEstimate` now represents the activity pool only, not the total daily burned value.
- New consumers should prefer `estimatedBurnedCalories`.

## Example

Input:

```text
BMR: 1600 kcal
TDEE: 2400 kcal
Time: 12:00
```

Pools:

```text
nonRestingPool = 800
tefPool = 240
activityPool = 560
```

At 12:00:

```text
restingBurnEstimate ≈ 774
activityBurnEstimate ≈ 190
tefBurnEstimate = 60
estimatedBurnedCalories ≈ 1025
```

This is intentionally higher than an activity-only estimate and lower than full-day TDEE.

## Required tests

The estimator must be covered by deterministic tests using fixed times.

Required coverage:

- noon estimate decomposes into resting, activity, and TEF pools
- end-of-day estimate approaches TDEE without exceeding it
- missing physiology uses conservative target-based fallback
- dashboard view model consumes `estimatedBurnedCalories`
- TDEE lower than BMR does not create negative non-resting burn
- invalid or missing inputs do not crash

## Non-goals

Do not implement these in this phase:

- wearable integration
- exercise-specific calorie adjustment
- food-log-timed TEF jumps
- personalized wake/sleep schedule
- machine learning personalization
- changing macro targets based on burned-so-far
- changing guidance TDEE-gap logic unless specifically requested

## Future personalization path

Later versions may personalize the curves using:

- usual wake/sleep time
- first/last meal logging time
- workout timing
- weekday/weekend pattern
- wearable calorie burn
- observed weight trend vs intake adherence

Until then, the estimator remains a deterministic population-average model.

## Handoff rule for next AI

Before modifying this estimator, verify the current implementation in code first. Do not replace it with a flat `TDEE × elapsed day percentage` model, and do not move the logic into the Today UI.
