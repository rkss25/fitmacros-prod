# fitmacros Unified Redesign Status

## Purpose

This file tracks the current redesign status for fitmacros.

It should stay short, current, and practical. It should not become a historical archive. The purpose is to tell the next implementation pass what is approved, what is pending, what is risky, and what should happen next.


## Latest verified foundation status — 2026-05-06

The current approved authenticated redesign foundation is the existing Onboarding + Today implementation in the repository. Future passes must preserve this UI direction and must not roll it back to older dashboard, entries, or onboarding treatments.

Completed in this hardening pass:

- Authenticated typography is now defined as a separate app layer in shared tokens, derived from the approved Onboarding + Today values rather than from a new visual scale.
- Public typography and authenticated-app typography remain separate; public/marketing pages must not consume the authenticated screen roles unless a shared/base token is intended.
- Onboarding and Today CSS now consume shared authenticated typography roles where safe instead of repeating feature-local `font-size`, `font-weight`, `line-height`, and `letter-spacing` values.
- Static visual styling remains in CSS/tokens. JSX may pass dynamic runtime values such as progress, chart, macro, or category CSS variables, but must not own static typography/card/button decisions.
- The onboarding back icon behavior is consumed through the shared `IconButton` primitive so it can be reused by authenticated icon-only actions.
- Today meal-category grouping and current guidance consumption are protected redesign behavior and must not be rolled back to old `Logged foods` sections, old `GUIDANCE`/`ENTRIES` labels, collapsed guidance that hides the status/count metadata, collapsed guidance that exposes detail copy outside the expanded view, expanded guidance that repeats the header title as a detail row, or the old real-border icon button API. Shared icon buttons now separate background surface and optional accent highlight instead of using permanent borders or tone-based icon coloring.
- The shared `AdSlot` radius is decoupled from Today-specific tokens.
- Old unused dashboard presentation components were removed after import/search verification.

Still pending after this foundation pass:

- Redesign of remaining authenticated screens: Quick Log, History, Insights, Meals, Simulator, Profile, and More.
- A final visual regression pass in-browser/device once the next updated repo is applied.



## Latest verified shared action feedback correction — 2026-05-07 (delete result states + neutral toast + solid bottom nav)

### Status

Delivered as a focused shared-component refinement after visual review confirmed the idle delete-entry UI is correct but the async result states and toast treatment needed simplification.

### Current approved correction scope

- Today meal-entry delete actions keep `surface="always"` and `highlight="hover"` while idle: soft background visible by default, app-accent highlighter on hover/focus.
- While a delete action is genuinely loading, the minus icon transitions to the real spinner and the app-accent highlighter stays visible, but the button background does not switch to accent yet.
- Only after completion does the result surface change: success uses the app accent background with a check icon; failure uses the shared neon red background with an X icon.
- This loading/result sequence is opt-in through the shared async icon action path and is currently applied to Today food-entry delete actions only.
- Global toast notifications now use a neutral solid surface similar to the approved bottom nav. The full toast should not become green/red; only the compact status icon chip carries the accent success or neon red error color.
- Bottom nav uses a solid theme surface in both light and dark themes. Do not restore transparent/glass blur treatment because it makes light theme blurry.

### Risk notes

- This is a shared action-feedback, global toast presentation, and app chrome surface correction only.
- Do not change guidance engine, dashboard engine, macro calculation, auth, onboarding, public pages, or food logging business logic for this rule.

## Latest verified shared icon-button correction — 2026-05-06 (surface + accent hover highlighter controls)

### Status

Delivered as a small shared-component refinement after visual review rejected tone-based icon-button coloring and showed that real borders fight with the hover pill background.

### Current approved correction scope

- Shared `IconButton` no longer exposes or renders the old optional `showBorder`/`borderColor` treatment.
- Shared icon buttons should not use the rejected `tone` API for icon/action coloring.
- `surface` controls whether the soft background is `none`, `hover`, or `always`.
- `highlight` controls when the app-accent highlighter ring appears: `none`, `hover`, `active`, or `always`.
- The accent highlighter is opt-in and renders as a non-layout-shifting inset ring, not a real border.
- Today meal-entry delete actions use `surface="always"` so the soft background is visible by default and `highlight="hover"` so the app-accent highlighter appears only on hover/focus.
- Async icon actions pass the same shared `surface` and optional highlight controls through to `IconButton`. Loading/result feedback must stay opt-in: loading keeps the spinner plus highlighter without changing the background, success switches to the app-accent check state, and failure switches to the neon red X state only after completion.

### Risk notes

- This is a shared icon-button presentation/API refinement plus the directly related Today delete-entry usage.
- Do not restore `showBorder`/`borderColor` as the icon-button customization path. Use `surface` and opt-in `highlight` timing instead.
- Do not restore tone-based icon-button coloring for the Today delete action.
- No guidance engine, dashboard engine, macro calculation, logging behavior, auth, onboarding, public page, bottom nav, or delete behavior should be changed for this rule.

## Latest verified Today correction — 2026-05-06 (shared guidance chip + delete border color)

### Status

Delivered as a small follow-up correction after visual review of the approved Today guidance card and Today delete action alignment.

### Current approved correction scope

- The guidance title belongs in the card header only.
- Expanded Today guidance must render guidance detail descriptions only; it must not repeat the header title as the first expanded detail heading.
- Collapsed Today guidance still keeps the status pill, item counter, and title.
- Expanded detail rows must remain visible exactly once, and the item counter must continue to match the visible expanded rows.
- Superseded by the shared icon-button surface/highlight correction: Today meal-entry delete actions should now use an always-visible soft surface with an app-accent highlighter on hover/focus.

### Risk notes

- This is a Today presentation/test/docs correction only.
- No guidance engine, dashboard engine, macro calculation, logging, auth, onboarding, public page, bottom nav, or delete behavior should be changed for this rule.

## Latest verified Today correction — 2026-05-06 (guidance collapsed metadata)

### Status

Delivered as a small regression correction on top of the approved Today guidance card.

### Current approved correction scope

- Collapsed Today guidance must show the status pill, item counter, and guidance title.
- Collapsed Today guidance must not show the summary/detail description, duplicated first detail item, or expanded body text.
- Expanded Today guidance must show all guidance detail text exactly once, including the summary detail when present.
- Expanded Today guidance must not repeat the header title as an expanded detail heading.
- The item counter must match the visible expanded guidance detail rows.

### Risk notes

- This is a Today guidance presentation/test/docs correction only.
- No guidance engine, dashboard engine, macro calculation, logging, auth, onboarding, public page, or nav behavior should be changed for this rule.

## Current redesign direction

The approved direction is a unified app-wide design system.

The visual language must be owned by universal tokens, shared primitives, and shared components. Individual screens may use dedicated CSS only for local layout and composition.

Onboarding was the first redesigned area, but onboarding must not own the theme.

## Active documentation source

The active redesign documentation is:

```text
docs/redesign/requirements.md
docs/redesign/implementation-plan.md
docs/redesign/status.md
```

Older docs should not be treated as active redesign direction if they conflict with this folder.

The repository code remains the implementation source of truth. Always verify the actual code before making changes.

## Approved design-system rules

Completed/approved rules:

- Universal styling must not be owned by onboarding or any individual screen.
- App background belongs to universal theme/app layout ownership.
- Brand accent/green system belongs to universal tokens.
- Typography should be shared and not redefined per screen.
- Icons should use shared treatment and semantic icon choices.
- Loaders should use shared primitives/tokens.
- Reusable cards, mini cards, buttons, state components, and section headers should be shared where practical.
- Dedicated screen CSS is allowed only for local composition/layout.
- Future redesign is screen-by-screen and may use user-provided sample/reference images.
- Business logic must not be changed during visual redesign unless explicitly requested.

## Current known completed work

The following work is considered completed or approved based on the current redesign direction:

- Onboarding visual redesign is approved visually.
- Onboarding should consume the universal design language rather than own it.
- The universal-token direction is approved.
- The dedicated-screen-CSS rule is approved.
- The redesign documentation should be simplified into this `docs/redesign` folder.

## Current pending work

Pending work:

1. Confirm the latest repository contains only the intended active redesign docs under `docs/redesign` after the user deletes old folders.
2. Verify universal token ownership in the actual current repo before the next implementation phase.
3. Audit shared app shell and shared primitives before redesigning more screens.
4. Begin the next implementation phase only after confirming the exact target screen/scope.
5. For each screen redesign, request/use sample images if the user provides them.

## Current phase status

### Phase 0 — Redesign foundation

Status: Completed for the approved Onboarding + Today foundation checkpoint.

Approved direction:

- migrate reusable visual styling into universal theme ownership
- remove screen-owned theme language
- simplify docs into `docs/redesign`

Verified in the latest foundation checkpoint:

- universal/shared tokens exist and are consumed by the approved Onboarding + Today foundation
- active authenticated typography ownership no longer lives primarily in onboarding-owned theme values
- app shell and content-frame static styling now live in shared CSS modules rather than JSX style objects
- shared loader ownership remains separate from screen-specific styling
- docs folder has been simplified into the active `docs/redesign` source

### Phase 1 — Shared authenticated app shell and primitives

Status: Started / incremental.

Next likely implementation phase.

Completed in the first shared-shell cleanup:

- app shell static layout/background/text styling moved from JSX into `AppShell.module.css`
- content frame static scroll/container styling moved from JSX into `ContentFrame.module.css`
- shared `IconButton` static visual styling moved into `IconButton.module.css` while JSX keeps behavior/ARIA/runtime CSS variables

Remaining expected focus:

- shared cards/surfaces
- shared section headers
- shared icon badges
- shared empty/loading/error states
- broader shared button/action cleanup outside the icon-only primitive

Do not begin screen-specific redesign before shared primitives are reviewed.

### Phase 2 — Today screen

Status: Today focused redesign pass delivered through hero, guidance, and meal-category logs.

The user explicitly requested this Today pass. Continue to treat later app screens as pending until requested.



Current approved Today first-pass scope:

- scrollable content-owned top nav with profile / fitmacros / notification
- floating fixed bottom nav with solid theme surface, no translucent blur treatment
- no green active tile behind bottom-nav icons
- Today hero card aligned to the reference layout
- hero includes date, eaten, calorie-left ring, burned estimate, and protein/carbs/fat rings
- old macro split card removed from the first Today layout pass
- guidance and logged-food representation will be reviewed separately after this layout pass



Latest focused correction — 2026-05-06:

- Today guidance still keeps the approved collapsed metadata: status pill, item counter, and title only.
- The guidance status pill now reuses the shared analysis state chip color mapping without a visible border, so On Track, Over, Open, and Closed states keep their distinct treatment.
- Expanded guidance remains detail-description-only and must not repeat the header title or duplicate any detail row.
- Today meal-entry delete buttons keep their outline for alignment, with the border color tied to the icon color instead of the accent color.

### Phase 3 — Quick Log

Status: Pending.

High-risk because it is close to core logging behavior.

### Phase 4 — History

Status: Pending.

### Phase 5 — Insights

Status: Pending.

High-risk because it is close to analytics and derived calculations.

### Phase 6 — More/Profile/Settings

Status: Pending.

Risk depends on proximity to profile persistence and auth behavior.

### Phase 7 — Simulator

Status: Pending.

High-risk because it is close to calculation/projection logic.

### Phase 8 — Meals/Food UI

Status: Pending.

High-risk because it is close to food logging behavior.

### Phase 9 — Public pages

Status: Pending.

Should be handled separately from authenticated app redesign unless explicitly combined by the user.

### Phase 10 — Final design-system audit

Status: Pending.

Should happen after major screen redesign phases.

## Risky areas to avoid during visual redesign

Do not touch unless explicitly requested:

- onboarding save flow
- onboarding routing
- onboarding auto-log behavior
- authentication logic
- Firebase repositories
- Firestore rules
- macro calculation logic
- projection logic
- dashboard business logic
- quick log business logic
- history query/data logic
- insights analytics logic
- simulator calculation logic
- billing logic
- ads logic
- analytics instrumentation

If visual markup is close to these areas, make the smallest possible styling/composition change and avoid moving logic.

## Current decision on screen CSS

Dedicated CSS modules per screen are acceptable.

However, screen CSS may only own local composition such as:

- layout grids
- spacing between screen sections
- responsive placement
- chart wrapper layout
- local structural arrangements

Screen CSS must not own reusable design language such as:

- colors
- gradients
- typography
- app background
- card treatment
- button treatment
- icon badges
- loaders
- focus/selected/progress states

## Required validation for next implementation

Run where available:

```bash
npm run test
npm run lint
npm run build
node ./scripts/check-generated-artifacts.mjs
node ./scripts/check-style-ownership.mjs
node ./scripts/check-typography-guardrails.mjs
node ./scripts/check-typography-contrast.mjs
```

Also check:

- changed screens on mobile and desktop
- no new console warnings in touched scope
- no new accessibility warnings in touched scope
- no accidental business logic changes
- no duplicated hardcoded colors or gradients
- no screen-owned theme values

## Next recommended action

Before starting the next authenticated screen redesign, the next safe action is:

1. Apply the latest cleanup package and rerun `npm run test`, `npm run lint`, and `npm run build`.
2. Confirm the Today guidance protection test passes with collapsed guidance showing status pill + item counter + title only, and expanded guidance showing all detail lines exactly once.
3. If validation passes, proceed to one next authenticated screen only, preferably Quick Log, using the approved Onboarding + Today foundation.
4. Keep the next redesign shared-component-first and avoid business/domain logic changes.

Do not start a broad multi-screen redesign until the next single-screen pass is reviewed.

## Latest verified Today pass — 2026-05-05

Implemented scope:

- Confirmed authenticated top navigation already lives inside `ContentFrame`, scrolls with content, and uses profile / fitmacros / notification layout.
- Refined top navigation icon buttons to a neutral circular treatment with no green hover background.
- Confirmed bottom navigation is fixed and floating, then tightened its translucent pill sizing and active icon/text-only state.
- Rebuilt `TodaySummaryHeroCard` as one dominant responsive hero card with centered date, eaten metric, kcal-left ring, burned estimate, and protein/carbs/fat rings.
- Removed the Recharts dependency from the Today hero ring rendering and replaced it with responsive SVG rings controlled by CSS sizing.
- Replaced the old `EngineSmartInsightsList` Today usage with `TodayGuidanceCard`, a feature-level expandable daily coach card consuming the existing engine guidance output.
- Replaced the generic dashboard entries section on Today with meal-category log cards for Breakfast, Lunch, Dinner, and Snack.
- Added dashboard view-model grouping for meal categories and totals so the Today JSX remains presentation-composition only.
- Preserved existing visible log rows, auto-log indicators, sort toggle, collapse toggle, and delete action behavior.

Still pending outside this pass:

- Full Quick Log redesign.
- History, Insights, More/Profile/Settings, Simulator, Meals/Food Library redesign.
- A cross-screen audit after additional screen redesign phases.

Risk notes:

- No auth, onboarding, loader, billing, Firebase, public page, target, macro calculation, or logging write behavior was changed.
- Unknown legacy meal categories are presentation-fallbacked into the Snack card so older logs do not disappear from Today.


## Latest verified Today refinement — 2026-05-05

### Status

Delivered as an incremental refinement on top of the approved Today redesign pass.

### Verified current code before refinement

- The uploaded repository already contained the Today hero, daily coach card, floating bottom nav, meal-category grouping, and dashboard view-model meal totals from the previous pass.
- The remaining issues were presentation-level: calorie color did not fully follow the existing metric token system, Today cards had mixed border/radius treatments, logged foods still became two columns on desktop, display icons were wrapped in bordered/background containers, and top-nav profile still used avatar/initial logic instead of the requested Lucide user icon.
- Existing daily log grouping, sort/collapse, delete behavior, and Quick Log navigation were preserved.

### Current approved Today refinement scope

- Calories/kcal use `--macro-kcal`; protein uses `--macro-protein`; carbs use `--macro-carbs`; fat uses `--macro-fat`.
- Today hero, guidance, and meal-category cards use the same medium radius and no visible card border in the touched Today scope.
- Logged foods render as one vertical meal-category stack across desktop and mobile.
- Meal display icons are larger/bolder Lucide icons with semantic colors and no icon background or border.
- The authenticated top-nav profile action uses a Lucide `UserRound` icon.
- Shared `IconButton` behavior now matches the onboarding back-button direction: transparent by default, neutral hover/press treatment, no green hover background, and green only for active/meaningful state.

### Still pending / risky to avoid

- Food row internals remain shared `FoodEntryRow` behavior and were not redesigned in this refinement.
- Real activity tracking is still not implemented; Today burned calories remain the existing read-only presentation estimate.
- Broader shared card/radius token cleanup should wait for a dedicated shared-primitives pass, not be mixed into Today refinements.

## Latest verified Today refinement — 2026-05-05 (guidance + meal-card polish)

### Status

Delivered as a small follow-up refinement on top of the approved Today redesign work.

### Verified current code before refinement

- The uploaded repository already contained the redesigned Today hero, daily coach card, floating bottom nav, Lucide top-nav user icon, and meal-category cards.
- Remaining issues were presentation-level only: guidance still showed `Today's nudge`, used a circular expand icon, and kept the tone badge separated from the main kicker; meal cards still exposed old log controls and add buttons; meal-entry rows still left unused horizontal space and had low-contrast row surfaces.

### Current approved refinement scope

- Guidance now shows the real tone/status label in the top-left slot, such as `On track`.
- Positive guidance state no longer uses a bordered badge.
- Guidance icon is upper-left aligned and the expand affordance is now `See more...` / `See less...` in the upper-right area.
- Today no longer shows the old `Logged foods` header/count or global sort/hide controls.
- Today meal entries are always sorted newest-first.
- Each meal card now owns its own collapse/expand toggle.
- Today food rows no longer repeat category/serving metadata inside grouped meal cards.
- Today meal-entry rows now use more of the horizontal card width and a more visible row surface.
- Hero, guidance, and meal cards now consume the same shared Today radius token.
- Meal-category icons now use distinct category colors instead of macro/calorie colors.

### Still pending / risky to avoid

- Broader `FoodEntryRow` redesign outside Today should be handled in a dedicated shared-row pass, not mixed further into Today refinements.
- Real activity tracking is still not implemented; Today burned calories remain the existing read-only presentation estimate.

## Latest verified Today refinement — 2026-05-05 (guidance toggle + divider rows)

### Status

Delivered as another small refinement pass on the approved Today redesign work.

### Verified current code before refinement

- Guidance already used the `On Track` status label and upper-left icon treatment.
- The remaining issues were visual polish only: the text-based expand/collapse control felt out of place next to meal-card controls, the guidance summary line did not use the available width well, meal-entry row background was still too subtle, and shared icon-button hover surfaces were hard to notice inside cards.

### Current approved refinement scope

- Guidance now uses the same chevron-style shared icon button as the meal cards and keeps it in the upper-right area.
- Guidance header layout now gives the summary line more natural horizontal space.
- Today meal rows no longer use a filled row background; they now use divider-based separation.
- Meal cards now have a full divider under the header and indented dividers between entries.
- Shared icon-button hover and pressed surfaces are intentionally more visible in both inside-card and outside-card contexts.

### Still pending / risky to avoid

- Broader `FoodEntryRow` redesign outside Today should still be handled in a dedicated shared-row pass.
- Real activity tracking is still not implemented; Today burned calories remain the existing read-only presentation estimate.

## Latest verified Today refinement — 2026-05-05 (alignment + light nav polish)

### Status

Delivered as a small alignment and surface-contrast refinement on top of the approved Today redesign.

### Current approved refinement scope

- Food-entry rows inside each meal category now share the same left alignment.
- Indented dividers remain between food entries without moving the row content.
- Guidance title and expanded detail rows use the same left alignment rhythm as the food-entry content.
- Guidance keeps the shared chevron expand/collapse control in the upper-right.
- Today guidance status pills are borderless for all states, not only `On Track`.
- Bottom nav is less faded in light mode while retaining the approved dark-mode feel.

### Risk notes

- This was presentation-only for Today and bottom nav surface treatment.
- No logging, delete, grouping, macro, calorie, auth, route, loader, billing, analytics, or Firebase behavior changed.

## Latest verified Today refinement — 2026-05-05 (guidance de-dup + bordered food actions)

### Status

Delivered as a small follow-up polish pass on the approved Today redesign.

### Current approved refinement scope

- Collapsed guidance no longer shows the first summary/detail line outside the expanded view.
- Guidance only shows the chevron affordance when extra detail lines exist.
- Today meal rows now use darker boxed row surfaces again instead of the tighter divider-only treatment.
- Shared icon buttons now support optional borders.
- Today food-entry action buttons opt into the shared bordered style; latest approved behavior uses the icon color for the border, not the accent color.

### Risk notes

- This was limited to Today presentation and the shared icon-button primitive.
- No logging, delete flow, grouping, macro, calorie, auth, route, loader, or Firebase behavior changed.

## Latest verified Today refinement — 2026-05-05 (food-row spacing polish)

### Status

Delivered as a small spacing and food-row surface refinement.

### Current approved refinement scope

- Today food-entry rows now use a darker borderless background.
- Meal-card food rows have more breathing room.
- Today meal sections have slightly more vertical spacing.
- Food-entry action buttons use optional icon-colored borders so the outline aligns visually with the icon treatment.

### Risk notes

- This was limited to Today presentation and existing shared icon-button optional-border behavior.
- No logging, delete flow, grouping, macro, calorie, auth, route, loader, or Firebase behavior changed.

## Latest verified Today refinement — 2026-05-05 (food-row metadata + action inset)

### Status

Delivered as a small Today food-row presentation refinement.

### Current approved refinement scope

- Today food-entry rows no longer show date/time metadata.
- Meal-card food-entry divider line is removed.
- The delete action button has a larger inset so it no longer hugs the card edge.
- The action button keeps the shared optional border, and the border should follow the icon color rather than the app accent color.

### Risk notes

- Shared `FoodEntryRow` defaults remain unchanged for other screens.
- No data, logging, deletion, macro, calorie, auth, route, loader, or Firebase behavior changed.

## Latest verified Today refinement — 2026-05-05 (guidance hierarchy + row radius)

### Status

Delivered as a small visual hierarchy and radius-alignment refinement on top of the approved Today redesign.

### Current approved refinement scope

- Guidance status row now contains the state label and a matching borderless item-count pill.
- Guidance title now sits directly under the status row, followed by the description.
- Expanded guidance detail continues to exclude the already-visible summary line.
- Today food-entry row corners now use the same Today radius token as the surrounding cards.

### Risk notes

- This was presentation-only.
- No logging, grouping, delete flow, macro, calorie, auth, loader, route, or Firebase behavior changed.

## Latest verified Today refinement — 2026-05-05 (icon sizing + collapsed guidance)

### Status

Delivered as a small refinement on top of the approved Today redesign.

### Current approved refinement scope

- Shared icon-only buttons now use a 38x38 baseline touch target with an 18px icon.
- Today guidance and meal-card chevron controls use the same 38x38 sizing.
- Collapsed guidance shows status/count and title only; the description appears in expanded details.
- Today food-entry rows now use the same radius token as the surrounding Today cards.

### Risk notes

- This was limited to shared icon-button sizing and Today presentation.
- No logging, delete flow, grouping, macro, calorie, auth, route, loader, or Firebase behavior changed.

## Latest verified Today refinement — 2026-05-05 (icon sizing + guidance collapse + nav glass)

### Status

Delivered as a small follow-up polish pass on the approved Today redesign.

### Current approved refinement scope

- Shared compact icon buttons use a 38x38 touch target with an 18px icon baseline.
- Collapsed guidance shows only the status/count row and title.
- Guidance details use the available card width when expanded.
- Light-mode bottom nav now has a clearer glass surface while dark mode keeps the previous approved feel.

### Risk notes

- This was limited to Today guidance presentation and bottom-nav visual styling.
- No logging, delete flow, grouping, macro, calorie, auth, route, loader, or Firebase behavior changed.

## Latest verified Today refinement — 2026-05-05 (icon sizing + light glass nav)

### Status

Delivered as a small polish pass on top of the approved Today redesign work.

### Current approved refinement scope

- Shared icon buttons use a consistent 38x38 touch target with an 18px Lucide icon baseline.
- Today meal collapse and delete action controls now align with the shared size standard.
- Collapsed guidance shows status/count plus title only; the first description is not repeated in the expanded body.
- Light-mode bottom nav now has stronger glass treatment and a less faded active accent.
- Dark-mode bottom nav styling remains preserved.

### Risk notes

- This pass touched only Today presentation, shared icon sizing usage, bottom-nav styling, and light-theme nav tokens.
- No logging, delete flow, grouping, macro, calorie, auth, route, loader, or Firebase behavior changed.

## Latest verified bottom-nav refinement — 2026-05-06

### Status

Delivered as a small bottom-navigation visual experiment.

### Current approved refinement scope

- The bottom-nav container is back to a neutral translucent glass surface.
- The active item now uses an accent-filled pill instead of accent-only icon/text.
- The active icon and label use the accent contrast color so the app does not feel washed out or green-tinted in light mode.

### Risk notes

- Styling-only change.
- No routing, auth, onboarding, loader, Firebase, billing, analytics, ads, or Today business logic changed.

## Latest verified bottom nav status — 2026-05-05

### Status

The accent-filled active-pill and greenish light-mode glass experiment has been reverted.

### Current approved state

- Bottom nav shell is neutral translucent glass again.
- Active item uses the existing icon/text active color tokens, not an accent-filled background.
- The next light-mode fix should be a deliberate palette/token decision, not another green-tinted shell change.

### Risk notes

- This revert is limited to bottom navigation CSS.
- No app navigation logic or route behavior changed.

## Latest verified light-theme refinement — 2026-05-06

### Status

Delivered as a focused theme polish pass after reviewing the light-mode Today screen.

### Current approved refinement scope

- The brand accent color remains unchanged across light and dark themes.
- Light mode now uses a slightly warmer neutral foundation instead of pure white everywhere.
- Bottom nav remains a neutral translucent glass surface with no green shell and no filled active tile.
- Active bottom-nav state uses an accent icon, stronger neutral label, and a small accent indicator.
- Inactive bottom-nav state uses stronger neutral slate tones in light mode so it does not look washed out.
- Today food-entry rows use a stronger neutral row surface in light mode.

### Risk notes

- This is a token/CSS refinement only.
- No app routing, auth, loader, Firebase, logging, delete, calorie, macro, billing, ads, or analytics behavior changed.

## Latest verified Today refinement — 2026-05-06 (glass nav + guidance count)

### Status

Delivered as a small visual/data-label correction on top of the approved Today redesign.

### Current approved refinement scope

- Bottom nav keeps the same brand accent color and neutral glass shell.
- Active bottom-nav items no longer render an extra dot or icon glow.
- The nav shell is more transparent with blur doing the visual separation work.
- Guidance item count now matches the number of expanded detail rows actually shown.
- Guidance count is hidden when there are no extra details to expand.

### Risk notes

- Presentation-only update.
- No logging, delete flow, grouping, macro, calorie, auth, route, loader, or Firebase behavior changed.

## Latest verified Today refinement — 2026-05-06 (shared nav hover + guidance count)

### Status

Delivered as a small correction on top of the approved Today redesign and light-theme polish.

### Current approved refinement scope

- Bottom nav hover now uses the same shared hover background token as icon-only buttons.
- Light and dark bottom nav now follow the same active-state behavior: active icon and active label use the unchanged brand accent.
- Bottom nav shell is more transparent and remains neutral glass, not green-tinted.
- Today guidance keeps the item-count pill visible in the collapsed header, even when only one expanded detail row is available.

### Risk notes

- This change is token/CSS and Today guidance presentation only.
- No feature logic, logging behavior, calculation behavior, auth, routing, loader, Firebase, billing, ads, or analytics code changed.

## Latest verified Today correction — 2026-05-06 (guidance count + glass transparency)

### Status

Delivered as a correction to the previous guidance-count handling.

### Verified current code before correction

- The core Today guidance engine file `src/core/engine/surfaceAnalysisModules/today.js` was unchanged compared with the latest uploaded repository baseline.
- The misleading `1 item` state came from the UI counting only post-filtered expanded rows after the summary/title item was moved into the header.

### Current approved correction scope

- Guidance count is visible again and reflects the same detail rows shown in the expanded card.
- The collapsed header keeps status pill + item counter + title only; summary/detail copy belongs inside the expanded body.
- Bottom-nav glass surface opacity was reduced in both light and dark themes while keeping shared active/hover behavior.

### Risk notes

- No brain/core-engine files were modified.
- No logging, macro, calorie, target, auth, routing, Firebase, loader, billing, or analytics behavior changed.

## Latest verified Today refinement — 2026-05-06 (guidance count alignment)

### Status

Delivered as a small Today guidance presentation correction.

### Verified source behavior

- `buildTodayGuidanceCards` still delegates to `analyzeTodaySurface`.
- The core engine guidance source was not modified by this pass.
- The mismatch was caused by UI filtering in `TodayGuidanceCard`, not by the guidance brain.

### Current approved correction

- Expanded guidance now renders every guidance insight description, including the summary insight description as the first expanded row.
- The collapsed header keeps the status pill, item counter, and summary title only.
- The count pill reflects the same visible detail rows shown in the expanded body, with no duplicated guidance detail items.

### Risk notes

- This is a presentation-only correction.
- No core engine, brain, macro, calorie, logging, auth, route, loader, Firebase, billing, or onboarding behavior changed.

## Latest verified Today refinement — 2026-05-06 (light row softness + radius consistency)

### Status

Delivered as a small presentation-only polish pass on top of the approved Today redesign.

### Current approved refinement scope

- Light-theme Today food rows now use a subtler nested surface.
- Dark-theme Today food rows remain unchanged.
- Today content cards now share the same rounded-corner treatment, including the sponsored placement card via shared app/card radius tokens, not a Today-owned radius token.

### Risk notes

- This was limited to presentation tokens/CSS only.
- No changes were made to the guidance brain, dashboard data shaping, logging flow, or any app business logic.

## Latest verified Today refinement — 2026-05-06 (light row visibility balance)

### Status

Delivered as a tiny token-only adjustment after the light food-row surface became too subtle.

### Current approved refinement scope

- Light-theme Today food rows now use a middle visibility surface: present enough to read as nested rows, but not as heavy as the earlier darker block.
- Dark-theme Today food rows remain unchanged.

### Risk notes

- Token-only presentation change.
- No guidance, bottom nav, engine, logging, auth, route, loader, Firebase, billing, or onboarding behavior changed.
