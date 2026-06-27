## 2026-06-27 — Camera guide larger center-safe follow-up

- The Meal Scan / Set Meal Image shared guide was enlarged after Android viewport review because the previous correction still read too small in-device.
- The guide remains anchored to the true image center and uses safe-bottom sizing so it should not cross the zoom/capture controls.
- This pass did not change flash, zoom, switch, tap-focus, scanner provider, Firebase, or image-save behavior.

## 2026-06-27 — Shared composer height and centered camera guide correction

- BottomComposer now uses a slightly taller default mobile sheet height for all shared composers, not just camera flows.
- CameraComposerView no longer overrides the sheet height separately; camera flows inherit the shared composer default.
- Meal Scan and Set Meal Image keep the same shared 4:3 guide variant, but the guide is now slightly larger while still anchored to the true visual center of the preview.
- The guide remains bounded above the zoom/capture controls through shared safe-bottom sizing so it does not cross the control stack.
- Tap-focus stays real-only: the 1px tap-focus guide appears only after a confirmed point-of-interest focus attempt succeeds through browser-exposed camera APIs. Native iPhone hardware focus capability does not guarantee equivalent PWA tap-focus support if Safari/WebKit does not expose the point-focus API.

## 2026-06-26 — Camera center-safe guide and shared composer height correction

The shared camera guide contract was corrected after Android mobile review:

- The Meal Scan and Set Meal Image guide should guide the center capture area, not dominate the full camera preview.
- Guide sizing is now bounded by shared safe-area variables so the bottom of the guide stays above the zoom/capture/utility controls.
- The guide is still responsive, but it uses a medium center-safe area instead of the previous oversized full-height framing.
- Set Profile Image remains on the same shared `InAppCameraPanel` guide system with profile variant sizing only.
- The camera composer gets a slightly taller sheet through the shared `BottomComposer` height-ratio API from `CameraComposerView`; non-camera composers keep the default shared composer height.
- Do not solve future guide overlap with screen-specific offsets. Keep guide boundaries in the shared camera panel styles and camera composer sizing in the shared camera/composer layer.

Deployment impact remains frontend redeploy only. Firebase Functions, Firestore rules, Storage rules, and Firestore indexes are not affected.

## 2026-06-26 — Camera shared control visibility behavior correction

The transparent camera control behavior now has one shared owner for flash, zoom, and camera switch:

- Flash, zoom, and camera switch all start faded/transparent by default.
- Touching, clicking, or focusing any one control makes only that control fully visible.
- The touched control holds for the shared one-second visibility window, then returns to the faded transparent surface.
- Flash being enabled must not keep the flash control bright after the shared delay.
- Camera switch must not keep the switch control bright after the shared delay.
- Zoom must not brighten because flash or switch was touched, and flash/switch must not brighten because zoom was touched.
- The shared transparent surface style remains centralized in `CameraComposerView.module.css`; the shared visibility timing and activation behavior live in `CameraComposerView.jsx`.

Deployment impact remains frontend redeploy only. Firebase Functions, Firestore rules, Storage rules, and Firestore indexes are not affected.

# Meal Scanner camera flow hardening

## Scope

This note documents the targeted scanner and shared camera fixes for the Meal Scanner retry state, successful scan photo handoff, empty camera confirm behavior, and scan usage protection.

## Verified behavior

- Meal Scanner captures a photo from the shared camera utility and sends the optimized scanner payload to the `estimateFoodPhoto` Firebase Function.
- The same captured photo is now also prepared as a pending meal image draft through `optimizeFoodImage(...)`, so the composer opened from a successful Meal Scan has its photo section prefilled.
- Meal images continue to use Firebase Storage plus Firestore metadata at final save time. The Meal Scan handoff only creates a pending composer draft image.
- Profile photo remains a separate Firestore-embedded profile image flow and was not moved back to Firebase Storage.

## Camera UX guardrails

- Meal Scanner does not show retake while Gemini estimation is in progress. Retake appears only after estimation fails.
- Set Meal Image and Set Profile Image keep the camera surface visible when the final check is tapped before taking a photo. They show the existing camera status pill with `Take a photo first.` and auto-dismiss the message.
- No new toast/pill component was added; the shared `CameraComposerView` / `InAppCameraPanel` status overlay is reused.

## Meal Scan protection

- Failed Gemini estimates no longer consume daily Meal Scan usage. The function now reserves Meal Scan usage only after a usable estimate is returned.
- A lightweight request rate limit still protects the provider from rapid repeated submissions. The default food-photo rate-limit window is now 2 seconds unless overridden by `FOOD_SCAN_RATE_LIMIT_WINDOW_MS`.

## Gemini prompt shape

The current prompt asks Gemini to estimate nutrition from a food photo for a calorie tracking app, return JSON only, identify visible edible components, estimate edible grams, include calories/protein/carbs/fat totals, account for scale cues, packaged foods, sauces/oils, drinks, and confidence/quality notes. Structured output is requested first; a JSON prompt fallback is used when the provider rejects schema mode.

## Deployment notes

- Frontend redeploy is required for camera/composer behavior.
- Firebase Functions deploy is required because `estimateFoodPhoto` quota reservation timing and the default scanner rate-limit window changed.
- Firestore rules deploy is not required.
- Storage rules deploy is not required.
- Firestore indexes deploy is not required.


## 2026-06-24 — Failed-attempt protection and close confirmation

Meal Scan now separates product usage from provider-abuse protection:

- Successful usable estimates consume normal Meal Scan usage.
- Failed, unreadable, or no-food estimates do not consume normal Meal Scan usage.
- Failed estimates are counted separately for abuse/cost protection.
- Users who are already out of normal and bonus Meal Scan allowance are blocked before a Gemini request is sent.
- The first three failed attempts in the rolling window can retry without a cooldown.
- The fourth failed attempt in the rolling window starts a short two-minute cooldown.
- Repeated failed attempts after a cooldown escalate to a five-minute cooldown.
- The failed-attempt state resets after an idle period without failed scans.

While estimation is in progress, closing the scanner asks for confirmation. Closing the UI does not cancel a request that already reached the backend. If that backend request completes successfully, normal Meal Scan usage may still be consumed; if it fails/unreadable, only failed-attempt protection applies.

The Gemini prompt text remains documented in `functions/foodScannerHelpers.js` and was not changed in this pass.


## 2026-06-24 — Barcode photo handoff and provider-busy distinction

Barcode Scanner now follows the same composer-photo handoff principle as Meal Scan:

- When a barcode is detected by camera, the current camera frame is snapshotted, optimized through the shared image utility, and passed into the meal composer as `pendingFoodImage`.
- When a user manually enters a barcode and taps the final check, the current camera frame is snapshotted before product lookup if the camera is available.
- If the camera is unavailable, barcode lookup continues without attaching a photo.
- If lookup fails, the snapshot remains transient and is not uploaded/saved.

Meal Scan provider failures are now differentiated from user photo failures:

- Gemini/provider high-demand or unavailable responses use provider-busy copy: `Meal Scan is busy right now. Try again shortly.`
- Provider-unavailable failures do not count toward the user's bad-photo failed-attempt cooldown.
- Unreadable/no-estimate or non-provider parse failures still count toward failed-attempt protection.

## 2026-06-25 — Camera composer regression recovery

The experimental camera media-surface pass was rolled back because it broke the shared camera composer layout across Meal Scanner, Set Meal Image, Set Profile Image, and Barcode Scanner. The stable camera contract is restored:

- Camera preview and bottom action/control area remain separate.
- The camera preview must not extend behind the X/check actions.
- Camera unavailable/loading states must keep the stable composer proportions.
- The broken media-surface guide extraction, overlay action positioning, and camera-overlay search field changes are not part of this recovery ZIP.
- Future camera improvements must be implemented as a small, isolated pass after the recovered camera layout is confirmed stable.

This recovery preserves the existing working image backend, thumbnail derivatives, food details layout, and calorie rounding work.


## 2026-06-25 — Safe camera recovery refinement

After the camera media-surface rollback, only the stable camera refinements were reintroduced:

- Camera composers may use a flush composer body so the preview fills the existing inner camera area, but the bottom X/check control area must remain a separate stable composer footer.
- The camera preview must not extend behind or underneath the X/check actions.
- The camera panel must not add a second inner border/card treatment when it is already inside the composer.
- Meal Scanner and Set Meal Image share the same wider meal guide so the user sees the same framing expectation for scan and meal-image capture.
- Set Profile Image uses a larger profile guide but remains a separate profile-specific framing treatment.
- Barcode Scanner manual input uses the shared `SearchField` `cameraOverlay` variant so camera overlay input styling remains centralized.
- Meal Image and Meal Scan camera captures auto-rotate landscape frames into portrait output before optimization.

Do not reintroduce the broken media-surface experiment: floating footer actions over the camera, camera preview extending behind controls, and broad guide/crop rewiring should remain out of scope unless redesigned and validated separately.


## Camera composer flush-body guardrail

Camera composers use the shared `BottomComposer` with `bodyPadding="none"` and a stable footer action area. That flush body must keep zero bottom padding even when the shared footer exists, otherwise a dead strip appears between the camera preview and the action divider. Do not reintroduce a floating media-surface action model for this case; keep the stable footer and let the camera preview fill only the body area above it.


## 2026-06-26 — Shared camera UI/UX enhancement

The camera UI remains owned by the shared `CameraComposerView` and `InAppCameraPanel` path. Meal Scan, Set Meal Image, and Set Profile Image already use this shared path and should continue using variants instead of separate camera implementations.

This pass added the following shared camera behavior:

- Responsive guide sizing is handled in `InAppCameraPanel.module.css` using the camera container size, so the guide scales with the visible camera viewport instead of feeling fixed or boxy.
- Meal Scan and Set Meal Image continue to share the meal-style guide variant; Set Profile Image now uses the same L-corner guide system with a profile variant rather than a separate profile-only guide shape.
- Flash is exposed through the shared camera controls at the lower-left of the camera view using Lucide `Zap` / `ZapOff`. It is capture-flash mode, not a continuous flashlight mode: enabling it shows a brief visual flash when the capture button is pressed and only uses hardware torch momentarily during capture when the active device supports it.
- Camera switching is exposed through the shared camera controls at the lower-right of the camera view using Lucide `SwitchCamera`. It is disabled unless more than one video input is available.
- Tap/click focus is routed through the shared camera panel on pointer-down. Supported browsers/devices attempt focus through `ImageCapture` or video-track constraints; unsupported browsers still show the temporary focus affordance without breaking capture.
- The temporary tap-focus affordance is an iPhone-sized L-corner guide that appears briefly at the tap point and then disappears.
- The capture/retake button must stay in the exact bottom-center control slot. Flash and switch controls belong in independent side slots and must not share the capture button container or shift its position.

Guardrails:

- Do not create another camera component for profile images, meal images, or meal scan.
- Keep future camera controls in the shared camera layer, then expose behavior through variant props.
- Do not move camera hardware behavior into Firebase, scanner provider, auth, billing, or screen-specific business logic.
- Keep the stable footer/action-bar model. Do not reintroduce floating footer actions over the camera preview unless the shared composer contract is redesigned and validated separately.

Deployment impact: frontend redeploy only. Firebase Functions, Firestore rules, Storage rules, and Firestore indexes are not affected.



## 2026-06-26 — Camera control layout correction

After visual review on iPhone-sized camera viewport, the shared camera control layer was corrected without creating a second camera component:

- Capture/retake remains geometrically centered at the bottom of the camera view.
- Zoom is corrected in the follow-up contract to sit directly above the centered capture button instead of sharing a side utility lane.
- Flash and switch camera buttons reuse the same translucent rounded treatment as the zoom pill and do not use special active rings.
- Flash is treated as capture-flash mode, not a continuous preview flashlight.
- Tap-focus now triggers from pointer-down on the camera surface and shows an iPhone-sized L-corner focus guide even when hardware focus APIs are unavailable.

Deployment impact remains frontend redeploy only. Firebase Functions, Firestore rules, Storage rules, and Firestore indexes are not affected.

## 2026-06-26 — Camera zoom stack and shared transparent surface correction

The shared camera control contract was tightened after visual review:

- Zoom belongs in the center control stack directly above the capture/retake button. It must not share the lower-left utility lane.
- Capture/retake remains geometrically centered at the bottom of the camera view.
- Flash remains in the lower-left side slot and camera switch remains in the lower-right side slot.
- Zoom, flash, and switch must all use the same shared transparent camera-control surface class so background opacity, blur, border, shadow, and fade behavior stay consistent.
- Flash remains capture-flash mode, not a continuous flashlight mode.
- Tap-focus remains pointer-down based and keeps the iPhone-sized temporary L-corner guide at the tap point.

Deployment impact remains frontend redeploy only. Firebase Functions, Firestore rules, Storage rules, and Firestore indexes are not affected.

## 2026-06-26 — Camera transparent control activation correction

The shared camera transparent surface remains centralized, but active opacity must be local to the touched control:

- Zoom uses the shared transparent surface and its own `zoomControlsActive` state only.
- Flash uses the same shared transparent surface style, but its active opacity is independent from zoom and switch.
- Camera switch uses the same shared transparent surface style, but its active opacity is independent from zoom and flash.
- A touch/pointer activation on one camera control must not make the other controls appear brighter.
- Flash and switch use the same delayed transparent-surface fade baseline as zoom, but each control owns its own active timer so the pause does not leak across controls.
- Capture/retake remains centered, zoom remains directly above capture, flash remains lower-left, and switch remains lower-right.

Deployment impact remains frontend redeploy only. Firebase Functions, Firestore rules, Storage rules, and Firestore indexes are not affected.

## 2026-06-26 — Camera zoom default transparency correction

The shared camera control opacity contract now requires zoom to start faded by default:

- Zoom uses the same shared transparent surface class as flash and switch, but it must not start bright when the camera opens.
- Camera open, camera switch, camera restart, retake reset, and capture preview transitions must not call the zoom activation path.
- Zoom may become bright only through an explicit zoom interaction, then it should hold briefly and fade back using the shared delayed fade timing.
- Flash and switch continue to use the same shared transparent surface and delayed fade behavior, with their own independent active state.

Deployment impact remains frontend redeploy only. Firebase Functions, Firestore rules, Storage rules, and Firestore indexes are not affected.

## 2026-06-26 — Camera guide sizing and real-only tap-focus correction

The shared camera guide and tap-focus contract was tightened after mobile review:

- Meal Scan and Set Meal Image use an enlarged responsive L-corner guide sized from the camera viewport, not a small fixed-feeling target.
- Set Profile Image continues to use the same shared guide system with profile variant sizing only.
- Tap-focus visual feedback must not be fake. The temporary tap-focus guide appears only after the shared hardware helper confirms that a real point-of-interest focus attempt succeeded.
- Unsupported or rejected tap-focus attempts fail silently with no guide.
- The tap-focus guide line weight must remain 1px so it feels like a lightweight mobile camera focus affordance.

Deployment impact remains frontend redeploy only. Firebase Functions, Firestore rules, Storage rules, and Firestore indexes are not affected.


## 2026-06-26 — Camera guide centerline correction

The shared camera guide must use the actual camera image center as its anchor. The previous safe-area correction kept the guide clear of the controls, but it shifted the guide upward on Android-sized viewports. That made the guide feel detached from the center of the image and from the eventual capture/crop expectation.

Current contract:

- Persistent guide variants are centered at `50% / 50%` of the shared `InAppCameraPanel` image area.
- Top and bottom safe clearances may limit guide height, but they must shrink the guide around the center instead of moving the guide away from center.
- Meal Scan and Set Meal Image use the same medium-large 4:3 guide variant.
- Set Profile Image uses the same shared guide system with only profile variant sizing.
- The camera preview and frozen captured-frame preview explicitly use `object-position: center center` so the visual guide and displayed image share the same center reference.
- The guide must not overlap the zoom/capture control stack; if space is tight, reduce guide height rather than shifting the guide.

Deployment impact remains frontend redeploy only. Firebase Functions, Firestore rules, Storage rules, and Firestore indexes are not affected.
