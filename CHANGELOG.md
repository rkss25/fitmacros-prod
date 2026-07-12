# 2026-07-12 — Native keyboard event source correction

- Corrected the native keyboard/chrome contract so Capacitor native shells no longer treat visualViewport-only movement as keyboard-open; Android emulator scrolling or viewport movement should not hide TopNav and BottomNav unless Capacitor Keyboard reports an actual keyboard show event.
- Changed the shared native keyboard bridge to attempt the safe `Keyboard.show()` request for any Capacitor native platform after a focused text input receives focus, instead of limiting that request to Android only.
- Blocked AdSlot QA placeholder previews inside Capacitor native shells so native builds remain ad-free while AdSense review/live rollout stays web-only.
- Updated tests, native Phase 3 validation, AdSense validation, Wiki/docs, and this changelog. No Firebase, billing, auth, food logging, scanner/camera business logic, simulator math, onboarding, live AdSense rollout, or public-page ads were changed.

# 2026-07-12 — Native keyboard focus chrome guard fix

- Corrected a native shell regression where Capacitor focused-input state could hide both TopNav and BottomNav before the iOS/Android soft keyboard was actually visible.
- Removed `data-native-input-focused="true"` as a chrome-hide selector from TopNav, BottomNav, and ContentFrame masking while preserving real keyboard-open hiding through `data-virtual-keyboard-open="true"` and `data-native-keyboard-open="true"` plus composer hiding through `data-bottom-composer-open="true"`.
- Updated native Phase 3 validation/docs and the CSS/UI Wiki contract so future native fixes do not reintroduce focus-only nav hiding.
- No AdSense runtime, Firebase, billing, auth, food logging, scanner/camera business logic, simulator math, or onboarding behavior was changed.

# 2026-07-10 — AdSense review-state handoff and post-approval checklist

- Documented the user-confirmed Google AdSense operational state after deployment: `ads.txt` is live, site ownership is verified, site review is requested, Google CMP was selected for the European regulations message, and Auto Ads should remain off.
- Added `docs/updates/adsense-site-review-status.md` so the next development session knows what to wait for and exactly what to do once AdSense marks `fitmacros.app` as Ready.
- Expanded `docs/ads/adsense-phased-implementation.md`, `docs/README.md`, `README.md`, and the admin Billing Wiki AdSense section with the Vercel env requirements, post-approval slot-ID rollout, authenticated-page crawler/demo-account follow-up, and rollback steps.
- Preserved the existing guarded AdSlot implementation, live-off default, manual-placement strategy, premium/ad-free promise, consent gate, native-shell block, public-page ad-free scope, Firebase rules/functions, billing logic, scanner/camera flows, onboarding, simulator, and native project files.

## 2026-07-08 — Camera status and quick-filter tap correction

- Applied the shared rounded-edge radius to the whole camera status surface, not only scanner results, and softened the busy/estimating status background so it no longer appears as a broken solid black bar.
- Kept barcode scanner lower X/check controls aligned with the shared camera capture row height even when no capture button is rendered.
- Removed internal tap-scale feedback from Quick Log / Meals inline text filters so filter selection updates immediately without a hidden pointerdown feedback path, while preserving compact spacing and bold accent active text.
- Tuned the bottom navigation active fill to scale subtly with the active item while preserving the existing moving background highlight, reduced-motion guardrail, and no route-delay behavior.
- Preserved camera capture/result logic, scanner logging, Firebase, billing, auth, onboarding, simulator, ads, analytics, route transitions, native config, and food logging business logic.

## 2026-07-08 — Scanner result rounded-edge alignment

- Aligned scanner result status and transparent metric L-corners to shared app radius tokens so the camera composer, status surface, and mini metric frames use the same rounded-edge language.
- Replaced the scanner metric pseudo-line corner implementation with tokenized rounded border-corner marks, keeping the metric cells neutral with no filled mini-card background.
- Added a focused scanner CSS contract test covering shared status radius and rounded metric corner tokens.
- Preserved camera control placement, Quick Log/Meals compact filters, scan/log business logic, Firebase, auth, billing, ads, analytics, onboarding, simulator, and native config.

## 2026-07-08 — Scanner result corner polish and compact quick filters

- Refined scanner result metric cells so the Calorie, Protein, Carbs, and Fat groups stay transparent inside the shared status surface while using smaller colored L-corners on all four corners for a more intentional scanner-frame treatment.
- Tightened shared Quick Log / Meals inline text filter spacing so active filters remain bold + accent without forcing horizontal scroll or oversized gaps on mobile.
- Preserved camera control placement, scanner result data, food logging logic, Firebase, billing, auth, onboarding, ads, analytics, and native config behavior.

## 2026-07-08 — Protein icon correction

- Replaced the shared protein macro icon from Lucide `Beef` to Lucide `Ham` through `src/components/ui/appIcons.js`, so onboarding recommendations, scanner result summaries, and every shared macro-icon caller now use the meat-shaped protein glyph consistently.

## 2026-07-08 — Camera control placement correction

- Corrected the shared camera shell so flash, zoom, and flip/switch sit together above the bottom controls, while capture stays centered at the bottom between lower-left X and lower-right check.
- Moved X/check onto the same shared camera-control opacity behavior as flash, zoom, and flip, while hiding X/check and the handlebar during active scan estimation/lookup so users cannot interrupt processing.
- Raised the camera status area back near the accent handlebar and merged scanner result metrics into the same neutral status surface with seamless L-corner Calorie/Protein/Carbs/Fat cards.
- Moved the barcode manual input above the lower action buttons so it no longer competes with the bottom camera controls.

## 2026-07-08 — Shared camera shell correction and quick-filter spacing repair

- Reworked the shared camera composer shell so Meal Scan, Barcode Scan, meal image capture, and profile image capture use the same full-camera surface: accent handle bar, lowered status area, centered capture control, flash/flip beside capture, and lower-corner cancel/confirm actions.
- Fixed the Meal Scan composer lifecycle that could leave the mobile bottom nav hidden after logging by reference-counting overlapping bottom composer visibility.
- Repaired Quick Log / Meals quick text filter spacing so active filters remain bold/accent without the oversized hidden width reservation.
- Updated scanner result summaries with colored L-corner metric cards using the onboarding calorie/protein/carb/fat icon language.

# 2026-07-08 — Scanner composer layout, tooltip alignment, and Premium Wiki limits

- Centered clicked chart metric value popover label/value content in the shared `ValueInfoPopover` path; the Insights mini-card popup now aligns title and value centrally without creating a screen-specific tooltip implementation.
- Removed the visible Meal Scan and Barcode Scan composer title rows through shared `CameraComposerView` props while preserving accessible dialog labels, giving scanner camera previews more vertical room across web, mobile web, iOS, and Android WebViews.
- Reworked scanner result presentation so the detected/scanned food name owns the status row and calories, protein, carbs, and fat render as four compact square cards in one row.
- Fixed failed Meal Scan and Barcode Scan retake flows so Retake clears the failed/frozen state and restarts the relevant camera/scanner stream immediately instead of requiring a manual refresh or composer reopen.
- Restored semibold active text for Quick Log and Meals quick text filters while reserving semibold label width to avoid the previous active-state layout jump.
- Added detailed Billing Wiki coverage for Premium Gating & Free Limits and Scanner Usage Limits, including free/premium ranges, template limits, premium locks, and current scanner daily quotas.
- Updated focused tests, Wiki CSS/UI documentation, redesign status, and this changelog. No Firebase, functions, rules, billing provider config, auth, native config, onboarding, simulator, ads, analytics, route transitions, Today readiness/loading, or food logging business logic was changed.

# 2026-07-07 — Menu row, premium lock, Wiki outside-close, and cleanup audit

- Removed physical tap-scale feedback from shared ActionMenu rows while preserving responsive hover/focus/active background feedback, so menu selections feel alive without moving like buttons.
- Tightened ActionMenu natural-height measurement and fallback estimates so menus that flip above stay anchored with the same standard trigger gap instead of floating too far from the icon.
- Restored History/Insights premium range lock icons to the premium accent by preventing the lock glyph from inheriting selected range text color.
- Added expanded Wiki navigation outside-click/touch close behavior while keeping taps inside the navigation panel active and non-closing.
- Performed a safe repo cleanup audit for generated artifacts, stale baseline paths, and protected cleanup guardrails; no additional files were removed because the verified repo did not contain safe stale artifacts to delete.
- Updated focused tests, Wiki CSS/UI documentation, redesign status, repo cleanup status, and this changelog. No Firebase, billing, auth, native config, onboarding, simulator, scanner, ads, analytics, Today readiness/loading, route transitions, or food logging business logic was changed.

# 2026-07-07 — Accent button, menu fit, and Wiki navigation follow-up

- Added the cross-platform implementation rule with an explicit guard against fixing one platform by weakening another approved behavior, including menu space awareness across desktop web, mobile web, iOS, and Android WebViews.
- Added shared hover/pressed accent-gradient backgrounds for primary buttons and primary IconButtons so accent controls darken smoothly using `--primary-button-background-hover` and `--primary-button-background-pressed` instead of staying visually flat.
- Corrected Quick Add menu trigger motion by keeping the shared IconButton transform transition on connected menu triggers; Quick Add remains a primary IconButton variant instead of a local button implementation.
- Restored ActionMenu full-fit placement priority: menus open below when the full panel fits, flip above when the full panel fits above but not below, and only fall back to internal scrolling when neither side can fit the natural menu height.
- Removed tap-scale press feedback from the Wiki navigation rail, article rows, section rows, and start-of-section row while preserving click/tap selection and expansion behavior.
- Changed Wiki search so matching articles keep their full section list visible in the navigation panel while the first matching section becomes the highlighted item; search no longer trims the nav to a single matching section.
- Updated focused tests, button/menu contracts, Wiki CSS/UI documentation, redesign status, and this changelog. No Firebase, billing, auth, native config, onboarding, simulator, scanner, ads, analytics, Today readiness/loading, route transitions, or food logging business logic was changed.

# 2026-07-07 — Shared tap/menu interaction correction

- Updated `docs/dev-rule/development-session-rules.md` to explicitly require code-based diagnosis/no guessing and cross-platform implementations for desktop web, mobile web, iOS, and Android.
- Corrected `TapFeedbackButton` so `noPressEffect` controls do not attach internal pointer/keyboard feedback handlers; high-level expandable headers and range filters can still toggle/click without hidden press-feedback paths.
- Changed the Quick Log search placeholder from “Search food” to “Search foods”.
- Restored smooth shared press feedback for Quick Log/Meals inline text filters while keeping active text accent-colored, transparent backgrounds, and regular-weight text to avoid layout shift.
- Adjusted shared `ActionMenu` placement to measure the stable trigger wrapper, prefer below placement when usable space exists, clamp within the viewport, and avoid flipping Meals/template menus above too eagerly.
- Added a stable More trigger anchor so `MoreOverlay` measures an untransformed wrapper instead of a pressed/active IconButton, preventing left/right settle after open.
- Removed connected-menu-specific active-icon scale overrides and retuned compact IconButton press scale to `--motion-scale-icon-tap-feedback: 1.14` while preserving same-size X/menu icon transitions.
- Updated focused tests, button validation contracts, Wiki CSS/UI documentation, redesign status, and this changelog. No Today readiness/loading, route transitions, Firebase, billing, auth, native configuration, onboarding, simulator, scanner, ads, analytics, or food logging business logic was changed.

# 2026-07-06 — Corrective motion scope and menu stability repair

- Removed shared press/tap feedback from high-level expandable section headers such as Today analysis, Insights smart-guidance groups, and History day sections; those headers still toggle expand/collapse, but they no longer physically scale like individual logged-food rows.
- Kept press feedback for true controls and row-level actions, while quick filters now opt out of tap scaling so selection never feels delayed or blocked for aesthetics.
- Stabilized ActionMenu placement by estimating panel height before visible placement, clearing stale coordinates before open, and keeping action/filter panels on no-motion by default so Meals/template menus do not animate from a previous bottom placement to a top placement.
- Removed menu-panel presence/motion from the authenticated More panel so it mounts at its measured anchored position without the visible left-settle movement.
- Reworked shared tap feedback from a pulse keyframe to a held transform transition: controls grow while pressed and settle on release using `--motion-duration-tap-feedback: 320ms`, normal scale `1.06`, and compact IconButton scale `1.12`.
- Updated the IconButton active-icon path so X/menu swaps use one shared icon box with same-size opacity/rotation movement, without connected-menu-only size overrides or per-menu transforms.
- Updated focused tests, button validation, Wiki CSS/UI documentation, redesign status, and this changelog. No Today loading/readiness, skeletons, route transitions, Firebase, billing, auth, native configuration, food logging, scanner, ads, or analytics behavior was changed.

# 2026-07-06 — ActionMenu placement and IconButton motion correction

- Corrected the remaining Meals/template ActionMenu opening drift by making normal ActionMenu panels no-motion by default and resetting stale panel placement before each measurement. This prevents a previous/bottom placement from flashing before the final top placement is calculated.
- Kept utility filter panels on the existing no-motion/no-X path; filter selectors are still selection panels, not action menus.
- Removed the fast transform override from connected ActionMenu triggers so IconButton press feedback is controlled by the shared tap-feedback system instead of a rushed local menu rule.
- Retuned shared tap feedback to a slower, smoother visible expansion: `--motion-duration-tap-feedback: 440ms`, normal controls `1.08`, compact IconButtons `1.16`, with keyframes that grow then settle instead of snapping from a fully scaled state.
- Restored a same-size active-icon transition for menu X states using opacity plus rotation only; no X size overrides, no connected-menu scaling, and no per-menu icon transforms were added.
- Updated focused tests, button validation, Wiki CSS/UI documentation, redesign status, and this changelog. No section-header no-chevron behavior, History/Insights quick-filter movement, bottom-nav active fill, Today loading/readiness, skeletons, Firebase, billing, auth, native configuration, food logging, scanner, ads, or analytics behavior was changed.

# 2026-07-06 — IconButton active-icon consistency correction

- Removed the connected-menu active-icon size override and rotation/scale transition from shared `IconButton`; menu triggers now crossfade to the X inside the same shared icon box instead of changing visual size.
- Kept the active menu color variants only: Quick Add can use the primary accent surface, while More/filter/meal/action menus remain neutral.
- Retuned shared tap feedback to a bolder but smoother expansion using `--motion-duration-tap-feedback: 360ms`, normal controls scale to `1.08`, and compact IconButtons scale to `1.14`.
- Updated focused IconButton/tap-feedback tests, the button contract validator, Wiki CSS/UI documentation, redesign status, and this changelog. No section-header toggle behavior, quick-filter movement, bottom nav active fill, detached menu placement, Today loading/readiness, skeletons, route transitions, Firebase, billing, auth, native files, onboarding, simulator, food logging, scanner, ads, or analytics behavior was changed.

# 2026-07-06 — Section header expand target correction

- Removed standalone expand/collapse chevron controls from shared expandable section headers so users toggle sections by tapping/clicking the header itself.
- Updated `LogSectionCard` so the header is the expand/collapse target while real header actions such as filters and custom action icons keep normal IconButton background surfaces and do not trigger the section toggle.
- Updated `GuidanceSummaryCard`, `HighlightsSection`, and `HistoryResultsDayCard` to follow the same no-chevron section-header pattern.
- Preserved the approved bottom-nav-style movement for History/Insights range quick filters, normal IconButton backgrounds for real header actions, and the smoother press/tap expansion timing.
- Updated focused tests, Wiki CSS/UI documentation, redesign status, and this changelog. No Today loading/readiness, skeletons, route transitions, Firebase, billing, auth, native configuration, onboarding, simulator, food logging, scanner, ads, or analytics behavior was changed.

# 2026-07-06 — Corrective IconButton surface scope and smoother press motion

- Scoped the backgroundless IconButton treatment to dropdown/section header controls such as `LogSectionCard` filter and expand/collapse buttons, so controls sitting on top of section headers no longer show stacked grey circular fills.
- Removed the accidental accent-colored icon-only highlight fallback from shared `IconButton`; removing accent borders should not be replaced by accent icon drift. Accent-filled result states and primary Quick Add remain explicit opt-in states.
- Retuned shared tap feedback to a slower, more noticeable expansion: shared controls now use `--motion-duration-tap-feedback: 360ms`, normal controls scale to `1.08`, and compact IconButtons scale to `1.14`.
- Superseded later: connected menu close/X glyphs now use the same shared icon box and crossfade without size overrides.
- Kept the History/Insights range quick-filter bottom-nav-style moving accent fill and kept inline quick filters as active accent text only; no glass UI or fake connected menu shape was reintroduced.
- Updated focused tests, the button contract validator, Wiki CSS/UI documentation, redesign status, and this changelog. No Today loading/readiness, skeletons, route transitions, Firebase, billing, auth, native configuration, onboarding, simulator, food logging, scanner, ads, or analytics behavior was changed.

# 2026-07-06 — IconButton surface and quick-filter motion correction

- Simplified shared `IconButton` variants so plain, secondary, and bordered icon buttons all use the shared background surface with transparent borders; accent interaction borders were removed from IconButton hover/press/highlight behavior to avoid inconsistent outlines.
- Retuned shared tap feedback from rushed compression to a smoother slight expansion on press/release, including `Button`, `IconButton`, `TapFeedbackButton`, bottom nav items, and range quick filters.
- Changed connected-menu active close/X icons to use the same shared icon box and a simple crossfade so More and ActionMenu close glyphs do not drift in size.
- Restored History/Insights range quick-filter selected-state movement with one bottom-nav-style moving accent fill that stays pointer-events-none and non-glassy; inline quick filters remain text-accent only.
- Updated focused motion tests, the button contract validator, Wiki CSS/UI documentation, redesign status, and this changelog. No fake connected menu shape, glass UI, Today loading/readiness, skeletons, route transitions, Firebase, billing, auth, native configuration, onboarding, simulator, food logging, scanner, ads, or analytics behavior was changed.

# 2026-07-06 — Motion rollback correction for menu variants and filters

- Rolled back the rejected fake connected menu cap/notch shape so ActionMenu and More open again as detached anchored menu panels while preserving the shared `ConnectedMenu` helper for sizing and trigger contracts.
- Added shared active icon variants: `activeVariant=primary` for Quick Add menu triggers with strong accent active state, and `activeVariant=secondary` for More, meal, filter, and normal action menus with neutral active state.
- Removed the rejected moving/glass quick-filter highlight and restored direct selected states: range filter chips use accent background fill and inline quick-filter text uses accent color only.
- Removed bottom-nav transition glass styling while keeping the active background fill and the previously approved preserved-primary-tab behavior when utility routes such as Notifications open.
- Deleted the now-unused `src/components/ui/useMovingSelectionHighlight.js`; no Firebase, billing, auth, native, Today loading, skeletons, route transitions, food logging, ads, or analytics logic was changed.

# 2026-07-06 — Connected menu cap/notch and transition-only glass correction

- Removed the authenticated More menu handlebar and all More drag-to-close state/handlers so More behaves like a connected top-nav menu, not a draggable mobile sheet.
- Replaced the shared ConnectedMenu bridge-strip approach with a cap/notch shape owned by `src/components/ui/ConnectedMenu.module.css`, so `ActionMenu` and More variants share a puzzle-like continuous border/body from trigger to panel.
- Added trigger placement metadata so open IconButton triggers can remove the touching edge while the icon transitions to X, allowing the trigger to read as the cap of the same menu body.
- Changed bottom-nav and quick-filter highlights to use neutral resting selected states with stronger glasslike treatment only while the highlight is moving; the effect is no longer accent-tinted or permanent.
- Removed leftover `data-no-press` suppression from More menu rows/preferences so those controls can use the shared visible tap feedback path.
- Updated focused tests, button validation guardrails, Wiki CSS/UI documentation, and redesign status. No Today loading, skeleton, route transition, Firebase, billing, auth, native, onboarding, simulator, food logging, scanner, ads, or analytics logic was changed.

# 2026-07-06 — Shared ConnectedMenu action/more variant correction

- Audited the latest corrective shared-motion pass and confirmed ActionMenu and More still had separate connected-border bridge implementations even though their behavior should belong to one shared menu family.
- Added `src/components/ui/ConnectedMenu.jsx` and `src/components/ui/ConnectedMenu.module.css` as the shared connected menu primitive with `action` and `more` variants. The variants preserve different sizing and content but share trigger props, panel attributes, bridge variables, icon-to-X state, and the connected trigger-to-menu border bridge.
- Refactored `ActionMenu`, `TopNav`, and `MoreOverlay` to consume the shared ConnectedMenu contract instead of duplicating trigger/menu connection details locally.
- Removed the local `ActionMenu.module.css` and `MoreOverlay.module.css` bridge pseudo-elements so the connected border is owned in one shared UI layer.
- Updated focused menu contracts, button validation guardrails, Wiki CSS/UI documentation, and redesign status. No Today loading, skeleton, route transition, Firebase, billing, auth, native, onboarding, simulator, food logging, scanner, ads, or analytics logic was changed.

# 2026-07-05 — Motion system phase 3 connected ActionMenu motion

- Audited the current shared ActionMenu/IconButton/menuPanelMotion path and confirmed the connected menu work belongs in the existing shared menu panel primitive, not in screen-specific menu keyframes.
- Added a connected menu motion mode to `src/components/ui/menuPanelMotion.css` and `src/components/ui/menuPanelMotion.js`, using the Phase 1 connected-menu duration, scale, and soft-spring tokens while keeping motion transform/opacity-only and reduced-motion safe.
- Updated `ActionMenu` so contextual panels opt into connected motion, grow from the measured trigger origin, stay shadowless, and expose `data-connected-menu` for contract coverage.
- Added shared `triggerProps` from `ActionMenu` so default and custom IconButton triggers receive consistent `aria-haspopup`, `aria-expanded`, `data-connected-menu-trigger`, `noPressEffect`, and open-state surface behavior without one-off trigger hacks.
- Updated ActionMenu custom trigger callers in History adjustment rows, template action menus, LogSectionCard filter menus, and SearchFilterQuickAddHeader quick-add menus so the connected trigger contract applies consistently.
- Updated focused tests, shared motion contract tests, Wiki CSS/UI documentation, redesign status, and this changelog. No dropdown/expandable-section motion, bottom-nav motion, quick-filter selected-state motion, Today loading, route transitions, Firebase, billing, auth, native configuration, onboarding, simulator, food logging, scanner, ads, or analytics behavior was changed.

# 2026-07-05 — Motion system phase 2 shared control reaction polish

- Audited the current Phase 1 motion foundation and confirmed the next safe slice belongs in shared `Button` and `IconButton` control reactions before connected menu or dropdown motion.
- Updated shared `Button` and `IconButton` so tap-scale feedback starts on primary pointerdown and keyboard press instead of waiting for click release, making normal controls feel more immediate on mobile and keyboard without adding page or loading animation.
- Preserved click as the activation point and preserved `noPressEffect` as the anchored-trigger stability contract so menu triggers can stay physically still while future connected menu surfaces animate from them.
- Tightened `IconButton` pressed-state data so `noPressEffect` suppresses `data-pressed` styling as well as tap-scale feedback.
- Updated focused tests, the tap-feedback motion contract, button contract validation, Wiki CSS/UI documentation, redesign status, and this changelog. No connected menu motion, dropdown/expandable section motion, bottom-nav motion, quick-filter selected-state motion, Today loading, route transitions, Firebase, billing, auth, native configuration, onboarding, simulator, food logging, scanner, ads, or analytics behavior was changed.

# 2026-07-05 — Motion system phase 1 foundation and button noPressEffect alignment

- Audited the current shared motion stack and confirmed the app already has token-driven panel/composer/tap feedback, so this pass starts the modernization by extending the shared token foundation rather than adding screen-specific animation hacks.
- Added role-based motion tokens in `src/styles/tokens.css` for control reactions, disclosure/expand-collapse, and future connected IconButton-to-menu surfaces, including a controlled soft-spring easing token reserved for shared owners.
- Updated shared tap feedback to consume the control-reaction easing alias while keeping the actual button tap keyframes compression-only, transform-only, and reduced-motion safe.
- Aligned shared `Button` with `IconButton` so `noPressEffect` suppresses both pressed styling and tap-scale feedback for anchored controls that need to stay physically stable.
- Updated button/motion guardrail tests, the button contract validator, Wiki CSS/UI documentation, and redesign status. No Today loading, skeleton readiness, route transitions, bottom-nav behavior, quick-filter behavior, expandable sections, Firebase, billing, auth, native configuration, onboarding, simulator, food logging, scanner, ads, or analytics behavior was changed.

# 2026-07-05 — Wiki rail click-only correction and menu connection plan

- Audited the current Wiki rail interaction after the latest stabilization pass and removed the hover/focus auto-open handlers from the collapsed navigation rail. Wiki navigation now opens only from deliberate click/tap activation while preserving search-driven opening and nav-result internal scrolling.
- Added focused test coverage proving hover and focus leave the Wiki navigation closed until the rail is clicked.
- Updated the Wiki CSS/UI documentation so the durable interaction contract says click/tap only, not hover/focus. No shared menu, IconButton, Firebase, billing, auth, native configuration, onboarding, simulator, macro math, scanner, ads, or analytics behavior was changed.

# 2026-07-05 — Corrective audit follow-up: single Today skeleton owner and scrollable Wiki nav results

- Audited the delivered Today startup path and found stacked loading ownership: AppShell Suspense fallback, `InitialScreenReadinessBoundary`, and Today hero fallback could all participate during startup. AppShell now lets the readiness boundary own the visible skeleton for readiness-gated screens while the active lazy screen module loads behind it, preventing a second visible Today skeleton phase before release.
- Added an external module-loading readiness input to `InitialScreenReadinessBoundary` so Today releases only after both its active lazy module and required startup data are ready.
- Audited Wiki navigation scroll behavior and corrected the panel distinction: Wiki content/surface scroll intent can close the expanded nav, but the navigation results list remains internally scrollable. Blank non-interactive navigation space still closes the panel.
- Updated focused tests and Wiki CSS/UI documentation for the corrected interaction contract. No Firebase, billing, auth, native configuration, onboarding, simulator, macro math, scanner, ads, or analytics behavior was changed.

# 2026-07-05 — Corrective stabilization follow-up: Today readiness, Wiki scroll close, and anchored action triggers

- Added Today (`dashboard`) back to the shared `InitialScreenReadinessBoundary` with a current-day summary/entries plus profile/target readiness gate, so startup shows one stable screen skeleton before the completed Today UI instead of local placeholder stacking.
- Preserved Today hero card local placeholder behavior only as a safety fallback after the readiness boundary releases or if target inputs become unsafe later.
- Hardened Wiki navigation collapse so vertical scroll intent closes the expanded navigation from the content pane, the navigation pane, and Wiki surface gaps/padding without relying on a later scroll event.
- Updated shared `IconButton` so `noPressEffect` suppresses tap-scale feedback as well as pressed styling, keeping anchored action/menu triggers physically still while opening.
- Updated focused tests and Wiki documentation for the verified behavior. No Firebase, billing, auth, native configuration, onboarding, simulator, macro math, scanner, ads, or analytics behavior was changed.

# 2026-07-05 — Corrective interaction cleanup: menus, Wiki nav, and Today startup

- Removed the remaining shadow from shared contextual `ActionMenu` panels and rounded anchored menu placement so action menus do not appear to nudge left or settle after opening.
- Kept menu motion anchored and restrained without glass, bounce, or shadow, while preserving More menu route/admin behavior.
- Updated Wiki navigation so vertical scrolling inside the expanded nav panel closes it, and tapping non-interactive panel space also closes it while section buttons/search remain usable.
- Replaced the Today hero's animated skeleton fallback with a static hero-shaped placeholder and tightened target readiness so all three macro targets must be usable before Recharts rings render.
- Preserved the branded initial loader, chart animation behavior, mobile tap-free navigation path, Firebase, billing, ads, analytics, onboarding, scanner processing, food logging, and macro math.

## 2026-07-05 — Corrective mobile nav, Wiki frame, and Today readiness follow-up


## 2026-07-05 — Interaction polish and Wiki rail cleanup

- removed the Wiki floating expand/collapse arrow; the collapsed rail now opens the navigation panel on tap/click/focus/hover so the active section bullet remains the only orange rail cue
- updated shared menu panel motion to use token-driven opacity plus vertical-only scale, avoiding sideways settle while making menus feel more anchored and animated
- moved More overlay back to the shared animated menu path with zero Y movement, no panel shadow, and immediate accent positioning; More rows now use the approved shared tap feedback path
- made shared Button, IconButton, and TapFeedbackButton press feedback start on pointerdown so mobile buttons and menus respond immediately instead of waiting for click release
- updated Wiki docs, redesign status, tests, and button validation guardrails; no loader architecture, glass UI, chart suppression, Firebase, billing, analytics, food logging, scanner processing, macro math, onboarding logic, or routing semantics were changed

- Changed bottom navigation to commit touch/pen tab changes on pointerdown while preserving click and keyboard behavior, so mobile navigation does not wait for delayed click timing during chart animation.
- Moved chart-heavy feature imports to the direct Recharts adapter boundary without restoring the deleted chart animation suppression runtime.
- Height-bound the Wiki workspace to the usable authenticated app frame by subtracting the content-frame top inset, top nav, bottom nav, and bottom-nav clearance, so the navigation/content panels resize above the bottom nav instead of passing under it.
- Tightened Today hero readiness so Recharts rings stay hidden until current-day summary data and usable macro targets are available, preventing broken zero/default chart UI during startup.
- Preserved the restored branded initial loader, onboarding loading behavior, food logging logic, Firebase, billing, ads, analytics, scanner processing, macro math, bottom-nav routing semantics, and global top-nav behavior.

## 2026-07-05 — Corrective loading rollback and branded spinner indicator

- Reverted the rejected app-wide loading cleanup by restoring the previous stabilization-cleanup loading architecture instead of keeping the plain full-screen loader and route-level loader replacement.
- Preserved the original branded `CenteredLoader` screen with the fitmacros mark and wordmark, changing only the old three-dot indicator to the existing shared `Spinner`.
- Restored authenticated lazy-route fallback/readiness behavior, onboarding loading presentation, compact spinner styling, and Today local placeholder behavior from the last stable cleanup ZIP.
- Removed the rejected `SharedLoader`/`ScreenLoadingFallback` direction from the delivered source; future loading cleanup must be scoped and approved before replacing app-wide skeleton/readiness behavior again.
- Preserved Firebase, billing, ads, analytics, scanner processing, macro math, onboarding logic, chart data logic, bottom-nav routing, global top-nav behavior, and food logging logic.

## 2026-07-04 — Wiki shared-card height and scroll-toggle hardening

- Updated the shared Card primitive to use the semantic `--radius-app-card` token while preserving the existing fallback, so card shells stay aligned with the approved app card radius token instead of reading as a Wiki-specific edge treatment.
- Extended the Wiki panel height closer to the bottom navigation safe area so the navigation rail/card and reading card sit more evenly between the persistent top and bottom app chrome.
- Hardened Wiki navigation auto-collapse so the panel closes only after intentional vertical content scrolling or nav target selection; opening the nav after the reading panel has already been scrolled no longer gets cancelled by layout-generated scroll events.
- Preserved the shared ScrollDownIndicator toggle, shared Card shells, admin-only Wiki access, DocumentationTable, Wiki-only top-nav behavior, and all unrelated Firebase, billing, onboarding, simulator, food logging, ads, analytics, and bottom-nav behavior.

## 2026-07-04 — Wiki shared card shell and scrolled toggle fix

- changed the Wiki navigation and content shells to render through the shared Card primitive instead of hand-rolled card surfaces, keeping the accepted rounded-edge style aligned with the rest of the app
- fixed the Wiki navigation toggle so opening the panel after the documentation content has already been scrolled does not immediately collapse from layout-transition scroll noise
- preserved the existing admin-only route, Wiki-only top-nav behavior, shared ScrollDownIndicator toggle, inner panel scrolling, DocumentationTable containment, and nav-selection/vertical-scroll collapse behavior

## 2026-07-04 — Wiki verification and test isolation cleanup

- audited the latest admin Wiki implementation after the stable-panel recovery and kept the production Wiki layout unchanged because the reviewed source now preserves admin-only access, stable rounded panel shells, contained documentation tables, and shared ScrollDownIndicator navigation behavior
- cleaned test isolation in AdSlot, Projection Simulator, and Meal Scanner tests by adding Testing Library cleanup before/after renders and scoping AdSlot DOM queries to the render container, preventing stale DOM from previous tests from affecting verification runs
- confirmed no duplicate Wiki table implementation, stale broken fixed-workspace files, or duplicate shared UI variant was present; no Firebase, billing runtime, onboarding, simulator production logic, food logging, ads runtime, analytics, bottom-nav, or global top-nav behavior was intentionally changed

## 2026-07-04 — Wiki stable rounded panel shells and science-first content order

- corrected the admin Wiki body so the navigation and reading panels are stable shared rounded app-card shells; only each panel's inner content scrolls, so the top rounded edges remain visible while reading
- moved the shared ScrollDownIndicator expand/collapse control onto the navigation card's right edge, kept it above both panels, and blurred controls after interaction so touch/focus feedback does not linger
- preserved navigation auto-collapse when a nav target is selected or when the reading panel scrolls vertically, while keeping the toggle usable after the content has already been scrolled
- reordered Wiki content toward product purpose, science, calculations, and engine/brain behavior before route/CSS/billing/admin technical details
- expanded Core Concepts with a product/science explanation, a flow-chart block, and deterministic scenario statements; added calculation and brain scenario tables without changing Firebase, billing, onboarding, simulator, food logging, ads, analytics, bottom-nav, or global top-nav behavior

## 2026-07-04 — Wiki rounded-card containment recovery

- recovered the Wiki body away from the broken route-overflow model and back to shared rounded app-card surfaces for navigation and content
- restored normal content wrapping inside the content card and contained wide documentation tables inside the shared table wrapper instead of letting them clip the route
- kept the accepted Wiki top-nav behavior unchanged and removed the extra Wiki horizontal overflow override from the shared content frame
- preserved nav selection auto-collapse, vertical-scroll auto-collapse, collapsed rail markers, shared ScrollDownIndicator toggle, and bordered banded tables; no Firebase, billing, onboarding, simulator, food logging, ads, analytics, bottom-nav, or global top-nav behavior was intentionally changed

## 2026-07-04 — Wiki wrapping and fade recovery cleanup

- restored the Wiki layout away from the rejected fixed-workspace model so normal document content wraps at its stable readable width again
- changed expanded navigation so it does not force the current content wrapping to recalculate; the Wiki route can horizontally overflow when the expanded navigation needs room
- removed the extra route-level top fade override and kept the existing bottom-nav content fade as the shared fade system
- added navigation auto-collapse when users select a navigation target or vertically scroll the app content frame; horizontal scroll does not collapse the navigation panel
- reduced expanded-state spacing and panel shadows so the nav/content relationship stays subtle; no Firebase, billing, onboarding, simulator, food logging, ads, analytics, or global top-nav behavior was intentionally changed

## 2026-07-04 — Wiki panel alignment and top fade cleanup

- corrected the expanded Wiki navigation panel so it occupies the top of the Wiki frame instead of being pushed below the collapsed rail row
- added deliberate expanded-state spacing between the subtle-dark navigation panel and the main-background content panel so the two-card layout no longer looks cramped
- moved the Wiki top fade to the route-scoped ContentFrame mask so top and bottom fading are consistent and panel edges do not read as hard cuts during scroll
- removed the redundant document-level fade overlays that were competing with the shared content-frame mask; no Firebase, billing, onboarding, simulator, food logging, bottom-nav, or global top-nav behavior was intentionally changed

## 2026-07-04 — Wiki seamless panel, rail marker, and table line cleanup

- refined the admin Wiki layout so the navigation/content relationship reads as seamless subtle-dark/main-background panels instead of scrolling rounded cards
- changed the Wiki edge toggle to reuse the shared ScrollDownIndicator side-arrow treatment, centered it against the main content panel edge, and made it low-opacity until interaction
- hid the collapsed vertical rail while the navigation panel is expanded, and changed collapsed rail markers into consistent outlined numbered markers with no external number popout
- corrected Wiki documentation tables to use a single-line border model that avoids double-line artifacts while preserving header tone, accent labels, and first-row-plain banding
- added expanded-state content padding and restrained transitions so the pushed content panel keeps balanced right-side breathing room; no Firebase, billing, onboarding, simulator, food logging, or bottom-nav behavior was intentionally changed

## 2026-07-04 — Wiki detail expansion for CSS, tokens, and variants

- expanded the admin Wiki CSS/UI system article from summary notes into concrete implementation documentation covering token ownership, background roles, accent palettes, literal color values, typography foundations, semantic typography families, shared button/IconButton/SearchField variants, card/radius/shadow rules, documentation table rules, and Wiki two-card layout semantics
- upgraded the shared Wiki `DocumentationTable` renderer to support color swatch cells so documentation can show both the visual color and the exact token/code value in the same table
- updated Wiki search text extraction to handle structured table cells instead of reducing them to object text
- tightened the development-session rules so future Wiki updates must avoid summary-only notes and include token names, values, variants, code owners, and rationale when documenting durable systems
- updated README/docs map for the more detailed Wiki documentation standard; no Firebase Functions, Firestore rules, billing behavior, onboarding, simulator math, food logging, top-nav, or bottom-nav behavior was intentionally changed

# fitmacros changelog


## 2026-07-04 — Wiki two-card edge and table correction

- corrected the admin Wiki layout to use a subtle-dark navigation card behind a main-background content card, with the shared `IconButton` arrow control attached to the main content card edge instead of floating inside the rail
- kept the Wiki top nav visible during scroll so documentation reading does not cause app chrome movement on the Wiki route
- updated wiki table rendering so all documentation tables use 1px borders, subtle-dark headers, accent header labels, and body banding that starts with a plain first row before alternating shaded rows
- changed article labels so the full label such as `01 PRODUCT OVERVIEW` uses the accent color instead of only the number
- preserved admin-only route protection, More overlay visibility, Firebase rules/functions, billing, onboarding, simulator math, food logging, and other authenticated screens

## 2026-07-04 — Wiki card rail and documentation table correction

- corrected the admin Wiki surface so the main card grows with the document instead of behaving like a short internal scroll window; the bottom rounded edge now belongs to the real end of the content
- refined the collapsed rail into a full-height fading document line with an embedded shared `IconButton` control rather than a floating-looking toggle
- toned the expanded navigation panel with `--subtle-dark-background`, kept it inside the wiki card, and added a minimal right-edge shadow so the content area reads as compressed by an internal side panel
- added a shared wiki `DocumentationTable` component with banded rows, subtle-dark header background, and accent-colored header labels for all documentation tables
- adjusted typography and title casing across wiki articles, softened formula styling, used accent only for approved structural cues, and changed note/boundary left lines to accent
- updated README/docs and focused wiki tests; no Firebase Functions, Firestore rules, Storage rules, indexes, billing behavior, onboarding, simulator math, food logging, top-nav peek, or bottom-nav behavior was intentionally changed

## 2026-07-04 — Wiki card, rail navigation, and documentation rule correction

- replaced the sticky wiki toolbar with a single borderless main-background wiki card containing a persistent left progress rail and right-side content scroller
- changed the collapsed wiki navigation into a vertical line with progress bullets and a centered shared `IconButton` show/hide control, while the expanded panel keeps search visible and pushes content to the right
- reduced accent usage to restrained numbering/progress cues and simple active-section state; formulas now render as plain separated formula blocks instead of accent-highlighted callouts
- added a CSS/UI system wiki article and expanded wiki coverage expectations so future accepted implementation work keeps the wiki current across product behavior, calculations, engine logic, stores, Firebase paths, billing policy, routing, shared UI, CSS/tokens, deployment, and admin operations
- updated `docs/dev-rule/development-session-rules.md`, README, docs map, and focused wiki tests; no Firebase Functions, Firestore rules, Storage rules, indexes, billing behavior, onboarding, simulator math, food logging, top-nav peek, or bottom-nav behavior was intentionally changed

## 2026-07-04 — Wiki sticky navigation and depth correction

- removed the separate Wiki page header, intro block, repeated per-section article label, and section copy-link buttons so the screen reads as content-first documentation rather than a decorated article page
- replaced the always-visible left rail with a sticky top control region containing the menu icon button and shared wiki search field; the menu button now opens a left push navigation panel that occupies about 75% of the available width on narrow screens
- made wiki navigation groups expandable and collapsible, with search automatically opening the panel and expanding matching article groups
- expanded the Wiki content substantially, especially calculations, engine ownership, billing, route ownership, and Firebase data model sections; formulas now render in separate formula blocks instead of being merged into prose
- preserved the admin-only route/access model and did not intentionally change Firebase Functions, Firestore rules, Storage rules, billing behavior, onboarding, simulator math, food logging, top-nav peek, or bottom-nav behavior

## 2026-07-04 — Wiki redesign and content expansion

- renamed the admin-only `/wiki` destination label from `fitmacros Wiki` to `Wiki` across the screen header, More overlay, and protected route title
- replaced the first-pass card-heavy wiki layout with a calmer continuous-document design inspired by editorial/wiki layouts: sticky contents rail, long-form scrolling sections, gentler states, and less aggressive selection styling
- added URL-hash deep-link support and per-section copy-link actions so the wiki now covers part of the planned future-enhancement scope without adding backend complexity
- expanded the starter wiki content with code-verified sections for product overview, concepts, screens, calculations, engine ownership, billing boundaries, Firebase data model, technical vocabulary, and admin validation notes
- updated README and focused More overlay/wiki tests; no Firebase Functions, Firestore rules, Storage rules, indexes, billing provider behavior, onboarding, simulator math, or food-logging behavior was intentionally changed

## 2026-07-04 — Admin-only fitmacros Wiki foundation

- added a protected hidden `/wiki` app route for the admin-only fitmacros Wiki without adding it to the bottom navigation or public SEO/sitemap surfaces
- added the admin-only Wiki row to the More overlay beside Admin, reusing the existing server-issued admin-claims gate
- added `src/features/wiki/` with a guarded wiki screen, feature-local documentation layout styles, modular starter content files, a manually hideable navigation pane, and local client-side search
- added focused route, SEO, More overlay, and wiki screen tests while keeping the implementation static and dependency-free
- no Firebase Functions, Firestore rules, Storage rules, indexes, billing/RevenueCat/Paddle, ads, onboarding, simulator math, food logging, native auth, top-nav peek, or bottom-nav fade behavior was intentionally changed

## 2026-07-03 — Top nav scroll-intent peek behavior

- removed the shared top-nav idle reveal so the header no longer appears only because the user paused on screens with sticky controls
- replaced the old 8px upward reveal with an 80px cumulative upward intent threshold that opens the top nav as a temporary peek
- added a 5-second unused-peek timeout: if the user does not interact with the top nav after the peek, the header hides again instead of continuing to block sticky filters/search controls
- committed a peek to normal visible mode when the user interacts with the top nav, while route changes and near-top scroll positions still show the nav normally
- updated shared ContentFrame/mobile smoke tests and docs without changing screen-specific layout, RevenueCat/Paddle, Firebase, auth, analytics, onboarding, simulator, or food logging behavior

## 2026-07-03 — Mobile spacing Phase 0–2 ad/bottom-nav follow-up

## 2026-07-03 — Bottom nav fade geometry correction

- corrected the shared bottom-nav fade by masking the scrolling `ContentFrame` itself, so rows/text start fading when they enter the bottom-nav vertical space and are fully transparent by the bottom edge of the nav pill
- kept the bottom-nav scrim as visual background support, but the actual hide behavior now lives on the scroll container instead of relying on an overlay that still allowed readable content behind the nav
- split narrow-screen nav lift by runtime: mobile web uses a normal edge gap while installed PWA and Capacitor native keep the stronger lifted app-shell gap
- preserved the borderless ad slot, Quick Log sticky ad placement, StackBlitz-regenerated package-lock, RevenueCat/Paddle billing boundaries, Firebase Functions/rules/indexes, auth, analytics, onboarding, simulator, food logging, and route behavior

- increased the shared bottom-nav visual lift to 18px on base/web and 28px on mobile/PWA so the fixed navigation pill sits more comfortably above the bottom edge
- aligned the shared sticky item gap to the section gap at the base token level so Quick Log filter-to-ad spacing matches the Today ad rhythm on wider web and mobile without moving the ad out of the sticky/filter section
- removed the visible shared AdSlot border while preserving the app card base surface and existing shadow token
- preserved the StackBlitz-regenerated root package-lock and did not change dependencies
- no Firebase Functions, Firestore rules, Storage rules, indexes, billing/RevenueCat/Paddle logic, auth, analytics, onboarding, simulator math, food logging, or screen-specific layout logic was intentionally changed

## 2026-07-03 — Bottom nav fade scrim refinement

- replaced the shared bottom-nav solid content mask with a gradient fade so content scrolling behind the fixed bottom navigation visually fades out instead of being cut by a hard horizontal edge
- kept the treatment in existing shared bottom-nav tokens and `BottomNav.module.css` rather than adding screen-specific overlays or changing route layouts
- updated layout guardrails and native bundled assets through `cap:sync`
- no Firebase Functions, Firestore rules, Storage rules, indexes, billing/RevenueCat/Paddle logic, auth, analytics, onboarding, simulator math, food logging, or screen-specific feature logic was intentionally changed

## 2026-07-03 — Mobile spacing Phase 0–2 completion

- completed the mobile spacing audit Phase 0 through Phase 2 pass through existing shared shell/scaffold/ad-slot owners instead of adding screen-specific spacing hacks or new shared components
- increased the bottom navigation comfort lift on mobile/PWA and added a modest web/base lift through shared bottom-nav tokens for pill height, edge gap, content clearance, and icon size
- completed sticky rail spacing cleanup by keeping Quick Log's ad inside the sticky/filter section while increasing shared sticky item rhythm so the filter card and ad no longer feel cramped
- changed the shared `AdSlot` surface to the app card base surface using `--main-background`, shared border, and shared shadow tokens while preserving ad placement/configuration logic
- kept the user-regenerated StackBlitz `package-lock.json` as the lockfile source of truth instead of restoring the older generated lockfile
- no Firebase Functions, Firestore rules, Storage rules, indexes, billing/RevenueCat/Paddle logic, native manifests, native plugin setup, onboarding, simulator math, analytics, consent, food logging logic, or screen-specific layout structure was intentionally changed

## 2026-07-03 — Native Phase 5B RevenueCat Test Store integration

- installed the official `@revenuecat/purchases-capacitor` SDK and added a native-only RevenueCat billing service that initializes only inside Capacitor iOS/Android runtime
- completed the RevenueCat public config boundary for Test Store with offering `default`, entitlement `premium`, monthly package `$rc_monthly`, and annual package `$rc_annual`
- updated the Premium screen so native runtime fetches RevenueCat monthly/annual packages, starts native purchases, and exposes Restore Purchases while web/PWA keeps Paddle checkout and portal behavior
- updated Premium and public pricing copy to `$4.99` monthly and `$39.99` annual so repo copy matches the current Paddle/RevenueCat dashboard setup
- added `npm run native:phase5b:validate`, updated Phase 5 docs/tests, and added `npm run repo:zip-local` for packaging accepted local repo changes back into a clean source-of-truth ZIP
- no Firebase Functions, Firestore rules, Storage rules, indexes, Paddle webhook behavior, backend entitlement sync, RevenueCat webhooks, Android launch mode, auth behavior, ads, analytics, simulator math, food logging logic, onboarding persistence, shared shell behavior, skeletons, composers, chart popovers, toast, Button, or IconButton behavior was intentionally changed

## 2026-07-02 — Local sync helper and development-rule consolidation

- updated `scripts/sync-local-native-repo-from-zip.sh` to print an explicit `cd "$LOCAL_REPO"` next step after sync because child shell directory changes do not move the user's current Terminal session
- merged durable UI/redesign standards into `docs/dev-rule/development-session-rules.md` so future sessions have one authoritative development-rule document
- removed the former standalone redesign standards doc and updated docs maps/validators to prevent stale references



## 2026-07-02 — fitmacros.app production domain migration cleanup

- migrated active repo-side backend/domain configuration from `staging.fitmacros.app` to `fitmacros.app` with `www.fitmacros.app` retained as the canonical redirect companion
- updated `functions/.env` so Paddle sandbox origins, public/protected submission origins, observability origins, branded email app URL, and Turnstile hostnames use the production domain and no longer include the retired staging domain
- removed staging-domain activation from shared QA helper gates for feedback, ads placeholders, and Google Analytics debug mode while keeping localhost/development safeguards available
- updated backend and frontend tests that previously used the retired staging domain, added `npm run domain:validate`, and documented the dashboard/repo migration checklist in `docs/updates/firebase/fitmacros-app-domain-migration.md`
- no Firebase Functions source logic, Firestore rules, Storage rules, indexes, Paddle webhook behavior, entitlement schema, RevenueCat implementation, native auth, Capacitor dependency versions, Android Gradle/Kotlin config, ads business logic, analytics event logic, simulator math, food logging logic, onboarding persistence, shared shell behavior, skeletons, composers, chart popovers, toast, Button, or IconButton behavior was intentionally changed



## 2026-07-02 — Native Phase 5A billing separation guardrails

- added a shared billing runtime policy boundary so web/PWA keeps Paddle while Capacitor native runtime is blocked from opening Paddle checkout or Paddle customer portal flows
- added a RevenueCat public configuration scaffold with explicit future iOS/Android API key, entitlement, and product ID environment keys without activating native purchases or installing native purchase packages
- updated Premium and Profile subscription UI paths so native users see honest App Store / Google Play billing preparation copy while existing Firebase/Firestore entitlement reads remain the shared premium source
- added `npm run native:phase5a:validate`, `npm run native:phase5:validate`, focused billing tests, and native Phase 5A documentation
- no Firebase Functions, Firestore rules, Storage rules, indexes, Paddle webhook behavior, Paddle Functions behavior, entitlement schema, native auth, Capacitor dependency versions, Android Gradle/Kotlin config, ads, analytics, simulator math, food logging logic, onboarding persistence, shared shell behavior, skeletons, composers, chart popovers, toast, Button, or IconButton behavior was intentionally changed

## 2026-07-02 — Native Phase 4 Firebase/backend/native compatibility hardening

- hardened native-compatible Firebase HTTP Function origin handling so protected/public submission guards, admin guards, durable rate-limit keys, and observability ingest preserve Capacitor native origins such as `capacitor://localhost`
- moved `syncMyAutoLogNow` from the Paddle billing origin guard to the protected public-submission origin guard while preserving Firebase ID-token authentication
- updated `functions/.env` with native-safe public/observability origins and intentionally kept `PADDLE_ALLOWED_ORIGINS` web-only for the Phase 5 billing/store-policy work
- added `npm run native:phase4:validate`, backend/native guardrails, function tests, mobile/Firebase docs, and local sync/restore workflow validation
- no Firestore rules, Storage rules, indexes, auth provider behavior, billing checkout flow, ads, analytics, onboarding persistence, simulator math, food logging logic, profile data logic, route behavior, shared UI, skeletons, composers, More menu, chart popovers, toast, spinner, Button, or IconButton behavior was intentionally changed


## 2026-07-01 — Native Phase 3C Capacitor Keyboard integration

- added the official `@capacitor/keyboard` plugin and configured native keyboard resize/backdrop behavior in `capacitor.config.json` instead of continuing with CSS-only keyboard guessing
- added a shared `capacitorKeyboardBridge` that owns native keyboard event listeners, iOS resize/accessory-bar setup, and Android `Keyboard.show()` focus handling through Capacitor APIs
- wired Capacitor keyboard show/hide events into the existing shared mobile viewport hardening hook through `data-native-keyboard-open="true"` while keeping the Phase 3B focused-input fallback as a backup for simulator/hardware-keyboard sessions
- updated Phase 3 validation, tests, docs, and native bundled assets through `cap:sync`
- did not change auth, Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, onboarding, simulator math, food logging logic, profile logic, route behavior, skeletons, composers, More menu, chart popovers, toast, spinner, Button, or IconButton behavior


## 2026-07-01 — Native Phase 3 focused-input shell fallback

- added a Capacitor-native focused-input root fallback so iOS Simulator, Android Emulator, and hardware-keyboard sessions still move the top/bottom app chrome away even when the software keyboard does not resize `visualViewport`
- wired `data-native-input-focused="true"` through the existing shared mobile viewport hardening hook and shared TopNav/BottomNav CSS, avoiding screen-specific input or Quick Log hacks
- updated Phase 3 validation and documentation to record the emulator/hardware-keyboard behavior and preserve the shared-shell ownership
- did not change auth, Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, onboarding, simulator math, food logging logic, profile logic, route behavior, skeletons, composers, More menu, chart popovers, toast, spinner, Button, or IconButton behavior

## 2026-07-01 — Native Phase 2B iOS Firebase init guard

- narrowed the iOS native Firebase startup guard so `AppDelegate.swift` uses its own static `didConfigureNativeFirebaseApp` flag instead of querying Firebase app state before configuration
- avoided pre-configuration Firebase native lookup calls that can emit the `No app has been configured yet` startup warning while preserving the explicit `GoogleService-Info.plist` → `FirebaseOptions` configuration path and the standard fallback
- updated Phase 2 validation and native auth documentation to guard the Phase 2B iOS retest correction
- did not change native Google credential handoff, Android auth, browser/PWA auth, Facebook, email magic link, Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, onboarding, simulator math, food logging, profile logic, routing, shared UI, skeletons, composers, chart popovers, toast, spinner, Button, or IconButton behavior

## 2026-07-01 — Native Phase 2 iOS retest correction

- tightened the iOS native Firebase initialization guard to avoid calling `FirebaseApp.app()` before configuration, because that nil-check can itself emit the Firebase Core "default app has not yet been configured" warning during native startup logs
- kept the existing explicit `GoogleService-Info.plist` → `FirebaseOptions` configuration path and standard `FirebaseApp.configure()` fallback
- made the local native sync helper's iOS DerivedData cleanup non-fatal so an Xcode/Simulator-held DerivedData directory does not stop an otherwise successful build/sync handoff
- updated the Phase 2 validator and mobile auth documentation to guard the corrected iOS startup behavior and local retest guidance
- did not change Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, onboarding, simulator math, food logging, profile logic, routing, shared UI, skeletons, composers, chart popovers, toast, spinner, Button, or IconButton behavior

## 2026-07-01 — Native Phase 2 auth hardening

- implemented the audit Phase 2 native auth hardening checkpoint as a focused Google/native startup pass
- skipped Firebase Web redirect-result resolution inside Capacitor native sessions to prevent the native startup `auth/argument-error` seen at `capacitor://localhost`
- strengthened iOS native Firebase initialization by explicitly loading bundled `GoogleService-Info.plist` into `FirebaseOptions` before falling back to standard `FirebaseApp.configure()`
- added `npm run native:phase2:validate` and `scripts/validate-native-phase-02.mjs`, and wired the local native sync/restore workflow to run the new guardrail
- updated native auth docs to keep Facebook and email magic link testing-only and to require fresh iOS/Android retesting before moving beyond Phase 2
- did not change Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, onboarding, simulator math, food logging, profile logic, routing, shared UI, skeletons, composers, chart popovers, toast, spinner, Button, or IconButton behavior

## 2026-07-01 — Native Phase 0/1 foundation guardrails

- implemented the audit Phase 0/1 native foundation checkpoint as guardrail/tooling/documentation work only, without changing app runtime behavior or release-sensitive auth/Firebase/billing/native provider logic
- added `npm run native:phase01:validate` and `scripts/validate-native-phase-01.mjs` to verify the Capacitor/native foundation remains aligned across package scripts, root/iOS/Android Capacitor configs, bundled native public assets, native Firebase config files, local sync helpers, and active docs
- strengthened the local native ZIP sync helper so it runs Phase 0/1 validation before build and again after `cap:sync` cleanup; restore-helper guidance now includes the same validation sequence
- added `docs/updates/mobile/native-phase-0-1-foundation.md` and updated active mobile docs so the next native work starts from guarded foundations before auth, backend, billing, analytics, ads, or store-release phases
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native social provider behavior, Capacitor app identifiers, billing logic, ads logic, analytics logic, onboarding persistence, simulator math, food logging business logic, profile data logic, route behavior, shared UI behavior, skeleton behavior, composer behavior, chart popover behavior, spinner behavior, async success-delete behavior, or toast behavior was intentionally changed

## 2026-07-01 — Initial screen readiness boundary and code-shaped skeleton refinement

- added a shared authenticated initial-screen readiness boundary in `AppShell` so priority screens can remain covered by their page skeleton until the first critical screen data settles, instead of dropping from lazy-route Suspense into a half-ready UI
- kept the real screen mounted invisibly behind the skeleton while the initial boundary is active so screen effects and store reads can start normally; once released, that route key is remembered so later widget/card/section reloads do not bring back the full screen skeleton
- refined priority screen skeletons from the current component code shapes: Today hero/rings/meals, History toolbar/gauges/overview/logs, Quick Log and Meals search/filter/log structures, Insights highlights/charts/guidance, Simulator chart/input panels, Go Premium sections/plans/benefits, Admin panels/table, and Contact/Feedback form cards
- kept lower-priority authenticated screens on the shared generic skeleton and kept `SectionLoadingState` from becoming a broad in-page skeleton replacement
- added focused tests for the shared readiness boundary and existing skeleton priority coverage
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding persistence, simulator math, food logging business logic, profile data logic, shared spinner behavior, async success-delete behavior, or toast behavior was intentionally changed

## 2026-07-01 — Chart metric value pop-up motion correction

- corrected the actual clicked chart mini-card value details path: `ChartMetricFooter` renders through the shared `ValueInfoPopover`, not the Recharts hover tooltip path in `ChartFrame`
- wired `ValueInfoPopover` into the existing shared `menuPanelMotion` and `useMenuPresence` primitives so the enlarged value pop-up opens with the shared small-to-full bounce and closes through the shared exit transition
- preserved the pop-up position during close presence instead of unmounting immediately, so the closing transition is visible from the measured card position
- removed the previous hover-tooltip-specific test/doc handoff from this delivery to avoid confusing the clicked mini-card pop-up with Recharts hover tooltips
- added focused coverage proving the chart mini-card value pop-up enters and exits through the shared panel motion classes
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding persistence, simulator math, food logging business logic, profile data logic, route behavior, shared spinner behavior, async success-delete behavior, or toast behavior was intentionally changed

## 2026-07-01 — Initial screen skeleton refinement and drag-close motion correction

- refined the shared initial screen skeleton system so priority authenticated screens have page-shaped placeholders for Today, History, Quick Log, Insights, Meals, Simulator, Go Premium, Admin, Contact, and Feedback, while non-priority screens use the shared generic skeleton
- limited skeleton usage back to initial screen loading boundaries by removing the in-page `SectionLoadingState` skeleton replacement; section loading can continue using existing screen behavior without turning every fetch into a skeleton state
- kept skeleton visuals subtle and breathing through the shared `Skeleton` primitives, without adding hard borderlines, dividers, or screen-specific one-off loading components
- corrected shared BottomComposer drag-to-close behavior so the close transition starts from the released sheet position instead of snapping back to the original position first; composer motion remains plain open/close without bounce
- corrected More menu drag-to-close behavior so the shared menu close transition starts from the current dragged position instead of snapping back before closing
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding persistence, simulator math, food logging business logic, profile data logic, route behavior, shared spinner behavior, async success-delete behavior, or toast behavior was intentionally changed

## 2026-07-01 — Composer recovery, subtle skeleton safety, and chart tooltip motion

- restored the clean shared-composer contract from the last approved mobile More state and changed BottomComposer to use shared plain panel motion: smooth open/close remains, but composer bounce is removed
- kept BottomComposer sizing owned by the shared composer layer; no screen-specific composer height or meal-composer sizing override was introduced
- removed scanner-composer early returns that bypassed the shared close lifecycle, allowing scanner composers to close through BottomComposer presence instead of disappearing immediately
- added subtle shared skeleton primitives and page-shaped authenticated screen skeleton fallbacks for slow lazy-screen loads; later follow-up work limits skeleton usage to initial screen boundaries instead of using SectionLoadingState as a general in-page loading replacement
- kept hover chart tooltip motion in the existing `ChartFrame`/`ChartTooltip` path; clicked chart mini-card value details are a separate `ChartMetricFooter` → `ValueInfoPopover` path
- preserved the approved More/ActionMenu/mobile readiness motion and did not change Button/IconButton active-state semantics
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding persistence, simulator math, food logging business logic, profile data logic, route behavior, shared spinner behavior, async success-delete behavior, or toast behavior was intentionally changed

## 2026-07-01 — Shared panel motion early settle and mobile More layout readiness

- updated the shared menu/panel motion primitive so More, ActionMenu, Custom Range, and BottomComposer panels start their soft settle earlier during the growth phase instead of bouncing late after the panel is already full size
- preserved the approved shared close transition and reduced-motion handling; this remains panel/container-only motion with no menu-row or item bounce
- changed More overlay layout to calculate deterministic trigger-based geometry before the panel is allowed to animate, preventing actual mobile from briefly opening at fallback top/left values and then snapping into its measured position
- kept More overlay visually as a larger ActionMenu-style panel: no backdrop blur, no dimming, no IconButton active/open state changes, and no ActionMenu behavior/width changes
- updated focused More overlay tests and button-contract validation for the early shared panel settle motion and layout-readiness guard
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging business logic, profile data logic, route behavior, shared spinner behavior, async success-delete behavior, or toast behavior was intentionally changed

## 2026-07-01 — Onboarding simulator shell and composer delete stabilization

- corrected the admin Onboarding Simulator shell so it renders the existing `OnboardingFlowScreen` through a portal above the authenticated app chrome instead of duplicating the onboarding flow or sitting underneath the bottom nav
- moved the admin simulator exit control to the upper-right workable app space as the shared bordered `IconButton`, leaving the onboarding flow’s own back button area untouched
- kept `Save` and `Don’t Save` as shared secondary buttons with `aria-pressed` using the shared secondary hover/focus/pressed visual language; no radio/dot indicator or custom option styling was added
- kept bottom composers mounted long enough for the shared close transition by removing premature caller-level unmounts in Quick Add, Voice Log, and template composer paths
- stabilized deferred delete visibility during the loading-to-success edge so Today rows remain present until the success/check state and removal collapse can play without section flicker
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow duplication, simulator math, food logging business logic, profile data logic, route behavior, shared spinner behavior, or toast behavior was intentionally changed

## 2026-07-01 — Shared menu gap, close motion, and mobile custom range fit

- added a shared 12px trigger-to-panel menu gap and reused it for the authenticated More overlay, shared `ActionMenu`, and anchored custom range modal placement so menus do not overlap their trigger buttons and spacing stays consistent when panels open upward or downward
- slowed the More overlay and `ActionMenu` panel opening motion to a smoother small-to-full expansion with a subtle panel-only bounce settle, while keeping menu rows non-bouncy and reduced-motion safe
- added close presence/motion for More overlay and `ActionMenu` panels so menus animate from full to gone instead of disappearing immediately
- tightened the custom range modal layout on mobile/smaller viewports by allowing the two date fields to shrink inside the modal and stacking them earlier on very narrow screens, keeping the panel inside the app side margins
- updated focused tests and `npm run button:validate` guardrails for shared menu gap, menu open/close motion, and small-viewport custom range placement
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, route behavior, shared spinner behavior, async add/delete transition behavior, or toast behavior was intentionally changed

## 2026-06-30 — More menu measured placement and gentler entrance

- changed the authenticated More overlay to measure the real shared More `IconButton` trigger and set the panel top/left/max-height from that trigger and the bottom nav boundary, so the menu opens beneath the icon across mobile, small browser viewports, larger browser viewports, and installed PWA layouts
- removed the extra safe-area bottom padding inside the More menu scroll body because the panel already stops above the bottom nav; this keeps scrolling tight to the Sign out row instead of allowing a large blank tail
- softened the More overlay and shared `ActionMenu` panel entrance animations to scale in from the trigger/panel origin without a final bounce or row-level motion, while preserving reduced-motion handling
- preserved the More trigger as the existing shared circular `IconButton variant="plain"` with `active={moreOverlayOpen}`; no new IconButton variant or More-only visual state was introduced
- updated focused tests for the measured More overlay layout and the TopNav More trigger active/IconButton contract
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, route behavior, async add/delete transitions, shared spinner behavior, toast behavior, or broad screen redesign was intentionally changed

## 2026-06-30 — Admin button variants and tap-bounce timing cleanup

- changed Admin Plan Simulator unselected options and Server Jobs Dry Run from `bordered` to `secondary`, while keeping selected Plan Simulator options and Run Job as `primary`
- kept Admin icon buttons on the existing `plain` IconButton treatment
- slowed the shared tap/bounce feedback to a smoother 620ms curve and reduced default scale on larger buttons so the motion does not become aggressive on wider controls
- kept compact IconButton/filter/nav controls on scoped variables so they remain visible without making larger buttons oversized
- removed the async success/error final-state bounce; async actions now bounce on the initial tap only while still showing the success/check state before delete-row removal
- updated `npm run button:validate` guardrails for Admin button variants, smoother bounce timing, size-normalized bounce defaults, and no second async-result bounce
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, route behavior, or broad screen redesign was intentionally changed



## 2026-06-30 — IconButton circular contract cleanup

- hardened `IconButton` so every shared icon button is circular at the component CSS layer, preventing screen-level classes from turning primary/clear/action icon buttons into rounded squares
- removed the Quick Add trigger shape override so the actual Quick Add menu opener renders as the shared Plus `IconButton` primary action instead of a fitmacros-rounded square control
- moved shared X/clear/cancel icon actions to the `bordered` IconButton variant, including the search-field clear X and composer cancel X, while composer confirm remains `primary`
- updated shared tap feedback so positioned icon buttons such as the search-field clear X can bounce without losing their positioning transform
- strengthened `npm run button:validate` to guard circular IconButton shape ownership, Quick Add shape ownership, search clear X variant, and composer X variant
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, route behavior, or broad screen redesign was intentionally changed

This file now tracks only current, review-worthy changes. The previous multi-thousand-line historical session log was removed during the 2026-06-28 documentation cleanup because it was making the repo harder to navigate and was not used by runtime code, tests, validators, or deployment tooling.

For current implementation ownership, use `docs/README.md` first.




## 2026-06-30 — Scoped button bounce and Quick Add correction

- scoped tap/bounce feedback to shared `Button`, shared `IconButton`, Quick Text/filter buttons, and the authenticated bottom nav only, so row expanders, food detail triggers, menus, camera controls, date reels, article cards, and More overlay rows no longer bounce
- normalized the bounce curve to a smaller, smoother full-surface scale so large controls no longer feel aggressively oversized while still giving buttons a modern tap response
- kept the Quick Add menu trigger on the centralized Lucide Plus `IconButton` primary action and added validator coverage so it does not drift back to a text/menu button
- removed background blur from the authenticated More overlay backdrop while preserving the overlay close behavior and panel positioning
- strengthened `npm run button:validate` so `TapFeedbackButton` bounce remains opt-in and only approved scoped controls can enable it
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, route behavior, or screen redesign was intentionally changed

## 2026-06-30 — Shared button bounce and action menu polish follow-up

- made the shared tap/bounce feedback smoother and more visible while keeping it transform-only so buttons can visually pop without changing card or layout dimensions
- fixed async confirmation bounce so disabled success/error icon buttons can still run the final-state bounce when the check/error transition appears
- changed the shared Quick Add fallback control from a text button to the centralized Plus `IconButton` primary action, matching the menu-trigger quick-add treatment
- standardized `ActionMenu` to the fixed Quick Add menu width of 196px and removed per-caller width overrides from template, log-section, and quick-add action menus
- adjusted the authenticated More overlay panel to open below the top More icon while preserving its modal/backdrop blur behavior and keeping `ActionMenu` sizing separate from the More overlay
- extended `npm run button:validate` so the smoother bounce, async disabled confirmation bounce, and fixed `ActionMenu` width contracts are guarded against future drift
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, route behavior, or screen redesign was intentionally changed

## 2026-06-30 — Shared async feedback spinner and delete confirmation timing

- strengthened the shared tap/bounce feedback curve so Button, IconButton, BottomNav, and TapFeedbackButton interactions feel more responsive without layout shift
- extracted the scanner/camera spinner into a shared `Spinner` component and replaced the icon-button/public-submit one-off spinner implementations with the shared spinner
- added result-transition bounce support for `AsyncIconActionButton` so success/error confirmation icons pop when the async state resolves, not only when the user taps
- changed deferred delete/removal sequencing so deleted entries stay visible during the success/check state, then enter the removal-collapse phase after the confirmation is shown
- added focused hook coverage to guard that deleted entries are not removed before the success/check visibility window completes
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, route behavior, or screen redesign was intentionally changed

## 2026-06-30 — App-wide shared button tap feedback and raw button migration

- added a shared tap/bounce feedback primitive so `Button`, `IconButton`, bottom nav tabs, and specialized custom button controls now use the same modern tap response instead of the old global pressed transform
- removed the global `button:active` pressed transform/brightness rule so button feedback is now owned by the shared button/tap-feedback layer
- corrected the shared `secondary` and `bordered` contracts so their backgrounds stay stable on hover/focus/press; only the border/accent line changes, while `primary` remains the distinct accent-filled variant
- added `TapFeedbackButton` for specialized controls that should remain custom for semantics/layout, then migrated remaining runtime raw `<button>` usage outside `Button`, `IconButton`, and `TapFeedbackButton`
- strengthened `npm run button:validate` so app code cannot reintroduce runtime raw `<button>` elements outside the shared button primitives and cannot restore global pressed transforms or bordered hover background drift
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, route behavior, or screen redesign was intentionally changed


## 2026-06-30 — Bordered button resting-state correction

- corrected the shared `bordered` Button/IconButton contract so bordered controls show their surface/background at rest without a visible border line by default
- kept accent border feedback for hover, focus, press, active, and async highlight states so row/template action controls still communicate interaction clearly
- extended `npm run button:validate` to guard the bordered resting-state contract and prevent the default border from drifting back to a visible line
- did not change Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, route behavior, or screen layouts

## 2026-06-30 — Shared Button and IconButton variant contract

- implemented the shared Button/IconButton variant language as `plain`, `secondary`, `bordered`, and `primary`, with `secondary` owning the transparent blurred bordered treatment and accent border interaction state
- kept `premium` as the existing product-specific Button variant so premium billing/upgrade flows do not lose their current visual identity
- migrated current Button usages away from legacy route/style aliases (`publicPrimary`, `publicSecondary`, `compactUtility`, and `ghost`) into the new variant/size/shape contract while preserving the current fitmacros rounded shape for public/auth CTAs
- migrated IconButton usages away from legacy `subtle`/`round` intent labels and moved row/template action controls to `bordered`, chrome/utility controls to `plain`, composer cancel to `secondary`, and composer confirm/quick-add icon actions to `primary`
- added `scripts/validate-button-contract.mjs` and `npm run button:validate`, then wired it into `npm run baseline:validate` so legacy Button/IconButton literals are caught before delivery
- no Firebase Functions, Firestore rules, Storage rules, indexes, auth behavior, native platform files, Capacitor config, billing logic, ads logic, analytics logic, onboarding flow logic, simulator math, food logging logic, profile data logic, or route behavior was intentionally changed

## 2026-06-30 — Installed PWA Google popup resolver restore

- restored the June 14 working Firebase Web Auth resolver setup for browser and installed PWA sessions by configuring `popupRedirectResolver: browserPopupRedirectResolver` during non-native Auth initialization
- kept Capacitor native Auth initialization on a separate branch without browser popup/redirect resolver state, preserving the approved native Google bridge path
- restored Google/Facebook browser popup calls to rely on the initialized web Auth client resolver instead of passing the resolver at call time
- added focused Firebase client tests proving web/PWA Auth initialization includes the resolver while Capacitor native initialization does not
- updated native readiness validation and auth docs so future fixes do not remove the resolver from browser/PWA sessions again
- did not change Firebase Functions, Firestore rules, Storage rules, indexes, native platform files, Capacitor config, icon cleanup, Button/IconButton code, billing, ads, analytics, onboarding logic, simulator math, food logging, profile logic, or unrelated UI screens

## 2026-06-30 — PWA/browser Google auth regression fix

- reverted the unapproved installed-PWA Google redirect selection back to the last working popup-first web/PWA behavior after mobile PWA sign-in returned to `/login` without a Firebase user
- used the June 14 working repo as a browser/PWA reference and preserved the newer approved native Google auth bridge, icon semantics cleanup, repo hygiene cleanup, and development-rule changes
- removed the unverified PWA email-link source markers and manifest `launch_handler` requirement that were added during the failed PWA auth hardening pass
- restored the auth/PWA validators and docs so they again describe popup-first Google sign-in for normal browser and installed PWA sessions
- did not change Firebase Functions, Firestore rules, Storage rules, indexes, native auth behavior, Capacitor config, billing, ads, analytics, onboarding flow logic, simulator math, food logging, profile data logic, Button/IconButton code, or unrelated UI screens

## 2026-06-30 — Shared icon semantics cleanup

- kept the centralized `src/components/ui/appIcons.js` icon ownership model and removed verified unused icon aliases after checking actual repo references
- centralized the remaining direct Lucide imports from toast feedback, public form fields, and the admin screen through semantic `appIcons` aliases
- corrected the public landing icon lookup for `meals` so it points to the existing Meals/Templates navigation icon instead of a missing `appIcons.navigation.meals` alias
- changed actual error toast feedback to use `AlertCircle`, kept the More navigation icon on `Menu`, changed template action menus to `Ellipsis`, changed Install App to `Blocks`, and changed Simulator to `Columns3Cog`
- verified `onboarding.plan.bmr`, `actions.edit`, and `templates.edit` are still live references, while `dashboard.hero.*`, `profile.bmr`, and `history.edit` were stale aliases and were removed
- did not change Firebase Functions, Firestore rules, Storage rules, indexes, native auth behavior, Capacitor config, billing, ads, analytics, onboarding flow logic, simulator math, food logging, profile data logic, routing, or app shell behavior

## 2026-06-30 — Start-of-session local artifact cleanup

- performed the required start-of-session repo hygiene pass after reading `docs/dev-rule/development-session-rules.md` and auditing the uploaded source ZIP
- removed local/generated delivery artifacts: macOS `.DS_Store` files, `android/local.properties`, Android Studio `workspace.xml`, and Xcode/SwiftPM per-user `xcuserdata` folders
- updated `.gitignore`, `eslint.config.js`, `scripts/check-generated-artifacts.mjs`, `DELETIONS.md`, and `docs/updates/repo-baseline-cleanup.md` so local artifacts are documented, `functions/node_modules` is ignored by lint, and generated/local artifacts are guarded against re-entry
- preserved native source/config files, Firebase config, rules, indexes, env files, intended placeholders, runtime source, and UI behavior
- did not change native auth behavior, Facebook native flow, email magic-link deep links, Capacitor config, iOS/Android project source, Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, onboarding, simulator logic, food logging, profile logic, or UI screens

## 2026-06-30 — Continuation prompt implementation ledger rule

- strengthened `docs/dev-rule/development-session-rules.md` so future continuation prompts must include a detailed current-session implementation ledger, not only a generic handoff
- required continuation prompts to identify changed files/areas, verified behavior, testing-only behavior, pending work, known risks, validation status, deployment/sync status, and areas the next AI must not roll back
- clarified that the next AI must use the continuation summary as context but still verify every claim against the uploaded repo before coding
- changed documentation only; no runtime app behavior, native auth, Firebase config, Functions, rules, indexes, billing, analytics, onboarding, simulator, scanner/camera, food logging, profile logic, or UI screens were modified


## 2026-06-30 — Development rules deployment and continuation hardening

- updated `docs/dev-rule/development-session-rules.md` with durable deployment rules for Vercel frontend deploys, Firebase deploy requirements, and native iOS/Android local resync/rebuild handoffs
- added a start-of-session implementation audit and cleanup gate so future sessions must verify recent implementations against the actual repo and safely remove stale code, stale files, old logs, generated artifacts, duplicate docs, or obsolete scripts before new feature work when appropriate
- added continuation prompt rules requiring future handoff prompts to tell the next AI to read `docs/dev-rule/development-session-rules.md` first, audit the repo, preserve approved work, perform safe cleanup, and include deployment expectations
- changed documentation only; no runtime app behavior, Firebase rules, Functions logic, Storage rules, indexes, native platform code, auth behavior, billing, ads, analytics, onboarding, simulator math, scanner/camera, food logging, profile logic, or unrelated screens were changed

## 2026-06-30 — Native provider testability correction

- re-enabled Facebook and email magic-link actions inside Capacitor native sessions so the unverified provider paths can be tested later before release
- kept Google native auth unchanged and still verified as the only completed native provider baseline
- changed native email-link requests to use the secure production HTTPS login return URL instead of a native `capacitor://` origin so the backend can send a valid link during testing
- updated native provider docs and validators to distinguish “enabled for testing” from “verified/release-ready”
- did not change Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, scanner/camera behavior, onboarding, simulator math, food logging, profile logic, or unrelated app screens


## 2026-06-30 — Native iOS/Android readiness pass

- preserved the latest local native baseline where Google sign-in is verified on iOS simulator and Android emulator
- initially gated unverified native Facebook and email magic-link actions for safety, then restored them in the follow-up provider testability correction so they can be tested before release
- added `npm run native:validate` and `scripts/validate-native-readiness.mjs` to guard native Firebase config, Capacitor platform files, bundled native web assets, native Google bridge ownership, and provider testability policy
- hardened the local native ZIP sync/restore scripts so `.git` is preserved, iOS cleanup detects `App.xcworkspace` vs `App.xcodeproj`, and iOS clean failures no longer erase an otherwise successful sync
- added native auth provider readiness and native release readiness docs covering Google, Facebook, magic link, real-device QA, signing fingerprints, and store-release blockers
- did not change Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, scanner/camera behavior, onboarding, simulator math, food logging, profile logic, or unrelated app screens


## 2026-06-29 — Native Google Firebase JS handoff hardening

- isolated Firebase Web Auth popup/redirect resolver setup from Capacitor native sessions so native Google credential handoff does not initialize browser popup/redirect machinery inside the native WebView
- kept browser/PWA Google and Facebook popup/redirect behavior by passing the popup/redirect resolver at browser sign-in call time
- forwarded both native Google ID token and access token into the Firebase JS Google credential when available
- added local native repo sync and restore helper scripts for the Mac path `/Users/rkss25/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros`, with backups stored under `/Users/rkss25/myFiles/Micro SaaS/fitmacros/Backup/Repositories`
- updated development rules and mobile native docs for the local sync/rollback workflow
- did not touch routing, onboarding, billing, scanner/camera, Firebase rules, Functions logic, Storage rules, indexes, ads, analytics, or unrelated UI


## 2026-06-28 — Native Google auth bridge foundation

- added a Capacitor-native Google sign-in branch using `@capacitor-firebase/authentication` while preserving popup-first Firebase Web Auth for normal browser and installed PWA sessions
- bridged the native Google ID token into the existing Firebase JS Auth owner with `GoogleAuthProvider.credential(...)` and `signInWithCredential(...)` so the existing auth store, profile bootstrap, onboarding gate, and Firestore rules continue to rely on the same Firebase JS user state
- added native-context detection through the shared PWA/native helper instead of adding platform checks inside login UI components
- updated Google login state/error handling so native token/config failures surface mobile-specific copy and native sign-in is tracked as `method: native`
- updated Capacitor config and native platform sync output so the Firebase Authentication plugin is available to iOS and Android builds with the Google provider enabled
- added focused tests and validator coverage for the native bridge, Capacitor native detection, auth method selection, Google WebView blocking behavior, and native sign-out cleanup
- kept browser/PWA Google behavior, Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, scanner/camera behavior, onboarding, simulator, food logging, profile logic, public routes, and More routing unchanged
- native release remains blocked until Firebase iOS/Android app configuration, OAuth/SHA/URL-scheme setup, and real-device iOS/Android auth QA are completed


## 2026-06-28 — Development workflow and docs structure rules

- updated `docs/dev-rule/development-session-rules.md` with the approved office/home workflow: StackBlitz GitHub-backed workspace for office/web work, GitHub as bridge/storage/Vercel trigger, Cloud Shell for office Firebase deploys, and local Mac for Capacitor iOS/Android retesting and future local Firebase CLI deploys
- moved durable redesign standards into the former standalone redesign standards doc so `docs/dev-rule/` contains only evergreen rules and standards
- moved implementation/status documentation into `docs/updates/`, including `brain`, `firebase`, `mobile`, and `redesign` update folders
- updated docs map, README references, and validators so the new documentation layout is enforced by `npm run baseline:validate`
- changed documentation and validation path ownership only; no runtime app behavior, Firebase rules, Functions, Storage rules, indexes, billing, analytics, scanner/camera, onboarding, simulator, food logging, profile, or route logic was changed

## 2026-06-28 — Capacitor baseline shell setup

- added Capacitor 8 baseline dependencies for the existing React/Vite app: `@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`, and `@capacitor/android`
- added `capacitor.config.json` with lowercase app name `fitmacros`, app identifier `app.fitmacros.app`, and Vite `webDir` set to `dist`
- generated `ios/` and `android/` Capacitor platform folders without replacing the existing Vite/Vercel/PWA browser workflow
- added build-before-sync package scripts and `npm run capacitor:validate` to guard the native baseline contract
- confirmed Capacitor native runtime is handled by the existing PWA/native context helper and documented local Xcode/Android Studio follow-up steps
- kept native Google/Firebase auth, native camera bridge work, Firebase deploys, billing, ads, analytics, scanner behavior, onboarding, simulator, food logging, profile logic, and app shell routing out of this phase

## 2026-06-28 — Baseline stale-file cleanup and guardrail

- removed verified unused source/CSS files that had no runtime imports after repo search, including old SectionHeaderBlock, LogInfoPopup, PublicFormSubmitState, and the unused dashboard hero chart folder
- removed orphan CSS modules left behind by components that now delegate to shared owners or no longer import local styles
- aligned the Open Graph/Twitter image metadata with the committed `public/og-image.svg` asset and updated the OG generator so it no longer describes a missing PNG output
- added `npm run baseline:validate` and strengthened `npm run seo:validate` to guard against reintroducing duplicate ledgers, known stale files, generated artifacts, or mismatched/missing OG metadata
- added `docs/updates/repo-baseline-cleanup.md` as the current cleanup baseline and preserved Firebase compatibility, PWA/mobile, native-auth, camera, billing, onboarding, food logging, simulator, profile, and routing behavior

## 2026-06-28 — Documentation and log cleanup

- replaced the oversized root changelog with a compact current changelog
- removed duplicate/historical one-off audit, hardening, phase, and handoff documents that were no longer active source-of-truth files
- removed the duplicate `DELETE_MANIFEST.md` ledger and kept `DELETIONS.md` as the single concise deletion ledger
- added `docs/README.md` as the active documentation map
- consolidated product-intelligence notes into `docs/updates/brain/status.md`
- kept the validator-required/current docs for development rules, Firebase operation inventory, PWA runtime, PWA screen access, auth, Firebase setup, and redesign status
- changed documentation only; no app runtime, route, auth, Firebase, billing, scanner/camera, food logging, onboarding, simulator, profile, rules, Functions, Storage, or index behavior changed

## 2026-06-28 — Google auth popup-first cleanup and mobile-phase clarity

- restored browser/PWA Google sign-in to popup-first behavior so Continue with Google opens the Google account window instead of silently entering same-tab redirect
- stopped popup failures from automatically falling back to redirect, replacing the confusing redirect-missing-user loop with actionable pop-up/storage/browser error copy
- kept embedded/in-app WebViews blocked for Google sign-in and preserved legacy redirect cleanup for old pending redirect state
- kept Capacitor setup paused until web/PWA Google sign-in is verified, and clarified the PWA/native documentation phase status so Capacitor, native auth, and native camera work remain separate phases
- preserved Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, scanner/camera behavior, onboarding, simulator, food logging, profile logic, PublicRouter, AuthenticatedShell, and AppShell

## 2026-06-27 — PWA screen finalization and mobile readiness prep

- removed the authenticated More COMPANY marketing section while preserving app, support, contact, legal/account, and settings rows
- blocked authenticated marketing More screens and article detail More context rendering through a shared authenticated More access helper
- added installed PWA/native context detection and a shared guest route gate so app-first installed sessions redirect marketing/protected guest routes to `/login`
- updated route resolution so authenticated marketing deep links settle safely on `/today` without touching PublicRouter, AuthenticatedShell, AppShell, Firebase rules, billing, ads, analytics, scanner/camera, onboarding, simulator, or food logging
- documented the post-change screen access matrix, Capacitor readiness status, native auth/camera blockers, and follow-up iOS/Android commands

## 2026-06-27 — Camera guide larger center-safe follow-up

- enlarged the shared Meal Scan / Set Meal Image camera guide after Android viewport review
- kept the guide anchored to the true image center while preserving the lower safe boundary above zoom/capture controls
- increased the shared L-corner arm length so the guide reads clearly without changing flash, zoom, switch, tap-focus, scanner, or save behavior

## 2026-06-27 — Shared composer height and centered camera guide follow-up

- increased the shared BottomComposer mobile default height/min-height for all composers instead of only the camera composer
- removed the camera-only BottomComposer height override from CameraComposerView
- made the shared Meal Scan / Set Meal Image guide slightly larger while keeping it centered on the preview and bounded above the zoom/capture controls
- updated shared tests, overlay validator checks, and camera-flow documentation for the new shared-layer contract


## 2026-06-30 — Quick Add trigger guard and normalized scoped bounce

- Tightened the Quick Add menu trigger contract so the actual menu trigger uses the shared Plus `IconButton` with `variant="primary"`, not only the no-menu fallback path.
- Reworked shared tap feedback to use CSS variables, allowing compact icon/filter/nav buttons to pop visibly while larger buttons keep a gentler scale so layout containers do not feel oversized or noisy.
- Added validator/test coverage for the real Quick Add menu trigger and compact IconButton bounce strength.


## 2026-06-30 — More menu neutral backdrop and shared menu transitions

- kept the authenticated More menu as its own overlay while removing all visual background treatment behind it: no blur and no darkening
- kept the More trigger as a shared plain circular `IconButton` while preserving panel positioning beneath the top More icon with bottom-nav clearance for long lists
- added reduced-motion-safe entrance transitions to the More menu panel and shared ActionMenu panel without adding bounce to menu rows or final async success states
- changed error toasts to use the centralized Lucide CircleAlert icon with a larger, thicker white glyph inside the red accent chip
- tightened shared button guardrails so plain button hover/press highlights use the shared `--button-background` semantic and menu/toast behavior does not drift back
- preserved auth, Firebase, native files, billing, ads, analytics, onboarding logic, simulator math, food logging logic, profile data logic, routing behavior, and the approved button tap-bounce timing


## 2026-06-30 — Menu trigger active-state correction and smooth panel bounce

- removed separate open-state visuals from menu trigger `IconButton`s so More, Quick Add, filter, and template action triggers stay on normal shared hover/focus/click semantics instead of turning green or gaining a custom active backer
- removed the plain `IconButton` CSS active visual rule; selected/favorite semantics can still use their own explicit styling, but plain IconButton feedback is owned by hover, focus, and pressed states
- updated More overlay and shared ActionMenu panel entrance motion to grow from the trigger into a subtle smooth bounce settle while keeping reduced-motion protection and no row/item bounce
- increased shared ActionMenu trigger clearance so upward-opening template menus do not overlap the row three-dot trigger
- nudged More menu Theme and Accent controls left so the settings-row hover/focus background covers the right-side hidden-count indicator such as `+3`
- confirmed Quick Log category menus already use the same centralized meal-category icons as the Today meal sections
- preserved Firebase, native/auth, billing, ads, analytics, onboarding logic, simulator math, food logging logic, profile data logic, route behavior, shared spinner behavior, async success/delete transitions, and the neutral More backdrop

## 2026-07-01 — Menu geometry correction and admin onboarding simulator

- corrected shared contextual menu positioning to measure the full trigger button shape before placing the panel, so upward/downward menus keep the shared gap from the IconButton hit area rather than overlapping the glyph or hover backer
- restored the prior nicer menu-panel bounce feel while smoothing the small-to-full opening phase and preserving the approved full-to-gone close transition
- kept Go Premium as a normal APP row under Simulator in the authenticated More menu instead of a special profile-card item
- added an admin-only Onboarding Simulator section below Plan Simulator with Initiate first, followed by Save and Don’t Save option controls
- Save mode launches the real onboarding flow and writes the admin profile/active target/onboarding-completed data while preserving the original immutable onboarding date record; Don’t Save mode previews the flow without writing profile/target/onboarding data
- preserved Firebase rules/functions, native/auth files, billing, ads, analytics, food logging, profile store architecture, route behavior, shared spinner behavior, async success/delete transitions, and neutral More backdrop behavior

## 2026-07-01 — Shared panel motion and onboarding simulator polish

- introduced a shared menu/panel motion primitive so More overlay, ActionMenu, Custom Range, and BottomComposer panels all use the same reduced-motion-safe open/close animation contract
- corrected the opening sequence so panels grow to full size first, then play the subtle settle bounce instead of bouncing during the growth phase
- preserved the approved full-to-gone closing motion and extended it to Custom Range and BottomComposer without adding row/item bounce
- made More overlay border treatment solid on dark backgrounds and aligned it with the ActionMenu-style panel surface without adding blur, dimming, or backdrop treatment
- fixed Custom Range small/mobile width by keeping the panel inside measured app bounds, using border-box sizing, and allowing its date fields to shrink dynamically
- changed Admin Onboarding Simulator Save and Don’t Save controls to shared secondary Buttons with the selected state represented by the shared secondary button pressed/hover visual semantics instead of custom dot indicators
- made admin-initiated onboarding cover the normal app shell like real onboarding and added a shared bordered X IconButton to return to Admin
- preserved Firebase rules/functions, native/auth files, billing, ads, analytics, food logging, simulator math, profile data logic, route behavior, shared spinner behavior, async success/delete transitions, and neutral More backdrop behavior

## 2026-07-01 — Native Phase 3 UI shell hardening

- added Phase 3 native/mobile shell hardening so trusted Capacitor sessions enable the shared viewport hardening layer even when emulator/WebView touch hints are incomplete
- added shared root native shell attributes for Capacitor state and native platform so future native UI fixes can target shared shell state instead of screen-specific hacks
- updated the shared authenticated TopNav and BottomNav CSS so app chrome hides while the virtual keyboard is open and while a mobile BottomComposer bottom sheet is present
- added `native:phase3:validate`, updated local native sync/restore guidance, and documented the Phase 3 native UI/safe-area/keyboard/mobile-shell checkpoint
- preserved Phase 2 native Google auth behavior, browser/PWA auth, Firebase backend/rules, billing, ads, analytics, onboarding persistence, simulator math, food logging logic, profile data logic, skeletons, composers, More menu backdrop behavior, chart popovers, toast/spinner behavior, and Button/IconButton contracts
- deferred the Blueberries image/WebP issue as a separate food icon/image-display follow-up rather than mixing it into native shell hardening
## 2026-07-04 — Motion bugfix: More settle, Today readiness, and chart-friendly navigation

- Changed More overlay to use the shared plain panel-motion path and instant accent-row positioning so the menu no longer appears to scale or settle sideways near the bottom navigation trigger.
- Removed chart-animation suppression and the 520ms mobile interaction guard from tab/context navigation; navigation now only blurs the active input so Recharts animations can keep playing without blocking the next tap.
- Tightened Today readiness so the initial skeleton waits for both current-day summary and entries to settle, and stale previous-day today summaries no longer release the Today screen.
- Updated Wiki/status documentation and focused motion/readiness contracts.


## 2026-07-05 — Stabilization cleanup: sticky spacing, Today local placeholders, and anchored More trigger

- Restored sticky toolbar breathing room through `--sticky-region-bottom-padding` while offsetting that same padding in `ScreenScaffold.module.css` so the next section does not receive a doubled top gap.
- Removed Today from the full-screen initial readiness boundary and moved startup safety into local Today placeholders, so the Today screen keeps its stable shell without showing a heavy skeleton wall.
- Added a local `TodaySummaryHeroCard` placeholder while current-day summary data is not settled, preventing broken/default chart UI from appearing during startup.
- Added an active More-trigger icon scale cue so the menu feels anchored to the trigger, while keeping the More panel itself shadowless, non-drifting, and tap-safe.
- Preserved Firebase, billing, ads, analytics, scanner processing, macro math, onboarding, chart data logic, bottom-nav routing, and global top-nav behavior.


## Corrective one-pass stabilization — mobile navigation, Wiki containment, and skeleton frequency

- Removed the remaining chart animation suppression runtime from the Recharts adapter and deleted `src/lib/charts/chartAnimationRuntime.js`; charts can animate, but navigation no longer has any chart-suppression state available to block mobile taps.
- Kept the mobile interaction guard as a blur-only helper with no global pointer/click suppression.
- Changed `InitialScreenReadinessBoundary` to remember released screen keys for the current app session, so skeletons protect first unresolved loads but do not reappear as a wall on every return to the same authenticated tab.
- Fixed the Wiki workspace to resize with the available app frame, trap gap/padding scroll at the Wiki surface, and delay TOC jumps until after the nav layout closes.
- Kept the More menu stable, shadowless, and non-drifting while preserving the small active trigger icon cue.

## 2026-07-05 — Motion phases 4-7 shared disclosure, filters, and bottom nav

- Added the shared `DisclosureMotion` / `useDisclosurePresence` primitive for dropdown and expandable-section motion.
- Applied the shared disclosure primitive to common expandable surfaces including log section cards, guidance details, smart insight rows, history day expansion, and Wiki navigation groups.
- Added tokenized quick-filter selected-state motion for range chips and inline filter tabs without delaying filter changes.
- Added a shared BottomNav active indicator driven by the active tab index plus subtle active icon motion, without route/page animation.
- Documented the motion contracts in the admin Wiki CSS/UI system and redesign status notes.
- Preserved Today loading/readiness, route transitions, skeletons, Firebase, billing, auth, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic.

## 2026-07-05 — Motion corrective follow-up: visible control feedback and Wiki disclosure stability

- Made `TapFeedbackButton` feedback enabled by default so row-like custom controls, menu rows, picker rows, Wiki nav controls, and expandable triggers visibly respond to tap/press without requiring every caller to remember an opt-in prop.
- Retuned shared control press tokens so normal buttons and compact IconButtons have a visible but restrained compression cue instead of a near-invisible press.
- Preserved `enableTapFeedback={false}` and `noPressEffect` as explicit escape hatches for deliberately static or anchored controls.
- Hardened `useDisclosurePresence` with safe frame/timer helpers so Wiki navigation and other disclosure surfaces do not directly depend on unguarded `window.requestAnimationFrame` / `window.cancelAnimationFrame` calls.
- Updated motion validators, motion contract tests, redesign status, and Wiki CSS/UI documentation.
- Preserved Today loading/readiness, route transitions, skeletons, Firebase, billing, auth, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic.

## 2026-07-06 — Corrective motion pass: visible press feedback and true connected ActionMenu

- Corrected shared control motion so `Button`, `IconButton`, and `TapFeedbackButton` surfaces visibly compress while pressed and release with a short tokenized rebound instead of relying on near-invisible tap feedback.
- Changed `ActionMenu` connected triggers so menu-opening IconButtons are no longer silenced with `noPressEffect`; triggers now keep visible press/open state and pass `data-connected-menu-open` into the shared trigger contract.
- Reworked connected ActionMenu placement and transform origin so the panel overlaps the trigger area and scales from the measured IconButton center, making the icon feel like it becomes the menu instead of opening a detached popover.
- Added connected menu content fade timing so menu rows appear as the panel expands, while the panel remains shadowless and uses reduced-motion fallbacks.
- Updated motion contract tests, button validator guardrails, redesign status, and admin Wiki CSS/UI documentation.
- Preserved Today loading/readiness, route transitions, skeletons, Firebase, billing, auth, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic.

## 2026-07-06 — Corrective shared motion architecture: filters, nav state, and connected menus

- Fixed the quick-filter motion approach by replacing per-chip selected overlays with one measured, pointer-events-none moving highlight for RangeQuickFilterBar and SearchFilterQuickAddHeader, keeping History/Insights horizontal movement usable.
- Made shared TapFeedbackButton controls visibly press by default and ignore legacy `data-no-press` suppression, while preserving `enableTapFeedback={false}` and `noPressEffect` as explicit escape hatches.
- Updated BottomNav to preserve the last active primary-tab highlight while utility destinations such as Notifications are active, preventing notification opens from visually resetting the nav to Today.
- Refined the bottom-nav selected indicator into a restrained glasslike moving capsule without making ordinary buttons glassy at rest.
- Advanced the connected menu system so ActionMenu and More triggers visibly press, transition to the shared close/X icon while open, and connect their borders to the menu surface instead of behaving like detached popovers.
- Updated motion contract tests, button validator guardrails, redesign status, and admin Wiki CSS/UI documentation.
- Preserved Today loading/readiness, route transitions, skeletons, Firebase, billing, auth, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic.



## 2026-07-06 — Corrective menu motion rollback and filter-panel exception

- Changed the shared menu-panel default motion to opacity-only so top-placed meal/template action menus no longer appear to start at the bottom and shoot upward.
- Added an explicit no-motion ActionMenu path and used it for LogSectionCard filter panels, because filters are selection panels and should not transition like action menus or swap their trigger icon to X.
- Removed animated active-icon transitions from IconButton so the close/X path uses the same shared icon box without size, rotation, or crossfade drift.
- Updated shared menu motion contracts, button validation guardrails, LogSectionCard coverage, ActionMenu coverage, redesign status, and admin Wiki CSS/UI documentation.
- Preserved the no-chevron section-header behavior, History/Insights moving range quick-filter fill, bottom-nav active fill, detached menu placement, More handle removal, Today loading/readiness, skeletons, route transitions, Firebase, billing, auth, native files, onboarding, simulator, food logging, scanner, ads, and analytics logic.
