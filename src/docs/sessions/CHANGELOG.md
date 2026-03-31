# FitMacros — Session Changelog

---

## Session: 2026-03-31 (Part 3)

### Phase / Items
Hero cards revamp follow-up — containment fixes and composer verification

### Goal
Verify whether the shared composer changed between the provided baseline and latest repos, restore the intended web-vs-mobile composer presentation rule, fix hero regressions introduced during the Recharts revamp, and keep the blast radius limited to the touched scope.

### Verification Summary
- Compared the provided baseline and latest repos directly.
- The only repo differences between those two archives were hero files under `src/features/dashboard/components/hero/` plus `HeroSection.jsx`.
- `BottomComposer.jsx` and `mobileViewport.js` were unchanged between the two repos, which means the web composer issue was not introduced by the hero revamp diff itself.
- The composer behavior still needed a guarded fix because the current presentation logic was using touch detection, which can incorrectly classify desktop touchscreen devices as bottom-sheet layouts.

### Files Changed

**`src/components/ui/BottomComposer.jsx`**
Adjusted adaptive presentation logic so composer placement follows the user-approved rule: centered on web-width layouts, bottom-sheet on mobile-width layouts. This removes the desktop touchscreen false-positive path that could force web composers to open at the bottom.

**`src/features/dashboard/components/hero/heroCardPrimitives.js`**
Expanded shared hero primitives with title-icon helpers and shared calculation helpers used by the hero cards. This keeps the follow-up polish in the shared hero layer rather than scattering repeated styling logic across cards.

**`src/features/dashboard/components/hero/CaloriesHeroCard.jsx`**
Fixed active-shape clipping by increasing chart bounds and tightening radii. Restored calories accent alignment to the same orange family used by the Calories highlight widget. Kept the right-side value layout and removed the React key-spread warning from footer chip rendering.

**`src/features/dashboard/components/hero/MacroAdherenceHeroCard.jsx`**
Kept the verified repo formula for the main macro adherence score while moving the primary `%` cluster to the right so it matches the Calories card rhythm. Preserved Recharts-only rendering, cleaned the layout, and kept the macro chips compact.

**`src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`**
Added a subtle hero-appropriate icon to align the card with the shared hero title treatment.

**`src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`**
Added a subtle hero-appropriate icon to align the card with the shared hero title treatment.

### Decisions
- Composer presentation now follows viewport width rather than touch capability because the product rule is web = centered, mobile = bottom-sheet.
- Macro Adherence main number keeps the repo’s current average-of-active-macro-percent logic for this pass because the user asked for verification first, and the same logic existed in both the provided baseline and latest repos.
- Calories hero uses the same orange accent family as the Calories highlight widget for stronger cross-widget consistency.
- Only the smallest containment-oriented files were touched; no widget-system or dashboard business logic was broadened.

### What to do next session
- Re-validate hero visuals in both light and dark themes.
- If the product direction changes, revisit whether Macro Adherence should move from “average completion %” to a stricter alignment score.


---

## Session: 2026-03-31 (Part 2)

### Phase / Items
Ad-hoc UI work — Hero Cards v2: fixes, new cards, OVERVIEW/ENTRIES labels, Customize composer

### Goal
Fix CaloriesHeroCard visual issues (center overlap, track visibility). Fix MacroAdherenceHeroCard (arcs too tight, too light). Replace MealTiming with CalorieHistoryHeroCard. Replace MacroSplit with MacroTrendHeroCard. Add OVERVIEW section label + Customize button + real composer with toggle logic. Add ENTRIES section label above the log card. Wire hero widget state through uiStore. Trigger chart re-animation on carousel swipe.

### Files Changed

**`src/features/dashboard/lib/heroWidgets.js`**
Full rewrite. Uses Object.freeze pattern matching highlightsWidgets exactly. Adds CALORIE_HISTORY and MACRO_TREND IDs, removes old MEAL_TIMING / MACRO_SPLIT. Exports DEFAULT_ACTIVE_HERO_WIDGET_IDS (['calories'] only), sanitizeActiveHeroWidgetIds (always ensures calories is first), getHeroWidgetCatalog, getHeroWidgetById. HERO_STORAGE_KEY = 'dashboard-hero-widgets'. Each catalog entry has label + description + icon + pinned flag.

**`src/stores/uiStore.js`**
Additive only. Added: getInitialDashboardHeroWidgets() initialiser, dashboardHeroWidgets field in store state, setDashboardHeroWidgets action, toggleDashboardHeroWidget action (Calories cannot be toggled off). Updated resetUi() to include dashboardHeroWidgets reset.

**`src/stores/uiStore.selectors.js`**
Additive only. Added useDashboardHeroWidgets, useSetDashboardHeroWidgetsAction, useToggleDashboardHeroWidgetAction. All existing selectors preserved verbatim.

**`src/features/dashboard/components/HeroSection.jsx`**
Significant update. Added: OVERVIEW eyebrow label + Customize Button (sectionEyebrowTextStyle, compactUtility variant — same pattern as HIGHLIGHTS/Manage). HeroCustomizeComposer: uses BottomComposer (shared, handles device-adaptive presentation internally), catalog list with Pinned/Active/Full/Add badges, toggleWidget on click. animationKey state — increments on carousel scroll change and on bullet click, passed to each card via React.cloneElement so recharts re-runs mount animation. Removed old HeroTemplateComposer stub. Preserved all carousel/grid/bullet/placeholder logic verbatim.

**`src/features/dashboard/components/hero/CaloriesHeroCard.jsx`**
Fixed: donut is 110px, no text inside it — keeps the ring clean. Adherence % and "remaining" live exclusively in the right copy block. Track arc uses `color-mix(in srgb, var(--text) 10%, transparent)` — visible in both light and dark. Pill backgrounds use `color-mix(in srgb, var(--text) 5%, transparent)` — theme-safe. animationKey prop accepted and passed to PieChart key for re-animation.

**`src/features/dashboard/components/hero/MacroAdherenceHeroCard.jsx`**
Rebuilt from scratch. Replaced recharts RadialBarChart with hand-rolled SVG concentric rings — full control over stroke width (8px), gap between rings (5px gap between 3 rings), track opacity. Track: `color-mix(in srgb, var(--text) 10%, transparent)`. Fill arc: macro color token at full opacity with CSS transition for smooth fill animation. animationKey resets the SVG key for re-animation.

**`src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`** (replaces MealTimingHeroCard)
New. recharts ComposedChart. 7 bars (last 7 days) colored green when on target (within 15%), macro-kcal otherwise, neutral when no data. Dashed ReferenceLine at targetKcal. YAxis label-aligned. Consistency score badge top-right: "5/7 on target" colored green/yellow/red. Footer shows logged days count and daily target.

**`src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`** (replaces MacroSplitHeroCard)
New. recharts AreaChart stacked. 7-day protein/carbs/fat in kcal (using 4/4/9 conversion). Each area has gradient fill (55% → 10% opacity, theme-safe via CSS var stopColor). CartesianGrid horizontal only. Custom tooltip with per-macro kcal + total. Footer shows today's macro % split.

**`src/features/dashboard/DashboardScreen.jsx`**
Added useHistoryDays and useDashboardHeroWidgets imports. heroWidgets array now derived from activeHeroWidgetIds — only active cards are passed to HeroSection. ENTRIES section: wraps the existing log Card in a `div style={entriesSectionStyle}` with an OVERVIEW eyebrow label above it using sectionEyebrowTextStyle. DropdownSectionHeader title/count/actions unchanged. No rename of internal "Logs" title.

### Files Added
- `src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`
- `src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`

### Files Removed (from prior session delivery — superseded)
- `src/features/dashboard/components/hero/MealTimingHeroCard.jsx`
- `src/features/dashboard/components/hero/MacroSplitHeroCard.jsx`

### Decisions
- SVG concentric rings chosen over RadialBarChart for MacroAdherence — recharts stacks arcs which cannot be spaced cleanly; hand-rolled SVG gives precise control
- All track/background colors use `color-mix(in srgb, var(--text) N%, transparent)` — inverts correctly in dark mode without any extra token
- All chart fills use existing CSS var macro tokens — no hardcoded hex
- Tooltip backgrounds use `var(--surface-strong)` + `color-mix` shadow — consistent with app surface system
- cloneElement used in HeroSection to inject animationKey into card props without modifying the widgets array shape in DashboardScreen
- require('react') inside cloneWithAnimationKey is safe because React is already in scope in the module context; wrapped in try/catch for safety
- ENTRIES label implemented as a wrapping div with sectionEyebrowTextStyle — does not touch DropdownSectionHeader internals
- Default hero widgets = ['calories'] only — user sees Calories + placeholder on first load

### What to do next session
- Continue Phase 1 critical fixes (1.1–1.10)
- Optionally: delete MealTimingHeroCard.jsx and MacroSplitHeroCard.jsx from the repo if still present from prior session
