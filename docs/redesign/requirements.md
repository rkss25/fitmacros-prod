### Today hero Recharts ring requirement

The Today summary hero must keep the approved layout while using Recharts for the calorie and macro rings. The calorie-left ring and the protein/carbs/fat rings should be rendered with Recharts chart primitives, not custom SVG circle progress rings, because the expected product direction is to preserve Recharts animation and interaction inside the new layout.

The Recharts rings must remain visibly centered around their value labels. Do not use detached fixed pixel centers or CSS positioning that can leave only the text visible while hiding the ring arcs. Ring presentation refinements should happen inside `TodaySummaryHeroCard.jsx` and its CSS while continuing to consume the existing dashboard calorie/macro view-model values.

Do not replace these Today hero rings with custom SVG unless the user explicitly approves a chart-library removal. Remove verified-unused legacy hero files so future sessions do not accidentally roll back to older implementations.

For completed/onboarded users, render the authenticated app shell once auth/profile/onboarding state is known; dashboard data may continue refreshing after the UI is visible. Avoid blank/fullscreen loading for ordinary Today data refreshes.

# fitmacros Unified Redesign Requirements

## Purpose

This document defines the active redesign requirements for fitmacros.

The goal of the redesign is to create a unified, reusable, theme-driven visual system across the application while preserving all approved functionality.

This is not a rebuild, not a redesign from scratch, and not a license to change business logic. Every redesign package must be based on the actual current repository implementation.

## Source of truth

The source of truth is:

1. The latest repository provided in the current implementation session.
2. Any approved changes made after that repository is provided.
3. This `docs/redesign` documentation folder for redesign direction only.

The codebase remains the implementation source of truth. These documents define the approved design-system direction, but every future implementation must verify the current code before making changes.

## Core redesign principle

The visual language must be universal, not screen-owned.

Onboarding was the first area redesigned, but onboarding must not own the theme. Any approved styling introduced during onboarding should be promoted into universal tokens, shared primitives, or shared components when it is reusable across the app.


## Typography architecture

Typography ownership is layered and must stay separated:

1. Base/global typography tokens for raw sizes, weights, line heights, tracking, and neutral role aliases.
2. Public-page typography for landing, about, pricing, contact, legal, articles, and other marketing/content pages.
3. Authenticated-app typography for Onboarding, Today, History, Quick Log, Insights, Meals, Simulator, Profile, More, and future action screens.
4. Component role tokens and CSS modules that consume the appropriate shared layer.

The current Onboarding + Today screens are the approved authenticated visual foundation. Authenticated typography roles must be derived from their current values and not from a new type scale. Public-page typography must not be changed to match authenticated screens unless the user explicitly requests a public-page redesign.

Feature CSS should consume shared authenticated roles for repeated app screen titles, section titles, card text, row text, guidance text, metric values, labels, icon-button labels, onboarding questions, helpers, controls, and form labels. Static visual decisions belong in CSS/tokens, not inline JSX styles. JSX should be limited to semantic structure, composition, conditional rendering, ARIA, events, and truly dynamic CSS variables such as progress percentages, macro colors, category colors, and chart values.

## Universal design ownership

Reusable styling must live in universal/shared layers.

Universal ownership includes:

- app background
- page background
- brand accent
- green/accent color system
- surface colors
- card backgrounds
- borders
- shadows
- focus rings
- selected states
- progress indicators
- loader colors
- icon treatment
- typography scale
- spacing scale
- radius scale
- button styling
- form styling
- reusable stat/mini-card styling
- empty/loading/error state styling

These must not be redefined separately inside individual screens.

## Required token direction

Universal tokens should be semantic, not screen-specific and not raw visual names only.

Preferred examples:

```css
--color-app-background
--color-app-surface
--color-app-surface-muted
--color-app-border
--color-app-text
--color-app-text-muted
--color-brand-accent
--color-brand-accent-strong
--color-brand-accent-soft
--color-brand-accent-contrast
--color-focus
--color-progress
--color-progress-track
--color-selection-surface
--color-icon-accent
--color-loader-dot
--shadow-card
--radius-card
--space-4
```

Avoid screen-owned examples:

```css
--onboarding-screen-bg
--onboarding-accent
--today-card-green
--history-accent
--profile-bg
```

Avoid repeated hardcoded values:

```css
#22c55e
rgba(34, 197, 94, 0.18)
emerald-500
lime-400
```

Hardcoded values may exist only when they are truly one-off and intentionally local. Any value used as part of the app’s visual identity must become a token.


## Protected authenticated foundation behavior

Future redesign work must not roll back the approved authenticated foundation:

- Onboarding remains the approved mobile-first onboarding direction.
- Today remains the approved foundation for authenticated/action screens.
- Today uses the profile / fitmacros / notifications top nav and the approved floating bottom nav treatment. The bottom nav surface must be solid in light and dark themes, not transparent/glass-blurred.
- Today hero, guidance, sponsored/ad card, meal-category cards, food rows, and icon-only buttons must keep the current visual direction unless the user explicitly approves a new visual change. Shared icon-only buttons must use surface/highlight controls rather than reintroducing permanent borders or tone-based icon coloring.
- Today logged foods are grouped by meal category and displayed as a single vertical stack across viewport sizes. Do not restore the old visible `Logged foods` heading or side-by-side desktop food cards.
- Today hero date is a static date label only. Do not show a calendar icon or a `Today,` prefix unless a real date selector is implemented.
- Today guidance must stay tidy when collapsed: the status pill, item counter, and guidance title remain visible beside the icon and expand control, while summary/detail guidance copy belongs only inside the expanded view. No guidance detail item should be duplicated, the header title must not repeat inside the expanded body, and the item counter must match the visible expanded detail rows.

## Dedicated screen CSS rule

Dedicated CSS per screen is allowed, but only as the final composition layer.

Screen CSS may own:

- screen-specific layout
- responsive grid placement
- local section spacing
- chart wrapper placement
- unique page composition
- local animation placement
- one-off structural arrangements

Screen CSS must not own:

- colors
- gradients
- typography system
- reusable card styling
- reusable button styling
- reusable icon badge styling
- loaders
- progress indicators
- focus rings
- selected states
- app background
- reusable empty/loading/error states

Decision test:

- If the rule describes a reusable visual language, move it to universal/shared styling.
- If the rule only arranges a specific screen, it may stay in screen CSS.

## Shared component requirements

Reusable UI patterns must be componentized when they appear in more than one meaningful place or are expected to spread during the redesign.

Shared component candidates include:

- page shell
- section header
- surface/card
- mini stat card
- icon badge
- primary/secondary action button
- segmented control
- loader
- empty state
- progress indicator
- form field group
- metric tile
- chart container
- bottom action bar

Do not over-globalize feature-specific components. If a pattern is only useful inside one feature, it may live in that feature’s shared layer.

Ownership levels:

1. Universal tokens: theme values and reusable design decisions.
2. Global UI primitives: reusable UI building blocks used across unrelated screens.
3. Feature shared components: reusable patterns within one feature.
4. Screen CSS modules: local layout/composition only.

## Reference-image workflow

The redesign will be tackled screen by screen.

The user may provide sample images or screenshots as visual reference for each screen or group of screens. These references are direction inputs, not permission to copy blindly or break the existing app architecture.

When reference images are provided, the implementation must:

- extract the intended visual qualities
- map those qualities into fitmacros universal tokens and shared components
- preserve existing functionality
- avoid screen-specific theme hacks
- avoid adding temporary styling that cannot scale to other screens

Reference images may influence:

- mood
- spacing
- composition
- visual hierarchy
- image usage
- icon treatment
- surface treatment
- card rhythm
- contrast
- typography feel

Reference images must not cause:

- business logic rewrites
- routing changes
- data model changes
- duplicated styling systems
- hardcoded screen-only themes
- unrelated refactors

## Business logic protection

Redesign work must not modify application behavior unless the user explicitly requests it.

Do not change:

- onboarding save flow
- onboarding routing
- authentication logic
- Firestore repositories
- Firestore rules
- macro calculation logic
- projection logic
- dashboard logic
- quick log logic
- history logic
- insights logic
- billing logic
- ads logic
- analytics logic
- meal logging behavior
- auto-log behavior
- profile persistence behavior

If visual code is close to business logic, isolate visual changes carefully and avoid moving logic.

## Public vs authenticated app scope

Do not mix unrelated scopes in one redesign package.

Authenticated app redesign and public page redesign should be handled as separate phases unless the user explicitly asks to combine them.

The authenticated app includes areas such as:

- Today
- Quick Log
- History
- Insights
- More
- Profile
- Simulator
- Meals
- Onboarding

Public pages include areas such as:

- Landing
- About
- Pricing
- Privacy
- Terms
- Articles or marketing pages

Each phase must clearly state the exact screens and files being touched.

## Image usage requirements

When repo-hosted images are introduced during redesign:

- images should be optimized before committing
- images should be imported or referenced through the project’s existing asset pattern
- images should support the screen’s purpose, not act as decoration only
- public page images should focus on real food, gym, training, exercises, and healthy lifestyle context where appropriate
- images must not create layout instability
- images must not replace accessible text
- images must not introduce external dependency risk unless approved

## Typography requirements

Typography must be unified through shared tokens/classes/components.

Avoid creating many local heading/body flavors per screen.

Typography ownership should define:

- page titles
- section titles
- card titles
- metric labels
- metric values
- helper text
- captions
- form labels
- button text
- navigation labels

Screen CSS may adjust layout around typography, but should not invent new font sizes, weights, line heights, or colors unless promoted into the shared system.

## Icon requirements

Icons must follow a unified treatment.

Reusable icon decisions include:

- icon size scale
- badge shape
- badge background
- accent color
- muted icon color
- active icon color
- disabled icon color

Individual screens may choose semantically appropriate icons, but should not define their own icon color system or badge treatment.

## Loader and state requirements

Loaders and states must be shared.

The app should not accumulate separate spinner/dot/centered-loader styles per screen.

Reusable states include:

- loading
- empty
- error
- success
- disabled
- pending
- selected
- focused

If a screen needs a unique message, it may pass text/content into a shared state component rather than rebuilding the visual pattern.

## Acceptance criteria for each redesign package

Each redesign package must confirm:

- approved functionality is preserved
- no unrelated business logic changed
- no app-wide visual decision is owned by a screen
- no repeated hardcoded colors were introduced
- no duplicated card/button/loader/icon patterns were introduced unnecessarily
- screen CSS is limited to local composition
- shared styles/components were updated first where appropriate
- affected files are explicitly listed
- validation commands were run or any inability to run them is explained

## Required response behavior for future implementation work

Every future redesign implementation response must include:

1. Current verified status based on actual code.
2. Minimal safe implementation plan.
3. Delivery as a ZIP with full updated affected files only.
4. File-by-file change explanation.
5. Confirmation that no unrelated areas were modified.

No partial snippets. No “insert this” instructions. No pseudocode.


## Today screen reference implementation rule — active

The Today redesign must follow the approved reference direction: a neutral app foundation with green used only for action/highlight elements. The Today screen must not become a green-themed page and must not use blue-gray/navy foundations.

Approved Today composition direction:

- Top navigation is part of the scrollable content area, not a permanent full-width chrome bar.
- Top navigation contains profile action, centered fitmacros wordmark, and notification action. Premium remains available elsewhere and must not occupy the primary Today top nav.
- Bottom navigation is a fixed floating navigation surface. It must not be a full-width bottom bar.
- Bottom navigation background should be translucent/blurred and allow the app background/content atmosphere to show behind it.
- Bottom navigation active state uses green for icon/text only. Do not use a visible green active tile background.
- Today hero card owns the first layout pass: centered date, eaten metric, calorie-left ring, burned estimate, and protein/carbs/fat rings.
- The old separate macro split card is removed from the Today first-pass layout.
- The Today page should avoid unnecessary section labels above the hero/highlight area; spacing and hierarchy should carry the layout.

Business logic guardrail:

- Today may consume a simple engine-owned burned-calorie estimate until real activity tracking exists. This estimate must remain read-only presentation data and must not write logs, targets, profile data, or activity records.
- Do not change logging, target, macro, history, billing, auth, loader, or Firebase behavior while implementing Today visuals.


## Shared icon-button surface and highlight guardrail

Shared `IconButton` and `AsyncIconActionButton` must keep background surface and accent highlight timing as separate controls:

- `surface` owns background visibility and should support `none`, `hover`, and `always`.
- `highlight` owns the optional app-accent highlighter timing and should support `none`, `hover`, `active`, and `always`.
- The highlighter must render as a non-layout-shifting inset ring, not a real border.
- The old optional border treatment must not be restored as the customization API.
- The rejected icon-button `tone` API must not be restored for Today delete actions.
- Today delete-entry actions should use `surface="always"` and `highlight="hover"`: soft background visible by default, app-accent highlighter only on hover/focus. During the real async delete loading state, keep the spinner and highlighter visible but do not switch the background to accent yet. Only the completed result state may switch the background: app accent for success/check, shared neon red for failure/X.

## Today screen meal-category and guidance pass — active

This pass extends the approved Today reference direction without changing logging behavior.

Required Today refinements:

- Replace the old generic guidance section label with a polished expandable daily coach card.
- The daily coach card should show the status pill, item counter, and guidance title when collapsed, then reveal the existing engine summary/detail guidance descriptions only when expanded. The header title must not repeat inside the expanded body.
- Keep green limited to small functional indicators such as an accent dot, icon, badge, or active state.
- Replace the old generic entries/logs block with meal-category cards using the existing app meal keys: `breakfast`, `lunch`, `dinner`, and `snack`.
- Meal category grouping and meal totals belong in the dashboard view-model/presentation layer, not in ad hoc JSX mapping.
- Meal cards must preserve existing log rows and delete actions. Empty categories should remain visible, Today meal cards should not expose add buttons in the card header after the latest refinement, and Today meal-entry delete actions should use the shared icon-button soft background by default with an app-accent highlighter only on hover/focus.
- Today no longer exposes a visible sort control or global log collapse control; entries should be presented newest-first and each meal card should own its own collapse/expand control.
- Unknown legacy meal/category values should remain visible through a safe presentation fallback rather than hiding user logs.


## Today refinement requirements — 2026-05-05

The current approved Today screen refinement adds these specific requirements on top of the broader redesign rules:

- Follow the existing metric color coding consistently: calories/kcal use `--macro-kcal`, protein uses `--macro-protein`, carbs use `--macro-carbs`, and fat uses `--macro-fat`.
- Today hero, guidance, and meal-category cards should use consistent medium card corners and should not rely on visible borders for separation.
- Logged foods must remain one vertical meal-category stack on desktop and mobile unless a later approved design explicitly changes this.
- Display icons should follow the onboarding icon direction: larger/bolder Lucide icons, semantic color, no local bordered badge, no local filled background.
- The authenticated top-nav profile action should use a Lucide user icon rather than avatar initials for this Today/app-shell direction.
- Icon-only controls should use the shared icon-button primitive wherever practical. The shared behavior is transparent by default, neutral hover/press, accessible focus ring, and no green hover background.

- Today meal-category icons should use their own visual category palette and must not reuse the calorie or macro metric colors.
- The Today meal log should be newest-first/descending by default without exposing sort controls in the Today screen.
- Remove the visible Today logged-foods heading/count and global hide/show control; the meal cards themselves are the visible structure.
- Each meal card should own its own collapse/expand control instead of exposing add buttons in the card header.
- Today food rows should not repeat meal category or serving-count metadata because the rows already sit inside their meal category.


## Today guidance and state-chip guardrail

The Today guidance collapsed state must keep the status pill, item counter, and guidance title only. Guidance detail text belongs only inside the expanded guidance body.

The Today guidance status pill must use the shared analysis state chip color mapping without a visible border. On Track, Over, Open, and Closed must resolve to distinct shared chip states instead of all inheriting the same warning/yellow treatment.

Expanded guidance must render each detail description exactly once, must not repeat the header title, and the item counter must match the visible expanded detail rows.

Today meal-entry delete icon buttons must use `surface="always"` and `highlight="hover"`: the soft background is visible by default, and the app-accent highlighter appears only on hover/focus. Do not restore real borders or tone-based delete coloring for this action. The async delete sequence must be: minus icon idle, real spinner while deleting with the highlighter kept visible and no accent background yet, check icon plus app-accent background on success, and X icon plus shared neon red background on failure.


## Global feedback toast guardrail

Universal toast notifications should use a neutral compact surface aligned with the approved solid bottom-nav surface. Success/error state must not color the entire toast green or red. Instead, use a compact icon chip: app accent background with a check icon for success, and shared neon red background with an X icon for failure. The toast message remains on the neutral surface.

- Today `Burned` must be supplied by the brain/domain estimator. The UI must not calculate BMR, TDEE, TEF, activity curves, or time-of-day burn logic.

## Shared authenticated card templates

Approved authenticated card patterns must be promoted to shared UI when they are reused across screens.

The Today meal-category card shell is the approved expandable log-section pattern. It should be consumed through a shared UI primitive by Today and by Quick Log sections. Today continues to group by meal category, while Quick Log uses the same visual shell for Recent, Favorites, System, and Templates.

Favorites and System may be shown as empty future-ready sections before their underlying meal-library features are implemented, but they must not include fake data, fake logging actions, or temporary business logic.

Onboarding selection cards are a separate shared choice-card pattern. They should preserve the current onboarding visual design and must not be forced into the expandable log-section template.


## Food icon identity phase — 2026-05-08

- Food creation uses a shared global icon picker, not a feature-local picker.
- `foodIconId` is optional and normalized through the domain layer.
- Food details prefer `foodIconId`; if no icon is selected, they fall back to the existing meal category icon for breakfast, lunch, dinner, or snack.
- Quick Add and Food Library template create/edit both consume the shared `MealComposerForm` and `FoodIconPickerField`.
- Shared food icon UI belongs in `src/components/ui`; the icon registry belongs in `src/domain/foodIcons.js`.
- `docs/redesign/food-icons.md` is the only active documentation source of truth for food icon style, asset rules, rollout status, and the 100-icon plan.

## Meal composer modal polish rule — 2026-05-08

The meal composer must remain a modal/bottom-sheet experience unless a future full-screen redesign is explicitly re-approved. Composer fields should match the Quick Log search field sizing and use accent-border-only focus states with no glow. Food icon selection should stay optional but the Set Icon picker should not show an Auto tile or helper copy; missing `foodIconId` remains a data fallback to the meal category icon. Composer and food-detail popup surfaces should align with the shared bottom navigation surface token.
