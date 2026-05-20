## Quick Log Favorites and Meals Template alignment — 2026-05-20

Status: completed in the current implementation package.

- Added functional saved-food favorites through the existing template store, with short `Favorite` / `Unfavorite` menu actions and shared star controls in food details.
- Added a fixed trailing favorite indicator lane to shared food rows so star indicators stay aligned instead of drifting after variable-length names.
- Populated Quick Log's Favorites section from favorited saved templates while preserving the existing Recent, Curated placeholder, and Templates sections.
- Aligned the Meals Template `Templates` section with the Quick Log section design by reusing `LogSectionCard`, `FoodEntryList`, and `FoodEntryRow` while keeping the template action menu.
- Removed the screen-specific search/header spacing override from Meals Template so Quick Log and Meals Template share the same `SearchFilterQuickAddHeader` spacing.
- Refreshed the Meals Template overview card styling to align with the current elevated card and row surface treatment.
- Preserved template `favorite`, `foodIconId`, and recurring auto-log setup during template edit and auto-log updates, and treated favorite as UI metadata so favorite changes do not invalidate reusable Recent foods.
- No food icon assets or registry entries, curated foods, Firebase rules, auth, billing, ads, analytics, routing, or broad redesign roadmap files changed.

## Food icon batch 10 drinks and add-ons integration — 2026-05-19

Status: completed in the current implementation package after individual preview approval.

- Integrated batch 10 as 10 individually generated drink and add-on icons: `protein-shake`, `smoothie`, `coffee`, `tea`, `juice`, `soda`, `almonds`, `peanut-butter`, `olive-oil`, and `salad-dressing`.
- Exported the approved batch 10 artwork into repo-ready 256px square WebP assets with transparent outer backgrounds and centered composition inside `public/food-icons/`.
- Extended `src/domain/foodIcons.js` so the shared Set Icon picker and selected-icon rendering can use the new assets without any picker/composer logic changes.
- Updated the single canonical icon document, `docs/redesign/food-icons.md`, moving the active integrated total to 100 icons and marking the active 100-icon rollout complete.
- No picker layout, composer behavior, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## Food icon batch 09 snacks and desserts integration — 2026-05-19

Status: completed in the current implementation package after individual preview approval.

- Integrated batch 09 as 10 individually generated snack and dessert icons: `potato-chips`, `popcorn`, `crackers`, `cookie`, `cake-slice`, `donut`, `chocolate-bar`, `ice-cream`, `muffin`, and `granola-bar`.
- Exported the approved batch 09 artwork into repo-ready 256px square WebP assets with transparent outer backgrounds and centered composition inside `public/food-icons/`.
- Extended `src/domain/foodIcons.js` so the shared Set Icon picker and selected-icon rendering can use the new assets without any picker/composer logic changes.
- Updated the single canonical icon document, `docs/redesign/food-icons.md`, moving the active integrated total to 90 icons and setting batch 10 as the next pending batch.
- No picker layout, composer behavior, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## Shared composer drag sensitivity, keyboard stability, and search clear surface fix — 2026-05-19

Status: completed in the current implementation package.

- Corrected shared composer drag-to-close behavior so crossing the close threshold during a drag no longer guarantees closure if the user drags the sheet back above the threshold before release.
- Kept shared composer resizing continuous and bottom-anchored while making close decisions from the final release position, with a guarded fast downward flick close.
- Stabilized composer viewport height during mobile virtual-keyboard changes so tapping a text field does not permanently shrink the modal after the keyboard closes.
- Updated the shared `SearchField` clear button surface to match the app's subtle add/delete icon-button treatment: visible neutral default surface, green border highlight on hover/press, and no press translation.
- No picker contents, icon assets, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## Shared search field standardization — 2026-05-19

Status: completed in the current implementation package.

- Added a shared `SearchField` UI primitive so Quick Log and Set Icon use the same search input structure, clear button behavior, focus treatment, spacing, and light/dark theme styling.
- Updated the Set Icon search clear button to keep its compact 28px size while using a visible default surface, hover highlight, and no press/translate effect.
- Updated Quick Log's shared search/filter header to consume the same search field instead of maintaining a separate clear-button implementation.
- Kept picker contents, composer sizing/drag behavior, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, and routing unchanged.

## Shared composer bottom-anchored resize correction — 2026-05-19

Status: completed in the current implementation package.

- Corrected shared `BottomComposer` continuous resize so the sheet bottom edge stays anchored while only the top edge/handle moves during drag.
- Preserved drag-up resize, drag-down resize, and drag-down-to-close threshold behavior for both desktop and mobile presentations.
- Kept the header/footer fixed inside the composer and the middle body as the only scrollable area.
- No picker contents, icon assets, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## Shared composer continuous resize drag — 2026-05-18

Status: completed in the current implementation package.

- Updated the shared `BottomComposer` drag handle so both desktop centered composers and mobile bottom sheets can be resized continuously by dragging, instead of snapping only between preset states.
- Kept one shared default composer height across variants so Set Icon and other composer popups do not shrink when their internal content changes, such as after filtering search results.
- Added shared minimum and maximum height limits so composers cannot be resized too small or beyond the visible viewport.
- Preserved drag-down-to-close through the existing `onClose` path once the downward drag passes the close threshold or downward velocity threshold.
- No picker contents, icon registry, icon assets, composer business logic, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## Shared composer modal sizing and mobile snap behavior correction — 2026-05-18

Status: completed in the current implementation package.

- Standardized shared `BottomComposer` sheet height so Set Icon, Quick Add, History Adjustment, Auto-log settings, and consent composer surfaces no longer shrink or grow based on filtered/short content. The body remains the only scrollable middle region.
- Extended the mobile/small-viewport sheet handle so dragging down continues to close the sheet while dragging up expands the same sheet to the larger viewport snap instead of changing route, selection, or app state.
- Updated the Set Icon search clear action to use the shared `IconButton` interaction treatment so its hover/focus/press behavior matches the app's add/delete icon-button effect in both dark and light themes without changing the button size.
- No picker content, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## Shared composer mobile drag and mashed-potato transparency correction — 2026-05-18

Status: completed in the current implementation package.

- Re-exported `public/food-icons/mashed-potato.webp` so the mashed potato surface has solid internal fill instead of transparent cutouts that allowed the dark modal background to show through as black streaks.
- Standardized all shared `BottomComposer` callers to the same 460px desktop width so composer/modal windows do not visually drift between Quick Add, Set Icon, History Adjustment, Auto-log, template creation, and consent surfaces.
- Added mobile/small-viewport drag-down dismissal to the shared bottom-sheet handle only, keeping desktop centered composer behavior unchanged.
- Kept the composer header and footer visible while the middle body remains the scrollable section.
- No food logging logic, macro calculation, icon registry, Firebase, auth, billing, ads, analytics, routing behavior, or picker layout changed.

## Food icon batch 08 grains, beans, and plant-protein integration — 2026-05-18

Status: completed in the current implementation package after individual preview approval.

- Integrated batch 08 as 10 individually generated grain, bean, plant-protein, and side icons: `quinoa`, `lentils`, `chickpeas`, `black-beans`, `kidney-beans`, `tofu`, `hummus`, `mashed-potato`, `brown-rice`, and `cereal-bowl`.
- Exported the approved batch 08 artwork into repo-ready 256px square WebP assets with transparent outer backgrounds and centered composition inside `public/food-icons/`.
- Extended `src/domain/foodIcons.js` so the shared Set Icon picker and selected-icon rendering can use the new assets without any picker/composer logic changes.
- Updated the single canonical icon document, `docs/redesign/food-icons.md`, moving the active integrated total to 80 icons and setting batch 09 as the next pending batch.
- No picker layout, composer behavior, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## Food icon batch 07 vegetable integration — 2026-05-18

Status: completed in the current implementation package after individual preview approval.

- Integrated batch 07 as 10 individually generated vegetable icons: `broccoli`, `carrot`, `cucumber`, `tomato`, `bell-pepper`, `spinach`, `mushroom`, `onion`, `cauliflower`, and `green-beans`.
- Exported the approved batch 07 artwork into repo-ready 256px square WebP assets with transparent outer backgrounds and centered composition inside `public/food-icons/`.
- Extended `src/domain/foodIcons.js` so the shared Set Icon picker and selected-icon rendering can use the new assets without any picker/composer logic changes.
- Updated the single canonical icon document, `docs/redesign/food-icons.md`, moving the active integrated total to 70 icons and setting batch 08 as the next pending batch.
- No picker layout, composer behavior, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## Food icon batch 06 prepared-meal integration — 2026-05-18

Status: completed in the current implementation package after preview approval.

- Integrated batch 06 as 10 meal-style icons that were checked against the existing approved 50 icons to avoid duplicate naming or duplicate food concepts.
- Added `shawarma-plate`, `kebab-plate`, `curry-bowl`, `biryani`, `fried-rice`, `stir-fry`, `soup-bowl`, `poke-bowl`, `falafel-plate`, and `lasagna` to the domain icon registry and `public/food-icons/`.
- Kept the active icon rollout at 100 icons total, with 60 approved/integrated and batches 07-10 still pending.
- Updated the single canonical icon document, `docs/redesign/food-icons.md`, instead of recreating duplicate batch or master-list docs.
- No picker layout, composer behavior, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## Food icon documentation consolidation — 2026-05-18

Status: completed in the current implementation package.

- Consolidated the active food icon documentation into `docs/redesign/food-icons.md` so style rules, asset rules, architecture ownership, QA checks, duplicate-prevention rules, and the 100-icon rollout plan live in one place.
- Removed the duplicate active icon docs: `food-icon-library.md`, `food-icon-batches.md`, `food-icon-master-list.md`, and `icon-design-implementation.md`. Historical status entries below may still mention those deleted files, but they are no longer active source-of-truth documents.
- Kept batches 01-05 as the only approved integrated icon scope in this approved repo state and documented batches 06-10 as the curated remaining 50-icon plan.
- Documented that the fruit-only batch 06 attempt is rejected and must not be used as the visual or planning baseline.
- No icon assets, icon registry entries, picker behavior, composer behavior, food logging logic, macro calculation, Firebase, auth, billing, ads, analytics, or routing behavior changed.

## SEO prerender startup flash correction — 2026-05-18

Status: completed in the current implementation package.

- Kept the root SPA shell free of visible pre-rendered body content so first cold-load visits no longer flash plain static SEO text before React mounts.
- Preserved the SEO prerender script for non-root public route HTML outputs, but wrapped those static previews in the shared themed prerender shell instead of leaving raw article text directly inside `#root`.
- Added critical inline prerender fallback styling to `index.html` and aligned the global prerender fallback CSS with the current theme surface, border, text, and spacing treatment.
- No authenticated app logic, routing behavior, composer behavior, icon assets, food logging, macro calculation, Firebase, auth, billing, ads, or analytics behavior changed.

## Shared composer viewport standard correction — 2026-05-18

Status: completed in the current implementation package.

- Standardized `BottomComposer` viewport containment so the composer rail uses border-box sizing and never lets rail padding push the sheet outside the visible viewport.
- Corrected the shared sheet `max-height` calculation to avoid the invalid CSS multiplication expression that could leave centered composer footers partially clipped on shorter browser heights.
- Kept the composer header and footer visible while the shared body area remains the only scrollable middle section for meal logging/creating, Set Icon, History Adjustment, and Auto-log settings composers.
- No composer content, layout redesign, food logging logic, macro calculation, icon assets, Firebase, auth, billing, ads, or analytics behavior changed.

## Food icon picker loading and 100-icon scope optimization — 2026-05-18

Status: completed in the current implementation package.

- Optimized all currently integrated food icon WebP assets from 512px square files to 256px square files while preserving filenames, transparent outer backgrounds, centered composition, and the approved vector-style artwork direction.
- Reduced `public/food-icons/` from about 6.84 MB to about 0.91 MB across the 50 integrated icons.
- Hardened shared food icon image rendering with lazy loading, async decoding, explicit image dimensions, and non-draggable assets in `FoodIconBadge`.
- Updated the Set Icon picker to render the initial icon group immediately and append the remaining unfiltered icons in lightweight batches so the composer can become usable without waiting for every asset to mount at once.
- Updated food icon rollout docs to cap the active plan at 100 icons, with batches 01-05 complete and batches 06-10 pending.
- No Set Icon layout, modal/composer behavior, food logging logic, macro calculation, Firebase, auth, billing, ads, or analytics behavior changed.

## Bagel icon hole transparency correction — 2026-05-11

Status: completed in the current implementation package.

- Corrected `public/food-icons/bagel.webp` so the inner hole is actually transparent instead of showing a white filled center in the Quick Add selected icon and Set Icon picker.
- Removed leftover background export artifacts around the bagel asset while keeping the approved vector illustration style, centered composition, and consistent optical padding.
- No Set Icon picker layout, Quick Add logic, composer behavior, food icon registry, food logging, macro calculation, Firebase, auth, billing, ads, or analytics behavior changed.

## Food icon batch 04 individual asset integration and scroll hint contrast update — 2026-05-11

Status: completed in the current implementation package.

- Integrated batch 04 food icons as individual repo-hosted assets for bread loaf, croissant, bagel, toast, french fries, baked potato, sweet potato, corn on the cob, tortilla wrap, and dumplings.
- Exported the batch 04 assets as uniform 512px square WebP files with transparent outer backgrounds, centered composition, and consistent optical padding.
- Extended `src/domain/foodIcons.js` with the batch 04 registry entries so the Set icon picker now exposes the first 40 approved vector icons.
- Updated the shared `BottomComposer` scroll hint background to match the grey icon-button surface so the down-arrow indicator remains visible on modal surfaces.
- Updated the food icon rollout docs to mark batch 04 as done and to move current progress to 40 / 200.
- No Set icon picker layout, Quick Add business logic, food logging, macro calculation, Firebase, auth, billing, ads, or analytics behavior changed.

## Quick add composer height and shared scroll hint fix — 2026-05-11

Status: completed in the current implementation package.

- Updated the shared `BottomComposer` sizing rules so centered composers with footer actions use the available viewport height more aggressively instead of clipping the bottom action rail.
- Kept the footer always visible by constraining the composer shell height and letting the body area remain the scrollable middle section.
- Added the shared onboarding-style down-arrow scroll hint to `BottomComposer` whenever more composer content exists below the fold.
- No Quick Add business logic, food logging behavior, macro calculation, Firebase, auth, billing, ads, or analytics behavior changed.

## Food icon internal transparency hardening — 2026-05-11

Status: completed in the current implementation package.

- Re-exported `rice-bowl.webp`, `milk-carton.webp`, and `cottage-cheese.webp` with solid internal foreground fills so dark modal surfaces can no longer show through the food/carton artwork.
- Preserved transparent outer backgrounds, centered 512px WebP canvases, and the approved vector illustration direction.
- Kept `cottage-cheese.webp` on the newer more cheese-like curd artwork while hardening the internal fill treatment.
- No Set icon layout, picker behavior, icon registry, food logging, macro calculation, Firebase, auth, billing, ads, or analytics behavior changed.

## Bottom composer nested modal and mobile layout regression correction — 2026-05-11

Status: completed in the current implementation package.

- Corrected Set Icon to open as a document-level overlay above Quick Add while keeping the search input unfocused on open.
- Restored Set Icon title and helper copy to centered header alignment.
- Centered the fixed-size Set Icon grid columns so the left and right margins stay balanced without changing icon slot size.
- Fixed centered composer viewport sizing so footer actions remain visible when the browser height is reduced.
- Preserved the meal composer identity row on mobile so the icon and macro summary keep the same horizontal relationship as desktop.
- No food icon assets, food logging, macro calculation, Firebase, auth, billing, ads, or analytics behavior changed.

## Food icon batch 03 individual asset integration — 2026-05-11

Status: completed in the current implementation package.

- Integrated batch 03 food icons as individual repo-hosted assets for bacon, sausage, omelet, yogurt bowl, cheese wedge, milk carton, cottage cheese, pancakes, waffles, and oatmeal.
- Exported the batch 03 assets as uniform 512px square WebP files with actual alpha transparency, centered composition, and consistent optical padding.
- Extended `src/domain/foodIcons.js` with the batch 03 registry entries so the Set icon picker now exposes the first 30 approved vector icons.
- Updated the food icon rollout docs to mark batch 03 as done and to move current progress to 30 / 200.
- No Set icon UI, CSS, layout, domain normalization aliases, food logging, macro calculation, Firebase, auth, billing, ads, or analytics behavior changed.

## Food icon batch 02 individual asset integration — 2026-05-11

Status: completed in the current implementation package.

- Integrated batch 02 food icons as individual repo-hosted assets for sandwich, taco, pasta, noodles, burrito, hot dog, chicken breast, salmon fillet, meatballs, and pork chop.
- Exported the batch 02 assets as uniform 512px square WebP files with actual alpha transparency, centered composition, and consistent optical padding.
- Extended `src/domain/foodIcons.js` with the batch 02 registry entries so the Set icon picker now exposes the first 20 approved vector icons.
- Updated the food icon rollout docs to mark batch 02 as done and to move current progress to 20 / 200.
- No Set icon UI, CSS, layout, domain normalization aliases, food logging, macro calculation, Firebase, auth, billing, ads, or analytics behavior changed.

## Food icon batch 01 direct source asset correction — 2026-05-10

Status: completed in the current implementation package.

- Replaced the batch 01 vector icon assets again, this time using the direct approved icon source images instead of cropped composite-sheet exports.
- This is an asset-only correction intended to fix clipping / flat-edge rendering issues in the picker and in the selected icon preview.
- The Set icon picker layout, slot sizing, search box, modal surface, and icon registry were intentionally left unchanged.

## Food icon batch 01 padding correction — 2026-05-10

Status: completed in the current implementation package.

- Re-exported all batch 01 vector icon assets with additional transparent safe padding.
- The Set icon picker layout, slot size, search field, and modal behavior were intentionally left unchanged.
- This fixes the visual clipping/cutting seen in the picker without changing approved UI layout.
- No unrelated food logging, macro calculations, navigation, Firebase, auth, billing, or analytics behavior changed.

## Food icon batch 01 asset replacement — 2026-05-10

Status: completed in the current implementation package.

- Replaced the previous batch 01 food icon assets with the approved clean vector-style artwork from the verified icon sheet.
- Kept the Set icon picker behavior unchanged from the approved fixed-slot implementation.
- Kept only vector-backed food icons in the picker during QA.
- Updated `src/domain/foodIcons.js` so batch 01 exposes exactly the 10 approved vector icons.
- Updated redesign documentation and master list progress to 10/200 done.
- No unrelated food logging, macro calculations, navigation, Firebase, auth, billing, or analytics behavior changed.

## Food icon picker fixed-slot correction — 2026-05-10

Status: completed in the current implementation package.

- Restored the Set icon composer body to a fixed review height so filtering/searching does not shrink or resize the modal.
- Removed the browser-native search clear control by using the shared text-input pattern, leaving only the app clear button.
- Changed the vector icon picker grid to fixed-size icon slots instead of equally distributed row columns.
- Kept visible icon labels hidden while preserving accessible labels.
- No unrelated business logic, logging, macros, Firebase, or navigation behavior changed.

## Food icon picker layout correction — 2026-05-10

Status: completed in the current implementation package.

- Fixed the Set icon search icon placement by wrapping it in a positioned slot so it stays inside the search field.
- Reduced picker icon display back to the compact shared small badge size so the vector icons do not overpower the modal.
- Kept visible icon names hidden for the vector-only QA pass while preserving accessible labels.
- Tightened the picker content height and grid spacing so the three-icon pilot does not create a large empty panel.
- No unrelated business logic, logging, macros, Firebase, or navigation behavior changed.

## Food icon picker visibility and search correction — 2026-05-10

Status: completed in the current implementation package.

- Moved the three vector pilot assets to stable public `/food-icons/` paths so they render directly in the app instead of relying on bundled imports during this review pass.
- Added image-load fallback behavior in `FoodIconBadge` so a failed asset never leaves an invisible picker option.
- Updated the Set icon search field to follow the Quick Log search treatment with a leading search icon, matching padding, and clear button behavior.
- Kept visible picker labels hidden while preserving accessible labels, and increased the icon display size for easier visual QA.
- No unrelated business logic, logging, macros, Firebase, or navigation behavior changed.

## Food icon picker visibility correction — 2026-05-10

Status: completed in the current implementation package.

- Corrected the vector icon picker delivery by including the shared badge CSS and picker CSS updates required for visible asset rendering.
- The Set icon picker now shows only the three vector icons during QA and hides the visible text labels while preserving accessible labels.
- Picker icon display uses the larger shared badge size so the vector art is easier to review.
- No unrelated business logic, logging, macros, Firebase, or navigation behavior changed.

## Food icon vector batch 01 optimization + focused picker — 2026-05-10

Status: completed in the current implementation package.

- Optimized the three batch 01 vector food icon assets to reduce file size while keeping the approved visual direction.
- Limited the Set icon picker to only the current vector-style batch so visual review is easier and non-vector emoji options do not distract from QA.
- Kept the shared `FoodIconBadge` asset rendering path, but removed the earlier lazy image loading behavior for these visible icons to improve perceived loading speed.
- Updated `docs/redesign/food-icon-library.md` and `docs/redesign/food-icon-batches.md` so the focused-picker review state and optimization pass are now documented.
- No unrelated business logic, logging, macros, Firebase, or navigation behavior changed.

## Food icon vector batch 01 pilot — 2026-05-10

Status: completed in the current implementation package.

- Integrated the first repo-hosted vector-style food icon batch in the shared food icon system.
- Batch 01 currently replaces emoji rendering only for `chicken`, `steak`, and `salad`.
- The shared `FoodIconBadge` component now renders custom assets when a food ID has an approved asset, and keeps emoji rendering for all remaining food IDs.
- The new assets are optimized WebP files placed in `src/assets/food-icons/` to keep the pilot lighter than the earlier raster test.
- Added `docs/redesign/food-icon-library.md` and `docs/redesign/food-icon-batches.md` so the approved direction and current batch inventory stay documented.
- No logging, quick-log behavior, food calculations, Firebase, auth, billing, or analytics logic changed.

## Latest meal composer surface and inline macro alignment refinement — 2026-05-09

Status: completed in the current implementation package.

- Meal composer now places the food icon and compact macro split on one shared horizontal identity row: icon, kcal ring, macro legend, and values.
- The meal composer and Food Details popup surfaces now use the shared food-entry card surface instead of the darker bottom-nav surface.
- The empty food icon picker target uses a darker food-entry-derived surface and slightly larger touch/visual space so the top composer section feels less cramped.
- This is presentation-only: no logging, macro calculation, template, dashboard, Firebase, auth, billing, ads, or analytics behavior changed.

## Latest quick-add composer and Today ring refinement — 2026-05-09

Status: completed in the current implementation package.

- Quick Add bottom composer can opt into centered header copy; the one-off Quick Add composer uses it for the title and description only.
- Meal composer macro split now appears directly below the food icon and uses the compact Food Details-style presentation instead of spanning the lower form area.
- Food Details, the meal-composer macro split surface, and the bottom composer shell continue to use `--bottom-nav-surface`; empty icon/ring placeholders now use the darker food-entry surface token for visual parity with food rows.
- Today hero calorie ring sizing was increased again while keeping the existing Recharts implementation and compact five-digit number behavior.

## Latest small UI refinement — macro labels, helper icon, composer fields, food details, hero number fit — 2026-05-09

Status: completed in the current implementation package.

- Macro split labels now use title case instead of all caps and preserve the shared Protein → Carbs → Fats order.
- Food Details uses the same Protein → Carbs → Fats ordering and removes the inner donut center border treatment.
- Shared inline helper info icons use a subtler background treatment with a lighter icon stroke instead of a louder oversized icon.
- Meal composer field labels now align with the approved onboarding label typography/color direction, and the category select control has a custom padded chevron so the icon does not sit against the right edge.
- The Set icon bottom composer copy is shorter, and the picker keeps the meal-composer left-aligned header presentation.
- Today hero values compact five-digit numbers to `K` notation while keeping full values in accessible labels, and the calorie/macro rings are slightly larger to avoid center value collisions.

## Quick refinement — guidance icon, curated section, shared quick-log row parity, compact food details

Status: completed in the current implementation package.

- Restored Today guidance to the previous guidance/analysis icon direction and changed only the Quick Log curated/system icon.
- Renamed Quick Log `System` to `Curated`.
- Removed Quick Log row drift by aligning Recent and Templates with the same shared `FoodEntryRow` usage pattern and surfaced action treatment used on Today.
- Kept Quick Log rows free of date, time, and category metadata.
- Reduced the food-details popup footprint, made the panel background solid, and removed the hero icon tile background so the icon is borderless.

## Latest verified shared quick log alignment — 2026-05-08

Status: completed in the current implementation package.

- Onboarding, Today, and Quick Log now share a centralized `src/components/ui/appIcons.js` icon registry for the touched redesign scope so screen-level system icons are intentionally different instead of reusing the same symbol.
- Today guidance no longer shares the same symbol as Quick Log system.
- Quick Log no longer exposes per-section sort actions. Recent and Templates now default to descending/newest-first ordering to match Today behavior.
- Quick Log food rows now remove visible date, time, and food-category metadata.
- Shared food-row detail popup now follows the approved food-detail reference direction: centered icon placeholder, food title, kcal donut, and macro breakdown percentages.
- The meal-category icon from Today is now reused as the temporary food-detail placeholder icon.
- Dead quick-log sorting state/imports and obsolete shared-row metadata plumbing in the touched scope were removed.

## Today final audit correction — 2026-05-07

Status: completed in the current audit package.

- The Today hero date is now date-only text, for example `May 7, 2026`.
- The non-interactive calendar selector icon remains removed.
- The `Today,` prefix is removed from both visible text and the date row ARIA label.
- The uploaded repository was audited against `docs/redesign`; the implementation is broadly aligned after this correction and generated-artifact cleanup.
- `dist/` must not be kept in source packages because it is generated build output and is rejected by `scripts/check-generated-artifacts.mjs`.

## Latest verified Today hero correction — 2026-05-07 (visible centered Recharts rings + fast shell render)

Delivered as a focused correction after visual review showed the Recharts charts were present in code but not visibly centered/rendering in the Today hero.

Current verified behavior:

- `TodaySummaryHeroCard.jsx` keeps Recharts for the central kcal-left ring and protein/carbs/fat macro rings.
- Recharts rings must be visible around their center labels; do not leave only the text values visible.
- The ring chart layer uses the normal ring container dimensions and responsive center positioning, not detached fixed pixel coordinates that can drift or disappear.
- Completed/onboarded users should see the authenticated app shell as soon as auth/profile/onboarding state is known; Today data can refresh after render instead of holding the UI behind a blank/fullscreen loader.
- The verified-unused legacy `CaloriesHeroCard.jsx` was removed so it cannot be mistaken as the active Today hero implementation.

Future guardrails:

- Do not replace the Today hero Recharts rings with custom SVG.
- Do not keep dead legacy Today hero files after import/search verification shows they are unused.
- Do not block completed users from seeing the app shell just because daily dashboard data is still refreshing.
- No dashboard engine, macro calculation, food logging behavior, guidance, auth provider logic, onboarding behavior, public pages, async delete, toast, bottom nav, Firebase, billing, ads, or analytics logic should be changed for this rule.

## Latest verified Today hero correction — 2026-05-07 (Recharts calorie + macro rings)

Delivered as a focused correction after review clarified that the approved Today hero layout should keep Recharts for the calorie ring and protein/carbs/fat macro rings.

Current verified behavior:

- `TodaySummaryHeroCard.jsx` keeps the approved Today layout: centered date, eaten metric, central kcal-left ring, burned estimate, and three macro rings below.
- The Today calorie ring and macro rings are rendered with Recharts `PieChart` / `Pie` / `Cell`, not custom SVG circles.
- The temporary custom SVG ring implementation has been removed from the Today hero.
- Ring center labels, macro labels, spacing, and card composition stay aligned with the approved current UI.

Future guardrails:

- Do not replace Today hero calorie/macro rings with custom SVG unless the user explicitly approves removing Recharts.
- Future ring refinements should build on the Recharts implementation and preserve the current layout unless a new UI direction is approved.
- No dashboard engine, macro calculation, logging behavior, guidance, auth, onboarding, public pages, bottom nav, async delete, toast, Firebase, billing, ads, or analytics logic should be changed for this rule.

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
- Corrected later: Today hero rings now use Recharts inside the approved layout instead of custom SVG circles.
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

- Added the brain/domain burned-calorie estimator for the Today hero. `Burned` now represents estimated calories burned so far today using resting, TEF, and activity curves from `buildEngineDashboardBurnEstimate`, not a flat elapsed-day TDEE fraction.

### Quick Log shared card migration — 2026-05-08

Status: First shared-card migration pass implemented.

- The Today meal-category card shell is now represented by a shared `LogSectionCard` UI primitive.
- Today still groups logged foods by Breakfast, Lunch, Dinner, and Snack, and the approved Today visual design is preserved through the shared shell.
- Quick Log now uses the same shared section-card shell for Recent, Favorites, System, and Templates.
- Recent and Templates keep their existing behavior. Favorites and System are visible future-ready empty sections only; no fake food data, store behavior, Firebase records, or logging logic was added.
- Onboarding icon/list choices were migrated through a shared `ChoiceCard` primitive while preserving the existing onboarding visual design.

Protected areas intentionally not touched:

- Today summary hero and Recharts rings
- burned-calorie estimator logic
- Today guidance behavior
- auth/onboarding routing and save flow
- daily log and template store contracts
- Firebase repositories and rules


## Food icon identity phase — 2026-05-08

- Food creation uses a shared global icon picker, not a feature-local picker.
- `foodIconId` is optional and normalized through the domain layer.
- Food details prefer `foodIconId`; if no icon is selected, they fall back to the existing meal category icon for breakfast, lunch, dinner, or snack.
- Quick Add and Food Library template create/edit both consume the shared `MealComposerForm` and `FoodIconPickerField`.
- Shared food icon UI belongs in `src/components/ui`; the icon registry belongs in `src/domain/foodIcons.js`.

## Meal composer modal polish correction — 2026-05-08

- Composer remains a modal/bottom-sheet, not a full-screen flow.
- Composer and food-details surfaces align to the shared bottom-nav surface token.
- Composer inputs keep the approved 46px field sizing and remove focus glow; active fields use accent border only.
- Food icon helper copy and Set Icon Auto option were removed to reduce noise.
- Set Icon modal keeps stable height while searching.
- Quick Add and Set Icon modal titles use 14px.

## Meal composer identity-row balance correction — 2026-05-09

Status: Delivered as a small UI-only correction after the inline meal identity row became visually unbalanced.

- The meal composer identity row keeps the approved horizontal order: food icon, kcal ring, macro labels, and macro values.
- The empty macro ring now uses a visible darker food-entry-derived track so the zero-state ring is present even before macros are entered.
- The spacing between the food icon and macro ring was increased, while macro labels and values now stay in a compact, readable pair instead of stretching too far apart.
- The top identity card has slightly more vertical breathing room, without changing the meal form fields or logging behavior.

Risk notes:

- UI/CSS-only refinement for the shared meal composer macro preview and icon row.
- No food logging, templates, calculations, Firebase, auth, billing, ads, routing, or dashboard logic changed.

## Popup surface and meal composer macro alignment correction — 2026-05-09

Status: Delivered as a small UI-only correction after the meal composer and food details surfaces drifted from the Quick Log card standard.

- Popup-style surfaces now use the same visual card surface family as the Quick Log Recent/Templates cards, with a solid elevated popup surface token used for composer and food detail panels.
- Quick Add composer, Food Library composer, and Set Icon picker now opt into the card popup surface instead of the food-entry row surface.
- Food Details popover now uses the same elevated popup surface, while the empty macro ring keeps the darker food-entry row surface for the zero state.
- Meal composer keeps the requested horizontal order: food icon, kcal ring, macro legend, and values.
- Macro values remain right-aligned within a compact value column, bringing them closer to the legend without changing the row alignment.
- Empty food icon background and empty macro ring track now use the same darker food-entry row surface used by Quick Log entries.

Risk notes:

- UI/CSS-only refinement across shared popup/composer primitives.
- No food logging, template data, calculations, Firebase repositories, auth, billing, ads, routing, or dashboard logic changed.


## Shared composer desktop viewport clipping correction — 2026-05-18

Status: Corrected after viewport testing showed the action footer was still clipped on shorter desktop browser heights.

- The shared `BottomComposer` now uses the correct grid row standard for centered desktop composers: header, scrollable body, footer.
- Bottom-sheet composers keep their separate handle, header, scrollable body, footer row structure.
- This fixes the footer/action buttons being pushed below the visible viewport when the browser window is not full height.

Risk notes:

- Shared composer CSS-only correction.
- No individual composer content, food logging, macro calculation, Set Icon behavior, template logic, Firebase, auth, billing, ads, analytics, or icon assets changed.


## Quick Log + Meals Template minor refinement pass — 2026-05-20

Status: Implemented as a small follow-up on top of the saved-food Favorites and template alignment pass.

- Meals Template Overview now uses the same shared section-card header pattern as Templates, including an icon, title, and default-expanded collapse control.
- Meals Template Overview mini cards now display a maximum of two cards per row and use transparent, themed icons instead of icon backgrounds.
- Meals Template rows keep the Quick Log Templates row style while the menu trigger now uses the same default visible action surface and accent-border interaction pattern as Quick Log log buttons.
- Template action menu typography is reduced to a 14px action-label standard, and the popup surface now uses the same solid elevated popup surface family as Food Details.
- Meals Template sorting is fixed to latest-created first; the manual sort-order header action was removed.
- Favorite controls are now part of the shared `FoodEntryRow` / Food Details path so template-backed foods can expose the same star control from Quick Log, Meals, Today, and History rows.
- Auto-log setup now removes the extra top Close button and uses larger themed schedule/status cards to reduce the tight feeling inside the composer.

Risk notes:

- Scope intentionally stayed within Quick Log, Meals/Templates, shared food-row/menu/favorite UI, and Today/History food-detail favorite access.
- No Firebase rules, icon assets, auth, billing, ads, analytics, routing, or macro calculation logic changed.

## Auto-log setup and favorite icon-button correction — 2026-05-20

Status: Implemented as a narrow visual correction after reviewing the previous Quick Log + Meals Template refinement in-browser.

- Auto-log setup now shows the saved food icon in the setup hero instead of the recurring auto-log glyph, with no icon background.
- Auto-log setup copy was simplified from “Auto-log status” / “Enable auto-log” to “Status” / “Enable”, and the extra helper/info icon was removed.
- Auto-log duration buttons now stay neutral until selected, then use the primary CTA treatment.
- Selected day chips now use the same primary CTA treatment as the selected duration state.
- Auto-log setup card spacing and surfaces were adjusted to better match the shared Meal Composer style.
- The shared Favorite button now follows the default 38px icon-button behavior: no background by default, hover/pressed background only, no border highlight, and active state changes only the star color/fill.

Risk notes:

- UI/CSS-only correction plus markup cleanup for the auto-log setup hero/status controls.
- No Firebase rules, icon assets, auth, billing, ads, analytics, routing, template persistence, auto-log business logic, or macro calculation logic changed.

## Auto-log composer neutrality and shared mini-stat format correction — 2026-05-20

Status: Implemented as a narrow follow-up after smaller viewport testing of the auto-log setup composer and shared food details favorite control.

- Auto-log setup no longer scrolls or focuses itself into the middle of the composer on open; it opens neutrally at the top of the shared composer body.
- Shared `BottomComposer` title and subtitle alignment now defaults to centered copy, matching the current composer/modal direction across Quick Add, Meals, Set Icon, consent, and auto-log sheets.
- Meal Composer and Auto-log setup now use the same shared checkbox field treatment.
- Shared mini stat cards now use transparent 12px icons with a slightly heavier stroke and label color aligned to the quick filter text contrast.
- Kcal-related mini stat icons now use the kcal macro color, and Today hero Eaten/Burned icons follow the same kcal color convention.
- Meals Template food-details favorite toggles no longer trigger the menu action animation; the menu button only animates when the action starts from the menu itself.

Risk notes:

- Scope intentionally stayed within shared composer, shared checkbox/mini-stat/favorite UI, Meals Template favorite handling, and Today kcal icon styling.
- No Firebase rules, icon assets, auth, billing, ads, analytics, routing, template persistence shape, auto-log business logic, or macro calculation logic changed.

## Meals Add independence and auto-log/meal composer surface correction — 2026-05-20

Status: Implemented as a small follow-up to the Quick Log + Meals Template refinement pass.

- Meals Template header Add CTA is no longer tied to template save/delete/log/favorite busy state; it only disables while the add/edit composer itself is already open.
- Shared `BottomComposer` now resets its scroll body to the top on open so the auto-log composer opens neutrally instead of appearing shifted on shorter viewports.
- Auto-log setup now uses the same upper summary pattern as Meal Composer: saved food icon plus macro split preview inside the section-card surface.
- Auto-log Status and Schedule sections now use the same compact section-card spacing and the same empty-icon/background surface treatment being applied to Meal Composer sections.
- Meal Composer now groups its summary, identity fields, macro fields, and optional save/log controls into matching section-card surfaces for visual consistency with Auto-log setup.
- Template action menus are more compact after removing action descriptions and narrowing the popup width.
- Helper/info tooltip icons were removed from shared form labels so the old circular info-icon UI does not reappear across Profile, Projection, Meal Composer, and related form surfaces.

Risk notes:

- Scope intentionally stayed within Meals Template, shared composer, shared helper-label behavior, auto-log setup card styling, and template action-menu compactness.
- No Firebase rules, icon assets, auth, billing, ads, analytics, routing, template persistence shape, auto-log business logic, or macro calculation logic changed.

## Shared composer summary and template action feedback correction — 2026-05-20

Status: Implemented as a focused correction after comparing the Auto-log setup sheet against the Meal Composer sheet in a small mobile viewport.

- Meal Composer and Auto-log setup now share the same `ComposerFoodSummary` component for the upper icon + macro split summary, removing the previous screen-specific Auto-log hero layout.
- Meal Composer field groups now use clear section labels for Details and Macros, matching the section-label structure used by Auto-log Status and Schedule while leaving the optional Log now / Recommended row unlabelled.
- Template menu-trigger async feedback now uses the shared icon-action sequence: menu icon, spinner while working, green CTA check on success, and red CTA X on failure.
- Template log/favorite/delete failures now keep the menu trigger in an error state briefly before resetting, instead of snapping straight back to idle.
- Auto-log Status and Schedule section spacing remains compact and consistent with the shared composer section-card surface direction.

Risk notes:

- Scope intentionally stayed within shared composer summary UI, Meal Composer section grouping, Auto-log setup layout, and Meals Template menu-trigger feedback.
- No Firebase rules, icon assets, auth, billing, ads, analytics, routing, template persistence shape, auto-log business logic, or macro calculation logic changed.

## Composer empty-state and overview icon color correction — 2026-05-20

Status: Implemented as a narrow UI follow-up after reviewing the shared Meal Composer and Auto-log composer summary surfaces.

- Shared composer empty icon and empty macro-ring surfaces now use a slightly darker empty-state surface so they remain visible inside the new subtle section-card background.
- Shared macro split donut centers now stay transparent so the center visually matches the surrounding composer summary card instead of adding a separate center fill.
- Disabled formatted date controls can inherit the same composer empty-state surface, and Auto-log setup exposes that shared surface so disabled date fields match the Meal Composer empty icon/ring treatment.
- Meals Template Overview Avg Macros now uses a distinct icon color from Avg Kcal, while Avg Kcal remains tied to the kcal macro color.
- Meal Composer Macros section now uses the same PieChart icon as the Meals Template Overview Avg Macros card.

Risk notes:

- Scope intentionally stayed within shared composer summary empty-state styling, formatted date disabled styling, Meal Composer section icon choice, and Meals Template overview mini-stat icon color.
- No Firebase rules, icon assets, auth, billing, ads, analytics, routing, template persistence shape, auto-log business logic, or macro calculation logic changed.

## Template action order, composer donut restoration, and shared screen top-gap correction — 2026-05-20

Status: Implemented as a narrow follow-up after reviewing the Meals Template action order, composer macro-ring regression, and first-card vertical alignment across Today, Quick Log, and Meals Template.

- Meals Template action menu order now follows the requested sequence: Log, Edit, Favorite/Unfavorite, Auto-log, Delete.
- Shared `ComposerFoodSummary` keeps the macro visual as a donut/ring instead of a full pie by giving the donut center the same surface as the summary card.
- The shared composer summary surface now exposes a card-surface variable so the ring center can match its parent card without introducing a lighter center fill.
- Shared `pageLayoutStyle`, Quick Log, and Today now use the same `--content-top-gap` token so the first screen element starts from a consistent vertical offset after the app top nav.

Risk notes:

- Scope intentionally stayed within shared composer summary styling, Meals Template action-menu ordering, and first-card top spacing for the affected protected screens.
- No Firebase rules, icon assets, auth, billing, ads, analytics, routing, template persistence shape, auto-log business logic, or macro calculation logic changed.


## Recovery pre-curated UI corrections — 2026-05-20

Status: Implemented as a narrow recovery patch from `fitmacros-beta-template-menu-donut-topgap-fixes-full.zip` after the later final-pre-curated package was rejected for rolling back approved work.

- Meals Template sticky header now cancels the shared sticky-region negative offset so its first visible element aligns with the same protected-screen top-gap used by Today and Quick Log.
- Meal Composer calories can be cleared while editing; the required calorie check now happens on save rather than forcing the input value back during typing.
- Auto-log day chips now use 12px text, and selected duration/day states keep their CTA color while disabled during save.
- Auto-log leading repeat indicators now keep a small gap before the food name.
- Favorite star indicators were removed from food entry rows across screens; favorite remains available from the shared Food Details action.
- Shared checkbox checks now use a lighter custom check mark so they align better with the app's icon-button check weight.

Risk notes:

- Scope intentionally stayed within shared layout spacing, Meal Composer editing behavior, shared food row/detail favorite display, shared checkbox/day-chip styling, and auto-log composer visual state.
- No Firebase rules, icon assets, auth, billing, ads, analytics, routing, template persistence shape, auto-log business logic, or macro calculation logic changed.
## Quick Log curated meals + More modal refinement — 2026-05-20

Status: Implemented as a focused Quick Log/navigation refinement.

- Added 10 approved curated meals with dedicated meal icons generated individually from the approved rice-bowl style reference.
- Replaced the temporary Curated placeholder with a functional Quick Log Curated section that logs one-off quick-log entries through the existing daily-log write path.
- Kept curated meals in the domain layer (`src/domain/curatedFoods.js`) and icon definitions in `src/domain/foodIcons.js`.
- Replaced the bottom More tab with Meals and moved More access to the top-left menu button.
- Removed the `/templates` route alias; `/meals` is the only route for the Meals/Templates screen in this development state.
- Redesigned the More menu as a compact modal-style panel that sits between the fixed top and bottom navigation, uses an ActionMenu-like row treatment, and scrolls internally with a blurred background.
- Removed Meals from the More menu to avoid duplicate navigation.
- Updated template menu auto-log affordances to use the shared app auto-log icon.


## More navigation overlay batch 1 — 2026-05-20

Status: Implemented as the first More-navigation overlay pass after clarifying that More should no longer behave like a standalone page/menu screen.

- Top-left menu now toggles a dedicated `MoreOverlay` without replacing the current protected screen.
- The More overlay sits between the top nav and bottom nav, blurs/dims the current screen behind it, and scrolls internally.
- The overlay uses a compact menu-row treatment and no longer uses the shared composer/bottom-sheet pattern.
- The first overlay item is a separate profile card with avatar/initials, display name, and a `View profile` hint instead of a plain `Profile` row.
- More menu items remain ungrouped and follow the existing item set, with Meals excluded because it is already a bottom-nav destination.
- More context pages such as About, FAQ, Terms, Privacy, and Articles remain available after selecting those menu items, while the base `/more` protected route was removed.
- Returning from a More context page now restores the previous protected tab when available.

Risk notes:

- Scope intentionally stayed within More overlay/navigation behavior, route cleanup for the removed base More page, and route/analytics tests.
- No curated meal data/icons, Firebase rules, auth, billing, ads, macro calculation logic, favorite persistence, or auto-log business logic changed.

## More overlay anchor correction — 2026-05-20

Status: Implemented as a focused correction to the More overlay placement and visual density.

- More now opens from the top-left navigation area instead of centered like a dialog.
- The panel sits below the fixed top nav and extends downward within the available area before the bottom nav.
- Removed right chevrons from More overlay rows and the profile card to reduce noise.
- Reduced row divider/border noise so the overlay follows the compact ActionMenu-style treatment more closely while preserving the separate profile card.
- Scope was limited to `MoreOverlay` markup/styles and this status note.

## More overlay height and surface correction — 2026-05-20

Status: Implemented as a focused correction to the More navigation overlay after visual review.

- Removed the backdrop blur effect so the overlay no longer creates an uneven blur boundary above the bottom nav.
- The More panel now sizes to its content on larger screens and only scrolls when viewport height requires it, while still staying above the bottom nav.
- Sign out no longer uses a filled danger background; only the text/icon use the danger color.
- Removed the inner list/profile border treatment and moved menu rows onto the same subtle food-entry-row surface used elsewhere.
- Kept this patch limited to More overlay styling and this status note.

### 2026-05-20 — More overlay mobile placement + menu surface correction

- Adjusted the More navigation overlay so it opens directly below the top navigation/menu area instead of floating as a centered dialog.
- Restored full-screen dim/blur coverage so the whole app background, including the bottom navigation area, is treated consistently while More is open.
- Moved Sign out into the same More menu list and removed the separate sign-out card treatment.
- Simplified More and meal action menu rows to use the same subtle food-row surface family without divider-line noise; hover/focus remains the only row emphasis.

### 2026-05-20 — Meal action menu single-list correction

- Adjusted the shared action menu so Meals Template actions render as one continuous menu list rather than separate card-like rows.
- Kept row emphasis to hover/focus only, matching the cleaned More menu direction without changing menu behavior.


### 2026-05-20 — More overlay/list structure and shared top-gap correction

- Updated the More overlay to use a clearer outer modal panel plus inner menu-list card structure while keeping the profile card separate at the top.
- More now greets the user with `Hi <name>!` using the onboarding profile display name instead of the Google account display name.
- Added a clickable down-arrow affordance inside the More overlay that scrolls the menu to the bottom when more items are available.
- Constrained the More overlay to roughly half the viewport on wider screens, while smaller mobile viewports use the available vertical space with top/bottom padding.
- Restored full-screen dim/blur coverage behind the More overlay.
- Updated the shared action menu to follow the same outer-panel plus inner-list-card structure as the More menu, without divider lines or separate per-item cards.
- Reduced the shared protected-screen top content gap so first cards/search bars start slightly closer to the top navigation.

Risk notes:

- Scope stayed limited to More overlay layout/behavior, shared action menu structure, shared top-gap token, and this status note.
- No curated meal data/icons, Firebase rules, auth, billing, ads, macro calculation logic, favorite persistence, or auto-log business logic changed.

### 2026-05-20 — More overlay scroll/name correction and auto-log disabled-day fix

- Restored the More overlay wide-screen height behavior so it sizes to its full content when the viewport has enough room instead of forcing a clipped half-height panel.
- Kept the clickable down-arrow affordance, but it now only appears when the More menu content is actually clipped and can scroll further down.
- More profile greeting now depends on the onboarding profile display name stored in the user profile block (`Hi <name>!`) and does not fall back to the Google account display name for the greeting.
- Added profile display-name persistence to the profile/onboarding write path so future onboarding saves retain the user-entered name in the profile block used by the More overlay.
- Auto-log day chips now visually clear/disable when Status is off, while preserving selected styling during save when Status remains enabled.

Risk notes:

- Scope stayed limited to More overlay height/scroll/name behavior, profile display-name persistence required by that greeting, auto-log disabled-day chip display, and this status note.
- Curated meal data/icons, auth flow, billing, ads, macro calculation logic, favorite persistence, and auto-log scheduling payload semantics were not changed.

### 2026-05-20 — More overlay focused correction pass

- Reused the shared scroll-down indicator for the More overlay, onboarding, and bottom composers instead of keeping a More-specific arrow control.
- Made the shared scroll-down indicator clickable where scroll containers can be advanced, scrolling the current content region to the bottom.
- Adjusted the More overlay mobile sizing so small viewports use nearly the full vertical space with only small safe-area margins and a narrower 75vw panel width.
- Updated the More greeting lookup to read the onboarding/profile display name from the saved profile record only, keeping the greeting independent from the Google account display name.
- Reduced the shared redesigned-screen `--content-top-gap` so redesigned screen content starts closer to the top navigation.

Risk notes:

- Scope stayed limited to the More overlay name/height/scroll behavior, shared scroll indicator reuse, shared top content gap, and this status note.
- Curated meal data/icons, Firebase rules, route/nav structure, theme/accent customization, auto-log logic, billing, ads, and macro calculation logic were not changed.

### 2026-05-20 — More overlay adaptive height, onboarding-name fallback, and left-drag correction

- Updated the More overlay so mobile/smaller viewports use natural content height when all menu items fit, only capping to the available viewport height when scrolling is actually needed.
- Added a subtle vertical drag handle on the More panel and left-drag dismissal: release past the threshold closes the overlay; shorter drags snap back to the original position.
- Preserved normal internal vertical scrolling for the More menu list.
- Strengthened onboarding-name persistence by carrying `displayName` into the onboarding record payload and accepting legacy profile name fields during profile normalization, so the More greeting can resolve the user-entered onboarding name instead of the Google account name.
- Kept the existing shared clickable scroll-down indicator behavior unchanged; it still appears only when menu content is clipped.

Risk notes:

- Scope stayed limited to More overlay adaptive height/left-drag behavior, onboarding display-name normalization/persistence needed for the greeting, and this status note.
- Curated meal data/icons, route/nav structure, composer behavior, theme/accent customization, auto-log logic, billing, ads, and macro calculation logic were not changed.
