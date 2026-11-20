## 2026-11-20 — SEC-03 public ingress and deployment guards

- Added server-owned, transactional cross-instance caller and sharded service budgets for anonymous observability and Magic Email sign-in; preserved recipient cooldown, origin handling, native link delivery, and client sanitization. Observability now bounds submitted record size and drops rate-limited logs before emitting them.
- Extended the existing secret-exposure guard to scan streaming contents of tracked/exported assets regardless of extension (including binary UTF-16/ASCII), with synthetic regression fixtures. Expanded the existing GitHub security workflow to execute ingress, preflight and scanner tests.
- Both Firebase backend/full deploy scripts now invoke one non-secret runtime configuration validator instead of accepting any nonempty `functions/.env`. Configuration values and Secret Manager contents are never printed or retrieved. Updated release/security documentation; no dependency lockfile churn, billing/SEC-01, scanner/SEC-02, production UI, or Firebase provider settings changes.
- Source changes do not establish Firebase deployment, real native/login telemetry acceptance, provider budget readiness, or live ingress topology; those remain release validation gates.

## 2026-11-20 — SEC-02 reserve meal-scan allowance before Gemini

- Fixed FSA-003 by reserving food-photo quota **before** calling Gemini. The existing per-UID quota transaction now also creates a private, one-shot reservation receipt; denied requests cannot reach Gemini even when attempts overlap.
- Refunds after provider failure atomically restore the matching day's counter and any consumed global signup bonus, then delete the receipt. After a successful provider response, the receipt is deleted without restoring usage. The existing scheduled retention job removes abandoned receipts after seven days; an unrefundable failed cleanup logs an explicit error while preserving the quota debit.
- Removed the now-unused read-only food-photo scanner quota preflight. Barcode, voice, template and daily-log quota paths, limits, app-level rate limiting, failed-scan cooldown, billing, auth, UI, dependencies and customer data schemas are unchanged.
- Added scanner refund/rollover tests and a source-level ordering regression guard. No Firebase deployment, real Gemini call, provider/device test, or Firestore emulator test was executed in this source delivery.

## 2026-11-20 — SEC-01 billing webhook event-order and provider reconciliation guard

- Added canonical Firebase Functions billing event guard to compare provider timestamps and event IDs transactionally before updating both entitlement and subscription state, blocking stale, duplicate, ambiguous equal-time, and cross-provider free/pending overrides. Transaction-completed checkout hints no longer advance the subscription-event clock, and retry of an already-committed event repairs missing queue/trial side effects. Paddle reconciliation captures the upstream snapshot-read boundary to prevent late callbacks from rolling it back.
- RevenueCat events require a configured allowlist for their `PRODUCTION` / `SANDBOX` environment; RevenueCat entitlements no longer enter Paddle-only scheduled reconciliation, including legacy queued entries.
- Added synthetic negative/positive billing guard tests and a dedicated SEC-01 hardening/deployment checklist. No price, trial duration, UID auth contract, web/native UI, dependency, Firestore rules, Firebase deployment, or provider-console setting changed. Actual emulator/provider/device validation remains pending.

## 2026-11-20 — Prevent future environment and credential exposure

- Removed tracked real env configs from current Git tree, added safe examples and Git/EAS ignore rules.
- Added source and exported-web-asset private-credential scanner, unit tests, and GitHub Actions; the web build and repository-hygiene validation now enforce it.
- Firebase backend/full deploys fail closed when local non-secret functions/.env configuration is absent; production logic and existing defineSecret bindings remain unchanged.
- Historical Git commits are not rewritten; production/provider and runtime evidence remains separate.

## 2026-10-17 — Phase 5 Modernization Preview presentation convergence

- Verified all eight Preview screen source files already compose shared presentation without private StyleSheet objects; retained those screens and their existing behavior.
- Centralized repeated dense/metric/chart/heading text sizing in `foundation/tokens.previewTextPresets` and migrated Analytics, Auth, Onboarding, Profile/Premium, Simulator, shared patterns, record rows, navigation, controls, Voice, camera text and Trend charts to consume it across Light and Dark themes. `PreviewText` retains canonical ordinary type roles.
- Corrected Magic Email login icon from a fixed light green fill to theme-aware accent surface/text. Consolidated duplicated Food/Weight photo-edit badges into `AppPatterns.PhotoEditBadge` and matching nutrition-summary modal insets into one shared foundation owner, removing both overlay-local clones.
- Added an architecture test and updated the existing Modernization validator to protect shared consumer usage and prevent private screen design systems. No new packages or production-layer imports.
- Source validation and deployment are not device/browser acceptance. Real desktop web, PWA/mobile, iOS and Android visual/accessibility testing remains pending; no saved-data, Brain, auth, billing, Firebase, domain, navigation or product behavior changed.

## 2026-10-17 — Modernization Preview Phase 4 Food Details and modal consistency

- Made Food Details neutral panel consume canonical `InsetSurface` in both themes instead of painting its own neutral fill/radius. Removed the fixed five-line empty viewport for short content; measured text determines natural height, while longer descriptions preserve their existing five-line collapsed and eight-line expanded scroll behavior.
- Aligned the Details label to the panel's top inset and separated the optional expand action so the label does not shift when it appears. Preserved scroll-to-top/bottom, reduced-motion reveal, existing Food data/metric semantics, and modal keyboard/focus/handle behavior.
- Removed duplicate 24px modal radius overrides from details/confirmation variants. Introduced reusable semantic item-title, compact-modal-title and dialog-title typography roles matching prior displayed sizes, replacing local font overrides across the shared Food/Overlay consumers.
- Added a pure modal-viewport geometry test, cross-consumer architecture test, and updated the existing preview source validator and corner-geometry tests. Pending browser/PWA/iOS/Android visual verification remains separate from source checks; no production UI, domain/Brain, Firebase, auth, billing, persistence, dependencies or native release changes.

## 2026-10-16 — Modernization Preview Phase 3 canonical controls and tabs

- Migrated real shared control consumers to the approved dual-theme neutral-rest contract: Food/History/Insights primary tabs now use shared 46px/13px-semibold styling, while compact filter/metric controls and date-range controls consume one shared 12px-semibold typography and geometry contract.
- Removed the stronger resting fill and now-obsolete `strongSurface` opt-in from Quick Log Photo/Barcode/Voice/Manual tiles; all use canonical `surfaceNeutral` while retaining a distinct pressed state. Search X now uses the primary section surface instead of the page canvas.
- Unified date track/rest surfaces, reused shared type roles in the calendar, and consolidated duplicated segmented/compact/range label styles. Neutral circular actions and theme-toggle thumb now consume their matching neutral/raised surface roles.
- Updated the existing Food Workspace regression test, added cross-screen shared control contract tests, strengthened the Modernization validator, recorded removed duplicates, and updated the active architecture audit.
- No changes to Library View All/View Less, navigation destinations, underlying logging/Brain/domain logic, Firebase, auth, billing, persistence, dependencies, production UI or native infrastructure. Browser/PWA/iOS/Android visual acceptance remains pending.

## 2026-10-16 — Modernization Preview Phase 2 Light/Dark visual foundations

- Applied the approved Light/Dark semantic resting surfaces: standard outlined field fill aligns to the primary card in both themes, and Dark neutral inset is now `#1D2123` while Light remains `#F3F4F4`.
- Corrected `InsetSurface` to honor its semantic accent tone. Centralized seven canonical `PreviewText` line heights and removed local typography overrides from shared section headers, preference labels, and record-row title/detail presentation.
- Added a focused regression test and source validator guard. Tabs, action tiles, filters, search-clear styles and modal-specific Food Details geometry remain for Phases 3 and 4. No Library disclosure, product/Brain, Firebase, billing, auth, persistence, dependencies, native release or production UI changes.
- Source validation does not establish browser/PWA or iOS/Android visual acceptance.

## 2026-10-15 — Modernization Preview authenticated shell regression fix

- Fixed a runtime regression introduced by the prior modal-aware scroll-control change: `AuthenticatedScreenShell` referenced `state.overlay` without owning `usePreviewState()`, which could prevent authenticated Preview screens from rendering.
- Moved the existing Preview-state hook to the correct authenticated shell owner and removed the accidental unused hook from `PublicSiteChrome`.
- Strengthened the viewport architecture test and Modernization source validator to enforce the correct hook ownership. No other UI, domain, Brain, Firebase, auth, billing, persistence, dependency, or native behavior changed.

## 2026-10-15 — Voice, Food Details, overlay and Quick Log visual hardening

- Rebalanced Voice around the approved Handle → Microphone → Status → Description → Footer composition without shrinking the 96px microphone. Removed the 196px stage minimum and the always-reserved idle meter slot; real meter/busy feedback now occupies space only while active inside the same stable bounded modal. The Description field now inherits the canonical FormControl surface instead of overriding it locally.
- Made long Food Details summaries easier to read with the existing two-line vertical BillboardText treatment, reduced the expanded Details viewport from ten to eight lines, moved the Details container to the semantic 16px inset radius, and reserved internal clearance for the shared directional scroll button so it no longer overlays text.
- Suppressed authenticated page-level floating navigation while any Preview modal overlay owns interaction, preventing the underlying page scroll control from protruding through Food Details or other modal flows.
- Restored the approved Quick Log Library contract through shared RecordList ownership: 10 initial rows, View All reveals all remaining rows in one action, and View Less returns to 10. Other RecordList consumers keep Show More/Show Less defaults.
- Preserved the long overflow fixture, food calculations, assisted-entry semantics, real microphone metering, Preview-only simulated transcription, keyboard/focus owners, Brain, Firebase, auth, billing, persistence and production UI. Runtime/browser/device acceptance remains separate evidence.

## 2026-10-15 — Modernization Preview shared surface and modal geometry convergence

- Reduced authenticated neutral-surface overlap by retiring the unused `surfaceSection` theme role and migrating the three shared `surfaceSoft` consumers to the existing canonical `surfaceNeutral` role. The separate public-site palette token remains untouched.
- Preserved distinct active roles for inputs/standard surfaces, entry surfaces, secondary control tracks, stronger action-tile/pressed surfaces, raised surfaces, Hero presentation and semantic metric/status colors.
- Restored Food Details and confirmation variants to the canonical 24px `ModalComposerShell` geometry instead of the 22px primary-section radius.
- Added regression coverage in the shared corner-geometry test and Modernization source validator. No screen layout, domain logic, Brain, Firebase, auth, billing, persistence, dependencies or production UI changed.
- Source-level validation is separate from browser/PWA/iOS/Android visual acceptance, which remains to be performed after the focused modal corrections.

## 2026-10-13 — Voice Description composer and semantic authenticated corners

- Voice now displays a genuine two-row Description input with an inline upper-right 2↔4-row expand action; longer text scrolls inside the field. The canonical FormControl supplies the transparent floating label and focused “Describe what you ate...” hint.
- Voice’s existing ModalComposerShell footer now always shows Cancel and Continue. Continue is disabled until ready with editable text. Cancel discards an active recording or closes when otherwise ready, and the persistent microphone toggles start/stop recording on tap.
- The requested fixed modal height is reduced to a compact 414–446px with shared overflow/focus scrolling. The actual audio meter, external accent edge glow, recording permissions, mocked Preview transcription and structured Add Food handoff are preserved.
- Authenticated corner tokens now own modal 24px, field 14px and small control 12px alongside existing section 22px/inset 16px roles. Shared FormControl and its SVG notch, ModalComposerShell variants, and popovers consume those tokens. Pills, tab tracks, and other intentionally rounded controls retain their geometry.
- Updated focused source contracts and regression tests. Browser/PWA/native and iPhone keyboard acceptance remain pending.

## 2026-10-12 — Voice edge glow correction and grouped Quick Log controls

- Corrected the isolated Preview Voice microphone visual after real iPhone review: replaced the solid accent-filled disc with a neutral, high-contrast 96px microphone button and a genuine transparent radial accent glow **outside its circular edge**. The edge-only SVG halo sits behind the button and gently breathes with the shared reduced-motion preference. It never covers the microphone glyph, simulates metering, or introduces an additional visible panel.
- The mic remains one stable button (same size and location) in ready, starting, listening, transcribing, processing, and review, disabled during active operations. Reserved status and metering areas are retained. The existing modal stays fixed-height; its bounded request is raised enough for the transcript/review controls to remain scrollable and accessible rather than being visibly clipped.
- `FoodWorkspace` now composes the canonical `PreviewSurface` around the existing borderless `SegmentedControl`, quiet shared `SearchField`, and Quick Log's four `ActionTileButton` methods. The tiles consume the opt-in shared `strongSurface` treatment for readable contrast within the white section; other action tiles retain their old appearance. Filter rows, Top Picks, Library, Auto-Log and Manage behaviors stay outside the wrapper and unchanged.
- Focused shared-ownership and Voice source contracts were updated, and a FoodWorkspace composition regression test was added. No recording provider, transcription seam, user data, Brain, Firebase, billing, or production UI was changed. Source-level checks are distinct from actual iOS, Android, browser, PWA and deployment/visual evidence.

## 2026-10-12 — Voice Log breathing microphone, stable modal and centered shared input label

- Corrected the approved isolated Modernization Preview Voice UI after iPhone ready/starting-state screenshots. The old neutral inset panel and concentric mic halo were retired. A single accent MaterialFill-based microphone button now breathes gently through a bounded opacity cycle, respecting the canonical reduced-motion setting. The breathing effect is decorative and **not** the recorder-meter output.
- The microphone remains rendered in ready, starting, recording, transcribing and processing states; tap is enabled only in ready. The two existing instruction lines are a permanent status/title slot showing phase-specific progress and supporting context (including actual recording duration). The real expo-audio meter history remains unchanged and stays distinct from the visual breathing gradient.
- `ModalComposerShell` gains an opt-in `fixedHeight` (bounded by its canonical viewport maximum). Voice uses it with its baseline-requested `minHeight`, ensuring the sheet does not change height when the microphone starts, recording stops, or transcript review begins. More text stays inside the same shared focus-scroll area; shared keyboard/viewport ownership is unchanged.
- Removed the Voice text field's up-arrow send shortcut. Its empty label is now `or type here...` and is centered vertically via the shared `FormControl.centerEmptyLabel` opt-in. On focus/filled, it uses the existing animated outline-notch label ownership. The editable transcript, optional expansion, Cancel/Stop and Cancel/Continue actions, real recorder provider and mock Preview transcription flow remain.
- Updated source guardrails, architecture tests, changelog and active documentation without changing protected production code. Source-level checks do not prove browser, PWA, or native device visuals or the still-deferred iPhone keyboard problem.

## 2026-10-11 — Compact Voice Log instrument UI (approved visual corrective)

- Reworked the existing isolated Preview `VoiceCaptureComposer` after real iPhone review exposed a tall, nearly empty modal. The root cause was a 440–560px baseline minimum combined with flex-filled microphone content; the new stable minimum is bounded to approximately 300–360px while the content scrolls and sizes naturally. `ModalComposerShell`, its draggable handle, empty title, no X, focus-aware scroll and keyboard owner are unchanged. The modal no longer requests `contentFill`.
- The mic/listening/review states now share one softly tinted `InsetSurface` skeleton with a nested neutral microphone halo, restrained instruction text (not a modal title), live measured audio-level history and timer while recording, and a smaller mic presentation while reviewing text. The compact `Type here` pill stays directly below the panel; the same editor expands for correction and optional maximization, followed by Cancel/Continue. No separately floating composer or duplicate shared surface was introduced.
- The real recorder-meter history, microphone permissions/cleanup, preview-only simulated transcription seam, editable review before Continue, Add Food handoff, shared input-focus behavior and lifecycle protection are preserved. No changes to production, Brain, billing, or Firebase were made.
- Updated source validators, focused presentation regression tests, and active UI/focus docs to require the newly approved geometry and reject a reintroduced flex-filled oversized Voice modal. Source inspection is not mobile-browser/iPhone/device acceptance; real keyboard/metering review is still pending.

## 2026-10-11 — Voice Log real metering and single-composer review

- Redesigned only the isolated Modernization Preview Voice Log presentation. The shared `ModalComposerShell` retains its draggable handle, empty title, hidden X close action, stable minimum-height keyboard contract and shared focus scroll. The mic remains prominent when ready/listening and becomes smaller during text review. Status, recording timer and a restrained actual-level history provide feedback without a page heading.
- Replaced the old sine-shaped meter-bar envelope with a bounded 28-sample history derived directly from the `expo-audio` provider's dBFS `recorderState.metering` readings (polled every 100ms). Invalid or unavailable metering does not generate fictitious voice activity and eventually shows a quiet availability message. The meter model is pure, separately tested and does not call native recording APIs from presentation.
- Stopping the recording now always transcribes into the existing `PreviewTextInput` editor; it never immediately submits. Focus or text expands that same composer to an approximately four-row editor, with optional further expansion, a mic/re-record control, Cancel and Continue. Continue alone invokes the existing Preview assisted-food processor and existing Add Food handoff.
- Microphone permission, start/stop/cancel/cleanup, stale-operation guards, app-background interruption behavior, system focus/keyboard owners, Preview isolation and other food flows were preserved. No production transcription integration was added: `transcribePreviewVoiceRecording` still returns a deterministic simulated transcript in Preview. The **mic levels are genuine** but speech-to-text remains a Preview fixture.
- Updated the existing source validators and added focused real-level history and presentation architecture tests. Source evidence is separate from unperformed deployed browser/PWA and iOS/Android device/keyboard checks; the previously deferred iPhone Barcode/Voice keyboard issue has not been relabeled resolved.

## 2026-10-11 — True notch for transparent outlined form labels

- Built on the already-published transparent-label corrective without reverting it. Shared `FormControl` now interrupts the top border as a measured stroke-only outline while the label floats, rather than allowing the border line to pass behind the transparent text.
- The transparent label carries no painted background and no label padding; the original focus/filled animation and reduced-motion handling remain. The notch stays open until an empty label completes its blur animation. The existing `react-native-svg` dependency supplies the outline; no new package or duplicated field implementation is introduced.
- Updated the focused source regression test and Preview accessibility/current-state documentation. No Manual Food layout, nutrition logic, action, form flow, keyboard/viewport infrastructure, or production code changed. Visual/runtime acceptance across web, PWA, iOS and Android remains pending.

## 2026-10-11 — Compact Today carousel page indicator

- Tightened the existing `HeroCarousel` indicator by reducing its button width from 25px to 12px while retaining the shared 4px inter-button gap, producing 16px dot center spacing instead of 29px. Dot diameter (7px), placement below Hero, color semantics, accessible page selection and swipe/arrow/page navigation remain unchanged.
- Added a modest `hitSlop` around each smaller dot action, without adding another navigation implementation or changing the Hero's height. Extended the existing shared carousel architecture test and refreshed Today's current visual contract.
- This is a Modernization Preview source-level visual correction; deployed mobile-web/iOS/Android validation still requires actual runtime evidence. No unrelated areas changed.

## 2026-10-11 — Transparent floating form labels (visual corrective)

- Removed the opaque surface fill from the floating label in the shared Modernization Preview `FormControl`. Labels now overlap the upper-left input border transparently, including inside the four tinted nutrition metric cards, without white rectangular patches.
- Updated the shared presentation test and current accessibility/presentation documentation. No layout, field value, category, logging, template, modal, native focus, viewport, Brain, Firebase, or production logic changes.
- Source checks are distinct from pending mobile-web/iOS/Android visual acceptance.

## 2026-10-11 — Shared outlined floating labels and Manual Food composer refinement

- All labeled Modernization Preview `FormControl` inputs now use the same animated outlined floating-label treatment: the label starts inside an empty field, rises and shrinks to overlap the upper-left border on focus, stays there while filled, and returns inside only when empty and blurred. The label interrupts the border without an additional visible label box. Reduced-motion preferences, focus registration, helper/error semantics and native/web accessibility remain under existing shared owners.
- Manual Food now uses a 100px food visual beside two aligned floating-label inputs (Name and Description). Its Nutrition section consumes the exact existing `FoodNutritionBoxes` / `MetricBox` skeleton in an editable mode, rather than maintaining a second four-metric editor layout. The compact serving/portion input remains editable within the Nutrition heading.
- Full Details uses the shared multiline floating-label field. The shared Save as Template row remains intact, and the main action footer now presents Cancel and Log (or Cancel and Update Food for template editing). The existing meal-category selection stage, mock reducer actions, photo attachment state and source-specific drafts are preserved. Manual Entry does not add another standalone modal or input-focus owner.
- Scope is Modernization Preview presentation only. Browser/PWA/iOS/Android visual and keyboard/device acceptance remains pending; the known Barcode/Voice keyboard behavior is deferred and has not been changed.

## 2026-10-09 — Canonical carousel arrows and production-aligned web modal focus

- Today and Top Picks now use one canonical **36px carousel arrow** from `previewControlSizes.carouselNavigation`. The shared arrow component calculates its own size, icon size, touch extension, half-overlap and vertical top from a caller-supplied center line; per-screen size overrides and size-dependent `top` offsets are removed. The different hero/shelf layouts and carousel scrolling are preserved.
- Compared production `BottomComposer` with Preview's shared modal focus. Preview's web scroll owner could previously request a scroll beyond the real scroll limit without extending the scrollable body, leaving the modal-wide focus surface to translate. The web scroll owner now adds **only the measured missing transient content scroll extent** via React state, resets it after keyboard dismissal, and gives scrolling the first opportunity to reveal the focused input before any residual surface movement.
- `ModalComposerShell` preserves its measured web session height while the keyboard is open, preventing internal focus padding from expanding or collapsing the modal. No Voice, Manual Entry, Barcode, root navigation, native keyboard provider, or domain code was changed.
- Added regression tests and hardening guards. Source/geometry checks are separate from full typecheck/build, desktop web, mobile Safari/PWA, iOS and Android device acceptance.

## 2026-10-09 — Top Picks desktop navigation aligned to section edges

- Moved the existing 36px Top Picks carousel arrows from their previous 16px interior inset to the **outer edges of the Top Picks section** on desktop web, reusing the same optional 50/50 half-overlap positioning provided by the shared CarouselArrowControls.
- Enabled overflow visibility only when desktop-web navigation is present. The FoodShelf horizontal ScrollView continues to clip its card content normally; the food cards, quick-log buttons, existing swipe/wheel navigation, and shared carousel controller remain unchanged.
- No native iOS/Android or narrow mobile-web changes. Extended the existing source/architecture regression checks to assert correct ownership and placement. Actual browser acceptance remains pending.

## 2026-10-09 — Desktop hero carousel arrows straddle the card edges

- On desktop web only, the shared carousel arrow control now supports an optional half-overlap position: each 44px circular button is centered on its respective Today hero card edge, with 22px outside and 22px inside.
- The Today hero wrapper permits this deliberate visual overflow while its horizontal ScrollView continues to clip the slides. The same shared arrow primitive remains consumed by Top Picks without opting into edge overlap, preserving its existing inset buttons.
- No changes to paging, carousel content, focus/keyboard, camera, native iOS/Android, or mobile web navigation. Added source regression assertions for the web-only opt-in, overflow safety, and unaffected Top Picks.
- Browser visual acceptance remains pending; source assertions do not prove rendered geometry.

## 2026-10-09 — Camera contained in actual Preview workspace on web

- Replaced the unreliable full-window React Native Web capture Modal portal with an inline, root-relative shared capture overlay for both desktop web and mobile web/PWA.
- On desktop web, the camera frame is constrained by the authenticated workspace and stable viewport (640×820 maximum and 24px gutters). The backdrop remains dismissible and the shared modal accessibility focus scope is preserved.
- Mobile web/PWA keeps immersive root-relative capture, and native iOS/Android keeps the existing full-screen native Modal. Camera/Barcode preview, permission, photo processing, scanning, manual barcode entry, and recording/domain code are untouched.
- Added executable frame-geometry test cases and source regression guards rejecting the retired conditional web full-window portal. Browser/device acceptance remains pending.

## 2026-10-09 — Camera flex regression and shared carousel correction

- Corrected the desktop camera's zero flex-basis regression by separating immersive flex layout from the bounded desktop frame. The frame is stacked above its backdrop. Mobile/native camera, capture, and Barcode capability code remains unchanged.
- Migrated Today Hero and Top Picks to one measured carousel controller and shared accessible arrows, with actual scroll limits and desktop wheel input for Top Picks. Their visual layouts and food actions remain unchanged.
- Updated source tests, validators, and hardening documentation. Browser, device and deployment verification are not implied by source checks.
- No changes to Brain, Firebase, production UI, authentication, billing or persistence.

## 2026-10-09 — Desktop capture frame and Top Picks regression correction

- Give the transparent web camera modal a definite full-window overlay size and prevent its bounded camera frame from relying on flex allocation. Keep the native/mobile immersive path unchanged.
- Make Top Picks navigable on desktop web with previous/next controls and horizontal scroll-position tracking, reusing the existing canonical carousel paging functions rather than creating a second paging algorithm. Preserve touch/native swipe and food actions.
- Add focused architecture regression checks. Camera rendering and browser interactions still require runtime confirmation.

## 2026-10-09 — Shared web viewport, camera, carousel, and keyboard correction

- Replaced desktop web's browser-wide Camera/Barcode presentation with a bounded, centered shared capture modal (640px maximum width, 820px maximum height, with responsive gutters). Mobile web/PWA and native retain the existing immersive full-screen camera. Camera shade and footer controls now derive from the actual captured frame instead of full-window height when contained.
- Extended the canonical HeroCarousel with web scroll snapping, live scroll-position tracking, accessible desktop previous/next arrows and operable page dots; native paging and touch scrolling remain in the same component, with index boundaries in a small pure model.
- Centered the shared authenticated floating-overlay workspace explicitly so the up/down scroll assistant cannot become left-anchored outside the bounded workspace.
- Reversed the failed Voice typing-only modal shrinking; Voice again retains its established shared modal minimum and fill layout. The web shared focus provider now invokes the existing non-scroll reveal surface after scrolling the nearest registered owner, and the pure geometry model prioritizes a focused field when a tall modal cannot fit above the keyboard. Barcode's strict standalone-footer clamp remains unchanged.
- Updated focused regression tests, validators, architecture documentation, and removal ledger. No production app/domain/Brain/Firebase/auth/billing/SDK behavior was modified. Source checks do not establish desktop/mobile browser, PWA, native-device, camera-provider, build, or deployment acceptance.

## 2026-10-08 — Shared root coordinate correction and compact Voice typing

- Corrected the prior unsuccessful authenticated-shell-only keyboard-height fix. `PreviewRoot`, rather than a child shell, now holds the stable baseline height and supplies the background visual-pan correction from the viewport model.
- Web viewport signals now include `VisualViewport.pageTop`, with document-body geometry fallback when iOS WebKit underreports movement. Root correction persists through blur until the page position returns, avoiding keyboard-dismissal jumps. The single viewport model tracks the unfocused page origin and computes focused document-pan correction independently of keyboard height; native retains no document pan.
- Removed the competing `keyboardStableHeight` branch in `AuthenticatedScreenShell`. The bottom navigation's own anchoring/scroll-jump behavior was not modified.
- Voice Log retains its existing tall listening/recording state but allows its typing editor to size the shared `ModalComposerShell` naturally. Manual Entry remains scrollable, and shared focus/Barcode handling stays unchanged.
- Added viewport-model and shared-owner regression guards. Prior iPhone screenshots demonstrated failure of the old implementation; no post-change iPhone, Android, PWA, or browser runtime evidence is claimed yet. No production/domain/Firebase/billing/Brain code changed.

## 2026-10-08 — Keep authenticated navigation behind the keyboard

- AuthenticatedScreenShell preserves its pre-keyboard layout height only while the keyboard is visible. FloatingBottomNav, bottom docks, and scroll-jump chrome remain anchored to the natural screen rather than riding above the keyboard on resized web/native viewports.
- Existing ModalComposerShell and focused-input reveal ownership remain unchanged. Manual Entry, Voice Log, and Barcode retain their content and focus behavior; the keyboard may overlap underlying navigation while focused fields remain independently revealable.
- No production screen, domain, Firebase, billing, or Brain code was changed. Browser/PWA and native device verification remain pending.

## 2026-10-08 — Native measured focus correction for floating modals

- Native `PreviewFocusScrollView` now registers with the shared native visibility provider. Actual focused-input rectangles, nearest scroll ancestry and safe viewport geometry determine the smallest necessary correction, rather than automatic keyboard-height panning.
- Added only the missing temporary scroll capacity when required for a covered field, reset on keyboard dismissal, while keeping normal page/modal layout and forwarded scroll APIs intact.
- Reused the existing `PreviewFocusRevealSurface` around native floating modal panels as the residual non-scroll strategy; Barcode's separate already-approved focused-footer usage remains unchanged.
- Updated source-level regression guards and documentation. Browser/PWA/native-device runtime and deployment checks remain pending; no production, domain, billing, Firebase or Brain code changed.

## 2026-10-08 — Shared non-scroll focused-control reveal

- Added `PreviewFocusRevealSurface` as the canonical non-scroll focus owner. It measures the actual active input against the shared `safeVisibleRect`, applies only the minimum temporary transform required, and clamps that transform so focus correction does not push the surrounding surface outside safe viewport bounds.
- Migrated Barcode manual entry away from its bespoke `keyboardBottomInset` / focused-footer top formula while preserving the working edge-to-edge camera layout and baseline footer position.
- Simplified `FullScreenCaptureModal` back to capture geometry only; focused-control visibility now belongs entirely to the shared focus interaction layer.
- Preserved scrollable pages and modals on `PreviewFocusScrollView` / `KeyboardAwareScrollView`; already-visible fields receive zero correction, and the underlying layout is never permanently resized or padded for focus.
- Corrected stale input-coverage tests and source validators so they enforce the current shared focus strategies rather than the deleted lift implementation.
- No Brain/domain/Firebase/billing/auth or production implementation changed. Browser/PWA/native-device verification remains separate evidence.

## 2026-10-08 — Focused-control-only viewport correction

- Corrected the shared modal keyboard behavior so software-keyboard appearance no longer shrinks and re-centers the entire modal inside the keyboard-visible frame.
- Preserved each modal's natural baseline layout canvas and left visibility correction to the canonical shared focus owner, which measures the actual active text field against the safe visible viewport and applies only the minimum required reveal.
- Added regression guards proving already-visible inputs remain untouched and preventing the retired whole-modal keyboard framing from returning.
- Preserved the edge-to-edge Photo/Barcode capture coordinate model, shared PreviewTextInput, Voice lifecycle, modal accessibility, Brain/domain/Firebase/billing/auth behavior, and all production implementation.
- Source/architecture validation updated; live mobile browser/PWA and native-device verification remain separate evidence.

## 2026-10-08 — Edge-to-edge Preview capture modal

- Introduced one shared full-screen, borderless camera modal for Photo and Barcode, with the actual modal root as its layout coordinate system.
- Kept the camera image on a stable baseline while Barcode's focused entry bar follows the visible keyboard boundary inside the measured modal root; removed the prior camera viewport extension and its competing bottom offset.
- Preserved Preview-only scanning, camera/photo, permissions, manual barcode processing and shared text-input behavior. No production application changes.
- Static source checks updated. iPhone keyboard/browser, native runtime, and build validation remain pending.

## 2026-10-08 — Modernization Preview keyboard-safe containment correction

- Replaced focused-child translation with a shared bounded keyboard-visible viewport frame, preserving the viewport baseline when web keyboard geometry events arrive out of order.
- Anchored Barcode manual entry above the keyboard without translating the camera root; Voice now relies on bounded shared modal geometry and focus-aware scrolling instead of fixed-top/height overrides.
- Preserved the canonical `PreviewTextInput`, modal composer, focus-aware scroll owners, camera/voice lifecycle and all production code.
- Retired the now-unused focus-lift component/function and replaced its implementation-presence assertions with viewport-transition and keyboard-safe-containment regression coverage.
- Focused source/architecture validation only; live mobile browser/PWA, native-device and build/test evidence remain Pending.

## 2026-10-07 — M7 final Modernization architecture audit

- Completed the final source-architecture audit against live `main` after M0-M6.
- Verified all eight Preview screens remain StyleSheet-free and do not directly own provider SDKs/browser device mechanics or production Firebase/Brain/billing/auth responsibilities.
- Verified the approved Today baseline remains byte-for-byte unchanged from the M1 checkpoint.
- Verified shared UI ownership, overlay routing, semantic Preview view models, cross-platform capabilities, retired-helper cleanup and generated-native-root hygiene remain intact.
- Rated source-architecture readiness at 9.2/10: no new application-code corrective is required to close M7.
- Kept M6 browser/PWA/iOS/Android runtime/device evidence explicitly Pending; source hardening is not runtime certification.
- Recorded future migration risk: Preview semantic fixtures/view models must map to real production outputs rather than become a second production authority.
- Recorded one separate non-blocking UI parity follow-up: Quick Log Library still uses the shared `Show More / Show Less` contract rather than the previously approved `View All / View Less` behavior.
- No application code, domain logic, Firebase, billing, auth, persistence, platform capability, dependency or lockfile behavior changed in M7.

## 2026-10-07 — M6 cross-platform hardening matrix

- Added an explicit Modernization hardening matrix for desktop web, mobile web/installed PWA, iOS and Android, separating source hardening from still-pending runtime/device evidence.
- Added `foundation/modalGeometry.ts` as the shared viewport-clamp owner for centered modals and wired both `ModalComposerShell` and Voice Log to the same resolved height.
- Fixed a short/landscape viewport mismatch where Voice keyboard-spacing math could use the requested 440–560px modal height even when the shared modal rendered at a smaller clamped height.
- Added `foundation/crossPlatformLayout.ts` as the shared Bottom Nav safe-area offset owner and migrated both physical nav placement and authenticated content clearance to it.
- Fixed installed-PWA safe-area handling so web contexts that report a bottom inset can clear the home indicator/system navigation while zero-inset desktop web retains the approved 18px gap.
- Added representative foundation tests for desktop, portrait mobile, landscape mobile, extreme-short modal viewports, zero/small safe-area insets and home-indicator insets.
- Added `modernization:preview:cross-platform:validate`, wired it into normal Preview validation and release source validation, and expanded Preview tests to include the foundation regression suite.
- Hardened the existing Modernization source validator to require the new shared geometry owners instead of the retired inline modal calculations.
- No Brain/domain semantics, Firebase, billing, auth, persistence, camera/voice provider ownership, product behavior, dependencies or lockfiles changed.
- Runtime evidence for browsers/PWA/iOS/Android remains Pending and must not be relabeled as passed until actually exercised.

## 2026-10-07 — M5 dead code / legacy workflow cleanup

- Proved the repository-local StackBlitz sync and local-repo ZIP helpers are not dependencies of active validation, release, deployment, Modernization, or product-runtime workflows.
- Removed the destructive `stackblitz-hard-sync.mjs` helper, which used hard resets and untracked-file deletion that directly conflict with current Git-safety policy.
- Removed the read-only `stackblitz-sync-status.mjs` helper because StackBlitz is no longer a normal development workflow and Workflow B already owns safe local/remote Git inspection.
- Removed the standing `package-local-repo-zip.sh` helper and its npm entry; exceptional packaging remains possible when explicitly requested through repository-delivery guidance without making ZIP artifacts source of truth.
- Removed `repo:zip-local`, `stackblitz:sync-status`, and `stackblitz:hard-sync` from package scripts.
- Updated active governance/docs to record the helpers as retired and hardened `development:governance:validate` so the deleted files/package entries and stale pre-M5 “may remain” language cannot silently return.
- Preserved archived historical documents, Firebase/domain migration references, product runtime recovery modules, and the exceptional `fitmacros-repository-delivery` skill because those are distinct responsibilities and are not dead-code candidates.
- No application runtime, Modernization UI, Brain/domain logic, Firebase, billing, auth, persistence, platform capability, dependencies, or lockfile behavior changed.

## 2026-10-07 — M4 Modernization caller consolidation

- Audited current Modernization callers against the shared owners finalized through M1-M3 instead of mechanically replacing every low-level row.
- Migrated Search result destinations from a bespoke Pressable/icon/title/detail/forward row to the canonical `NavigationRow`.
- Extended the shared `RecordRowShell -> NavigationRow` path with an optional selected state so keyboard-active Search results keep visible and accessible selection without restoring Search-specific row geometry.
- Migrated Manual Food's custom `Save as Template` label/detail/switch composition to the existing `ToggleSettingRow`.
- Removed now-unused Search result row styles and Manual Food switch-row styles/imports.
- Hardened the Modernization source validator so Search and Manual Food cannot silently rebuild those shared patterns.
- Kept direct `RecordRowShell` callers that are genuinely generic detail/status/fixture rows; no artificial wrapper layer was added.
- No Brain/domain semantics, Preview view-model outputs, Firebase, billing, auth, persistence, platform capabilities, Today composition, modal behavior, dependencies or lockfiles changed.

## 2026-10-06 — M3 semantic / view-model boundaries

- Added a deterministic `src/modernization-preview/view-models/**` layer so Preview semantic fixtures/selectors sit between temporary Preview state and shared presentation.
- Moved Insights Overall Progress score/status/dimensions/note, trend datasets/KPIs and Guide copy out of `PreviewInsightsScreen.tsx` into `insightsViewModel.ts`.
- Moved Simulator projected status/weight, KPI values, projection paths, scenario summary, advanced-influence labels and Guide copy out of the renderer into `projectionViewModel.ts`; no production projection engine or Brain logic was imported.
- Moved Quick Log Top Picks meal-period/ranking logic into `foodViewModel.ts` and made its reference meal period deterministic for Preview review rather than dependent on the viewer's current clock.
- Moved History daily aggregation, synthetic fallback records, total/average summary values, Adjustment aggregation and date derivation into `historyViewModel.ts`.
- Added focused semantic view-model tests and expanded the Modernization Preview test command to include them.
- Hardened Preview source validation so the three renderers cannot reclaim these semantics and Preview view models cannot import production Insights/Projection/Brain/store/Firebase ownership.
- Corrected the immediately preceding cross-platform capability changelog/deletion headings from M3 to M2; that prior implementation remains unchanged.
- No production Brain/domain calculations, Firebase, billing, auth, persistence, platform capability behavior, Today composition, shared component visuals, dependencies or lockfiles changed.

## 2026-10-06 — M2 cross-platform capability boundaries

- Moved Modernization camera provider mechanics behind `src/platform/camera/**`: Preview UI no longer imports Expo Camera, browser MediaStream/scanner helpers, DOM video creation, zoom/torch helpers, or frame-capture utilities directly.
- Added platform camera preview contracts/implementations that preserve the existing web Photo MediaStream path, current web Barcode provider, native Expo Camera path, native lens discovery, flash/torch behavior, zoom capability handoff, and capture/backdrop behavior.
- Added `mediaPickerService.web/native.ts` so Preview UI no longer imports Expo Image Picker directly.
- Moved Voice recorder permission, Expo Audio mode, recorder lifecycle, metering, and cleanup into the platform audio capability while preserving the existing Voice composer states, transcript handoff, and visual behavior.
- Replaced the Preview-owned `useVisualKeyboardViewport` implementation with platform web/native keyboard viewport capabilities; web retains `visualViewport` resize/scroll compensation and native retains the dimension-shrink fallback.
- Hardened Modernization and platform-adapter validators so provider/browser mechanics are forbidden from Preview presentation and required behind platform capability owners.
- No Brain/domain calculations, Preview assisted-processing semantics, Firebase, billing, authentication, persistence, Today composition, modal design, camera/voice visual design, dependencies, or lockfiles changed.
- Browser/PWA and native real-device validation remains a separate evidence gate for this provider-sensitive phase.

## 2026-10-06 — M1 shared modal and overlay ownership

- Made `ModalComposerShell` the sole public centered-modal foundation by migrating Auto-Log, Simulator and Preview overlay callers off the pass-through `ComposerLayout` alias, removing that alias from `Overlays.tsx` and removing its barrel export.
- Reduced `PreviewOverlayHost` to routing/state handoff only. Search, food/meal, history/weight and destructive-confirmation implementations now live in focused feature overlay modules while preserving the same overlay types, dispatch behavior, visual primitives and interaction copy.
- Kept `ConfirmationDialogShell` as a semantic specialization that composes `ModalComposerShell`; no second modal geometry system was introduced.
- Moved the shared logged-food per-serving compatibility formatter into `FoodModalContent.tsx` so Food Details and delete-food-log confirmation consume one formatting owner after the overlay split.
- Updated the Modernization source validator and architecture documentation to guard the routing-only host, focused overlay modules and retired `ComposerLayout` path.
- No Today composition, camera/voice implementation, Brain/domain logic, Firebase, billing, authentication, production persistence, product semantics or approved visual behavior changed.

## 2026-10-06 — Establish M0 Modernization engineering constitution

- Added the canonical fitmacros engineering constitution covering React Native-first architecture, desktop web/mobile web-PWA/iOS/Android-by-default design, semantic duplicate audits, search-before-create ownership, shared skeletons, UI/domain layering, platform capability boundaries, touched-scope quality and evidence classes.
- Replaced the retired three-workflow model with exactly two normal workflows: Workflow A (ChatGPT Direct GitHub) and Workflow B (Codex Local GitHub-Connected Repo).
- Added the local GitHub-connected delivery skill and identified the existing atomic direct-main skill as Workflow A.
- Reclassified repository ZIP packaging and StackBlitz helpers as exceptional/legacy utilities rather than normal coding workflows. No legacy helper scripts were deleted in M0; dependency/deadness review remains later cleanup work.
- Removed active governance language that described cross-platform Modernization/native architecture as deferred or frozen. Production UI migration, native release, store work and external deployment remain separately authorized.
- Added `development:governance:validate` and included it in normal/release validation.
- No application runtime source, Modernization visuals, Brain/domain logic, Firebase, billing, authentication, camera/voice behavior, persistence, or production UI behavior changed.

## 2026-10-06 — Correct iOS keyboard visibility for Barcode and Voice

- Added one shared Modernization visual-keyboard viewport helper using the browser Visual Viewport API on web/PWA, with a window-dimension fallback elsewhere. It owns stable viewport height, visual viewport top offset and keyboard inset instead of letting Barcode and Voice invent separate keyboard math.
- Barcode now tracks focus explicitly. Its manual-entry pill remains centered when idle, then moves above the software keyboard immediately when the keyboard opens; it no longer waits for the first typed digit before becoming visible.
- Barcode keeps its stable Photo-derived guide geometry while compensating iOS visual-viewport panning, so bringing the manual field into view does not drag the scan guide.
- Voice now disables the modal body's own ScrollView while typing, compensates visual-viewport top panning, and translates only the bottom composer above keyboard overlap. This prevents the focused input from being auto-scrolled to the top of the large modal.
- Voice content-size growth now ignores empty focus events and clamps measured growth to a plausible text/line-driven height, preventing the textarea from feeding its already-laid-out height back into itself and inflating the focused composer.
- Preserved the 56-point idle wrapper, 44-point icon buttons, 42-point initial two-line text row, content-driven growth, large Mic, Listening status, live gauge, recording controls and transcript-to-input behavior.
- Updated the active Modernization architecture and source validator for the shared visual-keyboard owner and these iOS/PWA focus corrections.
- No Photo behavior, Manual Meal redesign, Brain/domain, Firebase, billing, auth, production persistence or unrelated functionality changed.

## 2026-10-06 — Keep Voice modal stable and make typing truly compact

- Corrected Voice keyboard ownership again: the canonical modal shell now supports an optional stable viewport-height reference and fixed top position, allowing Voice to keep its pre-keyboard modal geometry instead of shrinking/recentering the whole window when iOS/PWA reduces the viewport.
- Voice computes only the bottom composer lift required to keep the input above the keyboard. The surrounding modal stays anchored; keyboard avoidance is now local to the composer rather than the entire modal.
- Increased the idle Voice pill from exact button height to 56 points around the existing 44-point icon controls, adding the intended breathing room without turning the control into a large field.
- Reduced focus expansion to a genuine two-row composer. The text row starts at 42 points (two 21-point lines) and the action row remains below it; focus by itself no longer creates the previous oversized text box.
- Content-size measurement remains the sole automatic growth trigger beyond the initial two-row state. The normal editor grows only as text wraps, capped at 126 points before internal scrolling / explicit larger writing mode takes over.
- Preserved the one persistent TextInput, large central Mic, Listening status, live voice gauge, recording controls and transcript-to-input behavior.
- Updated the active Modernization architecture and source validator to guard stable modal geometry, local keyboard lift, 56-point idle wrapper and 42-point initial focused text row.
- No Barcode, Photo, Manual Meal, Brain/domain, Firebase, billing, auth, production persistence or other unrelated behavior changed.

## 2026-10-06 — Center Barcode entry and stabilize Voice typing

- Centered the Barcode manual-entry pill vertically inside the lower dark camera region instead of anchoring it near the bottom safe area.
- Stabilized Barcode camera layout against software-keyboard viewport shrink so manually typing a barcode no longer recomputes the camera shade depth or pushes the scan guide upward. Photo remains unchanged as the camera baseline.
- Corrected Voice Log keyboard behavior by removing top-pinned resize handling, making the modal minimum height responsive to the reduced keyboard viewport, and collapsing the central voice stage while the text field is actively focused.
- Reduced the idle Voice input wrapper to exactly one standard icon-control height. The same persistent TextInput now expands into a rounded two-row composer when focused or populated, with text above and controls below.
- Added content-size measurement so the Voice text area and wrapper grow naturally with longer messages, while retaining the explicit larger writing-area toggle.
- Added the large central Mic treatment. During recording the central stack is Mic -> Listening… -> live metering gauge -> real duration, while Cancel / Stop / Send remain in the bottom composer control.
- Kept generated transcript text exclusively in the same editable input. Starting/transcribing/processing status remains outside the text field and no separate review text box is introduced.
- Updated the active Modernization architecture and source validator for the centered Barcode footer, keyboard-stable camera framing, responsive modal viewport, auto-growing text composer, and large Mic/listening/gauge hierarchy.
- No Manual Meal redesign, production scanner-result behavior, Firebase, Brain/domain logic, billing, entitlements, authentication semantics, or production food persistence changed.

## 2026-10-06 — Align Barcode to Photo baseline and expand Voice assistant composer

- Kept Photo as the camera geometry owner and stopped Barcode from deriving a competing vertical baseline from its shorter barcode-entry footer. Barcode now consumes the normal Photo footer baseline while retaining its shorter/wider guide and barcode-specific input/torch behavior.
- Extended the canonical modal shell with optional minimum-height and fill-content support so large assistant canvases can reuse the same modal owner without creating a Voice-only shell.
- Enlarged Voice Log into a substantial handle-only assistant canvas while keeping the idle control itself compact: one pill with Type here, Mic and Send.
- Focusing or typing expands that same composer to roughly four text rows with actions in its bottom row. A shared maximize/minimize action can expand the writing area further; no second text box or review modal is created.
- Recording transforms the same composer control into Cancel X, real live metering/status, Stop and Send. Stop returns the transcript into the same expanded editable composer; Send during recording transcribes and submits directly.
- Starting, transcribing and processing remain inside the same continuous composer surface. Real Expo Audio recording/metering and the Preview-local deterministic transcript/food-understanding seams remain unchanged in scope.
- Updated the active Modernization architecture and source validator to lock Photo-baseline camera ownership and the large adaptive Voice assistant-composer behavior.
- No Manual Meal redesign, production scanner-result behavior, Firebase, Brain/domain logic, billing, entitlements, authentication semantics, or production food persistence changed.

## 2026-10-06 — Balance camera framing and make Voice Log an assistant composer

- Reworked the shared Photo/Barcode camera geometry so the active header and mode-specific footer are measured at runtime, one shade depth is resolved from the larger chrome requirement, and the same depth is applied above and below the live framing area. The dark focus treatment remains, while the Photo and Barcode guides now share a true visual center instead of being pulled by unequal footer height.
- Changed Voice Log from an auto-start recorder into the canonical handle-only assistant composer: no modal X, an initial rounded editable text field with Mic and Send actions, and no recording until the user explicitly taps Mic.
- Added the in-composer recording state Cancel X -> live metering gauge -> Stop -> Send. The gauge consumes Expo Audio recorder metering, Cancel discards the take without closing Voice Log, Stop produces editable transcript text, and Send during recording transcribes then submits immediately.
- Typing and voice now converge on the same editable text and assistant-send path before the existing Manual Meal Composer handoff.
- Kept real microphone permission/recording and real duration. Modernization still has no production speech-to-text/food-understanding provider, so transcription and food interpretation remain deterministic Preview-local seams rather than production claims.
- Updated the active Modernization architecture document and source validator to guard the balanced camera geometry, handle-only Voice modal, explicit-start recorder, text alternative, live metering and transcript review flow.
- No production scanner result behavior, Firebase, Brain/domain logic, billing, entitlements, authentication semantics, or production food persistence changed.

## 2026-10-06 — Lock warning toast to canonical yellow

- Corrected the shared Warning toast status fill to use the existing fitmacros yellow semantic (`previewMetricColors.fats`) rather than the darker generic warning color, while preserving the white warning icon and fixed toast geometry.
- No toast sizing/copy behavior, assisted-entry flow, camera/voice behavior, navigation clearance, domain logic, Firebase, billing or authentication behavior changed.

## 2026-10-06 — Complete Voice Log and shared assisted-entry feedback foundation

- Added Expo Audio 57.0.5 and a shared `VoiceCaptureComposer` that uses the canonical modal composer, requests real microphone permission, records actual local audio on supported iOS/Android/web runtimes, reports real recording duration, stops the recorder before processing and cleans up the audio session on close/unmount.
- Removed the previous fake Voice waveform, example prompts, accent microphone rings, timer-driven transition and hard-coded host-side Voice result. Voice processing remains deliberately deterministic and Preview-local until a production transcription/food-understanding contract exists.
- Added one shared Skia `BarcodeResultVisual`: a polished neutral dark gradient with the shared Barcode icon and the actual scanned/manual barcode number. Barcode identity now persists through Preview templates/logs and all shared food-thumbnail/modal consumers.
- Kept Quick Log `+ → spinner → check/X` feedback while holding the same accent-filled circular action throughout loading/success/error; terminal semantic color is now owned exclusively by Toast.
- Standardized Toast as one fixed-size auto-dismiss notification with short generic copy and no dismiss X. Success, error and warning use filled positive/negative/warning status circles with white Check/X/warning icons.
- Moved Quick Log's additional bottom breathing room into `AuthenticatedScreenShell` so every primary authenticated destination receives the same structural clearance above Bottom Nav without double-padding the optional scroll-jump control.
- Updated the Modernization validator, architecture/coverage docs and production-readiness hardening notes to lock the shared Voice, Barcode, feedback and clearance contracts.
- No production transcription service, Firebase assisted-entry backend, Brain/domain logic, billing, entitlements, authentication semantics or production food persistence behavior changed.

## 2026-10-06 — Correct compact zoom geometry and simplify barcode guide

- Kept the current compact zoom control size and 48px option spacing, but reduced the moving selection indicator to 42px and centered it within each slot so the highlight no longer visually collides with neighboring options or the outer pill.
- Removed the redundant `Align barcode inside the frame` instruction and its dead style; the shorter/wider four-corner barcode guide now stands on its own.
- No camera capability, capture, flash/torch, scanner processing, Meal Composer, Preview state, Firebase, Brain/domain, billing or authentication behavior changed.

## 2026-10-06 — Make camera controls functional and unify processing presentation

- Switched Modernization PWA Photo from Expo Camera's normalized web zoom abstraction to the existing production browser MediaStream owner. Zoom presets now apply directly to the live track through `applyScannerCameraZoom`, so supported values such as 0.5x affect the actual active camera stream.
- Routed PWA Photo capture through the production `runCameraCaptureFlash` path so a supported rear-camera torch is used only around capture and then turned back off. Native Photo retains Expo Camera's capture-flash behavior.
- Extended the shared zoom preset owner to prefer runtime-reported quick zoom factors when a camera platform can supply them; the browser fallback remains the production capability-filtered 0.5x/1x/2x set because MediaStream does not expose native optical switch labels.
- Changed Barcode torch icons to Lucide Flashlight/FlashlightOff while preserving the real continuous `enableTorch` behavior.
- Barcode now best-effort captures the current camera frame at detection/manual submit, darkens that frame as the processing background, and draws only the common Barcode icon plus barcode number directly over it with no card wrapper.
- Photo and Barcode now share one generic unwrapped `Processing, please wait…` status with the existing Preview label typography and a small spinner. Visible `Photo`/`Barcode` camera titles were removed.
- Preserved unlimited Modernization assisted-entry testing, the compact zoom selector, Photo/Barcode guide geometry, photo-library runtime behavior, and the existing result-to-Meal-Composer handoff. No Firebase, Brain/domain, billing, entitlement or production scanner-result behavior changed.

## 2026-10-06 — Consolidate camera zoom presets and compact scanner controls

- Moved the canonical camera zoom-preset calculation into the shared camera-hardware owner and migrated the production Meal Scanner plus Modernization Preview to consume the same `0.5x / 1x / 2x` capability-aware contract.
- Raw digital camera maxima such as `10x` are no longer surfaced as Modernization zoom presets. Each canonical preset is shown only when it is inside the active camera's reported zoom range.
- Reduced the Modernization zoom pill to a compact 30px control with narrower options, existing caption typography and a restrained translucent sliding selection indicator.
- Replaced the Barcode guide's decorative center scan line with the same four-corner guide language used by Photo, sized shorter/wider for barcodes.
- Kept native Photo library selection on the platform image-library API. Mobile web/PWA remains subject to the browser-owned iOS image chooser and does not add another fitmacros menu.
- Preserved unlimited Modernization assisted-entry testing and the existing capture/processing/composer handoff. No production scanner result logic, Firebase, Brain/domain, billing, entitlement or persistence behavior changed.

## 2026-10-05 — Use only local camera zoom capability and make Modernization unlimited

- Removed the forced 2×/3× web camera zoom options and the Min/Mid/Max fallback. PWA/web Photo now renders only the minimum, current and maximum zoom factors actually reported by the local camera track; if usable zoom capability is not reported, the zoom pill is omitted rather than simulated.
- Front/back camera changes refresh the local zoom capability, while native iOS continues to use device-reported physical lenses.
- Removed the Modernization Preview assisted-entry quota system entirely: no assisted-usage state, increment action, daily-limit gate, quota toast, or quota review scenario remains.
- Photo, Barcode and Voice can now be exercised repeatedly for Preview testing without closing/reopening Modernization. Product quota copy remains presentation-only and does not gate Preview behavior.
- No production entitlement, billing, scanner quota, Firebase, Brain/domain or production persistence behavior changed.

## 2026-10-05 — Correct PWA camera zoom and processing typography

- Fixed the missing Photo zoom control on the mobile-web/PWA path. The Preview now queries the browser camera track for reported zoom min/max/current values, maps those factors to the CameraView zoom range, refreshes capability when front/back changes, and keeps the existing smoothly sliding Reanimated pill indicator.
- When a browser does not expose numeric zoom factors, the pill remains functional using truthful Min/Mid/Max CameraView levels rather than inventing device multipliers.
- Kept native iOS physical-lens discovery intact for device-reported lens switching.
- Replaced the oversized centered processing hierarchy with a compact upper-screen status pill using only the existing Preview typography variants (label + caption) and a small loader.
- No food processing, assisted-result mapping, Preview persistence, Firebase, Brain/domain, billing or authentication behavior changed.

## 2026-10-05 — Complete assisted camera handoff and simplify native controls

- Removed the extra review/confirmation step from Photo and Barcode assisted entry. Photo capture/library selection and detected/manual barcodes now stop the live camera immediately, show a dedicated processing presentation, then open the existing Meal Composer already populated for review/editing.
- Photo processing displays the selected/captured image behind a neutral loader with progressive copy; the same image is handed into the Meal Composer Photo section and retained in Preview-local saved/logged presentation state.
- Barcode detection populates the manual barcode value and submits automatically; manual entry uses the exact same processing path via its Send control. Barcode results carry a shared generic barcode visual into the Meal Composer.
- Replaced visible Upload/Flip labels with icon-only camera controls matching Close. Flash/torch now use Lucide Zap/ZapOff icon states with no Auto label.
- Replaced hard-coded fake 1×/2×/3× camera zoom values with iOS physical lens discovery from the active front/back CameraView. The neutral pill renders only actual reported lens options and moves one Reanimated selection indicator smoothly between them; platforms without physical-lens metadata do not fabricate factors.
- Changed the barcode manual-entry surface from whitish form styling to the same neutral translucent camera-control treatment.
- Retired the globally floating Close Preview control and moved Preview exit to More → Preview → Exit Preview through a Preview-only runtime context.
- Kept Modernization Preview processing isolated: deterministic local assisted results mimic the production handoff shape without importing the production Firebase/auth scanner API or transmitting Preview-captured media.
- No production scanner API, Firebase, Brain/domain calculations, billing, auth semantics, or production food persistence changed.

## 2026-10-05 — Add basic native Photo and Barcode camera interfaces

- Replaced the Modernization Preview's static simulated camera background with the shared Expo `CameraView`, using the already-installed camera and image-picker dependencies and existing app camera permission configuration.
- Photo now opens directly into a clean neutral camera interface with close/flash controls, one pill-style zoom selector, native photo capture, direct device photo-library upload and camera flip.
- Barcode now opens directly into its scanner interface with automatic barcode detection and a persistent neutral barcode-number field that can be populated by a scan or typed directly. Barcode intentionally has no photo upload or shutter action.
- Added shared permission/loading/unavailable states: Photo retains photo-library upload when camera access is unavailable, while Barcode retains manual number entry.
- Kept the existing Preview-local post-capture/post-scan handoff intact; no production scanner processing, Firebase, Brain/domain, food calculations, auth or billing behavior changed.

## 2026-10-05 — Clean stale Modernization Preview contracts without changing approved behavior

- Aligned the Modernization Preview source validator with the implementation currently approved on `main`; contradictory guards for retired Food Details/delete-confirmation structures and the old remove-icon contract were removed or converted into anti-regression checks.
- Removed the dormant `RecordSection.viewControl` / section text-action disclosure path. Current `RecordList` Show More/Show Less behavior is unchanged and remains the only active list disclosure owner.
- Removed the no-op `FoodEntryRow.presentation` API and its Today call-site prop. `FoodEntryRow` rendering is unchanged because the prop was not consumed.
- Retired the pass-through `ModalWindowShell` compatibility alias and moved its remaining Search, History-day and calendar call sites directly to the same `ModalComposerShell` implementation, preserving modal geometry and behavior.
- Rewrote active Modernization Preview architecture/coverage/Today documents as current-state references so superseded requirements no longer sit beside active contracts. Historical decisions remain in Git history and existing changelog entries.
- No approved UI, layout, interaction, filtering, product state semantics, food calculations, Preview fixture behavior, Firebase, Brain/domain, auth, billing or production behavior changed.

## 2026-10-05 — Fix logical page end and harden billboard tap pause

- Authenticated page scroll snapshots now distinguish the physical ScrollView content height from a logical content height that excludes structural bottom clearance reserved for Bottom Nav, floating scroll navigation and bottom docks.
- The shared authenticated scroll-jump action resolves hidden/↓/↑ against logical content height. Once meaningful content is already within the current viewport, trailing structural blank space no longer keeps the control incorrectly pointing down.
- The existing physical bottom padding is preserved for safe visual layout; this change only corrects navigation semantics and does not compress the approved spacing.
- Hardened shared BillboardText tap-to-pause by continuously tracking the live Animated offset rather than relying on a stop callback. A tap now stops the active animation, records the exact current offset synchronously from the shared listener, and resume continues from that stored position.
- The shared billboard Pressable now owns its tap surface explicitly with hitSlop, propagation stop and pointer-events-disabled animated children. This applies equally to the Food Details name and description; no Food Details-specific pause implementation was added.
- No food calculations, persistence, camera flow, Firebase, Brain/domain logic, auth, billing or unrelated screens changed.

## 2026-10-05 — Finalize shared scroll clearance and readable billboards

- Replaced the oversized floating-navigation reservation with a canonical scroll-jump geometry token. The visible arrow remains 28 px, while its larger hit target continues to come from hitSlop and no longer inflates layout spacing.
- AuthenticatedScreenShell now reserves only the visible scroll-jump size plus a small shared content gap, and its shared focus calculation subtracts that exact same clearance. Show More focus therefore settles with the same visual breathing room that the resting layout has above the centered scroll arrow.
- The floating arrow's gap above Bottom Nav is also sourced from the same shared scroll-jump geometry token, removing another local spacing value.
- Slowed the shared food billboard from 30→22 px/s horizontally and 18→14 px/s vertically.
- Added tap-to-pause/tap-to-resume directly to the shared BillboardText overflow behavior. Pausing freezes the animation at its exact current offset; resuming continues from that same position rather than restarting. Name and description billboards inherit the same behavior automatically and pause independently.
- Static text that fits its viewport remains non-interactive, and reduced-motion mode continues to render without animated billboard interaction.
- No new screen-specific components or one-off navigation/overflow behaviors were introduced.

## 2026-10-05 — Align progressive focus, overflow controls and billboard testing

- Reconnected the shared paged RecordList path to the same existing Show More focus scheduler used by the normal reveal path. Quick Log can still reveal 10 rows at a time, but the interaction behavior is no longer a separate implementation. Show Less remains intentionally focus-neutral and returns directly to the minimum page.
- Added shared floating-overlay clearance to AuthenticatedScreenShell. Any screen using the centered floating scroll navigator now reserves one minimum-touch target plus medium spacing beneath its scroll content, preventing Show More/Show Less or other terminal controls from colliding with the floating arrow.
- Added `hasScrollableOverflow` to the shared ScrollNavigation owner and made `resolveScrollJumpDirection` consume it. Food Details now uses that same predicate for Maximize eligibility: when the complete Details body already fits inside the compact five-line viewport, neither Maximize nor a scroll arrow is rendered.
- Minimize remains available after an overflowed Details panel has been maximized, even when all content then fits inside the larger ten-line viewport.
- Corrected vertical BillboardText overflow detection so animation starts only when the measured rendered description height actually exceeds the two-line viewport. Vertical measurement now uses the full hidden text's rendered layout height instead of line-array reporting.
- Expanded the Cottage Cheese runtime description to well over 700 characters and added a source guard so this stress fixture cannot silently become short again. It is intentionally excessive to make two-line vertical overflow testing unmistakable.
- Updated the long Details fixture wording to match the new overflow-aware Maximize/Minimize behavior.
- No nutrition math, food persistence, camera flow, Firebase, Brain/domain logic, auth, billing, or unrelated production screens changed.

## 2026-10-05 — Unify scroll-jump state and fix long-description billboard measurement

- Consolidated Quick Log page navigation and Food Details navigation onto one shared `ScrollJumpButton` visual and one shared `resolveScrollJumpDirection` state resolver. Both surfaces now use the same neutral wrapper, icon sizing, hit area, and breathing animation.
- Scroll-jump visibility is based only on real scroll geometry. If content fits, no arrow renders. If content extends below the viewport, the shared control shows ↓. At the true bottom it switches to ↑. The same rule applies to Food Details and the Quick Log page.
- AuthenticatedScreenShell now publishes scroll snapshots not only while scrolling but also when viewport/content size changes, so Show More immediately changes ↑ back to ↓ when new rows are added. The shell now owns both true `scrollToTop` and true `scrollToBottom`.
- Disabled the parent modal content scroller specifically for Food Details, leaving its persistent internal Details ScrollView as the sole vertical gesture owner. This removes nested parent/child competition that caused inconsistent manual Details scrolling on mobile web.
- Removed the artificial Details content bottom padding that could falsely make short content look scrollable. A short Chicken Breast Details body therefore renders no scroll arrow.
- Reworked billboard measurement so the invisible full-text measurement is a sibling of the clipped viewport instead of living inside it. This breaks the previous circular one-line height constraint that made the genuinely long Cottage Cheese description appear to be only "Creamy low-fat cottage cheese".
- Retained the continuous two-copy billboard and deliberate repeat gaps, and strengthened the Cottage Cheese runtime description again as a clearly multi-sentence stress case.
- Quick Log keeps the approved progressive 10-row Show More/Show Less behavior unchanged.
- No nutrition math, food persistence, camera flow, Firebase, Brain/domain logic, auth, billing, or unrelated production screens changed.

## 2026-10-05 — Consolidate progressive Library disclosure and bidirectional scroll navigation

- Reverted Quick Log Library from the destination-like View All/View Less behavior to the shared RecordList Show More/Show Less progressive disclosure. The Library starts at 10 rows, each Show More reveals the next 10, and Show Less returns directly to the minimum 10.
- Removed focus/reposition commands from the paged Show More/Show Less path so both actions keep the viewport steady except for unavoidable platform clamping after rows are removed.
- Added one shared neutral ScrollJumpButton with true up/down semantic icons and the same theme-friendly circular treatment approved for Food Details.
- Added AuthenticatedScrollToTopAction on top of the existing authenticated scroll owner. On long Quick Log Library pages it appears centered immediately above Bottom Nav only after a substantial scroll threshold and always scrolls to true page y=0.
- Simplified Food Details scrolling completely: one persistent ScrollView is vertically scrollable in both compact and maximized states, with bounce/overscroll enabled and no text-length/content-height eligibility checks. The parent modal composer is also explicitly nested-scroll enabled so the inner Details viewport has a deterministic gesture path on mobile.
- Extended the Guide MeasuredReveal primitive with optional explicit collapsed/expanded heights. Food Details now animates the real scroll viewport from 5 lines to 10 lines with the shared Guide timing/easing path instead of layering an absolute ScrollView over reveal spacers.
- Food Details uses ScrollJumpButton internally. At/near the top it shows the approved pulsing down arrow and scrolls to the true content bottom; after meaningful scrolling it switches to the matching up arrow and scrolls back to y=0.
- Added deliberate billboard repeat spacing while preserving a seamless two-copy loop: 32 px for food names and one text line for descriptions.
- Expanded the Cottage Cheese runtime description into a deliberately multi-sentence stress case so the complete vertical billboard cycle and repeat gap are unmistakable.
- No nutrition math, food persistence, camera flow, Firebase, Brain/domain logic, auth, billing, or unrelated production screens changed.

## 2026-10-05 — Finalize seamless food billboards and scroll navigation

- Replaced the restart-based food name/description animation with a duplicated continuous billboard track. The second identical copy immediately follows the first, so long names move left and long descriptions move upward without an empty interval or visible restart.
- Removed visible ellipsis from the horizontal billboard path by rendering the full measured one-line copy with clipping.
- Strengthened the Cottage Cheese test description so it spans many wrapped mobile lines and can visibly exercise the complete vertical cycle.
- Centered the maximized Details down-arrow cue and made it clickable. Tapping it performs an animated scroll directly to the bottom of the Details content.
- Hardened manual Details scrolling: the stable nested ScrollView now uses directional lock, explicit web vertical-pan/overscroll containment, a scroll-offset ref instead of frame-by-frame React state, and only updates React state when the boolean "more below" cue actually changes.
- Added a shared authenticated scroll-controller subscription and floating action layer. Quick Log Library uses the shared `SectionReturnToTopAction` rather than introducing screen-owned page scrolling.
- While Library is expanded, a Lucide `ArrowUp` action appears at the lower-right only after a substantial threshold: at least 960 px and 1.75 viewport heights down. Tapping it smoothly returns to the Library section top.
- `View Less` now only collapses Library and issues no focus or scroll request. `View All` retains its existing expansion/focus behavior.
- No nutrition math, food persistence, camera flow, Firebase, Brain/domain logic, auth, billing, or unrelated production screens changed.

## 2026-10-04 — Stabilize Food Details maximize/minimize with Guide reveal logic

- Replaced the Food Details chevron disclosure with Lucide `Maximize2` / `Minimize2` icons from the shared semantic icon registry. The maximize/minimize action is always available and no longer depends on text length.
- Reused the existing Guide `MeasuredReveal` primitive for Details height animation. The Details text/ScrollView stays mounted once while a measured five-line spacer reveals or collapses beneath it, avoiding the previous text remount/resize flicker.
- Collapsed Details keeps a five-line viewport. Maximized Details grows to a ten-line viewport regardless of whether the current text is short or long; content beyond that viewport scrolls internally.
- Added a subtle pulsing down-arrow cue while maximized Details still has unread content below the current scroll position. The cue disappears automatically once the user reaches the bottom and remains static/quiet for reduced-motion users.
- Reworked `ModalComposerShell.preserveTopOnResize` to capture the initially centered top position once and then anchor the composer from that top edge. It no longer recalculates a translation on every resize frame, so Guide-style reveal animation can grow only the modal bottom without fighting a second layout animation.
- Extended the existing Cottage Cheese Preview fixture with an unmistakably long description for validating the complete vertical billboard cycle and retained deliberately long Details content for testing maximize, scroll cue and internal scrolling.
- No serving math, nutrition calculations, food persistence, camera flow, Firebase, Brain/domain logic, auth, billing or production services changed.

## 2026-10-04 — Finalize compact Food Log serving controls and deterministic food-detail expansion

- Removed the Food Log meal-category track border through a shared `borderless` SegmentedControl option; the neutral track and selected accent pill remain unchanged.
- Added a shared compact QuantityStepper mode and removed Food Log's duplicate per-serving helper line from the stepper. The control now hugs the minus/plus actions with the same compact rhythm as the meal-category control.
- Simplified Preview food serving units to grams and pieces only. The shared serving formatter now emits compact live summaries such as `100g (100g/serving)`, `1pc (1pc/serving)`, and `2pcs (1pc/serving)`.
- Food Log's serving summary now updates from the same servings multiplier that recalculates kcal/macros. Piece-based foods step in whole servings; gram-based foods retain quarter-serving increments.
- Corrected billboard restart geometry. The first name/description run exits completely; subsequent runs restart outside the opposite edge and travel in the same direction. Long names enter from the right and move left; long descriptions enter from below and move upward. No ping-pong/reverse motion is used.
- Replaced Details overflow detection and read-more text with an always-available shared expand/collapse icon. Collapsed Details shows up to five lines; expanded Details grows naturally up to a ten-line viewport and scrolls internally beyond that.
- Added shared modal top-edge preservation for resizable content. Food Details opts in, so expanding/collapsing Details keeps the modal's original top edge fixed and moves only the bottom boundary.
- Retained the long Cottage Cheese Preview fixture for testing long-name, long-description and long-details behavior.
- No nutrition formulas, log persistence semantics, camera flow, Firebase, Brain/domain logic, auth, billing, or production services changed.

## 2026-10-04 — Unify food-modal identity styling and continuous overflow behavior

- Removed the remaining centered/details presentation split from the shared `FoodModalSummary`. Food Log, Food Details and delete-food-log now all consume the same top-aligned photo/name/metadata skeleton with the same Lucide description and serving rows; logged contexts may additionally supply the same timestamp row.
- Delete confirmation now includes the logged timestamp through the same optional shared metadata slot used by Food Details. Food Log naturally omits timestamp because the record does not exist yet.
- Replaced the old end-and-reverse overflow behavior with a continuous billboard loop. Long names move left continuously through a duplicated horizontal track and repeat; long descriptions move upward continuously through a duplicated vertical track and repeat. Reduced-motion mode keeps bounded static text.
- Fixed Details overflow detection by measuring the full text in an independent invisible measurement layer rather than measuring inside the five-line clipped viewport. Content over five lines now reliably exposes `… read more`; expansion shows up to ten lines and scrolls internally beyond ten lines, with `read less` restoring the compact state.
- Retained the existing long cottage-cheese Preview fixture, whose long name, description and persisted details exercise all billboard and Details disclosure states.
- Updated source guards to enforce shared food-summary/photo ownership and remove the stale direct FoodThumbnail assertion.
- No nutrition math, logging semantics, modal handle behavior, camera flow, Firebase, Brain/domain logic, auth, billing, or production services changed.

## 2026-10-04 — Standardize food-modal vertical rhythm and extend overflow fixture

- Added an explicit shared `contentGap` contract to `ModalComposerShell` so related composers can use one section-to-section rhythm without depending on the shell's `compact`, `details` or `confirmation` defaults.
- Food Log, Food Details and delete-food-log now all request the same `previewSpacing.sm` vertical section gap. Their presentation can still differ, but the internal rhythm between food summary, nutrition, controls/details and actions is no longer accidentally tighter in Food Log.
- Expanded the existing long-name/long-description cottage-cheese Preview fixture with a deliberately long persisted `details` value that exceeds the 10-line expanded viewport. Searching for `Cottage` now provides one deterministic food for testing horizontal name reveal, vertical description reveal, five-line Details collapse, `… read more`, `read less`, and expanded vertical scrolling.
- No modal geometry, Food Details icon hierarchy, Food Log/Delete visual alignment, nutrition math, camera flow, Firebase, Brain/domain logic, auth, billing, or production services changed.

## 2026-10-04 — Top-align Food Details metadata and add overflow test fixture

- Added a `details` presentation mode to the shared `FoodModalSummary`. Food Log and delete confirmation retain their approved centered, icon-free presentation; Food Details now top-aligns its text stack with the photo.
- Added shared semantic Lucide metadata icons for Food Details: `AlignLeft` for description, `Scale` for serving, and `Clock3` for logged timestamp.
- Food Details now presents name first, then description, serving, and timestamp as one coherent right-side stack. Description, serving, and timestamp use the same 12px/15px muted metadata typography.
- Logged timestamp returned to the food identity stack and is displayed on one line as `dd-MMM-yy h:mm AM/PM`, e.g. `01-Sep-26 12:30 PM`; the modal-level upper-right timestamp slot is no longer used by Food Details.
- Preserved the existing one-line horizontal name reveal and two-line vertical description reveal; only Food Details uses the icon metadata dialect.
- Expanded the existing cottage-cheese Preview fixture into an intentionally long food name and long description while keeping its canonical food-photo ID, giving a deterministic runtime case for testing both overflow animations.
- No Food Log/Delete layout, nutrition math, logging behavior, camera flow, Firebase, Brain/domain logic, auth, billing, or production services changed.

## 2026-10-04 — Correct food-modal handle geometry, serving flow and Details disclosure

- Changed the shared modal handle hit target from a 44px layout row to an absolute 44px gesture/accessibility zone. The visible handle now sits near the modal edge without the invisible target pushing modal content downward.
- Added a shared absolute `topRightMetadata` slot to `ModalComposerShell`. Logged Food Details uses it for a compact two-line timestamp in `dd-MMM-yy` and `h:mm AM/PM` format, so timestamp metadata no longer consumes a food-summary row.
- Corrected the shared description auto-reveal viewport to shrink to one line when the description only needs one line and cap at two lines only when needed. Serving information therefore follows the actual description height immediately.
- Replaced the forced six-line Food Details minimum height with content-driven sizing. Details up to five lines shrink naturally; longer text shows five lines plus `… read more`, expands up to ten lines, and becomes vertically scrollable only beyond ten lines. `read less` collapses it again.
- Balanced shared modal no-footer bottom spacing to the same 16px inset used on the sides and kept the Details wrapper on equal 12px internal padding.
- No food data, nutrition math, logging behavior, Today geometry, camera behavior, Firebase, auth, billing, Brain/domain logic, or production service code changed.

## 2026-10-04 — Refine shared food modals with handle dismissal and contextual details

- Added an optional shared modal handle to `ModalComposerShell`. The visible bar sits inside a 44px interaction zone, supports downward drag-to-dismiss with a velocity/distance threshold, springs back when the gesture is cancelled, and exposes an accessibility close action.
- Removed titles and X buttons from the Food Log, Food Details, and delete-food-log composers; all three now use the shared handle as the top dismissal affordance. Existing non-food modals keep their current title/close behavior.
- Changed the Food Log primary action label from `Log Food` to `Log`.
- Upgraded `FoodModalSummary` so food identity stays vertically centered beside the photo. Food names remain one visual line and automatically pan horizontally only when they overflow; descriptions occupy at most two visible lines and automatically pan vertically when longer. Reduced-motion users receive bounded static text instead.
- Standardized serving copy in the summary. Logged entries present total quantity plus per-serving context such as `300 g (100 g/serving)`; template/library contexts show the per-serving value.
- Added the shared `FoodDetailsPanel`: a neutral rounded `Details` wrapper with at least six lines of reading space that grows to a capped height and then scrolls vertically for long content. The old Food Details divider and `Full Details` heading were removed.
- Expanded the one Food Details overlay to support logged records and template contexts. Logged records retain logged timestamp/quantity context; Quick Log, Top Picks, Auto-Log, and Manage use the same skeleton with template/per-serving context.
- Food photos and food names now use shared sub-actions to open Food Details without hijacking unrelated row actions. Top Picks photos open details while their overlaid Plus remains an independent logging action. Auto-Log keeps its row/config interaction while photo/name specifically open details.
- Camera behavior, Today layout geometry, Brain/domain logic, Firebase, auth, billing, and production services were not changed.

## 2026-10-04 — Converge Quick Log Library and food modals onto shared composers

- Renamed Quick Log `Meal Library` to `Library`, added its total-count pill, and replaced the Quick Log footer-style Show More/Show Less behavior with a header `View All` / `View Less` action that appears only when more than 10 Library foods exist.
- Quick Log still shows the first 10 Library foods by default; `View All` now renders the complete Library in one pass. Search Results also render their full matching set without the Library expansion control. Auto-Log, Manage and other record lists keep their existing shared RecordList behavior.
- Added shared `SectionTextAction` and RecordSection-owned focus restoration so the new header action follows the existing authenticated scroll/focus contract.
- Removed the Food Log modal X because its Cancel action already owns dismissal.
- Promoted `ModalComposerShell` as the canonical modal skeleton with configurable close-button ownership; `ModalWindowShell` remains a legacy-compatible alias while remaining modals migrate incrementally.
- Added shared `FoodModalSummary` and `FoodNutritionBoxes` presentation primitives. Food Log, Food Details and delete-food-log confirmation now consume the same photo/name/description and kcal/macro skeleton rather than maintaining lookalike local implementations.
- Food Details now shows the logged timestamp at the upper right, one-line per-serving/logged-quantity metadata, the shared nutrition boxes, and a `Full Details` section. When persisted details are absent, a deterministic presentation-only sentence is composed from name, description, serving quantity and kcal/macros.
- Delete-food-log confirmation is now the compact `Delete record?` composer using the same shared food summary and nutrition boxes, with only Cancel/Delete actions.
- The quiet SearchField clear X now sits in a canvas-filled wrapper while the active accent-border behavior remains unchanged.
- Camera implementation remains intentionally untouched in this checkpoint.

## 2026-10-04 — Harden Quick Log action feedback, recommendations and search

- Scoped the Quick Log `plus → spinner → check` transition to the exact control that initiated the log, so the same food shown in Top Picks and Meal Library no longer animates in both places.
- Stabilized Top Picks around favorite status, historical recency and time-of-day meal affinity. Preview-session logs are excluded from recommendation ranking, so logging a food no longer immediately reshuffles Top Picks.
- Added the authenticated accent border to the Quick Log search field while it is focused.
- Search now renders its own `Search Results` section instead of relabeling/filtering Top Picks or Meal Library in place.
- Extended reducer/source validation to protect these interaction contracts. Camera implementation remains unchanged in this checkpoint and is the next planned Quick Log task.

## 2026-10-04 — Complete Preview photo coverage for current food fixtures

- Kept the locked 21-image Option B WebP sample library unchanged.
- Added temporary Preview-only artwork aliases so existing chicken-variant fixtures and the current Egg fixture resolve to the closest approved photographic sample instead of falling back to legacy illustration icons.
- This keeps Top Picks and the visible Meal Library consistently photographic while the modernization Preview is under review.
- These aliases are intentionally presentation-only; they do not change food identity, nutrition/domain data, production persistence, or the later plan to host the finalized media library in Firebase.
- Extended the Preview source validator so the temporary sample-photo coverage cannot silently regress.

## 2026-10-04 — Lock professional food photography into Modernization Preview

- Locked the approved Option B photography direction into 21 canonical Preview food-photo assets: warm lifestyle food photography, portrait-like shallow depth of field, softly blurred backgrounds, no baked UI/text, and one reusable square source per food.
- Optimized every locked photo to 384×384 WebP at quality 72 / method 6. The complete 21-image library is 571,146 bytes (~558 KiB) and every individual image stays below 64 KiB.
- Added a shared `assets/foodArtwork.ts` owner so Top Picks, Meal Library, Today Food Log, Food Details and the Log Food composer resolve the same photo from the stable food/template id instead of maintaining screen-specific image mappings.
- Preserved the existing `public/food-icons/**` library as fallback coverage for foods that do not yet have approved photography; the legacy icon library was not replaced.
- Added 11 Preview-only dummy food templates so the newly approved second photography batch is browsable through the existing 10-at-a-time Quick Log Meal Library paging without changing production food/domain behavior.
- Added a canonical photo manifest and validator guards for the approved asset set, WebP optimization/file-size budget, shared artwork owner and stable-id consumption.
- No production Brain/domain/Firebase/auth/billing/persistence behavior, dependency, lockfile, Bottom Nav behavior or approved Food Log interaction was changed.

## 2026-10-04 — Consolidate Preview icon and record-reveal ownership

- Re-established one canonical Plus/Minus family for ordinary Preview actions: Lucide Plus/Minus are owned by the semantic icon registry and shared by quantity, food-log add and logged-entry remove actions at matching geometry/stroke. The locked custom Plus is now isolated to the special center Bottom Nav action.
- Added a locked custom Top Picks section icon and routed Top Picks through it; Meal Library now uses the same locked food icon as Food Log.
- Unified Today and Quick Log Show More / Show Less onto the same MeasuredReveal lifecycle and 200ms record reveal/focus timing while preserving Quick Log's 10-at-a-time paging rule.
- Added shared first-record optical compensation so section header-to-visible-content rhythm remains consistent when entry rows have no top divider.
- Preserved the approved Food Log modal composition, Today Hero/Guide structure, Bottom Nav behavior, Quick Log paging semantics, Brain/domain/Firebase/auth/billing logic, dependencies and food-image assets.
- Representative professional food photography remains a separate design-validation deliverable and is not committed by this corrective.

## 2026-10-04 — Normalize authenticated section title-to-content rhythm

- Added one shared authenticated section geometry token for the header-to-first-content gap.
- Routed SectionCard, ExpandableSection/Guide/Food Log, and Top Picks through the same 12px section rhythm instead of keeping separate local top-padding/gap values.
- Top Picks now uses the canonical SectionHeader geometry rather than rendering a bare SectionHeading with its own local section gap.
- Preserved Top Picks image/card behavior, Meal Library rows, Guide content, Food Log rows, outer inter-section spacing, Bottom Nav behavior, and all production/domain logic.
- Food photography replacement remains deferred to the separate design-validation asset pass; no food image files changed.

## 2026-10-04 — Align Quick Log shared focus and interaction feedback

- Unified Top Picks heading typography with the canonical shared section heading used by Meal Library instead of keeping a smaller local title style.
- Extended the existing authenticated bottom-safe RecordList focus contract to Quick Log's 10-at-a-time paged Show More / Show Less path without changing its paging behavior.
- Optically rebalanced the shared QuantityStepper Minus/Plus glyphs while preserving the approved Food Log modal composition.
- Replaced large/pill Button downward translation with stationary centered material compression: in-family darkening, reduced material highlight, smooth press/release, and no scale or positional shift.
- Added a shared ActionTileButton interaction owner for Photo / Barcode / Voice / Manual: the tile stays stationary while its neutral material compresses and its icon receives a restrained centered pop.
- Routed date-navigation and calendar month icon actions through the canonical shared IconButton pop interaction and removed the stale per-call Manage pressEffect override.
- Food photography replacement remains deferred; no existing food image asset, production Brain/domain/Firebase/auth/billing behavior, dependency or lockfile changed.

## 2026-10-03 — Finalize non-image Quick Log/UI corrective

- Deferred all food icon/photo replacement work to a separate asset pass and removed the temporary Preview food-photo atlas experiment from the active source.
- Restored the existing individual food-icon mappings without changing any of the 110 existing food image files.
- Preserved the approved Top Picks structure: one section wrapper, 120px image tiles, Accent add action overlaid inside the image, and no calories/name/serving copy.
- Preserved the shared surface rule: Guide, section, list and entry wrappers use bright `surfaceEntry`; Hero remains the intentional gradient exception.
- Preserved the shared press-feedback families: smoother grow/pop for small icon buttons and physical depress + darker fill for pill/large buttons.
- Preserved the approved Log Food modal without layout changes.
- No Brain/domain/Firebase/auth/billing behavior, package dependency or lockfile changed.

## 2026-10-03 — Refine Top Picks photography, surfaces and press feedback

- Kept the approved Log Food modal layout intact while allowing its serving Minus/Plus controls to inherit the new shared icon-button press motion.
- Enlarged Top Picks to 120px photo tiles, removed calories and all item copy, and overlaid the Accent add action inside each photo's lower-right corner.
- Added a dedicated 4×3 realistic full-bleed food-photo atlas covering every food-art class currently resolved by Modernization Preview; legacy individual food-icon files remain untouched for unrelated consumers.
- Changed ordinary authenticated primary section/list/entry wrappers to the shared bright `surfaceEntry` fill and aligned record entry rows to the same surface.
- Preserved Hero as the intentional exception with its existing `surfaceHero` ownership and atmospheric gradients.
- Standardized small IconButton/CircularActionButton feedback to a smoother 1.055× grow (80ms) and return (150ms), with reduced-motion handling.
- Standardized pill/large Button feedback to a 1.5px physical depress plus in-family darker fill and smooth release, with no scale-down.
- Routed QuantityStepper controls through shared IconButton feedback instead of a local scale effect.
- Added regression guards for the photo-only Top Picks contract, realistic atlas use, bright ordinary surfaces, Hero gradient exception and both shared press-feedback families.
- No Brain/domain/Firebase/auth/billing behavior, package dependency or lockfile changed.

## 2026-10-03 — Normalize subtle surfaces and simplify Quick Log controls

- Established a Preview-wide rule that subtle/supporting backgrounds use the canonical neutral surface instead of Accent-wash fills.
- Restored the shared SegmentedControl's solid Accent selected indicator and white selected text while keeping the overall tab track neutral.
- Removed subtle Accent backgrounds from shared control/card/status/date/onboarding/analytics/simulator/premium surfaces; semantic metric tints and intentional solid Accent emphasis remain unchanged.
- Added a shared `QuantityStepper` with modal-surface Minus/Plus buttons and neutral, optically balanced glyphs; Food Log now consumes it instead of `CircularActionButton`.
- Kept Breakfast as the Log Food default and preserved the four equal semantic nutrition boxes below the food identity block.
- Removed the nested Top Picks item surface so the carousel has one outer section wrapper only; each item now shows image, kcal and Accent add action.
- Preserved Quick Log Meal Library's 10-at-a-time reveal behavior.
- Added source guards preventing subtle Accent-wash backgrounds from returning to shared Preview components.
- No production Brain/domain/Firebase/auth/billing behavior, dependency or lockfile change.

## 2026-10-03 — Refine Quick Log metrics, Top Picks and tab color scope

- Corrected the shared SegmentedControl so ordinary tabs use a neutral selected surface instead of authenticated Accent fill; range/date selections retain their existing Accent behavior.
- Changed Log Food to always open with Breakfast selected rather than inheriting the most recent meal category.
- Replaced the cramped shared metric pills with four equal rounded semantic metric boxes: icon above, value + unit below, no border.
- Moved the nutrition-box row below the food image/name block to give each metric enough width.
- Kept the serving control pill-shaped and optically rebalanced the Minus/Plus glyph sizes while preserving 0.25-serving increments.
- Simplified Top Picks cards to a slightly brighter quiet surface with food image, kcal bottom-left and Accent add action bottom-right; removed food name/serving duplication.
- Preserved the 10-at-a-time Meal Library reveal behavior and left Today byte-for-byte unchanged.
- No production Brain/domain/Firebase/auth/billing behavior, dependencies or lockfiles changed.

## 2026-10-03 — Compact Quick Log shelf and food confirmation

- Wrapped Top Picks in the shared authenticated primary surface and reduced the shelf/card footprint.
- Simplified Top Pick cards to image, food name, serving context and lower-right Accent add action; removed duplicate macro detail and favorite-marker chrome from the shelf.
- Added shared equal-size semantic `MetricPillRow` / `MetricPill` presentation with icons and subtle borderless fills.
- Refined `FoodLogComposer` to place the four equal calorie/macro pills beside the food photo, use compact shared SegmentedControl meal selection, and retain 0.25-serving changes in a pill-shaped serving control.
- Removed the redundant lower nutrition block and the Food Log modal's header/footer divider lines.
- Added opt-in compact modal geometry with equal top/right edge placement for the X dismiss control; existing modal defaults remain unchanged.
- Added shared `RecordList` `paged` reveal behavior without changing the default reveal-all contract.
- Quick Log Meal Library now shows 10 items initially and reveals 10 more per Show More action; search/mode reset returns it to the first 10.
- Preserved Today source and behavior, Top/Bottom Nav, production Brain/domain/Firebase/auth/billing code, dependencies and lockfiles.

## 2026-10-03 — Reimagine Quick Log as a recipe-library workspace

- Reworked Preview Quick Log into a compact recipe-library composition using the approved authenticated Today theme.
- Removed Quick Log's meal/category and Recent/Favorites/Templates/System filter rows; Recent + Favorites now feed a shared Top Picks carousel while the full collection remains the Meal Library.
- Added shared `FoodShelfCarousel`, `FoodShelfCard`, and `FoodLogActionButton` components with snapping horizontal browsing, food imagery, semantic nutrition and shared Accent actions.
- Replaced the floating `QuickLogActionDock` with the in-flow shared `QuickLogMethodGrid` for Photo, Barcode, Voice and Manual entry.
- Added compact/quiet shared SearchField support and applied compact Food mode tabs/search without creating screen-local styling.
- Added the reusable `FoodLogComposer` confirmation modal with meal selection, 0.25-serving stepper, live scaled nutrition preview, Cancel and Log Food actions.
- Retired the food-category popover/inline category logging paths; Quick Log and History Adjustment now use the same shared FoodLogComposer.
- Extended temporary Preview food logs with an optional serving multiplier and reducer-owned nutrition scaling while preserving saved template nutrition.
- Preserved Today source, shared Bottom/Top Nav, Brain/domain/Firebase/auth/billing logic, dependencies and lockfiles.

## 2026-10-03 — Share remaining Preview UI patterns

- Extracted reusable non-Today UI patterns into canonical shared components while leaving Today unchanged as the visual calibration baseline.
- Added shared SelectionTrack, SelectionPill, SelectionCard and SelectionIndicator owners; SegmentedControl/RangeSelector now share moving-selection mechanics, while filters/chips/Auto-Log weekdays and selectable cards reuse the appropriate shared owner.
- Added AppPatterns shared ownership for inset surfaces, navigation/preference/toggle rows, field/metric grids, status summaries and legal bullets.
- Moved History summary presentation, Simulator influence presentation, More/Profile/Premium presentation blocks, Login composition and Onboarding presentation primitives out of screen-local implementations.
- Migrated modal windows/popovers, Auto-Log occurrence surfaces, Simulator/Premium inset treatments and async states onto shared surface/inset primitives.
- Made Food, History, Insights, More, deep authenticated pages, Login and Onboarding screen files composition/data-only and added guards preventing screen-local StyleSheet ownership or retired local UI helpers from returning.
- Kept unique route/page compositions local where they are not reusable, avoiding fake “shared” wrappers that only rename screen-specific code.
- Preserved Today source, Bottom Nav/Top Nav, Hero carousel, Guide/Food Log behavior, domain/Brain/Firebase/auth/billing behavior, dependencies and lockfiles.

## 2026-10-03 — Authenticated foundation convergence

- Renamed the shared screen-specific `todaySurface` ownership to the app-level `authenticatedSurface` contract while preserving the exact approved Light/Dark values.
- Simplified `PreviewSurface` to canonical `primary`, `floating`, and `transparent` roles; comparable cards, heroes, sections and expandables now consume the same authenticated primary surface derived from Today.
- Retired the competing record-card dialect. Record rows now use the continuous divider-list structure by default, RecordList no longer branches between gapped cards and divided rows, and food/weight/daily domain rows no longer create independent card surfaces.
- Preserved Today source unchanged while keeping its explicit legacy compatibility props render-neutral; Plus/Food and History inherit the same structural record language automatically.
- Removed More's hard-coded per-destination icon tint table and reused the shared neutral record visual slot, retaining destructive semantics only where meaningful.
- Moved Quick Log's floating capture dock, top action toast, and shared app-state presentation onto canonical shared surfaces rather than locally reconstructing background/border/shadow geometry.
- Added validation guards preventing screen-named authenticated surface ownership, legacy card-vs-divider row branches, More's local tint palette, or local Quick Log/feedback surface reconstruction from returning.
- No Bottom Nav, Top Nav, Today screen source, HeroCarousel behavior, Brain/domain/Firebase/auth/billing logic, dependency, or lockfile changes were included.

## 2026-10-03 — Today-baseline shared foundation cleanup

- Made the approved Today surface hierarchy the canonical authenticated Preview foundation without changing the Today screen.
- Added one low-level `PreviewSurface` owner for section, elevated, hero, Today and transparent surface variants; existing semantic cards/expandables now delegate fill, border, radius and shadow ownership to it.
- Tokenized Today's accepted 22px primary surface radius and 16px neutral inset radius so later screens can migrate to the same geometry without copying magic values.
- Retired the duplicate 13-file locked-icon SVG source directory; `foundation/lockedIcons.tsx` remains the single approved glyph source.
- Added source guards preventing Cards/ExpandableSection from reintroducing parallel Today/section surface implementations or restoring the duplicate icon source.
- No screen migration, Today visual/behavior change, product/domain/Firebase/auth/billing change, dependency or lockfile change was included.

## 2026-10-02 — Approved compact overlays and top action toast

- Implemented the approved compact Food Details modal using the shared centered modal shell: smaller food visual, compact metadata row, semantic nutrition tiles, concise information section, and no bottom Close CTA.
- Updated destructive confirmations to use a shared destructive lead and, for food-log deletion, the canonical FoodEntryRow so thumbnail, time/meal and macro context match the entry being removed.
- Added one shared framed X dismiss control and reused it across modal windows and action toasts.
- Moved action feedback from the old Bottom Nav-adjacent snackbar to a compact top toast below the authenticated Top Nav, with semantic status icon, subtle shared elevation and explicit dismiss control.
- Softened the Dark Today black bottom shadow from the previously over-dark value while preserving the approved darker-than-canvas direction.
- Preserved Today structure, carousel, motion/focus, navigation behavior, Light theme material decisions and all protected product/domain/Firebase/auth/billing areas.

## 2026-10-02 — Dark Today shadow and neutral-inset corrective

- Replaced the rejected white Dark Today bottom reflection with a compact black/deeper-than-canvas shadow while preserving the existing Hero/Guide/Food Log surface fill.
- Changed the shared Dark neutral utility fill to a slightly darker inset than the Today surface; Guide highlight, Count Pill, food/photo wrappers and Show More/Less inherit it automatically.
- Dark pressed-neutral state is now deeper rather than brighter. Light theme and the previously reduced Dark material gloss are unchanged.
- Preserved Today layout, motion, carousel, navigation and product/domain behavior.

## 2026-10-02 — Today surface depth and Dark material calibration

- Tightened the shared Today surface shadow so the Light Hero has a smaller bottom-biased lift with less visible corner footprint, and Guide/Food Log use that same lift.
- Unified Guide/Food Log quiet surfaces with the Hero surface token in both themes; the Guide highlight remains on the same shared neutral utility fill used by Count Pill, food wrappers and Show More/Less.
- In Dark, the shared Today lift becomes an extremely subtle white bottom reflection while the existing Hero surface fill stays unchanged.
- Reduced only Dark material highlight/sheen strength for fills and rings so semantic/Accent base colors remain vivid and retain depth; Light material is unchanged.
- Preserved Today layout, carousel, expand/collapse/focus, Food Log motion, Bottom Nav behavior, semantic colors and product/domain logic.

## 2026-10-02 — Restore known-working Hero paging and unify Light surfaces

- Restored Today HeroCarousel to the last known-working native paging geometry: root width is the exact ScrollView/page width and ScrollView overflow is no longer overridden.
- Kept the 10px page gutter for stable paging but moved Hero width compensation inside each page with a visual-only negative margin; the page wrapper clips adjacent-page bleed.
- Removed the widened/derived carousel viewport mechanics that had repeatedly broken swiping.
- Changed Guide/Food Log Light quietSurface from the 0.80 white veil to theme.colors.surfaceHero so all three Today surfaces share the same pure-white base; Hero-only gradients/shadow still provide hierarchy.
- Preserved Dark quietSurface, grouped Show More/Less motion, Food Log mutation animation/focus, Guide mood, nutrition interpolation, Bottom Nav behavior and unrelated product/domain areas.

## 2026-10-02 — Final Today carousel and Show Less corrective

- Replaced the Hero carousel's negative-margin-measured viewport with explicit paging geometry: native page/viewport width is derived from Today content width plus the two 10px shadow gutters, preserving full-width Hero alignment while restoring a stable clipped native paging viewport.
- Changed Today Show More/Less so the overflow set is revealed/collapsed by one grouped measured wrapper instead of independently animating every overflow row.
- Preserved individual row measured reveals only for actual food add/delete and first-five-boundary mutation reconciliation, removing the competing row+group motion that could look like flicker/stretch on Show Less.
- Kept the 150ms Show Less collapse timing, existing focus behavior, Bottom Nav programmatic-scroll suppression, Food Log mutation presentation, Guide mood, nutrition interpolation and all unrelated Today visual contracts unchanged.

## 2026-10-02 — Today smooth-fast motion and carousel corrective

- Refined shared measured collapse/removal timing from 160ms to 150ms while preserving the existing 140ms cubic ease-out expansion/insertion profile and no-stretch height+opacity architecture.
- Repaired Today HeroCarousel after the width-alignment regression: restored a 10px page shadow gutter inside an overhanging clipped viewport, preserving full-width Hero alignment, native exact-page paging and preventing adjacent-card bleed.
- Added Today-only keyed Food Log mutation presentation: top-row insertions reveal smoothly, deletions collapse smoothly, the first-five boundary reconciles concurrently, and empty↔populated states use the same measured reveal family.
- Kept food state mutations immediate and independent of animation. Leaving Today cancels local presentation work; returning later renders settled state without replay.
- Extended shared programmatic focus with minimum-movement ensure-visible support for mutation focus while preserving 24px Bottom Nav clearance and human-only Bottom Nav shrink/grow behavior.
- Added a subtle optional 90ms count-pill opacity response for Today Food Log count changes without altering the neutral pill fill.
- Smoothed Today Nutrition Hero calorie/macro numbers and derived ring progress over the existing 140ms standard motion while mounted.
- Replaced the Guide highlight CircleCheck-in-filled-circle treatment with explicit positive/neutral/negative 27px Smile/Meh/Frown semantic icons; Today passes positive and the icon has no background fill.
- Preserved Material v2 appearance, Hero content hierarchy, Guide/Food Log surfaces, Bottom Nav design, Theme toggle, viewport runtime and protected product/domain/Firebase/billing/auth/native areas.

## 2026-10-02 — Shared list motion, neutral utility surfaces and Hero width alignment

- Replaced RecordList's immediate Show More/FadeIn/instant Show Less path with the shared measured height+opacity reveal: ~140ms cubic ease-out opening and 160ms cubic ease-in-out closing, with overflow rows kept at natural geometry.
- Added Show More bottom-safe focus and Show Less visual-anchor preservation through the existing programmatic-scroll channel; neither automatic movement can shrink/grow Bottom Nav.
- Unified neutral Count Pill, record/photo wrapper and Show More/Less fills on theme.colors.surfaceNeutral; Show More/Less is now borderless and uses surfaceNeutralStrong only while pressed.
- Normalized RecordList control spacing so Show More/Less has a 10px top gap, zero private bottom padding and leaves the parent section's canonical 12px bottom inset as the final wrapper spacing.
- Removed Today HeroCarousel's 10px horizontal page inset so the Hero's visible width aligns with Guide/Food Log, while preserving exact viewport paging and vertical shadow clearance.
- Preserved Material v2, Hero contents, Bottom Nav design, Theme toggle, viewport runtime and protected Brain/domain/Firebase/billing/auth/native areas.

## 2026-10-02 — Directional expandable collapse motion

- Kept the current fast expansion profile unchanged at the shared standard timing with cubic ease-out.
- Changed collapse to a 160ms cubic ease-in-out profile so measured height and opacity close smoothly rather than dropping most of the content immediately.
- Synchronized chevron collapse to the same 160ms/ease-in-out motion.
- Preserved the no-stretch measured wrapper, no-collapse-scroll behavior, borderless brighter quiet surfaces, bottom-safe focus, human-only Bottom Nav scroll reactions and all protected product/domain areas.

## 2026-10-02 — Borderless quiet surfaces and human-only nav scroll reactions

- Removed the unrequested Guide/Food Log Light quietSurface hairline border while preserving the brighter white fill; Hero and quiet cards remain borderless.
- Separated expansion-driven programmatic scrolling from Bottom Nav scroll reactions. Automatic focus scrolls update scroll position but do not shrink or grow the Bottom Nav.
- Added immediate human takeover on drag/touch plus settle cleanup for programmatic scroll sessions, so normal user-driven Bottom Nav behavior resumes cleanly.
- Preserved bottom-safe final-geometry focus, no-stretch measured reveals, Guide/Food Log defaults and spacing, Material v2, IconStage geometry, Theme toggle, viewport runtime and protected product/domain areas.

## 2026-10-02 — Bottom-safe expandable focus and brighter quiet surfaces

- Changed expand focus from header-to-top positioning to final-bottom visibility: after expansion settles, the viewport smoothly scrolls only when needed so the section bottom sits 24px above the full-size Bottom Nav footprint.
- Increased authenticated scroll bottom clearance to support that 24px safe gap without clipping the final expanded content.
- Removed the remaining 4px reveal transform; shared dropdown motion is now measured clipped height + opacity only, with no content stretching/layout interpolation.
- Explicitly set Guide collapsed by default and Today Food Log expanded by default.
- Added 12px collapsed Guide-highlight bottom breathing room without doubling the gap when Guide expands.
- Brightened Guide/Food Log Light quietSurface from rgba white 0.64 to 0.80 and added a subtle hairline edge; Dark mode is unchanged.
- Preserved Material v2, compact IconStage geometry, Bottom Nav behavior, Theme toggle, entry spacing, viewport runtime and protected Brain/domain/Firebase/billing/auth/native areas.

## 2026-10-02 — Persistent Guide and expand-focus corrective

- Removed Guide highlight fluctuation by rendering its primary insight once as persistent content and revealing only supporting bullets.
- Added shared expand-only viewport focus through AuthenticatedScreenShell: an expanded section header scrolls smoothly to a 14px top gap; collapse never auto-scrolls.
- Kept the measured clipped-wrapper transition so content geometry is never stretched or layout-interpolated.
- Brightened the shared Guide/Food Log Light quiet surface from rgba white 0.44 to 0.64 while leaving Dark mode unchanged.
- Preserved Material v2, IconStage geometry, navigation behavior, Theme toggle, entry spacing, viewport runtime and protected Brain/domain/Firebase/billing/auth/native areas.

## 2026-10-02 — Measured expandable corrective

- Replaced the rejected shared LinearTransition/FadeIn/FadeOut dropdown implementation that stretched section bodies and produced unstable Guide/Food Log runtime behavior.
- ExpandableSection now measures natural expanded/collapsed content heights and animates only a clipped wrapper's height/opacity plus a 4px settle over the existing 140ms motion timing.
- Content remains mounted at natural geometry during the transition, preventing text/row/card stretching and preserving Guide collapsed content and Food Log visibility.
- Kept synchronized chevron motion and explicit header-only state changes.
- Preserved Material v2, IconStage geometry, navigation behavior, Theme toggle, viewport runtime and all protected product/domain areas.

## 2026-10-02 — Vivid material v2, compact geometry and expandable motion

- Strengthened Preview material depth without changing approved hue tokens: base color remains dominant, with one restrained 5.5–7% highlight tone, localized stronger same-hue shadows, soft sheen patches and broader reflection. Material rings use the matching profile.
- Added shared IconStage geometry and applied it to repeated compact controls so SVG intrinsic boxes no longer determine visible centering. Normalized common compact glyph sizes and centered Record trailing/remove geometry.
- Added fast smooth ExpandableSection layout/fade motion with a 4px settling transition and synchronized chevron easing for Guide, Food Log and other shared collapsibles.
- Preserved Bottom Nav 0.90 compaction/shrunken-pop suppression, static Top Nav, no Plus rotation, Theme toggle, entry spacing, viewport runtime and protected Brain/domain/Firebase/billing/auth/native areas.
- No dependency, lockfile, generated-output or unrelated production changes.

## 2026-10-02 — Satin material and entry-action feedback

- Softened shared glossy material without changing any approved hue: web fills now use a wider/lower-contrast seven-stop same-base reflection, native fills use three faint overlapping same-base reflection bands, and material rings use a wider/lower-contrast specular profile.
- Preserved the existing irregular same-hue cloud depth, material tone derivation and Light/Dark cloud strengths; no white highlight mixing was added.
- Suppressed destination-level tap-pop when Bottom Nav is already shrunken, allowing the existing whole-nav 0.90 → 1.00 restoration to be the only grow motion for that tap.
- Applied the shared fast 1.08 tap-pop to CircularActionButton entry-row actions and the Manage-row ellipsis; disabled row actions remain static.
- Preserved the accepted Bottom Nav gap/bounce behavior, static Top Nav, no Plus rotation, Theme toggle, 64px/10px entry spacing, viewport runtime and protected Brain/domain/Firebase/billing/auth/native areas. No dependencies, lockfiles, generated outputs or unrelated files changed.

## 2026-10-02 — Navigation rollback and fast tap-pop feedback

- Restored Bottom Nav scroll compaction from 0.80 to the smoother 0.90 scale while preserving the accepted 18px resting gap and 36px bottom-bounce guard.
- Removed the center Plus rotation feature completely, including its shared rotation state and route-specific animation logic.
- Rolled back scroll-driven Top Nav hiding/collapse so the primary fitmacros logo/bell/theme toolbar remains statically visible.
- Replaced the Bottom Nav's hold-dependent spring with a shared quick tap-pop: 1.00 → 1.08 in 45ms, then smoothly back to 1.00 in 120ms. Standard icon+label content and the Plus circle+glyph animate together.
- Added the same opt-in tap-pop to the Notifications bell without changing default feedback for unrelated IconButton consumers.
- Preserved the accepted Theme toggle geometry/colors, 64px/10px compact entry-row spacing, viewport runtime, Today structure, and protected Brain/domain/Firebase/billing/auth/native areas. No dependencies, lockfiles, generated output, or unrelated files were changed.

## 2026-10-02 — Synchronized nav chrome and compact-entry spacing

- Changed the Preview Plus route-state motion from +45° to +90°: entering Food rotates clockwise and holds at +90°; leaving Food rotates counter-clockwise back to 0°.
- Increased Bottom Nav scroll compaction from 0.90 to 0.80 while preserving its 18px resting gap, 36px bottom-bounce guard, immediate route navigation and grow-on-interaction behavior.
- Made the primary authenticated Top Nav consume the same scroll state as Bottom Nav. The 58px toolbar now slides/fades/collapses on downward scroll while preserving the safe-area region, stays hidden through bottom bounce, and restores on intentional upward scroll, near-top position or Bottom Nav interaction.
- Increased canonical compact entry-row breathing room from 58px/7px vertical padding to 64px/10px without changing Today Food Log's divider-list structure.
- Left the accepted Theme toggle geometry/colors, viewport runtime, Deep Page headers, Close Preview, Hero/Guide/Food Log structure, broader theme/material/modal work, Brain/domain/Firebase/billing/auth behavior and native code unchanged.

## 2026-10-02 — Plus hold-state and toggle border-box corrective

- Corrected the Preview center Plus interaction to the approved stateful behavior: enter Food rotates 0° → +45° and holds; leaving Food rotates +45° → 0° and holds. Removed the immediate auto-return pulse.
- Kept the Plus circle stationary and preserved immediate route navigation, whole-nav press/grow behavior, 0.90 shrink scale, 18px resting gap and the accepted 36px bottom-bounce guard.
- Corrected the existing 54×32 Theme toggle without redesigning it: the 28px thumb now uses the track's real 1px border plus a 1px internal gap, producing an exact visible 2px inset on every edge and a 22px travel distance.
- Preserved the warm-gold Light/sun and calm-indigo Dark/moon icon colors.
- Updated Preview source guards and active architecture documentation only; no viewport/runtime, Today structure, broader theme/material/modal work, Brain/domain/Firebase/billing/auth behavior, or native code was changed.

## 2026-10-02 — Bottom Nav rebound and Theme toggle corrective

- Kept the Preview Bottom Nav shrunk through iOS/PWA bottom-edge elastic rebound by adding a 36px bottom hysteresis zone; intentional upward scrolling still restores the nav once the user moves away from the edge.
- Preserved the approved 0.90 shrink scale, 18px resting gap, immediate navigation, grow-on-interaction behavior, and Plus ±45° entry/exit pulse.
- Kept the existing 54×32 Light/Dark toggle design but made its 28px thumb geometry explicit with a 2px vertical inset and symmetrical 2px left/right resting inset.
- Colored only the existing toggle glyphs: warm gold for Light/sun and calm indigo for Dark/moon, reusing the Preview's established palette.
- Updated Preview source guards and active architecture documentation. No viewport runtime, Today structure, broader theme/material/modal work, Brain/domain/Firebase/billing/auth behavior, or native code was changed.

## 2026-10-02 — Installed iOS PWA viewport corrective accepted

- Accepted commit `77c66fcb39bf5aacd3942b50406677e57f6d5fe8` on real-device post-deployment evidence: both Production and Modernization Preview now reach the bottom of the installed iOS standalone display and the previous exposed strip is gone.
- Recorded the final root cause as an installed-iOS-PWA launch/runtime viewport-height mismatch rather than a Preview, Bottom Nav, Today, ContentFrame, or per-screen safe-area defect.
- Added an authoritative incident/architecture closeout documenting the failed CSS-only iterations, final shared runtime/root ownership, browser-versus-standalone evidence, cross-platform boundary, and regression rules.
- Updated active viewport and Modernization Preview architecture docs to mark the reproduced blocker closed while retaining the diagnostic instrumentation for future browser/OS regressions.
- No application source, UI geometry, Brain/domain/Firebase/billing/auth behavior, Preview design, or native code was changed in this documentation-only closeout.

## 2026-10-02 — iOS standalone root-height corrective

- Corrected the installed-iOS-PWA-only root-height path after real-device screenshots proved normal mobile browser mode fills correctly while standalone mode can end one top-safe-area-height early.
- Added a shared root viewport runtime above the Production/Modernization Preview split. Native remains a no-op; normal browser and Android/non-iOS standalone modes are not given a screen-height override.
- In installed iOS PWA mode, the runtime publishes `--app-height` from the largest reliable current signal: `window.innerHeight`, visual viewport extent, document client height, or orientation-aware screen height, with delayed launch settling and resume/orientation/viewport refreshes.
- Added a scoped `+html.tsx` override that extends html/body/#root to that resolved height only while `data-ios-standalone-viewport='true'`. The default fixed-root contract remains unchanged outside that mode.
- Preserved Modernization Preview spacing, the approved 18px Preview Bottom Nav gap, Today/Hero/Guide/Food Log structure, navigation motion, theme behavior, Brain/domain/Firebase/billing/auth logic, and native layout behavior.
- Added source contracts for the standalone correction and updated viewport diagnostics documentation. Real installed-PWA runtime validation is still required after deployment.

## 2026-10-02 — Global viewport instrumentation

- Added an opt-in web/PWA viewport probe at the root layout above the Production/Modernization Preview split so both runtime paths can be measured from the same owner.
- The probe captures browser viewport signals, body/#root/Expo-child geometry, Production shell/ContentFrame bounds, Preview root/screen/scroll bounds, ancestor chains, safe-area values, standalone state, and launch/resume/resize/orientation/scroll/theme lifecycle evidence.
- Added non-visual Preview diagnostic IDs only; approved Preview layout, Bottom Nav, theme, motion, spacing and domain behavior are unchanged.
- Added `?viewportDebug=1` overlay mode, persisted for standalone-PWA reopen testing; `?viewportDebug=silent` captures without the overlay and `?viewportDebug=0` disables it.
- Added a source contract test and diagnostics usage note. The instrumentation does not write viewport height/safe-area variables and the shared/native implementation remains a no-op.
- This is diagnostic evidence infrastructure only. The global viewport defect is not marked fixed and still requires real runtime evidence before any corrective implementation is accepted.

## 2026-10-01 — Bottom Nav, toggle and entry-row quick corrective

- Changed the Modernization Preview Plus glyph from a held tilted active state to a reversible transition pulse: +45° when entering Food, back to 0°, and -45° when leaving Food, back to 0°.
- Preserved immediate navigation, shared nav grow/pop feedback, nav dimensions, nav position, and scroll shrink/grow behavior.
- Restored the previously accepted compact Light/Dark toggle geometry: 54×32 track, 28px circular thumb, 2px resting edge clearance, 16px sun/moon glyph, and the same 170ms slide.
- Increased shared card-style record-row spacing from 8px to 10px; divided lists remain unchanged.
- Updated Modernization Preview source guards and architecture truth for these three fixes only.
- Dark theme, modal styling, PWA viewport ownership, domain logic, Firebase, billing and real-user data behavior were not modified.

## 2026-10-01 — Preview surface polish and production PWA viewport ownership

- Removed the remaining competing authenticated-web viewport ownership: shared app-height tokens now inherit 100%, global root CSS no longer applies app-level `vh/dvh` minimum heights, and the production authenticated shell fills the fixed Expo root.
- Extended the PWA safe-area/layout test to guard the fixed-root single-owner viewport contract.
- Raised the Preview Bottom Nav visual gap to 18px, added shared grow-on-press feedback to all destinations, and reduced active Plus rotation from 45° to 18° so the glyph remains a Plus.
- Made Light/Dark toggle thumb travel derive from track/thumb/inset geometry for equal Light/Dark edge spacing.
- Darkened and compressed the Dark surface hierarchy while reducing Dark shadows and Hero atmosphere; Light presentation is unchanged.
- Refined the shared material treatment to shallower irregular darkening with a crisp same-base specular band for glossy, sharp semantic fills without white washing.
- Restyled shared Food Details and confirmation modal surfaces to the current theme hierarchy and canonical semantic colors.
- Added deliberate spacing between divided RecordList rows and Show More / Show Less.
- Updated source guards and architecture truth. No protected product/domain/Firebase/billing behavior changed.

## 2026-10-01 — Repository direct-to-main agent skills

- Added `.agents/skills/github-direct-main-delivery/SKILL.md` to codify the proven atomic GitHub workflow: pin `main`, create complete-file blobs, build one detached candidate tree/commit, validate the exact candidate, re-check `main`, then fast-forward once.
- Added `.agents/skills/fitmacros-incremental-delivery/SKILL.md` to bind that delivery mechanism to fitmacros source-of-truth, shared-owner, protected-domain, Preview-isolation, cross-platform, hygiene, validation, and response-format rules.
- Updated `AGENTS.md` so future repository agents discover and follow both skills for approved implementations.
- Explicitly prevents incremental file-by-file mutation of `main`, branch/pull-request creation by default, force updates, build-only commits, and runtime-readiness claims based only on source checks.

## 2026-10-01 — Dark hierarchy, concurrent nav restore and fixed-root PWA viewport

- Changed shrunken Bottom Nav taps to navigate immediately while the whole-nav grow animation continues across route changes through a shared motion provider.
- Kept Plus rotation in the same persistent shared motion owner so route navigation no longer waits for visual restoration.
- Rebalanced Dark appearance with a lighter charcoal canvas, much smaller surface elevation steps, dimmer borders/dividers and substantially weaker shadows.
- Reduced Dark Hero green/blue atmosphere and shadow while leaving Light Hero styling unchanged.
- Changed shared cloudy material to darkening-only same-hue variation: the bright base is always the brightest point and cloud layers never mix toward white.
- Kept irregular per-instance cloud layouts but reduced depth so buttons/rings remain bright, especially in Dark mode.
- Replaced competing global `vh/dvh/WebKit-fill` height ownership with one fixed Expo web root using `position: fixed; inset: 0`.
- Updated Preview source guards and architecture docs; no production business/domain/Firebase/billing behavior changed.

## 2026-10-01 — Today final polish and global PWA viewport correction

- Brightened Forest Accent plus positive/destructive action families while keeping the established non-neon semantic palette.
- Gave Eaten an independent aqua semantic color and returned the Today Food Log header icon to Accent ownership.
- Reworked the shared cloudy material generator so every rendered fill gets a deterministic irregular cloud composition rather than the same repeated pattern.
- Added Dark-specific material tone mixing and deep family-specific empty tracks for Calories, Protein, Carbs and Fats; reduced Dark Hero corner-gradient intensity.
- Raised Bottom Nav slightly and changed tap restoration to a 270ms eased whole-nav grow that completes before cross-tab navigation.
- Restored Light/Dark as a compact sliding toggle with a quiet neutral track/thumb instead of the temporary circular button.
- Fixed Today Guide expand/collapse visibility by restoring supporting guidance and hardened the shared header press target.
- Added global web/PWA dynamic viewport ownership in `+html.tsx` and removed PreviewRoot's competing window-height workaround.
- No production business/domain/Firebase/billing behavior changed.

## 2026-10-01 — Today cloudy material, carousel, compact navigation and Food Log refinement

- Replaced dotted/repeating material grain with broad same-hue cloudy tonal variation for strong Accent/semantic fills and matching cloudy ring overlays.
- Refreshed authenticated Accent families to brighter calm tones while preserving the approved semantic calorie/macro hue families.
- Simplified the Today Hero carousel to exact-width native paging with directional locking and dedicated shadow clearance; softened the Hero shadow to prevent hard clipped edges and restore reliable access to Weight.
- Changed Bottom Nav compaction from height-only resizing to uniform 90% whole-nav shrink; reverse scrolling, near-top position or any nav tap restores full size.
- Anchored the PWA Bottom Nav closer to the viewport bottom while retaining native safe-area protection.
- Changed Plus behavior so only the transparent Plus glyph rotates to 45° and holds while Food is active, returning to 0° only after leaving Food.
- Swapped Top Nav action order to Notifications then Theme and replaced the aggressive theme pill/thumb with a quiet neutral 40px theme control.
- Changed Today Food Log from individual row cards to one divider-separated list, reused semantic-colored `InlineNutritionMetrics`, and reduced the remove action to a 30px Minus button.
- Updated Preview validators and visual-lock documentation; no production authenticated/domain/data behavior changed.

## 2026-10-01 — Today shared material and compact Bottom Nav

- Removed the final Today Hero/Bottom Nav SVG surface owner; both now use ordinary React Native wrapper geometry.
- Simplified Home Hero appearance to two broad corner gradients only: Accent upper-left and blue lower-right, with the rounded wrapper owning the shadow.
- Added shared `material.ts`, `MaterialFill`, and `MaterialRingGraphic` primitives so strong semantic/Accent fills share one light-core-deep tonal treatment plus restrained fine grain.
- Applied the shared material treatment to nutrient rings, metric bars, Weight progress, selected Accent tabs/filters, authenticated primary/circular actions and the Bottom Nav Plus wrapper.
- Changed the Add asset to a transparent Plus glyph; its Accent circle is now a separate wrapper and rotates briefly on activation.
- Removed Bottom Nav active background/highlighter geometry. Standard active destinations now use Accent icon/label color only.
- Reduced Bottom Nav default height to 68px and added smooth scroll-direction compaction to 56px; reverse scrolling restores the full state.
- Moved Guide recommendation surfaces to explicit neutral Light/Dark theme roles.
- Added live-window-height ownership at PreviewRoot to close the installed-PWA bottom viewport gap.
- Updated Preview source validation and modernization documentation. No production authenticated/domain/data behavior changed.

## 2026-10-01 — Today geometry simplification and carousel corrective

- Retired the custom Today Hero crest and Bottom Nav cradle after deployed review; Hero is now a normal rounded shared wrapper and Bottom Nav is a normal floating pill.
- Split the Home Hero shadow frame from its clipped color/texture surface, removing custom-vector shadow edges while preserving the approved mint/blue presentation.
- Replaced the manual carousel PanResponder/paging combination with independent Hero pages, a 12px inter-page gap and page-plus-gap snapping.
- Standardized Bottom Nav active highlighting on one rounded-pill geometry across all five destinations; the center Add remains larger but is no longer raised.
- Refreshed the authenticated Accent families and added one reusable textured Accent selection fill for segmented tabs and quick filters.
- Moved Guide recommendation/glyph backgrounds fully onto theme-neutral surface roles.
- Removed the retired notched Hero/Bottom Nav SVG source assets and updated source guards/docs so those shapes cannot silently return.
- Preview-only change; production authenticated UI, Firebase/stores, billing, Brain/domain behavior, native migration and real-user data are unchanged.

## 2026-10-01 — Today conformance refinement

- Replaced the generic circular Top Nav theme icon control with the shared compact pill ThemeToggle matching the approved Today direction.
- Aligned the Bottom Nav active circle behind the raised center Add control and strengthened the glassy active-layer visibility without turning it into a heavy green tab.
- Added a reusable quiet-section surface for Guide/Food Log so the sections remain softly grouped rather than heavy-carded or fully transparent.
- Refined the shared large Food Details and compact Delete confirmation modal variants with stronger controlled scrims, softer borderless elevation, updated sizing, and clearer food metadata/metric labels.
- Preview-only change; production authenticated UI, Firebase/stores, billing, Brain/domain behavior, native migration and real-user data are unchanged.

## 2026-10-01 — Modernization Preview Today visual-lock construction

- Added the approved custom Today/navigation/metric icon family as neutral repository SVG assets and lightweight React Native SVG runtime components; History and Eaten use the final corrected locked designs.
- Added shared vector geometry for the approved Today Hero crest and deep floating Bottom Nav center cradle. Surface color, gradients, translucency, highlights and shadows remain theme/code controlled.
- Reworked the Today Nutrients Hero toward the approved mockup: brighter locked semantic colors, green dominant calorie-left ring, Apple Eaten and Flame Burned halos, icon-centered macro rings, softer luminous Hero surface and shared Nutrients/Weight footprint.
- Added browser pointer-drag behavior to the two-page Today Hero carousel while preserving touch paging and the shared position indicator.
- Refined the Today Guide/Food Log presentation through shared variants, including the locked Guide bulb and shared trash action.
- Updated the Modernization Preview source validator and Stage A documentation. Production authenticated UI, Firebase/stores, billing, Brain/domain logic and real-user data remain unchanged.

## 2026-10-01 — Historical migration-control retirement

- Retired historical React Native migration phase ledgers, evidence gates, migration-specific validators, Maestro flows, helper scripts, and migration-only agent skills from the active repository baseline.
- Replaced active migration-era engineering, release, and architecture guidance with current source-of-truth, Modernization Preview, frozen-baseline, deferred-native, validation, and ownership guidance.
- Preserved the Expo / React Native source baseline and all protected Brain, Firebase, Functions, rules, billing, entitlement, consent, ads, authentication, PWA, and product behavior.

## 2026-10-01 — Engineering baseline quality

- Stabilized Vitest on React's automatic JSX runtime and corrected the small, behavior-preserving TypeScript issues in Preview, protected web routes, native guidance typing, and native tab icon colors.
- Replaced migration-era source-string/native harness checks with current capability-focused coverage and a narrow test-only navigation fallback for isolated component tests.
- Consolidated six fitmacros-specific historical skills into four generic application engineering, architecture/quality, repository/delivery, and orchestration skills.

## 2026-09-30 — Today mockup alignment and Preview entry launchers

- Restored Today to the approved two-page Nutrients/Weight hero carousel and removed the incorrectly reintroduced Home mode tabs, date navigator, Weight quick-range selector and Weight Log.
- Flattened Today’s Hero, Guide and Food Log section shells onto neutral theme surfaces with no surrounding outline; item-count pills now default neutral while approved section-header icons retain Accent.
- Reworked the floating Bottom Nav selection into one persistent neutral animated highlighter. Icons/labels remain neutral, the indicator slides between destinations and morphs to a 58px circle around the 48px Accent Plus action, with restrained spring press feedback.
- Replaced the Admin Modernization description/single CTA with Plan-Simulator-style Login, Onboarding and Main launch buttons. Each opens the isolated Preview directly at the requested review phase.
- Preview-only implementation; no production authenticated business/domain behavior changed. Custom icons and notched Hero/Bottom Nav geometry remain deferred.

## 2026-09-29 — Modernization Preview Home structure-first corrective

- Restored the approved explicit Home structure after the temporary swipe-carousel simplification: one shared `Nutrients | Weight` segmented control now owns Home mode, Nutrients uses the shared 44px Date Navigator, and Weight uses the same 44px range-control family for `1W / 1M / 3M / 6M / 1Y`.
- Added a Home-specific canonical HeroCard geometry contract (286px compact / 320px wide) consumed by both Nutrients and Weight without changing the larger shared Hero geometry used by unrelated Preview screens. The Home screen keeps a stable full-width footprint when modes or expandable sections change.
- Restored Food Log / Weight Log as shared borderless expandable sections using the existing canonical record rows, CountPills, confirmation-gated remove action and existing Weight Check-In overlay. No production nutrition, weight, Brain or persistence logic was changed.
- Re-aligned authenticated shell ownership around shared 16px compact / 24px wide gutters. Top Nav again owns global Search + Bell, while More retains Theme/Accent settings without a duplicate Search surface.
- Kept the existing floating Bottom Nav and center `+` structure, added only a restrained translucent active-location pointer behind Home/History/Insights/More, and derived scroll clearance from the shared nav/safe-area geometry so content cannot finish behind the floating shell. Notch geometry, custom icons, decorative polish and complex motion remain deliberately deferred.
- Updated Preview source guards and modernization documentation to protect this structure-first contract. Production authenticated UI and domain/data systems remain untouched; deployed browser/PWA/native visual acceptance is still required.

## 2026-09-28 — Modernization Preview login-shell runtime blocker corrective

- Fixed the deployed blank-screen regression introduced during the shared-shell convergence pass: `PublicSiteChrome` and `AuthLoginShell` again read responsive `width` from `useWindowDimensions()` before using it for browser-nav visibility and login-shell padding.
- Added a Modernization Preview source guard requiring responsive width ownership in `PublicSiteChrome`, `AuthLoginShell`, and `AuthenticatedTopNav`, preventing this exact undefined-dimension runtime regression from silently passing the Preview validator again.
- Scope is intentionally limited to the Preview shell/runtime blocker plus validation/documentation; no production authenticated UI, Firebase, billing, Brain/domain logic, stores, or real-user data paths were changed.
- Deployed browser/PWA confirmation remains required after republishing this corrected checkpoint.

## 2026-09-28 — Modernization Preview shared-component convergence + More-route corrective

- Corrected calendar-control corruption by rendering the shared compact calendar through the canonical React Native `Modal` window boundary; Date Navigator/Range Selector triggers stay fixed-size and no longer host popup layout.
- Added canonical `RecordRemoveAction` ownership and aligned Home Food, Home Weight and History logged-entry removal on the same confirmation-gated Minus action.
- Flattened authenticated Preview button ownership into the shared `Button`: pill geometry, primary/secondary/destructive appearance and press feedback are centralized; screen-local button radii and decorative gradient/embossed fills were removed.
- Reworked expanded Search as one continuous `AuthenticatedTopNav` surface at the full authenticated working-space width, with shared border treatment and no nested screen-content gutter.
- Retired the unused Preview `BottomSheetShell`; normal details/composers now use the shared modal-window/composer family while camera remains purpose-specific.
- Centralized authenticated workspace/top-nav/bottom-nav dimensions in `previewLayout`, aligned deep pages to the same responsive working space, and strengthened More with shared row composition plus explicit More -> deep route -> Back reducer coverage.
- Extended Modernization Preview validation to guard shared shell consumption across Home/History/Food/Insights/More, canonical logged-entry remove ownership, flat shared buttons, modal portals, integrated Search geometry and More route composition.
- Production authenticated UI and product/domain/data systems remain untouched; final browser/PWA/native visual/runtime acceptance is still required.

# Changelog

## 2026-09-28 — Modernization Preview Home shared-modal/calendar + canonical-geometry corrective

- Removed the remaining Home search-state geometry drift by reserving the same fixed Top Nav height/border in default and active Search states; search results still extend below that invariant header instead of moving the authenticated page.
- Centralized one responsive HeroCard height contract for the Preview (300px compact / 380px wide) so Nutrients and Weight, and other canonical HeroCard consumers, keep the same geometry at a given breakpoint while still using more space on larger screens.
- Neutralized the Light structural palette further so canvas/section/entry surfaces read neutral rather than green-tinted; Forest remains an interaction/accent color instead of a page-surface color.
- Restored the Nutrients Calendar trigger to the same filled Accent selection language as the quick-range Calendar while active, and shortened shared tab/range indicator movement to a 70ms Reduce Motion-aware selection token with corrected mobile text centering.
- Replaced the platform/browser date-picker bridge with one compact shared React Native calendar popup built on the canonical modal-window shell, giving web/PWA/iOS/Android the same Preview date/date-range interaction and avoiding oversized OS picker presentation. The old platform-specific Preview picker files were removed rather than retained as a parallel path.
- Made Weight range changes visibly animate chart geometry by supplying genuinely range-specific Actual/Projected series while keeping a stable Target-centered Y-domain; the chart shell remains mounted and interpolates values instead of fading the whole HeroCard.
- Expanded Food Details into the intended information view: photo, name/description, a single-row semantic Calories/Protein/Carbs/Fat summary, default serving, category, logged timestamp, and persisted/manual AI-detail explanation. Manual food logs now retain description/details/serving even when they are not saved as templates.
- Reused the canonical centered modal/composer shell for Weight Check-In, including the shared upper-right close control and exactly `Cancel` / `Check-in` footer actions. Food-log removal now uses the shared Minus semantic while remaining confirmation-gated.
- Production authenticated UI, Firebase, billing, Brain/domain logic, production stores and real-user data remain untouched. Runtime visual/native acceptance remains pending.

## 2026-09-28 — Modernization Preview Light-theme energy + motion-discipline corrective

- Rebalanced the authenticated Preview Light appearance around a warm neutral canvas, crisp white Hero surfaces, quieter section surfaces, muted entry surfaces, clearer thin borders, and slightly stronger semantic metric presentation. Accent ownership remains unchanged; structural surfaces are still neutral.
- Strengthened visual hierarchy instead of adding decoration: HeroCards receive the strongest depth/border treatment, sections remain quieter, and logged entries use a contained muted surface so the page no longer reads as repeated white outline boxes.
- Tightened shared motion to 90ms fast feedback, 140ms modal/standard transitions, and 180ms chart interpolation. Expandable section bodies no longer fade/reflow; only the chevron moves. Tabs/ranges keep a very short moving indicator, while chart geometry retains the intentionally longer data transition. Reduce Motion remains authoritative.
- Canonical record pagination now reads `Show More` / `Show Less`.
- No new modernization source folder or duplicate implementation path was introduced. The existing `src/modernization-preview/**` remains the single isolated Preview owner for upcoming web/PWA and native-device testing.
- Production authenticated UI, Firebase, billing, Brain/domain logic, production stores and real-user data remain untouched.

## 2026-09-28 — Modernization Preview Home responsive-workspace + chart-axis corrective

- Kept the authenticated Preview shell responsive while constraining Top Nav/Search content to the same 960px desktop working space as the Home content instead of allowing the search field and header actions to span the full browser viewport.
- Reworked the Nutrients Hero calorie row to Eaten / Remaining / Burned, with Remaining centered and dominant and smaller side-metric values; desktop ring sizing now scales without changing the mobile composition.
- Restored a very fast shared moving selection indicator for segmented tabs/ranges using the existing Reduce Motion-aware timing owner, while removing the Nutrients date-calendar fill treatment that made the icon look like a morphing pill.
- Added a thin border to the five-slot Nutrients date-navigation pill, title-cased `Load More`, added `Load Less`, and preserved compact five-record defaults.
- Made Weight Hero desktop geometry responsive, expanded the chart area, added a five-tick explicit Y-domain centered on Target so Target is no longer the chart floor, and added short value interpolation support for chart-series changes without remount/fade animation.
- Production authenticated UI, production stores, Firebase, billing, Brain/domain logic and real-user data remain untouched; deployed Preview visual/runtime acceptance remains required.

## 2026-09-28 — Modernization Preview Home professional-polish regression corrective

- Dialed the Home/shared interaction layer back from broad content/layout animation to restrained feedback only: removed full-mode/chart remount fades and geometry-warping expandable/record layout transitions, shortened shared timings, and kept motion focused on selection indicators, chevrons, press feedback, Search result feedback and newly loaded rows.
- Removed the expanded Top Nav's left close X. Search now dismisses by outside tap, Escape, result activation, or scrolling the authenticated page; internal Preview review controls are excluded from product Search results.
- Standardized no-photo logged entries on a muted visual slot with the shared Lucide Image icon, enlarged the compact Load more affordance, and changed confirmation Delete to the filled destructive treatment while removing Preview/test-environment wording from Home-facing confirmations and camera accessibility labels.
- Moved shared form composers from the drag-handle bottom-sheet presentation to one centered responsive modal/popup shell for consistent mobile/PWA/desktop behavior. Non-composer detail sheets remain bottom sheets.
- Rebalanced the fixed Weight Hero: selected period is now slightly larger standalone text rather than a pill, KPI/chart/legend spacing is distributed intentionally, and the shared chart shell now actually fills the HeroCard's remaining height.
- Reworked the web native-date bridge so visible Calendar controls synchronously call the hidden platform `date` input's `showPicker()`/click path inside the originating user gesture, avoiding the state/RAF timing regression that could suppress browser date pickers. Deployed browser/PWA confirmation remains required.
- Production authenticated UI, production stores, Firebase, billing, Brain/domain logic and unrelated modernization compositions were not changed.

## 2026-09-28 — Modernization Preview Home motion-accessibility corrective

- Added a Preview-only shared motion accessibility foundation that follows the browser/device Reduce Motion preference and keeps fast/standard/deliberate timings inside the approved restrained ranges.
- Routed shared segmented/range indicators, expandable sections, logged-record list transitions, confirmation dialogs, bottom-sheet settling, Home mode changes, Search, and chart refreshes through the same Preview motion timing owner rather than adding screen-specific animation constants.
- Smoothed Search entry/exit and pill feedback, including visible keyboard-selected results without introducing any default selected row; outside-dismiss behavior and the integrated Top Nav results surface remain intact.
- Added a restrained shared chart-data fade for range changes so Weight chart data no longer swaps abruptly while keeping the existing Victory Native XL/Skia chart geometry and semantics unchanged.
- Extended Modernization Preview source validation to guard Reduce Motion ownership, Search active-result feedback, and shared chart transitions. Production authenticated UI, stores, Firebase, billing, Brain/domain logic, and other screen compositions were not modified.
- Calendar opening remains a deployed browser/PWA/native runtime acceptance item; source wiring was preserved and is not being relabeled as runtime-verified.

## 2026-09-28 — Modernization Preview Home shared-entry + motion corrective

- Refined active Search into a true Top Nav expansion: vertically centered close/search controls, three neutral results by default with compact Show all, pill hover/press treatment, rounded-bottom integrated results, 75%-viewport scroll cap, and outside-tap dismissal.
- Consolidated logged Food and Weight presentation onto one canonical bordered record-card shell with a shared visual/photo slot, adjacent details, trailing actions, five-at-a-time pagination, compact Load more, and Reanimated entry/exit/layout transitions.
- Added true centered delete confirmation dialogs for logged records with exactly `Cancel` and `Delete`, keeping deletion out of direct row actions.
- Updated Weight Check-In Preview handling with an optional photo state, added a selected-range pill to the Weight Hero, reordered KPIs to Current / Target / Progress, derived Progress from the selected range, and vertically centered the chart legend in the remaining HeroCard space.
- Corrected shared semantics and presentation: Meal/Food Log uses utensils, Eaten uses an apple, the Guide bulb is larger/vertically centered, and shared press feedback now uses restrained compression rather than growth.
- Expanded restrained Preview motion through Reanimated search, screen-mode, expandable-section, record-list and confirmation-dialog transitions while preserving reduced-scope shared ownership and production isolation.
- Kept the native date-picker boundary in place and hardened the web Calendar hit target around the real HTML date input; deployed browser confirmation remains required.

## 2026-09-28 — Modernization Preview Home interaction/detail corrective

- Completed the remaining Home/shared corrections raised during deployed visual review: active Search now uses a properly spaced pill field with vertically centered circular close control, neutral blended results, no default highlighted row and regular-weight result titles.
- Reworked shared segmented tabs to use a gently sliding Accent selection pill instead of an instant appearing/disappearing fill.
- Rebuilt the Home date/range family around one six-slot contract: Weight treats Calendar as the sixth quick-range item, while Nutrients uses a neutral HeroCard-colored five-slot date arena plus an equal-size sixth Calendar slot. Calendar is neutral when inactive and receives the same Accent pill treatment only while active/custom-selected.
- Hardened the web native date bridge so the real HTML date input occupies the calendar hit target and explicitly invokes the browser picker from the user click; single-date and staged custom-range flows remain outside fitmacros composers.
- Refined Weight Log rows to mirror Food Log composition with a visible bordered weight wrapper, adjacent date/time + trend/change details and preserved delete action. The separate Log weight action is now a flat, text-only, full-width 44px pill.
- Brightened the Light appearance further while preserving neutral structural surfaces, fixed the section count to remain visibly pill-shaped, and retained the existing fixed HeroCard/shell/bottom-nav/Guide/food-row/chart contracts.
- Updated Preview source guards for the six-slot calendar contract, moving tab indicators, neutral Search results, Weight Log delete/wrapper treatment and flat Log weight action.

## 2026-09-28 — Modernization Preview date/range control corrective

- Kept Nutrients date navigation neutral inside the shared 44px pill instead of Accent-filling the date label.
- Kept calendar actions neutral by default and applied the same Accent selected/pressed treatment used by Weight quick ranges only while active.
- Fixed mobile-web native date controls by placing the transparent HTML date input directly over the calendar hit target, with native single-date and staged native custom-range selection.
- Preserved the existing page-tab height, shared pill height, no-divider composition, and canonical date chevrons.

## 2026-09-28 — Modernization Preview Home conformance corrective

- Corrected the isolated Preview Home shared contracts without changing production authenticated UI or domain logic: the floating bottom-nav `+` is centered inside the nav, authenticated content width is invariant across expanded/collapsed states, and Search now stays empty until the user types.
- Brightened the Light appearance while preserving neutral structural surfaces and independent Forest/Indigo/Burgundy accent ownership. Shared input focus now keeps a constant 1px border and changes only to the Accent color; web input text uses the browser-safe 16px minimum to avoid iOS focus zoom.
- Unified Nutrients date navigation and Weight quick ranges into the same fixed-height rounded pill family with integrated calendar actions and canonical chevrons. Date/calendar selection now uses platform-native picker boundaries instead of Preview composers.
- Corrected shared expandable headers so compact count pills sit beside section titles, and Guide keeps its primary bulb-highlight visible when collapsed while hiding only supporting guidance.
- Reworked Weight Home presentation inside the canonical fixed HeroCard: balanced KPIs, visible x/y labels and bottom legend, thin Actual/Projected point lines, thin dashed Target line, range-aware five-entry Weight Log pagination, and a separate pill `Log weight` action.
- Corrected shared logged-food rows so time/category occupy the second line and Calories/Protein/Carbs/Fat share the third line using the locked semantic metric colors.
- Removed the generic composer close-X from the shared bottom-sheet shell and added drag-handle dismissal while retaining appropriate backdrop/Escape/native-back dismissal.
- Source validation and modernization TypeScript syntax transpilation pass; deployed browser/PWA and iOS/Android visual/runtime acceptance remains required before this Home state is considered visually approved.

## 2026-09-27 — Modernization Preview visual-conformance corrective

- Corrected the Modernization Preview foundation so Light/Dark own neutral surfaces independently from Forest/Indigo/Burgundy accent families; the Preview baseline now opens in Light appearance for direct comparison with the approved mockups.
- Re-established hard shared geometry contracts for the authenticated shell, canonical HeroCard, page-level segmented tabs, quick filters, date/range controls, rows, expandable sections, and floating bottom navigation.
- Rebuilt Preview onboarding around the existing production onboarding composition contract instead of the previously invented generic wizard, while preserving isolated dummy state.
- Removed Preview-only Premium blocking from Auto-Log and Simulator so all approved modernization states remain freely reviewable without production entitlement dependencies.
- Corrected Adjustment `Add food` placement to the shared centered floating action treatment and increased row/card hierarchy to match the approved mockup proportions.
- Preserved the working isolated `/modernization` runtime, CanvasKit/Skia setup, local Preview state, navigation architecture, production-auth boundary, and Close Preview behavior.

# Changelog

## 2026-09-27 — Modernization Preview auth-boundary navigation corrective

- Fixed the blank-screen Admin → Modernization transition caused by the root layout removing `AuthSessionProvider` while the outgoing authenticated Admin tree was still mounted.
- Web entry now uses a full-document navigation to `/modernization`; the root layout also recognizes the direct browser Preview pathname before production runtime can mount.
- Web Close Preview now returns to `/admin` through a full-document navigation so production auth/runtime restarts cleanly.
- The Preview remains a deterministic shell only: no production authentication, Firebase/store mutation, billing, Brain/domain execution, shared-component redesign, or screen composition changed.

# 2026-09-27 — Modernization Preview CanvasKit CSP runtime corrective

- Fixed the deployed Modernization Preview blank screen caused by production Content Security Policy blocking CanvasKit WebAssembly compilation after `/canvaskit.wasm` loaded successfully.
- Added the narrow `script-src 'wasm-unsafe-eval'` capability to the main application CSP in both `vercel.json` and `vercel.expo-preview.json`; general `'unsafe-eval'` was not added to the main application policy.
- Extended `scripts/validate-modernization-preview.mjs` to guard the required CanvasKit CSP allowance and reject broadening the main application policy to general `'unsafe-eval'`.
- Updated Modernization Preview architecture and production-readiness documentation. No Preview visual composition, shared components, icons, production business logic, Firebase, billing, Brain/domain behavior, or unrelated routes were changed.

# 2026-09-27 — Modernization Preview web export corrective

- Fixed the Vercel/Expo static-export crash caused by CanvasKit being initialized while Expo Router prerendered `/modernization` in Node. The web Preview route now bootstraps Skia only after browser hydration, then dynamically imports the Skia-dependent Preview.
- Removed the duplicate CanvasKit `postinstall` setup; web/dev commands prepare CanvasKit explicitly once in their own execution paths.
- Reduced the Vercel deployment-critical build path to CanvasKit preparation, SEO generation, Expo export, service-worker stamping, and final export validation; source/hardening validators remain available through their dedicated commands.
- Pinned the root Node runtime to the Node 22 major (`22.x`) so Vercel does not silently advance the build to a future Node major.
- No public-page design, production authenticated behavior, Firebase logic, billing, Brain/domain logic, or Modernization Preview visual composition was changed.

## 2026-09-27 — Modernization Preview approved mockup composition

- Completed the mockup-driven Stage A consumer Preview on top of the isolated modernization foundation; approved masterplan images are reference material only and are recreated through real React Native UI rather than embedded screenshots.
- Completed/consumed the canonical shared component inventory across Food, analytics, Simulator, Profile, More, Premium, overlays, rows, shells, controls and feedback before final screen composition.
- Added full Preview coverage for the approved Home, History, Food, Insights/Simulator, Login, More, Profile and Premium states plus inherited DeepPageShell compositions for unmocked authenticated child pages.
- Refined shared compact filters, cards, rows, Guide, navigation, Login/More presentation, camera/composer states and Victory Native XL + React Native Skia chart presentation (including check-in/actual point markers and grid treatment).
- Added `docs/architecture/modernization-preview-mockup-coverage.md` and updated Stage A/status/readiness documentation.
- No production authenticated redesign, Firebase/user-data mutation, production authentication, billing, Brain/domain calculation or production chart migration was included. Runtime visual/device acceptance remains open.

# Changelog

## 2026-09-27 — Modernization Preview Stage A foundation

- Hardened the isolated Preview onboarding to mirror the verified production step validation copy and current weight-driven goal inference while remaining fully local.
- Added keyboard navigation/activation for authenticated Preview global search, shared Escape/native-back overlay dismissal, and native back handling for deep pages.
- Completed the deterministic review catalog with destructive/confirmation coverage and made loading/empty/error states directly reviewable through the canonical `AppStateView`.

- Added an isolated `src/modernization-preview/**` runtime and separate Expo Router `/modernization` route group. Preview entry bypasses production auth/theme/web/native bootstraps and uses deterministic in-memory state only; production Firebase/stores/billing/Brain and authenticated screen behavior remain untouched.
- Added the narrow Admin Modernization launcher, always-visible Close Preview control, simulated Google/Facebook/Magic Email Login, existing-sequence Preview Onboarding, authenticated Preview shell/navigation, deep-page shell, theme/accent/metric design foundation, Lucide semantic icon registry, shared cards/forms/controls/rows/overlays/feedback and fixture/scenario state architecture.
- Added reusable Preview chart foundations on Victory Native XL + React Native Skia and CanvasKit web setup/deferred loading. Production Recharts/native chart implementations are intentionally not migrated in this stage.
- Reconciled the root dependency lock for the new chart/icon packages, added Stage A source validation and reducer test entry points, and integrated CanvasKit setup into dev/web-export/postinstall workflows.
- Source regression validation passes for Preview isolation, Expo routing, Phase 1E design-system contracts, authenticated mobile UI/UX, mobile-web visual parity, Brain/domain runtime compatibility (31 scenarios), and Expo web source foundations. Dependency-backed type/test/build, browser/PWA rendering, native/device and accessibility validation remain open.
- Added `docs/architecture/modernization-preview-stage-a.md` and updated redesign/release status. FG-01 through FG-10 remain deferred production migration work.

## 2026-09-23 — Approved public website design integration

- Ported the approved Sites public design into the existing Expo Router web presentation: all 17 public pages, 16 canonical articles, food imagery, responsive navigation, product previews and local logging demonstration.
- Kept Expo/React Native/Firebase, package manifests and lockfiles, Vercel build configuration, authenticated/native screens, login UI, billing, account deletion and domain logic unchanged. The original public shell is preserved as `PublicAuthEntryChrome.web.tsx` for login.
- Isolated the new design under `.fm-public-design`. Canonical articles, route metadata and structured-data builders remain repository-owned. Legal snapshots are checked against the original policy sections.
- Connected the approved contact layout to the existing production contact controller and the cookie preferences to the existing consent service. Removed isolated-preview self-links and deployment-only disclaimers; product demonstrations remain clearly synthetic/local-only.
- Added focused integration tests and handoff evidence under `docs/public-website/`. Full baseline test/type failures are documented separately from integration checks; browser/device/provider validation is not implied.

## 2026-09-16 — Authenticated mobile-web visual parity corrective (after UI-10)

- Corrected the actual review-surface mismatch: protected `.web.tsx` routes still rendered legacy layouts even after the native UI-1–UI-10 source redesign. Added a mobile-only web presentation layer over the existing web feature owners instead of replacing their store/domain/interaction logic.
- Added shared screen identity/title framing, mobile-first header/tab/surface/food-row grouping semantics, a compact Today macro summary with the existing dashboard model and add-food navigation, and discovery-first Log quick actions reusing existing barcode/photo/manual/saved-meal flows.
- Mobile More now uses a full-viewport settings-style surface with appropriate modal focus/scroll behavior; desktop retains the previous connected-menu layout and presentation semantics.
- Preserved desktop and public/onboarding CSS scope, canonical routes, native sources, billing/Firebase/Brain ownership and all existing logging/analytics persistence semantics. Added a dedicated web parity source validator and extended the aggregate UI/UX source gate.
- Source checks are not screenshots or device evidence. Authenticated mobile-browser visual QA, dependency-backed type/test/build, iOS/Android runtime/accessibility and Phase 2M provider/store/release gates remain OPEN until actually verified.

## 2026-09-15 - Authenticated mobile UI/UX UI-1 through UI-10 source implementation

- Implemented the approved authenticated-mobile UI/UX master plan as an additive, shared-component-first evolution of the existing Expo/React Native architecture rather than a clean-sheet rewrite.
- Added semantic mobile surface, typography, density, icon and state roles; grouped/list/summary composition primitives; and compatibility-preserving Card/Button refinements.
- Refined native protected navigation to one authoritative title hierarchy, icon+label tabs, the visible `Log` label on the preserved `/quick-log` route, and a full settings-style More surface.
- Restructured native Today, Log, Meals, History, Insights, Projection, Profile, Notifications, Premium, deletion/restore, Feedback, Install and web-handoff presentation according to UI-4 through UI-9 while preserving existing domain/store/Firebase/provider ownership.
- Added the UI/UX source-contract validator, synchronized native Maestro `Log` expectations, embedded the authoritative UI/UX v2 master-plan PDF in project documentation, and recorded Phase 2M runtime/provider/store/release evidence as still OPEN/DEFERRED.
- No Firebase deployment, provider/store mutation, dependency addition, Brain/domain rewrite, route-topology rewrite, or generated native-root change is part of this UI/UX source campaign.

## 2026-09-14 — Workflow 2 strict-TypeScript and repository-hygiene corrective

- Replayed the accepted Phase 2M source checkpoint on the local Mac after a successful clean `npm ci` (972 packages) and `expo install --check` dependency validation.
- Corrected strict TypeScript inference in the native account-deletion state machine by typing the step union explicitly instead of allowing `useState` to narrow permanently to `"info"`.
- Corrected native More-menu typing by defining a shared item/section shape with optional `danger`, and replaced the unavailable `StyleSheet.absoluteFillObject` type surface with the supported `StyleSheet.absoluteFill`.
- Repository hygiene additionally exposed a tracked root `.DS_Store`; the file is already ignored and is intentionally absent from this clean handoff. The GitHub-linked working copy must remove that tracked artifact once with `git rm -f .DS_Store`.
- No product behavior, Firebase backend, Brain/domain logic, route contract, billing/ads policy, dependency version, or native provider configuration changed. Phase 2M runtime/release evidence remains OPEN.

## 2026-09-14 — Vercel npm lockfile canonicalization corrective

- Diagnosed the Vercel install failure at commit `9d19790`: `package.json` declared `expo-image-picker ~57.0.17`, but the committed lockfile shape had been hand-appended/non-canonical and Vercel's clean `npm ci` rejected it as missing.
- Regenerated only the root `package-lock.json` with npm's lockfile writer (`npm install --package-lock-only --ignore-scripts --no-audit --no-fund`), preserving all dependency versions and the accepted `expo-image-picker@57.0.17` / `react-native-google-mobile-ads@16.3.4` pins.
- Verified `npm ci --ignore-scripts --dry-run` succeeds against the corrected lockfile and replayed the aggregate Phase 2A–2M source validator, repository hygiene and Expo-forward validation successfully.
- No application/runtime behavior, Firebase backend, Brain/domain logic, UI, routes, provider configuration, native generated roots or deployment target changed. Phase 2M runtime/release evidence remains open.

## 2026-09-14 — Phase 2M Increment 3 source preparation

- Added `migration:phase2m:source:validate` / aggregate Phase 2A–2M source-preparation validation, explicitly separate from the real native release gate.
- Guarded accepted Increment 2 native profile-photo/quota/account-lifecycle/More ownership and preserved audited deferred Brain-memory/session-warmup/Admin seams.
- Added source checks that production RevenueCat cannot fall back to Test Store and live AdMob requires explicit live enablement plus App ID and placement unit ID.
- Removed user-facing migration-phase copy from the native public route surface.
- Replaced the Expo `Universal route foundation` not-found placeholder with a normal `Page not found` state and Home recovery action.
- Added Phase 2M durable docs/evidence and updated status, checkpoints, validation matrix, parity matrix, risk register, release checklist, master plan, development rules and internal Wiki.
- Phase 2M remains OPEN. No native build/device/accessibility/provider/store/internal-test gate was relabeled as passed and no Firebase deployment was performed.
- A clean `npm ci --ignore-scripts` retry was attempted in this AI workspace but did not complete before the environment transport timeout; the partial `node_modules` tree was removed, so dependency-backed test/typecheck status remains blocked rather than inferred.

## 2026-09-14 — Phase 2L completion Increment 2 native parity

- Added native Profile avatar/photo parity using `expo-image-picker` and the existing Expo image-manipulation dependency while preserving the shared bounded `photoURL`/preset-avatar contract.
- Activated native `profileImages`, `usageQuota`, and `accountLifecycle` repositories; narrowed compile-safe pending seams to Brain memory, session warmup, admin claims and admin API after real consumer audit.
- Added Function-backed native quota behavior without copying browser `localStorage` cache semantics.
- Added native account deletion/status/restore screens and protected-runtime restore guard before normal user-store bootstrap.
- Added navigation-owned native More/settings discoverability over existing canonical destinations; no `/more` route and no PWA install prompt were introduced.
- Hardened affected quota/account-lifecycle Functions for the established authenticated native no-Origin request shape while preserving browser Origin allowlists and Firebase bearer auth.
- Added Increment 2 source validator, focused repository tests, native endpoint Origin/auth guard tests, migration evidence/docs, privacy map and release-checklist updates.
- Validation: parity source gate PASS; aggregate Phase 2A–2L source gate PASS; repo hygiene PASS; Expo-forward PASS; Phase 1L/1M source gates PASS; native endpoint Origin/auth tests PASS 5/5. Dependency-backed app tests/strict TypeScript and clean current CNG/native runtime remain deferred in this AI workspace/Workflow 2.
- No Firebase deployment was performed. `expo-image-picker` changes native build inputs, so the prior Stage 6 compile is historical rather than proof of this newest repository.

# Changelog

## 2026-09-14 - Phase 2L Increment 1 offline/runtime policy corrective

- Reconciled `nativeFirebasePlan.ts` and historical Phase 1D/platform-adapter validators with the actual Phase 2 runtime: RNFirebase app/auth/Firestore are active, web/native provider boundaries remain enforced, and unused RNFirebase Functions/Storage packages are not installed merely for symmetry.
- Added a narrow Phase 2L source validator plus aggregate/focused validation scripts. The validator enforces RNFirebase/native offline ownership, rejects PWA service-worker/cache semantics in native files, protects against speculative background/health/watch dependencies, and keeps the seven secondary native Firebase capability gaps explicit for the next parity increment.
- Made authenticated native Firebase Function transport explicitly online-required: transport failure now returns retryable `native_function_network_required`; no durable mutation queue or background worker was introduced.
- Reconciled `consentService.native.ts` with the already-active Phase 2J consent architecture. It now exposes the shared consent runtime as active while persistence stays with `useConsentPreferences.native` + AsyncStorage + the existing Firestore preference contract, avoiding duplicate consent state/storage ownership.
- Added focused source tests for the current native Firebase plan and native consent service, plus durable Phase 2L docs/evidence and migration status/checkpoint/validation/risk/parity/ADR updates.
- `npm run migration:phase1d:source:validate` and `npm run migration:phase2l:source:validate` pass. Dependency-backed Vitest/strict TypeScript and real native network-loss/recovery remain pending/deferred until a complete dependency/runtime environment is available. No Firebase deployment, dependency addition, generated native-root change, Brain/domain behavior change, UI redesign, or speculative health/background feature was made.

## 2026-09-14 - Workflow 1 React Native completion handoff

- Added a fresh code-audited Workflow 1 completion handoff for the final Stage 6 repository. Aggregate Phase 2A-2K source validation, repository hygiene, Expo-forward architecture, Phase 1L source compile-gate validation and Phase 1M source cutover-readiness validation pass in the handoff environment.
- Added `docs/migration/react-native/WORKFLOW1-REACT-NATIVE-COMPLETION-AUDIT-2026-09-14.md` and matching machine-readable audit evidence.
- Added `docs/migration/react-native/CONTINUATION-PROMPT-WORKFLOW1-RN-COMPLETION-2026-09-14.md` to guide the next office session toward code-audit-first React Native source completion while deferring native runtime/provider/store configuration until Workflow 2 at home.
- Recorded the current source findings: core native Firebase repositories are active, while `brainMemory`, `profileImages`, `sessionWarmup`, `usageQuota`, `adminClaims`, `accountLifecycle` and `adminApi` remain compile-safe pending fallbacks requiring consumer-level classification before Phase 2M; the dedicated native consent service status is stale relative to the active Phase 2J consent runtime; native Profile avatar/account-lifecycle parity remains a high-priority audit item.
- Reaffirmed the authoritative Phase 2L policy: do not add speculative background, HealthKit/Health Connect, widget, Live Activity or watch code merely to advance phase numbering. Phase 2M remains an external/native evidence gate and is not marked passed.
- No runtime/product UI, Brain/domain behavior, Firebase backend, billing, ads, auth, navigation, dependency, lockfile, generated native root or deployment configuration was changed in this handoff.

## 2026-09-13 — Workflow 2 Stage 6 compile gates complete / launch handoff checkpoint

- Replayed the approved Android AdMob compatibility correction in a clean disposable no-space validation copy: `npm ci` resolved `react-native-google-mobile-ads@16.3.4`, and `npm run native:compile:android` completed `:app:assembleDebug` with **BUILD SUCCESSFUL in 2m 25s**, **708 actionable tasks**, and the fitmacros isolated-CNG compile pass line. Together with the already-proven exact-scheme `fitmacrosdev` Xcode build, both real development application compile gates are now **PASS**.
- Started Android runtime preparation without touching the GitHub-linked source path. AVD `Medium_Phone` booted and `adb devices` reported `emulator-5554	device`. The first APK-install attempt did not have a preserved compile workspace because `/tmp/fitmacros-android-install-build.log` had not yet been created, so no APK path existed; this is recorded as a procedural incomplete step, not an app failure.
- Durable migration docs/evidence now distinguish compile PASS from launch proof and set the next action to preserved Android compile -> APK install -> package verification -> Metro/dev-client -> `/today` smoke, followed by equivalent iOS simulator install/launch. EAS, real-device/provider/store/privacy and authorized Firebase deployment remain pending; Phase 2L remains blocked.
- No product/runtime UI, Brain/domain logic, Firebase backend, auth, routing, RevenueCat behavior, AdMob policy/placements, native generated roots, Java/Kotlin/Gradle/Expo versions, or deployment target was changed in this documentation/handoff checkpoint.

## 2026-09-13 — Workflow 2 Stage 6 Android AdMob Kotlin compatibility corrective

- Confirmed the corrected iOS compile harness builds the real `fitmacrosdev` application scheme; the no-space validation workspace completed with `BUILD SUCCEEDED`, so the iOS development application compile gate is PASS. The original GitHub-linked repo path remains unchanged; the no-space copy is validation-only because Expo Constants fails when the source path contains spaces.
- Android CNG/Gradle reached the real dependency compile and failed specifically at `:react-native-google-mobile-ads:compileDebugKotlin`: Google Mobile Ads SDK `25.4.0` contains Kotlin metadata `2.3.0`, while the Expo SDK 57 stack compiles with Kotlin `2.1.20`. Java 25 is not the demonstrated cause.
- Applied the smallest compatibility correction by pinning `react-native-google-mobile-ads` exactly to `16.3.4`, the last line before 16.4.0 upgraded Android Google Mobile Ads to `25.4.0`. Updated the root lock and Phase 2K source validator/evidence to match. No ad policy, placement, consent, Premium gating, Firebase, RevenueCat, routing, UI, Brain/domain, generated native-root, Gradle, Kotlin, Java, or Expo version was changed.
- Android application compile must be replayed from the no-space validation workspace before PASS. iOS simulator/Android emulator launch, EAS/device/provider/store/privacy evidence and authorized Firebase deployment remain pending. Phase 2L remains blocked.

## 2026-09-13 — Workflow 2 Stage 6 iOS application-scheme harness correction

- Replayed `npm run native:compile:ios` on the Mac after the isolated workspace input fix. Expo prebuild, Firebase/native config resolution, CocoaPods, Hermes/native dependency resolution and Xcode all ran; an initial Hermes artifact download failed only because Maven returned `No route to host`, and the exact artifact subsequently returned HTTP 200.
- The retry ended with Xcode `BUILD SUCCEEDED`, but log inspection proved the harness had built CocoaPods dependency scheme `abseil`, not the generated `fitmacrosdev` application scheme. That result is explicitly classified as a validation-harness false positive and is **not** recorded as an iOS application compile pass.
- Corrected only the iOS scheme-selection path in `scripts/compile-expo-native-development.mjs`: compilation now derives the required application scheme from the generated `.xcworkspace` basename, verifies that exact scheme exists in `xcodebuild -list`, and fails instead of falling back to an arbitrary pod scheme.
- No application/runtime, Firebase backend, RevenueCat, AdMob, auth, routing, UI, dependency, lockfile or generated native-root change is included. The next acceptance action is a corrected Mac replay showing `-scheme fitmacrosdev` and `BUILD SUCCEEDED`; Phase 2L remains blocked.

## 2026-09-13 — Workflow 2 Stage 5 validation close and native compile-harness correction

- Recorded authoritative Local Mac Stage 5 evidence: Functions **133/133** passed and the Firestore emulator/rules suite **43/43** passed with exit code 0 under Node `22.23.1` and Firebase CLI `15.24.0`; no Firebase deployment occurred.
- Verified the Mac native prerequisite toolchain is available: Xcode `26.6`, iOS 26.5 simulators, CocoaPods `1.16.2`, Android SDK/ADB and Java.
- Corrected only the isolated native compile harness so its temporary CNG workspace copies `config/firebase/` and `plugins/`, both required by `app.config.ts`. This aligns compile preparation with the already-correct isolated prebuild harness.
- No runtime/product, Firebase backend, RevenueCat, AdMob, auth, routing, UI, dependency or lockfile change is included. Stage 6 iOS/Android compile/launch evidence remains pending; Phase 2L remains blocked.

## 2026-09-13 — post-Phase-2K native validation infrastructure corrective

- Workflow 1 replay confirmed the Expo SDK 57 direct patch alignment: clean `npm ci`, strict TypeScript, Phase 2H source audit, app variants, Expo-only forward validation, full Expo web static export, and `npx expo install --check` all pass.
- Expo Doctor still reported one deterministic dependency issue: `expo@57.0.22` expects nested `@expo/cli ^57.0.24`, while the accepted lock still resolved `57.0.23`. Updated only the Expo lock metadata/nested CLI resolution to `57.0.24`; root `package.json` remains unchanged.
- The first isolated development CNG prebuild did not reach generation because the validator copied `app.config.ts` but omitted the repository-owned `plugins/` directory, so `./plugins/withRevenueCatAndroidLaunchMode.cjs` could not resolve. The isolated prebuild validator now copies `plugins/` into its temporary workspace.
- Hardened the Expo foundation source validator to require both the corrected nested Expo CLI lock state and inclusion of local config plugins in the isolated prebuild workspace.
- No product/runtime, Firebase, RevenueCat behavior, AdMob policy, Brain/domain logic, navigation, UI, native identity, EAS profile, or provider configuration changed. Clean Workflow 1 `npm ci` + Doctor + isolated CNG prebuild replay remains the acceptance gate; Phase 2L remains blocked.

## 2026-09-13 — post-Phase-2K Expo SDK 57 Doctor patch-alignment corrective

- Verified the corrected Phase 2I mixed test harness in StackBlitz: 4/4 Functions RevenueCat helper tests and 9/9 app-side RevenueCat tests pass, completing the focused Phase 2B–2K dependency-backed test layer.
- The first current `npm run native:doctor` reached 17/21 checks. Two failures were explicit Expo/RN Directory network/API failures; the `.expo` warning conflicts with the canonical repository (`.expo/` already ignored and no `.expo` shipped) and remains a workspace Git-state inspection item.
- Corrected the one deterministic Doctor finding by aligning only the five requested Expo SDK 57 patch declarations: `expo ~57.0.22`, `expo-dev-client ~57.0.19`, `expo-linking ~57.0.10`, `expo-router ~57.0.21`, and `expo-camera ~57.0.5`. Aligned root lock declarations/direct package records and the Expo foundation/Phase 2H source-validator expectations with the same patch line.
- No application feature, Firebase, RevenueCat, AdMob, Brain/domain, navigation, native identity, EAS profile, update policy or unrelated dependency was changed. Online registry-backed install/lock verification, `expo install --check`, Doctor replay and affected web/type/source gates remain required before Stage 3 can pass. Phase 2L remains blocked.

## 2026-09-13 — post-Phase-2K Phase 2I focused-test harness correction

- StackBlitz dependency-backed validation is now green for strict TypeScript, Phase 2B–2H focused tests, Phase 2J focused tests, Phase 2K focused tests, Expo application variants, and Expo-only forward architecture.
- Identified a validation-harness gap in `migration:phase2i:test`: the script passed `functions/revenueCatBillingHelpers.test.js` to Vitest even though the repository Vitest include contract intentionally covers only `src/**` and `tests/**`. The command therefore exited successfully after 9/9 app-side RevenueCat tests while silently omitting the existing Functions RevenueCat helper suite.
- Corrected only the Phase 2I npm test command so the existing Functions helper suite runs through Node's built-in `node --test` runner before the three existing app-side Vitest files. This mirrors the already-working Phase 2J mixed Functions/app test pattern and changes no product, RevenueCat, Firebase, billing entitlement, dependency, lockfile, provider, or runtime behavior.
- Phase 2I focused-test acceptance remains pending one StackBlitz replay of the corrected command. Phase 2L remains blocked while Doctor/CNG, Functions/rules, native/EAS/device, provider/store/privacy and deployment evidence remain open.

## 2026-09-13 — post-Phase-2K strict TypeScript residual auth narrowing correction

- StackBlitz replay of `npm run expo:typecheck` reduced the dependency-backed failure from 76 errors across 30 files to exactly 2 errors in `src/runtime/auth/AuthSessionProvider.web.tsx`.
- The remaining errors were both the same TypeScript control-flow limitation: the already-enforced active web-auth implementation invariant was not retained inside later memoized closures.
- Replaced the module-scope nullable capture with a typed `getRequiredWebAuthImplementation()` helper that throws on the impossible inactive state and returns `AuthServiceImplementation` as non-null for all downstream closures. Runtime auth/provider behavior is unchanged.
- No Phase 2L work, dependency change, lockfile change, Firebase/backend change, navigation change, or unrelated refactor is included. Authoritative clean typecheck replay remains pending in StackBlitz.

## 2026-09-13 — post-Phase-2K strict TypeScript corrective pass

- StackBlitz dependency-backed `npm run expo:typecheck` completed and exposed 76 deterministic TypeScript errors across 30 files after the reconciled lock and web/static-export pipeline had already passed.
- Corrected the failures at their architectural owners: added TypeScript declaration bridges for platform-resolved modules, widened shared JS compatibility helper contracts with explicit JSDoc rather than call-site casts, fixed Reanimated literal inference, React Native StyleSheet/accessibility typings, Expo Camera SDK 57 permission API usage, RNFirebase Crashlytics sync typings, consent callback return types, scanner-result union narrowing, and the web auth adapter invariant.
- Removed three redundant onboarding payload fields that were immediately overwritten by the sanitized target payload; behavior remains owned by the existing shared profile/target contracts.
- Re-ran `npm run migration:phase2a2k:source:validate` and `npm run expo:forward:validate` successfully in the delivery workspace. The authoritative strict TypeScript replay remains pending in StackBlitz because the AI packaging environment cannot install the full dependency graph.
- No Phase 2L work, Firebase deployment, native generated roots, provider/store mutation, Brain/domain formula change, or unrelated UI refactor is included.

## 2026-09-13 — StackBlitz public-asset validator WebContainer hardening

- Reproduced the post-boundary-fix StackBlitz state: `npm install`/Expo web development bundled successfully without the prior Firebase default-app or RevenueCat native-provider leak, and clean `npm ci` installed 972 packages.
- Isolated the next `web:build` blocker to the validator's synthetic recursive `fs.promises.cp()` probe: the repository-owned `public/food-icons/fried-rice.webp` existed and was unmodified, but the WebContainer copy probe first returned `ENOENT` and then hung on a focused rerun.
- Replaced that synthetic recursive copy with deterministic public-tree traversal/readability validation across every repository-owned public file. Canonical icon parity, required root PWA/SEO assets, non-empty files and readable filesystem entries remain enforced; the subsequent real Expo static export remains the production copy proof.
- Re-ran the updated asset validator 20 consecutive times, `npm run migration:phase2a2k:source:validate`, and `npm run expo:forward:validate` successfully. Dependency-backed Expo static export still requires the next StackBlitz replay; Phase 2L remains blocked.

## 2026-09-13 — post-Phase-2K root-lock reconciliation and Expo web native-provider boundary correction

- Replaced the intentionally stale root `package-lock.json` with the StackBlitz-regenerated lock from the accepted Phase 2A–2K `package.json`; all 40 runtime and 13 dev top-level dependency declarations now match, and Vercel clean `npm ci` installed 972 packages successfully.
- Added `src/runtime/native/NativeProductRuntime.web.tsx` as a web-safe pass-through so Expo Router web route/static-manifest evaluation does not initialize native RevenueCat, RNFirebase Analytics or Crashlytics providers through the base protected layout.
- Hardened Phase 2I and Phase 2J source validators to require the web-safe runtime counterpart and reject native billing/RNFirebase provider imports from it.
- Recorded the pre-fix StackBlitz/Vercel failure evidence (`No Firebase App '[DEFAULT]' has been created`) and the remaining post-fix web replay requirement. No Firebase deployment, EAS/native build, provider/store mutation or Phase 2L work is included.

## 2026-09-13 — full Phase 2A–2K implementation audit and validation stop

- Audited the accepted Phase 2K repository against the original migration plan, repo-local phase ledgers, actual route/provider/data ownership and accumulated source validators.
- Rated the current implementation **8.8/10** overall: strong Expo/React Native architecture and native feature integration, with material validation/release debt still open.
- Re-ran `npm run migration:phase2a2k:source:validate` — PASS.
- Ran all Functions helper test files that can execute without installed Firebase Functions dependencies: 16 files / 108 tests PASS; 6 Firebase-dependent helper suites are BLOCKED until `functions/node_modules` is installed.
- Verified the root lockfile intentionally predates the accumulated native dependency set: 21 accepted runtime dependencies declared in `package.json` are absent from the root lock top-level dependency map. Functions package/lock declarations are aligned.
- Confirmed generated root `ios/`/`android/`, Vite/Capacitor runtime ownership and `src/legacy-app` remain absent.
- Documented remaining release-parity questions around pending secondary native repository members and the stale `consentService.native.ts` pending status.
- Added `FULL-IMPLEMENTATION-AUDIT-2026-09-13.md`, the machine-readable audit evidence JSON, `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md`, and a validation-focused continuation prompt.
- Reconciled stale top-level docs that still described Phase 2G as the latest checkpoint.
- Established a stop boundary: **validation before Phase 2L**. No product/business/runtime implementation was changed by this audit delivery.

## 2026-09-13 Phase 2K — native AdMob source implementation complete

Phase 2K is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_admob_source_complete`. Native iOS/Android now use AdMob through the shared ads policy; Web/PWA remains AdSense-owned. Real native placements are integrated into Today, History, Insights, Quick Log and Meals and remain suppressed until Marketing/Personalization consent is enabled and the Premium ad-free gate resolves false. Google UMP runs before provider initialization; iOS ATT is contextual rather than requested at startup. Live inventory fails closed unless explicit live App IDs/unit IDs are configured; otherwise Google test IDs are used.

Phase 2K itself changes no Firebase backend resource. The Phase 2J Functions deployment remains pending. Root lock/dependency reconciliation, native builds/device UMP/ATT/ad QA and store privacy verification remain deferred. See `PHASE-2K-NATIVE-ADMOB.md` and `evidence/phase2k/native-admob.json`.


## 2026-09-13 Phase 2J — native analytics, crashes, notifications and consent source implementation complete

Phase 2J is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_observability_notifications_consent_source_complete`. Shared analytics events feed RNFirebase Analytics under the existing consent runtime; Crashlytics owns native diagnostics without becoming a second analytics stream. Native consent uses AsyncStorage plus the existing Firestore preference contract. Expo Notifications implements contextual opt-in local reminders and authenticated transactional account alerts with server-owned token storage/cleanup. No startup permission prompt is introduced.

The Functions source now owns native notification preferences, token registration/unregistration, Expo push delivery and account-deletion token cleanup, so a later tested Firebase Functions deployment is required. Root dependency/lock reconciliation, native builds/device delivery proof and store privacy disclosure verification remain deferred. See `PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md` and `evidence/phase2j/native-observability-notifications-consent.json`.


## 2026-09-13 — Phase 2G native charts

- Returned to the intentionally skipped Phase 2G after the accepted Phase 2H/2I checkpoints; preserved all Phase 2H camera/scanner and Phase 2I RevenueCat work.
- Selected `react-native-svg` `15.15.4` as the native core-chart renderer behind a new platform-neutral chart presentation/scale contract; Recharts remains web-only and no WebView is used for native core charts.
- Added real native Today calorie/macro progress rings, all six current Insights chart meanings, and the Projection baseline/sustainable/adaptive/target chart using existing shared Brain/view-model payloads.
- Added native Gesture Handler tap/pan scrubbing, UI-thread crosshair motion, React tooltip updates only when the nearest point changes, reduced-motion-aware animation, dark/light theme roles, adjustable screen-reader point navigation and progressbar semantics.
- Reconciled web Insights/Projection chart metadata with the shared chart presentation contract to reduce domain/tick/series drift without redesigning web rendering.
- Added Phase 2G source tests/validator, durable migration evidence and current status/parity/ADR/risk/release documentation. `npm run migration:phase2g:source:validate` and accumulated `npm run migration:phase2a2i:source:validate` pass; dependency/lock, strict TypeScript, CNG/native/EAS, real-device frame-time/long-range/scrub/accessibility evidence remain deferred.
- Phase 2G changes no Firebase resource; the already-pending Firebase Functions deployment from earlier accepted phases remains open separately. Phase 2J was not started.

## 2026-09-13 — Phase 2I native RevenueCat billing

- Retried and verified the Phase 2H full-repository delivery, then proceeded to Phase 2I by explicit user sequencing instruction while keeping Phase 2G native charts pending.
- Replaced the reserved native billing boundary with real `react-native-purchases` ownership for iOS/Android purchase, restore, offering lookup and customer identity lifecycle.
- Configured RevenueCat with the signed-in Firebase UID as App User ID and preserved account-transition cleanup through the authenticated native runtime.
- Locked native catalog validation to offering `default`, entitlement `premium`, packages `$rc_monthly` / `$rc_annual`, and products `fitmacros_premium_monthly` / `fitmacros_premium_annual`; missing/mismatched store configuration fails closed.
- Added real native Premium purchase/restore UI using store-returned pricing while preserving the shared Firestore entitlement as durable gating authority. Native UI does not directly grant Premium after purchase.
- Preserved Paddle checkout/portal as web-only and retained the existing RevenueCat webhook authorization/idempotency/normalization path for `users/{uid}/entitlements/premium`.
- Added production-safe RevenueCat configuration: Test Store may be used outside production, while production requires the platform-specific public SDK key.
- Added an Expo CNG plugin that sets generated Android MainActivity launch mode to `singleTop` for purchase-resume safety without committing generated native roots.
- Added Phase 2I source tests/validator, durable migration evidence and release/risk documentation. Dependency/lock reconciliation, strict TypeScript, native/EAS builds, real store products/keys, sandbox/internal-track purchase/restore and production webhook end-to-end evidence remain deferred.

## 2026-09-13 — Phase 2H native camera, barcode and assisted entry

- Hardened native Meal Scan persistence with separate scan/display/thumbnail image variants, thumbnail upload/read fallback parity, and cleanup of newly uploaded food images when the dependent Quick Log or Meals mutation fails.

- Accepted Phase 2F as the continuing source checkpoint and, by explicit user sequencing instruction, implemented Phase 2H next while keeping Phase 2G native charts pending rather than relabeling it complete.
- Activated `expo-camera` native camera ownership and CNG permission/config, preserving browser media + ZXing as the web-only scanner path.
- Added real native Barcode Scan and Meal Scan composers with contextual permissions, OS Settings recovery, foreground permission refresh, background camera unmounting, mount-error recovery, torch/front-back/zoom controls, duplicate suppression, retake/review and async cancellation guards.
- Added native meal-photo resize/compression through the current Expo ImageManipulator contextual API before provider estimation/storage.
- Centralized scanner normalization/error/result processing so web and native reuse one product contract while provider lookup, Gemini estimation, rate/quota rules and storage remain backend-owned.
- Activated native scanner and food-image repositories and integrated Barcode Scan / Meal Scan into real Quick Log and Meals flows, including editable result mapping and save-time image persistence through the shared food-image schema.
- Extended only the scanner/image Functions to accept identified originless native HTTPS requests while preserving Firebase bearer auth, path ownership, validation, rate/quota enforcement and browser Origin enforcement. Firebase Functions deployment is required later and was not performed.
- Added Phase 2H source/evidence validators and migration/release documentation. `expo-camera` `~57.0.4` and `expo-image-manipulator` `~57.0.16` are declared; the intentionally deferred root lock remains unreconciled until the later validation campaign, and a fresh native binary will be required.

## 2026-09-13 — Phase 2F native animation, touch and haptics

- Implemented shared native Reanimated press feedback through `Pressable.native.tsx` and centralized motion profiles; `Button` uses the standard native profile while selection/date controls use subtler feedback. Web keeps its existing non-haptic fallback path.
- Activated `expo-haptics` behind the native haptics service with semantic selection/success/warning/error intents. Native tabs/select/date-time choices use selection feedback, and representative real product mutations emit success feedback only after successful completion.
- Hardened the real native composer shell with Reanimated transform/opacity enter/exit, in-flight animation cancellation, cancellation-safe handle-only pan dismissal and system reduced-motion semantics. No reorder/carousel product behavior was invented because no such native feature owner currently exists.
- Added system reduced-motion ownership at the native interaction root and explicit system semantics to Phase 2F timing/spring paths.
- Added `expo-haptics` `~57.0.2` plus Phase 2F source/test/aggregate validation scripts. Root lock reconciliation and dependency-backed tests/typecheck/CNG/native builds remain intentionally deferred under the current sequencing direction; a fresh native binary will be required later.
- Added Phase 2F source validator/evidence and updated migration status, parity, validation, ADR/risk, release checklist, development rules and Admin Wiki. `npm run migration:phase2f:source:validate` and `npm run migration:phase2a2f:source:validate` pass; runtime/device evidence remains open.
- Phase 2F itself changes no Firebase resource. The already-pending Phase 2A–2E corrective Functions deployment remains open independently. Phase 2G was not started.

## 2026-09-12 — Phase 2A–2E native feature-integration corrective pass

- Corrected the native product-integration gap identified after Phase 2E: core native routes no longer render migration placeholder cards and now use real React Native feature owners for Onboarding, Profile, Today, History, Quick Log, Meals, Insights, Projection Simulator, Premium, Notifications, Feedback and Install App; Admin/Wiki use explicit web-focused utility handoff surfaces allowed by the master plan.
- Activated core native Firebase/data adapters for profile, onboarding, targets, daily logs/history, templates, entitlement observation, weight logs, program phases, auto-log sync, authenticated feedback and welcome-email requests while preserving shared schema/domain/store ownership and keeping later specialized repositories phase-gated.
- Integrated Phase 2D primitives into real product flows: Onboarding/Profile consume native forms and DateTimeField; History/Quick Log/Meals consume ComposerShell; Meals uses native date/time schedule controls.
- Integrated Phase 2E virtualized lists into real product workloads: Today uses VirtualizedLogList, History uses one VirtualizedHistoryList/SectionList with sticky section headers, and Quick Log/Meals use shared native virtualized owners.
- Added `NativeProductRuntime` to clear user-scoped Zustand state across native Firebase UID changes before hydration, preventing cached account data from crossing sign-out/account-switch boundaries.
- Extended the shared auth-session contract with `refreshProfile()` on native and web so onboarding/profile writes refresh authoritative route-gating state without creating a second navigation state machine.
- Corrected authenticated native Firebase Function transport: explicitly opted-in protected endpoints may accept missing browser Origin only while requiring Firebase bearer authentication; browser Origin allowlists remain enforced. Native feedback uses authenticated Firebase identity instead of browser Turnstile, while web feedback retains Origin + Turnstile protection, payload validation and durable rate limiting.
- Added the Phase 2A–2E corrective source validator/evidence and reconciled older routing/native-compile source validators so they recognize actual native feature owners without weakening browser/native boundary rules.
- `npm run migration:phase2a2e:source:validate`, corrective TS/TSX syntax transpilation, Functions syntax, and focused submission-security tests pass. Dependency-backed tests/strict TypeScript/CNG/native/EAS/device validation remain deferred. Firebase backend deployment is required later because `functions/index.js` changed; no deployment was performed in this source handoff.
- Phase 2F was not started.

## 2026-09-12 — Phase 2E native lists, scrolling and performance source implementation

- Accepted Phase 2C and Phase 2D for migration sequencing for now by explicit user instruction while retaining all deferred formal runtime/native evidence.
- Implemented shared `VirtualizedScreenList`/`VirtualizedSectionList` owners plus fitmacros log and History list wrappers so native screen/log/history scrolling is FlatList/SectionList-owned rather than nested browser-style scroll containers.
- Migrated the current native protected feature compile surface from direct `ScrollView` ownership to the shared virtualized screen owner while keeping feature/business logic in its existing domain/store/data owners.
- Added native sticky-section ownership for grouped History, centralized conservative screen/feed/dense/history render profiles, and an opt-in fixed-row layout helper that does not guess dynamic row heights.
- Deliberately did not add FlashList because the master plan requires real profiling evidence before adoption. Phase 2C tab state retention and Phase 2D keyboard-aware composer/form scrolling remain unchanged.
- Added the Phase 2E source validator, focused render-profile test, migration/evidence docs and current-state guardrail updates. Source regressions pass; dependency-backed tests/TypeScript/CNG/native builds and real-device high-volume frame-time/memory/accessibility profiling remain explicitly deferred.
- No Firebase, Brain/domain/store/data, billing, ads, consent, or generated native-root behavior changed. Phase 2F was not started.

## 2026-09-12 — Phase 2D native keyboard/forms/sheets/composer source implementation

- Implemented the master-plan Phase 2D native interaction architecture while preserving Phase 2C navigation, web/PWA behavior and all Brain/domain/data/Firebase/business ownership.
- Added a native interaction root using Gesture Handler and Keyboard Controller behind platform file resolution; native-only SDKs do not initialize in web/PWA.
- Added shared native `Input` keyboard/autofill intents, a Keyboard Controller-aware `FormScrollView`, and migrated the native login email field to those shared owners as a real application integration point.
- Hardened the existing shared `ComposerContent` / platform `ComposerShell` architecture: native content has one keyboard-aware scroll owner; the dedicated top handle alone owns pan dismissal; safe areas and current window height bound the panel; Reanimated shared values drive gesture movement without per-frame React state; React-side close completion uses `react-native-worklets` `scheduleOnRN` instead of deprecated `runOnJS`.
- Added a shared `DateTimeField` contract with Expo UI native date/time presentation and semantic browser date/time input behavior, plus local date/time conversion helpers that avoid unintended UTC day/time shifts.
- Added Phase 2D source validation and focused intent/date/gesture tests; reconciled the Phase 1E source validator so it enforces the approved Phase 2D native composer boundary instead of requiring the retired provisional `KeyboardAvoidingView` implementation.
- Source audits for Phase 2D, Phase 2C regression, Phase 1E design-system regression, Expo routing, Phase 1L source ownership and Expo-only forward architecture pass. Dependency-backed tests/TypeScript, lock reconciliation, CNG, iOS/Android/EAS and real-device keyboard/gesture/accessibility QA remain explicitly deferred by user instruction.
- Declared Phase 2D native dependencies in `package.json`; the existing root `package-lock.json` remains intentionally unchanged/stale until the later user-authorized dependency reconciliation checkpoint. Phase 2E was not started.

## 2026-09-12 — Phase 2C native shell/navigation source implementation

- Implemented the master-plan Phase 2C protected native Stack-over-Tabs architecture without changing canonical URLs or web authenticated-shell ownership.
- Moved Today, History, Quick Log, Insights and Meals under the invisible `(tabs)` route group; kept Profile/Premium/Notifications/Projection/Feedback/Install/Admin/Wiki as secondary protected stack routes.
- Added intentional primary-tab state retention/back-history configuration, native stack gesture ownership, safe-area/status-bar theme ownership and route-group initial-route settings for deep-link back-stack restoration.
- Added native protected `returnTo` handling across login/onboarding using the canonical route-intent contract without adding a competing ordinary-link listener.
- Updated historical routing/source validators for the invisible route-group move and reconciled the stale Phase 1L exact plugin-string assertion with the already-approved Phase 2B native auth plugin list.
- Added Phase 2C source validator, focused tests, phase/evidence documentation, current-state documentation reconciliation, and updated the admin Wiki routing/navigation ownership notes.
- Dependency-backed TypeScript/tests/CNG, native builds, EAS and device navigation QA remain deferred by explicit user instruction; Phase 2C is not formally closed and Phase 2D was not started.

## 2026-09-12 — Phase 2B native authentication and links source implementation

- Implemented the authorized Phase 2B source scope behind the existing universal platform boundaries: RNFirebase app/auth/firestore, native Google credential exchange, Sign in with Apple, provider-specific availability, native auth observation/session restore/sign-out, narrow RNFirebase profile bootstrap, AsyncStorage-backed email-link state/completion, canonical Expo Universal/App Link configuration, signing-derived association-file generation, and native-aware Firebase email-link action settings through the existing Function.
- Preserved Firebase as the identity authority, web Firebase-JS auth behavior, Expo Router routing authority, CNG ownership, development-only Firebase client config scoping, and the absence of Vite/Capacitor/`src/legacy-app`/generated native roots. Android Google sign-in remains intentionally fail-closed until the actual signing SHA-1/OAuth registration exists; preview/production do not borrow development Firebase config.
- Added/updated Phase 2B source validation, focused tests, migration evidence/status/parity/risk/release docs, and Vercel `.well-known` response handling. `validate-phase2b-native-auth-links.mjs` and the updated Phase 1H source validator pass in the delivery workspace.
- By explicit user instruction, this ZIP retains the previous `package-lock.json`; regenerate it from the updated `package.json` in StackBlitz before dependency-backed Phase 2B validation. Mac/EAS builds, provider-console/signing setup, deployed link associations, Function deployment, and real-device auth lifecycle QA remain external evidence gates and are not fabricated. Phase 2C was not started.


## 2026-09-11 — Phase 2B isolated CNG Firebase-config transport fix

- Corrected the Phase 2B development prebuild validation harness after the first Firebase-enabled CNG run failed because the isolated temporary workspace copied `app.config.ts` but omitted the repository-owned `config/firebase/` files referenced by that config.
- Added `config/firebase` to the isolated prebuild copy set so CNG receives the same development `GoogleService-Info.plist` and `google-services.json` files that exist in the source repository. The application config, Firebase identities, package/bundle IDs, and runtime auth behavior are unchanged.
- The reported Android application-id failure from that run is treated as secondary evidence from the aborted prebuild, not as a separate Android identity defect. A focused StackBlitz rerun of `npm run native:prebuild:development` remains required.


## 2026-09-11 — Phase 2B development Firebase native registration

- Started the first approved Phase 2B source checkpoint without pulling later native-auth behavior forward. Registered repository ownership for the development Firebase native clients using the existing `fitmacros-219b1` backend and the already-approved development identity `app.fitmacros.app.dev`.
- Added the development `google-services.json` and `GoogleService-Info.plist` under `config/firebase/development/` and wired them through `app.config.ts` only for `FITMACROS_APP_VARIANT=development`. Preview and production variants intentionally do not reuse the development Firebase files.
- Extended the existing app-variant validator with a small deterministic guard for the development-only Firebase config paths; no new broad validation framework was introduced.
- Added the Phase 2B status/evidence ledger. No RNFirebase packages, Google/Apple provider runtime, email-link behavior, deep-link association, Firebase schema/rules/Functions, Brain logic, billing, ads, consent, or UI behavior changed in this checkpoint.

## 2026-09-11 — Phase 2A local/repository validation correction

- Reconciled the actual StackBlitz Phase 2A evidence: Expo dev runtime, identity/source validation, app variants, development CNG prebuild and 100-route Expo web export passed; strict TypeScript failed with 10 errors in 8 files; Expo Doctor reached 17/21 with SDK patch drift, two network/API checks and a `.expo` Git-state discrepancy. Phase 2A remains open.
- Added one shared `*.css` TypeScript declaration contract, typed Feedback navigation from the canonical route contract, fixed `ScreenCrashBoundary.resetKeys` at its shared declaration owner, and constrained authenticated More screen keys to the real route-map keys. Strict mode and the Phase 2A typecheck gate remain intact; no `any`, `@ts-ignore`, or validation removal was introduced.
- Aligned the Phase 2A SDK 57 patch line to `expo ~57.0.21` and `expo-router ~57.0.20`, including the matching Expo patch-level lock entries, without unrelated dependency upgrades. The AI environment could verify lock consistency only up to an offline uncached-package failure, so the full dependency-backed rerun remains pending in StackBlitz.
- Preserved the existing `.expo/` ignore rule unchanged because the source ZIP has no Git metadata; actual tracking must be checked in the GitHub-backed workspace. EAS linkage, credentials and iOS/Android development build + launch evidence remain untouched and pending.
- Updated Phase 2A status, parity, validation, risk, readiness, native-release and evidence ledgers. No Brain/domain, Firebase, billing, ads, consent, UI design, routing authority, native identity, EAS Update activation, or Phase 2B+ feature behavior changed.

## 2026-09-10 — Phase 2A native identity, variants, EAS build/signing foundation

- Accepted the current Expo-forward web checkpoint for migration sequencing and implemented master-plan Phase 2A repository ownership without starting later native provider/UX phases.
- Kept production iOS/Android identity at `app.fitmacros.app`; retained co-installable development (`app.fitmacros.app.dev`, `fitmacros-dev`) and preview (`app.fitmacros.app.preview`, `fitmacros-preview`) variants; started the native app-version line at `1.0.0` with local build/version seeds of `1`.
- Added `runtimeVersion: { policy: 'appVersion' }`, explicit development/preview/production update-channel policy, EAS remote app-version ownership, production auto-increment, EAS-managed remote signing credentials, and separate iOS Simulator profiles. EAS Update remains intentionally inactive in this phase; no `expo-updates` dependency/update URL was added.
- Hardened clean-CNG validation so development/preview/production variants can be generated and checked without committing root `ios/`/`android/`; added Phase 2A source/config validation and a truthful evidence ledger separating repository implementation from Apple/Google/EAS account and actual native build/launch evidence.
- Added signing-secret exclusions for local credential material and replaced stale Capacitor-era native-release instructions with Expo/CNG/EAS guidance. No Brain, Firebase schema/rules/Functions, billing, ads, consent, web UI, route behavior, native auth providers, RevenueCat, camera, notifications, or AdMob behavior changed.

## 2026-09-10 — Login entry restoration loader removal

- Removed the unnecessary full-screen auth-route loader shown on initial `/login` entry while Firebase restores session state. The login surface is safe public UI and now renders immediately during restoration; protected and onboarding routes remain guarded behind their existing restoration boundary.
- Preserved the non-sensitive `fitmacros.auth.sessionHint` pre-hydration behavior, so a browser already known to be authenticated still hides the public/auth surface while Firebase confirms the authoritative session and redirects to the protected app.
- Provider handoff behavior remains unchanged: Google/Facebook/email progress continues to be owned by the login controls and authenticated startup flow rather than a separate auth-route spinner.
- Added deterministic session-model coverage and Phase 1H source guards for the no-initial-login-loader contract. No Brain/Firebase schema/billing/ads/consent/navigation/layout/theme or Phase 2 native-provider behavior changed.

## 2026-09-10 — Expo protected-route Metro resolution build fix

- Fixed the forward Expo production build failure where non-web protected/onboarding route files imported `AuthenticatedFeatureRouteScreen` but only a `.native.tsx` runtime implementation remained after the Expo-only cleanup. Metro web therefore could not resolve the extensionless import while constructing the Expo Router route context.
- Promoted the browser-free React Native protected compile surface to the universal runtime module `AuthenticatedFeatureRouteScreen.tsx`; native routes still use the same React Native implementation, while `.web.tsx` route files continue to own the real web feature presentation.
- Removed the now-obsolete declaration-only `AuthenticatedFeatureRouteScreen.d.ts` and updated routing/Phase 1I/1J/1L validators plus durable architecture docs to guard against another declaration-without-runtime-module regression.
- No product behavior, Brain/Firebase/billing/ads/consent logic, public theme, authenticated UI styling, route URL, or provider semantics changed.

## 2026-09-10 — Expo-only forward application ownership completion

- Made Expo Router the sole forward application router and Expo the normal `dev` / `build` / `preview` / Vercel web owner.
- Replaced the transitional protected web `AuthenticatedFeatureRuntime` → `AuthenticatedShell` → `AppShell` ownership with direct Expo protected route entries under `AuthenticatedSessionRuntime.web.tsx` and `AuthenticatedWebShell.web.tsx`.
- Centralized canonical protected navigation in `ExpoProtectedNavigationProvider.web.tsx`; removed the legacy bidirectional route synchronization and active-tab fallback from forward navigation.
- Added shared authenticated web geometry ownership used by More, ActionMenu, CustomRangeModal and ValueInfoPopover so overlays no longer independently guess app bounds.
- Added a non-sensitive web auth-session presentation hint so a known authenticated browser does not visibly present the public landing/login surface while Firebase restores the authoritative session.
- Retired forward Vite/Capacitor application ownership, including `src/legacy-app`, `src/main.jsx`, root `index.html`, `vite.config.js`, `capacitor.config.json`, old AppShell/runtime bridge files, local legacy Vercel rollback config, old Vite public prerender script and direct retired runtime dependencies.
- Preserved rollback through the separately frozen `fitmacros-phase1-legacy-rollback-2026-09-09.zip`, which the user successfully built in StackBlitz.
- Modernized Expo/PWA/SEO/ads/release validators so current checks validate the forward architecture rather than requiring retired Vite/Capacitor owners; service-worker build-asset handling is now Expo-only (`/_expo/static/`).
- Phase 1 remains open: protected feature bodies still require shared RN/RNW presentation migration, native protected routes need real feature parity, and stable-production plus actual iOS/Android compile/launch evidence remain pending.

## 2026-09-10 — Phase 1 protected navigation perceived-speed and bottom-nav cleanup
- Kept the full-screen protected bootstrap loader as a one-time startup surface for a newly authenticated user object, but stopped normal sibling protected navigation from re-displaying that loader after the session has already completed its first bootstrap. Route changes now keep app chrome mounted and let existing screen readiness/skeleton behavior cover only genuinely unresolved first-load content.
- Removed the artificial 140 ms minimum initial-screen skeleton hold. If a route's lazy module/data is already ready, the screen renders immediately; if it is genuinely unresolved, the existing content-local skeleton remains until readiness is satisfied and does not return for later section refreshes.
- Removed the entire bottom-navigation fade system: the BottomNav scrim pseudo-element, ContentFrame mask, and their now-unused shared mask tokens are gone while real bottom-nav content clearance/safe-area spacing remains unchanged.
- Updated focused Phase 1I/PWA layout guards and durable redesign/mobile-spacing documentation so future sessions do not restore the removed navigation loader/fade behavior. No overlay/menu geometry, Brain/Firebase/billing/ads/consent, route authority, theme ownership, dependency, or Phase 2 native-provider work changed.

## 2026-09-10 — Phase 1 auth handoff and protected navigation authority correction
- Removed the extra Expo auth-route full-screen loader during an explicit provider handoff: `/login` now keeps its existing sign-in surface mounted until the shared session resolves, then the protected runtime owns the single real startup/bootstrap loader.
- Replaced the transitional bidirectional protected-route sync with one-way Expo Router → legacy-store mirroring. Added a shared protected-navigation bridge so BottomNav, TopNav, More/settings, Premium prompts, onboarding completion, Profile subscription, Admin and Wiki navigation invoke Expo Router directly in the forward Expo runtime while retaining the legacy store fallback outside Expo.
- Removed `routeHydrated` as a protected-runtime render blocker, preventing route synchronization itself from introducing a full-screen loader on sibling protected navigation.
- Updated Phase 1H/1I source validators and migration/readiness docs to enforce Expo Router as web navigation authority. No product redesign, Brain/Firebase/billing/ads/consent semantics, dependency versions, or native Phase 2 provider work changed.

## 2026-09-10 — Public theme ownership clarification
- Corrected the public theme architecture so it is an independent public-page theme, not a nested authenticated `dark` theme. `PublicSiteChrome.web.tsx` now declares only `data-public-theme="default"` and loads a dedicated `publicTheme.web.css` palette. That palette is intentionally seeded from the currently approved authenticated dark appearance so there is no redesign today, but it no longer consumes authenticated `data-theme` or `data-accent` state and can diverge later during the public-site redesign. Authenticated light/dark/system and accent configuration remains unchanged.

## 2026-09-09 — Expo web auth/theme regression correction
- Corrected four regressions exposed after the first public theme boundary went live, without redesigning the site or advancing unrelated migration scope. The public chrome now re-resolves derived typography/form/button color aliases inside its own public theme scope so Facebook/email login controls remain readable while public pages stay independent from authenticated theme preference. The shared fitmacros SVG mark now uses a React `useId()`-based gradient id so multiple/static-hydrated brand instances cannot lose their gradient paint. Expo web now restores the authenticated document `data-theme`/`data-theme-preference`/`data-accent` ownership that legacy `App.jsx` previously supplied, so protected legacy CSS receives the selected authenticated theme/accent again. The Expo auth session provider now clears the completed Google popup handoff after auth/profile bootstrap, matching the former legacy lifecycle and preventing `/login` from remaining indefinitely in the startup loader until refresh. Added focused source guards. No Firebase schema/rules/Functions, Brain logic, billing, ads, consent, route contract, Vercel security header, dependency, or native-provider behavior changed.

## 2026-09-09 — Public page theme isolation
- Added a separate public-page theme boundary so public marketing/auth web surfaces no longer follow the authenticated app theme preference. The initial public palette intentionally matches the approved authenticated dark appearance, but public theme ownership is separate and can be redesigned later without changing authenticated light/dark/system behavior. Added a Phase 1G source guard plus migration/readiness documentation for this separation. No Brain, Firebase, billing, ads, consent, route, dependency, native-provider, or authenticated-screen behavior changed.

## 2026-09-09 — Expo production blank-screen root-layout correction
- Added Expo Router `ScrollViewStyleReset` to `src/app/+html.tsx` so the static web shell uses the full-height React Native Web root contract (`html/body` full height and `#root` full-height flex ownership) required by Expo/React Navigation. This addresses the production symptom where crawler-visible static HTML and all assets were present but the browser rendered only the page background with no console error. Added a source validator guard and updated migration/cutover documentation. No product UI, Brain/domain logic, Firebase schema/rules/Functions, billing, ads, consent, routes, dependencies, or native provider behavior changed.

## 2026-09-09 — Expo production CSP script-element hydration correction

Chrome continued to block the Expo Router static hydration script even after the browser-reported SHA-256 hash was added to `script-src`; DevTools identified the blocked resource specifically as `script-src-elem`. The active Expo Vercel CSP now defines an explicit `script-src-elem` policy that allows inline script elements required by Expo static hydration while retaining the existing trusted external script allowlist. `script-src-attr 'none'` explicitly keeps inline event-handler attributes blocked, so the compatibility change is narrower than adding `unsafe-inline` to the general `script-src` policy. The observed bootstrap hash remains in `script-src` as a fallback. No product logic, Brain, Firebase, billing, ads, consent, routing, dependencies, or native-provider behavior changed.

## 2026-09-09 — Expo production CSP hydration bootstrap fix

Fixed the production Expo/RNW blank-screen cutover issue without weakening the app-wide script policy to `unsafe-inline`. Chrome showed the Expo static-router inline hydration bootstrap being blocked by the active Vercel Content Security Policy. The active Expo Vercel configs now allow only that exact inline bootstrap via its browser-reported SHA-256 CSP hash. The legacy Vite rollback config remains byte-identical. Production-readiness validation now guards this required Expo CSP allowance. No product logic, Brain, Firebase, billing, ads, consent, routing, dependency, or native-provider behavior changed.

## 2026-09-09 — Expo cutover full-suite test reconciliation

Reviewed the pre-cutover full Vitest run (257/262 files and 1379/1381 tests already passing) and corrected only five stale test-harness assumptions exposed by the web platform-adapter migration: three mocks now expose the current auth/AdSense/Paddle adapter module shapes, the universal Brain/domain boundary test now scopes itself to the actual Brain/domain/state compatibility layers instead of intentionally platform-resolving auth providers, and the Google auth hosting test now validates the active Expo clean-route config while separately preserving the legacy SPA rollback contract. No production product logic, Brain behavior, Firebase behavior, billing/ads semantics, dependencies, or environment values changed.

## 2026-09-09 — Expo production cutover build hardening

Decoupled the Expo production build from legacy Vite/Vercel rewrite assertions. `web:build` now runs public-content validation in deployment-neutral build mode, while deployment-specific Vercel checks remain available explicitly through `content:deployment:validate` and the Phase 1M/release validators. This prevents stale legacy `.html`/SPA rewrite expectations from blocking a correct Expo static export. No product logic, Firebase behavior, Brain logic, dependency versions, or environment values changed.

## 2026-09-09 — Phase 1M Expo production cutover correction

Recorded explicit user approval to switch `fitmacros.app` to the Expo/React Native Web pipeline. The first Vercel production attempt failed before Expo export because `validate-public-content.mjs` still required legacy Vite `.html` rewrites and the SPA fallback. Corrected the deployment-aware validators instead of restoring obsolete rewrites; made `vercel.json` the reviewed Expo `npm run web:build` → `dist` production configuration; preserved the exact prior config as `vercel.legacy.json`; added a build-time allowlisted VITE→EXPO_PUBLIC bridge for existing client-safe Vercel variables; simplified auth/protected live smoke semantics; updated production public-content validation for Expo static HTML; and reconciled Phase 1M/release/dev-rule evidence. No product UI, Brain, Firebase schema/rules/Functions, billing/ads/consent semantics, dependency versions, lockfile, `app.config.ts`, `eas.json`, or native provider behavior changed. Live production verification and stability observation remain pending; legacy retirement remains blocked.

## 2026-09-08 — Phase 1L accepted + Phase 1M pre-cutover readiness implementation

Recorded the user's explicit Phase 1L acceptance and implemented the controlling Phase 1M pre-cutover control plane without promoting production. Added a machine-readable ledger covering all 48 current static/article routes and 18 production integration contracts, a separate cutover-evidence ledger, a small dependency-free Phase 1M readiness guard, deterministic focused Phase 1M regression command, production-like Vercel preview smoke helper, exact-byte no-side-effect Vercel promotion/rollback rehearsal, active web/PWA cutover checklist and blocked legacy-retirement manifest. Reconciled release/migration/dev-rule documentation so Phase 1M is active while production `vercel.json`, Vite bootstrap and Capacitor remain intentionally recoverable. Actual production promotion still requires completed preview/runtime/native hard-exit evidence plus separate explicit user approval; Vite/Capacitor retirement remains blocked until stable post-cutover verification. No product logic, Brain, Firebase schema/rules/Functions behavior, billing/ads/consent semantics, dependency versions, lockfile, Expo/EAS config or active production Vercel configuration changed.

## 2026-09-08 — Phase 1L continuous native compile gate
- Accepted the delivered Phase 1K release-pipeline checkpoint by explicit user instruction and advanced the controlling migration sequence to Phase 1L without starting Phase 1M.
- Added a deliberately lightweight Phase 1L source/evidence validator; normal `validate`/`ci:validate` now use that architecture guard plus TypeScript rather than replaying historical phase suites or native/web release work.
- Added isolated CNG development compile helpers for iOS Debug simulator and Android Debug builds plus iOS/Android development-app route-open helpers for the representative `/today` protected-route smoke. Generated native roots remain temporary/ignored and no native provider or product UI behavior was changed.
- Added a structured Phase 1L native evidence ledger that keeps source audit, Expo Doctor, CNG generation, iOS compile, Android compile, and iOS/Android route launch as separate truthful evidence states. Existing user-provided clean CNG prebuild evidence is recorded, while actual native compile/launch evidence remains pending a native-capable environment.
- Updated release planning and migration/release/wiki documentation so native compile work is requested only for meaningful dependency/config milestones and protected-route launch only for feature milestones. Validation remains simple: unavailable online/native tooling is recorded as environment evidence, while genuine compile/import/runtime failures remain blockers.
- No dependency versions, app/EAS identity, Firebase schema/rules/Functions, Brain formulas, billing/ads/consent behavior, route/product UI, production Vercel ownership, or Phase 2 native providers changed.

## 2026-09-08 — Phase 1K Expo/Vercel release-pipeline migration
- Final reconciliation updated legacy Expo/Phase 1G foundation validators to recognize the Phase 1K `npm run web:build` owner, moved the slower rendered public-marketing suite behind `migration:phase1g:test:extended`, and isolated Dashboard in the full extended Phase 1I runner so later milestone diagnostics do not recreate known Firestore test-process collisions.
- Normal validation remains intentionally small: deterministic phase-local contract tests plus the lightweight Phase 1K architecture/release smoke and one TypeScript check. Historical recursive/deferred wording in Phase 1E–1J documents is now explicitly marked as superseded by the accepted audited checkpoint.
- Accepted the latest Phase 1J repository checkpoint after the direct Phase 1E–1J code audit and accumulated evidence, then implemented the controlling Phase 1K release-pipeline scope without changing product behavior or starting the Phase 1M production cutover.
- Added one repo-owned linear Expo web build runner (`web:build` / `expo:web:build`) that validates source/assets once, exports static web output to `dist/`, stamps the service worker and validates the exported result without npm-within-npm orchestration.
- Made `vercel.expo-preview.json` the Expo migration deployment candidate with `npm run web:build`, `dist`, clean URLs, the Firebase auth-helper rewrite and preserved security/PWA/crawler headers. Active `vercel.json` and generic legacy `build` remain production Vite-owned until Phase 1M explicit promotion approval.
- Rebuilt release planning around Vercel, Firebase/Firestore, native validation/build, EAS Update candidacy, dependency install and no-deploy scopes; updated CNG handoff packaging to exclude generated root `ios`/`android` and transient output while preserving source/config/docs/env/.git when present.
- Simplified normal migration tests and release validation so they are focused, deterministic and proportional to touched scope. Broader Phase 1H/1I/1J behavior suites remain explicit `:extended` diagnostics. Repaired brittle Phase 1J test assumptions semantically without changing Paddle, AdSense, Turnstile, analytics or production runtime behavior.
- Added the Phase 1E–1J code-audit record, Phase 1K implementation ledger, updated release/development/wiki guidance, and retained Phase 1L native compile plus Phase 1M production cutover as separate later gates. No dependency versions, Firebase schema/rules/Functions, Brain formulas, billing/ads/consent semantics, route/product UI or native providers changed.

## 2026-09-08 — Phase 1I test-harness isolation + final validator de-nesting
- Real StackBlitz evidence confirmed Phase 1H focused tests at 9/9 files / 71/71 tests. The next Phase 1I run executed 57 tests successfully but four suites failed before test execution because of test-harness drift: Admin's Firebase-auth mock lacked the already-existing `getPendingEmailLinkEmail` export, Premium's Paddle mock lacked the current billing-adapter exports, and the single-fork Phase 1I process reinitialized the real Firestore client across Onboarding/History suites.
- Updated only the affected test fixtures and Phase 1I test orchestration: current adapter exports are mocked inertly, while Onboarding and History each run in a fresh Vitest process. No production auth, Firebase, billing, feature or routing behavior changed.
- Replaced the remaining nested npm source-audit tree with one direct Node-owned linear source validator and made `migration:phase1j:validate` a single Node-owned final runner. Each unique source gate, phase test set, TypeScript, native prebuild, Expo export, static public-content check and PWA check runs once; the final export no longer recursively repeats source checks.
- Previously completed StackBlitz evidence is carried forward rather than invalidated by test-fixture or shell-orchestration defects. Phase 1K remains untouched.

## 2026-09-08 — Phase 1E–1J validation-harness recalibration
- Replaced recursive Phase 1F→1J validation chaining with phase-local gates and one linear `migration:phase1j:validate` acceptance run so already-proven phases, TypeScript, Expo export and native prebuild are not repeatedly executed. The final gate still runs all Phase 1E–1J focused suites, one C–J source audit, one strict typecheck, one native prebuild validation, one Expo static export, the Phase 1G crawler-visible-content check and full PWA validation.
- Corrected the Phase 1G exported-content validator to inspect meaningful visible text inside the exported `<main>` region instead of requiring exact contiguous marketing copy. This preserves the master-plan requirement that crawlers receive real static page content while allowing headings such as `Let’s connect` to be split across semantic/styled elements without a false failure.
- Repaired the two stale Phase 1H Vitest Firebase-auth mocks by adding the already-existing `getPendingEmailLinkEmail` contract required by `AuthService.web`; no production auth behavior changed.
- Phase 1C–1J aggregate source validation passes after this recalibration. Dependency-backed Phase 1G–1J closure still requires the new linear StackBlitz gate; Phase 1K remains untouched.

## 2026-09-08 — Expo static noindex ownership hardening
- Real `npm run expo:web:build` now completes Expo bundling/static export, emits `dist/`, and stamps the service worker; the remaining gate failed only because `/login` plus 11 protected canonical HTML files lacked their required robots directives while auth state was still restoring during static render.
- Moved auth/protected/onboarding route SEO ownership above `AuthRouteBoundary` so crawler-protection metadata is emitted even when runtime auth restoration returns the loading shell; removed duplicate gated SEO ownership from login/protected feature runtime and evolved Phase 1F/1H/1I source guards accordingly.
- No auth routing/session semantics, feature UX, Firebase, Brain, billing, ads/consent, dependencies, native-provider activation, or Phase 1K build/release ownership changed. Formal Phase 1F–1J acceptance remains pending a real `npm run expo:web:build` rerun followed by `npm run migration:phase1j:validate`.

## 2026-09-08 — Expo static-render client-environment bridge corrective hardening
The next real Workflow 1 `npm run expo:web:build` advanced beyond the prior public-folder copy failure: the recursive public-asset probe passed, Expo Router bundled 2,345 modules, and static rendering then failed because `src/lib/config/runtimeConfig.js` received an undefined Vite `import.meta.env` and dereferenced `VITE_APP_ENV`. This exposed a latent Phase 1D requirement-5 integration gap: the VITE→EXPO_PUBLIC mapping existed, but migrated Phase 1H–1J web/runtime owners still read Vite environment state directly. Activated `src/runtime/config/clientEnvironment.ts` as the dual-runtime client environment owner, added synchronized `EXPO_PUBLIC_*` aliases for every existing client-safe VITE value in `.env` and `.env.development`, routed runtime config/Firebase/Paddle/Turnstile/AdSense/QA/network/PWA/RevenueCat/admin reads through that boundary, and added source guards preventing direct `import.meta` environment access outside the boundary. The public-copy issue is no longer the current blocker. `migration:phase1c-j:source:validate` and an isolated Node fallback smoke that simulates missing Vite `import.meta.env` both pass. Dependency-backed Expo export still requires rerun in the user's installed Workflow 1 environment; no Phase 1F–1J formal pass is claimed here. No Brain/domain formulas, Firebase schema/rules/Functions, auth semantics, billing IDs/entitlement behavior, ads/consent policy, route/feature UX, dependency versions, production ownership or Phase 1K work changed.

## 2026-09-08 — Phase 1C–1J source re-audit + Expo public-copy diagnostic hardening
Re-audited the current repository against the controlling master-plan requirements from Phase 1C through Phase 1J before continuing formal validation. Phase 1C–1J source gates pass; the accepted Phase 1C implementation remains intact, but its old source validator incorrectly scanned every later `src/runtime/**` namespace and therefore treated the approved Phase 1H auth/session runtime's platform/store orchestration as Brain/domain leakage. Narrowed both stale Brain/runtime guards to the Phase 1C-owned Brain/domain/state runtime only. Added a validation-only recursive Node `fs.promises.cp()` probe to the Expo public-asset validator because the current Phase 1F export blocker is Expo's `public/food-icons/granola-bar.webp -> dist/food-icons/granola-bar.webp` ENOENT even though all 110 canonical food icons exist. Added `migration:phase1c-j:source:validate` as a compact current-source audit. Updated migration status/validation/parity/checkpoint/risk evidence to the real blocker. No Brain/domain formulas, Firebase/Firestore/Functions contracts, route semantics, feature UX, billing, ads/consent/analytics behavior, native provider activation, Expo production deployment ownership or Phase 1K work changed.

## 2026-09-07 — Deferred migration validation Expo-web/dependency corrective hardening
Home validation now fully passes Phase 1E and advances Phase 1F through source/routing checks, 2/2 files / 8/8 focused TypeScript tests and `tsc --noEmit`; the next real blocker was Expo static export rejecting Vite-only profile-avatar `*.svg?url` imports. Replaced those imports with the already-existing byte-identical `/avatars/*.svg` public assets, pinned the Expo SDK 57 companion pair `react-native-reanimated` 4.5.1 + `react-native-worklets` 0.10.1 to remove the recurring incompatible peer-resolution drift, and scoped `xcode@3.0.1` to CommonJS-capable `uuid` 11.1.1 through npm overrides. Added Phase 1I/1J source guards for the asset/dependency contracts; no avatar IDs/visuals, product behavior, Brain, Firebase, billing, ads, consent, routing semantics, provider behavior or production ownership changed. Phase 1F–1J formal validation remains pending one corrected chained rerun.
## 2026-09-07 — Deferred migration validation test-discovery corrective hardening
After the TypeScript corrective pass allowed Phase 1E to validate cleanly, the chained Phase 1J gate reached Phase 1F focused tests and exposed a separate validation-harness defect: `vite.config.js` only discovered `.test.js/.jsx`, while Phase 1F and later migration gates intentionally added `.test.ts/.tsx` files. Vitest therefore reported `No test files found` even though the requested Phase 1F test files existed. Expanded the canonical Vitest include patterns to `.js/.jsx/.ts/.tsx` and strengthened the Phase 1F source validator so TypeScript migration-test discovery cannot silently regress. No product/runtime behavior, dependencies, Brain, Firebase, billing, ads, consent, routing semantics, native providers or production ownership changed. Formal Phase 1F–1J validation remains pending rerun from this corrected repository.
## 2026-09-07 — Deferred Phase 1E–1J validation TypeScript corrective hardening
The first home dependency-backed validation confirmed Phase 1E source checks and 8/8 focused tests, then exposed 60 strict TypeScript errors across 15 migration files; later Phase 1F–1J commands all stopped at that same chained Phase 1E typecheck and are not recorded as separate failures. Added behavior-preserving migration typing hardening for platform wrapper children, React Native 0.86 StyleSheet/accessibility contracts, the approved 24px page-spacing semantic, canonical system-background usage, stable legacy JavaScript public/auth/UI declaration shims, protected route-map indexing, native auth implementation narrowing and public article section compatibility; removed only an obsolete empty CenteredLoader message prop. Phase 1J source validation and all chained source regressions pass in the AI environment. No Brain/Firebase/Firestore/Functions/billing/ads/consent/provider semantics, dependencies, production ownership or native provider activation changed. Formal Phase 1E–1J dependency-backed acceptance remains pending rerun.
## 2026-09-07 — Phase 1I sequencing acceptance + Phase 1J web-only integrations candidate
Recorded the user's explicit acceptance of Phase 1I for migration sequencing while preserving its deferred dependency-backed/native evidence, then implemented all six master-plan Phase 1J web-integration requirements from the exact `fitmacros-p1i.zip` baseline. Paddle checkout/portal now stays behind `BillingService.web`; AdSense provider/runtime methods flow through `AdsService.web` plus web/native AdPlacement separation; Cloudflare Turnstile is isolated behind a web bot-protection adapter and Expo `/contact` reuses the current provider-backed Contact form; GA4 starts explicitly through the consent-aware `AnalyticsService.web` initializer; browser Sentry is isolated behind `ObservabilityService.web` with a provider-neutral shared sink; and one `webIntegrationRuntime.web` composes browser providers for both Expo web and the still-live Vite bootstrap. Existing price IDs, entitlement sync, ADS/Premium/consent gates, Functions submission contracts, event definitions and runtime environment/version identity remain unchanged. Native/universal paths remain browser-provider-free. Phase 1K is not started. AI Phase 1J source/adapters/integration validation passes; dependency-backed `npm run migration:phase1j:validate` remains deferred until the requested validation step.
## 2026-09-07 — Phase 1H sequencing acceptance + Phase 1I protected-feature migration candidate

Recorded the user's explicit acceptance of Phase 1H for migration sequencing while preserving its deferred formal gate, then implemented all ten master-plan Phase 1I protected-feature groups from the exact `fitmacros-p1h.zip` baseline. Expo web onboarding/protected routes now enter one persistent `.web` authenticated runtime that reuses the exact current `AuthenticatedShell`/`AppShell` and existing feature owners for Onboarding/Profile, Today, History, Quick Log, Meals/auto-log, Insights/Projection, Premium/Paddle, Notifications/More/account lifecycle, assisted-entry scanners and Admin/Wiki; canonical tab/More-context routing remains reused and `/more` is not invented. The shared session provider now follows the live profile-store snapshot after onboarding saves. Native route entries are browser-free React Native compile surfaces and deliberately do not import the legacy web runtime or claim native feature parity/build success. Added Phase 1I registry/navigation tests, source/formal validation gates, persistent web layouts and durable migration evidence. No Brain formulas, Firebase/Firestore/Functions contracts, billing/ads/consent semantics, dependencies, production Vercel ownership or generated native roots changed. AI source/integration/PWA/syntax validation passes; dependency-backed web validation plus actual iOS/Android compile/launch evidence remain pending before formal Phase 1I acceptance.

## 2026-09-07 — Phase 1G sequencing acceptance + Phase 1H authentication/session candidate

Recorded the user's explicit acceptance of Phase 1G for migration sequencing while keeping its dependency-backed formal gate deferred, then implemented the master-plan Phase 1H auth/session boundary from the delivered `fitmacros-p1g.zip`. Preserved the same Firebase users/UIDs and exact current web Google, Facebook and email magic-link mechanics by routing the tested `authStore` through `AuthService.web`; added a provider-neutral `src/runtime/auth/**` session/onboarding model with web/native providers and one route gate for auth/onboarding/protected groups; migrated Expo `/login` through a universal auth surface that reuses the existing web `LoginScreen` and renders a native primitive shell without activating RNFirebase; restored current public-header `Sign In`/`Open app` behavior; centralized the existing text-free startup-loader/onboarding bootstrap semantics; and added a dedicated Phase 1H source/test/formal gate. Actual onboarding/protected feature screens remain Phase 1I placeholders, native Google/Apple/deep-link provider completion remains Phase 2, and no Firebase/Firestore/Functions, Brain, billing, ads, consent, analytics, dependency, generated-native-root or production Vercel behavior changed. AI `npm run migration:phase1h:source:validate` passes; `npm run migration:phase1h:validate` remains the dependency-backed formal gate and intentionally settles deferred Phase 1E/1F/1G gates first.

## 2026-09-07 — Phase 1G public website, SEO and PWA migration candidate

After the user explicitly authorized Phase 1G following review of the complete Phase 1F delivery, migrated the Expo `(public)` route group from routing placeholders to real static-web public presentation while preserving the still-live React/Vite site as the production/reference implementation. Added one shared web public renderer/chrome that reuses the approved public content owners, navigation configuration, existing CSS/token classes and 16-article registry; added a browser-free native fallback instead of forcing DOM marketing UI into native; preserved route-scoped SEO, article static params, root public/PWA assets, Vercel preview security/noindex headers and Firebase auth-helper rewrite; and strengthened the service-worker/static-export validation contract for Expo `/_expo/static/`, network-only provider paths, bounded/content-type-safe caching, explicit worker activation and controlled offline fallback. Existing route/foundation validators were evolved to allow only this authorized public migration while continuing to block auth/onboarding/protected feature migration and provider leakage. Contact Turnstile/submission, auth-aware public chrome, consent controls, Paddle/AdSense/analytics provider runtime and production cutover remain in their later controlling phases. AI source/integration validation passes for 17 static public routes + 16 article slugs; `npm run migration:phase1g:validate` remains the dependency-backed formal gate and intentionally settles the deferred Phase 1E/1F gates first. No Brain/domain, Firebase/Firestore/Functions, billing/ads/consent semantics, dependencies, generated native roots or production Vercel ownership changed.

## 2026-09-07 — Phase 1E sequencing acceptance + Phase 1F Expo Router/web route architecture candidate

Recorded the user's explicit decision to treat the implemented Phase 1E universal design system/UI primitives as accepted for migration sequencing while keeping `npm run migration:phase1e:validate` deferred, then implemented the controlling Phase 1F route architecture from the delivered `fitmacros-p1e.zip`. Added a typed universal route/indexing contract for 32 static runtime paths plus the dynamic `/articles/[slug]` shape, a platform-neutral deep-link pathname intent resolver, focused route/deep-link tests, and a Phase 1F source/formal validation gate that cross-checks the still-live legacy route surface, noindex policy, article static params, global web-head safety and web/native shell separation. Existing Expo route files remain placeholders; `/more` was not invented; public page/auth/protected feature migration, Brain/data/Firebase behavior, provider activation, Vercel production ownership, native CNG output and dependencies were not changed. AI `migration:phase1f:source:validate` passed with 32 static paths + 16 article slugs and the existing Expo routing validator; the formal `migration:phase1f:validate` remains deferred and intentionally runs the Phase 1E gate first.

## 2026-09-07 — Phase 1D accepted + Phase 1E universal design-system candidate

Reconciled the post-handoff Workflow 1 Phase 1D acceptance after `npm run migration:phase1d:validate` passed source/adapter validation, 8/8 focused files / 30/30 tests and TypeScript. Implemented the controlling Phase 1E presentation foundation without moving production screens: typed universal tokens/theme model migrated from approved legacy CSS roles; universal Pressable/Text/Button/Card/Input/Select/feedback/loading/icon/badge/row/section/toast/overlay primitives; semantic web Select vs React Native picker behavior; shared ComposerContent plus web/native ComposerShells; accessibility/touch-target defaults; and a dedicated source/test/type/web-safety acceptance gate. Legacy `src/components/ui/**`, CSS tokens, BottomComposer, React/Vite production ownership, Brain/domain/data/backend behavior and route/feature consumers remain unchanged. AI source validation and a 29-file TypeScript syntax transpile passed; dependency-backed `npm run migration:phase1e:validate` remains the single Workflow 1 acceptance command before any Phase 1F authorization.

## 2026-09-07 — Phase 1C accepted + Phase 1D data/Firebase/environment candidate

Recorded the Workflow 1 Phase 1C gate as accepted after 56/56 test files, 404/404 tests and `tsc --noEmit`, then implemented the controlling Phase 1D abstraction in the same larger checkpoint: provider-neutral auth/data contracts, shared Firestore-path and Functions-endpoint catalogs, current Firebase JS web delegation with emulator/security ownership preserved, browser-free fail-closed RNFirebase-target native compile shells, and explicit client-safe VITE→EXPO_PUBLIC environment mapping with server-only Functions configuration kept separate. Added focused Phase 1D source/import/regression/typecheck gates and reconciled migration/architecture/Brain docs. No Firebase schema/rules/index/Functions behavior, Brain formula, billing behavior, UI/feature consumer, dependency version, Vercel production ownership, or live native provider flow changed; formal Phase 1D dependency-backed validation remains the acceptance gate before Phase 1E.

## 2026-09-07 — Phase 1B CNG ownership transfer and closure

Accepted the user's explicit backup-based recovery exception for master-plan Phase 1B item 4, removed the legacy committed `ios/` and `android/` roots from the migration repository, kept generated native roots ignored under Expo CNG, and updated the Phase 1B validator/docs/agent safety rules so no Git tag/branch recovery exercise is required for this completed checkpoint. Phase 1B is now accepted and Phase 1C Brain/domain contracts are next; no Brain formulas, product features, Firebase behavior, billing, dependency versions, Vercel production ownership, EAS/native compile claims, or production cutover changed. Also aligned the baseline cleanup validator with the previously approved canonical development-workflows document and archived older changelog sections to satisfy the existing active-changelog hygiene limit without deleting history.

## 2026-09-07 — Canonical development workflows and StackBlitz sync helpers

Added `docs/dev-rule/development-workflows.md` as the single Workflow 1/2/3 authority, made Workflow 1 the normal AI → full-repo ZIP → StackBlitz review/commit/push → GitHub/Vercel path, kept Workflow 2 equivalent with Mac/native tooling available, and limited Workflow 3 to explicitly selected direct local-agent work. Added non-destructive `stackblitz:sync-status` and explicit destructive `stackblitz:hard-sync` (`origin/main` wins, no `git restore`), then aligned AGENTS/docs/relevant skills by reference without changing product behavior, migration phase definitions, Firebase/native ownership, Brain/domain logic, billing, or dependency versions.

## 2026-09-06 — Phase 1B Git recovery helper reconciliation

Corrected the Phase 1B recovery helpers to use the already-approved exact Phase 1A baseline commit `8b51ec5465b22f3d07060d04f37852649a5cdcd8` recorded by the exact-baseline validation instead of rescanning Git history with a second hard-coded blob-fingerprint set. `migration:phase1b:git:find-baseline` now resolves that exact commit and checks legacy/migration markers directly. `migration:phase1b:git:verify` now requires the immutable `pre-rn-migration-2026-09-03` tag and `legacy/react-vite-production` branch to point to that exact commit, verifies the active `migration/react-native-universal` branch is synchronized to origin, and confirms both recovery refs are preserved remotely before native ownership transfer. No native roots, application code, dependencies, Firebase behavior, Brain/domain logic, or later migration phases were changed.

## 2026-09-05 — Phase 1A item 4 waiver and Phase 1B activation
- Recorded the user's explicit decision to waive the remaining Phase 1A item 4 authenticated/mobile runtime screenshots and proceed with the migration; the 20-state capture matrix remains preserved and incomplete rather than being relabeled as passed.
- Added machine-readable `phase1a-item4-waiver.json` evidence and updated the formal Phase 1A validator so closure is truthful under the explicit waiver without fabricating screenshot hashes/files.
- Marked Phase 1A closed and Phase 1B active in migration status/checkpoint/validation documentation. Phase 1B item 4 Git recovery and guarded CNG/native ownership transfer remains the next blocker; Phase 1C remains unauthorized until Phase 1B acceptance.
- No application UI, Brain/domain logic, Firebase behavior, billing, dependencies, native project contents, Expo CNG output, or production deployment behavior changed.

## 2026-09-05 — Phase 1A item 4 authenticated visual-capture preparation

Added a dependency-free Chrome/Chromium guided capture helper and a machine-readable 20-state runtime visual manifest covering the approved 390×844, 430×932, 768×1024 and 1440×900 reference viewports. Formal `migration:phase1a:validate` now fails until authenticated/mobile PNGs are present and hash-verified, while `migration:phase1a:source:validate` preserves a truthful source/evidence check during the pending external capture. Recorded the approved manual-target onboarding exception because the current legacy `OnboardingFlowScreen` has no such branch, and corrected stale high-level docs that still said Phase 1A was closed. No product UI, Brain/domain, Firebase, Functions, billing, ads, native ownership, dependencies, or existing public screenshot evidence changed.

## 2026-09-05 — Phase 1A documentation reconciliation

Recorded exact-baseline validation at `8b51ec5465b22f3d07060d04f37852649a5cdcd8`, with command provenance and explained failures preserved. Marked item 2 satisfied under the original plan's no-unexplained-failures requirement; retained item 4 as incomplete and corrected premature Phase 1A closure/next-action records. No baseline rerun, application/dependency/native/Git-ref change, Phase 1B ownership transfer or Phase 1C work.

## 2026-09-04 — Real master-plan Phase 1B Expo universal foundation candidate — Implemented the controlling nine-item Phase 1B repository work without reclassifying later phases: preserved stable Expo SDK 57/TypeScript/Router/Metro/static-web foundations, added development/preview/production install identities, pinned Node 22.23.1 in .nvmrc/EAS/tooling, strengthened Expo/CNG/platform-boundary validation, and added Git baseline locator/verifier plus fail-closed native-ownership transfer guards. Items 1–3 and 5–9 are repository-complete; item 4 remains intentionally blocked until the immutable pre-migration tag and migration branch are verified/pushed before tracked legacy ios/android are removed. No product feature, Firebase/backend, Brain formula, production Vercel, billing, ads, consent, or provider migration was performed. StackBlitz Git compatibility was then hardened twice: first to remove unsupported `git rev-list`/`git show`/`git ls-remote`, then again after the WebContainer Git shim rejected `git log --format`; the helpers now use plain `git log`, positional `git rev-parse`, direct `.git/HEAD` reading, plain `git remote`/`git fetch`, and plain `git status`, while native ownership transfer remains fail-closed.
## 2026-09-04 — React Native migration Phase 1A closure + master-plan phase reconciliation — Re-audited the repository against the controlling PDF after discovering that historical internal labels 1B.1–1B.6 had crossed later master-plan phase boundaries; pinned the immutable pre-migration archive and critical fingerprints, materialized all 31 Brain/domain golden expected contracts, captured six checksum-pinned public/static visual references across mobile/tablet/desktop widths, added a Phase 1A closure validator, and corrected migration governance so the next phase is the real nine-item Phase 1B while onboarding/Profile remains Phase 1I. Already-approved Expo/router/web/platform/Brain groundwork is preserved, no product/runtime/Firebase/native behavior changed, and Git recovery proof plus authenticated route screenshots remain explicit external safety gates rather than fabricated evidence.
## 2026-09-04 — React Native Phase 1B.5 corrective validation hardening — Reconciled the full StackBlitz validation results from the first 1B.5 candidate: aligned the `@ -> src` alias across Vite/Vitest and Expo/TypeScript, moved fixture-dependent Brain parity coverage into the engine-owned test layer without weakening the public-engine boundary, added type-only declarations for `.web/.native` modules, corrected the neutral shell type import and projection-wrapper typing, and strengthened validators. Canonical Brain production code, product behavior, Firebase, billing, ads, PWA semantics, native projects, and dependency versions remain unchanged; a clean dependency-backed rerun is still required before 1B.5 approval.
## 2026-09-04 — React Native universal migration Phase 1B.5 Brain/domain/runtime compatibility — Added a typed platform-neutral runtime over the unchanged canonical Brain/domain, extracted pure engine-output construction from the legacy Zustand selector into that runtime, added neutral state/domain public contracts plus 31-scenario parity/boundary guards, and made template usage-limit storage access browser-capability-safe without changing quota semantics. No product feature, Firebase/provider contract, Brain formula, production deployment, or native implementation was migrated; dependency-backed parity execution remains deferred in this AI environment.
## 2026-09-03 — React Native universal migration Phase 1B.4 platform service adapters — Added typed web/native provider boundaries for auth, Firebase repository access, billing, analytics, ads, consent, camera, local storage, links, haptics, and notifications; web adapters delegate to verified current owners, deferred native providers remain explicit pending without Capacitor/browser fallbacks, expo-linking backs the native link boundary, and no product feature/store/Brain/runtime behavior or production deployment was migrated.
## 2026-09-03 — React Native universal migration Phase 1B.3 web/PWA/SEO foundation — Configured Expo static web output, global +html PWA head, route metadata bridge, 16-article static params, web-only service-worker bootstrap with dual Vite/Expo asset handling, Expo web build/export validation, and a migration-only Vercel candidate config; production Vite/Capacitor/Firebase/features/providers remain unchanged, and dependency-backed Expo export validation remains deferred in the AI environment.
## 2026-09-03 — React Native universal migration Phase 1B.2 routing/shell foundation — Adopted the StackBlitz-generated Expo lockfile/package state with React Native 0.86.3, transferred the standard `src/app/` namespace to Expo Router, preserved the live Vite orchestration under `src/legacy-app/`, added public/auth/onboarding/protected route placeholders plus web/native shell boundaries, corrected Metro to ESM-safe `metro.config.cjs`, and added `.easignore` CNG protection for the committed Capacitor native projects. No product feature, Firebase/Brain/billing/ads/analytics/PWA behavior, production deployment, or native build was migrated.
## 2026-09-03 — React Native universal migration Phase 1B.1 Expo foundation — Added the Expo SDK 57 / React Native 0.86 / React Native Web / Expo Router / Metro / strict-TypeScript / expo-dev-client foundation, app.config.ts identity and EAS profile placeholders, an isolated two-file non-product Expo Router placeholder, and migration guardrails that preserve the live Vite/Capacitor app and prohibit CNG from overwriting its committed native projects. No product route, feature, Firebase contract, Brain logic, billing, ads, analytics, PWA/SEO behavior, or production deployment was migrated. Public-registry dependency/lockfile finalization is blocked by the current execution environment and remains an explicit Phase 1B.1 acceptance blocker; native compilation is also unclaimed/deferred.
## 2026-09-03 — React Native universal migration Phase 1A control baseline — Established `docs/migration/react-native/` with the machine-readable master plan, status/parity/ADR/risk/validation/checkpoint ledgers and future cutover/release controls; recorded the verified React/Vite/Capacitor/Firebase/PWA/billing/ads/analytics/Brain baseline; and added only the minimum development-rule migration precedence. Phase 1B was not started, no runtime/dependency/product behavior changed, and the current React/Vite/Capacitor implementation remains live/reference production until explicit cutover.
## 2026-09-02 — AdSense ads.txt crawler delivery hardening + ADS-0 baseline — Added explicit Vercel plain-text/revalidation/crawler headers for `/ads.txt`, strengthened AdSense validation so the authorized seller file cannot be blocked or served with the wrong response contract, documented the user-confirmed AdSense `Not found` state, and froze the newest unified-advertising ADS-0 audit/ADS-1 boundary; live ads remain disabled and no ad IDs, CMP/AdMob dependencies, billing, or native behavior changed.
## 2026-08-31 — StackBlitz lockfile stability hardening — Removed the redundant lockfile `packageManager` duplicate, kept `package.json#packageManager` as the npm 10.9.2 authority, and aligned readiness/docs so normal StackBlitz/npm startup does not dirty the lockfile; no application, Firebase, native, billing, nutrition, Brain, or advertising behavior changed.
## 2026-08-30 — Native runtime connectivity, keyboard, and dependency hardening
- Added `https://localhost` to the native-capable Firebase Function and observability origin allowlists so Capacitor Android v8 WebViews can complete protected bootstrap/API calls without falling into App Recovery. Paddle remains web-only.
- Strengthened native Phase 4/domain/deployment verification so the backend contract explicitly covers production web, iOS `capacitor://localhost`, and Android `https://localhost` origins.
- Corrected the shared Capacitor Keyboard bridge so `Keyboard.show()` is requested only on Android; iOS now relies on normal first-responder focus while retaining iOS resize/style/accessory-bar configuration and keyboard event listeners.
- Added focused keyboard-platform tests, removed the redundant `todayKey` hook dependency warning, and updated native hardening documentation/Wiki guidance.
- Patched the root development lockfile to compatible fixed releases for brace-expansion, js-yaml, nanoid, postcss, tar, and undici without changing `package.json` dependency ranges or introducing major upgrades. Firebase Functions dependencies were unchanged.
## 2026-08-30 — Post-LVC-7 repository cleanup and route-shell hardening
- Repaired all twelve known root test failures; separated homepage prerender output into `home.html` so protected routes keep the clean `index.html` SPA shell; removed repeated Vitest Firebase Auth/noPressEffect console noise; deleted two verified-unused source barrels; and hardened cleanup/package guardrails. Firebase rules, Functions, indexes, Storage rules, ads live state/slot IDs, billing, nutrition calculations, Brain decision logic, and native platform source/config were not intentionally changed; frontend deployment and native Capacitor sync are required, with no Firebase deploy.
## 2026-08-25 — AdSense Low Value Content Phase LVC-7 review submitted
- Closed LVC-6 with verified Search Console Domain ownership, successful 29-page sitemap processing, an indexed homepage, and representative live-inspection/indexing evidence across the hub, Methodology, cornerstone, Wave A, and Wave B content; confirmed AdSense Policy Center has no current issues and submitted a new review on 2026-08-25. AdSense now shows Review requested / Getting your site ready to show ads; live ads remain false, all slot IDs remain unset, public pages remain ad-free, and no further approval-chasing content/SEO changes should be made while review is pending.
## 2026-08-25 — AdSense Low Value Content Phase LVC-6 production/indexing gate started
- Started the operational LVC-6 gate from the completed LVC-5 16-guide/29-route repository, added a durable Vercel production/Search Console evidence checklist and focused priority-URL inspection set, and recorded that code should remain unchanged unless live verification exposes a concrete crawl/canonical/noindex/rendering defect. LVC-6 is not yet accepted: Vercel deployment, the real-domain crawler validator, Search Console live tests/sitemap evidence, and maturation evidence remain external/pending; Firebase is unchanged, native sync may remain deferred, live ads remain false, slot IDs remain unset, and AdSense resubmission remains blocked.
## 2026-08-25 — AdSense Low Value Content Phase LVC-5 technical content quality guardrails
- Added release-enforced public content validation for article metadata/dates/sections/sources/related links/canonical uniqueness/sitemap/static-route coverage, strengthened prerender checks for one canonical/JSON-LD/Article schema, semantic heading order, keyboard-focusable labeled internal links, and meaningful initial article HTML, plus a reusable post-deploy crawler validator for LVC-6. No article bodies, routes, Firebase, Brain, authenticated UI, native projects, public ads, or slot IDs changed; live ads remain false and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-4 Wave B and article discovery
- Added the four approved Wave B public guides, expanded the knowledge layer to 16 articles/29 intended indexable routes, introduced one shared four-pillar article taxonomy plus curated Start here and Decision guides paths, added Methodology-to-guide discovery, four explicit Vercel static rewrites, and LVC-4 route/content/prerender tests and validators. No thin category pages, public ads, slot IDs, Firebase, Brain, authenticated UI, or native project behavior changed; live ads remain false and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-3 Wave A knowledge expansion
- Added exactly six substantial Wave A public decision guides through the existing article/trust/SEO architecture: target quality vs execution, incomplete logging confidence, weight-trend interpretation, manual vs recommended targets, guarded observed TDEE, and historical target context; added two evidence references where needed, contextual links from all six cornerstone guides plus three semantic Features links, six explicit Vercel static rewrites, 12-article/25-route SEO/prerender validation, focused tests, and matching AdSense/Wiki documentation. LVC-4 was not started; no public ads, slot IDs, Firebase, Brain, authenticated UI, or native project behavior changed; live ads remain false and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-2 cornerstone guide upgrade
- Materially upgraded all six existing public guides with direct-answer introductions, concrete worked examples, decision frameworks, common mistakes, uncertainty/when-not-to-act sections, bounded fitmacros-specific reasoning, practical conclusions, and source-aware nutrition/physiology claims; corrected unsupported week-three, rigid phase-duration, and universal adherence-threshold language, added crawler-visible conclusions plus focused article/SEO guardrails, and updated AdSense status/Wiki docs. No new article URLs, public ads, slot IDs, Firebase, Brain, authenticated UI, or native project behavior changed; live ads remain false and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-1 trust foundation
- Added a shared public trust contract for all six articles with truthful fitmacros publisher/published/updated metadata, real source references, curated related reading, educational boundaries, and aligned Article schema dates; added a substantive canonical/prerendered `/methodology` page, About/Articles trust links, 19-route sitemap/static routing support, focused SEO/content-contract tests and validators, and matching AdSense status/Wiki documentation. The six article bodies remain for LVC-2; live ads stay false, slot IDs stay unset, authentication/Firebase/Brain/native projects are unchanged, and AdSense resubmission remains blocked until LVC-6.
## 2026-08-24 — AdSense Low Value Content Phase LVC-0 baseline freeze
- Froze the exact site-readiness repo/hash and current `Needs attention` / verified ownership / `Low value content` baseline; documented the 18-indexable-route/six-article state, user-confirmed Production AdSense env boundary with live ads false and five slot IDs intentionally unset, and a hard no-resubmission gate until LVC-6 production/crawl/Search Console evidence passes. Updated only AdSense docs, the Billing Wiki, and changelog; no Firebase, Brain, article content, SEO runtime, billing, authenticated UI, or native behavior changed.
## 2026-08-05 — AdSense site-readiness and public crawlability hardening
- Added crawler-readable prerendered HTML and explicit Vercel static routing for the homepage, public product pages, and all six original article routes; promoted article details into the canonical SEO manifest, 18-URL sitemap, semantic internal links, and Article/breadcrumb structured data.
- Added the static `google-adsense-account` ownership meta tag without loading the live AdSense runtime script, adding public ad placements, enabling Auto Ads, or weakening consent, premium/ad-free, host, preview, staging, WebContainer, and native-shell guards.
- Corrected public copy that could imply the web product was unfinished and expanded AdSense/SEO validators, route/structured-data/public-page tests, status docs, and the admin Wiki. No Firebase, Functions, Firestore, billing, nutrition, Brain, Projection, or native behavior changed.
## 2026-08-05 — Brain v2 Phase 7D corrective hardening passes 7D-R1–R5
- Separated terminal re-eligibility from rolling-window diagnostics with a material-evidence fingerprint; terminal strategies now ignore routine 30-day window movement and restart only after material target/program/evidence changes or cooldown expiry.
- Added account/range request-generation guards and corrected bounded deletion caching so stale coaching requests cannot overwrite current state and underfilled paginated ranges refetch without disturbing unrelated caches.
- Extended safe recovery to clear Brain memory, lifecycle, and target-review/setup progress while preserving auth/billing state, and preserved independent important warnings during shared strategy conflict suppression.
- Expanded the named Brain scenario catalog from 27 to 31 with focused lifecycle, planner, store, recovery, presentation, and telemetry coverage; updated Brain status, implementation docs, and the admin Wiki to keep release validation/deployment status explicit.
- No Firestore rule, Firebase Function, Storage rule, dependency, billing, ads, nutrition, Projection, native, or fitmacros.app production domain migration cleanup behavior changed in this corrective delta.
## 2026-07-27 — Brain v2 Phase 7D final strategy and data-window hardening
- Added one account-scoped, inclusive 30-day coaching-history window for active Brain strategy, durable memory, and observed-TDEE evaluation while keeping Insights custom reporting ranges analytical only.
- Made history caching range-aware by including user, limit, start day, and end day in request identity; preserved range context during pagination and limited mutations to caches containing the changed day.
- Persisted target provenance as `engine_recommended`, `user_override`, or `legacy_unspecified`; added Firestore validation and real target-review receipts for saved and retained target decisions.
- Closed strategy lifecycle gaps with same-day review completion, seven-day terminal cooldown, material-context/evidence re-eligibility, account cleanup, and advisory memory success criteria that do not block completion.
- Added a shared strategy/analysis conflict policy, privacy-safe Brain health telemetry, canonical-window architecture guards, target/store/provenance coverage, and expanded the named Brain catalog from 22 to 27 product scenarios.
- Preserved recommendation ownership and all no-auto-target guardrails. Firebase Functions, Storage rules, billing, ads, nutrition formulas, Projection calculations, and native platform projects were not changed.
## 2026-07-21 — Brain v2 Phase 7C shared Today and Insights strategy presentation
- Added one engine-owned strategy presentation adapter that translates the active Phase 7A/7B strategy into a shared focus title, immediate action, rationale, success criteria, lifecycle status, and review trigger.
- Integrated the adapter through the existing Today and Insights surface-presentation boundary, preserving all existing same-day guidance and range analysis while preventing duplicated strategy decisions or wording inside screens.
- Kept target adjustments review-only, preserved manual-target protection, hid inactive and terminal strategies from the current-plan UI, and used trigger-based review wording because lifecycle continuity remains transient.
- Added focused presentation, surface integration, shared status-chip, Today, Insights, and architecture-boundary coverage. No strategy persistence, Firebase resource, Function, Projection behavior, target mutation, billing, ads, or native implementation changed.
## 2026-07-20 — Brain v2 Phase 7B strategy lifecycle and scenario regression
- Added an engine-owned lifecycle contract for strategy start, continuation, completion, hysteresis holds, replacement, invalidation, review anchoring, strategy age, evidence strengthening/weakening, and completion traceability.
- Added deterministic lifecycle rules that preserve the original review window, keep same-day and terminal-state reevaluation idempotent, prevent daily recommendation switching during a three-day minimum hold window, and immediately replace stale strategy context after active-target or program-phase changes.
- Added completion evaluation for calendar windows, complete logging days, logging coverage, target review, and target setup review without treating a target change as user approval; target/program-phase invalidation takes precedence when completion and a context change occur together.
- Added one account-scoped transient Zustand snapshot so repeated core-engine runs can pass the previous strategy back into the pure lifecycle evaluator without adding Firestore, local-storage, or backend persistence.
- Added lifecycle contract, lifecycle scenario, store, selector, and engine integration tests. No Today/Insights UI, Projection behavior, Firebase resource, Function, billing, ads, native, nutrition formula, or target-application behavior changed.
## 2026-07-18 — Brain v2 Phase 7A strategy contract and planner foundation
- Added an engine-owned `brain_strategy_v1` contract under `src/core/engine/strategy/` with one primary objective, at most two supporting objectives, bounded actions, measurable success criteria, a review trigger, deterministic IDs, confidence, evidence traceability, and explicit safety guardrails.
- Added a pure deterministic planner that translates existing adaptive recommendations into multi-day review strategies without applying target changes, overriding manual targets, allowing memory to create a strategy by itself, or treating observed TDEE as independent authority.
- Added guarded memory-backed supporting objectives for recurring logging gaps, weekend drift, protein misses, fat crowding, calorie overshoot, and stable execution while preserving the recommendation-selected primary objective.
- Integrated the strategy additively into the core engine output, public engine boundary, empty contract, and store contract. No Today/Insights UI, Firestore schema, persistence, Projection behavior, billing, ads, or native behavior changed.
- Added focused strategy contract/planner tests and expanded the verified engine boundary to 34 test files / 263 tests.
- Added a verified Brain v2 audit report and roadmap documenting the current 8.6/10 maturity assessment and the remaining Phase 7B/7C, Projection, explainability, and QA work.
## 2026-07-18 — Phase 6C persisted-memory deployment recovery
- Reworked the persisted Brain-memory Firestore rule into a constant-cost owner-only checkpoint envelope: fixed `current` document ID, compatible top-level versions, non-empty fingerprint, bounded evidence metadata, timestamp validation, and a maximum of 12 opaque advisory patterns. The rule no longer indexes or evaluates each nested pattern, so one-pattern and twelve-pattern writes follow the same rule structure.
- Kept nested pattern safety at the existing engine/repository boundary: unsupported types are dropped, malformed values are bounded, fingerprints are verified, and `canTriggerTargetChangeAlone` is always forced to `false` before persisted memory can be consumed.
- Kept the fail-closed Firestore-only deployment workflow, exact Node 22 activation, standalone Firebase CLI boundary, and 42-test emulator gate. Firestore rules/indexes can be recovered without redeploying unchanged Functions.
- Removed the unused Firestore helper chain and the obsolete per-pattern rule validator/index checks. Updated deployment validation, Brain status, Wiki data-model documentation, and regression tests to match the final architecture.
- No Firebase Function source or dependency, Brain calculation, UI, billing, ads, native behavior, nutrition formula, target logic, or package dependency changed.
## 2026-07-17 — Firebase emulator Node-runtime correction
- Corrected the Phase 6C Firestore rules test workflow so `emulators:exec` invokes Vitest through the repository's absolute Node 22 binary instead of the standalone Firebase CLI's embedded Node 20 runtime.
- Added a repo-owned `run-firestore-rule-tests.sh` boundary with Node/version/install checks and explicit Firebase project selection.
- Preserved the standalone Firebase CLI deployment workflow and all Phase 6C Brain, Firestore rules, Functions, billing, ads, and native behavior. No Firebase Function source files changed.
- Corrected local handoff coverage so the root `package-lock.json` is included whenever the deployment-tooling patch is applied, keeping the pinned npm metadata aligned with production-readiness validation.
## 2026-07-17 — Firebase CLI deprecation-noise cleanup
- Replaced repeated `npx firebase-tools` execution with a repo-owned runner that requires the installed standalone Firebase CLI `15.24.0`.
- Added a repo-owned setup script using Firebase's official standalone installer for local and Cloud Shell environments.
- Routed Firestore emulator tests and Firebase deployment scripts through the same validated CLI boundary.
- Documented the remaining upstream `node-domexception` warning from the current peer-compatible Firebase Admin dependency chain instead of hiding it or forcing an unsafe override.
## 2026-07-16 — Brain v2 Phase 6C persisted durable memory
- Added a versioned, bounded Brain memory checkpoint at `users/{uid}/brain_memory/current`, with owner-only Firestore rules and emulator coverage.
- Added deterministic memory snapshot normalization, source fingerprinting, staleness decay, context-change downgrades, and reconciliation that keeps fresh computed evidence authoritative.
- Added a dedicated Firebase repository and Zustand store for passive loading, idempotent background saves, duplicate-write suppression, 15-minute write throttling, sign-out cleanup, and safe local recovery cleanup.
- Integrated persisted memory into the core engine through the existing store/selector boundary without moving Firebase access into the engine or allowing persisted memory to create recommendations or change targets.
- Updated Brain status and admin Wiki data-model/engine documentation. Account deletion already uses recursive user-document deletion, so the new subcollection is removed without a new Function implementation.
## 2026-07-16 — Brain v2 Phase 6B safe memory consumption
- Added an engine-owned memory guidance bridge that consumes only active, guidance-eligible computed memory and keeps all target-change safeguards intact.
- Allowed matching memory to modestly reprioritize existing Today and Insights candidates, attach deterministic evidence IDs, cap confidence when recurring logging gaps reduce trust, and suppress resolved recurring warnings.
- Allowed active fat-crowding memory to prefer the existing lean-recovery Today action family only when the current constrained macro state independently supports that action.
- Added memory evidence support to matching adaptive recommendations without changing recommendation type, priority, selected action, or target values.
- Added focused memory-guidance tests and expanded the named Brain scenario suite to 22 scenarios. No persistence, Firebase schema, new user-facing copy, Projection behavior, billing, ads, or native behavior changed.
## 2026-07-16 — Brain v2 Phase 6A computed durable memory foundation
- Added an engine-owned computed memory layer under `src/core/engine/memory/` for recurring risks, recurring strengths, confidence decay, contradiction handling, program-phase response, and guarded observed-TDEE context.
- Memory is deterministic, evidence-backed, recomputable from existing logs/targets/phases/outcomes, and explicitly non-persistent in this phase; it cannot independently change targets.
- Added active/emerging/resolved memory states so recent contradictory evidence can weaken or resolve older patterns instead of keeping them permanently active.
- Integrated memory additively into the core engine output, public engine exports, store contract, evidence model, and named Brain scenario suite without changing Today, Insights, Projection, recommendations, or user-facing copy.
- Added focused tests for isolated events, repeated weekend drift, logging gaps, protein misses/strengths, fat crowding, target-change confidence penalties, observed-TDEE memory guardrails, deterministic IDs, and no-persistence/no-auto-adjustment safety.
- Updated Brain and admin Wiki documentation. No Firebase schema, Firestore rules, persistence, billing, ads, native behavior, UI, strategy output, or Projection behavior changed.
## 2026-07-16 — Brain v2 Phase 5 observed TDEE foundation
- Added an engine-owned metabolism layer under `src/core/engine/metabolism/` that derives a guarded observed-TDEE estimate from reliable actual intake and distributed weight evidence.
- Kept formula TDEE authoritative, rejected implausible estimates, and added explicit confidence, data-quality, evidence-window, recommended-use, and no-auto-adjustment safety fields.
- Integrated metabolism additively into core engine output, store contracts, adaptive context, recommendation evidence, and the named Brain scenario suite without changing recommendation selection or user-facing UI.
- Added focused tests for insufficient windows/logging/weigh-ins, stable weight, loss/gain direction, target-change confidence reduction, noisy weights, plausibility rejection, deterministic evidence, and no target adjustment from low-confidence metabolism evidence.
- Updated Brain and admin Wiki documentation. No Firebase, persistence, billing, ads, native, Today copy, Insights copy, Projection behavior, durable memory, or strategy output changed.
## 2026-07-16 — Brain v2 Phase 4 Today surface decomposition
- Replaced the former 1,071-line Today surface implementation with a thin compatibility export and focused engine-owned modules for state, macro classification, action families, recurring-pattern suppression, template fit, candidate selection, copy, and final surface orchestration.
- Preserved the existing `analyzeTodaySurface()` API, recommendation ordering, card IDs, status labels, template scoring, and user-facing wording; deterministic parity was verified across 1,000 generated Today cases.
- Added focused module tests for Today state classification, action-family selection, recurring-pattern line suppression, and template-fit guardrails while keeping the Phase 3 scenario suite as the end-to-end regression boundary.
- Updated Brain and admin Wiki documentation. No nutrition formulas, UI, stores, Firebase, billing, ads, native behavior, Insights, Projection, observed TDEE, durable memory, or strategy output changed.
## 2026-07-15 - Test simplification and StackBlitz reliability pass
- Simplified the admin Wiki screen regression tests around a compact mocked wiki fixture so the suite still covers access, content, navigation, search, section jumps, and frame bounds without repeatedly rendering the full production Wiki content in slower StackBlitz test runs.
- Tightened the guidance surface architecture boundary test to detect actual `EngineSmartInsightsList` imports instead of documentation text mentions.
- Updated the native subscription guardrail test to match the current RevenueCat preparation copy and `Restore purchases` action while still blocking Paddle portal access in native runtime.
## 2026-07-14 — Release decision and orchestration guardrails

## 2026-07-14 — Phase 8 production readiness gate

- Added a repository-owned production readiness validator covering runtime, lockfile registry safety, security headers, workflow scripts, and documentation alignment.
- Pinned the root Node/npm baseline and integrated readiness validation into the full release gate.
- Added a production-readiness baseline documenting manual launch checks and intentionally deferred incompatible or high-risk dependency upgrades.
- No application runtime, UI, Firebase business logic, billing behavior, ads behavior, or native platform behavior changed.

- Added `scripts/plan-release.mjs` plus `npm run release:plan` so changed files can be classified before answering whether Firebase, Vercel, native sync, dependency install, or docs-only follow-up is required.
- Added `scripts/validate-release-workflows.mjs` and included `release:workflow:validate` in the full release gate so release-planner/docs drift is caught automatically.
- Added `docs/release/release-workflow.md` and updated the development rules, README, docs map, and admin Wiki with the release-planning workflow.
- No Firebase Function code, Firestore rules, Storage rules, native platform files, UI behavior, billing logic, ads behavior, or nutrition logic was changed.

## 2026-07-14 — Firebase deployment verification guardrails

- Added `scripts/verify-firebase-backend.sh` to verify production-origin CORS preflight responses for server-owned daily-log and template Functions after deployment.
- Updated `deploy-firebase-backend.sh` and `deploy-firebase-full.sh` to run post-deploy backend verification automatically unless `FITMACROS_SKIP_FIREBASE_VERIFY=1` is explicitly set.
- Added `deployment:validate` and `firebase:verify:backend` package scripts, and included deployment workflow validation in `release:validate`.
- Updated the development rules, Firebase deployment guide, README, and release validator so future Firebase handoffs include the repo-owned deployment scripts and post-deploy verification instead of manually reconstructed terminal commands.

## 2026-07-14 — Firebase deployment workflow and runtime modernization

- Added full and backend Firebase deployment scripts with pinned Firebase CLI, lockfile safety, Functions install/tests, and coordinated resource deployment.
- Upgraded Functions from Node 20 to Node 22 and firebase-functions 6.6.0 to 7.2.5 while retaining peer-compatible firebase-admin 13.10.0.
- Simplified native sync to one Node 22+ runtime, regenerated the public-registry Functions lockfile, removed stale server-owned Firestore validation helpers, and cleared known rules warnings.
- Condensed development rules while preserving source-of-truth, office/home workflow, deployment ordering, validation, delivery, native, ads, and documentation requirements.

## 2026-07-13 — Local native sync Node runtime correction

- Corrected `scripts/sync-local-native-repo-from-zip.sh` so root app/Capacitor commands remain on Node 22+ while only `functions/` dependency installation uses Node 20.
- Added early runtime detection for both requirements to prevent the sync from replacing the local repo before a compatible setup is confirmed.

## 2026-07-13 — Local native sync Node 20 guard

- Updated `scripts/sync-local-native-repo-from-zip.sh` to verify the active Node runtime before replacing the local repo.
- The helper now switches to Node 20 automatically when nvm is available, matching `functions/package.json`; otherwise it stops before modifying the repo and prints the exact Node 20 command.
- Preserved the user-supplied root `package-lock.json`. No application, Firebase, UI, billing, ads, or native runtime code was changed.

## 2026-07-13 — Phase 5 repository cleanup and documentation consolidation

- Archived changelog history through July 8 under `docs/archive/2026-pre-release/` while keeping recent launch work in the active root changelog.
- Archived the completed Phase 4 implementation note and added durable repository-structure and pre-launch checklist documents.
- Parameterized local-native helper paths through `$HOME` and environment overrides, removing the committed username-specific absolute paths without changing the user's default folder layout.
- Added `repo:hygiene:validate` and included it in `release:validate` to guard against generated artifacts, personal paths, missing cleanup records, and active-changelog growth.
- Re-verified the audit cleanup candidates and preserved actively referenced placeholders, validator-owned native phase docs, product logic, UI behavior, Firebase paths, billing, ads, and native configuration.

# 2026-07-13 — Phase 2 high-priority pre-release hardening
## 2026-07-13 — Phase 3 native pre-release hardening

- Replaced default Capacitor iOS/Android launcher and splash assets with branded fitmacros artwork.
- Added iOS associated-domain entitlements and Android verified `/login` app-link intent filters plus the `fitmacros://login` fallback scheme.
- Added shared `@capacitor/app` URL handling and native Firebase email-link completion through the existing auth store.
- Changed Android MainActivity launch mode from `singleTask` to RevenueCat-compatible `singleTop`, disabled Android backup, and blocked cleartext traffic.
- Added `native:release:validate` and release-readiness documentation with explicit external signing, well-known-file, store-console, and physical-device QA requirements.
- Moved daily-log reads, history pages, template/custom food logging, adjustments, and deletes behind Firebase Functions through `src/lib/firebase/dailyLogRepo.js` and new server daily-log handlers.
- Denied direct client reads/writes to `users/{uid}/daily_logs/**` and denied direct client writes to `users/{uid}/auto_log_slots/**` so free history windows and weekly daily-log edit/delete quotas are backend-enforced.
- Added the `daily_log_management` weekly quota for free adjustment/delete actions while keeping premium/admin access unlimited through server feature access resolution.
- Hardened backend entitlement resolution so RevenueCat entitlements are recognized by server access checks and inactive cross-provider webhook events cannot downgrade an active entitlement from the other billing provider.
- Tightened AdSense runtime configuration so the publisher id is environment-owned with no source-code fallback, while preserving consent, premium/ad-free, host, preview, staging, and native-shell gates.
- Added a production observability sink requirement through runtime config validation so launch builds must configure either `VITE_SENTRY_DSN` or `VITE_OBSERVABILITY_INGEST_URL`.
- Fixed the existing `ConsentBanner` and `usePremiumPrompt` test cleanup issues and added daily-log server contract/helper tests.
- Updated release validation, README, and Wiki/Data Model/Billing docs. No UI redesign, onboarding flow, scanner/camera UX, simulator math, or broad repo cleanup was included.
# 2026-07-13 — Phase 1 pre-release blocker hardening
- Added native camera/photo privacy metadata for iOS and Android and hardened native readiness validation so missing camera permissions cannot pass again.
- Added backend RevenueCat webhook entitlement sync through Firebase Functions with webhook authorization, idempotency records, RevenueCat entitlement normalization, and client-domain support for backend-verified RevenueCat premium access.
- Moved saved meal template create/update/delete mutations behind Firebase Functions and denied direct client template writes in Firestore rules so free template limits and weekly template-management quotas are server-enforced.
- Hardened profile photo saves by rejecting over-size embedded image URLs instead of silently truncating them, and reduced the embedded profile-photo byte cap before base64 expansion.
- Expanded account deletion cleanup with Storage prefix deletion for profile photos and meal images plus a scheduled grace-period sweeper.
- Added a release validation gate, updated native/release validators, patched Functions production dependency vulnerabilities, and refreshed Billing/Data Model Wiki plus native billing docs.
- No broad UI redesign, onboarding flow, simulator math, food logging math, AdSense placement behavior, public page routing, or native keyboard/chrome behavior was changed.

## 2026-09-13 — Android scheme / RevenueCat launch-mode CNG corrective
- Extended `plugins/withRevenueCatAndroidLaunchMode.cjs` so the same CNG owner that enforces RevenueCat-safe Android `singleTop` launch mode also injects the configured fitmacros custom URI scheme as a `VIEW` + `DEFAULT` + `BROWSABLE` intent filter when Expo cannot do so under `singleTop`.
- Hardened the isolated native prebuild validator to require the expected variant scheme (`fitmacros-dev`, `fitmacros-preview`, or `fitmacros`) and RevenueCat-safe `singleTop` in the generated Android manifest before a CNG prebuild can pass.
- Strengthened Phase 2I / Expo foundation source guards for the compatibility plugin and generated-manifest validation contract.
- No application feature logic, billing entitlement logic, Firebase runtime, UI, package dependency, or lockfile behavior changed. Workflow 1 prebuild replay remains the acceptance gate.

## 2026-09-14 — Phase 2 final source completion / Phase 2M executable gate

- Added repository-owned Maestro Phase 2M smoke flows for signed-out auth entry, authenticated primary navigation, Profile/avatar/More/account-entry parity and representative scanner/notifications/Premium/Projection surfaces, camera-permission fallback, and Android airplane-mode shell recovery.
- Added source validation protecting the Maestro suite from embedded credentials or a production authentication bypass.
- Added `docs/migration/react-native/evidence/phase2m/release-gate.json` and a fail-closed `migration:phase2m:release:gate` command covering the final dependency/test/native/device/accessibility/provider/store/backend/distribution/submission evidence.
- Added `PHASE-2-FINAL-SOURCE-COMPLETION.md` and `PHASE-2M-RELEASE-GATE.md` so source completion and final release acceptance cannot be conflated.
- Reconciled the high-level native release checklist so already-implemented RevenueCat/analytics/crash/notifications/AdMob source ownership is marked as source-complete while real store/provider/privacy/device verification remains open.
- Aggregate `migration:phase2a2m:source:validate` and the new Phase 2M E2E source guard pass.
- A clean dependency install attempt in the AI container was blocked by npm registry DNS `EAI_AGAIN`; the incomplete `node_modules` tree was removed and no dependency-backed TypeScript/Vitest/native-build result is claimed.
- No Firebase deployment, store submission, EAS release, provider-console mutation, Brain/domain formula change or unrelated product refactor was performed.

## 2026-09-28 — Modernization Preview desktop scale + interaction polish corrective

- Replaced the forced 430px authenticated Preview desktop column with the production web sizing contract: content may grow to 960px while the floating Bottom Nav may grow to 620px; mobile naturally remains viewport-sized.
- Removed the rejected sliding selection animation from shared segmented/range controls so tabs change immediately while retaining ordinary press feedback.
- Corrected the shared Meal/Food Log semantic glyph from crossed utensils to Lucide `Utensils`.
- Made destructive confirmation actions pill-shaped while retaining the filled destructive `Delete` treatment.
- Rebuilt Food Details from a bottom sheet into the shared centered modal-window pattern with an explicit upper-right X and semantic calorie/protein/carbs/fat bordered metric tiles with matching Lucide icons.
- Production authenticated screens, Firebase, billing, Brain/domain logic and real user data remain untouched; deployed Preview visual acceptance remains required.
