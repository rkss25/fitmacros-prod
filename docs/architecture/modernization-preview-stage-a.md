# Modernization Preview — Stage A foundation

Updated: 2026-10-04

## Status

## 2026-10-05 logical content end + hardened shared billboard pause

Authenticated scrolling now separates physical layout extent from navigable content extent. `structuralBottomClearance` remains the single source used by the ScrollView's bottom padding, while `AuthenticatedScrollSnapshot.logicalContentHeight` subtracts that structural clearance from the native content height. The centered shared scroll-jump action consumes logical content height, so blank safety padding does not masquerade as additional list content after Show More focus.

The physical ScrollView still retains its safe bottom padding and `scrollToBottom` behavior. This change is specifically about direction/visibility semantics: when the meaningful list end is already inside the viewport, the control resolves to ↑ even if native scrolling could still move through structural blank space.

`BillboardText` remains the only name/description marquee owner. It now attaches one listener to its shared Animated value and keeps the live position in `currentOffsetRef`. Pausing stops the active animation and records that live value directly; resuming starts the remaining-distance animation from the stored offset. The Pressable owns the gesture explicitly through a small hitSlop and non-interactive animated children, making the Food Details name and description use the same reliable tap-to-pause/resume path.

## 2026-10-05 final shared clearance + billboard pause contract

Scroll-jump layout geometry is now canonical in `previewScrollJumpGeometry`: the visible control is 28 px, content clearance uses the small shared spacing token, and the Bottom Nav gap uses the shared small spacing tier. The larger interactive area remains invisible through `hitSlop` and does not participate in layout.

`AuthenticatedScreenShell` consumes this geometry both when calculating scroll-content bottom padding and when calculating the safe bottom edge used by `focusSection`. This makes progressive Show More focus and the resting scrolled-to-bottom state obey the same clearance around the centered scroll-jump control. Show Less remains intentionally focus-neutral.

`BillboardText` remains the single overflow-animation owner for both food names and descriptions. Horizontal motion now runs at 22 px/s and vertical motion at 14 px/s. An overflowing billboard is itself tappable: the first tap stops its shared Animated value at the exact current offset and the next tap resumes the remaining distance from that offset. Each billboard maintains its own pause state, so name and description can be paused independently. Text that does not overflow is not exposed as an interactive pause target.

## 2026-10-05 shared focus + overflow-aware controls

Paged Library disclosure no longer owns a separate focus behavior. Both the standard RecordList reveal path and the paged path call the same `scheduleExpandFocus` owner before revealing additional records; the existing shared post-reveal effect performs the focus. The only paged difference is quantity: Quick Log reveals ten rows per step. Show Less intentionally does not schedule focus and collapses directly to the minimum page.

AuthenticatedScreenShell now reserves shared bottom clearance whenever a floating overlay is present. The clearance is one canonical minimum-touch target plus medium spacing on top of the existing Bottom Nav clearance, so a centered scroll-jump control cannot visually collide with terminal in-flow actions such as Show More/Show Less.

ScrollNavigation owns both direction and overflow semantics. `hasScrollableOverflow` is the reusable predicate; `resolveScrollJumpDirection` delegates to it before deciding ↓ versus ↑. FoodDetailsPanel uses the same predicate against the canonical five-line compact viewport to decide whether Maximize is useful. Short Details therefore show neither Maximize nor a scroll arrow. Overflowed Details show Maximize; after expansion Minimize remains available as the return action even if the ten-line viewport now fits the whole body.

BillboardText's description contract is now explicit: the visible description viewport is at most two lines, static text stays static when its full rendered height fits those two lines, and vertical animation begins only when the measured rendered height exceeds that boundary. Measurement uses the hidden full-width text's actual layout height rather than `onTextLayout` line counting.

The Cottage Cheese fixture is deliberately extreme and guarded at 700+ description characters. Its purpose is not realistic copy length; it is a deterministic stress fixture proving that the shared two-line vertical billboard can visibly overflow and animate.

## 2026-10-05 unified scroll geometry + corrected vertical billboard measurement

Scroll-jump presentation and state are now shared. `ScrollJumpButton` is the only arrow-button visual and always uses the approved neutral breathing treatment. `resolveScrollJumpDirection` is the only direction/visibility rule: no overflow means no control, overflow above the bottom means ↓, and the true bottom means ↑. Food Details and authenticated Quick Log both consume this contract.

AuthenticatedScreenShell publishes its scroll snapshot on `onScroll`, `onLayout`, and `onContentSizeChange`. This matters for progressive Library disclosure because adding another 10 rows updates the shared direction immediately even before the user performs another gesture. The controller owns both `scrollToTop` and `scrollToBottom`, so the centered page control always navigates to a true end of the current page content.

Food Details still keeps one persistent always-scrollable internal ScrollView, but the parent modal's content ScrollView is disabled for this sheet. This gives vertical touch ownership to one surface instead of making mobile web arbitrate between two nested vertical scrollers. Arrow visibility uses the internal ScrollView's real layout/content/offset measurements and never line counts. The artificial 32px content padding was removed so it cannot manufacture overflow for short Details text.

The long-description failure was presentation-side, not fixture-side. The Cottage Cheese fixture already contained a long description, but the hidden vertical measurement lived inside the clipped viewport whose initial height was one line; on web that could keep the measured content at one line. BillboardText now places the invisible full-text measurement outside the clipped child viewport while retaining the same width. The viewport can therefore resolve to the intended two-line height for genuinely long descriptions and animate the full multi-sentence copy.

## 2026-10-05 progressive Library + shared bidirectional scroll navigation

Quick Log Library now delegates disclosure to the existing shared RecordList paged mode. The canonical initial page is 10 rows. Show More reveals one additional 10-row page at a time until all records are visible; only then does the control become Show Less, which returns directly to the minimum 10. The paged path intentionally performs no authenticated focus/scroll command for either action.

Scroll navigation now has one presentation owner: ScrollJumpButton. It preserves the approved neutral surface and neutral icon treatment, supports both up and down directions, and optionally pulses without owning scroll logic. Food Details consumes it for internal end-to-end navigation; AuthenticatedScrollToTopAction consumes it for long-page navigation.

AuthenticatedScreenShell remains the page-scroll authority and now exposes scrollToTop through its existing scroll controller. The long-page up button is centered immediately above Bottom Nav, stays hidden until at least 960 px and 1.75 viewport heights of downward travel, and always targets true page y=0 rather than a Library anchor.

Food Details no longer asks whether content is long enough to scroll. Its one ScrollView is always mounted, always scroll-enabled, and allowed to bounce even for short content. The containing modal ScrollView is explicitly nested-scroll and directional-lock enabled so mobile gesture ownership is deliberate rather than platform-default. MeasuredReveal now optionally supports explicit collapsed and expanded heights while preserving its existing Guide defaults. Food Details uses that same shared animation around the real ScrollView, moving from a 5-line viewport to a 10-line viewport without an absolute touch layer.

The internal jump button depends only on scroll position. Near the top it is the approved pulsing down arrow and calls scrollToEnd; after the user moves meaningfully down it becomes the matching up arrow and calls scrollTo y=0. No line count, content-height eligibility, or more-below calculation participates.

Billboard repetition remains continuous but now includes a deliberate separator between copies: 32 px horizontally for names and one line-height vertically for descriptions. The track travels by exactly one content copy plus that gap, keeping the loop seamless while making the restart visually understandable.

The Cottage Cheese fixture keeps its long name and long Details body, while its description is now an intentionally multi-sentence mobile stress case designed to make the complete vertical cycle and one-line repeat gap directly observable.

## 2026-10-05 seamless billboard and shared scroll-navigation contract

Food-name and description overflow now use two identical measured copies in one continuously translated track. The animation distance is exactly one full copy, so the second copy occupies the same visual position at the loop boundary and the reset is invisible. Horizontal names use clipping rather than ellipsis. Vertical descriptions use the identical continuous-copy principle, ensuring the description viewport never goes empty between cycles.

The Cottage Cheese fixture remains the deterministic stress case and now contains enough description text to span many wrapped phone lines, making the full vertical cycle directly observable.

The maximized Details continuation cue is centered and interactive. It pulses only while more content remains below and performs an animated scroll directly to the internal content bottom when pressed. Manual nested scrolling remains on the same persistent ScrollView, with directional locking and explicit mobile-web vertical-pan/overscroll containment. Scroll offset lives in a ref; React state changes only when the cue's visible/hidden boolean changes, avoiding frame-by-frame rerenders while dragging.

Authenticated page scrolling now exposes one shared controller alongside `focusSection`: `AuthenticatedScreenShell` owns current scroll snapshots, subscriptions and a safe floating-action layer above Bottom Nav. `SectionReturnToTopAction` consumes those shared contracts and stays hidden until the page is genuinely far down (maximum of 960 px or 1.75 viewport heights).

Quick Log Library keeps the existing `View All` expansion/focus behavior. `View Less` is intentionally asymmetric: it changes only expanded state and never calls the focus/scroll owner, minimizing collapse-induced viewport movement.

## 2026-10-04 stable Food Details maximize/minimize contract

Food Details now reuses the same measured height-reveal primitive as Guide rather than maintaining its own mount/swap animation. `MeasuredReveal` controls only the additional five-line height beneath one persistent Details ScrollView. The visible text surface therefore remains mounted across both states, eliminating the previous flicker caused by replacing collapsed and expanded text trees.

The Details header always exposes a true maximize/minimize action using Lucide `Maximize2` and `Minimize2`. Compact mode provides a five-line viewport. Maximized mode adds the measured second five-line block and therefore reaches a ten-line viewport regardless of the actual text length. If text extends beyond that maximized viewport, the same mounted ScrollView becomes scrollable.

While maximized content remains below the current scroll position, a small down chevron near the lower-right of the Details viewport pulses in opacity and vertical position. It disappears at the bottom and does not animate when reduced motion is enabled.

`ModalComposerShell.preserveTopOnResize` now records the initially centered modal top once. After that first measurement, the overlay changes to top-anchored layout using the captured top inset. Internal growth no longer feeds a per-frame height delta back into a transform, so expanding Details leaves the modal top fixed and moves only the bottom boundary.

The long Cottage Cheese fixture remains the single deterministic stress case. Its food name is long enough for the horizontal billboard, its description is now intentionally much longer for a complete vertical billboard pass, and its persisted Details text remains longer than the ten-line maximized viewport.

## 2026-10-04 final food-modal interaction convergence

Food Log now consumes two additional shared control options rather than local geometry. `SegmentedControl.borderless` removes only the outer meal-category border, preserving the neutral track and accent selection. `QuantityStepper.compact` removes the old second helper line and tightens the wrapper around its shared minus/plus actions.

The Preview serving contract is intentionally simplified to `g` and `pc`. The shared formatter owns all visible serving math. A 100 g food at one serving renders `100g (100g/serving)`; at two servings it renders `200g (100g/serving)`. A one-piece food renders `1pc (1pc/serving)` and `2pcs (1pc/serving)` as quantity increases. The same servings multiplier continues to scale kcal and macros.

`BillboardText` now follows the intended one-direction billboard cycle. Its first run begins in the normal visible position and travels until the entire string has cleared the leading edge. Later runs reset fully outside the opposite edge and travel through the viewport in the same direction: right-to-left for names and bottom-to-top for descriptions. Restart distance is based on the actual viewport plus full content size, so the next run cannot appear before the prior run has fully cleared.

`FoodDetailsPanel` no longer depends on text-line measurement. Its expand/collapse control is always present in the Details header. Collapsed mode renders up to five lines; expanded mode permits up to ten lines and uses internal scrolling for longer content. `ModalComposerShell.preserveTopOnResize` records the initial centered panel height and offsets later growth by half the delta, cancelling the normal re-centering effect. Food Details uses this contract so expansion preserves the original top edge while only the bottom extends downward.

The existing long Cottage Cheese fixture remains the deterministic stress case for horizontal name billboard motion, vertical description billboard motion, and long Details scrolling.

## 2026-10-04 unified food identity skeleton + billboard overflow correction

`FoodModalSummary` now has one presentation contract. Food Log, Food Details and delete-food-log all use the same top-aligned photo/name/metadata structure and the same Lucide metadata dialect. Description uses `AlignLeft`, serving uses `Scale`, and logged timestamp uses `Clock3` when a timestamp exists. This removes the previous centered/details styling split while keeping content optional by context.

Overflow motion is now billboard-style rather than ping-pong. The one-line food name continuously travels left across a duplicated horizontal track and repeats from the identical second copy; the two-line description continuously travels upward across the same duplicated-track pattern. There is no reverse leg. Reduced-motion users continue to receive bounded static text.

`FoodDetailsPanel` now determines overflow from a separate invisible full-text measurement layer with the same inner width as the visible Details copy. The visible collapsed copy is independently limited to five lines, so clipping can no longer suppress the measured line count. More than five lines reliably exposes `… read more`; expansion shows the full text up to ten lines and uses internal vertical scrolling only beyond that limit. `read less` returns to the five-line state.

The existing `food-cottage-cheese-fruit` fixture remains the deterministic stress case: its intentionally long name exercises horizontal billboard motion, its intentionally long description exercises vertical billboard motion, and its persisted long `details` value exceeds the ten-line expanded viewport so the full read-more/read-less/scroll path can be tested from one food.

## 2026-10-04 shared food-modal vertical rhythm + long Details fixture

The food modal family now opts into one explicit section-gap contract rather than inheriting different gap values from `compact`, `details` and `confirmation` shell variants. `ModalComposerShell` exposes `contentGap`, applied after all variant styles, and Food Log, Food Details and delete-food-log each set it to `previewSpacing.sm`. This keeps their skeleton rhythm consistent while preserving screen-specific content and alignment.

The existing `food-cottage-cheese-fruit` test fixture now includes persisted `details` text intentionally long enough to exceed the expanded 10-line Details viewport. The same fixture therefore exercises every overflow state in one place: one-line horizontal food-name reveal, two-line vertical description reveal, five-line collapsed Details, `… read more`, ten-line expanded cap, internal vertical scrolling and `read less`. It remains normal Preview data and retains the canonical cottage-cheese food photo.

## 2026-10-04 Food Details metadata hierarchy + overflow test case

`FoodModalSummary` now has two presentation modes rather than two implementations. The default `centered` mode remains the Food Log/Delete presentation already accepted in runtime. The `details` mode top-aligns the copy stack with the food photo and adds shared semantic metadata rows beneath the name.

The Food Details metadata rows use the shared icon registry: Lucide `AlignLeft` for description, `Scale` for serving, and `Clock3` for logged timestamp. All three rows share the same muted 12px text and 15px line-height treatment. Logged timestamp is one line in `dd-MMM-yy h:mm AM/PM` format and follows serving directly; it no longer occupies the modal's top-right metadata slot.

The name still has a one-line horizontal auto-reveal when it overflows. Description still has a natural one-or-two-line viewport and vertically reveals overflow beyond that. Log/Delete continue to use the same summary owner without metadata icons, preserving their approved centered runtime appearance.

The existing `food-cottage-cheese-fruit` Preview fixture now deliberately carries a long food name and long description while retaining the same canonical cottage-cheese photo ID. Searching for `Cottage` in Quick Log exposes a deterministic test case for both reveal animations without introducing test-only UI controls.

## 2026-10-04 food-modal geometry and progressive Details refinement

The shared modal handle no longer owns layout height. `ModalComposerShell` positions its 44px drag/accessibility target absolutely at the top of the floating surface, while the visible 42×4 handle retains a small deliberate visual inset. This preserves a user-friendly gesture target without creating the oversized blank band visible in the prior runtime state.

`ModalComposerShell` also exposes an absolute `topRightMetadata` slot. Logged Food Details uses the slot for a two-line `dd-MMM-yy` / `h:mm AM/PM` timestamp. The slot is independent of the food-summary flow and does not create an additional content row.

`FoodModalSummary` keeps name, description and serving text in one natural vertical flow. The one-line name contract is unchanged. Description still reveals vertically when more than two lines are required, but its viewport now shrinks to the measured one-line height when appropriate, so serving text immediately follows the actual description rather than a reserved two-line box.

`FoodDetailsPanel` is now progressive rather than minimum-height driven. One through five lines use natural content height. More than five lines remain clipped to five lines with `… read more`; expansion exposes up to ten lines, with internal scrolling only when the content exceeds ten lines, and `read less` restores the compact state. The wrapper retains equal shared padding on every edge.

For no-footer composer states, the bottom inset is now the same 16px as the horizontal modal inset. Footer-bearing Food Log/Delete compositions retain their existing footer-owned bottom spacing. This keeps the correction in shared geometry instead of creating Food Details-specific margin patches.

## 2026-10-04 shared food-modal handle and contextual detail refinement

The food modal family now demonstrates the intended composer architecture more clearly: one shell and one food-content skeleton can produce action, detail, and destructive experiences without repeating a generic title/header.

`ModalComposerShell` owns an optional drag handle. Its visible bar is intentionally small, but the gesture/accessibility area is 44px high. A downward drag closes once the shared distance or velocity threshold is met; an incomplete gesture springs the modal back into place. Food Log, Food Details, and delete-food-log use this handle and no longer render a title or X control. Other Preview modals remain unchanged until they are explicitly migrated.

`FoodModalSummary` remains the single owner of food photo/name/description/serving geometry. Its copy is vertically centered beside the photo. The name has one visible line and pans horizontally only on overflow. Description has two visible lines and pans vertically only on overflow. Reduced-motion mode falls back to static bounded text. Serving presentation is contextual: a logged entry can show total quantity plus the saved per-serving amount, while library/template details show the per-serving amount only.

`FoodDetailsPanel` now owns the lower Details presentation: a neutral rounded wrapper with six-line minimum reading space, capped growth, and internal vertical scrolling for long detail text. Persisted AI/manual details remain authoritative; missing details still use the deterministic presentation-only fallback.

The single Food Details overlay can now resolve either a food log or a food template. Today supplies logged-record context. Quick Log Library, Top Picks, Auto-Log, and Manage supply template context. Shared row sub-actions make only the food image/name open details, so Auto-Log row configuration and trailing controls retain their existing responsibilities. Top Picks similarly keeps its Plus action independent from photo-to-details navigation.

## 2026-10-04 Quick Log Library + modal-composer convergence

This checkpoint continues the non-Today ownership rule: screens may own state and composition, but reusable geometry and interaction structure remain shared. Quick Log now calls the section `Library`, shows the total count beside the heading, displays 10 records by default, and uses a shared header text action for `View All` / `View Less` only when the Library contains more than 10 foods. The shared RecordSection owns the focus-restoration behavior. Search Results are a separate section and render their complete matching set; other screens retain the existing RecordList expansion interface.

`ModalComposerShell` is now the canonical Preview modal skeleton. Its close control is configurable so modal actions can own dismissal when appropriate. `ModalWindowShell` remains as a compatibility alias while older modals are migrated safely rather than through a broad refactor.

Food Log, Food Details, and delete-food-log confirmation now share `FoodModalSummary` and `FoodNutritionBoxes`. The shared summary owns the photo, one-line food name, bounded description, optional upper-right content, and optional one-line supporting metadata. Food Details uses the upper-right slot for the logged timestamp, shows per-serving and logged-quantity metadata, and finishes with `Full Details`. Persisted AI/manual details are shown when present; otherwise the presentation builds a deterministic fallback sentence from the stored food identity, serving and nutrition values without persisting synthetic data.

Food Log and delete-food-log confirmation intentionally hide the modal X because both already expose Cancel actions. Food Details keeps its close affordance because it has no footer dismissal action. This is configuration of one composer skeleton, not separate modal implementations.

The SearchField clear action now uses a canvas-filled wrapper inside the quiet neutral search field. The previously approved accent focus border remains unchanged.

## 2026-10-04 Quick Log interaction hardening

Quick Log now treats an add action as an interaction-instance concern rather than a food-ID concern. The shared async state carries an `actionKey` from the originating control through the log overlay, loading state, and success state. A food can therefore exist in Top Picks and Meal Library simultaneously without both controls showing the `plus → spinner → check` transition.

Top Picks is now a stable recommendation surface rather than a live mirror of the current logging action. Its Preview ranking combines favorite status, historical recency, explicit recent-source status, and the user's current time-of-day meal category. Logs created during the active Preview session are excluded from this ranking, so logging a food does not immediately reshuffle recommendations. This remains Preview recommendation behavior only; production recommendation ownership is not introduced here.

The shared SearchField keeps its quiet neutral appearance at rest but shows a one-pixel authenticated accent border while focused. Within Food, non-empty search text now produces a distinct `Search Results` section using the same canonical food-row/action components; Top Picks and Meal Library remain their own surfaces rather than being filtered and relabeled as search output.

Source hardening now checks the initiating-action key contract, stable Top Picks inputs, dedicated Search Results section, and focused search border. The existing camera/mock capture flow is intentionally untouched in this checkpoint; the next authorized task is the actual camera interface.

## 2026-10-04 Preview photo-coverage completion

The locked 21-image Option B WebP library remains the canonical Modernization Preview photography sample. To keep the deployed Preview visually consistent while the final food-media catalog is still incomplete, existing chicken-variant fixtures temporarily reuse the approved chicken-breast photograph and the existing Egg fixture temporarily reuses the approved scrambled-eggs photograph.

These are explicit Preview presentation aliases owned only by `assets/foodArtwork.ts`. They do not alter food/template identity, nutrition data, ranking, production food-domain behavior, or persistence. The aliases are expected to be replaced by exact per-food media when the finalized library is moved to Firebase after modernization approval.

## 2026-10-04 canonical Preview food-photography library

The previously deferred food-photography work is now explicitly approved and completed for Modernization Preview. This section supersedes the older deferral notes below while preserving them as historical checkpoint records.

The canonical photography direction is **Option B**: warm lifestyle food photography with portrait-like shallow depth of field and softly blurred backgrounds. Each food uses one reusable square source image across Top Picks, Meal Library, Today Food Log, Food Details and Log Food confirmation. Screen components own crop/size only; they do not own alternate artwork for the same food.

The approved Preview library contains 21 optimized photographs under `public/food-photos/**`, including the locked Chicken Breast sample plus both approved ten-image batches. Every asset is 384×384 WebP at quality 72 / method 6, every image remains below 64 KiB, and the complete set is 571,146 bytes (~558 KiB). `public/food-photos/manifest.json` records the locked style, optimization contract, byte size and SHA-256 for every asset.

`src/modernization-preview/assets/foodArtwork.ts` is the single shared artwork owner. It resolves approved photography primarily by stable Preview food/template id and provides label aliases only as a fallback for ad-hoc Preview entries. Existing `public/food-icons/**` assets remain intact as fallback coverage for foods that do not yet have approved photography; this is not a blanket replacement of the legacy icon library.

Eleven Preview-only dummy templates expose the newly approved second-batch foods through the existing Meal Library. This changes Preview fixture breadth only. Quick Log remains 10-at-a-time, Top Picks ranking remains unchanged, and no production food database/domain logic is introduced or modified.

## 2026-10-04 shared icon and record-reveal ownership corrective

Preview icon ownership is now explicit. Ordinary increase/decrease actions use the one Lucide Plus/Minus pair exposed by `previewIcons.increase` and `previewIcons.decrease`; callers may not import competing Plus/Minus variants. The locked custom Plus is exposed only as `bottomNavAdd` and the Bottom Nav selects it explicitly for the center Food action. Food's normal semantic route icon is the locked meal/food glyph rather than the navigation-only custom Plus.

Section identity stays in the locked fitmacros glyph family. Top Picks now has its own locked custom section icon, while Meal Library consumes the same locked food icon already used by Food Log. Utility and interaction controls continue to use Lucide icons.

Record reveal ownership is also unified. Today and Quick Log both use `MeasuredReveal` for Show More / Show Less, with a shared 200ms record reveal/focus timing. Quick Log still exposes records ten at a time; only its page eligibility differs from Today's all-overflow behavior. The former instant sliced paged branch is removed. Collapse anchor preservation, bottom-safe focus and reduced-motion behavior remain shared.

Entry-row sections now compensate for the compact row's internal top inset at the `RecordList` owner, so the first visible thumbnail/text aligns optically with the shared 12px section header-to-content rhythm even though record rows intentionally have no top divider.

Food photography replacement remains separate from this code corrective; existing `public/food-icons/**` assets are unchanged.

## 2026-10-04 authenticated section-rhythm corrective

Authenticated section headers now share one canonical title-to-first-content rhythm. `previewAuthenticatedSectionGeometry.headerToContentGap` owns the 12px gap. `SectionCard`, `ExpandableSection` (including Guide and Food Log persistent/expanded/collapsed bodies), and Top Picks all consume that same shared value.

Top Picks also consumes the canonical `SectionHeader` geometry instead of rendering a bare heading with a local gap. This aligns its title/content relationship with Meal Library, Guide and Food Log without changing the Top Picks photo-only item contract, row internals, section-to-section spacing, or any business/domain behavior.

Food photography remains a separate design-validation pass and no food asset is changed by this spacing corrective.

## 2026-10-04 Quick Log shared interaction/focus corrective

The approved Food Log composition remains protected. This corrective changes only shared ownership and interaction polish: Top Picks now consumes the same canonical section-heading typography as Meal Library; the existing 10-at-a-time Quick Log RecordList path now participates in the same authenticated bottom-safe expand/collapse focus contract used by Today; and QuantityStepper keeps its dedicated shared owner with optically rebalanced Minus/Plus glyphs.

Press feedback is now explicitly geometry-stable for large/pill controls. Shared `Button` never translates or scales on press. Instead, the control stays centered while a smooth in-family darker material state crossfades in with compressed highlight/specular strength, then restores on release. Small icon buttons continue to use the shared 1.055× / 80ms / 150ms centered pop. Medium Quick Log action tiles now consume shared `ActionTileButton`: the outer tile remains stationary, its neutral material compresses, and only the icon receives a restrained centered pop.

Date previous/next controls and calendar month previous/next controls consume the canonical IconButton interaction instead of local opacity-only implementations. The obsolete per-call `pressEffect` override is removed from the Manage action.

Food photography replacement remains a separate pending design/asset pass. Existing individual `public/food-icons/**` mappings remain unchanged in this corrective.

## 2026-10-03 UI corrective scope finalized; food imagery deferred

Food icon/photo replacement is explicitly deferred to a separate asset pass. The temporary consolidated photo-atlas experiment is not part of the current UI corrective and is removed from the active Preview source. Existing individual `public/food-icons/**` mappings remain in use until that dedicated image work begins.

The approved non-image refinements remain active: Top Picks is a single wrapper with 120px image tiles and the Accent add action overlaid inside the lower-right corner, with no calories or item copy; ordinary authenticated Guide/section/list/entry wrappers use the shared bright `surfaceEntry` treatment while Hero retains its intentional gradient treatment; small icon buttons use the shared smoother grow/pop; pill/large buttons keep centered geometry and use material compression/darkening rather than positional movement; and the approved Log Food modal remains unchanged.

## 2026-10-03 Top Picks photography + shared press-feedback refinement

The approved Log Food modal composition is now protected as the accepted design. This refinement does not change its layout, nutrition-box structure, Breakfast default, meal selector, serving geometry, or footer hierarchy; the serving Minus/Plus controls only inherit the new shared small-icon press motion.

Top Picks remains a single shared section wrapper but is now photo-led. Each carousel item is a 120px square realistic food photograph with the Accent add action overlaid inside the lower-right corner. Calories, food name, serving copy and any second item/card surface are absent. The carousel snap interval is aligned to the 120px item plus the existing shared gap.

All food names currently resolved by Modernization Preview now render from one dedicated realistic full-bleed 4×3 food-photo atlas at `public/food-icons/food-photo-atlas.webp`. The atlas covers the complete current Preview resolver classes (chicken, fried chicken, chicken/rice/broccoli, oatmeal, banana, avocado, yogurt, salmon, protein shake, sandwich, egg and mixed greens). The legacy individual `public/food-icons/**` library remains in place for unrelated consumers; Preview no longer uses those padded illustration files for its mapped food thumbnails.

Press feedback now has two shared interaction families. Small `IconButton` and `CircularActionButton` controls use one smoother centered grow/pop: 1.055×, 80ms grow and 150ms return, with reduced-motion support. Callers no longer choose between local default/pop variants. Pill/large `Button` controls never scale; they depress by 1.5px while pressed, darken within their own color family, and return over the shared press-out timing. QuantityStepper consumes IconButton so its serving controls inherit the same small-icon behavior rather than owning another press implementation.

Ordinary authenticated structural surfaces are also clarified. Shared primary section/list/entry wrappers use `surfaceEntry` (bright white in Light, subtly lifted from canvas in Dark). Record entry rows use that same fill. Hero remains the deliberate exception: its `surfaceHero` and atmospheric gradients stay independently owned by Hero composition.

## 2026-10-03 neutral subtle-surface rule + Quick Log control corrective

The authenticated Preview now has an explicit global surface rule: **subtle structural backgrounds are neutral, never Accent-washed**. Shared components may continue to use solid Accent for intentional emphasis such as selected segmented tabs, primary actions, active navigation emphasis and logging actions, while semantic metric colors remain reserved for semantic data. Quiet/supporting surfaces use the same canonical neutral family as CountPill and record-photo wrappers.

The shared SegmentedControl therefore keeps its solid Accent selected indicator and white selected label, but its surrounding track uses the neutral surface. The temporary neutral-selected-tab corrective is retired.

The shared subtle-surface audit removed Accent-wash backgrounds from shared icon buttons, selection cards, CountPill Accent tone, date-range interiors, Auto-Log meal rows, onboarding icon stages, Insights status badges, Simulator influence icons, status surfaces, Premium upsell surfaces and other Preview component backgrounds. The validator now blocks `theme.accent.surface` and low-opacity Accent-background patterns from shared Preview components.

Food Log serving adjustment now consumes the dedicated shared `QuantityStepper`. Its Minus/Plus buttons use the modal surface color with neutral iconography and optically balanced glyph sizing; it no longer reuses the circular food-log action button. Breakfast remains the default meal, nutrition remains four equal semantic rounded boxes below the food identity block, and the modal remains compact/dividerless.

Top Picks now has exactly one section wrapper. Individual carousel items no longer introduce a second card/inset surface: each item is only the rounded food image plus kcal at bottom-left and the Accent add action at bottom-right. Meal Library retains the approved 10-at-a-time reveal behavior.

## 2026-10-03 Quick Log nutrition-box + neutral-tab corrective

The shared segmented-tab foundation now follows the approved Accent-scope rule. Ordinary `SegmentedControl` selections use a neutral raised selection surface and normal text color; they no longer use the authenticated Accent as a filled tab background. Range/date selection keeps its existing Accent treatment because it is a different control family. This shared correction applies consistently to Food mode tabs and the Log Food meal selector without adding screen-specific overrides.

The shared Log Food composer now defaults every new log confirmation to Breakfast. It no longer inherits the most recent meal category. Food identity remains at the top, while Calories / Protein / Carbs / Fats move into a separate full-width row directly beneath the image/name section. The four shared `MetricBox` cells are equal-size rounded rectangles with subtle semantic fills, icon above, and readable value + unit below. The serving control remains pill-shaped, with optically balanced Minus/Plus glyph sizing while preserving the same 0.25-step behavior.

Top Picks remains inside its shared wrapper but is simplified further: each slightly brighter quiet card shows only the food image, calories at bottom-left and the Accent add action at bottom-right. Food name and serving text are intentionally omitted because the Log Food composer is the detail/confirmation step.

Meal Library paging remains the previously approved 10-at-a-time behavior. Today remains byte-for-byte untouched.

## 2026-10-03 Quick Log compact shelf + Log Food refinement

The recipe-library Quick Log structure remains unchanged, but the approved visual refinement is now reflected in shared ownership rather than screen-local overrides.

Top Picks is now a compact wrapped food shelf: the shelf itself owns the authenticated primary surface, each food uses a quiet inset card, the cards are materially smaller, and each card shows only the food image, name, serving context and lower-right Accent add action. Detailed calorie/macro metadata is intentionally deferred to the Log Food confirmation step.

The shared Log Food composer is now compact and dividerless. Its X dismiss control uses equal top/right positioning from the modal edge, meal selection consumes the shared compact SegmentedControl, serving remains 0.25-step adjustable inside a pill-shaped neutral inset, and the redundant lower nutrition panel is removed. Calories / Protein / Carbs / Fats are presented beside the food image as four equal-size shared semantic metric pills with icons and subtle borderless fills.

The shared RecordList now supports a second behavior-only reveal mode for genuinely large collections. The existing default `all` reveal behavior remains unchanged for Today and ordinary record sections. Quick Log Meal Library opts into `paged` reveal with a 10-item page size, so Search/filter changes reset to the first ten and Show More reveals the next ten until the current result set is exhausted; Show Less then returns to the first ten.

Today remains byte-for-byte untouched. This corrective is limited to Modernization Preview shared components and Quick Log consumption.

## 2026-10-03 Quick Log recipe-library redesign

Quick Log now uses the approved authenticated Today theme while presenting food as a modern recipe-library experience. The shared Food workspace keeps the existing `Quick Log | Auto-Log | Manage` modes but uses compact tabs and a compact quiet/borderless SearchField. Quick Log no longer exposes meal-category or source filter rows.

The Quick Log composition is now:
- compact shared Food mode tabs
- compact quiet Search
- in-flow shared Photo / Barcode / Voice / Manual method grid
- shared `FoodShelfCarousel` Top Picks shelf when Search is empty
- shared Today-family `RecordSection -> RecordList -> FoodEntryRow` Meal Library below

Top Picks intentionally has no See All affordance. It is a horizontal snapping carousel built from a deduplicated mix of recently logged and favorite food templates. Search hides the shelf and filters the full Meal Library directly.

The prior floating `QuickLogActionDock` is retired in favor of `QuickLogMethodGrid`, so the four assisted/manual entry methods belong to the page hierarchy rather than competing with Bottom Nav.

Logging an existing food now uses the reusable centered `FoodLogComposer` instead of the retired anchored food-category popover. The composer lets the user choose Breakfast / Lunch / Dinner / Snack, adjust servings in 0.25 increments, preview scaled nutrition, and explicitly confirm with Log Food. Preview reducer-owned logging persists the selected serving multiplier and scaled nutrition for both current Quick Log and History Adjustment flows.

Today remains byte-for-byte untouched. This increment changes only Modernization Preview food presentation/state and shared Preview components; it does not alter production Brain/domain/Firebase/auth/billing behavior.

## 2026-10-03 remaining reusable-pattern extraction

The Modernization Preview now treats screen files as route/data composition rather than visual-component owners. Today remains the immutable calibration screen and is not modified by this extraction.

Reusable patterns that exist outside Today now have explicit shared owners under `components/` instead of living inside individual screens. The shared inventory now includes the common selection-track engine, selection pills/cards/indicators, neutral/accent/semantic inset surfaces, field grids, navigation rows, preference/toggle rows, metric grids/cells, status summaries, legal bullets, History summary hero, Simulator influence grid, More/Profile/Premium presentation blocks, Login composition blocks, and the complete Onboarding presentation shell/step primitives.

The extraction also removes duplicate mechanics rather than only relocating names:
- SegmentedControl and RangeSelector share one `SelectionTrack` owner for measurement, animated index and moving Accent fill.
- QuickFilterRow, SelectionChips and Auto-Log weekday choices share `SelectionPill`.
- Onboarding choice cards and Premium plan cards share `SelectionCard` + `SelectionIndicator`.
- reusable inset treatments in Auto-Log, Simulator, Premium and async states consume `InsetSurface`.
- modal windows and anchored popovers consume the canonical floating `PreviewSurface`.
- More and Support navigation rows consume `NavigationRow`.

Primary non-Today screen files (Food, History, Insights, More, deep authenticated pages, Login and Onboarding) are now guarded against `StyleSheet.create`; reusable visual geometry belongs in shared components. Screen files retain route/state/data orchestration and genuinely page-specific composition only.

This does not claim that every unique page is a “shared component.” Unique route compositions remain local by design so the repository does not replace duplication with fake abstractions. Shared ownership is required where a visual/interaction pattern is reusable across the product.

## 2026-10-03 authenticated foundation convergence

Today remains the immutable visual calibration baseline, but shared foundation ownership is no longer screen-named. The former `todaySurface` shadow contract is now `authenticatedSurface`, and `PreviewSurface` exposes only app-level `primary`, `floating`, and `transparent` variants. The exact accepted Today fill, 22px radius and edge lift remain unchanged.

Comparable authenticated structures now converge immediately on the same shared stack rather than preserving legacy alternatives. `SectionCard`, `SurfaceCard`, standard Hero surfaces, expandable sections, record sections, record lists and record rows all consume the baseline primary surface/section/header/list language. The legacy record-card path is retired: `RecordRowShell` no longer owns a separate card surface, `RecordList` no longer switches between gapped-card and divider-list geometry, and domain rows no longer select a card presentation. The existing Today-only compatibility props remain accepted where required so the Today source itself stays untouched, but they no longer create a competing rendering path.

This immediately realigns existing consumers. Plus/Food Available Foods, Auto-Log and Manage now inherit the same continuous record-list skeleton as Today Food Log while retaining their own data and trailing actions. History food/daily rows inherit the same record structure. More removes its screen-local icon tint palette and uses the shared neutral record visual slot. SectionCard consumers across Insights, Simulator, Profile and deep authenticated pages inherit the same primary surface/header geometry automatically.

Transient floating surfaces that were rebuilding elevation locally are also moved onto the canonical floating owner where already equivalent: Quick Log capture dock, action toast and shared app-state surface now consume `PreviewSurface` rather than restating fill/border/shadow rules.

Today screen source remains unchanged. Bottom Nav, Top Nav, Hero carousel behavior, Guide behavior, Food Log motion/focus, domain/Brain/Firebase/auth/billing logic and dependencies remain untouched.

## 2026-10-03 Today-baseline shared-surface foundation cleanup

Today remains the immutable calibration surface. No Today screen source, layout, spacing, motion, color, navigation, carousel, Guide behavior or Food Log behavior changed.

Authenticated large-surface ownership is now centralized in one low-level `PreviewSurface` primitive derived from Today's accepted geometry and hierarchy. `HeroCard`, `SurfaceCard`, `SectionCard` and `ExpandableSection` keep their semantic APIs, but no longer independently own overlapping fill/border/radius/shadow rules. The Today variant preserves the exact accepted borderless `surfaceHero` + 22px + `todaySurface` contract; the Guide inset radius is likewise tokenized from Today's accepted 16px geometry.

The duplicate `src/modernization-preview/assets/locked-icons/*.svg` source set is retired. Runtime icon ownership remains solely in `foundation/lockedIcons.tsx`, which already contains the approved colorable SVG paths consumed by `foundation/icons.tsx`. No runtime consumer referenced the duplicate asset directory.

This is foundation/repository hygiene only. No non-Today screen is migrated or visually redesigned in this checkpoint.

## 2026-10-02 approved shared modal + top action-toast implementation

The approved Modernization Preview overlay language is now implemented through shared owners rather than screen-specific skins. Food Details uses the centered `ModalWindowShell` in a more compact 520px maximum-width treatment with an 82px food visual, one compact metadata row, four restrained semantic nutrition tiles, and a concise Food information section. There is no bottom Close CTA; the shared upper-right dismiss control is the only close action.

Destructive confirmations now use the same centered modal foundation with a restrained destructive icon/title lead and canonical actions. Food-log deletion reuses `FoodEntryRow` inside the confirmation so the preview carries the same thumbnail, time/meal context, and semantic kcal/protein/carbs/fats information as the actual row being removed.

Action feedback now uses one shared top toast below the authenticated Top Nav instead of the old Bottom Nav-adjacent snackbar. Success/info/error share the same compact elevated surface, semantic status icon, auto-dismiss behavior, and the same shared X control as modal windows.

The latest Dark Today shadow corrective also reduces the black bottom shadow from the prior too-heavy setting while keeping the approved darker-than-canvas depth direction. No Today layout, navigation, domain, Brain, Firebase, billing, auth or persistence behavior changed.

## 2026-10-02 Today surface-depth + Dark-material calibration

Today now uses one shared calm surface-depth rule across Hero, Guide and Food Log. All three consume `surfaceHero` and the compact `todaySurface` bottom lift. Light gets a smaller bottom-biased shadow; Dark keeps the existing Hero fill and uses only a faint white bottom reflection. The Guide highlight continues to use the shared neutral utility fill.

Dark MaterialFill/MaterialRing retain the approved material architecture but use substantially less highlight/specular energy so strong colors remain vivid and dimensional instead of reading whitish. Light material is unchanged. No layout, motion, navigation or product/domain behavior changed.

## 2026-10-02 known-working Hero paging restoration + shared Light surface

HeroCarousel is restored to the last known-working native paging geometry: the normal Today content width is measured once, that exact width is the ScrollView viewport/page width, and React Native ScrollView keeps ownership of horizontal overflow/scrolling with no explicit overflow override on the ScrollView itself. The 10px page gutter remains inside each page so paging math is unchanged. Hero width compensation is visual-only: a nested pageVisual expands across that internal gutter while the page wrapper clips cross-page bleed. No widened viewport, derived +20px page width, negative-margin paging viewport, custom snapping or drag math remains.

Guide and Food Log Light quiet surfaces now use theme.colors.surfaceHero, the same pure-white base surface as the Today Hero. The Hero still retains its exclusive atmospheric gradients/shadow, so hierarchy comes from depth rather than a darker Guide/Food Log base. Dark quietSurface remains unchanged.

Show More/Less, Food Log mutation motion, Guide mood, nutrition interpolation, Bottom Nav behavior and all other Today contracts are unchanged.

## 2026-10-02 final Today carousel + Show Less corrective

The Hero carousel regression is corrected at the paging geometry owner. The Today content width is measured once at the root; carousel page width is explicitly derived as content width plus two 10px shadow gutters. The viewport is explicitly that page width and is shifted left by 10px, while each page retains 10px internal horizontal shadow clearance. This keeps the Hero card itself aligned with Guide/Food Log, keeps adjacent pages clipped, and gives native paging a stable viewport/page width instead of relying on negative-margin layout measurement.

For Today RecordList, Show More/Less no longer toggles every overflow row's MeasuredReveal independently. That per-row ownership was the source of the visible flicker/stretch effect during Show Less. Overflow rows remain at natural geometry inside one grouped MeasuredReveal owned by the Show More/Less state. Individual measured row reveals are now reserved for actual add/delete/boundary mutations only. Show Less therefore performs one 150ms grouped height+opacity collapse, preserving the existing anchor focus afterward without row-by-row competing opacity/height animations.

Food add/delete reconciliation, first-five boundary handling, empty-state motion, mutation focus, human-only Bottom Nav compaction, Guide mood, nutrition interpolation and all previously accepted Today styling remain unchanged.

## 2026-10-02 Today smooth-fast motion + carousel corrective

Today now uses one compact motion language for the interactions in scope. Shared measured reveals keep 140ms cubic ease-out opening and use a refined 150ms cubic ease-in-out closing. No child geometry stretching, scaling, translated reveal content, layout interpolation, or entering/exiting layout animation is introduced.

HeroCarousel keeps the corrected full-width Hero alignment while restoring carousel ownership correctly. A 10px shadow gutter now lives outside the visible Today content edge: the carousel viewport overhangs the page gutter by 10px, each exact-width page owns 10px internal horizontal shadow clearance, and the viewport clips horizontally. The Hero itself therefore remains aligned with Guide/Food Log while adjacent pages cannot bleed into the active page. Native paging, fast deceleration and page-dot settling remain intact.

Today Food Log opts into keyed mutation presentation inside RecordList. New records inserted at index 0 reveal over the standard 140ms profile. Removed records remain visually renderable long enough to run the 150ms measured collapse before their visual copy is discarded. First-five boundary changes, empty/populated transitions and Show More/Less consume the same measured reveal family.

Food mutation state semantics remain unchanged and immediate. Animation is presentation-only while Today is mounted. Unmounting Today cancels local timers/frames; returning later renders settled source state with no replay. Mutation focus uses the shared programmatic-scroll service only when needed, preserving the 24px full-size Bottom Nav clearance without driving Bottom Nav shrink/grow.

Today Nutrition Hero calorie/macro visual values now interpolate over the existing 140ms standard motion while mounted, smoothing both number changes and derived ring progress. The Food Log count pill uses an optional 90ms subtle opacity response only on value change.

Guide now accepts explicit positive/neutral/negative mood. Today passes positive. The filled CircleCheck treatment is removed; the highlight uses a larger 27px standalone Smile/Meh/Frown semantic icon with success/neutral/error color respectively. UI code never infers mood by parsing copy.

Protected Brain/domain/Firebase/billing/auth/native behavior, Material v2 appearance, Bottom Nav design, Theme toggle, viewport runtime and non-Today screen behavior remain outside this corrective.

## 2026-10-02 shared list reveal/focus + neutral utility surfaces + Hero width corrective

RecordList now consumes the same measured clipped reveal primitive and directional timings as ExpandableSection. The first five rows remain stable; overflow rows stay mounted at natural geometry inside MeasuredReveal. Show More uses the existing standard ~140ms cubic ease-out and then the shared bottom-safe focus service reveals the final list bottom with the same 24px clearance above the full-size Bottom Nav. Show Less uses the same 160ms cubic ease-in-out collapse and preserves the Show More/Less control's pre-collapse screen position through the shared programmatic scroll service. Programmatic list focus is therefore smooth and still cannot trigger Bottom Nav compaction.

The old RecordList FadeIn/animatedKeys path is removed. No row scaling, layout transition, entering/exiting geometry animation or stretching is used.

Neutral CountPill fill, RecordVisualSlot/photo wrappers and Show More/Less now share theme.colors.surfaceNeutral. The Show More/Less button is borderless, using surfaceNeutralStrong only for pressed feedback. These neutral utility surfaces remain independent of Forest/Indigo/Burgundy Accent selection while retaining appropriate Light/Dark neutral contrast.

RecordList now owns one consistent 10px control top gap and zero private bottom padding; the parent section's existing 12px bottom padding remains the sole final wrapper inset, matching the Guide/Food Log section-bottom rhythm.

Today HeroCarousel removes the former 10px horizontal page inset, so the visible Hero edge now aligns with Guide and Food Log. Exact viewport-width paging and 14px vertical shadow room are preserved, with visible overflow retained for the Hero shadow.

No Material v2, Hero contents, Bottom Nav design, Theme toggle, viewport runtime, Brain/domain/Firebase/billing/auth or native changes are included.

## 2026-10-02 directional collapse-motion corrective

Shared expandable motion now uses direction-specific timing while preserving the measured clipped-height architecture. Expansion keeps the accepted fast 140ms standard timing with cubic ease-out. Collapse uses a slightly longer 160ms cubic ease-in-out so the section does not lose most of its height/opacity immediately and then finish with a barely visible tail. Chevron collapse uses the same 160ms/ease-in-out profile so its visual state stays synchronized with the body.

No transform, layout interpolation, entering/exiting animation, remounting, collapse auto-scroll, focus logic, surface treatment, navigation behavior, Material v2, IconStage geometry, Theme toggle, viewport runtime or product/domain logic is changed.

## 2026-10-02 borderless quiet surfaces + human-only nav scroll corrective

Guide and Food Log remain on the brighter Light quietSurface introduced in the prior pass, but the unrequested hairline edge is removed completely. Their separation remains surface/canvas/radius/depth-driven only; quietSurface itself does not add border width or a visible border color. The Hero remains unchanged and borderless.

Authenticated expand-focus scrolling is now explicitly separated from user scrolling. Before the shared focus service calls ScrollView.scrollTo, it marks a programmatic-scroll session. Scroll events during that session update the tracked offset but do not run Bottom Nav shrink/grow logic. The session ends after scrolling settles or immediately if the user begins a drag/touch, at which point normal human-driven nav behavior resumes. Programmatic focus therefore preserves the Bottom Nav's current state rather than shrinking it.

The existing bottom-safe final-geometry focus, measured height+opacity reveal, Guide/Food Log defaults and spacing remain unchanged. No material, toggle, viewport, domain, Firebase, billing, auth or native changes are included.

## 2026-10-02 bottom-safe expand focus + quiet-surface refinement

Today shared collapsibles now use final-geometry focus instead of header-to-top focus. Expansion first completes through the measured clipping wrapper, then the shared authenticated ScrollView measures the finished section bottom and performs only the minimum smooth downward scroll needed to place that bottom 24px above the full-size Bottom Nav footprint. The calculation always reserves the full 66px Bottom Nav, its platform bottom offset, and the 24px focus gap even if the nav is currently visually shrunken. Collapse never changes scroll position.

The measured reveal is further simplified to height + opacity only; the 4px translate motion is removed so child content has no transform movement at all. Linear/layout/enter/exit transitions remain forbidden.

Guide is explicitly collapsed by default and Food Log explicitly expanded by default on Today. Guide's persistent highlight now keeps 12px bottom breathing room when collapsed; when expanded, the supporting-body top padding is removed so the same 12px spacing remains rather than doubling.

Guide/Food Log Light quietSurface is brightened from rgba white 0.64 to 0.80 and receives a very subtle hairline edge, echoing the quiet separation visible on the Hero while remaining softer than a conventional outlined card. Dark mode is unchanged.

Material v2, IconStage geometry, Bottom Nav interaction/shrink behavior, static Top Nav, Theme toggle, entry spacing, viewport runtime and protected product/domain areas remain unchanged.

## 2026-10-02 persistent Guide + expand-focus corrective

This pass completes the shared collapsible-section corrective without reintroducing layout stretching. Guide's primary insight is now rendered exactly once as persistent content beneath its header; only the supporting bullets are revealed/collapsed. This removes the rapid hide/show fluctuation caused by switching between duplicate expanded and collapsed highlight trees.

AuthenticatedScreenShell now owns a shared expand-focus service tied to its existing ScrollView. When a collapsed shared section is explicitly expanded, the section header is measured against the scroll viewport and smoothly brought to 14px below the viewport top while the measured reveal runs. Collapse never auto-scrolls. The focus request occurs only on an explicit expand press; no section auto-opens/closes itself.

MeasuredReveal remains the only body animation mechanism: it animates the clipping wrapper's height, opacity and 4px settle while child content retains natural geometry. LinearTransition/FadeIn/FadeOut/layout interpolation remain forbidden.

The shared quiet surface used by Guide and Food Log is slightly brighter in Light mode, from rgba white 0.44 to 0.64, while Dark mode remains unchanged. Material v2, IconStage geometry, Bottom Nav behavior, Theme toggle, viewport runtime, entry spacing and protected product/domain areas are unchanged.

## 2026-10-02 measured expandable corrective

The immediately preceding layout-transition implementation for shared collapsible sections was rejected in runtime review because it stretched the card/body during interpolation and could leave the visual state inconsistent with the chevron. That approach is retired.

ExpandableSection now keeps expanded and collapsed content trees stable and animates only a measured clipping wrapper. Each body is measured at its natural height, then the wrapper animates height, opacity and a 4px vertical settle over the existing 140ms standard motion timing. The child content itself is never scaled, stretched, layout-transitioned, or mounted/unmounted as part of the interaction. Guide collapsed content remains available, Food Log body remains viewable, and state changes only from the explicit header press. The chevron uses the same timing/easing.

The new IconStage geometry, Material v2, Bottom Nav behavior, Theme toggle, viewport corrective, entry spacing and all protected product/domain areas are unchanged in this corrective.

## 2026-10-02 vivid material v2 + compact-geometry + expandable-motion corrective

This Preview-only pass strengthens visual depth without dulling approved colors. The original Accent/semantic color remains the dominant base. Material tone derivation now adds exactly one restrained same-hue highlight tone (5.5% toward white in Dark, 7% in Light), while localized shadow tones are slightly deeper but smaller/lower-opacity. MaterialFill combines the vivid base with smaller dark clouds, two soft sheen patches and a broad feathered highlight; native uses matching localized clouds/patches plus three rounded reflection bands. MaterialRing mirrors the same highlight/depth profile. No semantic hue token changes.

A shared `IconStage` now normalizes compact-control glyph geometry rather than relying on each SVG's intrinsic box. It is applied to shared IconButton/CircularActionButton, Theme toggle glyph, section-header icons, expandable chevrons, date/calendar controls, Bottom Nav glyph stages and Quick Log capture actions. Common compact utility glyphs are normalized to even logical sizes where appropriate; Record remove actions now use a centered even-size glyph and centered trailing slot. This is a shared geometry correction, not screen-local nudging.

ExpandableSection now gives Guide, Food Log and other shared collapsible sections a fast 140ms-class layout/fade transition with a tiny 4px settling motion and synchronized chevron easing. It stays deliberately quick while removing the abrupt body mount/unmount feel. Reduced-motion still collapses timing through the existing Preview motion contract.

The accepted Bottom Nav 0.90 compaction, shrunken-nav pop suppression, static Top Nav, no Plus rotation, Theme toggle geometry/colors, 64px/10px entry spacing, viewport runtime and protected Brain/domain/Firebase/billing/auth/native areas remain unchanged. Runtime visual review is required before material v2 or expandable motion is considered accepted.

## 2026-10-02 satin material + entry-action feedback corrective

This Preview-only refinement keeps the approved color identities and cloudy same-hue material foundation, but softens the specular treatment so the material reads polished rather than striped. Web MaterialFill now uses a much wider, lower-contrast same-base reflection with a gradual seven-stop falloff instead of the previous narrow 0.72 peak. Native MaterialFill replaces the single hard-edged diagonal band with three overlapping, very low-opacity same-base bands to approximate a feathered reflection without a new dependency. MaterialRing uses the same wider/lower-contrast specular language while preserving its existing cloud texture and geometry.

The Bottom Nav keeps the accepted 0.90 scroll compaction and 36px bottom-bounce guard. When the nav is already shrunken, tapping a destination now skips the destination-level 1.08 tap-pop because the whole nav is already restoring to full scale. At normal size, the existing fast tap-pop remains unchanged.

Entry-row circular actions now use the same self-completing 1.08 tap-pop instead of the old shrink-on-hold feedback, including Quick Log add, History forward and shared remove actions. The Manage row's ellipsis IconButton explicitly opts into the same pop. Disabled row actions remain static.

No semantic/accent color, material tone derivation, Theme toggle, entry-row spacing, viewport/runtime, screen structure, Brain/domain/Firebase/billing/auth behavior, dependency, lockfile, generated output, or native architecture is changed. Runtime visual approval remains required for the material refinement.

## 2026-10-02 navigation rollback + fast tap-pop corrective

This pass rolls back the three navigation experiments that were not accepted in deployed review while preserving the improvements that were accepted.

Bottom Nav scroll compaction returns from 0.80 to the smoother 0.90 scale. The 18px resting gap and 36px bottom-bounce guard remain unchanged. The center Plus no longer rotates at all; all Plus rotation state and animation ownership are removed. The primary authenticated Top Nav is again static and always visible; the scroll-driven hide/collapse behavior is fully retired. Deep-page headers and viewport ownership remain unchanged.

Press feedback is now a short self-completing tap-pop rather than a hold-dependent spring. A normal tap grows the tapped content to 1.08 over 45ms and returns smoothly to 1.00 over 120ms, so quick taps visibly register without requiring a hold. Bottom Nav standard destinations animate icon + label together, while the center Plus animates its Accent circle and glyph together. Navigation remains immediate.

The Notifications bell opts into the same shared tap-pop behavior. Other IconButton usages keep their existing default feedback unless explicitly opted in. The accepted Theme toggle geometry/colors and the newer 64px/10px compact entry-row spacing remain unchanged.

No viewport/runtime, Today/Hero/Guide/Food Log structure, broader theme/material/modal work, Brain/domain/Firebase/billing/auth behavior, dependency, lockfile, generated output, or native architecture is changed.

## 2026-10-02 synchronized navigation chrome + entry spacing corrective

This focused Preview corrective updates only the shared primary navigation chrome and canonical compact entry spacing.

The center Plus now rotates clockwise from 0° to +90° when Food is entered and holds at +90° for the entire time Food is active. Leaving Food rotates the same glyph counter-clockwise from +90° back to 0°. The Plus circle remains stationary. The earlier +45° state is superseded because it visually turned the Plus into an X.

The Bottom Nav compact scale is now 0.80 instead of 0.90. Its 18px resting gap, 36px bottom-bounce guard, whole-nav scaling model, immediate route navigation and grow-on-interaction behavior remain unchanged.

The shared primary authenticated Top Nav now consumes the exact same `navShrunken` scroll state as the Bottom Nav. Downward scrolling past the existing threshold hides the 58px toolbar while preserving the device safe-area/status-bar region. Bottom-edge elastic rebound preserves the hidden/compact state. Intentional upward scrolling away from the bottom, returning near the top, or interacting with Bottom Nav restores both chrome regions together. Deep-page Back/title headers and the always-visible Close Preview control are unchanged.

Canonical compact entry rows retain the approved divided-list structure but gain more internal breathing room: minimum height increases from 58px to 64px and vertical padding from 7px to 10px. No card gaps are introduced between Today Food Log rows.

No viewport/runtime, Theme toggle geometry/color, Hero/Guide/Food Log structure, broader theme/material/modal work, Brain/domain/Firebase/billing/auth behavior, or native architecture is changed.

## 2026-10-02 Plus hold-state + toggle border-box corrective

This corrective supersedes the temporary Plus pulse behavior and the previous absolute-positioned Theme toggle thumb geometry.

The center Plus now follows one persistent route-state animation: tapping Plus while outside Food rotates the glyph clockwise from 0° to +45° and holds at +45° for the entire time Food is active. Navigating away from Food rotates the same glyph counter-clockwise from +45° back to 0° and holds there. The Plus circle itself never rotates. Reduced-motion mode snaps to the same route-correct 45°/0° state rather than forcing the glyph back to 0°.

The Theme toggle keeps the exact approved visual design, 54×32 track, 28×28 thumb, neutral track/thumb treatment, warm-gold Light icon and calm-indigo Dark icon. Geometry is now based on the actual border box instead of absolute 2px offsets: the 1px track border plus 1px internal gap creates an exact visible 2px inset on every outer edge, and the thumb travels only across the remaining 22px internal distance. This removes the asymmetric right/bottom spacing visible in the deployed build.

The previously accepted 36px Bottom Nav bottom-bounce guard, 0.90 shrink scale, 18px resting gap, whole-nav press/grow behavior and immediate route navigation remain unchanged. No viewport/runtime, Today/Hero/Guide/Food Log, broader theme/material/modal, Brain/domain/Firebase/billing/auth, or native work is included.

## 2026-10-02 Bottom Nav rebound + Theme toggle corrective

This isolated Preview corrective addresses only two shared interaction/geometry issues after the global installed-PWA viewport blocker was closed.

Bottom Nav scroll compaction now distinguishes ordinary upward scrolling from the elastic rebound that occurs at the bottom edge on iOS/PWA. The nav still shrinks while scrolling down and restores near the top, on a Bottom Nav interaction, or when the user intentionally scrolls upward away from the bottom. While the scroll position remains inside a 36px bottom-edge guard zone, rebound deltas preserve the current nav state instead of immediately expanding it.

The Light/Dark toggle keeps the approved compact 54×32 track and 28px thumb, but its geometry is now explicit: the thumb has a 2px vertical inset and symmetrical 2px left/right resting inset. The design itself is unchanged. Only the glyph presentation gains semantic color: the Light sun uses the existing warm gold family and the Dark moon uses the existing calm indigo family.

No viewport/runtime ownership, Preview Bottom Nav 18px resting gap, 0.90 shrink scale, Plus ±45° pulse, route timing, Today/Hero/Guide/Food Log structure, broader Dark-theme treatment, material system, modal/composer work, Brain/domain/Firebase/billing/auth behavior, or native architecture is changed.

## 2026-10-02 installed-PWA viewport resolution — runtime accepted

The global standalone viewport defect that blocked further UI review is resolved for the reproduced iOS installed-PWA environment.

The decisive evidence was the browser-versus-standalone comparison: normal mobile browser rendering already filled its usable content viewport, while the installed iOS PWA ended early by approximately one top-safe-area height. Earlier CSS-only attempts (`vh/dvh`, WebKit fill behavior, then a single fixed root) did not address that runtime discrepancy.

The accepted corrective is commit `77c66fcb39bf5aacd3942b50406677e57f6d5fe8` (`fix: correct iOS standalone viewport height`). A shared web runtime mounted above the Production/Preview split now detects installed iOS standalone mode, resolves the application height from the largest reliable current viewport/screen signal, rechecks during launch/resume/orientation settling, and activates a narrowly scoped root-height contract in `+html.tsx`. The default browser path remains unchanged, and the shared/native implementation is a no-op.

Real-device post-deployment screenshots supplied on 2026-10-02 show both Production and Modernization Preview filling the standalone display to the bottom with the previous exposed strip gone. This closes the reproduced viewport blocker and allows work to proceed to the remaining critical UI issues.

Protected conclusions for future work:

- Do not reintroduce a Preview-specific viewport-height workaround.
- Do not compensate with Bottom Nav spacing, Today padding, Quick Log clearance, or screen-specific safe-area hacks.
- Do not replace the scoped runtime with generic `100vh`/`100dvh` ownership.
- Preserve the root-level instrumentation and standalone source contracts so future browser/OS regressions can be diagnosed before layout code is changed.
- Historical 2026-10-01 viewport entries below are retained as implementation history; their earlier "fixed" wording records the state believed at those checkpoints and is superseded by this accepted 2026-10-02 resolution.

## 2026-10-01 Preview polish + production PWA viewport corrective

The current corrective keeps the approved Light theme and Today structure while addressing the remaining deployed-review issues.

The global web/PWA height bug is fixed outside Modernization Preview. `+html.tsx` remains the single fixed viewport owner; `tokens.css`, `globals.css`, and the production authenticated shell now fill that parent instead of independently calculating `100vh/100dvh`. A shared production layout test guards the one-owner model.

Preview navigation is refined without changing its architecture: the floating nav sits slightly higher, all destinations use the same grow-on-press feedback, and the Plus glyph now rests at 0° while pulsing +45° on entry to Food and -45° on exit before returning to 0°. The Light/Dark toggle is restored to the previously accepted 54×32 track with a 28px thumb and 2px resting edge clearance.

Dark appearance is tuned separately from Light with a deeper canvas, smaller surface deltas, dimmer borders and weaker shadows. The shared semantic material keeps bright colors dominant: irregular dark clouds are shallower and a same-base specular band creates a sharper glossy finish without mixing toward white.

Food Details and confirmation dialogs remain separately reviewable; this quick corrective does not change them. Card-style RecordList entries now use a slightly roomier 10px shared gap, while divided pagination retains its existing spacing.

No Brain/domain/Firebase/billing/data behavior is changed.

## 2026-10-01 Dark hierarchy + fixed-root PWA corrective

The newest PWA review exposed two remaining structural issues. First, Bottom Nav tap restoration was sequenced before route navigation, which made a shrunken nav visibly wait before switching screens. Bottom Nav motion is now owned above the routed screens so the shared scale and Plus rotation values survive primary-route remounts. Taps dispatch navigation immediately while the nav grows in parallel.

Second, the global PWA viewport fix had too many competing height owners. The web root now uses one fixed viewport owner (`#root { position: fixed; inset: 0; }`) while `html/body` only provide the containing surface and disable outer-page overscroll. The previous `100vh`, `100dvh`, and WebKit fill fallbacks are removed.

Dark appearance was also rebalanced independently from Light: canvas/cards/nav/borders now use smaller tonal steps, shadows are significantly reduced, and the Hero atmosphere is quieter. The shared color-material system now darkens from the bright base only; cloud layers never mix toward white and remain shallow enough to preserve vivid Accent/semantic colors.

Light appearance and the already-approved Today structure remain unchanged.

## 2026-10-01 Today final-polish + global PWA viewport corrective

The latest review keeps the approved Light-theme composition and focuses on the remaining polish. Accent, positive and destructive action families are brightened while remaining calm/non-neon, and Eaten is separated into a bright aqua semantic family. Food Log header ownership is corrected to Accent.

The material foundation now creates deterministic per-instance cloud layouts instead of one repeated cloud template. Each fill gets broad same-hue tonal clouds with different positions, sizes, aspect ratios and opacities. Dark mode uses shallower highlight mixing and lower cloud strength so colored fills stay rich without turning white. Dark nutrient tracks are now deep family-specific tones, and Dark Hero corner atmospheres are reduced to faint green/blue washes.

Bottom Nav uses the same 90% whole-nav shrink behavior, but now sits slightly higher and uses a 270ms eased tap restoration. When a user taps a shrunken destination, route navigation waits for the grow transition so the nav no longer appears to jump. The Light/Dark control is restored as a real compact sliding toggle with a neutral track/thumb treatment.

Guide expansion is made visibly functional on Today by restoring the supporting guidance rows and keeping one shared header press target. At the global web layer, `+html.tsx` now gives the Expo root explicit dynamic viewport ownership with `100dvh` and WebKit fallback behavior; PreviewRoot simply fills that parent.

No Firebase, billing, Brain/domain logic, native migration or real-user data behavior is changed.

## 2026-10-01 Today cloudy-material + navigation/food corrective

The latest PWA review confirms the simplified wrapper direction and narrows the remaining visual/interaction work. The shared material system no longer uses visible dot grain. `MaterialFill` now builds broad same-hue cloudy tonal washes and `MaterialRingGraphic` uses broad radial light/deep cloud overlays over the semantic arc gradient. Accent families were modestly brightened while keeping them calm/non-neon.

The Hero keeps normal React Native wrapper geometry. Its shadow was softened again and the carousel was simplified to one exact page-width owner with native paging, directional locking, nested horizontal scrolling, and dedicated internal shadow clearance. This removes the competing page-gap/snap-distance math that prevented reliable access to the Weight page and clipped the rounded Hero shadow.

Bottom Nav now shrinks by uniformly scaling the entire nav to 90% instead of changing only height. It remains full-width at rest, uses the minimal PWA bottom offset, preserves native safe-area protection, expands on reverse scroll/near-top/tap, and keeps all internal proportions intact. The Plus circle is static while only the Plus glyph rotates to 45° when Food becomes active, holds that position, and returns only when leaving Food.

Today Food Log now consumes the shared divider-row presentation instead of individual row cards. Nutrition details reuse `InlineNutritionMetrics` so calories/protein/carbs/fats keep their semantic colors. The destructive row action is reduced to 30px and uses the shared Minus icon. Top Nav order is Notifications then Theme, and ThemeToggle is now a quiet neutral 40px control without the prior yellow highlighted thumb.

This remains isolated Modernization Preview work. No production authenticated screen migration, Firebase/store mutation, billing, Brain/domain behavior, native migration or real-user data handling changes are included.

## 2026-10-01 Today shared-material + compact-nav corrective

Deployed review identified that the remaining odd geometry came from retaining a second SVG surface layer even after the crest/cradle shapes were retired. The corrective removes Today surface SVG ownership entirely. Home Hero and Bottom Nav are now ordinary React Native wrappers; the Hero owns only two broad corner gradients (Accent upper-left, blue lower-right) and the rounded outer wrapper owns the shadow. Carousel pages reserve explicit shadow clearance and a larger inter-page gap so neighboring Hero shadows cannot visually attach.

A shared color-material system now owns strong semantic and Accent fills. `foundation/material.ts` derives highlight/base/deep tones; `MaterialFill` applies restrained tonal depth plus fine grain; `MaterialRingGraphic` applies the same language to ring strokes. Selected tabs/filters, authenticated primary/circular actions, Plus, nutrient rings, metric bars and Weight progress consume these shared owners instead of maintaining unrelated flat fills.

Bottom Nav no longer has any moving highlighter. Standard active destinations change only icon/label color to Accent. Add is a transparent Plus glyph inside a separate material-filled Accent circle and gets a short rotate-and-return interaction. The floating nav is more compact by default and animates from 68px to 56px when scroll direction moves deeper into content; reverse scrolling or returning near the top restores 68px.

Guide highlight backgrounds now use explicit theme-neutral surface roles rather than the green-tinted general soft surfaces. PreviewRoot also binds itself to the live window height so installed PWA rendering fills the usable viewport and removes the observed unused bottom strip.

This remains isolated Modernization Preview work only. Production authenticated UI, Firebase/stores, billing, Brain/domain logic and real-user data are unchanged.

## 2026-10-01 Today geometry simplification + carousel corrective

Deployed review supersedes the temporary custom Hero crest and Bottom Nav cradle. Today now uses a normal rounded shared Hero wrapper with the existing mint/blue color language and stronger layered tonal texture inside it; the shadow is owned by a separate rounded outer frame so it cannot form pointed vector-edge artifacts. The Bottom Nav is now one ordinary floating pill with one consistent rounded moving highlighter across every destination, including the center Add item; Add remains larger but is no longer raised into a notch.

The two-page Nutrients/Weight carousel no longer uses the manual PanResponder/paging combination that visually attached the incoming card to the outgoing card. Pages now have an explicit shared gap and snap on a page-plus-gap interval, so each Hero remains visually independent during a swipe.

Authenticated Accent presentation is refreshed (Forest now uses `#3F8A73` as its light-mode base) and shared selected segmented/filter surfaces use a reusable subtle vertical tonal gradient plus top sheen rather than a completely flat fill. Guide recommendation and glyph backgrounds now come only from theme-neutral surface roles; Accent remains limited to the Guide icon/semantic emphasis.

The previously generated notched Hero/Bottom Nav SVG geometry is retired and must not be restored unless explicitly re-approved. Locked custom icon artwork remains unchanged. This is still isolated Modernization Preview work with no production authenticated/domain/data migration.

## 2026-10-01 Today conformance refinement

The approved Today construction now continues directly on `main` as one consolidated implementation batch. The shared Top Nav uses a compact pill ThemeToggle instead of the generic circular framed icon control. The floating Bottom Nav keeps the locked deep cradle, but the moving active layer now aligns behind the raised Add action as a visibly larger circle and remains a restrained glassy pill behind standard destinations.

Guide and Food Log now use a reusable quiet-section surface rather than either a heavy card or complete transparency. Food Details remains a large centered floating modal and Delete remains a compact centered confirmation; the shared modal shell now owns stronger variant-specific scrims, borderless elevated panels, and size/radius differences while preserving common dismissal/accessibility behavior. Food Details uses the locked metric icon/color family and clearer Serving/Category/Logged rows.

This remains isolated Modernization Preview work only. Production authenticated UI, Firebase/stores, billing, Brain/domain logic, native migration, and real-user data remain unchanged. Runtime browser/PWA/native visual review is still required before Today is visually accepted.

## 2026-10-01 Today locked-visual construction pass

The Today Preview now consumes the explicitly approved 2026-10-01 visual-source locks instead of the temporary Lucide/flat-surface placeholders. The locked Today/Home, History, Add, Insights, More, Guide, Eaten, Food, Calories, Burned, Protein, Carbs and Fats silhouettes are stored as repository SVG assets and implemented as lightweight React Native SVG components through the existing semantic icon registry.

Today HeroCard now owns the approved soft top-center crest and a code-controlled luminous surface treatment; the Nutrients composition uses the approved brighter green/orange/coral/blue/gold mockup palette, icon-centered macro rings, Apple Eaten and Flame Burned treatments, and the same outer Hero geometry for Nutrients and Weight. The Hero carousel retains two pages and adds browser pointer-drag support alongside touch paging.

The floating Bottom Nav now owns the approved deep symmetric center cradle through shared vector geometry. The larger Add control floats over that cradle, while the existing moving active layer remains separate and can morph between destination pill and center circle. Light/dark surface color, gradients, highlight, translucency and shadow remain code-controlled rather than baked into raster artwork.

Today Guide uses the locked bulb header icon and compact approved highlighted recommendation state; Today Food Log uses the canonical compact food-row variant and a shared trash-action variant. These changes remain isolated to the Modernization Preview architecture and do not migrate production authenticated UI, Firebase/stores, billing, Brain/domain logic or real-user data.

The durable visual lock is recorded in `docs/architecture/modernization-preview-today-visual-lock.md`. Browser/PWA/native runtime screenshot review is still required before this Today state is considered visually accepted.

## 2026-09-30 Today mockup + interaction correction

The Today Preview now follows the approved mockup structure rather than the short-lived explicit-control interpretation: a swipeable Nutrients/Weight Hero carousel, shared two-dot position indicator, persistent Guide, and persistent Food Log. Home tabs/date/range controls and the Weight Log are intentionally absent. Home Hero/Guide/Food Log shells are neutral and outline-free; item-count pills default neutral while section-header icons may use the selected Accent.

The Bottom Nav uses one persistent neutral animated selection surface. Its pill geometry slides between standard destinations and morphs to a 58px circle around the 48px Accent Plus button; destination labels/icons stay neutral and press feedback uses restrained spring growth. Admin exposes three isolated Preview entry buttons — Login, Onboarding and Main — without changing production authentication or business logic.



Stage A establishes the isolated Modernization Preview foundation required by the fitmacros UI/UX Modernization Masterplan v1.4. It is a **Preview-only source implementation**. It does not restyle production authenticated screens and it does not close any production migration, native-device, provider, store, billing, Firebase, Brain, or release-readiness gate.

The Preview is launched from Admin and enters a separate `/modernization` Expo Router route group. Its runtime intentionally bypasses the production authenticated theme, auth-session, web bootstrap, and native platform bootstrap providers. The only production-facing product change is the narrow Admin launcher and root route-boundary wiring needed to enter/exit the isolated Preview.

## 2026-09-29 Home structure-first corrective

This checkpoint supersedes the temporary Home carousel simplification as the current Preview structure. Home now exposes one explicit `Nutrients | Weight` shared segmented control. Nutrients uses the shared fixed 44px Date Navigator; Weight uses the same control family for the five equal `1W / 1M / 3M / 6M / 1Y` ranges. Both modes consume the same Home-specific HeroCard footprint (286px compact / 320px wide) so switching mode cannot resize the outer Hero structure. The larger generic Preview HeroCard contract remains untouched for unrelated screens.

`AuthenticatedScreenShell` and `AuthenticatedTopNav` now consume the same responsive authenticated gutter tokens (16px compact / 24px wide) inside the existing 960px workspace. Top Nav again owns global Search + Bell; More owns appearance/settings rather than a second product-search surface. Guide keeps the shared title + CountPill + far-right disclosure structure and retains the primary recommendation while collapsed. Home Food Log and Weight Log use the same borderless expandable section shell and canonical record-row family; Weight continues through the existing Preview Weight Check-In overlay instead of adding a new workflow.

The floating Bottom Nav keeps its existing overall shell, current icons and centered Accent `+`. This pass adds only a low-weight translucent active pointer behind non-center destinations and derives content clearance from shared nav/safe-area geometry. Notched/cradled geometry, custom icon artwork, advanced motion, decorative effects and dark-theme fine tuning remain explicitly deferred until Home structure is approved. Production authenticated UI, stores, Firebase, billing, Brain/domain logic and real-user data remain untouched.

## 2026-09-28 Home deployed-review interaction/detail corrective

The deployed Home review identified remaining shared-layer mismatches after the first conformance pass. Search now stays inside the Top Nav visual system instead of presenting a raised result window: the search field is pill-shaped, the external close control is vertically centered with deliberate spacing, result titles use regular weight, rows remain neutral with no default highlighted result, and the result surface flows directly from the Top Nav.

Shared `SegmentedControl` owns the moving selection pill while `RangeSelector` treats Calendar as a literal sixth equal slot. `DateNavigator` uses the same six-slot geometry: a neutral date arena spans the first five slots and Calendar occupies the sixth slot at the same control height/shape. Calendar triggers are presentation-only controls; the shared `DatePickerLauncher` opens its compact single-date/range calendar through the canonical modal-window portal, so popup content never participates in or resizes the fixed control tree.

Weight Log rows follow the same canonical logged-entry shell as Food: shared visual slot, adjacent details and the shared confirmation-gated Minus action on the far right. `Log weight` is a separate flat, text-only, full-width pill. The neutral Light appearance, invariant authenticated shell, responsive canonical HeroCard geometry, title-adjacent CountPills, collapsed Guide highlight and semantic logged-food metric row remain intact.

## 2026-09-28 Home shared-contract corrective

The Home Preview treats the approved Home mockups as shared-component contracts rather than screen-local styling hints. Light appearance uses neutral canvas/surface roles while Forest/Indigo/Burgundy remain accents only. `AuthenticatedScreenShell` owns responsive workspace/gutters; `HeroCard` owns one responsive geometry contract per breakpoint; the existing page-tab height remains unchanged; Nutrients date navigation and Weight quick ranges share one fixed-height rounded date/range-control family with a canonical Calendar trigger.

Shared Search keeps a constant 1px focus border that changes to Accent, shows no results for an empty query, uses framed circular close/clear controls, and uses a web 16px interactive-input font to prevent iOS Safari focus zoom without enlarging general typography. Expandable headers place a compact count pill beside the title; Guide preserves its primary bulb-highlight while collapsed. Logged-food rows now keep time/category on line two and all four nutrition metrics on line three using the locked semantic metric colors. Weight Home uses the canonical HeroCard with balanced summary KPIs, x/y chart labels, a bottom legend, thin Actual/Projected point lines, a thin dashed Target line, five-at-a-time Weight Log review, and a separate `Log weight` pill action.

Normal Preview composers/details use the shared centered modal-window family with the same header/X/footer geometry and backdrop/Escape/native-back dismissal. The retired Preview bottom-sheet implementation is no longer part of the shared inventory. Date and date-range selection use the shared compact calendar modal so fitmacros controls the presentation consistently across web/PWA/native Preview targets. These changes remain Preview-only; runtime visual approval on browser/PWA and native devices is still open.

## Runtime isolation contract

Preview code lives under `src/modernization-preview/**` with only narrow Expo Router entry adapters under `src/app/(modernization-preview)/**`.

The Preview must not import or execute:

- production stores;
- Firebase or React Native Firebase;
- production authentication/session logic;
- RevenueCat/Paddle/billing runtime;
- production Brain/core-engine calculations;
- production food/history/profile mutation paths;
- Recharts.

`src/app/_layout.tsx` detects the `(modernization-preview)` route group before production providers are mounted. Preview keeps only platform-safe interaction and safe-area roots shared with the rest of the Expo application.

The Preview owns its own reducer/context state. All simulated login, onboarding, food logs, weight check-ins, template enable/disable/delete, multi-occurrence Auto-Log configuration, profile edits, Simulator edits, theme/accent changes, fixture selection, overlays and feedback are local in-memory state. Relaunching the Preview intentionally starts again at Preview Login and recreates deterministic fixture state.

## Implemented Stage A architecture

### Foundation

`src/modernization-preview/foundation/**` defines the modernization-specific preview foundation without changing production tokens:

- approved public-derived light palette;
- authenticated Light/Dark/System appearance mapping;
- Forest, Indigo and Burgundy authenticated accent families;
- locked Calories/Eaten/Burned, Protein, Carbs and Fats semantic colors;
- shared spacing, radius, control-size, typography and elevation roles;
- canonical Lucide React Native semantic icon registry.

The current calm success/warning/error/info values are **Preview candidates** and must still receive runtime visual/contrast review before any production promotion. Metric and accent hue identities remain fixed by the masterplan.

Dark mode preserves the locked Accent family for filled controls (`Base` / `Hover` / `Pressed`) while using contrast-tuned, same-hue Accent foreground/surface presentation for icons, text, chart lines and quiet tinted surfaces. This keeps the locked color identity intact without forcing the light-theme Soft token onto dark surfaces. The contrast-tuned values remain Preview-foundation presentation values until browser/native visual and accessibility review is complete.

### Structural primitives and shells

The Preview now has shared foundations for:

- `Button` / `IconButton` and form controls;
- `SurfaceCard`, `HeroCard`, `SectionCard`;
- `SegmentedControl`, `QuickFilterRow`, `RangeSelector`, `DateNavigator`, `SearchField`;
- `RecordRowShell` plus food/weight domain row wrappers;
- `ExpandableSection` / `GuideSection`;
- `ModalWindowShell`, `ModalComposerShell`, `ComposerLayout`, `AnchoredPopover`, `CameraCaptureShell`;
- `AppStateView`, toast/feedback primitives;
- `AuthLoginShell`, `AuthenticatedScreenShell`, `AuthenticatedTopNav`, `FloatingBottomNav`, `DeepPageShell`;
- always-visible `Close Preview` infrastructure.

Normal centered Preview dialogs/composers render through the shared React Native `Modal` portal so they are independent of fixed-height trigger/layout trees. Preview Escape/native-back/backdrop dismissal remains centralized; camera stays purpose-specific.

### Preview navigation and flow

The current Preview flow is:

`Admin -> Modernization -> Preview Login -> Preview Onboarding -> Authenticated Preview`

Preview Login simulates Google, Facebook and Magic Email only; it creates no account/session and validates no credentials.

Preview Onboarding reproduces the verified production sequence:

`name -> gender -> dateOfBirth -> heightCm -> currentWeightKg -> targetWeightKg -> goal -> activityLevel -> personalizing -> recommendedPlan -> savingPlan -> welcome`

Temporary onboarding values are used to seed later Preview profile/simulator state. The Preview mirrors the current production required-step validation messages and the existing weight-driven goal inference rule (0.5 kg threshold) without importing production stores or onboarding services.

Authenticated Preview navigation implements the canonical Home / History / center + Food / Insights / More topology. Deep destinations use Preview-owned history and the shared `DeepPageShell` rather than the authenticated Top/Bottom navigation.

The Top Navigation uses neutral Search and Bell icons and an in-place Preview search index for screens/features/settings/content only. It does not search the food database. Keyboard-capable platforms support Arrow Up/Down result movement, Enter activation and Escape dismissal. The floating Bottom Navigation uses neutral inactive destinations, Accent active destination styling, and an always Accent-filled center Plus. Preview-owned overlays support Escape on web and native hardware-back dismissal; deep pages also handle native back through the shared shell.

### Deterministic fixtures and simulated future capability

The local Preview model is intentionally able to demonstrate approved future behavior even where production migration is deferred. It includes:

- category-neutral food templates with category selected on individual log events;
- multiple Auto-Log occurrences for one template;
- explicit timestamped weight check-ins;
- simulated Voice/Photo/Barcode handoff into the shared Manual form;
- dummy authenticated global-search index;
- dummy Brain-owned-looking Insights outputs that are clearly Preview fixture data rather than production Brain calculations;
- temporary theme/accent state;
- fixture scenarios for baseline Free, Premium/trial, empty/new user, rich history, sparse weight, Auto-Log configured, async/error/quota, theme/accent review, and destructive/confirmation review.

These simulations do **not** implement the corresponding production domain migrations.


## Mockup-driven Preview composition completion — 27 September 2026

The Stage A implementation now goes beyond the initial foundation checkpoint. The approved v1.4 consumer mockup states have been recreated as real Preview UI compositions using the shared component inventory rather than embedded screenshots or screen-local visual forks. Coverage includes Home Nutrients/Weight, global search-active, Food Details, History review/Day Details/Adjustment/Add Food, the complete Food Quick Log/Photo/Barcode/Voice/Manual/Auto-Log/Manage experience, Insights, Simulator/Edit Scenario, Login, More, Profile and Go Premium. Unmocked More child pages inherit the same shared Foundation/DeepPageShell contracts.

The complete coverage/entry-point map is recorded in `docs/architecture/modernization-preview-mockup-coverage.md`. The Preview remains an implementation/reference environment, not a claim of pixel-level runtime acceptance: actual browser/PWA and native screenshot review is still required before visual approval.

The shared-system cleanup completed before final screen composition. Canonical domain-aware components now own Food workspace/Auto-Log, analytics rings/bars/Insights, Simulator, Profile/More/Premium and provider-auth presentation; screens consume those contracts instead of keeping equivalent local copies.

## Cross-platform chart foundation

Stage A introduces the modernization chart stack as pinned dependencies:

- `victory-native@42.0.1`;
- `@shopify/react-native-skia@2.12.0`;
- `lucide-react-native@0.577.0` for the canonical native/universal icon registry.

`TrendChartShell` and `ProjectionPathChart` provide the shared Preview chart contract. Screen compositions supply data/labels/series semantics; the shared chart layer does not calculate Brain, nutrition, weight or Simulator values.

For web/PWA, the `/modernization` route is intentionally client-bootstrapped. Expo static export evaluates route modules in Node, so the route does **not** statically import React Native Skia. After hydration it dynamically imports `LoadSkiaWeb`, initializes CanvasKit from `/canvaskit.wasm`, and only then dynamically imports the Skia-dependent Preview implementation from outside the Expo Router app directory. `scripts/setup-skia-web.mjs` prepares the locked CanvasKit WASM for dev and web export; it is no longer a package `postinstall` side effect.

Production web CSP now grants the narrow `script-src 'wasm-unsafe-eval'` capability required for CanvasKit WebAssembly compilation. The main application policy does **not** add general `'unsafe-eval'`; both `vercel.json` and `vercel.expo-preview.json` carry the same scoped allowance, and the Modernization Preview source validator guards it.

The dependency lock was reconciled and validated with an offline `npm install --package-lock-only --ignore-scripts --offline` replay. Actual CanvasKit/browser rendering still requires a dependency-installed runtime and remains a separate validation gate.

## Source validation completed in this implementation environment

PASS:

- `node scripts/validate-modernization-preview.mjs`;
- `node scripts/validate-expo-routing.mjs`;
- `node scripts/validate-brain-runtime-compatibility.mjs` — 31 canonical named scenarios;
- `node scripts/validate-expo-web-foundation.mjs --source-only`;
- package-lock offline package-lock-only reconciliation;
- syntax/transpile validation of changed/new TypeScript/TSX/JSX sources, including the Preview onboarding model and shell hardening;
- Node syntax checks for new/changed `.mjs` validation/build scripts.

These passes prove source contracts only.

## Validation still open

This implementation environment does not contain the repository dependency tree and cannot resolve npm registry DNS. Therefore the following are **not** claimed as passed here:

- dependency-backed `npm ci` installation;
- repository `npm run expo:typecheck` with the pinned local TypeScript/dependency graph;
- Preview reducer Vitest execution;
- Expo web dev/runtime rendering;
- CanvasKit WASM load/performance/responsive inspection in a browser;
- installed PWA validation;
- iOS/Android compile, simulator/device render and native back/safe-area/keyboard behavior;
- real keyboard/focus/screen-reader/accessibility QA;
- real camera/audio/provider/billing behavior (not used by Preview, but still separate production gates).

Run these gates in StackBlitz/Workflow 1 or the local Mac/native workflow once dependencies and target runtimes are available. Do not infer them from source validation.

## Production migration gaps remain deferred

Stage A does not close the masterplan's confirmed production gaps. The following remain Production Migration work:

- FG-01 food category ownership;
- FG-02 multi-occurrence Auto-Log;
- FG-03 user-facing weight check-in lifecycle;
- FG-04 production Voice Log capability;
- FG-05 authenticated global search;
- FG-06 canonical Brain Overall Progress Score/Progress Status contract;
- FG-07 post-Premium template Enabled/Disabled lifecycle;
- FG-08 Quick Log Recent entitlement/eligibility behavior;
- FG-09 cross-platform authenticated appearance persistence;
- FG-10 full production chart migration to Victory Native XL + React Native Skia.

The Preview may simulate these approved target behaviors only through temporary deterministic state. Production domain/store/server/provider ownership remains unchanged until the later explicitly approved migration phases.

## Next Stage A work

Subsequent Preview sessions should compose and visually correct the approved screen states against the shared foundation rather than create replacement foundations. Priority is screen-by-screen mockup fidelity and interaction review while keeping shared components canonical. Production authenticated migration must not begin until the complete Preview has been reviewed and explicitly approved.

## Preview auth-boundary navigation corrective — 27 September 2026

The Modernization Preview remains a shell-only deterministic runtime. Browser entry from authenticated Admin now uses a full-document navigation to `/modernization` instead of an in-app Expo Router transition. This prevents the root layout from removing `AuthSessionProvider` while the outgoing Admin tree is still mounted during the route transition, which previously triggered `useAuthSession must be used inside AuthSessionProvider` before the Preview could commit. The root layout also recognizes the direct browser `/modernization` pathname immediately, so production auth/theme/platform runtime is bypassed on Preview boot even before grouped route segments settle. Closing the Preview on web performs the reciprocal full-document navigation to `/admin`, allowing the normal production runtime to restart cleanly.

No Preview screen, fixture, shared component, icon, Firebase/store path, billing integration, Brain/domain logic, or production authenticated feature behavior changed in this corrective.


## Visual-conformance corrective — 2026-09-27

The first deployed Preview proved the isolated runtime and interaction architecture but did not conform closely enough to the approved modernization visual system. The corrective checkpoint re-establishes the masterplan as a hard implementation contract: appearance surfaces are neutral Light/Dark tokens, accent families are restricted to approved emphasis roles, canonical HeroCard and shell geometry are shared rather than content-sized, page tabs and quick filters use distinct fixed control contracts, and onboarding follows the production onboarding composition rather than a newly invented wizard. Auto-Log and Simulator remain freely inspectable inside Preview even when the dummy account is in a Free scenario; entitlement states may be simulated but may not prevent design review.
