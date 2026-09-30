## 2026-09-30 — Today mockup corrective checkpoint

- Today is again the approved two-state Hero carousel: Nutrients ↔ Weight, two neutral dots, no explicit Home tabs/date/range controls, and no Today Weight Log.
- Hero, Guide and Food Log main shells are neutral/outline-free. Count pills are neutral by default; Accent remains restricted to approved functional emphasis such as the center Plus fill, selected tabs elsewhere, and section-header icons.
- Bottom Nav labels/icons remain neutral. One persistent neutral highlighter slides between destinations, morphs pill ↔ 58px circle at Plus, and uses restrained spring press feedback. Plus remains Accent-filled and receives an active fill emphasis.
- Admin Modernization now exposes Login / Onboarding / Main buttons using the Plan Simulator button layout, each deep-linking into the isolated Preview phase.
- Notches, replacement icons and unrelated screen redesign remain deferred.

## 2026-09-29 — Home structure-first corrective checkpoint

- Replaced the temporary Home swipe-carousel ownership with the approved explicit shared `Nutrients | Weight` segmented control. Nutrients now owns the shared 44px Date Navigator; Weight owns the same-height five-segment `1W / 1M / 3M / 6M / 1Y` selector.
- Both Home modes consume a dedicated shared Home HeroCard footprint (286px compact / 320px wide), preserving equal outer geometry while leaving unrelated Preview HeroCards on their existing responsive contract.
- Guide remains the shared expandable section with title-adjacent CountPill, far-right disclosure action and persistent collapsed primary recommendation. Food Log and Weight Log now share the borderless expandable record-section system and existing canonical rows/actions.
- Authenticated shell gutters are centralized at 16px compact / 24px wide. Top Nav again owns global Search + Bell; More retains Theme/Accent settings without duplicate Search.
- Floating Bottom Nav keeps the current shell, icons and center `+`. Only the requested subtle translucent active-location pointer and geometry-derived safe-area/content clearance were added. Notch geometry, replacement icons, advanced motion, dark-theme fine tuning and other screen redesigns remain deferred.
- This remains an isolated Preview-only source checkpoint. Browser/PWA/native visual acceptance is still open, and production authenticated UI/domain/data behavior was not changed.

## 2026-09-28 — Login-shell runtime blocker corrective

The deployed shared-component convergence checkpoint exposed a blank-screen runtime regression before the Preview could render: `PublicSiteChrome` and `AuthLoginShell` referenced responsive `width` without owning it through `useWindowDimensions()`. The missing hooks are restored, and the Preview source validator now guards responsive width ownership across those shells plus `AuthenticatedTopNav`. This is a narrow Preview runtime corrective only; the underlying shared-component convergence work is preserved and production authenticated/domain/data paths remain untouched. Deployed browser/PWA confirmation is still required.

## 2026-09-28 — Shared-component convergence + More-route corrective

- Stabilized Home shared ownership before cross-screen alignment: calendar content now opens through the canonical React Native `Modal` portal instead of participating in the fixed-height Date Navigator/Range Selector tree, so opening a date picker cannot resize/corrupt the six-slot control.
- Canonical logged-entry removal now lives in `RecordRemoveAction` and uses Minus for Food, Weight and History logged-entry contexts. Confirmation remains mandatory and destructive semantics stay in the shared confirmation flow.
- Authenticated Preview buttons now take their flat/pill geometry and primary/secondary/destructive treatment from one shared `Button`; screen-local button radii/gradient/embossed fills were removed.
- Expanded Search is owned entirely by `AuthenticatedTopNav`: results span the full authenticated working-space width, visually continue the Top Nav surface, and use the same border language without inheriting screen-content gutters. Normal/search header geometry remains fixed.
- The retired Preview bottom-sheet implementation was removed. Normal detail/composer experiences use the same modal-window/composer foundation; camera remains a purpose-specific full-screen interface.
- `AuthenticatedScreenShell`, shared layout maxima, `RecordRowShell`, `MoreSection`, modal/button primitives and removal actions are now used as the alignment owners across existing Preview screens. More routing already existed in the reducer/navigator; this checkpoint strengthens the More composition and adds explicit More -> deep page -> Back regression coverage.
- `src/modernization-preview/**` remains the single clean Preview source tree. Production authenticated UI, Firebase, billing, Brain/domain logic, production stores and real-user data remain unchanged. Browser/PWA/iOS/Android runtime and visual acceptance remain open.

## 2026-09-28 — Home shared-modal/calendar + canonical geometry corrective

- Default and active Search now reserve identical fixed Top Nav geometry so entering Search cannot lift the authenticated content; result expansion remains below that fixed header.
- All Preview `HeroCard` consumers now share one responsive height contract (300px compact / 380px wide), preventing Nutrients/Weight page jumps while allowing a larger desktop composition.
- Light structural surfaces were neutralized further; Forest is reserved for accents and selected/interactive states rather than tinting the application canvas and card hierarchy.
- Shared selection motion now uses a dedicated 70ms Reduce Motion-aware token. Mobile tab/range labels use true centered text metrics. Nutrients Calendar again receives the filled Accent selected treatment while its compact calendar is open.
- The old platform/browser picker bridge was removed in favor of one shared compact React Native calendar popup on the canonical modal-window shell for single-date and custom-range selection. This intentionally supersedes the earlier Preview-only native-picker requirement to support the approved cross-platform-consistency direction.
- Weight chart fixture series now genuinely differ by range and interpolate inside a stable Target-centered domain, making the existing Victory Native XL/Skia geometry transition visible without fading/remounting the chart.
- Food Details now serves as the richer food-information popup: photo, name/description, one-row semantic macro summary, default serving, category, logged time and retained AI/manual Details explanation. Weight Check-In shares the same popup architecture with X plus exactly `Cancel` / `Check-in`. Food rows use Minus for the confirmation-gated remove action.
- The modernization source remains isolated under the existing `src/modernization-preview/**` tree; production authenticated UI and product/domain/data paths remain unchanged. Browser/PWA/iOS/Android visual/runtime acceptance is still required.

## 2026-09-28 — Modernization Preview Light-theme energy + motion-discipline corrective

- Rebalanced the authenticated Preview Light appearance around a warm neutral canvas, crisp white Hero surfaces, quieter section surfaces, muted entry surfaces, clearer thin borders, and slightly stronger semantic metric presentation. Accent ownership remains unchanged; structural surfaces are still neutral.
- Strengthened visual hierarchy instead of adding decoration: HeroCards receive the strongest depth/border treatment, sections remain quieter, and logged entries use a contained muted surface so the page no longer reads as repeated white outline boxes.
- Tightened shared motion to 90ms fast feedback, 140ms modal/standard transitions, and 180ms chart interpolation. Expandable section bodies no longer fade/reflow; only the chevron moves. Tabs/ranges keep a very short moving indicator, while chart geometry retains the intentionally longer data transition. Reduce Motion remains authoritative.
- Canonical record pagination now reads `Show More` / `Show Less`.
- No new modernization source folder or duplicate implementation path was introduced. The existing `src/modernization-preview/**` remains the single isolated Preview owner for upcoming web/PWA and native-device testing.
- Production authenticated UI, Firebase, billing, Brain/domain logic, production stores and real-user data remain untouched.

## 2026-09-28 — Home responsive workspace + chart-axis corrective

- Top Nav and expanded Search now share the same 960px desktop working-space maximum as authenticated Home content; the chrome surface may span the viewport, but interactive navigation/search content no longer does.
- Nutrients Hero now presents Eaten on the left, Remaining in the center as the dominant ring/value, and Burned on the right with smaller side values. Desktop ring sizing scales responsively while mobile keeps the same structure.
- Shared segmented/range selection indicators move with a short Reduce Motion-aware timing instead of popping between states. Nutrients Date Navigator gains the requested thin inner-pill border, while the Calendar trigger no longer receives a large filled pill state.
- Canonical record pagination now uses `Load More` plus `Load Less` and still defaults to five rows.
- Weight Hero gains a larger desktop geometry, five visible Y-axis levels, and a Target-centered Y-domain so the Target line sits around the chart midpoint rather than the floor. Shared chart data can interpolate briefly when series values change; the chart/card is not faded or remounted.
- This remains isolated Preview work. Deployed browser/PWA/native visual acceptance and native date-picker confirmation remain separate gates.

## 2026-09-28 — Home professional-polish regression corrective

- Corrected the deployed motion regression by removing whole-content and geometry-changing animations from Home/shared structures. Expand/collapse and record cards no longer stretch text or card edges; restrained motion remains only where it communicates state without slowing the UI.
- Expanded Search no longer has a left close X. It dismisses on outside interaction, Escape/result activation, or authenticated-page scrolling, and internal Preview review controls no longer appear in product Search results.
- Logged entries without an actual photo use one muted Lucide Image placeholder; Load more is still compact but easier to see/tap; Delete confirmation uses a filled destructive action with production-like copy.
- Shared form composers now render as centered responsive popup modals across mobile/PWA/desktop instead of bottom sheets. Weight Hero period text is no longer a pill, internal spacing is rebalanced, and the chart/legend consume the fixed HeroCard space intentionally.
- Web calendar launching was rewritten to stay inside the originating user gesture and avoid deferred state/RAF picker suppression. Source wiring is corrected, but deployed browser/PWA calendar-open confirmation remains an acceptance gate.
- Production authenticated screens and domain/data systems remain untouched.

## 2026-09-28 — Modernization Preview Home motion-accessibility corrective

- Verified the uploaded Home interaction/motion checkpoint against the actual Preview implementation rather than replaying prior assumptions. The remaining shared gap was motion accessibility/polish, not the already-corrected Home structure.
- Added one Preview-only Reduce Motion-aware timing owner and applied it to shared tab/range indicators, Search state/result feedback, expandable sections, record-list transitions, confirmation dialogs, bottom-sheet settling, Home mode switching, and shared chart data refreshes.
- Search keyboard selection now receives the same soft pill feedback as hover/press without introducing a default selected result. Weight chart range/data changes now use a restrained shared fade instead of an abrupt swap.
- No production authenticated UI, production stores, Firebase, billing, Brain/domain calculations, or unrelated modernization screen composition was changed. Calendar visibility still requires deployed/browser/device confirmation before acceptance.

## 2026-09-28 — Home shared-entry and motion corrective

- Search is now a vertically centered Top Nav expansion with three neutral initial results, compact Show all, pill-shaped hover/press feedback, rounded integrated results, bounded internal scrolling and outside-tap dismissal.
- Logged Food and Weight records now consume one bordered record-card shell with a visual/photo slot, adjacent details, trailing delete action, five-at-a-time pagination and compact Load more. Logged-record deletion is confirmation-gated through a centered `Cancel` / `Delete` modal.
- Weight Home now exposes the selected range at the top of the fixed HeroCard, uses Current / Target / Progress KPIs with range-derived progress, and centers the legend in the remaining bottom space. Weight check-ins support Preview-local optional photo state.
- Shared motion is more alive but restrained: moving tab/range indicators remain gentle, while search, Home mode changes, expandable sections, record additions/removals/reflow, confirmation dialogs and shared press feedback now transition rather than jump.
- Semantic icon corrections are applied: Eaten uses Apple, Food/Meal Log uses Utensils, and the Guide bulb is larger and vertically centered. Production authenticated UI and data paths remain untouched. Runtime browser/device visual acceptance remains open.

## 2026-09-28 — Home deployed-review corrective

- Applied the full Home feedback set from deployed visual review rather than only the date controls. Search now reads as part of Top Nav: pill field, balanced circular close/clear controls, neutral regular-weight results, no default highlighted row and no floating-card result treatment.
- Shared page tabs now move one Accent selection pill gently between items. Weight range uses six equal logical slots with Calendar as the sixth selectable item; Nutrients mirrors the same geometry with a neutral five-slot date arena and equal-size Calendar slot.
- Web Calendar now uses the actual native HTML date input over the Calendar hit target and explicitly opens the browser picker on click. Native/date-range boundaries remain Preview-owned and do not reintroduce fitmacros date composers.
- Weight Log now uses a bordered left-side weight wrapper, adjacent supporting details, preserved delete action, five-at-a-time review and a flat full-width text-only Log weight pill. Light appearance is brighter while structural surfaces remain neutral.
- Runtime screenshot/device acceptance is still required; this checkpoint is source-complete only.

## 2026-09-28 — Modernization Preview Home conformance corrective

- Home shared contracts are corrected source-first: invariant authenticated shell width, centered bottom-nav `+`, brighter neutral Light appearance, empty-until-typed Search, 1px Accent focus treatment, framed Search close/clear controls, and web input sizing that avoids iOS focus zoom.
- Nutrients date navigation and Weight quick ranges now share the same fixed-height rounded pill family with integrated calendar actions and canonical chevrons; single-date/range selection uses platform-native picker boundaries instead of Preview composers.
- Shared expandable headers use small title-adjacent CountPills. Guide keeps its bulb-highlight visible when collapsed. Shared logged-food rows place Calories/Protein/Carbs/Fat together on line three with locked semantic colors.
- Weight Home keeps the same canonical HeroCard geometry as Nutrients, adds balanced KPIs, x/y chart labels, legend, thin Actual/Projected point lines and dashed Target, then shows five recent in-range Weight Log rows with Load more and a separate pill Log weight action.
- Generic composer close-X was removed from the shared bottom-sheet shell in favor of drag-handle dismissal plus existing appropriate backdrop/Escape/native-back behavior.
- Production modernization remains untouched; deployed visual/runtime acceptance is still pending.

## 2026-09-27 — Modernization Preview mockup-driven composition checkpoint

- Completed the approved v1.4 mockup-driven consumer compositions inside the isolated Modernization Preview rather than applying them to production authenticated screens.
- Completed the canonical shared-component inventory before final screen composition; Food, Insights, Simulator, Profile, More and Premium screens now consume the shared domain-aware components instead of maintaining equivalent screen-local implementations.
- Implemented/reviewable Preview states for Home Nutrients/Weight, search-active, Food Details, History review/Day Details/Adjustment/Add Food, complete Food Quick Log/Photo/Barcode/Voice/Manual/Auto-Log/Manage flows, Insights/Simulator/Edit Scenario, Login, More, Profile and Go Premium.
- Added shared chart point markers/grid treatment while retaining Victory Native XL + React Native Skia as the canonical Preview chart path.
- Added `docs/architecture/modernization-preview-mockup-coverage.md` to map each locked reference to its Preview entry point and interaction trigger.
- Production auth, Firebase, billing, Brain/domain calculation, production stores and authenticated production screens remain untouched by the mockup compositions.
- Source validation is not visual/device acceptance; browser/PWA CanvasKit rendering, screenshot comparison, iOS/Android builds/devices and accessibility QA remain open.

# fitmacros redesign status

## 2026-09-27 — Modernization Preview Stage A foundation source checkpoint

- Established the isolated `src/modernization-preview/**` runtime and `/modernization` route group required by UI/UX Modernization Masterplan v1.4. The Preview bypasses production auth/theme/platform bootstraps and uses deterministic in-memory state only.
- Added the narrow Admin Modernization launcher, always-visible `Close Preview`, simulated Login -> existing-sequence Onboarding -> authenticated Preview flow, canonical Top/Bottom/Deep-page shells, theme/accent/metric foundations, Lucide registry, shared cards/controls/rows/overlays/feedback, and Preview fixture/scenario architecture.
- Hardened Preview Onboarding against the verified current production sequence with matching required-step validation and weight-driven goal inference, while keeping all answers temporary. Added Arrow/Enter/Escape global-search behavior, shared web/native overlay dismissal, native deep-page Back handling, direct loading/empty/error primitive review, and the destructive/confirmation fixture.
- Added Victory Native XL + React Native Skia as the shared modernization chart foundation, including CanvasKit web setup/deferred Skia loading. This is the Preview chart implementation path; Recharts remains untouched in production until Production Migration.
- Source validators and existing routing/design-system/authenticated parity/Brain/web source regression gates pass. Dependency-backed type/test/build, browser/PWA CanvasKit rendering, native compile/device and accessibility evidence remain open and must not be inferred from source validation.
- Production authenticated screens, Firebase, production stores, billing, Brain/domain calculations, food/history/profile mutations and public-page visuals were not modernized by this checkpoint. FG-01 through FG-10 remain production migration work.

## 2026-07-08 — Camera status/quick-filter polish

## 2026-07-10 — AdSense runtime hardening, cleanup audit, and quick-filter width stabilization

- Added a centralized AdSense runtime guard so live web ads can be enabled only on `fitmacros.app` / `www.fitmacros.app`, never on localhost, WebContainer/StackBlitz, Vercel preview hosts, staging, or Capacitor native shells.
- Added `public/ads.txt`, per-placement slot environment keys, and a live-off default kill switch so the implementation can deploy safely before site approval.
- Kept display ads separate from rewarded/gamified ads, AdMob/native ads, Auto Ads, public-page ads, and restricted flows such as camera/scanner/composers/modals.
- Hardened QA placeholder controls so production hosts cannot use consent or premium bypass helpers.
- Removed the duplicate QA-environment helper in `GlobalFeedbackLayer` and stale AdSlot placeholder-layer code instead of adding another competing helper.
- Stabilized shared Quick Log / Meals inline filter labels by reserving semibold label width without restoring press-scale feedback or a moving fill.


- Camera status overlays now use the shared app-card radius for all states, including ready/estimating/result, so the camera composer shell, status bar, and scanner metric frames stay visually synchronized.
- Quick Log / Meals inline filters now avoid physical tap-scale feedback while keeping compact no-scroll spacing and bold accent active text, reducing the chance of mobile taps feeling blocked.
- Bottom nav active fill now carries the same subtle selected-state scale as the active tab while keeping immediate navigation and no animation-delay gate.

## 2026-07-08 — Scanner metric frame and quick-filter compactness

- Scanner result metrics now keep a seamless transparent cell treatment inside the shared status surface, using smaller colored L-corners on all four corners so the frame reads intentionally without adding mini-card backgrounds.
- Shared Quick Log and Meals inline text filters are compact again on mobile while preserving the approved active bold + accent selected state.

## 2026-07-08 — Protein icon correction

- The shared protein macro icon now uses Lucide `Ham` instead of `Beef` through `src/components/ui/appIcons.js`, so onboarding plan summaries and scanner result metric cells inherit the same meat-shaped protein glyph without per-screen overrides.

## 2026-07-08 — Camera control alignment correction

- Camera cancel/X now keeps its approved size while using a camera-only circular control surface so it visually belongs with flash, zoom, flip/switch, and check without changing global close buttons.
- Flash and flip/switch are edge-anchored outside the centered zoom selector, preventing zoom option text width from shifting side controls or the centered capture button.
- Camera zoom now uses a non-blocking moving selected fill with the same motion token family as Insights range filters and bottom navigation.
- Scanner result metric cells no longer have separate card backgrounds or rounded mini-card bodies; they sit inside the same neutral status surface and use smaller L-corners on all four corners.

## 2026-07-08 — Camera control placement correction

- Corrected the shared camera shell so flash, zoom, and flip/switch sit together above the bottom controls, while capture stays centered at the bottom between lower-left X and lower-right check.
- Moved X/check onto the same shared camera-control opacity behavior as flash, zoom, and flip, while hiding X/check and the handlebar during active scan estimation/lookup so users cannot interrupt processing.
- Raised the camera status area back near the accent handlebar and merged scanner result metrics into the same neutral status surface with seamless L-corner Calorie/Protein/Carbs/Fat cards.
- Moved the barcode manual input above the lower action buttons so it no longer competes with the bottom camera controls.

## 2026-07-08 — Shared camera shell correction and quick-filter spacing repair

- Shared camera composers now use a full-camera surface across scanner and image-capture flows, with the capture button centered and camera utility/decision controls arranged inside the camera view.
- Scanner summaries now use colored L-corner macro cards so meal/barcode results read as fitmacros data instead of plain solid blocks.
- Quick Log and Meals text filters keep active bold accent styling without the oversized spacing caused by hidden width reservation.
- Bottom composer nav-hidden state is now reference-counted to prevent the bottom nav from staying hidden after scanner-to-log composer transitions.

# 2026-07-08 — Scanner composer result layout, tooltip alignment, and Premium Wiki limits

- Clicked chart metric value popovers now center their label and value in the shared `ValueInfoPopover` path, matching the Insights mini-card popup shown from chart footer metrics without creating a separate screen-specific tooltip system.
- Scanner composers hide the visible title row through the shared `CameraComposerView` while preserving accessible dialog labels, giving Meal Scan and Barcode Scan more camera preview space across desktop web, mobile web, iOS, and Android WebViews.
- Scanner result summaries now split the detected item name into its own status row and render calories, protein, carbs, and fat as four compact square cards in one row.
- Meal Scan and Barcode Scan retake flows now restart the camera/scanner stream immediately after failed results instead of leaving users on a frozen frame that requires manual refresh or composer reopen.
- Quick Log and Meals inline text filters now make the active filter semibold while reserving the semibold label width so the active state is clearer without horizontal jump.
- Billing Wiki content now includes a Premium Gating & Free Limits section plus Scanner Usage Limits so premium locks, free ranges, template limits, and scanner quotas are documented in the app.

# fitmacros redesign status

## 2026-07-07 — Menu row feedback, anchored flip gap, and Wiki outside close

- ActionMenu rows no longer use physical tap-scale feedback. They remain real menu items with hover, focus, and subtle active background feedback, but the menu body no longer moves under the finger/cursor like an IconButton.
- ActionMenu placement still preserves the approved full-fit rule: below when the full menu fits below, above when it fits above but not below, and scroll only when neither side fits. The natural-height measurement now prefers the rendered list scroll height so top-flipped menus keep the standard trigger gap instead of using an overestimated panel height.
- Range quick-filter premium locks use the premium token rather than inheriting range button text color, so locked 1M/3M/6M/1Y/custom controls stay visually premium in light/dark themes and across accent choices.
- Expanded Wiki navigation now closes from outside pointer/touch interactions while preserving inside-panel taps, internal nav scrolling, and existing section selection behavior.
- Safe cleanup audit found no generated artifacts or verified orphan baseline files to delete, so cleanup was limited to touched shared code and documentation guardrails rather than broad risky refactors.

# 2026-07-07 — Accent controls, full-fit menus, and Wiki nav correction

- Primary accent buttons and primary IconButtons now use shared hover/pressed accent-gradient tokens (`--primary-button-background-hover` and `--primary-button-background-pressed`) so accent controls darken smoothly on interaction across web and native WebViews.
- Connected ActionMenu triggers keep the shared IconButton transform transition, so Quick Add remains a primary IconButton variant with the same press/release feel instead of using a separate transition path.
- ActionMenu placement restores the approved full-fit priority: below when the whole menu fits below, above when it fits above but not below, and internal scrolling only when neither side can fit the natural menu height.
- Wiki navigation rows and the collapsed rail use `noPressEffect`, keeping the documentation navigator selection-only instead of physically scaling; Wiki search keeps full sibling section links visible for matched articles and only moves the highlighted section to the first match.

# 2026-07-07 — Shared tap/menu interaction correction

- Added development-rule guardrails requiring code-based diagnosis/no guessing and cross-platform implementations for desktop web, mobile web, iOS, and Android.
- `TapFeedbackButton` now omits internal pointer/keyboard feedback handlers when `noPressEffect` is active, preserving click/toggle behavior for static high-level headers and range filters without hidden press feedback.
- Quick Log now uses the plural placeholder “Search foods”.
- Quick Log/Meals inline text filters use shared tap feedback again as real quick controls, while active text remains accent-colored with no background pill, moving fill, or active font-weight layout shift.
- Range filters keep the bottom-nav-style moving accent fill behind the buttons, with the indicator staying `pointer-events: none` and no internal press-feedback path.
- `ActionMenu` now measures a stable trigger wrapper, prefers below placement when there is usable room, clamps to the viewport, and only flips above when below space is not usable.
- `MoreOverlay` now measures a stable top-nav trigger anchor instead of the transformed IconButton, preventing the visible left/right settle after opening.
- Compact IconButton press scale is now `--motion-scale-icon-tap-feedback: 1.14`, and connected-menu X icons no longer have menu-specific size/scale overrides.

# 2026-07-06 — Corrective motion scope and menu stability repair

- removed press scaling from high-level expandable headers such as Today analysis, Insights smart guidance, and History day headers; these surfaces remain full-header toggle targets but no longer animate like individual logged-food rows
- kept quick-filter selected-state movement, but removed tap-scale feedback/touch-action overrides from filter buttons so filter taps and horizontal movement are never blocked for motion polish
- stabilized ActionMenu placement by clearing stale coordinates and using deterministic panel-height estimation before visibility; normal action menus and filter panels stay no-motion by default
- removed MoreOverlay menu-panel presence/motion so the authenticated More panel appears at its measured anchored position without a left-settle movement
- changed shared tap feedback to a held press transition instead of a pulse keyframe: `--motion-duration-tap-feedback: 320ms`, `--motion-scale-tap-feedback: 1.06`, and `--motion-scale-icon-tap-feedback: 1.14`
- adjusted IconButton active-icon transitions so the menu-to-X swap uses same-size opacity/rotation movement inside one icon box, with no connected-menu-specific X size override
- preserved no-chevron section headers, History/Insights moving range-filter fill, bottom-nav active fill, Today readiness/loading, route transitions, skeletons, Firebase, billing, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic

# 2026-07-06 — IconButton active-icon consistency correction

- stopped special-casing connected-menu close/X icons with size overrides, rotation, or active-icon transforms
- simplified `IconButton` active-icon transitions to a same-size crossfade inside one shared icon box so menu icons do not drift in size
- kept menu active color variants intact: Quick Add can use the primary accent surface, while More/filter/meal/action menus stay neutral
- retuned shared tap feedback to use a bolder but smoother expansion: `--motion-duration-tap-feedback: 360ms`, `--motion-scale-tap-feedback: 1.08`, and `--motion-scale-icon-tap-feedback: 1.14`
- preserved detached menus, no-chevron section headers, bottom-nav active fill, History/Insights moving range-filter fill, Today readiness/loading, route transitions, skeletons, Firebase, billing, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic

# 2026-07-06 — Section header expand target correction

- removed standalone dropdown/chevron IconButtons from expandable section headers and made the section header itself the toggle target
- kept remaining section-header action icons such as filter/menu/add buttons on the normal shared IconButton background surface now that the competing dropdown icon is gone
- updated `LogSectionCard`, `GuidanceSummaryCard`, `HighlightsSection`, and `HistoryResultsDayCard` so shared dropdown-style cards follow the same no-chevron header interaction
- preserved the approved History/Insights quick-filter movement, bottom-nav active fill, detached menu panels, smoother icon/button press feedback, Today loading/readiness, skeletons, route transitions, Firebase, billing, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic

# 2026-07-06 — Corrective IconButton surface scope and smoother tap expansion

- scoped backgroundless IconButton treatment to dropdown/section header controls such as `LogSectionCard` filter and expand/collapse buttons so controls sitting on existing section headers do not show stacked grey circular fills
- removed the accidental accent-colored icon-only highlight fallback from `IconButton.module.css`; removing accent borders must not be replaced by accent icon drift
- kept strong accent states explicit through `variant="primary"` or `highlightSurface="accent"`, rather than generic IconButton highlight color changes
- retuned shared press feedback to a slower, more noticeable expansion using `--motion-duration-tap-feedback: 440ms`, `--motion-scale-tap-feedback: 1.08`, and `--motion-scale-icon-tap-feedback: 1.16`
- kept History/Insights range quick-filter bottom-nav-style movement and kept inline quick filters active text-accent only; no glass UI, fake connected menu shape, Today loading, route transitions, skeleton, Firebase, billing, native, onboarding, simulator, food logging, scanner, ads, or analytics logic was changed

# 2026-07-06 — IconButton simplification and quick-filter movement correction

- simplified shared IconButton visuals so non-primary variants use a consistent background surface with transparent borders instead of accent interaction borders
- kept primary IconButtons for strong accent actions such as Quick Add active menu triggers, while secondary active menu triggers stay neutral
- superseded later: connected-menu close/X icons now use the same shared IconButton icon box and crossfade without size overrides
- retuned shared tap feedback from rushed compression to a smoother slight expansion on press/release for Button, IconButton, TapFeedbackButton, bottom nav, and range quick filters
- restored History/Insights range quick-filter movement through one bottom-nav-style moving accent fill that is pointer-events-none and non-glassy, while inline filters remain text-accent only
- preserved detached anchored menus, bottom-nav active fill, More handle/drag removal, Today readiness/loading, skeletons, route transitions, Firebase, billing, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic


# 2026-07-06 — Motion rollback correction: menus and filters

- Rolled back the fake connected cap/notch menu shape. `ActionMenu` and More still share the `ConnectedMenu` sizing/trigger helper, but their panels now open as detached anchored menus while the real seamless connected-body design is deferred.
- Added active icon color variants: `activeVariant=primary` for Quick Add menu triggers, which turns the active icon button to the strong accent surface, and `activeVariant=secondary` for More, meal, filter, and other normal action menus, which keeps the active icon neutral.
- Rolled quick filters back to the accepted direct selected-state design: range chips such as 1W/1M use accent background fill, while inline filter text uses accent-colored active text only. The rejected moving/glass quick-filter highlight was removed.
- Removed the transition-only glass treatment from bottom navigation and kept the active background fill plus preserved-primary-tab behavior for utility routes such as Notifications.


# 2026-07-06 — Shared ConnectedMenu action/more variant correction

- Replaced the duplicated ActionMenu/More connected-border bridge ownership with `src/components/ui/ConnectedMenu.jsx` and `src/components/ui/ConnectedMenu.module.css`.
- `ActionMenu` now consumes `variant=action` for fixed-width contextual menus while `MoreOverlay` and `TopNav` consume `variant=more` for the larger authenticated More menu. The variants keep different sizing/content but share trigger props, icon-to-X state, panel attributes, bridge variables, and connected motion language.
- Preserved the current visible behavior goals: menu-opening IconButtons press visibly, transition to the close/X icon while open, and remain visually connected to their menu border. No loading, skeleton, route transition, Today, Firebase, billing, native, onboarding, simulator, food logging, scanner, ads, or analytics logic was changed.

# fitmacros redesign status

## 2026-07-06 — Connected menu cap/notch correction

- removed the old More menu handlebar and drag-close behavior so More closes through the connected top-nav X trigger, outside/backdrop close, Escape, or menu selection
- replaced the ConnectedMenu bridge-strip illusion with one shared cap/notch shape that lets ActionMenu and More look like the trigger and panel are one continuous bordered body
- added connected-trigger placement metadata so open menu IconButtons can remove the touching border edge while morphing into the X/close cap
- changed bottom nav and quick-filter selected highlights to stay neutral at rest and show the stronger glasslike treatment only during movement, without accent-tinted permanent glass styling
- restored shared press feedback for More rows and preferences by removing leftover `data-no-press` suppression in that menu
- preserved Today readiness/loading, skeletons, route transitions, Firebase, billing, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic


## 2026-07-06 — Corrective shared motion architecture pass

- corrected the motion architecture so visible press feedback is owned by shared `Button`, `IconButton`, and `TapFeedbackButton` controls instead of being suppressed by legacy `data-no-press` attributes on row-like buttons
- changed History/Insights quick-filter selected-state motion to one measured, pointer-events-none moving highlight behind the active option, matching the bottom-nav selection model without blocking horizontal movement
- updated BottomNav to preserve the last active primary tab while utility destinations such as Notifications are open, so the active highlight no longer jumps back to Today
- refined the bottom-nav selected highlight into a restrained glasslike capsule while keeping ordinary buttons non-glassy at rest
- advanced connected menu behavior so ActionMenu and More triggers visibly press, transition to the shared close/X icon while open, and connect to their menu border instead of opening as detached floating panels
- preserved Today loading/readiness, route transitions, skeletons, Firebase, billing, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic

## 2026-07-05 — Motion corrective follow-up: visible tap feedback and safe disclosure presence

- corrected the Phase 4-7 motion follow-up so `TapFeedbackButton` provides shared press feedback by default for row-like controls instead of requiring each caller to opt in manually
- retuned the shared tap scale tokens from nearly invisible compression to a still-restrained but visible press cue for normal buttons and compact icon buttons
- kept `enableTapFeedback={false}` and `noPressEffect` as the explicit escape hatches for deliberately static or anchored controls
- hardened `useDisclosurePresence` so disclosure close-presence uses guarded animation-frame helpers instead of direct `window.requestAnimationFrame/cancelAnimationFrame` calls
- preserved Today loading, route transitions, skeletons, Firebase, billing, native files, onboarding, simulator, and food logging logic

## 2026-07-05 — Motion system phase 3 connected ActionMenu motion

- implemented the connected ActionMenu phase through the shared `menuPanelMotion` primitive instead of adding per-screen keyframes
- `ActionMenu` now uses the connected motion mode so contextual menus grow from the measured IconButton trigger origin with a tiny tokenized soft-spring cue
- `ActionMenu` now passes shared `triggerProps` to custom render triggers, keeping menu IconButtons stable through `noPressEffect`, `aria-expanded`, and connected trigger data attributes
- updated existing ActionMenu custom triggers in History adjustment rows, template actions, LogSectionCard filter menus, and SearchFilterQuickAddHeader quick-add menus to consume the shared trigger props
- kept More overlay, Custom Range, value popovers, chart tooltip wrappers, Today loading, route transitions, dropdown sections, bottom nav, quick filters, Firebase, billing, food logging, onboarding, simulator, and native project files untouched


## 2026-07-05 — Motion system phase 1 foundation

- started the motion-system modernization as a shared-foundation pass, not a broad animation redesign
- added role-based motion tokens for control reactions, disclosure/expand-collapse, and future connected IconButton-to-menu surfaces in `src/styles/tokens.css`
- reserved a short soft-spring easing token for future connected menus and selected-state motion while keeping normal button tap feedback compression-only
- aligned shared Button `noPressEffect` with IconButton so anchored triggers can suppress both pressed styling and tap-scale feedback
- kept Today loading, skeleton behavior, route transitions, Firebase, billing, food logging, onboarding, simulator, and native project files untouched


## 2026-07-05 — Interaction polish and Wiki rail cleanup

- removed the separate Wiki floating expand/collapse arrow so the collapsed navigation rail itself owns opening the Wiki navigation panel; this keeps the active section bullet as the only orange rail cue
- made Wiki rail interaction deliberate across devices: tap/click opens the panel, hover/focus do not open it, and section selection plus intentional content scroll still collapse it
- adjusted shared menu panel motion to use vertical-only scale with opacity, giving menu surfaces a more anchored animated feel without sideways drift or bounce
- restored More overlay onto the shared animated menu path with zero Y offset, no shadow, and instant accent positioning so it feels alive without settling or shifting
- made shared button/IconButton/TapFeedbackButton press feedback start on pointerdown so mobile taps feel immediate, and extended the approved shared tap feedback path to More menu rows
- no glass UI, loader rewrite, chart suppression, Firebase, billing, analytics, food logging, scanner processing, macro math, onboarding logic, or routing semantics were intentionally changed

Updated: 2026-07-01

## 2026-07-06 — Corrective IconButton surface scope and smoother tap expansion

- `IconButton` surface behavior is simplified but not global-background-everywhere: default icon buttons keep shared background surfaces, while dropdown/section header controls such as `LogSectionCard` filter and expand/collapse buttons explicitly use `surface="none"` plus transparent header-button CSS so section headers do not show stacked grey circular controls.
- Removed the accidental accent-colored icon-only highlight fallback from `IconButton.module.css`; removing accent borders must not be replaced by accent icon drift. Strong accent remains opt-in through `variant="primary"` or `highlightSurface="accent"`.
- Shared press feedback now uses slower, more noticeable expansion tokens: `--motion-duration-tap-feedback: 360ms`, `--motion-scale-tap-feedback: 1.08`, and `--motion-scale-icon-tap-feedback: 1.14`.
- Range quick filters keep the bottom-nav-style moving accent fill, while inline quick filters remain active accent text only.

## Current status


### 2026-07-05 — Corrective mobile navigation, Wiki frame, and Today readiness follow-up

- Bottom navigation now commits touch/pen tab changes on `pointerdown` so mobile taps do not wait for delayed click timing while Recharts animations are running; chart animation suppression remains removed and charts are still allowed to animate.
- Chart-heavy screens now import Recharts primitives through `src/lib/charts/rechartsAdapter.jsx`, keeping the direct no-suppression adapter as the shared chart import boundary instead of mixing raw package imports in feature screens.
- The Wiki workspace is height-bound to the usable authenticated app frame by accounting for the content-frame top inset, top nav, bottom nav, and bottom-nav content clearance; the Wiki panels should resize to end above the bottom nav instead of sliding beneath it.
- Today hero readiness now waits for current summary data plus usable profile/target-derived macro targets before rendering Recharts rings, preventing zero/default chart UI during startup without bringing back a full-screen Today skeleton wall.

fitmacros is in incremental shared-UI refinement, not a broad redesign reset. The current uploaded repo and approved in-session changes are the source of truth.

## Completed/currently protected areas

- onboarding redesign foundations from prior work
- shared composer patterns
- shared camera/composer ownership
- shared PWA/mobile shell guardrails
- authenticated More PWA screen-finalization

## Not a current broad-redesign pass

Do not start full-screen redesign work from historical docs. For UI changes, verify current components first and prefer shared layers.


## Shared icon ownership

- App icon usage should continue to route through `src/components/ui/appIcons.js` instead of direct per-screen Lucide imports.
- Reused icons are acceptable when the product meaning is the same or closely related.
- Unused icon aliases should not be kept as placeholders unless the user explicitly asks to preserve a future semantic slot.
- Current semantic decisions: error feedback uses `CircleAlert`, More navigation uses `Menu`, template action menus use `Ellipsis`, curated/system quick-log items use `Package`, Install App uses `Blocks`, Simulator uses `Columns3Cog`, and BMR uses `Gauge`.


## Shared button ownership

- Shared button language is centralized in `src/components/ui/Button.jsx` and `src/components/ui/IconButton.jsx`.
- Base visual intent variants should be `plain`, `secondary`, `bordered`, and `primary` for both Button and IconButton.
- `IconButton` shape is always circular and is owned by `src/components/ui/IconButton.module.css`; screen-level classes may set size variables, but must not override icon-button radius, width/height shape logic, or convert icon buttons into rounded-square controls.
- `secondary` and `bordered` now share the quiet surfaced IconButton language with transparent borders; do not reintroduce accent-border interaction styling or replace it with accent-colored icon drift.
- `primary` means the explicit accent-forward icon action, used sparingly for strong actions such as Quick Add/confirm/save.
- Expandable section headers toggle from the full header area and must not use physical tap/press scaling; real secondary icons that remain in headers should keep the normal shared IconButton treatment unless a shared component explicitly opts out.
- Button shape is separate from variant: `rounded` is the current fitmacros rounded rectangle shape, while `pill` is reserved only for true capsule controls.
- Button size is separate from variant. Current supported sizes are `small`, `normal`, `medium`, `large`, and the existing internal `toast` size for toast actions.
- Shared tap/press feedback is centralized through `src/lib/hooks/useTapFeedback.js`, `src/components/ui/tapFeedback.module.css`, and `src/components/ui/TapFeedbackButton.jsx`. It should run on true shared `Button`/`IconButton` controls, bottom nav tabs, menu rows, logged-food rows, and other row-like actions, using the current held press tokens (`320ms`, normal scale `1.06`, compact IconButton scale `1.14`). High-level expandable section headers and range segmented filters should use `noPressEffect` so they do not feel like blocked or over-animated navigation; inline Quick Log and Meals text quick filters can use shared TapFeedbackButton press feedback while keeping active accent text and no moving fill. `enableTapFeedback={false}` and `noPressEffect` are the approved escape hatches; legacy `data-no-press` must not be used as the behavior switch for TapFeedbackButton.
- Shared loading indicators should use `src/components/ui/Spinner.jsx` instead of one-off Lucide loader animations. The scanner/camera spinner treatment is the visual source for the shared spinner.
- Async action buttons should bounce only on the initial user tap. Success/error confirmation states should still be shown, and delete flows should keep the row visible for the confirmation/check state before starting the removal-collapse animation, but the final success/error transition should not trigger a second bounce.
- Shared contextual menus and the authenticated More overlay use the shared `ConnectedMenu` helper for variants, trigger props, panel attributes, and active icon state, but the rejected fake bridge/cap/notch menu body is removed. `ActionMenu` owns the compact fixed-width action variant and opens no-motion after final measurement; More remains the larger anchored overlay and must not use menu-panel presence/motion, horizontal settle, drag handles, detached shadows, backdrop blur/darkening, or screen-specific menu keyframes. Long More lists must stay above the bottom nav with margin.
- Legacy route/style aliases such as `publicPrimary`, `publicSecondary`, `compactUtility`, `ghost`, `subtle`, and `round` should not be introduced in new app code; run `npm run button:validate` to catch them.

## Future redesign approach

1. Audit the current implementation in code.
2. Identify the shared owner for the requested change.
3. Make the smallest safe shared-component/style update.
4. Validate no new accessibility, typography, contrast, or console noise in the touched scope.
5. Update only the active docs if the decision remains useful.

## Shared mobile spacing ownership

- Mobile shell spacing should first be adjusted through existing shared owners: `src/styles/tokens.css`, `src/components/layout/BottomNav.module.css`, `src/components/layout/ContentFrame.module.css`, and `src/components/layout/ScreenScaffold.module.css`.
- Do not add new shared spacing components unless these existing shell/scaffold owners cannot express the need.
- History, Quick Log, Insights, and Meals sticky-window spacing should remain governed by `ScreenScaffold.module.css` tokens instead of per-screen padding hacks.
- Bottom navigation lift/size should remain token-driven so mobile tuning does not drift from web/PWA/native shell safe-area behavior.
- Ad-slot visual surface should use shared `AdSlot` tokens and the app card base surface before any screen-specific ad spacing is considered; ad slots should remain borderless unless a future approved ad product requirement needs a boundary.
- Bottom navigation should keep shared physical content clearance and safe-area spacing, but the scrolling-content fade/mask and nav scrim were explicitly removed on 2026-09-10. Do not restore a shared or per-screen bottom-nav fade unless the user explicitly asks for it later.
- Top navigation visibility should remain shared in `ContentFrame.jsx`: no idle reveal, meaningful upward scroll opens only a temporary peek, and unused peeks hide again so sticky controls are not blocked by persistent chrome.

## Historical docs removed

The old completed-screen audit and broad implementation plan were removed during documentation cleanup because they were creating confusion. This status page and the durable UI/redesign standards now merged into `docs/dev-rule/development-session-rules.md` are the active redesign references.


### 2026-06-30 — Scoped tap bounce normalization follow-up

Shared tap feedback remains scoped to `Button`, `IconButton`, bottom navigation, and quick text/range filters only. The bounce animation is now variable-driven so compact controls such as icon buttons can receive a stronger visible pop while larger text buttons keep a smaller scale that does not feel aggressive. Quick Add menu triggers must render the actual shared Plus `IconButton` with `variant="primary"` and circular shared IconButton shape; the fallback path alone is not enough. X/clear/cancel icon actions should use `IconButton variant="bordered"`, while confirm/check icon actions use `IconButton variant="primary"`.


### 2026-06-30 — Admin button variant and smoother tap bounce follow-up

Admin text buttons now use only `primary` and `secondary`: Plan Simulator selected options and Run Job use `primary`, while unselected Plan Simulator options and Dry Run use `secondary`. Admin icon buttons remain `plain`. Shared tap feedback remains scoped, is slowed to a smoother 620ms motion, and uses gentler default scales for normal/larger buttons while compact IconButton controls keep a visible but controlled pop. Async action success/error transitions no longer trigger a second bounce; the initial tap owns the bounce, while success/check visibility remains part of delete timing.


### 2026-06-30 — More and action menu transition follow-up

The authenticated More overlay now keeps the page visually unchanged behind it: no blur and no darkening. It opens beneath the top More icon and sizes its panel to stop above the bottom navigation with margin when the list is long. More overlay and shared `ActionMenu` panels have reduced-motion-safe entrance transitions on the panel only; menu rows themselves do not bounce. Error toast feedback uses the centralized Lucide `CircleAlert` icon with a larger, thicker white glyph inside the red accent chip. Plain button hover/press backgrounds should use the shared `--button-background` semantic rather than one-off color mixes.


### 2026-06-30 — More menu measured placement refinement

The authenticated More overlay now reads the actual top More `IconButton` trigger geometry and the bottom-nav boundary before setting its panel variables. This keeps the menu visually anchored beneath the trigger instead of relying only on fixed top-nav constants, and it keeps long-menu scrolling constrained to the content through Sign out with only the normal panel padding. The More trigger remains the shared circular `IconButton variant="plain"` and must not use a separate active/open visual state. More overlay and shared `ActionMenu` entrance motion scales from small to full with a subtle smooth panel-only bounce settle, and reduced-motion handling remains in place.


### 2026-06-30 — Menu trigger active-state correction

Menu triggers now stay on ordinary shared IconButton hover, focus, and click feedback. The open state of More, ActionMenu, Quick Add, filter, and template menus should not pass or style a separate active visual state. More overlay and ActionMenu panels may use a subtle panel-only small-to-full bounce settle, but their rows/items must remain non-bouncy. Quick Log category filter menus use the centralized `appIcons.meals` icons so they match Today meal category sections.

### 2026-07-01 — Shared menu gap and close-motion refinement

Menu-like panels now share a 12px trigger-to-panel gap through `src/components/ui/menuPanelGeometry.js`. The authenticated More overlay, shared contextual `ActionMenu`, and anchored custom range modal all use that spacing so panels keep consistent clearance from their trigger whether they open upward or downward. More overlay and `ActionMenu` use `src/components/ui/useMenuPresence.js` so they animate both opening and closing; the motion is panel-only, slower on the small-to-full phase, and still respects reduced motion. Custom range modal fields are allowed to shrink inside the constrained panel and stack earlier on very narrow screens so the mobile panel stays inside the app side margins.


### 2026-07-01 — Menu geometry and admin onboarding simulator follow-up

Contextual menu panels now measure the actual trigger button shape before placement, so the shared menu gap is based on the full circular IconButton hit area whether its visual backer is currently visible or hidden. The opening motion is back to the earlier panel-only bounce feel with a smoother small-to-full growth, while the approved close motion remains. Go Premium is a normal APP menu row below Simulator. Admin users now have an Onboarding Simulator section below Plan Simulator with Initiate first, then Save and Don’t Save options; Save is for testing persistence against the admin account while keeping the original onboarding date record immutable.

### 2026-07-01 — Shared panel motion primitive and admin onboarding simulator polish

Menu-like panels should use `src/components/ui/menuPanelMotion.js`, `src/components/ui/menuPanelMotion.css`, and `src/components/ui/useMenuPresence.js` for panel-only motion instead of local per-screen keyframes. The shared opening sequence now starts the subtle settle early during the growth phase so the motion feels like one smooth small-to-full expansion instead of a late afterthought bounce; closing remains a smooth full-to-gone transition. More overlay, ActionMenu, Custom Range, and BottomComposer now opt into this shared motion while keeping their own layout/placement rules. Custom Range panels must stay inside measured app-side bounds with dynamic shrinkable date fields. Admin Onboarding Simulator options now use shared secondary `Button` controls with `aria-pressed` using the shared secondary interaction visual, and admin-initiated onboarding appears as a full app-shell-covering simulator with a shared bordered X exit button.

### 2026-07-01 — Onboarding simulator shell and shared composer close correction

Admin-initiated onboarding simulation continues to reuse the real `OnboardingFlowScreen`; it must not be duplicated. The simulator is now rendered through a portal so it covers authenticated top/bottom chrome, with a shared bordered X button placed in the upper-right workable app space while the onboarding flow owns its normal back button area. Shared bottom composers need to remain mounted through close presence, so caller-level early returns should not bypass the close motion. Deferred delete rows are held even when the backing store updates during loading so the success/check and removal-collapse sequence does not flicker.


### 2026-07-01 — Shared panel motion early settle and mobile More layout readiness

Shared panel motion remains centralized through `src/components/ui/menuPanelMotion.js`, `src/components/ui/menuPanelMotion.css`, and `src/components/ui/useMenuPresence.js`. The opening settle now starts early during the growth phase and ends at full size, while the existing close transition stays intact. More overlay should not visibly animate from fallback CSS geometry on mobile: it must compute trigger-based top/left/max-height/origin variables before applying the shared enter motion, keeping the panel anchored to the actual More trigger without snap-correction.



### 2026-07-01 — Composer recovery and subtle skeleton safety follow-up

BottomComposer remains the single owner of composer sizing and close presence. Composer panels opt into the shared plain panel motion variant: smooth open and smooth close, but no bounce. Scanner composers must not return `null` immediately on close because that bypasses the shared composer close transition. Initial screen skeletons use shared subtle breathing primitives from `src/components/ui/Skeleton.jsx`; page-shaped skeletons can be composed per priority screen, but they must avoid hard borderlines/dividers and should stay attached to initial screen loading boundaries rather than replacing every in-page loading state. Drag-to-close for BottomComposer and More overlay should let the exit animation begin from the current dragged position, not snap back first. Hover chart tooltips use the existing `ChartFrame`/`ChartTooltip` path. Clicked chart mini-card value details use `ChartMetricFooter` → `ValueInfoPopover` and should receive shared panel motion there, not through the Recharts hover tooltip path.


### 2026-07-01 — Chart metric value pop-up motion correction

Clicked chart mini-card value details are owned by `src/components/ui/ChartMetricFooter.jsx` and `src/components/ui/ValueInfoPopover.jsx`, not by the Recharts hover tooltip path in `src/components/ui/charts/ChartFrame.jsx`. `ValueInfoPopover` now uses the shared `menuPanelMotion` and `useMenuPresence` primitives for the enlarged value pop-up, keeping the same measured position through close presence so the shared exit transition is visible. Do not duplicate this as a screen-specific chart pop-up system.

### 2026-07-01 — Initial screen readiness boundary and code-shaped skeletons

Initial authenticated skeletons now have two shared responsibilities: lazy-route fallback and first-screen readiness coverage. `src/components/layout/InitialScreenReadinessBoundary.jsx` keeps priority authenticated screens mounted invisibly behind `AppScreenSkeleton` until the first critical store/data state settles, then remembers the route key so later card, widget, chart, or list reloads do not show a full-screen skeleton again. Screen-specific skeletons in `src/components/ui/ScreenSkeletons.jsx` should be shaped from the real component structures, not guessed: Today mirrors the date row, energy/ring hero, macro rings, guidance, and meal sections; History mirrors the range toolbar, gauge hero, overview metrics, and log list; Quick Log and Meals mirror their search/filter/log structures; Insights mirrors highlights and chart cards; Simulator, Premium, Admin, Contact, and Feedback mirror their actual shared panels/forms. Keep `SectionLoadingState` out of broad skeleton replacement unless a future request explicitly asks for a carefully scoped initial-readiness case.



The mobile spacing Phase 0-2 pass keeps bottom navigation comfort, sticky rail rhythm, and borderless ad-slot surface in the existing shared shell/scaffold/ad owners. As of 2026-09-10, bottom-nav presentation uses physical content clearance only: the scrolling-content fade/mask and nav scrim are intentionally removed. Mobile web keeps a normal edge gap, while installed PWA/native keeps the stronger lifted gap through root runtime attributes.

### 2026-07-04 — Shared motion foundation and tab transition pass

Authenticated tab switching now uses a restrained shared screen transition owned by `uiStore.navigationActions.js`, `AppShell.jsx`, and `AppShell.module.css`. The motion consumes shared tokens from `src/styles/tokens.css`, stays limited to transform and opacity, leaves `ContentFrame.jsx` as the owner of scroll/top-nav behavior, and provides a real `prefers-reduced-motion` fallback with no fade or transform. The Recharts adapter now exports direct primitives and must not own a chart-animation suppression runtime. Navigation must stay tappable while chart animations are allowed to play.

### 2026-07-04 — Restrained overlay and menu motion pass

Shared menu-like panel motion is now retuned through `src/components/ui/menuPanelMotion.css` and `src/components/ui/useMenuPresence.js` to match the shared Phase 1 motion foundation: token-driven duration, one shared easing curve, transform/opacity-only movement, no bounce/settle keyframes, and immediate unmount for reduced-motion users instead of a hidden close delay. More overlay, ActionMenu, Custom Range, value popovers, and chart tooltip wrappers continue to consume the existing shared primitive; this pass does not create a competing overlay animation system and does not change More placement, bottom-nav geometry, composer flow logic, Firebase, billing, analytics, onboarding, simulator, or food logging.

### 2026-07-04 — Shared composer motion polish pass

Shared composer surfaces now use a dedicated `BottomComposer` motion contract instead of borrowing the menu-panel helper. `src/components/ui/BottomComposer.jsx` still owns close presence, mobile bottom-sheet sizing, drag-to-close, keyboard-safe viewport handling, and the shared composer-open root attribute, while `src/components/ui/BottomComposer.module.css` owns restrained composer shell/backdrop keyframes that consume composer motion tokens from `src/styles/tokens.css`. The motion remains transform/opacity-only, non-bouncy, reduced-motion safe, and scoped to the shared composer shell so Quick Log, Meals, Barcode Scanner, Meal Scanner, profile edit, consent, and confirmation sheets can share the same feel without duplicating screen-specific animation code or changing food logging/scanner/Firebase logic.

### 2026-07-04 — Final motion micro-interaction and loading polish pass

Shared tap feedback now uses a restrained press-style animation instead of the older multi-step bounce/rebound sequence. The motion is token-driven through `src/styles/tokens.css`, scoped through the existing shared Button/IconButton/TapFeedbackButton path, and now applies to row-like TapFeedbackButton controls by default so actual taps feel alive, while static escape hatches remain available for deliberately anchored controls. Branded loading dots now pulse quietly with scale/opacity instead of jumping vertically, and shared spinners stop rotating for reduced-motion users rather than merely slowing down. `MoreOverlay` is lazy-loaded behind the app shell with idle preload so the closed overlay no longer has to sit inside the initial App shell bundle; this preserves overlay behavior while improving motion-performance hygiene for web and Capacitor shells.



### 2026-07-04 — Motion bugfix: More settle, Today readiness, and chart-friendly navigation

This bugfix keeps the final motion system alive without letting motion block interaction. `MoreOverlay` now uses the plain shared panel-motion path and instant accent-row positioning so the panel no longer appears to scale/settle sideways near the bottom nav trigger. `uiStore.navigationActions.js` no longer arms Recharts animation suppression or the 520ms mobile interaction guard during tab/context navigation; it only blurs the active input, allowing chart animations to play while the bottom nav remains immediately tappable. The Today readiness boundary now waits for both current-day summary and current-day entries to settle, and rejects stale previous-day `todaySummary` data before releasing the skeleton, preventing broken intermediate Today UI from appearing during startup or route load.

### 2026-07-05 — Motion cleanup: free mobile taps, shadowless More, and Wiki navigation correction

The global mobile interaction guard no longer installs pointer/click suppression or a 520ms tap-blocking window. `src/lib/ui/mobileInteractionGuard.js` now keeps only safe active-element blur helpers so users can move freely between screens and charts can animate without navigation resistance. `MoreOverlay` keeps the shared presence primitive but uses a zero-Y plain fade and no panel shadow, preventing the mobile More menu from drifting or visually settling. The admin Wiki keeps shared Card structure for radius/layout but removes visible card borders/shadows, disables the bad Wiki panel layout transition, and scrolls its owned document pane directly for table-of-contents navigation. Public route and mobile overlay motion now consume the same shared screen-transition tokens so motion cleanup applies outside the authenticated shell as well.

### 2026-07-05 — Stabilization cleanup: sticky spacing, Today local placeholders, and anchored More trigger motion

The sticky scaffold now keeps a small bottom breathing zone through `--sticky-region-bottom-padding` while `ScreenScaffold.module.css` offsets that same padding with a matching negative bottom margin, preventing the sticky toolbar from visually merging into the next section without creating a doubled gap. Today no longer uses the full-screen initial readiness skeleton; `DashboardScreen` keeps the Today shell visible and passes local pending state into `TodaySummaryHeroCard`, which now renders a lightweight hero placeholder instead of broken/default chart UI until current-day summary data has settled. The More trigger now marks itself active while the menu is open so the icon scales subtly like a connected anchored popover trigger, inspired by native/chat-style menu affordances, while the menu panel itself stays shadowless and non-drifting.

### 2026-07-05 — Corrective loading rollback and branded spinner indicator

The rejected app-wide loading cleanup was not kept. Authenticated lazy-route fallback, initial readiness boundary behavior, onboarding loading behavior, and compact spinner behavior are restored to the last stable stabilization-cleanup architecture. `CenteredLoader` keeps the branded fitmacros mark and wordmark screen, but the old three-dot indicator is replaced with the existing shared `Spinner` so the initial login/opening loader gets the requested spinner treatment without replacing every screen skeleton or introducing a new shared-loader architecture. Do not reintroduce `SharedLoader` or `ScreenLoadingFallback` without a separate approved loading-system design.


### Corrective one-pass stabilization: free mobile taps, Wiki containment, first-visit skeletons only

This corrective pass removes the remaining chart-animation suppression runtime from `src/lib/charts/rechartsAdapter.jsx` and deletes `src/lib/charts/chartAnimationRuntime.js`, so mobile navigation can no longer be gated by Recharts suppression state. `InitialScreenReadinessBoundary` now remembers released screen keys for the current app session, keeping first-load skeleton protection while avoiding repeated skeleton walls when returning to already visited authenticated tabs. The Wiki surface now sizes to the available app frame, traps gap/padding wheel and touch movement so the outer content frame cannot scroll, waits for nav layout to settle before TOC jumps, and keeps navigation/content shells borderless and shadowless.


### Corrective interaction cleanup: ActionMenu drift, Wiki nav close behavior, and Today placeholder stability

This follow-up removes the remaining contextual menu shadow from `ActionMenu`, rounds anchored panel placement to whole pixels, and keeps menu positioning from doing an extra visible post-open requestAnimationFrame settle. Wiki navigation now closes when the expanded nav panel itself scrolls or when users tap non-interactive nav panel space, while preserving section-button and search interactions. Today's hero fallback no longer uses animated `SkeletonBlock` rings; it stays as a static hero-shaped placeholder until summary/profile/target inputs are usable, preventing the skeleton → broken skeleton → final UI sequence seen on deploy.

### 2026-07-05 — Motion phase 2 shared control reaction polish

Shared `Button` and `IconButton` now start tap feedback from primary pointerdown and keyboard press instead of waiting for click release, while click remains the activation point. `noPressEffect` remains the stability contract for anchored menu/action triggers: it suppresses tap-scale feedback and pressed styling so future connected-menu work can attach a surface to the trigger without button wobble. This phase is limited to shared controls and does not change connected menu motion, dropdown/expandable sections, bottom-nav motion, quick-filter selected-state motion, Today loading, route transitions, Firebase, billing, auth, native files, onboarding, simulator, food logging, scanner, ads, or analytics.


### 2026-07-05 — Motion phases 4-7 shared interaction surfaces

The remaining motion modernization phases are now covered through shared interaction owners rather than screen-specific animation hacks. `DisclosureMotion` and `useDisclosurePresence` own dropdown/expand-collapse section motion for common expandable surfaces. Quick filter selected states consume the shared filter-selection tokens, and BottomNav owns a single moving active indicator with subtle active icon feedback. Composer/modal/bottom-sheet motion remains under the existing shared `BottomComposer` and menu-panel presence contracts; this pass intentionally does not animate route transitions, Today loading, skeletons, or business logic flows.

### 2026-07-06 — Corrective motion pass: controls must visibly react and ActionMenu must become the trigger

The previous motion pass left too many controls feeling static because menu triggers were explicitly silenced with `noPressEffect` and shared press feedback was still too subtle. This corrective pass makes the shared tap-feedback path visible at the actual control layer: buttons and icon buttons now expose a pressed data state to CSS, press feedback uses stronger tokenized compression with a short release cue, and `TapFeedbackButton` remains default-on for row-like controls. `ActionMenu` now owns a stronger connected-menu contract: default and custom IconButton triggers receive `data-connected-menu-trigger/open`, are not suppressed with `noPressEffect`, and the menu panel is placed so it scales from the measured trigger center. The intended visual is icon press → shell expands from the icon → menu rows fade in, not detached popover. This pass intentionally does not touch Today loading, route transitions, skeleton behavior, Firebase, billing, auth, native files, onboarding, simulator, food logging, scanner, ads, or analytics.


### 2026-07-06 — Corrective menu motion rollback and filter-panel exception

ActionMenu and More remain on the shared ConnectedMenu variant helper, but the visible panel motion has been corrected to the calmer opacity-only menu-panel path. This avoids the bad upward-launch perception on top-placed meal/template action menus. `src/components/ui/ActionMenu.jsx` now accepts `motion="none"` and `activeIcon={null}` for utility filter panels; `LogSectionCard` uses that path so filters open as selection panels without an X transition or menu animation. `IconButton.module.css` keeps active icons in the same shared icon box with no animated rotate/scale/crossfade transition, preventing the X path from drifting away from normal icon sizing. Do not reintroduce fake connected-body motion, scaleY menu launch, filter X transitions, or per-screen menu keyframes.

### 2026-07-08 — Scanner result rounded-edge correction

Scanner result presentation now keeps the camera composer, status surface, and metric frames on the shared rounded-edge system. `src/components/ui/InAppCameraPanel.module.css` uses `--radius-app-card` for rich scanner status surfaces, while `src/features/assisted-entry/ScannerResultSummary.module.css` uses the same result radius plus `--radius-sm` for the small transparent L-corner metric marks. Metric cells remain neutral with no independent filled mini-card background.


### Modernization Preview desktop/modal corrective — 2026-09-28

The isolated Preview now uses the production web shell maxima (960px authenticated content and 620px floating Bottom Nav) instead of forcing desktop browsers into a phone-width 430px column. Shared tab/range selection no longer slides; selection changes immediately with only local press feedback. Meal/Food Log uses Lucide `Utensils`. Confirmation actions are pill-shaped, and Food Details is a centered responsive modal window with an upper-right X plus semantic bordered metric tiles and icons. This remains Preview-only; deployed browser/mobile visual review is required before acceptance.