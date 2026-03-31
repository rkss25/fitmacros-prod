# FitMacros — Session Changelog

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

## 2026-03-31 — Hero history hydration + chart frame alignment

### Verified status before change
- Dashboard hero trend cards were reading `historyDays` from `dailyLogStore`, but `DashboardScreen` was not loading the last 7 history summaries on mount.
- Because of that, the hero trend cards only reflected whatever sparse history happened to already be present in store, which in the reported case was effectively the current day only.
- Calorie History and Macro Trend were both using Recharts, but their chart frames were not explicitly standardized to the same fixed chart height used across the hero set.
- Calorie History was still using a bar/composed presentation while Macro Trend used an area chart, so the two lower hero cards did not feel like the same family.

### Files changed
- `src/features/dashboard/DashboardScreen.jsx`
- `src/features/dashboard/components/hero/heroCardPrimitives.js`
- `src/features/dashboard/components/hero/CaloriesHeroCard.jsx`
- `src/features/dashboard/components/hero/MacroAdherenceHeroCard.jsx`
- `src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`
- `src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`

### What changed
**`src/features/dashboard/DashboardScreen.jsx`**
- Added `useLoadHistoryDaysAction` and a mount effect to load the latest 7 history summaries for the Today dashboard hero cards.
- This keeps the change local to dashboard hydration instead of moving chart data logic into the hero components.

**`src/features/dashboard/components/hero/heroCardPrimitives.js`**
- Added shared hero constants for donut size and lower-chart frame height.
- Added a shared hero title icon helper so all four hero cards use the same title treatment.

**`src/features/dashboard/components/hero/CaloriesHeroCard.jsx`**
- Kept the approved donut pattern.
- Standardized the title treatment to use the shared icon/title row.
- Kept the current aligned Calories/Macro Adherence structure.

**`src/features/dashboard/components/hero/MacroAdherenceHeroCard.jsx`**
- Standardized the title treatment to use the shared icon/title row.
- Kept the current aligned Calories/Macro Adherence structure and existing overall adherence calculation.

**`src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`**
- Rebuilt as a simple Recharts area chart.
- Uses the same fixed chart frame height and chart margin rhythm as Macro Trend.
- Still computes on-target consistency from the same last-7-day window, but now presents it in the same lower-hero visual language.

**`src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`**
- Standardized title treatment with shared icon/title row.
- Standardized chart frame height and top margin to match Calorie History exactly.

### Why this change belongs here
- History hydration belongs in `DashboardScreen` because it is screen-level data loading, not hero rendering logic.
- Chart size alignment belongs in shared hero primitives and hero card internals because it is presentation standardization.
- No widget system behavior, ordering, or composer behavior was changed in this pass.

## 2026-03-31 — Hero card polish correction pass

### Verified issue set
- Calories and Macro Adherence donut charts were not centered cleanly within the shared frame.
- Calories active highlight could visually crowd the value block.
- Macro Adherence was still using intake-over-target instead of strict adherence.
- Macro Trend footer values were incorrectly using adherence-tone coloring.
- The 7-day trend builders were using `toISOString()`-based date keys, which could miss local-day history entries.
- Hero and highlight title icons needed vertical alignment cleanup.

### Files changed
**`src/features/dashboard/components/hero/heroCardPrimitives.js`**
- Added shared strict adherence calculation.
- Added shared local 7-day day-key builder and logging streak helper.
- Standardized hero card height and donut sizing.
- Tightened hero title icon vertical alignment.

**`src/features/dashboard/components/hero/CaloriesHeroCard.jsx`**
- Centered and slightly reduced the donut.
- Tightened the outer active ring so it no longer crowds the value cluster.
- Added a colored flame icon to the streak line.
- Wired streak from loaded history days.

**`src/features/dashboard/components/hero/MacroAdherenceHeroCard.jsx`**
- Centered and slightly reduced the concentric donut composition.
- Switched macro adherence to strict target-following percentages capped at 100.
- Matched the footer label treatment to Macro Trend with dot + uppercase full label.
- Kept adherence-tone coloring only on this hero.

**`src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`**
- Renamed the visible title to `Calorie Trend`.
- Switched the 7-day builder to local day keys.
- Kept the compact LOGGED / TARGET / STREAK footer row.

**`src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`**
- Switched the 7-day builder to local day keys.
- Kept the header legend in uppercase full labels with dots.
- Returned footer values to neutral text because this card shows composition, not adherence.

**`src/features/dashboard/DashboardScreen.jsx`**
- Passed `historyDays` into Calories for streak rendering.

**`src/features/dashboard/components/HeroSection.jsx`**
- Bumped the shared hero minimum height and enforced equal-height grid rows.

**`src/features/dashboard/components/HighlightsSection.jsx`**
- Tightened highlight title icon vertical alignment.

**`src/features/dashboard/lib/highlightsWidgets.js`**
**`src/features/dashboard/lib/highlightsWidgets.jsx`**
**`src/components/ui/MealComposerForm.jsx`**
**`src/components/ui/MacroSplitPreview.jsx`**
- Normalized `Macro Split` casing.


## 2026-03-31 — Hero alignment follow-up pass

### Verified issue set
- Hero and highlight title icons were still sitting slightly low relative to the title text.
- Calories logged value needed to stay neutral, with adherence color reserved for adherence-only metrics.
- Macro Trend still carried a redundant header legend even though footer labels already identify the series.
- Calorie Trend needed DAILY AVG. instead of LOGGED, plus a flame-marked streak chip.
- Dashboard trend hydration still needed a safer fetch window to avoid edge-day omissions in the 7-day hero charts.

### Files changed
**`src/features/dashboard/components/hero/heroCardPrimitives.js`**
- Reduced shared donut size slightly.
- Nudged hero title icons up for better optical alignment with labels.

**`src/features/dashboard/components/hero/CaloriesHeroCard.jsx`**
- Kept logged kcal neutral in the footer.
- Reduced donut radii and softened the active outer highlight so the chart sits more cleanly within the frame.

**`src/features/dashboard/components/hero/MacroAdherenceHeroCard.jsx`**
- Reduced concentric ring radii so the chart sits more centrally and leaves cleaner breathing room around the label block.

**`src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`**
- Removed the top-right legend because the footer chips already identify the macro series.

**`src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`**
- Replaced LOGGED with DAILY AVG.
- Added a flame icon to the streak chip.

**`src/features/dashboard/components/HighlightsSection.jsx`**
- Nudged highlight widget icons up to align better with widget titles.

**`src/features/dashboard/DashboardScreen.jsx`**
- Expanded and forced the dashboard history fetch window so the hero trends have a safer buffer for the latest 7-day display.

## 2026-03-31 — Hero timezone + shared chart tokens + carousel drag
- replaced the dashboard 10-day Today fetch workaround with the correct 7-day local-day flow
- shared chart semantic colors and empty-track token between hero cards and highlight widgets
- enabled pointer drag scrolling whenever the hero section renders in carousel mode
- tightened hero/highlight title icon alignment in the touched dashboard scope

## 2026-03-31 — Hero carousel native scroll recovery

### Verified status before change
- `HeroSection.jsx` had custom pointer drag handlers layered onto the hero carousel.
- The carousel track also set a restrictive touch interaction style, which degraded the previously smooth native swipe behavior on mobile.
- Desktop resized-carousel interaction also felt sticky because the content area behaved like a dragged surface instead of a plain horizontal scroller.

### Files changed
- `src/features/dashboard/components/HeroSection.jsx`

### What changed
- Removed the custom pointer drag interaction layer from the hero carousel.
- Restored the carousel to plain native horizontal scrolling/swiping behavior.
- Kept bullet navigation and existing carousel/grid mode switching unchanged.
- Kept the fix fully contained to `HeroSection.jsx` so no hero card internals or composer behavior were affected in this recovery pass.
