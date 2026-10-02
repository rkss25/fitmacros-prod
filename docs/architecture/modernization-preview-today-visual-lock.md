## Superseding Dark Today edge-shadow calibration — 2026-10-02

- Keep the approved black/deeper-than-canvas shadow direction in Dark.
- Reduce its strength so it only defines the lower edge rather than reading as a dark halo: web alpha is reduced to 0.30 and the native shadow opacity to 0.07.
- Dark Hero, Guide and Food Log surface fills and shared darker neutral inset fills are unchanged.
- Light Today shadow and all protected Today geometry/motion/navigation behavior are unchanged.

Runtime visual acceptance remains required.

## Superseding Dark Today depth + neutral-inset corrective — 2026-10-02

- **Dark surface shadow:** retire the white reflection. Hero, Guide and Food Log keep the shared compact Today shadow, but Dark uses a very subtle black/deeper-than-canvas bottom shadow.
- **Dark neutral utility fill:** `surfaceNeutral` is now slightly darker than `surfaceHero`. Guide highlight, Count Pill, food/photo wrappers and Show More/Less all continue to consume this single shared token.
- **Dark pressed neutral:** `surfaceNeutralStrong` is a slightly deeper pressed state rather than a brighter gray.
- **Light:** unchanged.
- **Protected:** Dark Hero/Guide/Food Log surface fill, Dark material calibration, Today structure/motion, carousel and navigation behavior.

Runtime visual acceptance remains required.

## Superseding Today surface-depth + Dark-material calibration — 2026-10-02

- **Shared Today surface:** Hero, Guide and Food Log use `theme.colors.surfaceHero` in both Light and Dark.
- **Shared bottom lift:** all three use the same compact `theme.shadows.todaySurface`; Light uses a small bottom-biased green-charcoal shadow and Dark uses only a very faint white bottom reflection.
- **Guide highlight:** stays on `theme.colors.surfaceNeutral`, the same neutral utility fill used by Count Pill, food/photo wrappers and Show More/Less.
- **Dark material:** preserve the same glossy/material architecture but materially reduce white-highlight and specular strength. Base semantic/Accent color must dominate; shallow same-hue depth remains.
- **Light material:** unchanged.
- **Protected:** Today hierarchy/spacing, carousel, measured expand/collapse, focus behavior, Food Log mutations, navigation behavior and product/domain logic.

Runtime visual acceptance remains required.

## Superseding known-working Hero paging + shared-Light-surface corrective — 2026-10-02

- **Carousel first:** restore the last known-working native carousel contract: root-measured Today width = ScrollView viewport width = page width.
- **Do not override ScrollView overflow:** native/web ScrollView must retain its own horizontal scrolling behavior.
- **No derived/widened paging viewport:** no contentWidth + 20px page math and no negative-margin paging viewport.
- **Hero width compensation:** keep the existing 10px page gutter for stable paging, but visually extend only the page content across that gutter. Page wrapper clips cross-page bleed.
- **No custom paging:** pagingEnabled remains the sole page owner; no PanResponder/snap math.
- **Guide/Food Log Light base:** theme.colors.surfaceHero, matching the Hero's pure-white base. Hero-only gradients/shadow remain special.
- **Dark mode:** Guide/Food Log quietSurface remains unchanged.
- **Preserved:** grouped Show More/Less motion, 150ms close timing, Food Log keyed mutations/focus, Guide mood, Nutrition Hero interpolation, neutral utility fills, Bottom Nav behavior and viewport corrective.

Runtime carousel acceptance is still required.

## Superseding final Today carousel + Show Less corrective — 2026-10-02

- **Hero paging geometry:** measure normal Today content width at the carousel root; derive native page/viewport width as content width + 20px total shadow gutter. Shift the clipped viewport left 10px and keep 10px page padding on each side. Hero card edges must still align exactly with Guide/Food Log.
- **No adjacent-card bleed:** the explicit viewport clips horizontally.
- **Native carousel ownership:** pagingEnabled remains the paging owner; no manual drag/page math.
- **Show More/Less ownership:** one grouped overflow MeasuredReveal owns the full overflow open/close transition.
- **Show Less:** one 150ms cubic ease-in-out grouped height+opacity collapse. Overflow rows themselves must not each run a second reveal/collapse merely because Show Less was tapped.
- **Mutation rows:** per-row measured reveals remain allowed only for real add/delete/first-five-boundary reconciliation.
- **No stretching/flicker:** no layout interpolation, row scaling, entering/exiting layout animation, or stacked row+group collapse for Show Less.
- **Preserved:** Show More/Show Less focus behavior, 24px Bottom Nav safe clearance, human-only nav compaction, Food Log mutation motion, Guide mood, nutrition interpolation, neutral fills, and all current Today spacing/surfaces.

Runtime visual acceptance is still required.

## Superseding Today smooth-fast motion + carousel corrective — 2026-10-02

- **Motion principle:** Today structural changes are smooth but fast. Open/insert = existing ~140ms cubic ease-out. Close/remove = 150ms cubic ease-in-out. Height + opacity only for structural reveal/collapse.
- **No stretching:** no layout interpolation, scaling, translated reveal content, row stretching, or enter/exit geometry animation.
- **Hero carousel:** Hero keeps the same visible width as Guide/Food Log. The 10px shadow allowance moves into an overhanging/clipped carousel viewport so adjacent cards cannot bleed through. Native exact-page swiping/paging remains the owner.
- **Food add:** while Today is mounted, a successful new record at index 0 reveals from zero clipped height to natural row height and pushes existing rows down naturally. Logging/navigation never waits for this presentation.
- **Food delete:** state deletion remains immediate; the keyed visual row collapses for 150ms before its temporary visual copy is discarded.
- **Five-row boundary:** add/delete and Show More/Less share keyed target visibility, so rows crossing the first-five boundary transition concurrently rather than popping between primary/overflow groups.
- **Empty state:** first-food and last-food transitions use the same measured reveal family instead of a hard empty/list swap.
- **Mutation focus:** only minimum movement needed to keep the affected visible row in the safe viewport; automatic focus retains 24px above the full-size Bottom Nav and never drives nav shrink/grow.
- **Navigation safety:** Today-only mutation animation is local presentation. Leaving the screen cancels it; returning later shows settled state with no replay.
- **Nutrition Hero response:** calories/macros and derived ring progress interpolate over the existing ~140ms standard motion while Today remains mounted. No whole-Hero fade or bounce.
- **Food Log count:** optional fast ~90ms opacity response on count changes; same neutral fill.
- **Guide mood:** explicit positive/neutral/negative semantic state; standalone ~27px Smile/Meh/Frown with no glyph background fill. Today explicitly uses positive. UI never derives mood from copy.
- **Preserved:** brighter borderless Guide/Food Log surfaces, neutral utility fills, section spacing, full-size Bottom Nav safe focus, human-only nav compaction, Material v2, Theme toggle and viewport corrective.

Runtime/device visual acceptance is still required.

## Superseding list-motion/neutral-surface/Hero-width corrective — 2026-10-02

- **Show More:** same measured reveal family as section expansion: standard ~140ms cubic ease-out, height + opacity only, then bottom-safe smooth focus with 24px clearance above the full-size Bottom Nav.
- **Show Less:** 160ms cubic ease-in-out, height + opacity only; preserve the Show More/Less control's pre-collapse screen position with smooth programmatic focus instead of hard list removal/clamping.
- **Bottom Nav:** Show More/Less automatic focus is programmatic and must never drive nav shrink/grow; human scroll remains the only scroll-state owner.
- **Neutral utility fill:** neutral Count Pill, record/photo wrapper and Show More/Less fill all use theme.colors.surfaceNeutral; pressed Show More/Less may use surfaceNeutralStrong. Accent family must not tint these fills.
- **Show More/Less visual:** borderless.
- **Section bottom rhythm:** Show More/Less adds no private bottom inset; parent section's canonical 12px bottom padding owns the final Guide/Food Log wrapper spacing.
- **Hero width:** remove the 10px horizontal carousel page inset so Hero, Guide and Food Log share the same visible left/right edges. Preserve exact paging and vertical shadow clearance.
- **No stretching:** no FadeIn-only paging workaround, LinearTransition, layout interpolation, scaling, transform movement or entering/exiting geometry animation.

## Superseding directional-collapse motion corrective — 2026-10-02

- **Expand:** keep the fast existing standard timing (~140ms) with cubic ease-out.
- **Collapse:** use 160ms cubic ease-in-out for measured height + opacity so closing starts smoothly instead of disappearing immediately.
- **Chevron:** follows the same direction-specific timing/easing as the section body.
- **No stretching:** content geometry remains natural; only the clipping wrapper height/opacity changes.
- **No collapse scrolling:** collapse still never changes viewport position.
- **Preserved:** borderless brighter Guide/Food Log surfaces, bottom-safe expand focus, human-only Bottom Nav scroll reactions, defaults/spacing, Material v2, IconStage, Theme toggle and viewport corrective.

## Superseding borderless-surface + human-only nav-scroll corrective — 2026-10-02

- **Guide/Food Log surface:** keep the brighter Light fill, but no border/outline is permitted. Separation comes from fill contrast, radius and existing subtle depth only.
- **Hero:** remains unchanged and borderless.
- **Programmatic focus scroll:** expansion-driven smooth scroll must not change Bottom Nav shrink/grow state.
- **Human scroll ownership:** Bottom Nav scroll compaction/restoration remains driven by ordinary user scrolling; if the user takes over during an automatic focus scroll, programmatic suppression ends immediately.
- **Offset tracking:** automatic scrolling still updates the shared current scroll offset so the next real user gesture starts from the correct position.
- **Preserved:** bottom-safe 24px expanded-section clearance, measured height+opacity reveal with no stretching, Guide collapsed/Food Log expanded defaults, Guide spacing, Material v2, IconStage geometry, Theme toggle and viewport corrective.

## Superseding bottom-safe focus + quiet-surface refinement — 2026-10-02

- **Guide default:** collapsed.
- **Food Log default:** explicitly expanded.
- **No stretching or odd movement:** reveal animation is clipped height + opacity only. No child transform, LinearTransition, entering/exiting animation or layout scaling.
- **Guide spacing:** persistent highlight has 12px bottom breathing room in collapsed state; expanded supporting content removes duplicate top padding so spacing stays consistent.
- **Expand focus:** after the measured reveal reaches final geometry, smoothly scroll only if needed so the expanded section bottom finishes 24px above the full-size Bottom Nav footprint.
- **Bottom Nav clearance:** focus math always reserves full-size nav height + platform bottom offset + 24px safe gap, even if the nav is currently shrunken.
- **Collapse:** never auto-scrolls.
- **Light quiet surface:** Guide/Food Log white veil increases from 0.64 to 0.80 and gains a subtle hairline edge. Dark mode remains unchanged.
- **Preserved:** Material v2, IconStage geometry, navigation interaction rules, Theme toggle, entry spacing and viewport corrective.

Runtime visual approval remains required for focus/transition feel and the brighter card surface.

## Superseding persistent-Guide + expand-focus corrective — 2026-10-02

- **No stretching:** shared collapsibles continue to animate only a measured clipping wrapper; child text/rows/cards never receive layout scaling or LinearTransition.
- **Guide highlight:** the primary insight exists once as persistent content. Only Guide's supporting bullets expand/collapse, eliminating duplicate-tree flicker.
- **Expand focus:** expanding a collapsed section smoothly positions its header 14px below the authenticated scroll viewport top while content opens beneath it.
- **Collapse behavior:** collapsing never moves the viewport.
- **Interaction ownership:** state changes only from an explicit section-header press; there is no automatic open/close behavior.
- **Surface brightness:** Guide and Food Log shared Light quietSurface increases from rgba white 0.44 to 0.64. Dark quietSurface is unchanged.
- **Preserved:** Material v2, IconStage compact geometry, Bottom Nav interaction/shrink behavior, static Top Nav, Theme toggle, entry spacing and viewport corrective.

Runtime visual approval is still required for the transition/focus feel.

## Superseding measured-expandable corrective — 2026-10-02

The previous Reanimated layout/fade transition for Guide/Food Log/shared collapsibles is rejected and superseded.

- Expanded/collapsed content stays mounted at natural geometry.
- A measured wrapper alone animates height, opacity and a 4px settle over the existing fast 140ms timing.
- No LinearTransition, entering/exiting layout animation, child scaling or card stretching is allowed.
- Guide collapsed insight remains visible when collapsed; Food Log content remains stable/viewable when expanded.
- Expand/collapse state changes only from the user's header press; chevron motion is synchronized to the same state.
- Material v2 and the shared IconStage geometry pass remain unchanged.

## Superseding vivid-material + geometry + expandable-motion corrective — 2026-10-02

This deployed-review candidate locks the following review targets:

- **Material v2:** keep every approved base hue vivid. Base color remains dominant; depth is localized through smaller/lower-opacity same-hue shadows plus one restrained 5.5–7% highlight tone. No palette replacement and no broad gray/black wash.
- **Recognizable texture:** fills use irregular depth clouds, small sheen patches and a broad feathered reflection; rings use the matching depth/highlight profile.
- **Compact control geometry:** shared IconStage owns optical centering for repeated compact glyph controls. Entry remove/add/forward/manage actions, section chevrons/icons, date/calendar controls, Bottom Nav glyphs and Quick Log capture icons consume normalized stages rather than ad hoc alignment.
- **Entry remove geometry:** remove glyph is normalized to an even logical size and its trailing slot is centered.
- **Expandable motion:** Guide/Food Log/shared collapsibles use a fast ~140ms layout/fade transition with a 4px settling motion and synchronized chevron rotation instead of instant body mounting.
- **Preserved:** 0.90 Bottom Nav compaction, no destination pop while shrunken, static Top Nav, no Plus rotation, corrected Theme toggle, 64px/10px entry spacing and viewport corrective.

Material and transition acceptance remains visual/runtime-based.

## Superseding satin-material + entry-action corrective — 2026-10-02

The next deployed-review candidate keeps all approved hue identities and geometry while refining shared material and press feedback:

- **Material reflection:** replace the narrow/high-contrast specular stripe with a broad, low-contrast same-hue satin reflection. No white mixing and no palette change.
- **Native material:** use three overlapping faint same-base bands instead of one hard-edged diagonal specular block.
- **Material rings:** preserve ring/cloud geometry but widen and lower the specular highlight to match the satin fill language.
- **Shrunken Bottom Nav taps:** when the whole nav is already at its 0.90 compact state, do not also start the destination-level pop; the whole-nav restore is the only grow animation for that tap.
- **Entry-row actions:** CircularActionButton uses the shared fast 1.08 tap-pop; this covers row Add/Forward/Remove actions. Manage-row ellipsis explicitly uses the same pop. Disabled actions do not animate.
- **Preserved:** 18px Bottom Nav gap, 36px bottom-bounce guard, static Top Nav, no Plus rotation, Theme toggle geometry/colors, 64px/10px compact entry spacing, and the accepted viewport corrective.

Visual runtime review is required before the satin material is accepted as final.

## Superseding navigation rollback + tap-pop corrective — 2026-10-02

The deployed review rejects three immediately preceding navigation experiments and locks the following replacement behavior:

- **Bottom Nav compaction:** restore the smoother uniform 0.90 scroll scale. Keep the accepted 18px resting gap and 36px bottom-edge rebound guard.
- **Center Plus:** no rotation animation or route-state angle. The Plus remains visually unchanged as a Plus.
- **Top Nav:** keep the primary fitmacros logo/bell/theme toolbar static and visible. Scroll-driven hiding/collapse is retired.
- **Tap feedback:** Bottom Nav destinations use a quick self-completing 1.00 → 1.08 → 1.00 pop (45ms grow, 120ms return). Standard destinations grow icon + label together; the center action grows circle + glyph together. The effect does not depend on tap-and-hold.
- **Notifications:** the bell uses the same opt-in tap-pop. Other shared IconButton consumers retain their existing default feedback.
- **Preserved:** the corrected 54×32 Theme toggle with colored sun/moon, the 64px/10px compact entry-row spacing, the viewport corrective, and the divider-list Food Log structure.

Historical descriptions below remain implementation history and are superseded wherever they conflict with this section.

## Superseding navigation-chrome + entry-spacing corrective — 2026-10-02

The latest approved runtime direction supersedes the earlier Bottom Nav scale and Plus-angle descriptions below:

- **Plus transition:** 0° → +90° clockwise when entering Food, hold +90° while Food is active, then +90° → 0° counter-clockwise when leaving Food. The circle never rotates.
- **Bottom Nav compaction:** the entire existing nav scales uniformly to 0.80 on downward scroll. The approved 18px resting gap and 36px bottom-bounce guard remain.
- **Top Nav scroll chrome:** the primary fitmacros logo/bell/theme toolbar hides from the same shared scroll state that shrinks Bottom Nav. Only the 58px toolbar is reclaimed; the device safe-area/status-bar region remains. Bottom bounce does not restore it. Deliberate upward scroll, near-top position or Bottom Nav interaction restores both.
- **Entry spacing:** shared compact entry rows use a 64px minimum height and 10px vertical padding while Today Food Log remains one divider-separated list with no card gaps.
- **Theme toggle:** the now-correct 54×32 / 28px border-box geometry and colored sun/moon treatment are unchanged by this pass.

Historical 2026-10-01/earlier statements below are retained as implementation history and are superseded where they conflict with these rules.

## Superseding polish + global PWA corrective — 2026-10-01

The latest deployed-review decisions lock these refinements:

- **Global PWA viewport:** `src/app/+html.tsx` remains the single fixed viewport owner. Shared tokens, global CSS and the production authenticated shell now inherit `100%` from that root instead of independently using `vh/dvh`. Production/Admin and Modernization therefore share the same parent-fill viewport contract.
- **Bottom Nav clearance:** the Preview floating nav keeps its approved dimensions/shrink behavior but uses an 18px visual bottom gap so it sits clear of the iPhone edge.
- **Bottom Nav press feedback:** all five destinations use the same centered grow/pop treatment (~1.055×) on press. The Plus circle and glyph grow together.
- **Plus transition motion:** the glyph rests at 0°. Entering Food pulses clockwise to +45° and returns to 0°; leaving Food pulses counter-clockwise to -45° and returns to 0°. It must never hold an X/tilted active state.
- **Theme toggle:** the existing compact 54×32 sliding toggle remains, using the previously accepted 28px circular thumb with 2px resting edge clearance at both Light and Dark positions. The rejected smaller 26px/3px-inset thumb geometry must not return.
- **Dark appearance:** Light remains unchanged. Dark uses a deeper charcoal canvas with very small surface steps, low-contrast borders/dividers, weaker shadows and a still quieter Hero atmosphere.
- **Glossy semantic material:** the bright semantic/Accent base remains dominant. Irregular same-hue clouds are shallower, and a crisp same-base specular band adds glossy depth without white mixing or foggy blur.
- **Shared modals:** Food Details and destructive confirmations consume the same theme surface hierarchy, border/radius system, neutral supporting surfaces and canonical semantic colors as Today. Variant-specific harsh scrims and oversized modal radii are retired.
- **Record spacing:** card-style entry rows use a slightly roomier 10px shared gap; divided lists retain their deliberate breathing room before Show More / Show Less.

These rules supersede the prior 10px Bottom Nav gap, held 18° Plus active state, rejected 26px toggle thumb geometry, stronger cloud darkening, brighter Dark cards and legacy modal treatment.

## Superseding dark-theme + viewport corrective — 2026-10-01

The latest deployed review locks these additional rules:

- Bottom Nav route changes are immediate even when the nav is shrunken. The grow animation runs concurrently with navigation and persists across primary-route remounts through a shared Bottom Nav motion provider.
- The Plus glyph rotation uses that same persistent shared motion owner so leaving Food can animate back without delaying route navigation.
- Dark appearance uses a compressed tonal hierarchy rather than Light-mode-style card separation: the canvas is slightly lighter, cards are only marginally lighter than the canvas, borders/dividers are dimmer, and Dark shadows are much weaker.
- Light appearance remains unchanged.
- Shared cloudy material now treats the bright semantic/Accent base as the brightest point. Cloud layers may only darken within the same hue family; no white/light cloud mixing is allowed.
- Cloud depth remains irregular per instance but deliberately shallow so bright controls stay vivid. Dark mode uses an even lighter amount of darkening.
- The Dark Hero keeps only very faint green/blue atmosphere and a reduced shadow.
- Global web/PWA viewport ownership is simplified to one fixed Expo root using `position: fixed; inset: 0`. Competing `100vh`, `100dvh`, and `-webkit-fill-available` height owners are retired.

These rules supersede delayed Bottom Nav routing, brightening cloud overlays, high-contrast Dark card elevation, and competing CSS viewport-height fallbacks.

## Superseding final-polish corrective — 2026-10-01

The latest deployed review locks the following refinements:

- Strong UI colors must remain bright and calm, not neon and not muted. Forest Accent is refreshed to `#56AE8F`; Eaten uses its own bright aqua `#52B7C9`; positive food actions use `#5DBE84`; destructive food actions use `#EA707A`.
- Food Log header icon follows the selected Accent. Eaten remains independent from Food Log/Accent semantics.
- Shared material texture is now deterministic but irregular per rendered fill. Broad same-hue clouds vary in position, size, aspect ratio and opacity for each instance; fixed repeated cloud layouts are retired.
- Dark-mode material highlights stay close to the base hue instead of washing toward white. Dark nutrient tracks use deep same-family green/coral/blue/gold colors.
- Dark Home Hero keeps the same two-corner atmosphere as Light, but at much lower opacity so the card remains predominantly charcoal.
- Bottom Nav rests slightly higher above the PWA/iPhone edge. Scroll shrink/grow timing is preserved; tapping a shrunken nav restores it with a 270ms eased whole-nav grow before route navigation occurs.
- Theme control is again a true compact toggle: neutral pill track, sliding circular thumb, sun/moon glyph inside the thumb, and no bright yellow treatment.
- Guide remains a shared expandable section. Today now exposes its supporting guidance when expanded, and the entire shared header row is the reliable press target.
- The global Expo web root owns the live viewport with `100dvh`/WebKit fill fallbacks. Modernization Preview fills that root rather than maintaining a competing window-height workaround.

These rules supersede the temporary circular theme button, fixed cloud positions, near-white Dark tracks, muted action colors, and Preview-only viewport ownership.

# Today visual asset lock — 2026-10-01

This document records the approved visual-source assets for the isolated fitmacros Modernization Preview Today experience.

## Scope

These locks apply to the Modernization Preview only. They do not authorize production authenticated migration, native redesign, Firebase/store changes, billing changes, Brain/domain changes, or real-user data changes.

The generated artwork is the visual source of truth for silhouette/design. Runtime implementation uses lightweight React Native SVG/vector equivalents so color, theme, scale, translucency, gradients, shadows, focus/press states, and motion remain code-controlled.

## Locked icon family

| Semantic role | Approved generation ID | Repository SVG |
| --- | --- | --- |
| Today / Home | `dc2d5dc4-04a8-4ec4-a00a-d6bbc2461bd4` | `assets/locked-icons/today-home.svg` |
| History | `5da83c0c-1b6c-4338-8358-5e09fcff4cf1` | `assets/locked-icons/history.svg` |
| Add | `1b3cd8c0-628f-40b1-b2e1-4e1f7c300567` | `assets/locked-icons/add.svg` |
| Insights | `dd4b0dc4-28d6-4e87-bbf4-51ee9c037540` | `assets/locked-icons/insights.svg` |
| More | `c4a19400-34eb-48e7-a067-e597196501c9` | `assets/locked-icons/more.svg` |
| Guide | `1d712d83-4e7b-4ddf-b0b9-24d6a57e160e` | `assets/locked-icons/guide.svg` |
| Eaten | `1da5dbc6-e39c-425e-9d69-402f58dc6d12` | `assets/locked-icons/eaten.svg` |
| Food / Food Log | `74d97c82-7ed9-4253-ab57-1afa0ab62a6d` | `assets/locked-icons/food.svg` |
| Calories | `476278c5-2d2e-459d-86e8-0597559b2788` | `assets/locked-icons/calories.svg` |
| Burned | `6305cf89-7e7c-4a73-9bac-716f5cbfcc3f` | `assets/locked-icons/burned.svg` |
| Protein | `ea233e2b-9661-4702-91fd-b5ba7338d185` | `assets/locked-icons/protein.svg` |
| Carbs | `2e6922d6-acde-44b9-8b63-6b98ffa3f5b3` | `assets/locked-icons/carbs.svg` |
| Fats | `9873c343-d448-4566-b6ea-eacbb83a825f` | `assets/locked-icons/fats.svg` |

The SVG source artwork is intentionally neutral black and runtime state/theme color is supplied by code. Add is now a transparent-background Plus glyph only; its circular Accent button surface is owned and filled by the Bottom Nav component.

## Superseding deployed-review corrective — 2026-10-01

The latest deployed review further refines the shared Today visual rules:

- **Color rule:** strong semantic and Accent colors should read bright and calm, never neon and never muddy/dull. The default Forest family is refreshed to `#47977D`; Indigo/Burgundy receive matching brightness treatment while the approved macro hue families remain intact.
- **Shared material:** visible dot/grain texture is retired. Strong fills now use a same-hue cloudy material: bright base, broad lighter cloud, softer secondary cloud, deeper cloud and a gentle overall gradient. Rings use the same light/core/deep/cloud family with broad radial tonal variation rather than dotted dash overlays.
- **Hero:** remains an ordinary rounded wrapper with Accent upper-left and blue lower-right gradients only. Carousel paging owns one exact page width and reserves enough internal shadow clearance so the soft rounded shadow is not clipped into hard rectangular edges.
- **Carousel:** Nutrients and Weight are exact-width pages using native paging behavior; no competing gap/snap-distance calculation may be reintroduced.
- **Bottom Nav:** default wrapper remains full-width and close to the viewport bottom. On web/PWA it uses the minimal bottom gap token; native keeps safe-area protection. Scrolling deeper shrinks the **entire nav** uniformly to 90% scale; reverse scrolling, returning near the top, or tapping the nav restores full size.
- **Bottom Nav active state:** standard destinations use Accent icon/text only. Plus remains a separate Accent material-filled circle. The Plus glyph alone rotates to 45° when Food becomes active, holds there while active, and returns to 0° only after leaving Food.
- **Top Nav:** Notifications appears before the Light/Dark control. The theme control is now a quiet 40×40 theme-neutral button with a neutral sun/moon glyph; the prior bright thumb/pill presentation is retired.
- **Food Log:** Today entries use one shared divided-list presentation rather than individual row cards. Each row keeps the canonical thumbnail/copy/action structure, but rows are separated by thin theme dividers. Calories, Protein, Carbs and Fats supporting values use their canonical semantic colors through `InlineNutritionMetrics`.
- **Remove action:** Today food removal uses the shared Minus glyph in a smaller 30px destructive material circle rather than a large trash button.
- **Guide:** continues to use explicit Light/Dark neutral surfaces; Accent is limited to icon/emphasis.

These rules supersede any earlier dotted-grain, height-only nav compaction, auto-return Plus rotation, large trash action, or card-per-food-row description.

## Superseding interaction/material decision — 2026-10-01

The later deployed-review decision further simplifies Today and supersedes any prior Bottom Nav highlighter or SVG surface ownership:

- Hero and Bottom Nav geometry are ordinary React Native wrappers only. `TodaySurfaceShapes.tsx` is retired.
- Home Hero uses the normal rounded wrapper with only two broad code-owned corner gradients: Accent from the upper-left and blue from the lower-right. No inner decorative shape layer is part of the geometry.
- Strong semantic/Accent fills share one material treatment: a slight light-to-core-to-deep tonal gradient plus restrained fine grain. The same treatment is consumed by nutrient rings, metric bars, selected Accent controls, authenticated primary buttons, circular actions and the Bottom Nav Plus wrapper.
- The Add asset is now only the transparent-background Plus glyph. Its circular Accent surface is owned by the Bottom Nav wrapper and uses the shared material fill.
- Bottom Nav has no active background/highlighter. Active Today/History/Insights/More destinations are indicated only by Accent icon + label color. The Plus remains its own material-filled Accent circle and rotates briefly on activation.
- Bottom Nav remains a full-width floating pill but uses a more compact default height and contracts further while the user scrolls deeper into content; reverse scrolling restores the default height.
- Guide recommendation surfaces are explicitly theme-neutral: light neutral fills in Light appearance and charcoal/slate fills in Dark appearance. Accent is reserved for the Guide icon/emphasis.
- The Preview root owns the live viewport height so installed PWA rendering fills the usable screen instead of leaving an unused strip at the bottom.

These rules are the current visual source of truth and must take precedence over earlier crest/cradle/highlighter descriptions.

## Superseding surface decision — 2026-10-01

The previously approved custom Hero crest and Bottom Nav cradle are **retired** by the later deployed-review decision. They must not be restored unless the user explicitly requests them again.

### Today Hero

- Uses one ordinary shared rounded-rectangle `HeroCard` wrapper.
- Nutrients and Weight keep the same outer footprint.
- The visual richness comes from code-owned mint/blue tonal washes, highlights, translucency and soft layered texture inside that normal wrapper.
- Shadow belongs to the normal rounded frame, separate from the clipped inner fill, so the shadow cannot inherit pointed/custom vector edges.

### Floating Bottom Navigation

- Uses one ordinary floating rounded pill.
- No center cradle/notch.
- The moving active highlighter keeps one rounded-pill geometry across Today, History, center Add, Insights and More; it does not morph between pill/circle shapes.
- Add remains a larger circular action inside the nav, but it is vertically centered rather than raised into a notch.
- Light/dark surface tone, gentle texture, active highlight and shadow stay code-controlled.

The retired generated notch SVGs are no longer runtime/source-of-truth assets.

## Approved Today mockup palette

The implementation uses the approved Today mockup presentation colors rather than the previous muted Light-mode substitutions.

- Main calorie-left / progress green: `#60B57C`
- Eaten / food green: `#41925E`
- Burned orange: `#EE7721`
- Protein coral: `#ED7763`
- Carbs blue: `#86A2EE`
- Fats gold: `#F4BB41`
- Default authenticated Accent uses the refreshed Forest `#3F8A73` presentation for non-metric authenticated selection/state ownership. The semantic metric palette remains independent.

## Implementation ownership

- `foundation/lockedIcons.tsx` owns runtime vector equivalents of the locked icon family.
- `foundation/icons.tsx` remains the semantic registry and maps Today/navigation/metric roles to those locked vectors.
- Hero and Bottom Nav surface geometry are owned directly by their normal React Native wrappers; there is no separate Today surface-shape component.
- `foundation/material.ts`, `components/MaterialFill.tsx`, and `components/MaterialRing.tsx` own the shared color-material treatment.
- `components/Cards.tsx` consumes the shared Hero surface.
- `components/Shells.tsx` consumes the shared Bottom Nav surface.
- `components/Analytics.tsx` owns the Today nutrient composition and ring presentation.
- `scripts/validate-modernization-preview.mjs` guards these source contracts.

Do not regenerate or reinterpret the locked icon family unless the user explicitly requests it. Do not restore the retired Hero crest or Bottom Nav cradle without explicit user approval.
