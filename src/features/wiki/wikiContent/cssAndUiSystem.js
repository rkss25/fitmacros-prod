const color = (label, value, note = '') => ({ type: 'color', label, value, note });
const code = (value) => ({ type: 'code', value });

export const cssAndUiSystemArticle = {
  id: 'css-and-ui-system',
  title: 'CSS and UI System',
  category: 'CSS and UI System',
  summary: 'The detailed styling contract for fitmacros: tokens, color values, theme roles, typography semantics, motion foundations, component variants, table rules, card language, and CSS ownership boundaries.',
  keywords: ['css', 'tokens', 'typography', 'spacing', 'theme', 'accent', 'motion', 'transition', 'screen scaffold', 'button', 'icon button', 'variants', 'color codes', 'semantic roles'],
  sections: [
    {
      id: 'public-website-modern-design',
      title: 'Public Website Design Boundary — September 2026',
      body: [
        {
          type: 'paragraph',
          text: 'The approved public marketing design lives in src/features/public/modern and is scoped to .fm-public-design. Expo Router remains the sole router. PublicSiteChrome.web.tsx owns the new public shell and session-aware redirects; /login delegates to the preserved PublicAuthEntryChrome.web.tsx. PublicRouteScreen.web.tsx retains RouteSeo and the canonical structured-data builder. Authenticated CSS, React Native screens, stores, Firebase and billing are not redesigned by this public-only integration.',
        },
        {
          type: 'paragraph',
          text: 'The public contact page uses ContactForm with presentation="modern" while retaining the existing submission, attachment and bot-protection controller. Cookie preferences use the established consent hook. Product previews and the food logging demonstration use synthetic local state only. Article content remains in the canonical registry. The modern legal JSON snapshots are covered by tests against TermsScreen and PrivacyScreen; update both representations together if an authorized legal change is made.',
        },
      ],
    },
    {
      id: 'modernization-preview-today-mockup-2026-09-30',
      title: 'Modernization Preview Today Mockup Contract — September 2026',
      body: [
        {
          type: 'paragraph',
          text: 'The isolated Modernization Preview Today screen follows the approved mobile mockups: Nutrients and Weight are two swipeable Hero states with a two-dot position indicator. Today does not expose Nutrients | Weight tabs, date navigation, Weight quick-range controls, or a Weight Log. Guide and Food Log remain below the Hero for both carousel states. The Home Hero, borderless Guide shell, and borderless Food Log shell use neutral theme surfaces without surrounding outlines; count pills are neutral while approved section-header icons may use the selected Accent.',
        },
        {
          type: 'note',
          title: 'Neutral Theme, Sparse Accent',
          text: 'Light/Dark owns navigation selection and general surfaces. The floating Bottom Nav keeps neutral icons and labels and uses one persistent neutral animated highlighter that slides between destinations and morphs from a pill to a 58px circle around the 48px Accent Plus action. Custom icons and notched Hero/Bottom Nav geometry remain deferred. Admin exposes Login, Onboarding, and Main buttons for direct isolated Preview review entry.',
        },
      ],
    },
    {
      id: 'css-ownership-model',
      title: 'CSS Ownership Model',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros styling is intentionally layered. The lowest level is the token system. Shared components consume those tokens. Feature CSS modules should only describe feature-specific composition. A UI change should first ask whether the behavior belongs to a token, a shared primitive, a shared layout component, or a private feature module. The production/reference web UI keeps its existing CSS owners while the typed Expo/React Native design layer now serves two compatible purposes: it preserves the Phase 1E universal parity contracts and, for the approved authenticated-mobile redesign, adds semantic surface, typography, density, icon, and state roles without moving business logic into presentation code.',
        },
        {
          type: 'table',
          columns: ['Layer', 'Current owner', 'What belongs there', 'What must not happen'],
          rows: [
            ['Theme tokens', 'src/styles/tokens.css', 'Backgrounds, text roles, accent families, spacing, radius, shadows, motion foundations, safe-area values, bottom-nav dimensions, and typography foundations.', 'Do not hardcode new surface colors, motion timings, easing curves, or distances in screens when a token already exists.'],
            ['Typography registry', 'src/styles/typography.js and src/styles/screenTypography.js', 'Named semantic typography roles and validation targets for repeated text patterns.', 'Do not create one-off font sizes in JSX or inline styles when a role exists.'],
            ['Layout primitives', 'src/components/layout/', 'App shell, content frame, top nav, bottom nav, public page shells, screen scaffolding, and app-level scroll behavior.', 'Do not make a feature screen secretly own top-nav/bottom-nav behavior unless the rule is explicitly route-scoped.'],
            ['UI primitives', 'src/components/ui/', 'Button, IconButton, SearchField, CompactClearButton, shared input styles, tap feedback, chips, menu primitives, chart primitives, and recurring controls.', 'Do not create a new button/icon-button variant inside a screen just because the screen needs a slightly different placement. IconButton non-primary variants share the same background-surface behavior and must not reintroduce accent interaction borders. Expand/collapse section headers toggle from the header itself; do not add separate chevron IconButtons back into LogSectionCard-style headers.'],
            ['Universal/native design tokens', 'src/design/', 'Typed light/dark/accent/macro colors plus the approved authenticated-mobile semantic surface, typography, density, icon, interaction-state, spacing, radius, control sizing, shadow, motion and breakpoint roles for React Native/React Native Web consumers.', 'Preserve legacy token contracts for existing consumers and evolve recurring native semantics additively; do not move feature/domain authority into the design layer or silently restyle unrelated web surfaces.'],
            ['Universal/native primitives', 'src/components/primitives/', 'React Native StyleSheet primitives for Pressable, Text, Button, Card, Input, Select/picker, feedback/loading, icon, badge, row, section, toast, overlay and shared composer content/shell contracts. The authenticated-mobile UI phases build reusable semantic composition on top of these primitives.', 'Do not put feature/domain/data logic in primitives, do not leak browser-only code into native/universal files, and prefer shared semantic composition over screen-specific visual hacks.'],
            ['Feature CSS modules', 'src/features/**/**.module.css', 'Feature-private layout, spacing, and composition after shared primitives are reused.', 'Do not duplicate global component behavior or theme values in feature CSS.'],
            ['Wiki-specific documentation components', 'src/features/wiki/components/', 'Documentation-only renderers such as the shared Wiki table, which all Wiki table content should use.', 'Do not write raw table markup or separate table CSS per article.'],
          ],
        },
        {
          type: 'note',
          title: 'Decision Rule',
          text: 'If the same visual behavior would be useful in two screens, it should be shared. If it only exists to place Wiki content in the Wiki layout, it can stay inside the Wiki feature.',
        },
        {
          type: 'note',
          title: 'Legacy Native Keyboard Chrome Contract (Reference Only)',
          text: 'Web/PWA may continue using browser focus/visualViewport behavior inside web-only composer/input boundaries, but native must not copy those DOM mechanisms. The forward repository no longer has Capacitor keyboard runtime ownership. Phase 2D keeps shared ComposerContent plus platform presentation shells, installs Keyboard Controller/Gesture Handler only in the native interaction root, gives native composer content one keyboard-aware scroll owner, and scopes sheet pan dismissal to the dedicated handle so content scrolling does not compete with sheet movement. Reanimated owns gesture-linked translation; real-device keyboard/rotation/gesture QA remains deferred.',
        },
        {
          type: 'note',
          title: 'Native List / Scroll Ownership',
          text: 'Phase 2E uses FlatList/SectionList as the native screen/log/history scroll owners. Protected feature bodies should have one primary vertical owner; grouped History uses one SectionList with native sticky headers instead of nested max-height day-card scrollers. Render profiles are centralized conservative defaults pending real-device profiling. Do not add FlashList or guessed fixed-row geometry merely for perceived optimization.',
        },
      ],
    },
    {
      id: 'motion-system-foundation',
      title: 'Motion System Foundation',
      body: [
        {
          type: 'paragraph',
          text: 'Motion is part of the shared design system. New app-level transitions should consume tokens from src/styles/tokens.css, animate only transform and opacity where possible, and respect prefers-reduced-motion with a real non-animated fallback. Motion should make navigation feel more polished without delaying input or competing with the macro-tracking task.',
        },
        {
          type: 'table',
          columns: ['Token or file', 'Current role', 'Implementation rule'],
          rows: [
            [code('--motion-duration-fast'), '140ms for very small feedback where motion must be nearly immediate.', 'Use for small state feedback only; do not use it to rush larger panels.'],
            [code('--motion-duration-standard'), '180ms default transition duration.', 'Use as the default for tab/screen polish and most shared UI transitions.'],
            [code('--motion-duration-deliberate'), '220ms upper-bound shared duration for interactions that need a little more perceptual clarity.', 'Use sparingly and keep new motion inside the approved 150–250ms range unless a future audit justifies otherwise.'],
            [code('--motion-duration-control-reaction'), 'Shared control reaction timing mapped to the deliberate duration for generic control polish, while active tap feedback uses --motion-duration-tap-feedback.', 'Use for ordinary control transitions. Do not force press motion onto high-level expandable section headers or quick-filter buttons just because they are clickable.'],
            [code('--motion-duration-disclosure-enter / --motion-duration-disclosure-exit'), 'Reserved shared timing pair for heavy dropdown and expandable-section motion.', 'Future expandable-section work should consume these tokens from shared primitives, not screen CSS height hacks.'],
            [code('--motion-duration-connected-menu-enter / --motion-duration-connected-menu-exit'), 'Legacy connected-menu timing tokens kept for compatibility while the rejected connected-body experiment remains disabled.', 'Do not use these to reintroduce fake bridge/cap/notch menu motion. ActionMenu currently disables panel motion by default so fixed-width action menus open only after their final measured position is ready.'],
            [code('--motion-duration-filter-selection'), 'Shared selected-state timing for quick filters and segmented controls.', 'Use from shared filter controls only; do not create screen-owned chip animation timings or add tap-blocking/tap-scale feedback to filters.'],
            [code('--motion-duration-bottom-nav-selection'), 'Shared selected-state timing for the bottom navigation active indicator.', 'Use only inside BottomNav so navigation remains immediate and route content does not animate.'],
            [code('--motion-duration-screen-transition'), 'Shared transition timing token retained for platform-appropriate screen motion.', 'Do not create a second route-transition owner outside Expo navigation/shell boundaries.'],
            [code('--motion-distance-screen-transition'), 'Small directional tab transition distance, currently 6px.', 'Use only for subtle app-screen orientation. Do not create broad slides or route drawers.'],
            [code('--motion-scale-control-press'), 'Shared default press expansion scale mapped to the tap feedback scale.', 'Button-like controls should visibly grow through this token unless a shared component intentionally disables press motion.'],
            [code('--motion-scale-connected-menu-start / --motion-scale-connected-menu-overshoot / --motion-scale-connected-trigger'), 'Legacy transform scale tokens retained as dormant shared tokens.', 'Do not consume these for ActionMenu/More until a real seamless connected-body design is intentionally rebuilt and approved.'],
            [code('--motion-scale-disclosure-content'), 'Subtle content scale for dropdown/expandable reveal.', 'Use only through DisclosureMotion so layout snapping and text scaling stay restrained.'],
            [code('--motion-scale-filter-selection'), 'Reserved selected-state scale token for quick-filter highlight movement.', 'Range quick filters use a bottom-nav-style moving accent fill; inline filters stay text-accent only.'],
            [code('--motion-scale-bottom-nav-active'), 'Tiny selected icon scale for the active bottom nav item.', 'Keep it subtle; the moving indicator carries the main selected-state motion.'],
            [code('--motion-easing-standard'), 'Primary easing curve for new motion.', 'Use this curve consistently for new transition work instead of inventing per-component curves.'],
            [code('--motion-easing-control / --motion-easing-disclosure'), 'Role-specific aliases for control reactions and expandable-section motion.', 'Components should consume role aliases so future tuning stays centralized.'],
            [code('--motion-easing-filter-selection / --motion-easing-bottom-nav-selection'), 'Role-specific aliases for selected-state motion in filters and bottom nav.', 'Keep selected-state motion in shared owners rather than feature CSS.'],
            [code('--motion-easing-spring-soft'), 'A short, controlled spring-like curve reserved for connected menu and selected-state motion.', 'This is not a license for broad page bounce. Use only from shared owners with reduced-motion fallbacks.'],
            [code('src/stores/uiStore.navigationActions.js'), 'Computes a neutral, forward, or back tab-transition direction from appTabs when the active bottom tab changes.', 'Keep this as UI state only. Do not put product or business logic into the transition direction.'],
            [code('src/features/protected/universal/AuthenticatedWebShell.web.tsx'), 'Owns the authenticated Expo web shell around direct route content.', 'TopNav, BottomNav, ContentFrame and More remain shared shell responsibilities while Expo Router owns route changes.'],
            [code('src/lib/charts/rechartsAdapter.jsx'), 'Direct Recharts export adapter with no chart animation suppression runtime, consumed by chart-heavy screens instead of raw recharts package imports.', 'Do not reintroduce animation suppression as a navigation responsiveness fix. Charts may animate, but navigation must remain tappable while chart rendering completes.'],
          ],
        },
        {
          type: 'note',
          title: 'Reduced Motion Contract',
          text: 'For users who prefer reduced motion, screen transitions must resolve instantly with no fade, no transform, and no interaction delay. This is a real fallback, not merely a shorter version of the same animation.',
        },
      ],
    },
    {
      id: 'overlay-and-menu-motion-contract',
      title: 'Overlay and Menu Motion Contract',
      body: [
        {
          type: 'paragraph',
          text: 'Menu-like overlay surfaces share one restrained motion primitive plus one shared menu variant contract. ActionMenu and the authenticated More overlay consume the same helper for trigger props, measured placement, panel attributes, and size variants, but the rejected fake connected cap/notch shape has been rolled back. ActionMenu uses no panel transition by default, clears stale coordinates before opening, and estimates panel height before visibility so upward-opening meal/template menus do not flash from a previous bottom placement and race upward. The authenticated More panel no longer uses menu-panel presence/motion, so it mounts at its measured anchored position without a horizontal settle. Utility filter panels opt out of panel transition and active X icons because filters are selection panels, not action menus. Existing overlay panels must not regain detached bounce, wobble, backdrop drama, shadow jumps, stale-placement flashes, or interaction delay.',
        },
        {
          type: 'table',
          columns: ['File or token', 'Current role', 'Implementation rule'],
          rows: [
            [code('src/components/ui/menuPanelMotion.css'), 'Shared CSS animation for popover surfaces that still need close presence. ActionMenu and filter panels use motion=none by default; MoreOverlay does not use menu-panel presence/motion.', 'Keep action menu opening instant and anchored after final measurement. Do not reintroduce scaleY, vertical slide, fake bridge strips, cap/notch CSS, long bounce keyframes, horizontal settle, shadow jumps, stale-placement flashes, or one-off easing curves.'],
            [code('src/components/ui/menuPanelMotion.js'), 'Small helper that returns shared motion class names for default/plain panels and an explicit no-motion escape hatch.', 'Use motion=none for utility filter panels that should open without transition or X-icon morphing. Use this helper instead of local panel keyframes when a menu-like panel needs close presence.'],
            [code('src/components/ui/ConnectedMenu.jsx'), 'Shared menu helper for trigger props, panel attributes, panel style variables, action/more size variants, and primary/secondary active icon variants.', 'Use size variant=action for fixed-width contextual menus and size variant=more for the larger authenticated More menu. Use activeVariant=primary for Quick Add menu triggers that should shift to the strong accent active state, and activeVariant=secondary for More, meal, and normal action menus that should keep a neutral active state. Filter panels should pass activeIcon=null and motion=none because filters are selection panels, not action menus. Connected menu active icons use the same shared IconButton icon box with a same-size opacity/rotation transition; do not add connected-menu X size overrides, per-menu transforms, or special local scaling.'],
            [code('src/components/ui/ConnectedMenu.module.css'), 'Shared CSS owner for the menu helper\'s neutral panel defaults.', 'Do not add local bridge strips in ActionMenu.module.css or MoreOverlay.module.css. The rejected fake connected cap/notch has been removed; panels should remain detached anchored menus until a better seamless connected-body design is implemented.'],
            [code('src/components/ui/useMenuPresence.js'), 'Keeps panels mounted only long enough for close motion and exits immediately when reduced motion is preferred.', 'Do not let motion presence delay interaction. Reduced motion must skip close-presence timing rather than merely shortening the same animation.'],
            [code('--motion-duration-panel-enter'), 'Shared panel entrance duration mapped to the standard motion duration.', 'Use for menu-like panel entrance; do not hardcode 540ms or other private timings in panel CSS.'],
            [code('--motion-duration-panel-exit'), 'Shared panel exit duration mapped to the fast motion duration.', 'Use for close transitions so panels leave quickly and do not block the next action.'],
            [code('--motion-distance-panel'), 'Shared small vertical panel offset, currently 4px.', 'Use for anchored panels opening above or below their trigger. Do not create large slides or drawer-like movement for More/menu panels.'],
            [code('src/features/more/MoreOverlay.jsx'), 'Consumes the shared ConnectedMenu more variant while keeping More placement anchored to the measured top More trigger.', 'More should remain anchored to the top trigger through measured placement and icon-to-X trigger state; it must not own a drag handle, drag-to-close logic, menu-panel presence/motion, separate connected-panel CSS bridge, translate, shadow, horizontal settle, or smooth-scroll internal accent positioning on open.'],
            [code('src/components/ui/ActionMenu.jsx'), 'Consumes the shared action size variant, passes shared trigger props to default/custom IconButton triggers, estimates panel height, clears stale coordinates before open, and places the detached panel from the current measured trigger.', 'The trigger visually presses and can switch to the shared close/X icon while open when the caller is a real action menu. ActionMenu panels must stay fixed-width, detached, shadowless, no-motion by default, hidden until measured, and free of stale-placement/post-open repositioning drift.'],
          ],
        },
        {
          type: 'note',
          title: 'Menu Variant Rule',
          text: 'ConnectedMenu remains the shared menu helper despite the legacy name. ActionMenu uses size variant=action for fixed-width contextual actions; More uses size variant=more for the larger authenticated navigation surface. Quick Add menus use activeVariant=primary so the open trigger shifts to the strong accent state. More, meal, and normal action menus use activeVariant=secondary so the open trigger stays neutral. Filter panels should not use an X transition or panel motion. Do not add fake bridge/cap/notch CSS, per-screen menu keyframes, detached shadows, vertical launch motion, horizontal nudges, delayed settle phases, stale measurement flashes, or a second competing trigger animation.',
        },
      ],
    },
    {
      id: 'composer-motion-contract',
      title: 'Composer Motion Contract',
      body: [
        {
          type: 'paragraph',
          text: 'Composer motion is shared rather than feature-owned. Web/PWA composer motion remains owned by BottomComposer, while native composer presentation is owned by ComposerShell.native.tsx. Phase 2F gives the native shell Reanimated transform/opacity entrance/exit and interruption/cancellation-safe handle-only pan dismissal, while feature flows keep their underlying business logic and save behavior.',
        },
        {
          type: 'table',
          columns: ['File or token', 'Current role', 'Implementation rule'],
          rows: [
            [code('src/components/ui/BottomComposer.jsx'), 'Single shared shell for composer-style surfaces, including mobile bottom sheets and centered desktop composers.', 'Keep open/close presence here. Do not make Quick Log, Meals, Barcode, AI meal scan, or profile edit screens own separate composer entrance/exit animations.'],
            [code('src/components/ui/BottomComposer.module.css'), 'Owns the composer shell and backdrop keyframes.', 'Animate transform and opacity only. Keep the entrance/exit restrained, non-bouncy, and token-driven.'],
            [code('src/components/ui/CameraComposerView.jsx'), 'Shared camera composer shell owns the full-camera control stack across scanner and image-capture flows: flash and flip/switch are edge-anchored outside the centered zoom selector, capture stays centered at the bottom, and X/check remain in the lower corners.', 'Do not create separate camera composer shells per scanner type. X/check must share the same control opacity behavior as flash/zoom/flip; the camera-only X keeps its approved size while using the camera circular surface, and active scan estimation/lookup must hide the handlebar plus X/check so users cannot interrupt processing.'],
            [code('src/components/ui/InAppCameraPanel.jsx / .module.css'), 'Owns the camera preview and status overlay. Successful scanner results render inside the same neutral status surface with the detected name plus transparent Calorie, Protein, Carbs, and Fat metric cells using smaller colored L-corners on all four corners. The rich status surface and transparent metric frames use shared radius tokens (`--radius-app-card` for the status/result radius and `--radius-sm` for the small rounded corner marks), keeping the camera composer, status bar, and mini metric frames visually synced. Protein metric icons resolve through the shared `appIcons.onboarding.plan.protein` Lucide Ham glyph, so scanner and onboarding macro summaries stay aligned.', 'Keep result metrics compact and one-row on narrow mobile screens. Do not give metric cells their own filled backgrounds or rounded mini-card bodies, and keep the corner marks subtle enough that they frame rather than overpower the metric text; error and loading states should keep the simpler status text treatment and the status overlay should sit just below the accent handlebar.'],
            [code('src/features/assisted-entry/MealScannerComposer.jsx / BarcodeScannerComposer.jsx'), 'Own camera stream restart on retake after failed meal/barcode scans so users do not have to close/reopen or manually refresh the camera.', 'Retake must clear failed/frozen result state and restart the relevant camera stream immediately without bypassing quota, confirm, or close flows.'],
            [code('--motion-duration-composer-enter'), 'Composer entrance duration, currently mapped to the deliberate shared duration.', 'Use for composer shell entrance only. Do not stretch composer motion beyond the approved 150–250ms range without a future audit.'],
            [code('--motion-duration-composer-exit'), 'Composer exit duration, currently mapped to the standard shared duration.', 'Use for composer close presence so the sheet leaves cleanly without blocking the next action.'],
            [code('--motion-distance-composer-bottom'), 'Small upward entrance/downward exit distance for mobile bottom-sheet composers.', 'Use for bottom-sheet orientation only; do not turn composer close into a drawer-style slide.'],
            [code('--motion-distance-composer-centered'), 'Small vertical distance for centered desktop composers.', 'Use for centered composer polish without zooming from a tiny card.'],
            [code('--motion-scale-composer-enter'), 'Tiny composer scale used at the start of the entrance.', 'Keep this subtle. Do not reintroduce the older aggressive centered scale values.'],
            [code('--motion-scale-composer-exit'), 'Tiny composer scale used at the end of the exit.', 'Use only as a quiet close cue. Do not add bounce, rebound, spring, or overshoot phases.'],
          ],
        },
        {
          type: 'note',
          title: 'Composer Save Moment',
          text: 'Composer save and scan confirmation should remain subtle: loading and success states belong to the existing ComposerActionBar/AsyncIconActionButton path, while the sheet shell provides the open/close motion. Do not add a second loud success animation that competes with the toast or blocks the next action.',
        },
      ],
    },
    {
      id: 'micro-loading-performance-motion-contract',
      title: 'Micro-interaction, Loading, and Motion Performance Contract',
      body: [
        {
          type: 'paragraph',
          text: 'The motion modernization pass keeps fitmacros alive through small shared feedback and component-owned transitions rather than random per-screen animations. Tap feedback, app loading indicators, and motion-related performance safeguards now share the same token-first, reduced-motion-aware contract. Shared Button, IconButton, and TapFeedbackButton controls start press feedback on pointerdown/keyboard press so controls feel immediate without waiting for click release. Current press feedback is a held expansion cue while pressed, not a release pulse: normal controls use a 320ms / 1.06 token and compact IconButtons use a 320ms / 1.14 token. High-level expandable section headers and range segmented filters opt out of tap scaling so they do not feel delayed, blocked, or physically over-animated; inline Quick Log and Meals text filters remain real quick controls and may use the shared TapFeedbackButton press path without adding a pill fill.',
        },
        {
          type: 'table',
          columns: ['File or token', 'Current role', 'Implementation rule'],
          rows: [
            [code('--motion-duration-tap-feedback'), 'Shared tap feedback duration currently set to 320ms.', 'Use for true buttons, IconButtons, row-level actions, bottom navigation, and shared menu rows. Do not apply tap scaling to high-level expandable section headers or quick filters, and do not add a second success/error tap animation after async actions finish.'],
            [code('--motion-scale-tap-feedback / --motion-scale-control-press'), 'Default press scale for normal shared buttons and TapFeedbackButton controls, currently 1.06.', 'Use as a held press scale for true controls only. Disclosure headers and quick filters may use noPressEffect when press scaling would make the app feel blocked or over-animated.'],
            [code('--motion-scale-icon-tap-feedback'), 'Stronger press scale for compact circular IconButton controls, currently 1.14.', 'Use only through the shared IconButton/tap feedback path so compact actions visibly expand without becoming cartoonish or rushed.'],
            [code('src/components/ui/tapFeedback.module.css'), 'Owns the shared held press transform and consumes the control-reaction easing alias.', 'Keep feedback transform-only, token-driven, pointerdown-responsive, and reduced-motion safe. The pressed state must be visible while the pointer/key is down, then settle on release; do not reintroduce pulse keyframes that fire after the action.'],
            [code('src/components/ui/Button.jsx / Button.module.css'), 'Owns text/CTA press timing, hover/pressed visual state, anchor rendering, disabled behavior, and noPressEffect suppression. Primary accent buttons use --primary-button-background, --primary-button-background-hover, and --primary-button-background-pressed so accent controls darken smoothly without local gradients.', 'Trigger tap feedback from pointerdown and keyboard press, not click release. noPressEffect must be reserved for controls that truly need no physical press; menu triggers should use the connected ActionMenu contract instead of suppressing feedback.'],
            [code('src/components/ui/IconButton.jsx'), 'Owns compact icon-only press timing, circular shape, hover/focus/pressed state, accessibility labels, and connected menu trigger data attributes.', 'Trigger compact tap feedback from pointerdown and keyboard press. Default IconButtons use a shared quiet background surface; dropdown/section header controls may opt into surface=none so they do not stack grey circles on existing section headers. Do not replace removed accent borders with accent-colored icon-only highlight drift.'],
            [code('src/components/ui/TapFeedbackButton.jsx'), 'Owns shared row-like press feedback for custom button surfaces such as nav rows, logged food rows, and menu rows.', 'Feedback is enabled by default for true tappable rows and inline text quick controls. noPressEffect is required for high-level expandable section headers and segmented range filters; when noPressEffect is active the primitive must not attach internal pointer/keyboard feedback handlers unless a caller explicitly passed its own handler.'],
            [code('src/components/ui/CenteredLoader.jsx'), 'Owns the branded app loader structure and uses the shared Spinner in place of the old three-dot element.', 'Keep the fitmacros mark/wordmark screen intact. Use this only for genuine startup/bootstrap edges; normal authenticated route changes must keep app chrome mounted and must not re-show the full-screen loader.'],
            [code('src/components/ui/Spinner.module.css'), 'Owns the shared spinner used by compact busy states and the centered branded loader indicator.', 'Reduced-motion users should get a static spinner fallback, not merely a slower rotation.'],
            [code('src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx'), 'Owns the one genuine authenticated bootstrap boundary while direct Expo route files own feature loading.', 'Normal sibling route navigation must keep the authenticated shell mounted and must not re-show a full-screen startup loader. Use content-local readiness only for genuinely unresolved feature state.'],
            [code('src/stores/uiStore.navigationActions.js'), 'Tab/context navigation computes screen direction and blurs focused inputs without arming the mobile interaction guard or chart animation suppression.', 'Do not block the next bottom-nav tap to hide chart or keyboard work. Chart animation must be allowed to run while navigation remains responsive.'],
            [code('src/components/layout/BottomNav.jsx'), 'Commits touch/pen navigation on pointerdown while keeping click/keyboard behavior for desktop and accessibility.', 'Mobile navigation must not wait for delayed click timing while chart animations are running. Do not add a suppression window or invisible tap blocker to solve chart jank.'],
            [code('src/components/layout/InitialScreenReadinessBoundary.jsx'), 'Owns first-load screen-shaped readiness gates, including Today. Dashboard release waits for current-day summary and entries, settled profile and target inputs, and the active lazy screen module.', 'Keep this as a genuine readiness gate only. Do not impose a minimum display duration: already-ready routes render immediately, and released route keys must stay released so later section-level refreshes do not bring the initial skeleton back.'],
            [code('src/features/dashboard/DashboardScreen.jsx'), 'Keeps the Today hero in local loading state until current-day summary data and usable target/profile inputs are ready.', 'Do not let Today render Recharts rings with zero/default targets during startup.'],
            [code('src/features/dashboard/components/TodaySummaryHeroCard.jsx'), 'Retains the local static hero-shaped placeholder as a fallback when Dashboard is rendered outside the readiness boundary or target inputs become unsafe after release.', 'Do not let Today render zero/default Recharts rings. Primary startup loading should be owned by InitialScreenReadinessBoundary instead of stacking multiple visible skeleton phases.'],
            [code('src/components/layout/TopNav.jsx'), 'Marks the More trigger active while the anchored menu is open so the icon grows subtly like a connected popover trigger.', 'Keep this as a small icon-scale cue only; do not add a separate loud active background or block taps while the menu animates.'],
          ],
        },
        {
          type: 'note',
          title: 'No Mobile Tap Suppression',
          text: 'src/lib/ui/mobileInteractionGuard.js no longer installs global pointer/click suppression or a 520ms tap-blocking window. Callers may still request safe active-element blur, but navigation and panel cleanup must not prevent the next tap from reaching the UI.',
        },
        {
          type: 'note',
          title: 'Sticky Region Spacing',
          text: 'Sticky toolbars keep a small bottom breathing zone through --sticky-region-bottom-padding, while ScreenScaffold applies the matching negative margin so the next content section does not receive a doubled top gap. Do not solve sticky merging by removing the sticky padding token again.',
        },
        {
          type: 'note',
          title: 'Performance Guardrail',
          text: 'Motion polish should not make the app shell heavier. If a motion or overlay surface is closed by default, prefer a lazy boundary or measured preload before raising performance budgets. Phase 2F native motion uses Reanimated shared values for high-frequency scale/opacity/translation and system reduced-motion semantics; haptics are best-effort and must never gate the product action. Real Expo iOS/Android development-build and device testing is still required before declaring native smoothness or haptic feel complete.',
        },
      ],
    },

    {
      id: 'disclosure-motion-contract',
      title: 'Disclosure and Expand/Collapse Motion Contract',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros uses many dropdown and expandable sections, so expand/collapse motion must be shared. DisclosureMotion owns the reusable reveal/collapse shell, useDisclosurePresence owns close presence, and feature components only decide whether a section is open. Expandable section headers should toggle from the full header/body-title area instead of showing a separate dropdown chevron IconButton, but high-level section headers must not use physical tap scaling. Any icons that remain in those headers must represent real secondary actions and keep the normal IconButton background surface.',
        },
        {
          type: 'table',
          columns: ['Owner', 'Contract', 'Guardrail'],
          rows: [
            [code('src/components/ui/DisclosureMotion.jsx'), 'Shared wrapper for expandable content using data-disclosure-motion and data-motion-state.', 'Do not add per-screen height keyframes or custom max-height timing hacks.'],
            [code('src/components/ui/useDisclosurePresence.js'), 'Keeps closing content mounted briefly so collapse can animate out without losing content immediately, with safe requestAnimationFrame/cancelAnimationFrame fallbacks for browser/WebView compatibility.', 'Do not call window animation APIs directly without guards; do not use presence timing for loading states or page transitions.'],
            [code('src/components/ui/DisclosureMotion.module.css'), 'Uses tokenized grid-template-rows, opacity, and a tiny vertical/scale cue with reduced-motion fallback.', 'Keep motion restrained and layout-safe; do not animate large transforms or text size.'],
            [code('LogSectionCard / GuidanceSummaryCard / EngineSmartInsightsList / HistoryResultsDayCard / Wiki nav groups'), 'Initial adopters use the shared primitive for section bodies and nested navigation groups. LogSectionCard, GuidanceSummaryCard, EngineSmartInsightsList, and History day headers expand/collapse from the full header tap target rather than a separate chevron IconButton, with noPressEffect where TapFeedbackButton is used.', 'Future expandable sections should reuse this primitive before adding local CSS. Do not put a standalone dropdown/chevron IconButton back on section headers, and do not add tap-scale feedback to high-level section headers; reserve header IconButtons for real secondary actions such as filter/menu/add.'],
          ],
        },
      ],
    },
    {
      id: 'quick-filter-motion-contract',
      title: 'Quick Filter and Segmented Control Motion Contract',
      body: [
        {
          type: 'paragraph',
          text: 'Quick filters split by control type. Range chips such as 1W/1M use selected-state movement only: a bottom-nav-style moving accent fill sits behind the active option and the buttons keep no physical press feedback or internal pointerdown/touch feedback path. Inline Quick Log and Meals text filters are immediate text selectors: they keep accent-colored semibold active text and transparent backgrounds, but they use noPressEffect so no internal pointerdown/tap-scale path can sit between the user tap and selection. Action menus must preserve full-fit placement: below when the full panel fits, above when it fits above but not below, and internal scrolling only when neither side can fit the natural panel height. Menu rows should not use physical tap-scale feedback; use subtle hover/focus/active background feedback so menus feel responsive without moving like buttons.',
        },
        {
          type: 'table',
          columns: ['Surface', 'Current motion', 'Guardrail'],
          rows: [
            [code('src/components/ui/RangeQuickFilterBar.jsx / .module.css'), 'Range chips use one bottom-nav-style moving selected indicator: selected options keep the accent fill/contrast look, but the fill moves between 1W/1M-style options instead of each chip owning an isolated background.', 'The moving fill must stay pointer-events:none, token-driven, non-glassy, and free of tap-scale feedback/touch-action overrides or internal pointerdown handlers so it cannot block tapping or movement. Premium lock glyphs must use --premium instead of inheriting selected label color.'],
            [code('src/components/ui/SearchFilterQuickAddHeader.jsx / .module.css'), 'Inline filters render direct active states: selected text uses the accent color and semibold weight while the background remains transparent. They intentionally avoid tap-scale feedback and reserve the semibold label width with a hidden pointer-events-none pseudo-label so the active text does not expand or drift on mobile.', 'Keep active text accent-colored and bold with transparent backgrounds, compact no-scroll spacing on mobile, hidden semibold width reservation, no internal pointerdown/tap-scale feedback path, and no screen-specific selected-state CSS.'],
            [code('--motion-duration-filter-selection / --motion-easing-filter-selection'), 'Central timing/easing for selected-state filter motion.', 'Feature screens should not invent private durations.'],
          ],
        },
      ],
    },
    {
      id: 'bottom-navigation-motion-contract',
      title: 'Bottom Navigation Motion Contract',
      body: [
        {
          type: 'paragraph',
          text: 'Bottom navigation motion is limited to selected-state feedback. A single active background fill moves between primary tabs and now shares the active item’s subtle scale, while the active icon gets a tiny lift/scale. The rejected glasslike movement treatment has been removed. Utility destinations such as notifications must not reset the visual active primary tab; route content, skeletons, and page modules must not animate because of bottom-nav selection.',
        },
        {
          type: 'table',
          columns: ['Owner', 'Contract', 'Guardrail'],
          rows: [
            [code('src/components/layout/BottomNav.jsx'), 'Computes the visual active primary tab, preserves that selection while utility routes such as notifications are active, and exposes the index as CSS variables for the shared active indicator.', 'Do not add route-delay animation, do not let notifications force the indicator back to Today, and do not block navigation while the indicator moves.'],
            [code('src/components/layout/BottomNav.module.css'), 'Moves one active background-fill indicator with tokenized selected-state timing, subtle scale, and reduced-motion fallback. The shell has no bottom scrim/fade pseudo-element.', 'Do not add glass treatment, do not make icons bounce aggressively, do not move the nav shell itself during normal tab changes, and do not restore a bottom-nav fade unless explicitly requested.'],
            [code('--motion-duration-bottom-nav-selection / --motion-easing-bottom-nav-selection'), 'Central selected-state motion for bottom nav.', 'Keep this separate from page transitions and Today readiness.'],
          ],
        },
      ],
    },
    {
      id: 'wiki-clean-documentation-motion-contract',
      title: 'Wiki Clean Documentation Motion Contract',
      body: [
        {
          type: 'paragraph',
          text: 'The admin Wiki is documentation-first. Its navigation rail, expanded contents panel, and document pane should not use heavy card borders, shadows, or layout animations that make the workspace feel jumpy on mobile.',
        },
        {
          type: 'table',
          columns: ['Area', 'Current rule', 'Implementation boundary'],
          rows: [
            [code('src/features/wiki/FitmacrosWikiScreen.module.css'), 'Wiki card shells are borderless, shadowless, and height-bound to the usable app frame by subtracting content-frame top inset, top nav height, bottom nav height, and bottom-nav content clearance.', 'Do not reintroduce bordered Wiki document cards, panel shadows, fixed viewport minimum heights, or content that passes under the bottom navigation.'],
            [code('src/features/wiki/FitmacrosWikiScreen.jsx'), 'The collapsed rail owns Wiki navigation open behavior through deliberate click/tap activation only, while table-of-contents selection scrolls the internal Wiki document pane directly after the nav layout closes. Hover and focus must not open the panel because that makes the documentation workspace feel too eager. Wiki navigation controls use noPressEffect so selection/highlight changes do not physically scale. Search narrows to matched articles, keeps all sibling section links visible inside those articles, and moves the highlighted section to the first match instead of trimming the nav to one item. When the navigation panel is expanded, outside pointer/touch interactions close it while interactions inside the panel keep it open.', 'Do not reintroduce a separate floating arrow toggle beside the rail. The active section bullet should be the only orange rail cue, opening must require click/tap activation, TOC selection must scroll the owned document pane after layout changes, nav result scrolling must remain usable, outside panel interaction should close the panel, inside panel interaction must not close it unexpectedly, and search must not hide sibling links inside a matched article.'],
            [code('src/styles/globals.css'), 'Public route and public mobile overlay transitions consume shared motion tokens.', 'Overall motion polish must include public surfaces too. Do not keep separate public-only curves or exaggerated mobile overlay distances.'],
          ],
        },
      ],
    },
    {
      id: 'background-and-surface-colors',
      title: 'Background and Surface Colors',
      body: [
        {
          type: 'paragraph',
          text: 'The app uses a background ladder rather than random grays. Each token is a role, not just a color. The same token names resolve differently in light and dark themes, which is why feature CSS should consume the token instead of copying the hex code.',
        },
        {
          type: 'table',
          columns: ['Token', 'Light value', 'Dark value', 'Semantic use'],
          rows: [
            [code('--system-background'), color('Light shell', '#f1f2f4'), color('Dark shell', '#151515'), 'Outer app/shell background. Content cards sit on top of this.'],
            [code('--main-background'), color('Light main card', '#f8f9fb'), color('Dark main card', '#1d1d1f'), 'Primary app card/surface. Wiki main content card uses this.'],
            [code('--subtle-dark-background'), color('Light nested tone', '#eef0f3'), color('Dark nested tone', '#19191b'), 'Nested/supporting panel tone. Wiki expanded nav panel and documentation table headers use this.'],
            [code('--subtle-darker-background'), color('Light stronger nested tone', '#e1e4e8'), color('Dark stronger nested tone', '#151517'), 'Deeper nested tone when a surface needs stronger separation.'],
            [code('--button-background'), color('Light shared highlight', '#e1e4e8'), color('Dark shared highlight', '#2f2f32'), 'Shared hover/active/highlight background. Active Wiki nav rows use this background plus accent text.'],
          ],
        },
        {
          type: 'paragraph',
          text: 'In the Wiki layout, the navigation and documentation shells use shared Card structure for radius and layout, but their visible borders and shadows are intentionally removed. Wiki should read as a clean documentation workspace, not as two heavy bordered cards.',
        },
      ],
    },
    {
      id: 'accent-palette',
      title: 'Accent Palette',
      body: [
        {
          type: 'paragraph',
          text: 'Accent is runtime-switchable through html[data-accent]. The UI should use var(--accent), var(--accent-strong), var(--accent-soft), and related semantic text tokens rather than hardcoded accent values. The default green is not the only possible accent, so feature CSS must not assume accent always means green.',
        },
        {
          type: 'table',
          columns: ['Accent setting', 'Primary accent', 'Strong accent', 'Contrast text', 'Selector'],
          rows: [
            ['Green', color('#00e676', '#00e676', '--color-brand-accent'), color('#00c853', '#00c853', '--color-brand-accent-strong'), color('#06110a', '#06110a', '--color-brand-accent-contrast'), code("html[data-accent='green']")],
            ['Blue', color('#00c8ff', '#00c8ff', '--color-brand-accent'), color('#00a4ff', '#00a4ff', '--color-brand-accent-strong'), color('#061019', '#061019', '--color-brand-accent-contrast'), code("html[data-accent='blue']")],
            ['Pink', color('#ff5ad6', '#ff5ad6', '--color-brand-accent'), color('#f02abf', '#f02abf', '--color-brand-accent-strong'), color('#160011', '#160011', '--color-brand-accent-contrast'), code("html[data-accent='pink']")],
            ['Breakfast', color('#c084fc', '#c084fc', '--color-brand-accent'), color('#a855f7', '#a855f7', '--color-brand-accent-strong'), color('#16051f', '#16051f', '--color-brand-accent-contrast'), code("html[data-accent='breakfast']")],
            ['Lunch', color('#00ced1', '#00ced1', '--color-brand-accent'), color('#00aeb0', '#00aeb0', '--color-brand-accent-strong'), color('#041516', '#041516', '--color-brand-accent-contrast'), code("html[data-accent='lunch']")],
            ['Dinner', color('#ff7a45', '#ff7a45', '--color-brand-accent'), color('#f05a28', '#f05a28', '--color-brand-accent-strong'), color('#1b0802', '#1b0802', '--color-brand-accent-contrast'), code("html[data-accent='dinner']")],
          ],
        },
        {
          type: 'table',
          columns: ['Token', 'Default green value', 'Semantic use'],
          rows: [
            [code('--accent'), color('#00e676', '#00e676'), 'Current selected theme accent. Use for orientation cues, active states, article labels, and table header labels.'],
            [code('--accent-strong'), color('#00c853', '#00c853'), 'Stronger selected accent. Use where a gradient endpoint or stronger accent role is already defined.'],
            [code('--accent-soft'), color('rgba(0, 230, 118, 0.12)', 'rgba(0, 230, 118, 0.12)'), 'Soft selected accent mix. Use sparingly; avoid large accent background washes in Wiki.'],
            [code('--text-accent'), color('#00e676', '#00e676'), 'Text role mapped to selected accent.'],
            [code('--text-on-accent'), color('#06110a', '#06110a'), 'Text role intended for content placed on an accent-filled background.'],
          ],
        },
      ],
    },
    {
      id: 'accent-use-policy',
      title: 'Accent Use Policy',
      body: [
        {
          type: 'paragraph',
          text: 'Accent should guide orientation, not decorate everything. The approved Wiki rule is structural accent only: full article labels, active navigation state, current rail cue, table header labels, and the left line on note/boundary blocks. Formula blocks must not receive accent highlights because that makes the math look like a separate product surface.',
        },
        {
          type: 'table',
          columns: ['Element', 'Approved accent use', 'Not approved'],
          rows: [
            ['Article label', 'Color the full label, for example 03 SCREENS or 01 PRODUCT OVERVIEW.', 'Do not color only the number while leaving the title neutral.'],
            ['Navigation active item', 'Use shared highlight background var(--button-background), then accent text for the active section.', 'Do not add thick accent borders, glow, or multiple simultaneous active states.'],
            ['Rail current cue', 'Accent may mark the current bullet/number.', 'Do not turn the whole rail into an accent bar.'],
            ['Documentation tables', 'Header labels can be accent.', 'Do not make body rows accent-colored.'],
            ['Note/boundary blocks', 'The left vertical line can be accent.', 'Do not fill the full note block with accent color.'],
            ['Formula blocks', 'No accent highlight; use neutral monospace rhythm.', 'Do not use accent backgrounds or alert-style formula boxes.'],
          ],
        },
      ],
    },
    {
      id: 'text-color-semantics',
      title: 'Text Color Semantics',
      body: [
        {
          type: 'paragraph',
          text: 'Text colors are semantic roles. Use the role that describes the content job, not the color that happens to look right in one theme. This matters because light and dark themes resolve the same role to different literal values.',
        },
        {
          type: 'table',
          columns: ['Token', 'Light value', 'Dark value', 'Use for'],
          rows: [
            [code('--type-color-page-label'), color('#3c3c3c', '#3c3c3c'), color('#a8a8ad', '#a8a8ad'), 'Small page labels, eyebrows, restrained metadata.'],
            [code('--type-color-page-title'), color('#030303', '#030303'), color('#fafafa', '#fafafa'), 'Main page and article headings.'],
            [code('--type-color-page-description'), color('#1f2937', '#1f2937'), color('#d7d7d9', '#d7d7d9'), 'Reading copy, documentation prose, helper descriptions.'],
            [code('--type-color-card-title'), color('#181818', '#181818'), color('#f8f8f8', '#f8f8f8'), 'Card title text and compact section headers.'],
            [code('--type-color-card-body'), color('#27313d', '#27313d'), color('#d7d7d9', '#d7d7d9'), 'Card body text in authenticated app surfaces.'],
            [code('--type-color-mini-card-label'), color('#4b5563', '#4b5563'), color('#a8a8ad', '#a8a8ad'), 'Mini-card labels and small supporting labels.'],
            [code('--type-color-mini-card-body'), color('#374151', '#374151'), color('#d7d7d9', '#d7d7d9'), 'Mini-card values/body text.'],
            [code('--type-color-list-primary'), color('#181818', '#181818'), color('#f8f8f8', '#f8f8f8'), 'Primary text in list rows.'],
            [code('--type-color-list-secondary'), color('#4b5563', '#4b5563'), color('#a8a8ad', '#a8a8ad'), 'Secondary list text and supporting row details.'],
          ],
        },
      ],
    },
    {
      id: 'macro-and-status-colors',
      title: 'Macro and Status Color Semantics',
      body: [
        {
          type: 'paragraph',
          text: 'Macro colors are product semantics and should not be repurposed for unrelated UI decoration. If a color means protein in charts, it should not suddenly mean a generic selected state somewhere else.',
        },
        {
          type: 'table',
          columns: ['Token', 'Color', 'Meaning'],
          rows: [
            [code('--macro-protein'), color('#00a4ff', '#00a4ff'), 'Protein series, protein indicators, and protein-specific chart/summary semantics.'],
            [code('--macro-carbs'), color('#00f77f', '#00f77f'), 'Carbohydrate series and carb-specific indicators.'],
            [code('--macro-fat'), color('#ffed00', '#ffed00'), 'Fat series and fat-specific indicators.'],
            [code('--macro-kcal'), color('#ff8c00', '#ff8c00'), 'Calories/kcal series and energy-specific indicators.'],
            [code('--dashboard-overage'), color('#ff0000', '#ff0000'), 'Overage/danger emphasis in dashboard contexts.'],
            [code('--success'), color('#00c781', '#00c781', 'light'), 'Success state in light theme; dark theme resolves success to #00f77f.'],
            [code('--danger'), color('#ff0000', '#ff0000', 'light'), 'Danger state in light theme; dark theme resolves danger to #ff4d5e.'],
            [code('--premium'), color('#d79a16', '#d79a16', 'light'), 'Premium commercial cue; dark theme resolves premium to #ffd35a.'],
          ],
        },
      ],
    },
    {
      id: 'typography-foundation-scale',
      title: 'Typography Foundation Scale',
      body: [
        {
          type: 'paragraph',
          text: 'The current typography system starts with foundation sizes, then maps those to semantic roles. Screens should generally use semantic roles rather than raw px values. Raw values are documented here so future development understands the scale being consumed.',
        },
        {
          type: 'table',
          columns: ['Foundation token', 'Resolved value', 'Role'],
          rows: [
            [code('--font-micro / --type-size-micro'), '11px', 'Non-critical micro labels only.'],
            [code('--font-caption / --type-size-caption'), '12px', 'Captions, metadata, compact labels, table text, and helper labels.'],
            [code('--font-label / --type-size-label'), '14px', 'Dense authenticated body text, labels, compact cards, and controls.'],
            [code('--font-body / --type-size-body'), '16px', 'Body copy and mobile-safe input text.'],
            [code('--type-size-title-sm'), '16px', 'Small authenticated screen/card titles.'],
            [code('--type-size-title-md'), '18px', 'Medium title role.'],
            [code('--type-size-title-lg'), '20px', 'Large compact title role.'],
            [code('--type-size-metric'), '28px', 'Metric/stat values.'],
            [code('--type-size-page-title'), 'clamp(32px, 5vw, 48px)', 'Reading/public page title scale. Wiki intentionally avoids using this for every article because it would be too heavy.'],
            [code('--type-size-page-description'), '18px', 'Public/reading page description scale. Authenticated dense surfaces usually use smaller app roles.'],
          ],
        },
        {
          type: 'table',
          columns: ['Weight token', 'Value', 'Use'],
          rows: [
            [code('--font-weight-regular'), '400', 'Default body/prose weight.'],
            [code('--font-weight-medium'), '500', 'Medium control or emphasis weight.'],
            [code('--font-weight-semibold'), '600', 'Authenticated app section/card title default.'],
            [code('--font-weight-bold'), '700', 'Strong labels, primary actions, and public title emphasis.'],
            [code('--font-weight-extrabold'), '800', 'Brand/nav/onboarding emphasis where already established.'],
          ],
        },
        {
          type: 'table',
          columns: ['Line-height token', 'Value', 'Use'],
          rows: [
            [code('--line-height-tight'), '1.2', 'Small labels, controls, compact metadata.'],
            [code('--line-height-snug'), '1.3', 'Compact titles and UI headings.'],
            [code('--line-height-body'), '1.45', 'Default app body rhythm.'],
            [code('--line-height-relaxed'), '1.55', 'Reading-oriented/public copy.'],
            [code('--line-height-loose'), '1.7', 'Long-form/prose-heavy content where readability is more important than density.'],
            [code('--line-height-heading'), '1.15', 'Large public/marketing headings.'],
          ],
        },
      ],
    },
    {
      id: 'typography-semantic-roles',
      title: 'Typography Semantic Roles',
      body: [
        {
          type: 'paragraph',
          text: 'The same font size can mean different things depending on the surface. Public pages are reading-oriented, authenticated screens are dense product UI, food rows are compact operational rows, and guidance surfaces are engine-output copy. This is why semantic roles exist.',
        },
        {
          type: 'table',
          columns: ['Semantic family', 'Representative tokens', 'Current mapping', 'Use'],
          rows: [
            ['Public/common', '--public-type-hero-title-size, --public-type-page-title-size, --public-type-body-size', 'Hero clamp(38px, 6vw, 64px), page title var(--type-size-page-title), body 16px', 'Marketing, legal, auth, public content, and other reading-oriented public surfaces.'],
            ['Authenticated app', '--app-type-screen-title-size, --app-type-section-title-size, --app-type-body-size', 'Screen title 16px, section title 14px, body 14px', 'Dense logged-in screens such as Today, History, Meals, Quick Log, Profile, Premium, Admin, and Wiki controls.'],
            ['Brand/nav', '--app-type-nav-brand-size, --app-type-nav-brand-weight', '18px, 800, line-height 1, tracking -0.04em', 'Top nav fitmacros brand rendering.'],
            ['Food rows', '--food-type-title-size, --food-type-detail-size, --food-type-meta-size', '14px / 12px / 12px', 'FoodEntryRow and repeated food/log row details.'],
            ['Guidance', '--guidance-type-title-size, --guidance-type-body-size, --guidance-type-badge-size', '14px / 14px / 12px', 'Today/Insights guidance, engine copy, recommendation blocks.'],
            ['Analysis/charts', '--analysis-type-title-size, --chart-type-title-size, --chart-type-status-size', 'Mostly 14px titles with compact support roles', 'Insights cards, analytics panels, and chart summaries.'],
          ],
        },
        {
          type: 'note',
          title: 'Wiki Typography Rule',
          text: 'Wiki article labels can use accent and uppercase for orientation, but article titles and section titles should remain calmer than marketing page headings because the Wiki is a long-form internal document inside the authenticated app shell.',
        },
      ],
    },
    {
      id: 'button-component-variants',
      title: 'Button Component Variants',
      body: [
        {
          type: 'paragraph',
          text: 'Button is the shared text/action button primitive. Screens should use its existing variant, size, and shape props instead of styling a button from scratch. The component also supports anchor rendering through href while keeping the same visual system. Press feedback starts from pointerdown or keyboard press so actions feel immediate, while click still owns activation.',
        },
        {
          type: 'table',
          columns: ['Variant', 'Current behavior', 'Best use'],
          rows: [
            ['primary', 'Accent gradient background through --primary-button-background and --primary-button-foreground.', 'Primary confirmation, main CTA, save/continue actions.'],
            ['secondary', 'Translucent main-background surface, 1px border from --border, accent border on hover/focus.', 'Secondary actions near primary actions, safe alternatives, non-destructive actions.'],
            ['bordered', 'Main-background surface with shadow-xs and interaction border changes.', 'Compact utility actions that need a card-like surface.'],
            ['plain', 'Transparent button that uses shared button-background on hover/press.', 'Low-emphasis inline or navigation actions.'],
            ['premium', 'Premium color background using --premium.', 'Premium commercial/promotional actions only.'],
          ],
        },
        {
          type: 'table',
          columns: ['Prop family', 'Accepted values', 'Notes'],
          rows: [
            ['variant aliases', 'ghost → plain, compactUtility → bordered, publicPrimary → primary, publicSecondary → secondary', 'Aliases exist for compatibility; new code should prefer canonical names when possible.'],
            ['size', 'small, normal, medium, large, toast', 'compact and md aliases resolve to small and normal.'],
            ['shape', 'rounded, pill', 'rounded uses the shared button radius; pill is for fully rounded actions.'],
            ['state helpers', 'disabled, fullWidth, noPressEffect, accentBorderOnInteraction', 'Use the prop instead of custom CSS when the behavior already exists. noPressEffect must suppress both press styling and tap-scale feedback only for deliberately static controls; connected ActionMenu triggers should not use it.'],
            ['reaction timing', 'pointerdown, Enter, Space', 'Button starts shared tap feedback immediately on primary pointer press or keyboard press; click should not start a second feedback cycle.'],
            ['link support', 'href, target, rel', 'Button renders as an anchor while preserving shared visual treatment.'],
          ],
        },
      ],
    },
    {
      id: 'icon-button-component-variants',
      title: 'IconButton Component Variants',
      body: [
        {
          type: 'paragraph',
          text: 'IconButton is the shared icon-only control for normal icon actions. Its compact press feedback starts from pointerdown or keyboard press so icon actions feel immediate without waiting for click release. The Wiki card-edge toggle intentionally uses ScrollDownIndicator because that is the existing shared content-indicator visual language requested for this edge control. Do not create Wiki-specific icon-button variants for left/right arrows, close buttons, menu buttons, or nav controls.',
        },
        {
          type: 'table',
          columns: ['Prop family', 'Accepted values', 'Meaning'],
          rows: [
            ['variant', 'plain, secondary, bordered, primary', 'Visual surface family. Legacy aliases are subtle → plain, round/button → bordered.'],
            ['surface', 'none, hover, always', 'Controls whether a visible surface is hidden, appears on hover, or is always visible.'],
            ['highlight', 'none, hover, active, always', 'Controls when the highlighted state is shown.'],
            ['highlightSurface', 'none, accent, danger', 'Controls whether a result state uses an accent/danger filled surface. highlightSurface=none must stay neutral and must not recolor the icon to accent.'],
            ['sizing', 'size, allowCustomSize, --icon-button-size, --icon-button-icon-size', 'Default icon size comes from compactActionIconConfig unless custom sizing is explicitly allowed.'],
            ['accessibility', 'title and aria-label', 'Icon-only controls must have a useful accessible name.'],
            ['reaction timing', 'pointerdown, Enter, Space', 'IconButton starts compact tap feedback immediately on primary pointer press or keyboard press; click owns activation only and must not start a second feedback cycle.'],
            ['connected menu triggers', 'ConnectedMenu trigger props + data-connected-menu-trigger/open', 'ActionMenu and More triggers visibly press and use one shared active icon box when a real menu needs an X. Quick Add uses activeVariant=primary and the shared primary accent background tokens; More, meal, and normal action menus use activeVariant=secondary. ActionMenu rows themselves are selection rows, so they use noPressEffect and subtle background states rather than physical tap-scale motion. Filter panels opt out of X transition and panel motion. Do not silence real menu triggers with noPressEffect, do not duplicate bridge/cap/notch CSS locally, do not override the IconButton transform transition from ActionMenu trigger CSS, and do not add connected-menu-specific X size overrides.'],
          ],
        },
        {
          type: 'table',
          columns: ['Icon namespace', 'Examples', 'Use'],
          rows: [
            ['appIcons.actions', 'add, check, clear, close, search, menu, delete, loading', 'Action verbs used inside controls and feature actions.'],
            ['appIcons.controls', 'back, forward, expand, collapse, filter, scrollDown', 'Directional, disclosure, and control icons. Wiki uses ScrollDownIndicator with left/right direction for its card-edge toggle.'],
            ['appIcons.navigation', 'dashboard, history, quickLog, insights, templates, more, premium, notifications', 'Bottom/app navigation symbols.'],
            ['appIcons.more', 'wiki, support, faq, admin, cookies, theme, signOut', 'More overlay rows and account/settings destinations.'],
            ['appIcons.onboarding', 'gender, goals, activity, plan', 'Onboarding-specific semantic icon groups.'],
          ],
        },
      ],
    },
    {
      id: 'search-and-input-semantics',
      title: 'Search and Input Semantics',
      body: [
        {
          type: 'paragraph',
          text: 'SearchField is the shared search primitive. It wraps the shared text-entry control class, search icon slot, mobile-safe input font size, clear button, and accessibility helpers. Wiki search lives inside the expanded navigation panel and should continue to use SearchField rather than a raw input.',
        },
        {
          type: 'table',
          columns: ['Component/API', 'Current values', 'Reason'],
          rows: [
            ['SearchField variant', 'default, cameraOverlay', 'default is used by Wiki; cameraOverlay is for on-media camera UI treatment.'],
            ['Input type', 'search', 'Allows browser search semantics while hiding native WebKit search decoration for visual consistency.'],
            ['Minimum search height', '46px', 'Comfortable tap target and consistent control rhythm.'],
            ['Input font size', 'var(--type-size-control-input), mobile resolves to 16px', 'Prevents mobile browser zoom and keeps controls readable.'],
            ['Clear behavior', 'CompactClearButton shown only when value exists', 'Keeps clear affordance centralized and accessible.'],
          ],
        },
      ],
    },
    {
      id: 'card-radius-shadow-and-lines',
      title: 'Card, Radius, Shadow, and Line Rules',
      body: [
        {
          type: 'paragraph',
          text: 'The app card language uses tokenized radius and subtle shadows. Normal content lines should be 1px. Thick visual treatment should be reserved for the approved note/boundary accent line, not generic dividers or table borders.',
        },
        {
          type: 'table',
          columns: ['Token/rule', 'Value', 'Use'],
          rows: [
            [code('--radius-app-card'), 'var(--radius-lg) → 10px', 'Default app card radius. Wiki navigation and content shells should be rendered through the shared Card primitive instead of recreating card radius by hand.'],
            [code('--radius-icon-button'), 'var(--radius-pill) → 999px', 'Icon button circular/fully rounded shape.'],
            [code('--shadow-xs'), '0 1px 2px rgba(15, 23, 42, 0.04)', 'Very subtle card/control shadow in light theme.'],
            [code('--shadow-sm'), '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 16px rgba(15, 23, 42, 0.05)', 'Default small card shadow.'],
            [code('--shadow-floating'), '0 18px 34px rgba(15, 23, 42, 0.12)', 'Floating overlays and stronger elevation contexts.'],
            ['Normal content line rule', '1px', 'Tables, cell borders, card/internal edges, navigation separators, and normal dividers.'],
            ['Note/boundary line exception', 'May remain visually stronger', 'Approved accent line used only as a boundary cue for note blocks.'],
          ],
        },
      ],
    },
    {
      id: 'documentation-table-system',
      title: 'Documentation Table System',
      body: [
        {
          type: 'paragraph',
          text: 'All Wiki tables should render through DocumentationTable. This keeps borders, banding, header tone, accent labels, and color swatches consistent across articles. The first body row must remain plain, because the header already uses the darker tone. The second body row is shaded, then row banding alternates.',
        },
        {
          type: 'table',
          columns: ['Table part', 'Rule'],
          rows: [
            ['Wrapper border', '1px border using divider mix, rounded 14px, horizontal overflow allowed.'],
            ['Header background', 'subtle-dark background tone.'],
            ['Header labels', 'accent color, uppercase, regular weight.'],
            ['Cell borders', '1px divider mix using a single-line model: wrapper owns the outside border, cells own only top/left internal borders to avoid double-line artifacts.'],
            ['First body row', 'plain main background.'],
            ['Second body row', 'subtle shaded background.'],
            ['Color cells', 'Visual swatch + code value + optional note using the same DocumentationTable renderer.'],
          ],
        },
      ],
    },
    {
      id: 'wiki-two-card-layout-semantics',
      title: 'Wiki Two-Card Layout Semantics',
      body: [
        {
          type: 'paragraph',
          text: 'The Wiki layout is a long-form documentation surface inside the authenticated app shell. It uses two stable rounded app-card shells: the navigation card on the left and the documentation content card on the right. The card shells stay visually fixed while their inner content areas scroll. This keeps each panel’s top rounded edge visible and prevents the card itself from appearing to move while reading.',
        },
        {
          type: 'table',
          columns: ['Element', 'Surface token', 'Behavior'],
          rows: [
            ['Navigation panel', 'subtle-dark background', 'Rendered through the shared Card primitive with a subtle-dark tone. Collapsed state shows the numbered rail; expanded state shows search and the expandable contents list inside a scrollable panel body.'],
            ['Main content panel', 'main background', 'Rendered through the shared Card primitive on the main background. Owns the documentation content inside a scrollable body while the outer rounded card remains stable. Text wraps normally and wide tables scroll inside DocumentationTable.'],
            ['Rail-owned toggle', 'numbered rail control', 'The collapsed rail itself opens navigation on click/tap only. It must not open on hover or focus. There is no separate floating arrow toggle, so the active section bullet remains the only orange rail cue. Opening navigation must remain available after the reading card has already been scrolled.'],
            ['Rail', 'divider gradient + outlined numbered markers', 'Full-height/fading orientation line in collapsed state only. Numbers live inside consistent outline markers instead of popping outside the rail; the rail is hidden while the full navigation panel is expanded.'],
            ['Auto-collapse rule', 'content/surface scroll intent, not nav-list scrolling', 'Expanded navigation closes on nav target selection, vertical scroll intent inside the Wiki content body, vertical scroll intent on Wiki surface gap/padding, or tapping non-interactive blank navigation panel space. The navigation results list is intentionally scrollable and must not close the panel while the user is browsing the contents. Layout scroll events created by opening the panel must not immediately close it. Horizontal table/content scrolling does not close it.'],
            ['Top nav behavior', 'route-scoped ContentFrame option', 'Top nav remains visible only on Wiki to avoid documentation page movement. Other screens keep existing scroll-hide/peek behavior.'],
          ],
        },
      ],
    },
    {
      id: 'shared-component-reuse-rule',
      title: 'Shared Component Reuse Rule',
      body: [
        {
          type: 'paragraph',
          text: 'When a Wiki interaction needs a button, icon button, search field, row-like tap target, or table, reuse the existing primitive first. The Wiki may pass className for placement, but it should not invent new behavior already owned by shared components.',
        },
        {
          type: 'table',
          columns: ['Need', 'Use first', 'Why'],
          rows: [
            ['Text button', 'Button', 'Preserves shared size, press feedback, disabled behavior, anchor rendering, and validation expectations.'],
            ['Icon-only control', 'IconButton', 'Preserves icon sizing, focus behavior, accessibility labels, variant semantics, and interaction surface rules. Use ScrollDownIndicator instead when the control is a content-scroll/edge indicator.'],
            ['Search input', 'SearchField', 'Preserves search icon, clear button, input sizing, and mobile zoom protection.'],
            ['Plain nav row interaction', 'TapFeedbackButton', 'Allows row-like button behavior while keeping tap feedback centralized.'],
            ['Documentation table', 'src/features/wiki/components/DocumentationTable.jsx', 'Keeps all Wiki tables banded, bordered, and consistent without repeating markup or styles.'],
          ],
        },
      ],
    },
    {
      id: 'wiki-css-file-boundary',
      title: 'Wiki CSS File Boundary',
      body: [
        {
          type: 'paragraph',
          text: 'FitmacrosWikiScreen.module.css owns the Wiki-specific document layout: the two rounded panel shells, the collapsed rail, the expanded subtle-dark navigation panel, inner panel scrolling, ScrollDownIndicator placement on the navigation edge, formula rhythm, flow-chart rhythm, note rhythm, and long-form content spacing. DocumentationTable.module.css owns the shared table styling for Wiki tables. The Wiki should not redefine app-wide button behavior, bottom nav behavior, theme token values, or global typography roles.',
        },
        {
          type: 'note',
          title: 'Future Extraction Rule',
          text: 'If another screen later needs the same rail/panel/document-shell pattern, extract the layout into a shared component instead of copy-pasting Wiki CSS into another feature.',
        },
      ],
    },
  ],
};