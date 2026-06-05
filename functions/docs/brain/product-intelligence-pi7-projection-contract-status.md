# Product Intelligence PI7 — Projection path contract and influence model status

**Date:** 2026-06-02  
**Scope:** Projection Simulator / deterministic brain hardening  
**Source of truth:** `fitmacros-beta.zip` plus the approved implementation in this session

## Summary

PI7 completes the next safe Projection Simulator hardening step after the beta repository audit. The work focuses on the simulator/brain gaps only: path comparison data, report/PDF visibility, final influence controls, named constants, and targeted tests.

This is not a broad redesign and not a rewrite. Existing Baseline, Sustainable, and Adaptive path behavior is preserved and made more explicit through a first-class comparison contract.

## Implemented

### Projection path comparison contract

The engine now exposes a deterministic path comparison for:

- `baseline`
- `sustainable`
- `adaptive`

Each path includes:

- `id`
- `label`
- `description`
- `tone`
- `chartKey`
- `endingWeight`
- `gapToTarget`
- `averageIntake`
- `averageBalance`
- `averageWeeklyChange`
- `feasibility`
- `weeksToGoal`
- `targetLikelyReached`

This contract is available from the Projection core output and report/PDF document models.

### Report and PDF comparison

The in-app detailed report now includes a Path comparison section after the input/reference section. The PDF export mirrors that comparison section so the report explains the projection data rather than only showing the Adaptive path.

The report comparison is intentionally numeric and coach-readable:

- ending weight
- gap to target
- average intake
- average balance
- weekly change
- feasibility

### Final influence model

The user-facing simulator influence controls now use:

- Execution
- Calorie Bias
- Activity Bias
- Protein Bias
- Recovery Quality

Practical bias ranges are centralized as named constants:

- Calorie Bias: `-25%` to `+25%`
- Activity Bias: `-25%` to `+25%`
- Protein Bias: `-25%` to `+25%`
- Recovery Quality: `0%` to `100%`

Recovery Quality is displayed through four labels:

- Poor
- Limited
- Solid
- Strong

### Migration compatibility

The implementation preserves compatibility with existing legacy fields:

- `consistency` remains an alias for Execution.
- `proteinAdherence` remains an alias for Protein Bias support.
- `realistic`, `best`, and `worst` path aliases remain internally for compatibility while user-facing output uses Adaptive, Sustainable, and Baseline.

## Architecture notes

The implementation keeps the change inside the Projection/engine boundary:

- Core model assumptions live in `src/core/engine/projection/projectionConstants.js`.
- Projection calculations and report models remain engine-owned.
- UI controls remain in the Projection feature layer.
- PDF rendering remains in the Projection report export module.

No Firebase schema, persistence, routing, onboarding, food logging, billing, ads, or analytics behavior was changed.

## Validation performed

Passed:

- Targeted Projection/report tests: 5 files / 28 tests
- Targeted Projection ESLint
- `npm run build`
- `npm run lint:typography`
- `npm run lint:typography:contrast`
- `npm run readiness:style-ownership`
- `node ./scripts/check-generated-artifacts.mjs`

Timed out in this environment:

- Full `npm run lint`
- Full `npm run test`

Targeted alternatives for the touched Projection areas passed.

## Remaining future work

PI7 does not finish every long-term coaching-intelligence idea. The next safe steps are:

1. Split `projectionCore.js` into smaller focused modules once the new contract is accepted.
2. Add more recommendation candidates to the deterministic brain using existing evidence signals.
3. Consider using weight logs and program phases more directly in Projection scenarios.
4. Avoid persisting simulator reports/scenarios until the path and influence contract has been stable across a release cycle.


## Follow-up UI and wording correction — 2026-06-02

A small follow-up pass tightened the accepted Projection contract without changing the core simulator math.

### Implemented in the follow-up

- Projection Influences now use the shared `RangeSlider` compact density so the slider rows are shorter, stable, and still touch-friendly.
- Slider values use tabular fixed-width formatting to reduce visible layout movement while dragging.
- Recovery Quality is shown as a percentage-only value in the slider and report/PDF reference fields. The engine can still classify recovery internally for scenario wording and guard rails.
- Projection outlook wording now treats tiny target gaps as effectively very close instead of printing a rounded zero-gap phrase.
- Weekly path left/right report indicators are vertically centered by preventing the shared pulse transform from overriding the report placement.
- The More overlay Accent rail supports mouse drag and wheel/trackpad horizontal scrolling on desktop/laptop while keeping the existing compact three-swatch UI.

### Not changed

- No projection formulas or path engine behavior were redesigned.
- No Firebase schema, auth, billing, ads, analytics, onboarding, food logging, or routing behavior changed.


## Follow-up gain-path and slider interaction correction — 2026-06-02

A second focused follow-up corrected two issues found during manual surplus-scenario testing.

### Implemented

- Adaptive gain planning now has a stronger practical weekly gain ceiling than Sustainable, so assertive gain timelines do not collapse both paths onto the same result.
- Sustainable remains intentionally conservative and may miss aggressive surplus timelines by design.
- A regression test now covers a 63 kg to 70 kg, 12-week gain scenario where Adaptive reaches the target while Sustainable remains slower.
- Projection Influence sliders now use release-commit behavior: the thumb/value move immediately, but the heavier Projection recalculation commits after release. This removes the visible jumpiness caused by chart and outlook text recalculating on every drag tick.
- The Influences section uses a two-column slider grid on larger screens and returns to one column on smaller/mobile viewports.

### Not changed

- No Firebase schema, auth, billing, ads, analytics, onboarding, food logging, routing, or persistence behavior changed.
- No broad simulator rewrite was performed.

## Follow-up report/PDF parity and final logic audit — 2026-06-02

A third focused follow-up addressed report readability, information parity, and a More menu Accent selection regression without changing the approved simulator math.

### Implemented

- Projection report body copy, labels, descriptions, and helper text now use stronger guidance-style contrast instead of muted helper text in dense report sections.
- Highlighted report elements now use border-only emphasis rather than tinted blue/green/red backgrounds.
- PDF export styling mirrors the border-only emphasis and stronger text contrast used in the in-app report.
- Projection inputs now expose the same Profile information in the report and PDF: Birth Date, Current Weight, Target Weight, Goal, Age, Height, BMR, TDEE, and Activity.
- The detailed report sheet now uses the shared down-arrow scroll indicator when more content is available below the current viewport.
- The More menu Accent rail keeps desktop drag/wheel scrolling, but normal click selection is no longer suppressed by tiny pointer movement.
- The shared RangeSlider no longer applies a glow shadow to slider thumbs.

### Final logic audit notes

- User-facing Projection paths remain Baseline, Sustainable, Adaptive, and Target line.
- Legacy realistic/best/worst aliases remain compatibility-only and are not reintroduced as user-facing path labels.
- Baseline still runs the entered setup without target-seeking weekly correction.
- Sustainable remains the gentler target-focused route.
- Adaptive remains the strongest practical target-seeking route and remains separated from Sustainable in the 63 kg to 70 kg, 12-week regression scenario.
- The influence model remains Execution, Calorie Bias, Activity Bias, Protein Bias, and Recovery Quality with practical bias ranges.
- No additional persistence or broad brain refactor was added in this pass.

### Not changed

- No Firebase schema, auth, billing, ads, analytics, onboarding, food logging, routing, or persistence behavior changed.
- No broad simulator rewrite was performed.


## Follow-up report semantic parity and adaptive macros — 2026-06-02

A fourth focused follow-up corrected remaining report/PDF semantic drift without changing the approved Projection math.

### Implemented

- Projection path feasibility pills now reuse `AnalysisStateChip` in the in-app report instead of a Projection-only pill style.
- Shared chip state mapping now recognizes Projection feasibility labels so Today, Insights, and Projection share status semantics.
- PDF feasibility pills use the same shared state mapping for equivalent status styling.
- Coach-view highlights in the PDF now preserve the same border-only emphasis used in the in-app report, including Projection outlook and Macro support.
- Report and PDF Birth Date values use the shared app display-date format.
- Dense report field labels returned to the muted meta color role while sentences/descriptions stay on the stronger guidance body color role.
- Adaptive macro targets are now paired with adaptive calorie intake in the report inputs, methodology copy, weekly path cards, and PDF weekly path table.
- Report pull-to-close feedback now moves only the top drag handle and snaps it back if the close threshold is not met.
- More menu Accent selection now commits on pointer release when the user did not drag, preserving desktop drag/wheel scrolling while making laptop clicks reliable.

### Final consistency notes

- The Projection path contract remains Baseline, Sustainable, Adaptive, and Target line.
- The influence model remains Execution, Calorie Bias, Activity Bias, Protein Bias, and Recovery Quality.
- Adaptive macro targets are derived deterministically from the active macro split and the adaptive intake value for the relevant average/week.
- No Firebase persistence, onboarding, food logging, billing, ads, analytics, or routing behavior changed.


## Follow-up P0 trust correction — 2026-06-02

This pass corrected remaining gaps found after manual report and macro review.

### Implemented

- Adaptive macro targets now use the fitmacros allocation order: protein first, fat second, carbs last.
- Protein is no longer reduced merely because adaptive calories decrease.
- Fat is protected at the user target or the product minimum, then remaining calories are assigned to carbs.
- If adaptive calories cannot support protected protein and fat, the macro result is marked constrained instead of silently lowering protein.
- Baseline is now documented and tested as fixed entered calories/macros with dynamic body-weight and TDEE response, not target-seeking correction.
- Projection report drag behavior now follows the shared composer pattern by resizing the sheet while dragging and snapping back below threshold.
- More menu Accent selection remains scrollable/draggable while allowing normal laptop clicks to select colors.
- The profile avatar edit ring uses the shared avatar editor styling with a lighter accent ring.

### Not changed

- No simulator path rewrite was performed.
- Sustainable and Adaptive retain the approved target-seeking roles.
- No Firebase schema, auth, billing, ads, analytics, onboarding, food logging, routing, or persistence behavior changed.


## Brand/Profile cleanup and report sheet anchoring — 2026-06-02

This follow-up stayed outside simulator math and focused on user-facing polish found during validation.

### Implemented

- Projection report and PDF section headings now use title case for main sections such as Projection Report, Projection Inputs, Path Comparison, Coach View, and Weekly Path.
- The PDF header now uses an inline fitmacros logo mark plus lowercase `fitmacros` instead of uppercase simulator branding.
- The browser favicon now uses a dark-background version of the approved fitmacros mark for better tab visibility.
- The Projection report sheet now uses fixed-bottom anchoring while height changes during drag, aligning the behavior with shared BottomComposer expectations.
- History date-level dropdown cards use the shared subtle surface instead of the darker local background.
- Profile picture editing now opens a shared BottomComposer with Take Photo, Choose Image, and 10 self-hosted fitmacros avatars.
- Selected/captured photos can be focus-adjusted before saving through the profile image optimizer square crop.

### Not changed

- No simulator logic or target-seeking behavior was changed.
- No Firebase rules, billing, ads, analytics, onboarding, food logging, routing, or full PWA implementation was changed.


## UI cleanup before PWA implementation — 2026-06-02

This follow-up stayed outside simulator math and focused on UI consistency raised during validation.

### Implemented

- Added a shared nested-card subtle surface mapping; this has since been folded into the canonical neutral background ladder.
- Aligned History date-level result cards and chart metric mini cards to the same shared subtle surface.
- Removed the additional dark fill from History hero gauge cards so the gauges are no longer wrapped in their own darker mini-card surface.
- Updated the Profile Picture composer to use a single circular option grid with reset, camera, image picker, and avatar choices sharing the same size and hover/focus accent border behavior.
- Replaced the previous fitmacros logo avatar tiles with 9 circular profile-style self-hosted avatar SVGs.
- Kept actual profile photo saving on the existing upload path; avatars remain local `/avatars/` paths and uploaded photos remain stored through the profile photo repo.

### Not changed

- No Projection logic, report modal drag behavior, Firebase rules, billing, ads, analytics, onboarding, food logging, routing, or full mobile/PWA implementation changed in this pass.

## Follow-up trust correction — weekly path consistency and weight-anchored adaptive protein — 2026-06-03

This focused follow-up addresses the trust issues found during manual Projection Report review before any live release.

### Implemented

- Weekly Path checkpoint rows now describe the completed interval that produced the displayed checkpoint weight. This prevents a final row from showing a previous-week loss while also showing a near-maintenance or positive balance for a future interval.
- Adaptive protein targets in weekly path/report output are now anchored to the checkpoint weight when the macro plan has a protein-per-kg value.
- The average/report adaptive macro target also receives a weight reference so the report no longer implies that starting-weight protein stays fixed through the whole projection.
- Sensitivity wording now reports meaningful horizon-weight differences when the weeks-to-goal value is unchanged but the projected end weight still moves.
- Methodology copy clarifies that weekly adaptive protein scales from the displayed checkpoint weight instead of being frozen at starting weight.
- Regression tests cover the final-row energy consistency issue and weight-anchored adaptive protein output.

### Not changed

- No Firebase schema, auth, billing, ads, analytics, onboarding, food logging, routing, PWA implementation, or persistence behavior changed.
- No visual redesign was performed.
- The path contract remains Baseline, Sustainable, Adaptive, and Target line.

## 2026-06-03 trust presentation update

The detailed Projection Report now exposes the Weekly Path as three separate model tables:

- Adaptive Path
- Sustainable Path
- Baseline Path

This avoids hiding the model layering behind one adaptive-only checkpoint list. Baseline keeps the entered macro plan fixed as the raw reference; Sustainable and Adaptive generate weight-aware weekly macro rows from each path's own intake and displayed checkpoint weight.

The report header was also corrected so the title remains centered independently from the PDF export action, and larger viewports now receive a taller report sheet so the overlay does not look artificially compressed.


## Follow-up presentation hardening — PDF weekly paths and protein explanation — 2026-06-03

- The PDF Weekly Path output now uses compact weekly path columns with protein, carbs, and fat split into separate numeric cells. This prevents Sustainable and Adaptive macro strings from wrapping awkwardly inside narrow PDF columns.
- Projection report protein copy now explains that high protein targets are weight-anchored in adaptive paths, protect satiety/recovery/lean-mass retention, and should not be treated as a direct scale-speed lever.
- Projection's in-app analysis list no longer imports the Today/Insights `EngineSmartInsightsList` surface directly. Projection owns its local analysis presentation so guidance surface boundaries stay clear.

### Not changed

- No simulator math or target-seeking calculations changed in this presentation pass.
