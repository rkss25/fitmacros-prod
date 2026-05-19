### Shared composer modal sizing and mobile drag standard

All shared `BottomComposer` consumers should use the same 460px desktop width unless a future product decision explicitly introduces a separate large-modal primitive. Composer windows must not drift in width between Quick Add, Set Icon, History Adjustment, Auto-log settings, template creation, or consent surfaces.

On mobile and small viewports, the shared composer presents as a bottom sheet with a visible handle. Drag-down dismissal belongs in `BottomComposer` only and should be attached to the handle area so body scrolling, focused inputs, and form interaction remain stable. Desktop centered composers must not become draggable.

Implementation guardrail: do not add per-screen modal sizing hacks or screen-owned drag handlers. Keep viewport containment, drag-to-close behavior, and sheet sizing in the shared composer shell.

## Shared search field standard — 2026-05-19

Search inputs used by Quick Log, Set Icon, and future picker/filter surfaces must use the shared `SearchField` primitive. Do not maintain separate search-input structures, clear-button hover states, or light/dark theme treatments in screen-specific CSS unless a screen has a truly different product requirement.

The shared search clear button standard is: compact 28px hit area, visible default surface, hover highlight, and no press/translate effect. This keeps the clear affordance visible without behaving like add/delete action buttons that use pressed feedback.

Implementation guardrail: shared search styling belongs in `src/components/ui/SearchField.jsx` and `src/components/ui/SearchField.module.css`. Caller files should only provide value/change/clear wiring. Do not change picker contents, composer behavior, food logging behavior, macro calculations, or unrelated screens while standardizing search UI.

### Shared composer viewport standard correction

The shared `BottomComposer` owns modal/composer viewport containment for meal logging/creating, Set Icon, History Adjustment, and Auto-log settings. Its standard is: the header/top and footer/action area remain visible, while only the middle body content scrolls when browser height is constrained.

Centered desktop composers must use three grid rows: header, scrollable body, footer. Bottom-sheet composers must use four grid rows only when the drag handle is present: handle, header, scrollable body, footer. Do not let the body occupy an auto row, because that pushes the footer below the visible viewport on shorter browser heights.

Implementation guardrail: composer clipping fixes belong in the shared composer shell and CSS module, not in screen-specific composer consumers. Do not change food logging behavior, macro calculation, Set Icon selection logic, template logic, Firebase/auth/billing/ads/analytics, or individual composer content when correcting viewport containment.

### Today hero Recharts ring correction

The Today hero ring implementation has been corrected to use Recharts inside the approved Today layout. `src/features/dashboard/components/TodaySummaryHeroCard.jsx` owns this presentation and should render the central calorie-left ring plus protein/carbs/fat rings with Recharts `PieChart` / `Pie` / `Cell` primitives.

The ring chart layer must use the actual ring container dimensions and responsive center positioning so the arcs stay visible and centered around the labels. Avoid custom SVG replacements and avoid fixed pixel center coordinates that can drift or disappear in the responsive card.

Completed/onboarded users should render the app shell once auth/profile/onboarding state is known; data refresh may continue after render. Do not use the fullscreen startup loader for ordinary Today data refreshes.

Implementation guardrail: keep charting in the presentation layer only. Do not change dashboard engine logic, macro calculations, daily log behavior, guidance, auth provider logic, onboarding behavior, public pages, bottom nav, async delete, or toast behavior when refining these rings or the app-shell render gate.

## Shared composer bottom-anchored resize checkpoint — 2026-05-19

The shared `BottomComposer` owns drag resize behavior for composer-style popups. Continuous resize must keep the sheet bottom edge anchored to a stable bottom position while the top edge/handle moves with the pointer. Do not center-resize the sheet, because that moves both the top and bottom edges and makes the footer drift during drag.

Drag behavior standard: dragging up increases sheet height until the shared maximum height; dragging down decreases sheet height until the shared minimum height; dragging down beyond the close threshold closes through the existing `onClose` path. Header and footer/action areas remain visible, and only the middle body content scrolls.

Implementation guardrail: composer resize changes belong in `src/components/ui/BottomComposer.jsx` and `src/components/ui/BottomComposer.module.css`. Do not change individual composer content, Set Icon options, food logging behavior, macro calculations, Firebase/auth/billing/ads/analytics, or routing behavior when refining this shared resize behavior.

## Shared composer drag and keyboard stability correction — 2026-05-19

The shared `BottomComposer` owns drag resize, drag close, and keyboard viewport behavior for composer/modal surfaces. Drag-to-close must be decided from the final release position, not from whether the user briefly crossed a threshold earlier in the same drag gesture. If the user drags below the close threshold and then returns above it before releasing, the modal must remain open at the final resized height.

Composer sizing must remain stable while the virtual keyboard opens or closes on mobile web. Keyboard-driven viewport changes must not permanently clamp the modal to a smaller height after the keyboard is dismissed. The composer may keep the focused field visible by scrolling the body area, but it must not resize the modal shell solely because the keyboard appeared.

The shared `SearchField` owns search input and clear-button styling across Quick Log, Set Icon, and future search surfaces. The clear button should use the same neutral visible icon-button surface as add/delete entry buttons, with green border highlight on hover/press and no press translation.

Implementation guardrail: keep these fixes in shared composer/search primitives. Do not change picker contents, food logging behavior, macro calculations, icon assets, Firebase/auth/billing/ads/analytics, routing, or screen-specific business logic when correcting these interaction details.

# fitmacros Unified Redesign Implementation Plan

## Purpose

This document defines the phased implementation plan for the fitmacros unified redesign.

The redesign must be safe, incremental, reviewable, and shared-system-first. The objective is to improve the UI/UX while building a maintainable design foundation that can scale across the app.

## Implementation rules

Every phase must follow these rules:

1. Verify the current repository before making changes.
2. Preserve approved functionality.
3. Prefer shared tokens, shared components, and shared layout primitives before screen-specific CSS.
4. Use screen CSS only for local layout/composition.
5. Do not mix unrelated screens or unrelated business logic into the same package.
6. Do not create temporary screen-owned theme systems.
7. Keep changes small enough to review.
8. Provide full updated affected files only.
9. Run validation or clearly report what could not be run.


## Foundation hardening checkpoint — 2026-05-06

Status: Completed for the approved Onboarding + Today foundation.

Scope completed:

- Defined the authenticated typography layer from the actual approved Onboarding + Today implementation.
- Migrated Onboarding and Today CSS to consume shared authenticated roles where safe without changing business/domain logic.
- Promoted the onboarding back-button visual behavior into the shared icon-button path via tokenized `IconButton` sizing/color hooks.
- Kept public typography separate from authenticated typography.
- Removed old unused Today/dashboard presentation components only after verifying they were not imported.
- Updated the dashboard test expectation to protect the current meal-category logged-food design.
- Removed nested banner landmark ownership from the authenticated top nav.
- Decoupled the shared ad slot radius from Today-specific tokens.

Rules for upcoming phases:

- Build remaining authenticated screens on the shared authenticated typography and primitive layer, not by redefining local typography.
- Do not roll back Today meal grouping, collapsed guidance metadata/title presentation, or current approved app chrome.
- Keep CSS/tokens responsible for static styling and JSX responsible for data/structure/ARIA/runtime variables only.

## Phase 0 — Redesign foundation

### Goal

Establish the universal design ownership model before expanding redesign work.

### Scope

- universal theme tokens
- app background ownership
- shared accent ownership
- shared loader ownership
- shared icon treatment direction
- documentation cleanup into `docs/redesign`

### Required outcome

- reusable visual decisions are no longer owned by onboarding or any single screen
- universal theme tokens own the approved visual language
- onboarding can consume the universal design system without owning it
- docs clearly state that screen CSS is allowed only for local composition

### Files likely involved

- `src/styles/tokens.css`
- shared layout components
- shared loader components/styles
- onboarding CSS only where it still consumes old screen-owned tokens
- `docs/redesign/requirements.md`
- `docs/redesign/implementation-plan.md`
- `docs/redesign/status.md`

### Risk level

Low to medium.

Risk is mainly visual regression if token values change accidentally. The implementation must preserve the approved appearance.

## Phase 1 — Shared authenticated app shell and primitives

### Status

Started through the 2026-05-06 shell/primitive cleanup. The first pass moved static AppShell, ContentFrame, and shared IconButton visual styling into CSS modules while preserving JSX for structure, behavior, ARIA, and runtime CSS variables.

### Goal

Create or refine the shared authenticated app visual foundation before redesigning individual screens.

### Scope

- app shell background
- page container width and spacing
- shared surface/card treatment
- shared section header pattern
- shared icon badge treatment
- shared empty/loading/error state patterns
- shared button/action treatment
- shared form field treatment where applicable

### Required outcome

Screens can compose from shared primitives instead of recreating card, surface, button, icon, loader, and section styles locally.

### Files likely involved

- `src/components/layout/*`
- `src/components/ui/*`
- `src/styles/tokens.css`
- relevant shared CSS modules

### Risk level

Medium.

This phase touches reusable layout and UI primitives. Changes must be carefully checked across authenticated screens.

## Phase 2 — Today screen redesign

### Status

Delivered for the requested Today hero, daily coach guidance, floating navigation, and meal-category log pass. Future Today work should be treated as iterative refinement unless the user requests a wider redesign.

### Goal

Redesign the Today screen using the universal design system and shared primitives.

### Scope

- scrollable content-owned top nav
- floating fixed bottom nav with a solid theme surface, not transparent/glass-blurred chrome
- daily summary/hero area
- calorie-left ring with eaten/burned side metrics
- protein/carbs/fat ring row inside the hero
- food log section
- guidance area with collapsed-title-only behavior
- empty/loading states
- mobile responsiveness

### Requirements

- reference images may be provided by the user before implementation
- Today-specific CSS may only own local layout/composition
- card, typography, icon, button, and state styling must come from shared layers
- no dashboard calculation or logging logic changes unless explicitly requested
- burned calories use the engine presentation estimator; keep BMR/TDEE/TEF/activity curves inside the brain/domain layer, not UI
- Today hero date should render as date-only text with year and no fake calendar selector treatment
- remove the old macro split card from the first Today hero layout pass
- do not add section labels above the hero/highlight area when spacing and hierarchy can carry the layout
- keep Today meal logs in a single vertical stack on all viewport sizes
- present Today meal logs newest-first without visible sort controls
- do not show the visible logged-food heading/count or global hide button on Today
- use per-meal collapse/expand controls instead of add buttons inside meal card headers
- use meal-category icon colors that are separate from calorie and macro metric colors
- do not repeat category or serving-count metadata inside Today rows once rows are grouped by meal

### Latest protection update — 2026-05-06

- Today guidance collapsed state is protected as status pill + item counter + title only beside the icon and expand control.
- The Today guidance status pill must use the shared analysis state chip color mapping so On Track / Over / Open / Closed states do not collapse into one warning/yellow treatment.
- The Today guidance status pill uses the shared analysis chip without a visible border; the analysis chip itself remains shared for Insights/analysis surfaces.
- The first summary/detail line must not appear outside the expanded view.
- Expanded guidance should include the available engine summary/detail descriptions exactly once, and tests should protect the collapsed metadata plus expanded detail behavior.
- The guidance header title must not be repeated inside the expanded guidance body.
- The item counter must match the visible expanded detail rows.
- Shared icon buttons should not use the old optional border path or the rejected tone-coloring path. Use `surface` for none/hover/always background behavior and opt-in `highlight` timing for the app-accent highlighter ring.
- Today meal-entry delete actions should use `surface="always"` and `highlight="hover"`: soft background visible by default, app-accent highlighter only on hover/focus. While the actual delete promise is loading, keep the spinner plus highlighter without changing the background. After completion, show check + app-accent background for success or X + shared neon red background for failure.

### Risk level

Medium to high.

Today is a central app screen and may be close to logging/progress logic. Visual changes must avoid business logic.


### Shared async action feedback and toast refinement — completed

- `AsyncIconActionButton` owns the optional food-entry-style result sequence: idle icon, real loading spinner with highlighter only, then completed success/error icon with completed-result background.
- The completed-result background is opt-in and should not become the default for every icon action.
- `ToastNotice` owns the universal popup notification surface. Keep the toast container neutral/solid and place success/error color only on the compact status icon chip.
- Bottom nav should remain solid in light and dark themes; do not reintroduce blur/transparency.

## Phase 3 — Quick Log redesign

### Goal

Redesign Quick Log while preserving fast logging behavior.

### Scope

- quick entry forms
- action buttons
- recent/template/suggestion areas if present
- selected states
- loading/empty states
- mobile input usability

### Requirements

- preserve all logging behavior
- preserve mobile input behavior, including mobile zoom prevention where already approved
- use shared form and button patterns
- avoid introducing new business logic

### Risk level

High.

Quick Log is close to core app behavior. Visual work must be isolated.

## Phase 4 — History redesign

### Goal

Redesign History using shared timeline/list/card primitives.

### Scope

- history list/timeline
- date grouping
- filters if present
- summary cards
- empty/loading states

### Requirements

- screen CSS may handle timeline layout only
- repeated list/card styling must be shared
- do not change history query or data logic

### Risk level

Medium.

Visual structure may be close to data rendering, but business logic should remain untouched.

## Phase 5 — Insights redesign

### Goal

Redesign Insights around reusable chart containers and metric cards.

### Scope

- chart wrappers
- metric summaries
- trend cards
- empty/loading states
- explanatory copy hierarchy

### Requirements

- use shared chart container styling where possible
- avoid screen-owned chart card themes
- do not change analytics or calculation logic
- do not change projection/adaptive logic unless explicitly requested

### Risk level

High.

Insights is likely close to derived data and analytics. Keep visual changes separate.

## Phase 6 — More, Profile, and Settings redesign

### Goal

Unify account/settings/profile surfaces using shared form, section, and card primitives.

### Scope

- More screen navigation cards
- Profile sections
- Settings sections
- form fields
- status/metadata cards
- account/action areas

### Requirements

- preserve profile persistence behavior
- preserve authentication behavior
- use shared form and section primitives
- avoid duplicating card styles per settings section

### Risk level

Medium to high.

These screens can be close to account persistence. Avoid logic changes.

## Phase 7 — Simulator redesign

### Goal

Redesign Simulator using shared comparison, metric, and explanatory card patterns.

### Scope

- simulator inputs
- result cards
- comparison sections
- explanation panels
- empty/loading states

### Requirements

- do not change calculation logic
- do not change projection assumptions
- visual hierarchy should make scenarios easier to understand
- use shared cards/forms/buttons

### Risk level

High.

Simulator likely depends on calculation logic. Visual-only separation is required.

## Phase 8 — Meals and reusable food UI redesign

### Goal

Unify meal/food-related UI patterns.

### Scope

- meal cards
- food entry rows
- template cards
- suggested/curated food cards if present
- macro display patterns
- action controls

### Requirements

- do not change logging or food data behavior unless explicitly requested
- reusable food row/card patterns should be shared
- avoid one-off macro pill/card styles

### Risk level

High.

Food logging is core functionality. Keep changes incremental.

## Phase 9 — Public pages redesign

### Goal

Redesign public pages separately from authenticated app screens.

### Scope

- landing page
- about page
- pricing page
- legal pages where appropriate
- articles/marketing pages if present
- repo-hosted imagery

### Requirements

- public pages may use richer marketing composition, but must still use universal tokens and shared primitives
- images should be repo-hosted and optimized unless another approach is explicitly approved
- images should focus on real food, gym, exercise, and healthy lifestyle context where relevant
- do not mix public page redesign with authenticated app logic
- SEO/static fallback content must not be injected visibly into the root SPA shell; if a pre-rendered fallback is kept for public route HTML, it must use the themed prerender shell and must not create a plain-text flash during app startup

### Risk level

Medium.

Public pages are less risky functionally, but can easily drift visually if they create separate marketing-only themes.

## Phase 10 — Final design-system audit

### Goal

Verify that the redesign did not create fragmented styling.

### Scope

- hardcoded colors
- duplicated gradients
- duplicated card styles
- duplicated button styles
- duplicated loaders
- duplicated icon treatments
- typography drift
- screen-owned theme values
- business logic accidentally modified
- console/accessibility warnings in touched scope

### Required outcome

The app should have a clear design-system structure:

```text
tokens.css
  owns theme values

shared UI primitives
  own reusable visual patterns

feature shared components
  own reusable feature-specific patterns

screen CSS modules
  own local composition only
```

## Required validation after each implementation phase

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

Additional validation for visual phases:

- check desktop layout
- check mobile layout
- check authenticated app navigation
- check no page retains incorrect scroll position after navigation if that behavior is already approved
- check no new console warnings in touched scope
- check no new accessibility warnings in touched scope
- compare changed screens against provided reference images and approved current design

## Delivery requirements for each implementation phase

Each phase delivery must include:

1. ZIP containing full updated affected files only.
2. File-by-file change explanation.
3. Validation results.
4. Clear statement of what was not changed.
5. Risks or assumptions.

Do not provide partial snippets.
Do not ask the user to manually insert code.
Do not combine unrelated phases without explicit approval.

## Phase 2 implementation note — Today meal-category pass

The current Today pass intentionally keeps business/data behavior stable and limits new logic to presentation modeling.

Architecture decisions:

- `src/features/dashboard/lib/dashboardViewModel.js` owns meal category definitions, category normalization, and per-meal totals.
- `src/features/dashboard/DashboardScreen.jsx` composes the hero, daily coach, ad slot, and meal-category log cards.
- `src/features/dashboard/components/TodayGuidanceCard.jsx` owns the Today-specific daily coach presentation while consuming existing engine guidance objects.
- `src/features/dashboard/components/MealCategoryLogCard.jsx` owns the Today-specific meal card presentation while reusing existing `FoodEntryRow`, `AutoLogIndicator`, and async delete controls.
- `src/features/dashboard/components/TodaySummaryHeroCard.jsx` owns the Today hero presentation only; it still consumes existing dashboard model values for calories, macros, and burned estimate.

Validation focus for future changes:

- Verify meal grouping tests whenever entry shape or meal categories change.
- Verify Today render tests whenever section labels or guidance presentation change.
- Keep log delete behavior intact during visual refinements. Today no longer exposes visible sort/global collapse controls; preserve fixed newest-first ordering and per-meal collapse unless a later approved design changes it.
- Do not promote feature-only Today card components into global UI until the same pattern is needed outside dashboard.


## Phase 2 refinement note — Today visual consistency pass

The 2026-05-05 Today refinement is an iterative visual pass, not a new screen redesign.

Implemented refinement rules:

- Keep meal-category logged foods in a single vertical stack on all viewport sizes unless the user explicitly approves a multi-column layout later.
- Use the existing metric token system for Today visual accents: `--macro-kcal`, `--macro-protein`, `--macro-carbs`, and `--macro-fat`.
- Use the shared `IconButton` primitive for icon-only actions wherever practical instead of local button CSS.
- Icon-only actions must remain transparent by default with neutral hover/press behavior. Green is reserved for active/selected/meaningful states, not hover backgrounds.
- Display-only icons should not be wrapped in bordered or filled badges unless a shared icon-badge primitive is intentionally introduced in a later shared-primitives phase.
- Today card surfaces may use local composition classes, but the card edge treatment should stay consistent inside the screen.

Future Today changes should continue from this refined implementation and must not reintroduce desktop two-column meal logs, bordered display-icon wrappers, avatar initials in the top nav, or green hover blocks on icon-only buttons.

## Phase 2 follow-up note — Today meal-card refinement

The latest Today follow-up is intentionally small and presentation-only.

Implemented refinement rules:

- Today meal cards use a category icon palette that is separate from `--macro-kcal`, `--macro-protein`, `--macro-carbs`, and `--macro-fat`.
- Today no longer renders the visible logged-foods heading, item count, sort button, or global hide button.
- Today entries are always sorted descending/newest-first in the dashboard entries controller.
- Meal cards use per-card collapse/expand buttons in place of add buttons.
- Today rows opt out of category/serving meta through `FoodEntryRow` while preserving the shared default for other screens.
- The Today card edge radius is inherited through shared app/card radius tokens for hero, guidance, and meal cards.

Do not reintroduce two-column meal logs, visible Today sort controls, visible global hide controls, or row-level category/serving duplication without explicit approval.

- Implement Today burned calories through `buildEngineDashboardBurnEstimate` in the engine presentation layer, then pass `estimatedBurnedCalories` through the dashboard view model to the Today hero.

## Shared card migration update — 2026-05-08

The Quick Log redesign direction was corrected from a standalone screen redesign to a shared-component migration.

Implementation approach:

1. Promote the approved Today meal-category card shell into a reusable shared UI primitive.
2. Migrate Today to consume the shared section-card shell without changing the approved visual design or logging behavior.
3. Migrate Quick Log to use the same shell for Recent, Favorites, System, and Templates.
4. Keep Favorites and System visible as future-ready empty sections until meal-library favorites and curated default foods are implemented.
5. Extract onboarding choice-card presentation into a separate shared choice-card primitive, because onboarding choices are not the same interaction pattern as expandable food/log sections.

This preserves the separation between reusable section/list cards and onboarding choice cards instead of forcing unrelated surfaces into one universal card abstraction.


## Food icon identity phase — 2026-05-08

- Food creation uses a shared global icon picker, not a feature-local picker.
- `foodIconId` is optional and normalized through the domain layer.
- Food details prefer `foodIconId`; if no icon is selected, they fall back to the existing meal category icon for breakfast, lunch, dinner, or snack.
- Quick Add and Food Library template create/edit both consume the shared `MealComposerForm` and `FoodIconPickerField`.
- Shared food icon UI belongs in `src/components/ui`; the icon registry belongs in `src/domain/foodIcons.js`.
- The single active food icon source of truth is `docs/redesign/food-icons.md`; do not recreate separate food-icon batch, library, master-list, or implementation-rule documents.

## Shared composer modal sizing and mobile snap behavior — 2026-05-18

All `BottomComposer` consumers must use the shared shell as the source of truth for modal sizing. Composer sheets should keep one consistent visual height per presentation mode, regardless of whether the body has many rows, few rows, filtered search results, or empty states. Header and footer stay visible; only the middle body scrolls.

On mobile and smaller viewports, the drag handle is interactive: drag down closes through the existing `onClose`, while drag up expands the sheet to the larger snap height. Desktop centered composers remain non-draggable. Do not implement drag logic inside individual composer consumers.

Icon-only controls inside composer fields should reuse the shared `IconButton` interaction treatment instead of bespoke hover/press styles when the control is visually an action button.

Implementation guardrail: do not change food logging behavior, macro calculations, Set Icon selection logic, template logic, Firebase/auth/billing/ads/analytics, or routing when refining shared composer sizing or drag behavior.

## Shared composer continuous resize standard — 2026-05-18

The shared `BottomComposer` owns draggable composer resizing for both desktop centered modals and mobile bottom sheets. Dragging the handle must resize the composer continuously with the pointer movement, not snap between only collapsed and expanded states. Dragging down past the close threshold should close through the existing `onClose` handler. Dragging up should increase height only within the shared maximum viewport limit.

All composer windows should start from the same shared default height and width unless a future change explicitly introduces a new shared size token. Content changes inside a composer, such as filtering Set Icon search results, must not shrink the modal shell; only the middle body section should scroll.

Implementation guardrail: resizing behavior belongs in `BottomComposer` and its CSS module. Do not duplicate drag logic in screen-specific composers, and do not alter food logging, macro calculations, Set Icon selection, Firebase/auth/billing/ads/analytics, or routing when adjusting this shell behavior.

## Food icon batch 10 implementation checkpoint — 2026-05-19

Batch 10 completes the active 100-icon plan with drinks and common add-ons. The approved scope is fixed to `protein-shake`, `smoothie`, `coffee`, `tea`, `juice`, `soda`, `almonds`, `peanut-butter`, `olive-oil`, and `salad-dressing`. These icons belong only in the shared food-icon asset layer (`public/food-icons/`), the shared icon registry (`src/domain/foodIcons.js`), and the single source-of-truth documentation (`docs/redesign/food-icons.md`).

The active icon rollout is now complete at 100 icons. Future icon work must not add more icons casually. Any expansion must start with a duplicate-risk review against the existing 100 icons, must be approved as a new scope, and must keep the individually generated asset workflow. Contact sheets, multi-icon boards, and sheet-cropped production assets remain rejected.

Implementation guardrail: do not change Set Icon picker layout, shared composer behavior, food logging behavior, macro calculations, or other business logic while integrating this batch.

## Food icon batch 09 implementation checkpoint — 2026-05-19

Batch 09 is the snacks-and-desserts batch in the active 100-icon plan. It uses the approved individual-generation workflow: generate each icon as a separate file, reject contact sheets or multi-icon boards, get visual approval first, then export repo-ready assets with transparent outer backgrounds.

The approved batch 09 scope is fixed to `potato-chips`, `popcorn`, `crackers`, `cookie`, `cake-slice`, `donut`, `chocolate-bar`, `ice-cream`, `muffin`, and `granola-bar`. These belong only in the shared food-icon asset layer (`public/food-icons/`), the shared icon registry (`src/domain/foodIcons.js`), and the single source-of-truth documentation (`docs/redesign/food-icons.md`).

Implementation guardrail: do not change Set Icon picker layout, shared composer behavior, food logging behavior, macro calculations, or other business logic while integrating this batch.

## Food icon batch 08 implementation checkpoint — 2026-05-18

Batch 08 is the grains, beans, and plant-protein batch in the active 100-icon plan. It follows the approved individual preview-first workflow: generate the 10 icons one by one, get visual approval first, then export repo-ready assets with transparent outer backgrounds. Do not use contact sheets, multi-icon boards, or sheet-cropped artwork as production assets.

The approved batch 08 scope is fixed to `quinoa`, `lentils`, `chickpeas`, `black-beans`, `kidney-beans`, `tofu`, `hummus`, `mashed-potato`, `brown-rice`, and `cereal-bowl`. These belong only in the shared food-icon asset layer (`public/food-icons/`), the shared icon registry (`src/domain/foodIcons.js`), and the single source-of-truth documentation (`docs/redesign/food-icons.md`).

Implementation guardrail: do not change Set Icon picker layout, shared composer behavior, food logging behavior, macro calculations, or other business logic while integrating this batch.

## Food icon batch 07 implementation checkpoint — 2026-05-18

Batch 07 is the common-vegetables batch in the active 100-icon plan. It must use the same approved individual-generation workflow as batch 06: generate icons one by one, get visual approval first, then export repo-ready assets with transparent outer backgrounds. Do not use contact sheets, multi-icon boards, or sheet-cropped artwork as production assets.

The approved batch 07 scope is fixed to `broccoli`, `carrot`, `cucumber`, `tomato`, `bell-pepper`, `spinach`, `mushroom`, `onion`, `cauliflower`, and `green-beans`. These belong only in the shared food-icon asset layer (`public/food-icons/`), the shared icon registry (`src/domain/foodIcons.js`), and the single source-of-truth documentation (`docs/redesign/food-icons.md`).

Implementation guardrail: do not change Set Icon picker layout, shared composer behavior, food logging behavior, macro calculations, or other business logic while integrating this batch.

## Food icon batch 06 implementation checkpoint — 2026-05-18

Batch 06 is implemented as the first prepared-meal extension after the approved 50-icon baseline.

Implementation decisions:

- Continue using `docs/redesign/food-icons.md` as the only active food icon documentation source.
- Keep the active rollout capped at 100 icons total.
- Use the approved rice bowl and saved repo icons as the visual baseline for batch generation and QA.
- Batch 06 uses meal-style icons instead of duplicate single-food aliases:
  - `shawarma-plate`
  - `kebab-plate`
  - `curry-bowl`
  - `biryani`
  - `fried-rice`
  - `stir-fry`
  - `soup-bowl`
  - `poke-bowl`
  - `falafel-plate`
  - `lasagna`
- Avoid duplicate replacements such as `white-rice`, `sweet-potato`, `fries`, `burger-meal`, `sandwich-meal`, `pasta-meal`, `salad-bowl`, `wrap-meal`, `oatmeal-bowl`, `pancake-plate`, `yogurt-bowl`, `sushi-plate`, and `bread-roll` because those are already covered by approved icons.

Future batch rules:

- Batch 07 is the next implementation batch.
- Do not add new icon names without first checking `src/domain/foodIcons.js` and `docs/redesign/food-icons.md` for duplicate concepts.
- Keep assets in `public/food-icons/` as optimized 256px WebP files with transparent outer backgrounds.
- Do not change picker/composer behavior while adding icon assets unless the user explicitly asks for a UI fix.
