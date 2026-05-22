# fitmacros redesign standards

_Last updated: 2026-05-22_

## Purpose

These standards define how completed screen redesign work must be evaluated and extended.

The redesign goal is maintainability and mobile readiness first, with visual polish built on top of a shared design system. A screen is not considered properly redesigned just because it looks better. It must also reduce duplicated UI logic, reduce local styling drift, and make future changes easier.

## Active completed-screen audit scope

Only these areas are considered completed/currently redesigned for audit purposes:

- Onboarding
- Today
- Quick Log
- Meals
- More menu
- Shared composers and shared food/macro UI used by these screens

Do not audit History, Insights, Profile, or Projection as completed screens yet.

## Ownership hierarchy

### 1. `src/styles/tokens.css`

Owns app-wide reusable visual decisions:

- theme colors
- accent colors
- macro colors
- semantic colors
- meal category colors
- text colors
- surfaces
- borders
- shadows
- radii
- spacing roles where applicable
- typography roles where applicable

Rules:

- A completed screen should not invent a local green, blue, macro color, danger color, or surface color.
- New color roles should be added as tokens before they are used in multiple places.
- Hardcoded color fallbacks are acceptable only as compatibility fallbacks inside tokenized expressions; they should not become the active design language.

### 2. Shared layout components

Own app shell and viewport behavior:

- fixed top/bottom nav behavior
- safe-area handling
- page frame spacing
- modal/sheet positioning
- overlay scroll containment
- keyboard/viewport stability

Rules:

- Mobile/viewport fixes belong in shared shells first.
- Do not solve the same modal/sheet problem separately per screen.

### 3. Shared UI primitives

Own reusable interaction and presentation patterns:

- `Button`
- `IconButton`
- `AsyncIconActionButton`
- `SearchField`
- `SearchFilterQuickAddHeader`
- `ScrollDownIndicator`
- `BottomComposer`
- `ActionMenu`
- `MiniStatCard`
- `LogSectionCard`
- `OverviewCard`
- `ChoiceCard`
- `AnalysisStateChip`
- `ToastNotice`

Rules:

- If a primitive exists, completed screens should use it instead of recreating it.
- Primitive CSS should own hover, focus, active, selected, disabled, loading, and completed states.
- Screens may pass content, callbacks, ARIA labels, and CSS variables for legitimate dynamic values.

### 3a. Shared icon registry

Owns approved Lucide icon choices for completed redesigned scope:

- `src/components/ui/appIcons.js` is the completed-scope icon registry.
- Completed screens and shared primitives should import approved icons from `appIcons` instead of importing directly from `lucide-react`.
- Icon entries should use semantic product names, not only raw Lucide names. Example: `appIcons.more.theme`, `appIcons.dashboard.eaten`, `appIcons.templates.weeklyEdits`.
- The registry should include only icons currently approved or actively used. Do not bulk-import unused icon packs.

Rules:

- Do not change visible icons by accident while migrating imports. A registry migration must be UI-neutral unless the user explicitly asks to change the icon.
- If two files use the same concept with different icons, resolve it in the registry/audit instead of adding a third local import.
- Do not migrate pending screens as part of completed-screen cleanup unless the icon lives in shared app shell/navigation code.
- Icon size, stroke width, and color still belong to the consuming shared component or token system. The registry owns icon identity only.

### 4. Feature shared components

Own repeated product-specific patterns:

- `FoodEntryRow`
- `FoodEntryDetailsPopup`
- `MacroSplitPreview`
- `MealComposerForm`
- `ComposerFoodSummary`
- `FoodIconPickerField`
- `TemplateLibrarySection`

Rules:

- Repeated food UI must use the shared food components.
- Repeated macro split/ring display must use a shared macro component or shared chart primitive.
- Repeated composer forms must use `MealComposerForm` and `BottomComposer` unless a new shared form primitive is approved.

### 5. Screen CSS modules

Own only local composition:

- screen section ordering
- grid/stack layout
- local spacing between sections
- responsive composition
- screen-specific empty copy placement

Rules:

- Screen CSS should not own reusable card/button/input/menu/row styles.
- Screen CSS should not own color systems.
- Screen CSS should not duplicate a shared component's internal layout.

## Promotion rule

A pattern should usually be promoted to shared UI when at least one of these is true:

1. It appears in two completed redesigned screens.
2. The user has explicitly said it should be shared.
3. It is a mobile shell behavior such as internal scrolling, drag, safe-area, keyboard stability, or hit-area sizing.
4. It is a food/macro/composer pattern that will predictably appear across Today, Quick Log, Meals, and History.
5. A previous drift bug occurred because the same visual concept was implemented twice.

Do not over-generalize a pattern that exists in only one screen unless it is clearly a future shared primitive.

## Typography standard

Typography must be role-based.

Repeated roles should be shared through tokens or shared component classes:

- page title
- section title
- card title
- row label
- row metadata
- metric label
- metric value
- helper text
- menu label
- micro/eyebrow label
- button label

Rules:

- Completed screens should not create new one-off font sizes for existing roles.
- Typography changes should usually happen in shared components or tokens.
- Screen CSS can adjust local layout, but should not redefine a reusable role.

## Color standard

Color must be role-based.

Active app color roles:

- accent: selected/active/highlight/personalization
- macro: calories/protein/carbs/fat
- semantic: success/warning/danger/failure
- meal category: breakfast/lunch/dinner/snack
- neutral: text, muted text, surfaces, borders, utility icons

Rules:

- Utility/stat icons should be neutral unless they carry category or semantic meaning.
- Macro colors should be used only for macro/calorie meaning.
- Accent colors should be used for selection, active states, highlights, and personalized emphasis.
- Danger/failure colors should be reserved for destructive/error states.
- Meal category colors should be limited to meal identity.

## Mobile readiness standard

Completed screens must be usable on real phone viewports and touch devices. Mobile readiness is the first redesign completion gate because fitmacros is expected to have many mobile users.

Required standards:

- visible small handles may have larger invisible hit areas
- draggable/scrollable surfaces must not fight page scrolling
- modal/sheet header and footer areas must remain visible when content overflows
- internal scroll belongs inside the shared modal/sheet body
- mobile input font sizes should avoid browser zoom
- safe-area variables must be respected near viewport edges
- virtual keyboard changes must not permanently shrink shared composer shells
- tap vs drag behavior must suppress accidental clicks after a drag
- icon-only controls that are visually small must still have normal touch-sized hit areas
- screen-to-screen navigation feedback should be instant for active controls, especially bottom nav icons
- hover/focus styling must not create sticky states on touch devices

## Accessibility and interaction standard

Rules:

- Icon-only buttons need accessible labels.
- Focus-visible state must exist for keyboard users.
- Hover-only affordances cannot be the only way to operate a control.
- Persistent selected state must be visually distinct from hover/focus state.
- Shared action components should own loading/success/error feedback.
- Do not create sticky hover/focus backgrounds for controls that should return to neutral after use.

## Inline style standard

JSX inline styles are allowed for dynamic values only, such as:

- chart percentages
- ring progress
- CSS variables generated from data
- measured drag/scroll state
- runtime ARIA-driven positioning

Inline styles should not be used for static colors, typography, spacing, or reusable surface treatment.

## Audit severity labels

Use these labels in redesign audits:

- **P0 — Fix before expanding redesign:** confirmed shared drift or mobile-readiness problem in completed scope.
- **P1 — Fix in next focused pass:** maintainability gap that is safe but likely to cause drift.
- **P2 — Watch / refactor only when reused:** local implementation is acceptable now but should not be copied.
- **Out of scope:** belongs to History, Insights, Profile, Projection, public pages, or business logic.

## Validation standard

For documentation-only updates:

```bash
npm run lint
npm run build
node ./scripts/check-generated-artifacts.mjs
```

For UI/code updates touching completed screens:

```bash
npm run lint
npm run build
npm run test -- <relevant test files>
node ./scripts/check-generated-artifacts.mjs
node ./scripts/check-style-ownership.mjs
node ./scripts/check-typography-guardrails.mjs
node ./scripts/check-typography-contrast.mjs
```

Run full `npm run test` when scope is broad enough and the environment can complete it within the available time.
