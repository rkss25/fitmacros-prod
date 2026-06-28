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

- enlarged the shared Meal Scan / Set Meal Image camera guide again after Android viewport review
- kept the guide anchored to the true image center while preserving the lower safe boundary above zoom/capture controls
- increased the shared L-corner arm length so the guide reads clearly without changing flash, zoom, switch, tap-focus, scanner, or save behavior

## 2026-06-27 — Shared composer height + centered camera guide follow-up

- increased the shared BottomComposer mobile default height/min-height for all composers instead of only the camera composer
- removed the camera-only BottomComposer height override from CameraComposerView
- made the shared Meal Scan / Set Meal Image guide slightly larger while keeping it centered on the preview and bounded above the zoom/capture controls
- updated shared tests, overlay validator checks, and camera-flow documentation for the new shared-layer contract

# Changelog

## CAMERA-GUIDE-CENTERLINE-09 — Center-aligned shared guide correction

- Corrected the shared camera guide after Android review so Meal Scan / Set Meal Image guides are aligned to the visual center of the camera image instead of being shifted upward by the lower control safe area.
- Kept the guide medium-sized and bounded by shared top/bottom clearance so it shrinks around the center when space is tight instead of crossing the zoom/capture controls.
- Explicitly set the shared camera preview and captured-frame preview to `object-position: center center` so the guide, preview, and saved-frame expectation use the same center reference.
- Preserved the camera-only composer height ratio, shared flash/zoom/switch transparency behavior, capture-flash behavior, and real-only tap-focus behavior.
- No Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes changed.


## CAMERA-GUIDE-SAFE-AREA-08 — Center-safe guide and taller shared camera composer

- Reduced the oversized shared Meal Scan / Set Meal Image guide into a control-safe center capture area so it no longer reaches into the zoom, flash, switch, or capture controls.
- Added shared guide safe-area variables in `InAppCameraPanel.module.css` so camera guide sizing is bounded below the status pill and above the control stack.
- Kept Set Profile Image on the same shared guide system with profile variant sizing only.
- Made the camera composer slightly taller through the shared `BottomComposer` height-ratio API used by `CameraComposerView`, leaving non-camera composers on the existing default height.
- Preserved the existing shared flash/zoom/switch transparency behavior, capture-flash behavior, and real-only tap-focus behavior.
- No Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes changed.


## CAMERA-GUIDE-FOCUS-07 — Enlarged guide and real-only tap focus

- Enlarged the shared Meal Scan and Set Meal Image guide sizing so the L-corner guide covers the intended capture area more naturally across tall mobile camera viewports.
- Enlarged the profile variant through the same shared L-corner guide system instead of introducing a separate profile camera guide.
- Changed tap-focus feedback to show only after the shared hardware focus helper confirms a real focus attempt succeeded. Unsupported or failed tap-focus attempts now stay silent to avoid false UX.
- Kept the tap-focus guide at a thin 1px line weight and preserved the existing shared flash/zoom/switch transparency behavior.
- No Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes changed.


## CAMERA-CONTROL-TRANSPARENCY-06 — Shared one-second control visibility

- Replaced the separate zoom-versus-utility opacity paths with one shared control-surface visibility behavior for flash, zoom, and camera switch.
- All three controls now start transparent/faded, become fully visible only when that specific control is touched/clicked/focused, hold for the shared one-second window, then fade back to transparent.
- Flash enabled state no longer keeps the flash control visually bright after the shared delay, and camera switching no longer keeps the switch control bright after the shared delay.
- Preserved independent activation per control: touching flash only affects flash, touching zoom only affects zoom, and touching switch only affects switch.
- Preserved zoom above centered capture, flash lower-left, switch lower-right, capture-flash semantics, and tap-focus behavior.
- No Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes changed.


## CAMERA-CONTROL-TRANSPARENCY-05 — Zoom faded by default

- Corrected the shared camera zoom surface so it starts transparent/faded by default instead of appearing bright whenever the camera opens or restarts.
- Kept zoom brightness limited to explicit zoom interaction only, then returned it to the same delayed fade baseline used by the shared camera controls.
- Prevented camera switching, camera restart, retake reset, and capture preview transitions from briefly brightening the zoom pill and causing visual fluctuation.
- Preserved the existing layout: zoom above centered capture, flash lower-left, switch lower-right, shared transparent surface styling, independent per-control active state, capture-flash semantics, and tap-focus behavior.
- No Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes changed.

## CAMERA-CONTROL-TRANSPARENCY-04 — Shared delayed fade per control

- Corrected the shared camera control transparency behavior so flash and camera switch use the same one-second delayed fade baseline as zoom instead of snapping back to transparent immediately.
- Kept active opacity independent per control: touching flash only brightens flash, touching switch only brightens switch, and zoom remains controlled only by its zoom active state.
- Preserved zoom above capture, centered capture/retake, lower-left flash, lower-right switch, capture-flash semantics, and tap-focus behavior.
- No Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes changed.

## CAMERA-CONTROL-TRANSPARENCY-03 — Per-control opacity activation

- Corrected the shared transparent camera-control logic so zoom, flash, and camera switch still share one surface style but no longer share one active opacity state.
- Zoom opacity now follows only `zoomControlsActive`; touching flash no longer makes zoom appear, and touching switch no longer affects zoom.
- Flash and switch each use independent temporary activation, so touching flash only increases flash opacity and touching switch only increases switch opacity.
- Preserved zoom above capture, centered capture/retake, lower-left flash, lower-right switch, capture-flash semantics, and tap-focus behavior.
- No Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes changed.

## CAMERA-CONTROL-STACK-CORRECTION-02 — Zoom above capture and shared transparent controls

- Corrected the shared camera control layout so the zoom pill sits above the centered capture/retake button again instead of sharing the left utility lane.
- Kept flash in the lower-left side slot and camera switch in the lower-right side slot without allowing either control to shift the centered capture button.
- Added a shared transparent camera-control surface class used by zoom, flash, and switch so their background, blur, border, opacity, and fade behavior come from one CSS owner.
- Preserved capture-flash semantics, shared camera variants, tap-focus behavior, and the stable composer footer contract.
- No Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes changed.

## CAMERA-CONTROL-LAYOUT-CORRECTION-01 — Centered capture, capture-flash, and tap-focus repair

- Restored the camera control geometry so the capture/retake button stays in the exact bottom-center slot and is no longer pushed by flash, zoom, or switch controls.
- Initially corrected the side utility layout; the follow-up stack correction now keeps zoom directly above the centered capture button while flash remains lower-left and camera switch remains lower-right.
- Matched flash and switch backgrounds to the existing transparent zoom-pill treatment instead of giving them separate active rings or accent-filled containers.
- Corrected flash semantics from continuous flashlight/torch toggle to capture-flash mode: enabling flash now prepares a brief visual flash on capture and only uses hardware torch momentarily during capture when supported.
- Fixed tap-focus visibility by removing the full camera overlay from the camera-control exclusion target, switching focus activation to pointer-down, and using a short iPhone-sized L-corner focus guide at the tap point.
- Preserved the existing shared camera component and variants only. No Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes changed.

## CAMERA-SHARED-UX-02 — Responsive guide, flash, switch, and tap-focus controls

- Kept the existing shared `CameraComposerView` / `InAppCameraPanel` path intact for Meal Scan, Set Meal Image, and Set Profile Image; this pass adds behavior through variants instead of introducing a second camera implementation.
- Made the persistent camera guide responsive to the camera viewport with container-based sizing and shared L-corner guide styling across meal, image, barcode, and profile variants.
- Added shared lower-left flash controls using Lucide `Zap` / `ZapOff`; the follow-up correction treats this as capture-flash mode with a visual flash and momentary hardware torch only during capture when supported.
- Added shared lower-right camera switching using Lucide `SwitchCamera`, enabled only when multiple video inputs are available.
- Added tap/click focus support through the shared camera panel, including a short-lived L-shaped focus indicator at the tapped point and graceful browser/device fallbacks; the follow-up correction triggers this on pointer-down so it appears immediately.
- Wired Meal Scanner, Set Meal Image, and Set Profile Image into the shared camera hardware helper without changing Firebase, scanner provider, auth, billing, ads, analytics, Firestore rules, Storage rules, Functions, or indexes.

## RECENT-WORK-AUDIT-IMPLEMENTATION-01 — Camera accent, readiness, validation, and template quota repair

- Replaced hardcoded camera green accents with selected app accent tokens in the shared camera panel, camera composer controls, and camera-overlay search field.
- Added direct regression coverage for the camera composer flush-body/footer contract and extended the overlay validator so the camera gap and accent-token expectations are guarded.
- Updated the Firebase/Auth entry-point guard and Firebase operation inventory documentation for the recent approved API/storage boundaries found by the audit.
- Connected the Templates screen's existing weekly free-plan edit/delete usage state to successful edit and delete flows while preserving the existing store-level server quota reservation path.
- Cleaned recent-work validation noise by isolating scanner/Firebase mocks in template tests, wrapping mobile visualViewport resize in React act, adding a recent-work targeted test script, and documenting the Recharts adapter lint exception.
- Normalized this changelog so entries live under the main heading instead of having a detached pre-heading section.
- No Firebase Functions, Firestore rules, Storage rules, Firestore indexes, scanner providers, billing, ads, analytics, or auth behavior changed.

## Camera composer flush-body gap fix

- Removed the recovered camera composer's dead strip between the camera preview and the stable bottom action bar by letting `bodyPadding="none"` composer bodies keep zero bottom padding even when a footer is present.
- Preserved the stable footer/action layout; no camera media-surface rewrite was reintroduced.
- No backend, storage, food image, scanner provider, or auth logic changed.



## CAMERA-RECOVERY-01 — Restore stable camera composer layout after media-surface regression

- Recovered the shared camera composers from the broken media-surface experiment by restoring the last stable camera layout from before `CAMERA-SHARED-GUIDE-MEDIA-SURFACE`.
- Restored the separate camera preview area and bottom action/control area so the camera no longer stretches behind the X/check buttons or creates a giant broken black media surface.
- Removed the broken shared-guide/camera-overlay SearchField changes by returning camera-related files to the stable pre-regression implementation.
- Preserved the already-approved food details controlled hero layout, thumbnail derivative image backend, shared calorie rounding helpers, Google popup auth restore, and all meal-image persistence work.
- This is a frontend camera recovery pass only. Firebase Functions, Firestore rules, Storage rules, indexes, barcode lookup provider logic, Meal Scan provider logic, auth, billing, and profile-photo storage architecture were not changed.


## FOOD-DETAIL-PROFILE-CARD-08 — Controlled full-width hero and shared calorie rounding

- Corrected the food details hero so “full-width” means horizontal full width only; the hero now uses a controlled 16:10 display frame instead of consuming the composer vertically.
- Matched the saved display-image crop to the hero display frame so new food photos are not square-cropped and then forced into a different visible shape. Row thumbnails remain separate square derivatives.
- Kept only enough top space for the shared drag handle, preserved the slight details-card overlap, and left more usable space for the food details card.
- Kept fallback/icon foods on the same fixed layout while using a subtle-dark surface with a monochrome repeated fitmacros mark pattern and no glow.
- Added a minimal all-edge hero mask that gently integrates photo edges without blurring the food content.
- Centered the Macro Split content inside the food details card while leaving the detail labels/content readable.
- Added shared recommended-calorie helpers and rounded meal/history recommended calories to zero decimal places from the shared helper.
- Preserved the thumbnail derivative backend path and fixed FoodEntryRow thumbnail rules. This pass does not require Firebase Functions, Firestore rules, Storage rules, or index changes.


## FOOD-DETAIL-PROFILE-CARD-06 — Full-width square composer image and flexible details card

- Corrected the food details image area so the meal photo is a direct full-width section of the shared `BottomComposer` body instead of a separate inset image card.
- Restored square hero framing for food details so the display crop is centered and fills the full composer width.
- Let the details card overlap the full-width image slightly while keeping normal composer margins and shared subtle-dark profile styling.
- Removed the fixed ten-line description cap. Description now uses the available profile-card space, preserves saved line breaks, hides native scrollbars, and still uses the shared `ScrollDownIndicator` only when more content remains below.
- Preserved the fixed FoodEntryRow image slot, vertical centering, shared rounded wrapper, and center-crop behavior.
- This is frontend/shared UI and image-utility only. Firebase Functions, Storage rules, Firestore rules, indexes, barcode backend, Meal Scan backend, auth, billing, and profile-photo storage were not changed.


## FOOD-DETAIL-PROFILE-CARD-05 — Square hero image and scrollable description refinement

- Changed food details from the prior full-width image/profile card layout into a square hero-photo section with rounded edges and a smaller centered details card overlapping the image.
- Kept the food details composer on the shared `BottomComposer` shell with normal composer border/radius/shadow; the details card now uses `var(--subtle-dark-background)` and no visible border.
- Changed the food details timestamp from time-only metadata to date-and-time metadata.
- Removed the description preview/See more toggle. The saved description now displays in full by default, preserves line breaks, and becomes internally scrollable when it exceeds ten lines.
- Reused the shared `ScrollDownIndicator` for long description overflow instead of a custom arrow icon.
- Adjusted the description font size to align more closely with the Macro Split detail rows.
- Updated shared food image framing so the hero variant is square and centered, while new saved/display meal photos are optimized smaller for faster loading.
- Continued preserving the fixed, vertically centered, rounded FoodEntryRow thumbnail placeholder behavior.
- This is frontend/shared UI and image-utility only. Firebase Functions, Storage rules, Firestore rules, indexes, barcode backend, Meal Scan backend, auth, billing, and profile-photo storage were not changed.


## FOOD-DETAIL-PROFILE-CARD-04 — Composer image section and left-aligned food profile

- Replaced the nested overlapping food-details presentation card with a direct top image section inside the shared `BottomComposer` body, bounded by two subtle horizontal lines.
- Kept the hero image mask as an enhancement overlay on the image itself, reducing heavy blur/dimming and preserving the food photo as the visual focus.
- Rebuilt the details card as one full 1px-border profile card ordered as food name with favorite action, category/serving/timestamp subtext, Macro Split, and Description.
- Changed serving metadata to compact `1x`/`2x` formatting and added timestamp metadata where entry/template timing is available from shared `FoodEntryRow` call sites.
- Removed category/serving/description icons from the details card and left-aligned the details content for a cleaner food-profile layout.
- Added description preview/expand behavior that preserves saved line breaks, shows See more for long descriptions, and scrolls expanded copy within a ten-line shared area with the down-arrow overflow indicator.
- Reduced new saved meal-photo optimization targets so future display images are smaller and load faster while Meal Scan/Gemini analysis images keep their separate scan optimization path.
- Hardened meal-photo failure fallback so rows keep a reserved rounded thumbnail slot even if backend image display resolution returns empty.
- This is frontend/shared UI and image-utility only. Firebase Functions, Storage rules, Firestore rules, indexes, barcode backend, Meal Scan backend, auth, billing, and profile-photo storage were not changed.


## 2026-06-24 — Food details overlapping profile card refinement

- Reworked the read-only food details composer into one large inner presentation card with a tall meal image occupying the top portion and a smaller centered profile card overlapping the image.
- Kept the shared `BottomComposer` shell and normal composer border/radius/shadow while adding only an inner gradient border that fades out at the bottom of the presentation card.
- Moved the details order inside the overlapping card to macro split, food name, category, serving, and description.
- Enlarged food-details metadata icons so they read as detail icons rather than compact row icons.
- Added a loading-state frame for meal photos so food rows reserve the image slot immediately instead of letting text jump left while the backend image URL resolves.
- Hardened food row thumbnail sizing, vertical centering, clipping, and shared rounded edges so loaded photos cannot affect row height and always stay contained in the placeholder.
- This is frontend/shared UI only. Firebase Functions, Storage, Firestore rules, indexes, barcode logic, Meal Scan backend logic, auth, and profile-photo storage were not changed.

## FOOD-DETAIL-HERO-SHEET-03 — Simplify details into a flowing food profile

- Reworked food details from the three metadata-card layout into one flowing composer-sized food profile ordered as food name, description, serving, and centered macro split.
- Made the hero meal image taller so it occupies close to half of the food details composer while continuing to use shared `FoodImageFrame` framing and the theme-aware edge mask overlay.
- Added a top handle readability mask over the hero image area so the shared drag handle remains visible on bright food photos.
- Removed category/description/serving icon cards from the food details content to avoid a dashboard-card feel and keep the details view closer to the recipe-book reference.
- Reduced the food name type size in the details sheet and removed extra metadata repetition; the macro split remains the only nutrition summary.
- Removed the browser focus outline from the shared composer sheet container so food details use the same normal composer border/radius/shadow instead of an accidental blue outline.
- Strengthened the selected meal-image trigger radius in the composer so uploaded photos keep the shared rounded corner.
- No Firebase Functions, Firestore rules, Storage rules, indexes, backend image flow, profile-photo storage, barcode logic, or Meal Scan backend logic were changed.

## FOOD-DETAIL-HERO-SHEET-02 — Make food details match composer sizing and recipe-style layout

- Updated food details to use the same 460px fixed shared `BottomComposer` sizing as meal composers instead of the smaller content-height sheet.
- Removed the visible food-details title/header, close button, inner nutrition card border, and duplicated calorie/macro text so the sheet reads as a seamless food profile.
- Enlarged the hero image presentation and kept the theme-aware edge mask applied over the image so it blends into the composer background without adding a separate blurred background layer.
- Added a closer-to-photo metadata rail for category, serving, and description status using larger shared composer icon roles.
- Passed saved descriptions through shared `FoodEntryRow` call sites so Today, History, Quick Log, and Meals details can display real description copy when present.
- Centered the shared macro split in details and added `g` units to the macro values instead of wrapping the split inside an extra card.
- Tightened the composer meal-image trigger radius so selected food photos use the shared rounded corner treatment.
- No Firebase Functions, Firestore rules, Storage rules, indexes, backend image flow, profile-photo storage, barcode logic, or Meal Scan backend logic were changed.

## FOOD-IMAGE-PRESENTATION-SHEET-01 — Shared food image framing and details sheet polish

- Added a shared `FoodImageFrame` presentation primitive so uploaded meal photos render through one display layer for thumbnails and hero images instead of screen-specific image wrappers.
- Added shared display-frame metadata in `imageUtility.js` so UI food-photo framing consistently centers on the camera guide/focal area while keeping the full upload/Gemini image path unchanged.
- Updated `FoodIconBadge` to use the shared food image frame for uploaded photos, preserving fixed thumbnail dimensions and shared radius across Today, Quick Log, Meals, templates, composer summaries, and detail triggers.
- Rebuilt food entry details on top of the shared `BottomComposer` sheet shell so details inherit the existing drag handle, overlay, close, safe-area, and adaptive mobile/desktop behavior.
- Reworked the food details content into a recipe-style read-only layout with a large hero photo, theme-aware edge mask overlay, title/meta copy, and macro summary while keeping fitmacros typography and spacing.
- Locked food row image behavior so meal photos cannot expand row height, and tightened macro text overflow so long nutrition rows truncate cleanly instead of stretching or clipping layout.
- No Firebase Functions, Firestore rules, Storage rules, indexes, profile-photo storage, barcode/Meal Scan backend logic, or meal-image upload architecture were changed.

## MEAL-IMAGE-BACKEND-STORAGE-FALLBACK-03 — Stabilize meal image upload/display and barcode photo handoff

- Replaced direct browser Firebase Storage meal-image upload/display as the primary path with authenticated Firebase Function endpoints backed by the Admin SDK.
- Added `uploadMealImage`, `getMealImageDataUrl`, and `deleteMealImage` so meal images remain Firebase Storage objects while the frontend avoids direct `firebasestorage.googleapis.com` retry loops.
- Kept Firestore meal image records as metadata only; no meal images are embedded into Firestore.
- Added fail-fast upload behavior and clearer copy when food photo Storage cannot be reached.
- Added session suppression for failed meal image display resolution to avoid repeated Storage read noise.
- Barcode Scanner now snapshots the current camera frame on detected scans and manual confirm, then passes that image into the meal composer photo section.
- Profile camera selfies now save in the same mirrored orientation shown in the front-camera preview, without affecting back-camera meal/barcode/scanner photos.
- Meal Scan provider-unavailable responses now use provider-busy copy and do not count toward failed food-photo cooldown attempts.
- Updated meal image and scanner hardening docs and targeted tests.

## 2026-06-24 — Meal image persistence and Meal Scan retry hardening

- Added daily-log idempotency healing so a retry/new save that now has uploaded meal-image metadata updates an existing idempotent no-image log entry instead of returning the stale fallback-icon entry.
- Added a template-log image fingerprint to template log request keys so image-bearing template logs do not reuse stale no-image client action ids.
- Added final save verification in Quick Add and Meals templates: if a composer photo was uploaded, the saved template/log result must contain that persisted image metadata or the save shows a food-photo error instead of silently reporting success.
- Added shared food-image persistence helpers for comparing saved records against expected uploaded image metadata.
- Added Meal Scan failed-attempt protection separate from successful scan credits: successful scans still consume normal Meal Scan usage, while failed/unreadable scans count toward a failed-attempt cooldown only after repeated failures.
- Added a pre-provider Meal Scan usage check so users already out of normal/bonus scan allowance are stopped before a Gemini request is sent, protecting provider costs without charging failed scans.
- Added Meal Scan close confirmation while estimation is in progress, explaining that closing does not cancel a submitted scan and a successful backend completion may still count.
- Preserved the current Gemini prompt text and scanner result photo handoff; Meal Scan photos still flow into the composer photo section through the shared image utility.
- Firebase Functions changed for failed-attempt protection. Deploy `functions:estimateFoodPhoto` and deploy the frontend through Vercel. Firestore rules, Storage rules, and indexes are unchanged.

## MEAL-SCANNER-CAMERA-FLOW-HARDENING-01 — Align Meal Scan retry, quota, and photo handoff behavior

- Hid Meal Scanner retake/capture controls while a captured photo is actively being estimated; retake now appears only after an estimate failure so the estimating state stays clean.
- Attached the captured Meal Scanner photo to the generated meal composer draft so successful Meal Scan results open with the same photo already selected in the meal image section.
- Relaxed Meal Scan protection around failed estimates by reserving daily scan usage only after Gemini returns a usable estimate, while keeping a lightweight request rate limit for provider protection.
- Reduced the default Meal Scan request rate-limit window from 5 seconds to 2 seconds for calmer retry behavior after genuine failures.
- Matched Set Meal Image and Set Profile Image empty-check behavior to scanner camera UX: tapping the check button before capture now shows the existing in-camera status pill with “Take a photo first.” instead of turning the camera surface black.
- Preserved the shared image utility, Firebase Storage meal-image architecture, profile-photo Firestore embedding, Google auth popup restore, scanner provider prompt shape, billing, templates, rules, indexes, and unrelated UI behavior.

## GOOGLE-AUTH-POPUP-RESTORE-01 — Restore desktop Google popup sign-in on deployed hosts

- Restored the June 8 Google auth interaction rule so standard desktop Chrome/Edge-style browsers use Firebase popup sign-in on deployed `fitmacros.app` hosts instead of being forced into same-tab redirect.
- Kept redirect sign-in for popup-fragile contexts such as iOS Safari, desktop Safari, installed standalone PWA windows, and embedded/in-app webviews.
- Kept popup failure fallback to redirect for Firebase popup-blocked/unsupported-storage cases.
- Used the June 8 backup repo as an auth-only reference while preserving the current repo as source of truth; no meal-image, template, scanner, camera, profile-photo, billing, rules, Functions, or Storage architecture was changed.
- Added regression coverage proving `staging.fitmacros.app` standard desktop Chrome resolves to `popup`, not `redirect`.

## MEAL-IMAGE-IDEMPOTENCY-FIX-02 — Stop stale template creates from dropping meal photos

- Fixed the saved-template create idempotency key so uploaded meal-photo metadata, selected food icon, and description are part of the create fingerprint instead of only name/category/macros.
- Added a safety heal in `templateRepo.createTemplate(...)` for deterministic create documents left by the previous stale key shape: if a retry/create with an uploaded image lands on an existing no-image document, the repo updates that document with the incoming uploaded image metadata instead of returning the old no-image template.
- Added regression coverage proving saved-template creates with different uploaded images receive distinct client action IDs, and that stale deterministic template documents are healed when the incoming payload contains a new uploaded image.
- Added template edit coverage proving uploaded food-image metadata is passed into `updateTemplate(...)`.
- Preserved the existing meal-image Storage + Firestore metadata architecture, profile-photo Firestore embedding, scanner/camera shared utility path, template edit no-log guard, Firebase rules, Functions, indexes, quota logic, billing, and unrelated UI behavior.

## MEAL-IMAGE-PERSISTENCE-FIX-01 — Preserve uploaded meal photos across direct logs and templates

- Corrected the Firebase Storage bucket environment value to `fitmacros-219b1.firebasestorage.app` so frontend builds target the default Storage bucket shown in Firebase Console.
- Centralized composer meal-photo save resolution in `foodImageRepo` so pending composer previews must either upload to Storage or fail clearly instead of silently saving logs/templates without an image.
- Kept meal images on Firebase Storage with Firestore metadata only; profile photos remain embedded Firestore data URLs and were not reverted to Storage display reads.
- Cached the just-uploaded meal image download URL after Storage upload so direct logs and saved templates can render their photo immediately after composer close.
- Preserved Firebase Storage error codes and safe upload context when meal-photo upload/download fails, making bucket/rules issues diagnosable instead of hiding every failure behind generic copy.
- Hardened template row action state so stale menu log/favorite/delete feedback cannot leak into the template edit composer, and neutralized unknown menu action copy away from defaulting to “Log failed.”
- Added targeted tests for direct Quick Add image logs, Quick Add save-as-template image persistence, shared food-image save resolution, Storage error diagnostics, image utility, camera fallback, scanner processors, profile photo repo, and template store/repo paths.
- Preserved scanner providers, quota logic, profile photo architecture, Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, and shared camera UI behavior.

## IMAGE-UTILITY-CONSOLIDATION-01 — Route all image inputs through one optimizer

- Consolidated food, scanner, profile, and shared web image optimization into `src/lib/images/imageUtility.js` so the repo has one in-app image utility owner instead of separate optimizer files.
- Routed Meal Image camera capture through the shared image utility and added a defensive `uploadFoodImage` preparation step so raw or oversized food image inputs are optimized before Firebase Storage upload.
- Tightened food-image optimization output below Firestore metadata and Storage rule limits while preserving the full captured frame composition instead of crop/zoom shifting it.
- Moved the camera-unavailable Refresh action into the center of the camera surface with an icon CTA and suppressed unusable zoom/capture controls while the camera is unavailable.
- Added targeted coverage for the single image utility, food image upload preparation, and the centered camera refresh fallback.
- Removed obsolete split image utility files after import/search verification confirmed active callers use the consolidated utility.
- Preserved profile photo Firestore embedding, meal image Storage metadata architecture, camera exact-freeze behavior, scanner quota logic, template edit save guard, Firebase Functions, Firestore rules, Storage rules, indexes, billing, ads, analytics, and PWA runtime behavior.

## SHARED-CAMERA-COMPOSER-FILL-SIZING-01 — Make camera panel fill composer body

- Updated the shared `CameraComposerView` camera panel sizing so camera mode fills the available fixed `BottomComposer` body height instead of using an independent viewport clamp.
- Kept the fix in the shared camera composer CSS so Meal Scan, Set Meal Image, and Profile Image inherit the same sizing behavior without screen-specific hacks.
- Preserved camera controls, footer X/check behavior, fixed dark camera styling, scanner provider logic, barcode scanning, Meal Scan Gemini flow, image persistence, profile photo flow, quotas, Firebase rules, Storage rules, indexes, and Functions.

## SHARED-CAMERA-CONTROLS-SIZING-01 — Centralize camera controls and align modal sizing

- Moved reusable camera zoom, capture, retake, and fallback action controls into `CameraComposerView` so Meal Scan, Set Meal Image, and Profile Image share one complete camera-mode interaction layer.
- Updated Set Meal Image camera mode to use Meal Scan-style zoom presets, a native-camera-style capture button, captured-photo retake, and fixed dark camera controls while keeping final meal image persistence on the Meal Composer final Check.
- Updated Profile Image camera mode to use the same shared camera capture/retry pattern with the circular guide while preserving the existing profile-photo final confirmation and quota behavior.
- Aligned Set Meal Image and Profile Image option composers with the shared fixed `BottomComposer` sizing baseline instead of content-height modal sizing.
- Removed the now-unused local Meal Scanner camera stylesheet after its controls moved into the shared camera composer module.
- Updated camera/menu regression coverage and hardening notes for the title-only Set Meal Image composer and shared camera-control architecture.
- Preserved barcode scanning, Meal Scan Gemini flow, scanner/signup bonuses, rolling quota behavior, template weekly quotas, Firestore rules, Storage rules, indexes, Firebase Functions, billing, ads, analytics, and PWA runtime behavior.

## ASSISTED-CAMERA-DEAD-SHIM-CLEANUP-01 — Remove obsolete scanner camera shims

- Removed the unused `ScannerCameraPanel` shim after all scanner, meal-image, barcode, and profile camera modes moved to the shared `CameraComposerView` / `InAppCameraPanel` camera experience.
- Removed the unused `ScannerCameraPanel.module.css` stylesheet because the shim no longer has consumers and camera styling now lives in shared camera UI modules.
- Removed the unused `NativeScannerCaptureInputs` fallback component because current assisted-entry camera flows use the in-app camera experience and no active source, route, test, script, or config references the native capture shim.
- Preserved scanner behavior, barcode lookup, Meal Scan AI prompt behavior, rolling quota logic, image save flows, Profile Photo behavior, Firestore rules, Storage rules, indexes, and billing logic.

## SHARED-CAMERA-EXPERIENCE-VARIANTS-02 — Make one complete camera mode own all camera variants

- Promoted `CameraComposerView` from a video-panel wrapper into the single complete shared camera experience used by all camera variants.
- The shared camera experience now owns the `BottomComposer`, full camera body, fixed dark camera surface, footer X/check action bar, focus guide, optional status pill, and variant overlay slot.
- Meal Scan now uses the shared camera experience with the status/result pill, zoom controls, capture button, and meal guide.
- Barcode Scan now uses the shared camera experience with the status/result pill, barcode search input overlay, and barcode guide.
- Set Meal Image camera mode now opens the same complete camera experience instead of being nested inside the Set Image picker body. It has no status pill and uses the meal/image guide with the shared footer X/check controls.
- Profile Image camera mode now opens the same complete camera experience with the circular guide and no status pill.
- Camera overlay controls were hardened to stay visually dark and camera-like across app themes while the surrounding composer shell can remain theme-aware.
- Preserved draft-only Meal Image persistence, profile photo confirmation flow, rolling quota logic, scanner quotas, barcode lookup, Meal Scan AI prompt behavior, Firestore rules, Storage rules, and indexes.

## SHARED-CAMERA-COMPOSER-VARIANTS-01 — Unify scanner, meal image, barcode, and profile camera views

- Added a shared `CameraComposerView` wrapper so Meal Scan, Barcode Scan, Meal Image, and Profile Image use the same full camera surface/layout instead of separate embedded camera implementations.
- Kept variant-specific behavior through shared props: Meal Scan keeps scanner status/results and meal framing, Barcode keeps barcode framing and input overlay, Meal Image uses the same large camera view without a status pill, and Profile Image uses the same large camera view with the circular profile guide.
- Reworked Set Meal Image camera mode so it no longer renders as a smaller embedded `Camera` section. It now uses the same camera view scale and bottom X/check rhythm as the scanner camera family.
- Reworked Profile Image camera mode to use the same shared camera view instead of its own smaller camera panel.
- Preserved Meal Image draft-only persistence, profile photo quota behavior, rolling quota logic, scanner quota behavior, barcode lookup, Meal Scan AI prompt behavior, Firestore rules, Storage rules, and indexes.

## MEAL-SCANNER-IN-APP-CAMERA-PRODUCTIZATION-01 — Add in-app Meal Scanner camera flow

- Added a fitmacros-owned Meal Scanner camera composer with in-app live preview, capture button, captured-photo preview, Retake, Use photo, Close, and native-camera fallback controls.
- Reused the shared scanner camera panel instead of creating a disconnected Meal Scanner UI surface.
- Routed Quick Log and Meals Scan actions through the new in-app Meal Scanner composer while preserving the existing native capture input as a fallback.
- Added a shared camera-stream starter for non-barcode scanner flows while preserving the existing barcode decode path.
- Kept the existing `estimateFoodPhoto` Function, image compression, Gemini structured contract, Premium/auth/rate-limit gates, and Meal Composer review/edit step.
- Improved Meal Scanner trust language in generated descriptions to remind users to review before logging.
- Added wait-time-aware scanner cooldown copy and safer backend scanner rate-limit logging without logging images.
- Preserved barcode scanner behavior, barcode cache logic, Quick Log source/category filters, Meals template library behavior, Firestore rules, Storage rules, indexes, billing, and simulator/brain logic.

## MEAL-SCANNER-POST-CAPTURE-UX-ERROR-FEEDBACK-01 — Clarify Meal Scanner processing and failures

- Added an immediate persistent `Estimating meal…` status after the native camera returns a selected food photo to fitmacros.
- Replaced the generic resolved `Action failed.` toast path for scanner failures with direct scanner-specific feedback copy.
- Preserved the current native camera capture flow for this phase while improving the post-capture return-to-app experience.
- Added frontend scanner error-code mapping for provider rate limits, scanner cooldowns, unavailable scanner service, empty estimates, parse failures, missing configuration, transport failures, and auth-required cases.
- Updated the `estimateFoodPhoto` Function error boundary to return stable scanner error codes and human messages for Gemini 429/rate-limit, missing configuration, empty estimates, parse failures, timeout, and generic provider failures.
- Added targeted scanner capture processor tests for processing copy, food-photo error-code mapping, and rate-limit propagation.
- Preserved shared scanner/composer architecture, scanner kcal authority, Quick Log source filters, Meals templates flow, barcode cache behavior, Firestore rules, Storage rules, indexes, billing, and manual food logging behavior.

## MEAL-SCANNER-GEMINI-CONTRACT-HARDENING-01 — Add structured Gemini estimate contract

- Added an explicit structured response schema to the Meal Scanner Gemini request so food-photo nutrition estimates are no longer prompt-only JSON.
- Hardened food-photo estimate normalization so empty or nutrition-free provider responses fail safely instead of opening a misleading Meal Scanner draft.
- Normalized Meal Scanner confidence values to `low`, `medium`, or `high` and marked non-high or noted estimates as review-needed while preserving user review/edit before logging.
- Added backend tests for the Gemini request schema, inline image payload, empty estimate rejection, confidence normalization, and food-photo usability checks.
- Updated scanner hardening documentation with the Gemini secret/env inventory and deployment impact.
- Preserved the existing shared scanner/composer flow, scanner kcal authority, Quick Log and Meals UI, barcode scanner/cache behavior, Firestore rules, Storage rules, indexes, billing, and manual food logging behavior.

## QUICK-LOG-FILTER-COPY-FINALIZATION-01 — Finalize section filter row and concise copy pass

- Completed the shared ActionMenu selected category row polish so no-icon selected rows keep the visual x aligned at the far right.
- Switched selected category rows to neutral menu highlighting instead of accent/green styling.
- Updated Quick Log and Meals section descriptions to concise period-ended copy that fits smaller viewports.
- Preserved Quick Log source filters, section-category filtering, SearchField clear behavior, sticky ad placement, Meal Composer scanner kcal authority, backend Functions, rules, indexes, and storage behavior.

## QUICK-LOG-FILTER-ROW-TOGGLE-01 — Make selected category row toggle itself

- Replaced the separate filter-menu clear button with a shared selected-row toggle behavior: clicking the selected category row clears it, while clicking another row selects the new category.
- Kept the selected category row highlighted and added an inline x indicator as a visual state marker, not a separate button.
- Kept section filter menu rows text-only and preserved the Funnel/FunnelX trigger behavior.
- Preserved SearchField's shared clear button, Quick Log source filters, Recent 10-item behavior, sticky ad placement, Meal Composer placeholder cleanup, backend Functions, Firestore rules, Storage rules, indexes, and scanner/composer logic.

## QUICK-LOG-FILTER-CLEAR-ROW-HIGHLIGHT-01 — Keep selected category filter rows visually neutral

- Removed the special active highlight from selected Quick Log section category rows.
- Kept the selected row's clear x action while allowing normal menu hover/focus highlighting to cover both the label and the x area.
- Preserved Quick Log source filters, section category behavior, ad placement, SearchField clear button reuse, Meal Composer placeholder cleanup, backend Functions, Firestore rules, Storage rules, indexes, and scanner/composer logic.

## QUICK-LOG-SECTION-FILTER-CLEANUP-01 — Clean Quick Log section filters and sticky ad placement

- Removed the active category pill from Quick Log section headers so the count row stays compact.
- Switched the section filter trigger from Funnel to FunnelX whenever a category filter is active.
- Removed icons from section category menu rows and added a selected-row clear affordance using the shared compact clear button.
- Extracted the shared search-field clear x into `CompactClearButton` and migrated `SearchField` to use it.
- Moved the Quick Log ad slot directly under the sticky search/source-filter card so it stays visible above section content instead of sitting below the food sections.
- Removed the default food-name placeholder from the shared meal composer while preserving labels, validation, and field behavior.
- Preserved Quick Log source filters, Recent 10-item behavior, Meals screen filters, scanner kcal/composer logic, backend Functions, Firestore rules, Storage rules, indexes, billing, and manual write logic.

## QUICK-LOG-SOURCE-FILTER-SECTION-CATEGORY-01 — Move Quick Log category filtering into section headers

- Changed the Quick Log top filter from meal categories to source filters: `Templates`, `Recent`, `Favorites`, and `Curated`, with no `All` option.
- Moved meal category filtering into the shared section header layer through a reusable funnel action and active category clear pill beside the item-count pill.
- Increased the Recent section display limit from 5 reusable items to 10 while preserving its existing eligibility rules.
- Lowercased shared search field placeholder/helper text at the `SearchField` component level so touched search boxes stay consistent without screen-specific casing fixes.
- Added shared UI tests for source-style filters, section category filter menus, active category clear pills, and shared search placeholder lowercasing.
- Preserved Meals screen category quick filters, scanner/composer behavior, backend Functions, Firestore rules, Storage rules, indexes, billing, and manual write logic.

## SCANNER-COMPOSER-TITLE-ICON-POLISH-01 — Align scanner-opened composer labels and image affordance

- Removed the visible Barcode field label from the barcode scanner composer while keeping the search field accessible.
- Changed the barcode scanner input placeholder to lowercase: `scan barcode or enter number`.
- Added scanner-source composer title logic so scanner-opened meal composers show `Barcode Scanner` for barcode flows and `Meal Scanner` for meal/photo scan flows.
- Reused the source-aware title logic in both Quick Log and Meals/Templates so only screen intent differs, not scanner-opened composer behavior.
- Replaced the empty meal image slot plus icon with the shared Lucide image icon to make the image affordance clearer.
- Preserved scanner backend, Firestore rules, Storage rules, shared draft contract, billing, and manual food logging behavior.

## SHARED-MEAL-COMPOSER-DRAFT-CONTRACT-01 — Share composer draft lifecycle between Quick Log and Meals

- Added a shared meal composer draft contract for category options, draft defaults, macro calorie calculation, authoritative scanned kcal detection, and auto-calorie eligibility.
- Updated Quick Log Quick Add to use the shared draft contract so scanner-seeded forms preserve scanned calories while manual Quick Add can still auto-fill recommended calories.
- Updated Meals/Templates builder to use the same shared draft contract while keeping its template-first intent and optional Log this now behavior.
- Kept scanner kcal as the source of truth for scanner-opened composers; no macro-derived scanner calorie replacement was introduced.
- Added shared draft tests and preserved the Quick Add regression test proving scanned `kcal: '90'` renders as `90` while the recommendation remains separate.
- Cleaned a duplicate `purpose` key in the touched template image-upload path.

## SCANNER-KCAL-SINGLE-SOURCE-01 — Use scanned food calories as the single source for description and input

- Removed the active Quick Add/template composer workaround that substituted macro-derived calories for scanner results.
- Strengthened scanner result normalization so scanned food calories (`calories`, `kcal`, `energyKcal`, or `energy_kcal`) are normalized once and reused by both the description breakdown and editable `kcal` field.
- Added a regression case where `totals.calories` is `0` but the scanned food item has `kcal: 90`, proving both the description and editable field resolve to `90` from the scanned food payload.
- Preserved backend scanner parsing, Firestore rules, Storage rules, Barcode Scanner UI, camera access, billing, and manual food entry behavior.

## QUICK-ADD-ZERO-KCAL-RENDER-GUARD-01 — Force impossible zero kcal out of the rendered composer field

- Added a Quick Add composer render-boundary guard so scanner-started forms cannot continue showing `0` in the Calories field when entered macros imply a positive recommended calorie value.
- Added a component-level regression test that renders the Quick Add composer with `kcal: '0'`, `8g` protein, `10g` carbs, and `2.5g` fat and verifies the visible Calories field becomes `94.5`.
- Kept backend barcode parsing, Firestore rules, scanner camera UI, and manual entry flows unchanged in this pass.

## QUICK-ADD-CALORIE-LOCK-01 — Stop impossible zero kcal from locking auto-calories

- Fixed Quick Add initialization so `kcal: '0'` with nonzero macros is not treated as a manually edited calorie value.
- Added shared Quick Add calorie helpers so impossible scanner zero-calorie payloads can fall back to macro-derived recommended calories instead of staying locked at zero.
- Added regression tests for the observed case where the composer showed nonzero macros and a nonzero recommended calorie value while the editable Calories field remained `0`.
- Preserved positive scanner calorie values, true zero-calorie entries with zero macros, Barcode Scanner UI, Firestore rule logic, Storage rules, indexes, billing, and manual food entry flows.

## SCANNER-FORM-TOTALS-FALLBACK-01 — Preserve calories from scanner food breakdown

- Fixed scanner result form mapping so an impossible `totals.calories: 0` no longer overrides a valid calorie value already present in the scanner food breakdown.
- Added a regression test matching the observed Caldereta case where the description showed `90 kcal` but the editable Calories field was `0`.
- Left backend scanner parsing, Barcode Scanner UI, camera access, Firestore rule logic, Storage rules, indexes, billing, and manual food entry flows unchanged in this specific fix.

## FIRESTORE-RULES-IMAGE-REGEX-01 — Fix meal image path regex syntax

- Replaced the invalid escaped dot in the Firestore meal image storagePath regex with a character class so the rules editor can publish the rules.
- Fixed the publish blocker reported by Firebase Console at line 41 while preserving the same intended path validation for `meal_images/{uid}/...` WebP/JPEG files.
- Left Quick Add logic, scanner code, Functions, Storage rules, indexes, billing, and unrelated Firestore rule logic unchanged.

## BARCODE-CAMERA-PERMISSIONS-POLICY-01 — Allow app camera access in Vercel headers

- Updated the Vercel `Permissions-Policy` header from `camera=()` to `camera=(self)` so the fitmacros app origin can request camera access for Barcode Scanner.
- Preserved the defensive policy for third-party contexts by allowing only `self` for camera access.
- Left microphone, geolocation, payment policy, Barcode Scanner UI, Meal Scan, Firebase Functions, rules, storage, indexes, backend mapping, and manual food entry flows unchanged.

## BARCODE-DESKTOP-PERMISSION-RETRY-01 — Retry scanner after desktop permission changes

- Added a desktop/laptop-only camera lifecycle retry that restarts Barcode Scanner automatically when camera permission becomes granted while the composer is still open.
- Added focus and visibility-change handling so returning from Chrome camera permission controls can retry the scanner without adding any recovery button or layout change.
- Preserved the approved Barcode Scanner UI exactly: no Start camera button, no new fallback layout, no footer changes.
- Kept mobile/tablet camera behavior unchanged and limited the retry lifecycle to desktop/laptop.
- Kept Barcode lookup, Meal Scan, scanner Functions, rules, storage, indexes, backend mapping, and manual food entry flows unchanged.

## BARCODE-DESKTOP-CAMERA-DIAGNOSTIC-01 — Refine desktop camera startup and permission classification

- Changed desktop/laptop Barcode Scanner startup to request the simplest available camera first with `video: true` before trying ideal resolution constraints.
- Added camera permission-state inspection where supported so the scanner no longer labels every NotAllowedError as browser-blocked.
- Improved non-visual camera error classification for denied, granted-but-not-starting, prompt-failed, unavailable, and camera-in-use states.
- Kept the approved Barcode Scanner UI unchanged after removing the recovery button.
- Preserved mobile/tablet rear-camera-only behavior, Barcode lookup, Meal Scan, scanner Functions, rules, storage, indexes, backend mapping, and manual food entry flows.

## BARCODE-DESKTOP-RECOVERY-REMOVAL-01 — Remove desktop recovery button UI

- Removed the desktop Start camera recovery button and shared camera-panel action slot because it changed the approved Barcode Scanner UI instead of addressing the camera root cause.
- Kept the previously approved scanner camera panel layout, top status overlay, Barcode search field, and composer footer behavior.
- Preserved the shared scanner camera access policy: mobile/tablet rear camera only, desktop/laptop default or external camera.
- Left the actual laptop camera-permission investigation separate from UI changes.
- Kept Barcode lookup, Meal Scan, scanner Functions, rules, storage, indexes, backend mapping, and manual food entry flows unchanged.

## BARCODE-DESKTOP-CAMERA-RETRY-01 — Add desktop camera recovery action

- Added a shared ScannerCameraPanel action slot so scanner camera failures can offer an explicit recovery action without changing the composer footer.
- Added a desktop/laptop-only Start camera retry path for Barcode Scanner so Chrome can retry camera access from a direct user click if the automatic composer-start request does not show a permission prompt.
- Kept mobile and tablet behavior unchanged: rear-camera-only scanner startup still runs automatically with no generic front-camera fallback.
- Allowed camera status overlay text to wrap to two lines so permission and recovery messages are readable instead of being truncated.
- Kept Barcode lookup, Meal Scan, scanner Functions, rules, storage, indexes, backend mapping, and manual food entry flows unchanged.

## BARCODE-CAMERA-ACCESS-01 — Harden scanner camera startup by device class

- Added shared scanner camera access logic so Barcode Scanner owns camera startup before ZXing decoding and can apply different policies by device class.
- Mobile and tablet scanner startup now requests rear/environment camera only and does not fall back to generic front/default camera.
- Laptop and desktop scanner startup now allows the default or external webcam without rear-camera constraints.
- Added clearer camera failure messages for blocked permission, missing camera, camera-in-use, unsupported access, and rear-camera unavailable states.
- Removed the center-circle fallback visual from the shared ScannerCameraPanel so unavailable camera states no longer look like a black scanner target.
- Softened the Barcode scan frame while keeping it a true 1px guide.
- Kept Barcode lookup, Meal Scan, scanner Functions, rules, storage, indexes, backend mapping, and manual food entry flows unchanged.

## COMPOSER-SESSION-HEIGHT-ALL-MODES-01 — Stabilize shared composer height across all modes

- Extended BottomComposer open-session height protection to every shared composer height mode, not only content-height sheets.
- Preserved the initial rendered composer height as the minimum for the open session so Meal Composer, Barcode Scanner, and other shared composers do not shrink after input/search changes or keyboard resize events.
- Allowed composers to grow if content needs more space while preventing unexpected shrink until the composer closes and reopens.
- Kept footer compactness, keyboard field visibility behavior, Barcode Scanner UI, Meal Scan, scanner Functions, rules, storage, indexes, and backend mapping unchanged.

## COMPOSER-KEYBOARD-STABILITY-01 — Keep composer size stable while typing

- Added a keyboard-resize lock inside shared BottomComposer while composer form fields are focused.
- Held the existing sheet height through mobile keyboard open/close viewport resize events so composers do not shrink after typing.
- Listened to visualViewport resize events alongside window resize for better iOS/PWA keyboard handling.
- Kept focused fields scrolled into view without recalculating the sheet smaller during the keyboard session.
- Left composer footer compactness, Barcode Scanner UI, product lookup, Meal Scan, scanner Functions, rules, storage, indexes, and backend mapping unchanged.

## COMPOSER-FOOTER-COMPACT-01 — Remove oversized bottom action area

- Removed the duplicated safe-area padding from the shared BottomComposer footer because the sheet is already offset above the safe area.
- Kept the shared ComposerActionBar X/check buttons unchanged while making the footer container compact.
- Let content-height composers remove the shared sheet min-height so short content no longer creates a large empty bottom section.
- Reduced content-height composer body bottom padding so the gap above the footer does not look like a second footer area.
- Kept Barcode Scanner behavior, product lookup, Meal Scan, scanner Functions, rules, storage, indexes, and backend mapping unchanged.

## BARCODE-SCANNER-FROZEN-PREVIEW-01 — Preserve scanner frame and use shared search field

- Kept the last live camera frame visible after barcode detection so the scanner area no longer turns black while product lookup runs.
- Replaced the Barcode text field with the shared SearchField pattern while preserving the Barcode label.
- Added numeric keyboard support to the shared SearchField so barcode fallback entry stays number-focused.
- Kept the Barcode field unfocused when the scanner composer opens.
- Kept confirmed barcode results flowing into the original editable meal composer.
- No scanner Functions, Firestore rules, Storage rules, indexes, billing, Meal Scan flow, or backend barcode mapping was changed.

## BARCODE-SCANNER-ALIGNMENT-01 — Align barcode scanner composer with meal composer primitives

- Made the Barcode Scanner composer content-height based so short scanner content no longer leaves a large empty sheet area.
- Prevented the barcode input from auto-focusing when the scanner opens by focusing the composer container instead.
- Reused the same meal-composer control class on the Barcode field so the textbox matches the existing meal composer input treatment.
- Kept the Barcode field numeric-only with mobile numeric keyboard hints and digit normalization.
- Reduced the scanner guide frame to a 1px accent border and removed the heavy overlay effect.
- Kept scanner result flow unchanged: confirmed barcode details still open in the original editable meal composer.
- No scanner Functions, Firestore rules, Storage rules, indexes, billing, Meal Scan flow, or backend barcode mapping was changed.

## BARCODE-SCANNER-LAYOUT-01 — Compact barcode scanner composer layout

- Reduced the shared BottomComposer footer height/padding so the shared X/check action area no longer reserves excessive vertical space.
- Compacted the Barcode Scanner composer so status, camera preview, and Barcode input fit together without unnecessary internal scrolling.
- Replaced the custom barcode input with the shared text-entry control and labeled it Barcode.
- Kept barcode input numeric-only by normalizing typed values to digits and using numeric mobile keyboard hints.
- No scanner Functions, Firestore rules, Storage rules, indexes, billing, Meal Scan flow, or backend barcode mapping was changed.

## BARCODE-SCANNER-COMPOSER-01 — Dedicated barcode scanner interface

- Added a dedicated Barcode Scanner composer that follows the shared bottom-composer visual pattern while keeping product details in the original editable meal composer.
- Barcode now opens a live camera scanner composer with concise status text, manual barcode input, and the shared X/check footer actions.
- Detected barcode values populate the manual barcode field and hold lookup results temporarily until the user confirms with the check button.
- Confirming a ready barcode result closes the scanner composer and opens the original Quick Log or Meals/Templates composer with editable product details.
- Kept Meal Scan separate as the native meal-photo capture path and did not change scanner Functions, Firestore rules, Storage rules, indexes, or billing.

## SCANNER-COMPOSER-REMOVAL-01 — Direct capture flow before barcode UI redesign

- Renamed the shared Scan add-menu item to Meal Scan for both Quick Log and Meals/Templates.
- Removed the temporary Barcode/Food Scan composer layer so scanner capture now processes directly from the shared add menu into the existing editable food composer.
- Moved scanner capture processing into a shared assisted-entry processor instead of keeping API/compression/decode flow inside UI composer components.
- Preserved native capture inputs, image compression before meal-photo analysis, barcode image decoding, backend scanner APIs, and editable review before save/log.
- No scanner Functions, Firestore rules, Storage rules, indexes, billing, or unrelated screens were changed.

## SHARED-FOOD-ADD-MENU-01 — Shared action hover and food add-menu cleanup

- Matched the shared ActionMenu hover and keyboard-focus background to the More menu row highlight token.
- Kept the Manual, Barcode, and Meal Scan labels/icons in one shared assisted-entry menu config used by both Quick Log and Meals/Templates.
- Simplified the shared add menu by removing descriptions from Manual, Barcode, and Scan in both shared top sections.
- Updated the shared add menu icons to SquarePen, ScanBarcode, and ScanSearch through the shared app icon catalog.
- No scanner backend, manual logging, template builder, billing, rules, storage, indexes, or unrelated screen behavior was changed.

## SCANNER-HARDENING-01 — Native scanner capture and barcode nutrition basis fixes

- Replaced the food photo scanner's custom in-app camera preview and extra Analyze Photo confirmation with native device capture followed by automatic compressed-photo analysis.
- Added native capture handoff for Barcode and Scan menu actions in Quick Log and Meals/Templates while preserving the existing Manual add paths and editable shared composer flow.
- Kept manual barcode entry always available and added captured-image barcode decoding before server lookup so failed scans can fall back without blocking the user.
- Hardened Open Food Facts barcode mapping so serving nutrition is preferred, per-100g nutrition is scaled to parsed serving grams when possible, and true per-100g fallbacks are clearly labeled as review-needed.
- Versioned cached barcode scanner mappings so older incorrectly mapped barcode cache records are ignored and refreshed.
- Preserved valid zero macro values from scanner results so editable composer fields do not turn 0g protein/carbs/fat into blanks.
- No unrelated manual logging, template saving, onboarding, ads, analytics, billing checkout, Firestore rules, Storage rules, or index behavior was changed.

## MEAL-DESCRIPTION-CLEANUP-01 — Conservative meal description cleanup before save

- Added a shared domain helper for cleaning meal description text before saving.
- Template and daily-log normalization now remove control characters, normalize whitespace and line breaks, collapse excessive blank lines, remove spaces before punctuation, preserve the existing 2,000-character limit, and capitalize only the first basic lowercase letter.
- The cleanup does not use AI, does not rewrite the user's wording, and keeps adjustment entries description-free.
- Added domain tests for the helper, template saves, daily-log saves, and adjustment-entry behavior.
- No food-details modal UI, composer layout, Firestore rules, Storage rules, Functions logic, Premium, Admin, or Paddle behavior was changed.

## TEMPLATE-ACCESS-SERVER-JOBS-01 — Premium template locks and generic Server Jobs admin

- Added `templateAccessReconciliationQueue/{uid}` as the server-owned due-work queue for reconciling saved-meal/template access after Premium status changes.
- Added `scheduledTemplateAccessReconciliation` so Free users keep their 10 most recently used/updated/created templates available while older templates remain visible but Premium-locked.
- Added `syncTemplateAccessQueueOnPremiumEntitlementWrite` and template-write queue refreshes so Premium upgrades, expiries, and template edits update downstream access state without client ownership.
- Updated Quick Log and Meals/Templates surfaces so locked templates stay visible with the shared golden Premium lock treatment and open the Premium prompt instead of logging.
- Added server-owned template access fields to Firestore rules while preventing clients from writing or changing those fields.
- Generalized Admin System Health and job monitoring from Auto-log-only to Server Jobs with selectable Auto-log Backfill, Premium Billing Reconciliation, and Template Access Reconciliation details and logs.
- Added Firestore index support for `templateAccessReconciliationQueue` due-work processing.
- No template deletion, manual food logging, onboarding, account deletion, or unrelated billing checkout behavior was changed.

## PREMIUM-RECONCILIATION-QUEUE-01 — Queue-first Premium billing reconciliation

- Reworked Premium billing reconciliation to follow the same future-proof due-work pattern as server Auto-log.
- Added `premiumBillingReconciliationQueue/{uid}` as the server-owned queue for Premium billing reconciliation work.
- `scheduledPremiumBillingReconciliation` now processes due queue records by `eligible + nextRunAt` instead of querying entitlement collection groups.
- Added per-queue-record locks, retry backoff, queue completion metadata, and Admin job-run summaries for backlog visibility.
- Added `syncPremiumBillingQueueOnPremiumEntitlementWrite` so entitlement writes refresh the Premium reconciliation queue without client ownership.
- Added the Firestore composite index for `premiumBillingReconciliationQueue` due-record processing.
- Kept the one-trial checkout authority and backend Premium access decisions from the previous Premium authority phase.

## PREMIUM-GATE-EXPIRY-01 — Expiry-aware Premium gating hardening

- Added expiry-aware Paddle entitlement validation so Premium gates stop granting access after stored `currentPeriodEnd` / `trialEndsAt` timestamps pass.
- Hardened backend Premium eligibility checks used by Admin metrics, Auto-log scheduling, and account deletion active-subscription blocking.
- Added the scheduled `scheduledPremiumEntitlementExpirySweep` backend job to downgrade stale active Paddle entitlement docs to free after expiry.
- Added a defensive Premium re-check inside scheduled Auto-log execution so stale due schedule docs cannot create entries after Premium access expires.
- Added Firestore indexes for active entitlement expiry sweep queries by `currentPeriodEnd` and `trialEndsAt`.
- Added frontend and backend tests covering active, expired, trialing, past-due grace, and stored entitlement expiry behavior.

## ADMIN-18 — Daily User Movement chart hardening

- Replaced the Admin cumulative `Users Trends` chart with `Daily User Movement` so the chart shows daily progress instead of repeating total KPI cards.
- Daily User Movement now reports New Users, New Free, Premium Starts, and Premium Ends for the selected range.
- Kept User KPIs as the current state view: Total Users, Total Premium, Total Free, and Active Users (7d).
- Kept Growth KPIs as the current health view: Conversion Rate, New Users (7d), Activation Rate, and Active Rate (7d).
- Updated Admin chart footer totals to summarize movement inside the selected range instead of showing unrelated average active/conversion values.
- Premium Starts use premium entitlement start timestamps where available; Premium Ends use ended/cancelled/expired/current-period-end metadata only when the entitlement is no longer active.
- No manual food logging, deletion, auto-log creation flow, Firestore rules, Firestore indexes, or checkout behavior was changed.

## ADMIN-17 — User KPI and Growth KPI metric clarity

- Renamed the Admin `User Metrics` subsection to `User KPIs` and kept it focused on Total Users, Total Premium, Total Free, and Active Users (7d).
- Added a new `Growth KPIs` subsection for Conversion Rate, New Users (7d), Activation Rate, and Active Rate (7d).
- Changed Admin total user metrics to use Firestore `users/{uid}` profile documents rather than Firebase Auth users so the product dashboard reflects app users.
- Added Active Users (7d) from recent daily-log activity and Growth KPI rates from Firestore profile/onboarding/premium data.
- Updated Job Logs to label the timestamp column as `When (Local)` and clarify that times use the browser timezone.
- Preserved the existing Admin trend chart as daily snapshot values; Total/Premium/Free remain cumulative snapshots, while Active is a 7-day activity count snapshot.
- No manual food logging, auto-log creation flow, billing entitlement writes, Firestore indexes, or Stripe/Paddle checkout behavior was changed.

## AUTOLOG-SERVER-03C — Manual logging compatibility hotfix

- Fixed server-created auto-log entries, auto-log slots, and daily summaries to use the same `writeScope` schema metadata required by Firestore rules.
- Added legacy `clientMutationScope` compatibility in Firestore rules for existing server-created auto-log documents so manual logging and deleting can recover without a broad data repair scan.
- Added server-side cleanup for the legacy `clientMutationScope` field whenever auto-log schedule processing touches existing auto-log slots or daily summaries.
- Capped Admin job-run history to the latest 48 records by pruning older `adminJobRuns` documents after a new job run is saved.
- Kept the Admin job-log table at the latest 48 runs with an internally scrollable height of roughly 10 visible rows.
- Kept Admin Users Trends on compact Insights-style month/day labels and shared chart axis handling.
- No client-side recurring auto-log entry writer was reintroduced; manual food logging remains client-side and immediate.

## AUTOLOG-SERVER-03 — Admin job logs and schedule eligibility sync

- Added profile and premium-entitlement Firestore triggers so server auto-log schedule eligibility is refreshed when onboarding/timezone/profile state or premium entitlement state changes.
- Expanded auto-backfill job-run summaries with compact operational counters for due schedules, checked schedules, missing entries, existing entries, created entries, deleted skips, seeded schedules, write-limit state, and runtime.
- Added a compact Admin Auto-backfill Job Logs table with client-side CSV download for the latest fetched job-run rows.
- Updated Admin Dry Run / Run Job to refresh the true post-run backend overview and job logs after completion.
- Removed the Admin Users Trends first/last-only x-axis override so the shared ChartFrame axis handling is used while preserving latest-point line labels.
- No client-side recurring auto-log entry writer was reintroduced; manual food logging remains client-side and immediate.

## AUTOLOG-SERVER-02B — Firestore index manifest cleanup

- Removed unnecessary single-field index declarations from `firebase.indexes.json` so Firestore index deployment is not blocked by indexes that should be controlled by Firestore single-field settings.
- Kept the required `autoLogSchedules` composite index for the due schedule query used by scheduled auto-log backfill.
- No app logic, Functions code, Firestore rules, or UI behavior was changed in this cleanup.

## AUTOLOG-SERVER-02 — Due schedule queue and immediate server sync

- Added the `autoLogSchedules` queue/index so scheduled auto-log can query only eligible due records instead of scanning all premium users every 30 minutes.
- Added `syncAutoLogScheduleOnTemplateWrite` so recurring template saves/deletes update the server schedule queue automatically.
- Added `syncMyAutoLogNow` so saving a recurring auto-log template can immediately ask the server to create today's due entry for that signed-in user only.
- Updated template save/update actions to call the user-scoped server sync after recurring auto-log templates are saved, then refresh Today when the server sync succeeds.
- Updated `scheduledAutoLogBackfill` to process due schedule docs and advance `nextRunAtUtc` after each processed schedule.
- Kept Admin Dry Run / Run Job as recovery tools, with manual runs seeding schedule docs for existing premium templates before checking due schedules.
- Updated Admin Auto-backfill Job fields so the page shows due schedules and schedules checked instead of implying a broad user scan.
- Added the Firestore composite index needed for eligible due schedule queries.
- No client-side recurring auto-log entry writer was reintroduced; the client still only saves configuration, requests server sync, and reads refreshed logs.

## ADMIN-16 — Admin chart legend and mobile job actions correction

- Kept the Users Trends legend on one row now that labels are short.
- Removed the smaller-viewport legend two-row override.
- Fixed the Auto-backfill responsive action width so Dry Run and Run Job remain one field-column wide on larger layouts but expand to full width when job fields collapse to one column.
- Cleaned the Admin CSS media block for the job action helper introduced during the final UI pass.
- No Firebase Functions, Firestore rules, billing entitlement writes, scheduled auto-log runner, Stripe cleanup, or client backfill behavior was changed.

## ADMIN-15 — Admin trends final UI polish

- Updated Users Trends colors so Active uses the theme accent, Premium uses the premium accent, Total uses a neon blue, and Free keeps the existing muted/free color.
- Added lightweight endpoint label separation for close final values, including short leader lines when labels need to be shifted away from overlapping points.
- Adjusted the Auto-backfill action group to match exactly one two-column field width on larger viewports and expand to full width on smaller viewports.
- Kept Dry Run and Run Job disabled until the backend dry-run/run job endpoints are implemented safely.
- No Firebase Functions, Firestore rules, billing entitlement writes, scheduled auto-log runner, or client backfill behavior was changed.

## ADMIN-14 — Admin chart calendar state simplification

- Removed the separate `7D` chart reset button so the chart header only uses Refresh and Calendar controls.
- Moved the calendar icon after the chart refresh control, matching the requested control order.
- Made the chart calendar default to the current last-seven-days range when opened from the default state.
- Changed chart refresh so it resets the calendar range back to last seven days and fetches fresh seven-day chart data.
- Preserved automatic chart fetching when a new custom calendar range is applied.
- No Firebase Functions, Firestore rules, billing entitlement writes, scheduled auto-log runner, or client backfill behavior was changed.

## ADMIN-13 — Admin chart range formatting and job action sizing

- Updated the Users Trends range subtitle and x-axis date labels to use the app date display format instead of raw ISO date text.
- Changed chart x-axis ticks to show the range boundaries instead of only the latest date, while keeping latest-point value labels on the data lines.
- Kept the shared CustomRangeModal path in place and preserved the chart-local calendar trigger.
- Adjusted Auto-backfill Job actions so Dry Run and Run Job occupy half of the available section width together on larger viewports.
- Moved the Dry Run / Run Job helper directly under the buttons inside the same right-aligned action area.
- No Firebase Functions, Firestore rules, billing entitlement writes, scheduled auto-log runner, or client backfill behavior was changed in this pass.

## ADMIN-12 — Admin chart range and action clarity cleanup

- Renamed the chart title to `Users Trends` as requested.
- Added a small shared-button `7D` reset control before the chart calendar icon so custom ranges can return to the default seven-day view quickly.
- Kept the custom range control icon-only and adjusted shared CustomRangeModal positioning so left-side triggers open forward inside the available app viewport instead of extending backward beyond the content area.
- Reworked Plan Simulator options to use shared Button variants, with the selected plan rendered as the shared CTA/primary button.
- Kept Dry Run and Run Job using shared Button variants and added a short helper explaining that Dry Run previews missing entries while Run Job creates them.
- No backend job execution, scheduled auto-log runner, client backfill removal, Firebase rules, or billing entitlement writes were changed.

## ADMIN-10 — Admin section-scoped refresh controls

- Changed Admin auto-refresh behavior so Overview, User trends, and Auto-backfill load automatically only once per browser session, then reuse the session cache for later revisits in that same session.
- Added section-scoped RefreshCcw controls to the Overview and Auto-backfill Job headers beside their expand/collapse controls.
- Kept User trends on its existing chart-local refresh control so chart refresh remains independent from Overview and Auto-backfill.
- Decoupled refresh handling so Overview refresh preserves chart data, chart refresh preserves current user totals, and Auto-backfill refresh updates job/audit summaries without forcing the whole Admin page to reload.
- No Firebase Functions, Firestore rules, metrics aggregation logic, scheduled auto-log job, client backfill behavior, or billing state was changed in this pass.

## ADMIN-09 — Admin metrics snapshot backend wiring

- Wired `adminGetOverview` to return real cached admin metrics instead of only UI-ready placeholder values.
- Added a five-minute admin dashboard snapshot cache so repeated Admin refreshes do not repeatedly recompute user totals.
- Added daily admin metric snapshot writes under `adminMetricsDaily` so the User trends chart can build a low-read seven-day/custom-range trend from aggregate documents.
- Updated the Admin chart refresh/custom-range requests to call `adminGetOverview` with chart-local range parameters and force refresh only from the chart refresh/custom range action.
- Current totals now derive from Firebase Auth user count plus premium entitlement documents; active users/time-spent remain `0` until a real session/activity source is added.
- Did not add the scheduled auto-log backfill runner or remove client-side backfill in this phase; that remains a dedicated backend migration with timezone queueing, locks, idempotent writes, and manual recovery controls.

## ADMIN-08 — Admin overview command center and plan simulator alignment

- Removed the Admin-wide quick filter so Overview, user metrics, and auto-backfill jobs remain current-state sections instead of range-filtered sections.
- Reworked Overview into System Health, User Metrics, and Plan Simulator subsections with shared mini-card and section patterns.
- Added Online/Offline System Health cards for Internet, Firebase, Paddle, and Admin API without percentages or a combined health score.
- Added admin plan simulation modes for Actual, Free, and Premium so admins can test free/premium gating without writing Paddle or entitlement state.
- Moved User trends range controls into the chart, defaulted the chart to seven days, added chart-local custom range and refresh controls, and labeled only the latest data point values.
- Kept Auto-backfill Job independent from chart range and placed Dry Run/Run Job controls inside the job body with secondary/CTA button styling.
- Added Paddle billing health to the admin overview API payload.
- Intentionally left scheduled server-side auto-log backfill and client-backfill removal for a dedicated backend phase because that work needs timezone-aware due queues, idempotent writes, locks, and rollout safety.

## ADMIN-07 — Admin shared overview, chart, and custom range modal alignment

- Fixed the shared CustomRangeModal positioning so the History/Admin date modal clamps inside the app content viewport on large screens.
- Made the shared custom range modal close on outside tap and scroll intent.
- Reworked Admin into shared patterns: system controls row, History-style Overview section, shared chart frame, and Profile-style Auto-backfill Job section.
- System Health now reflects loaded backend admin health states instead of a hardcoded percentage.
- Moved Dry Run and Run Job controls into the Auto-backfill Job body while keeping them disabled until backend job locking/runner support exists.
- No Firebase Functions, Firestore rules, billing documents, auto-log writes, or backend metrics aggregation was changed.

## ADMIN-02 — Admin backend authority, audit logs, and job infrastructure

- Added backend admin helpers for Firebase ID-token admin claim validation, admin audit payloads, admin job-run payloads, and client-safe serialization.
- Added admin-only Cloud Functions: `adminGetOverview`, `adminGetAuditLogs`, and `adminGetJobRuns`.
- Connected the Admin Screen to the backend overview, audit-log, and job-run APIs while keeping user lookup, roadmap/feature request CRUD, auto-log execution, billing writes, and impersonation disabled.
- Added Firestore rules for `adminAuditLogs` and `adminJobRuns`: admins can read, normal users cannot read, and all client writes remain blocked so backend/Admin SDK remains the write path.
- Added a Firebase Admin SDK helper script in `functions/scripts/set-admin-claim.mjs` plus an `npm run admin:set-claim` script to promote or remove admin access by email or UID.
- Updated admin hardening docs with the Phase 3 authority model, deployment notes, and admin-claim setup commands.
- No public marketing pages, authenticated user tabs, billing logic, auth-provider flows, roadmap storage, feedback storage, food logging, auto-log execution, simulator/engine, ads, or analytics behavior were changed.

## ADMIN-01 — Admin authority route and compact screen

- Added Firebase custom-claim normalization and auth-store state for server-issued admin access (`admin`, `adminRole`, and optional `adminScopes`).
- Registered `/admin` as a protected, non-public app route and kept it out of public route maps, sitemap surfaces, and public navigation.
- Added the first real compact `AdminScreen` with collapsible sections for overview, system health, user lookup/support, auto-log maintenance, admin jobs, audit logs, roadmap/public content, feature requests, auth/email/billing operations, and dangerous actions.
- Added access-denied, claim-loading, claim-refresh, and claim-failed states so normal users cannot use the admin screen and owner admins can refresh server-issued claims after setup.
- Documented the admin authority model and intentionally left backend admin APIs, Firestore admin collections, roadmap/feedback CRUD, user lookup, audit/job reads, auto-log execution, billing writes, and impersonation disabled until their own phases.
- No public marketing pages, authenticated user tabs, billing logic, auth-provider flows, Firebase Functions, Firestore rules, food logging, auto-log execution, simulator/engine, ads, or analytics behavior were changed.

## 2026-06-16 – Test expectation alignment for current product contracts

- Updated public footer content tests to match the current metadata-safe footer contract: 5 company links, 3 legal links, and 4 social labels.
- Updated the template management-limit test to seed usage in the active runtime week instead of a fixed historical week so the weekly free-plan guard is tested deterministically.
- Updated `ProfileOnboardingBaselineCard` tests for the approved collapsed-by-default Profile section behavior by expanding the onboarding section before asserting fallback and saved baseline fields.
- No runtime product behavior, authenticated app UI, landing images, Firebase logic, billing logic, analytics, ads, or simulator/engine code was changed.

## 2026-06-16 – Public mobile overlay and bottom-scroll stabilization

- Unmounted the public mobile navigation overlay when closed so an invisible fixed layer cannot sit over the page during mobile zoom.
- Added a near-bottom guard to the public header idle-reveal behavior so the header no longer fights the scroll position when the public page is bottom-clamped.
- Kept the existing public header hide/reveal pattern and did not touch Hero images, authentication logic, authenticated screens, onboarding, Firebase, billing, analytics, ads, or simulator/engine code.

## 2026-06-16 – Landing hero crop source correction

- Replaced the active Hero WebP assets with optimized WebP exports made directly from the exact three approved ChatGPT crop images shared in the review thread.
- Preserved the approved visual compositions instead of manually re-cropping from the master image again.
- Kept the output optimized for fast loading while matching the approved desktop, tablet, and mobile crop previews.

## PUBLIC-38 — Hero/Premium visual alignment and landing premium semantics

- Refined the active Hero WebP assets in `public/brand/` so the flooring reads closer to the darker Premium treatment, with the blue/green glow below the phone neutralized across desktop, tablet, and mobile variants.
- Added a restrained sharpening pass focused on the Hero phone and a subtle darkening pass on the device frame/bezel so the hardware feels crisper while the in-app screen stays bright.
- Preserved the restored approved Hero compositions instead of swapping screenshots, re-framing the layout, or introducing hard masked seams.
- Audited the landing Premium section typography semantics and replaced hard-coded Premium text colors with semantic landing variables derived from shared typography tokens so the section responds correctly to theme changes while staying readable over the dark image treatment.
- No authenticated product screens, onboarding logic, billing/subscription flows, Firebase behavior, analytics, ads, or hosting configuration were changed in this pass.

## PUBLIC-37 — Restored hero asset cleanup and staging 403 investigation

- Used the restored approved Hero WebP assets as the source of truth, then cleaned only the active Hero files in `public/brand/` instead of introducing regenerated mockups or swapping in a dulled app screenshot.
- Neutralized the residual blue/green floor glow below the Hero phone across the desktop, tablet, and mobile Hero images while keeping the screen content crisp and preserving the brighter in-app text/colors.
- Applied a subtle edge-only sharpening/bezel-darkening pass to the Hero phone so the device reads a little crisper and darker at the frame without broadly dulling the app screenshot itself.
- Removed stray test overlay images from the repo root: `test_desktop_overlay.webp`, `test_tablet_overlay.webp`, and `test_mobile_overlay.webp`.
- Investigated the reported mobile `403: Forbidden` issue on `staging.fitmacros.app`: the symptom occurs before the app loads and matches a hosting/platform-level denial page rather than an app-route/runtime error. The repo still uses the expected SPA rewrite in `vercel.json`, so this needs verification in the deployment platform settings/logs (for example deployment protection, firewall/WAF, custom-domain assignment, or preview-domain access rules) rather than a code-path fix inside the app.
- Did not change authenticated screens, onboarding, billing, Firebase logic, simulator/engine logic, ads/analytics, or add new auth-provider implementation in this pass.

## PUBLIC-36 — Landing image neutralization and CTA sizing correction

- Cleaned the active Hero WebP assets directly to reduce the green/blue floor glow beneath the phone and align the Hero image treatment with the neutralized Premium background assets.
- Darkened `fitmacros-landing-workflow.webp` itself so the Log/Learn/Adjust mockup image reads closer to the darker public landing visual system.
- Increased smaller-viewport spacing between the Log/Learn/Adjust text stack and its phone image so the visual does not sit too close to the copy.
- Reined in mobile Hero CTA sizing: `Explore Features`, `Start Tracking`, and `View Plans` now share the same landing CTA width/height instead of the Hero buttons expanding full-width.
- Kept the smaller-viewport Hero CTA order as requested: `Explore Features` first, then `Start Tracking`.
- Prevented the Premium headline from breaking as `See the` / `full picture.` by keeping `See the full` together while preserving the displayed copy.
- Scope intentionally remained public landing UI/assets only; no auth-provider logic, authenticated screens, onboarding, Firebase, billing, simulator/engine, ads/analytics, PWA/service worker, or Workflow layout art direction was changed.

## PUBLIC-35 — Premium image cleanup and small-viewport auth/hero polish

- Cleaned the active Premium background assets to reduce the bluish/greenish floor glow beneath the phone/mockup so the section reads lighter and more consistent with the hero image treatment.
- Tuned Premium small-viewport copy sizing so the headline prefers a longer first line such as `See the full` instead of breaking after `See the`.
- Kept Premium right-aligned on the copy side while preserving more visual room for the left-side phone/mockup image on smaller viewports.
- Updated the mobile landing hero CTA layout to stack buttons vertically with `Explore Features` first and `Start Tracking` second.
- Removed the visible login email label and placeholder while still using the shared `PublicFormField`; the label remains accessible and browser-native required validation remains active.
- Intentionally did not implement Facebook Firebase auth or email magic-link logic in this UI/image correction pass, and did not touch authenticated screens, onboarding routing, billing, simulator/engine, ads/analytics, PWA/service-worker logic, or Workflow art.

## PUBLIC-31 — Landing Premium correction and sign-in shell polish

- Rebuilt the active Premium background viewport assets from the approved Premium master image with gentler crops so the desktop asset no longer uses the overly wide crop that removed too much top/bottom context.
- Removed the green/accent radial ambient layer from the Premium band and switched the landing hero/Premium readability overlays to neutral black gradients so the approved images are not visually tinted on smaller viewports.
- Increased Premium desktop breathing room and tightened the mobile/tablet Premium grid alignment so the headline/subtext and `View Plans` button stay proportionate instead of separating awkwardly.
- Updated the shared public secondary button variant to use medium font weight so secondary CTAs read lighter than primary actions.
- Corrected the public login route presentation without changing auth logic: the login route no longer renders the full public footer, the inner duplicate fitmacros logo was removed, the heading now uses `Sign in to continue`, and the auth card uses the shared public card edge/radius treatment.
- Extracted the Contact/Feedback social block into `PublicConnectSection` and reused it on Login so the `Connect with us` area is shared instead of duplicated.
- Fixed public desktop nav centering when the `/login` route hides the header Sign In CTA by using a shared three-column public header layout at desktop widths.
- Intentionally did not include the Facebook or magic-link auth-provider implementation in this correction pass; those remain a later auth-provider phase after the public UI corrections are approved.
- Intentionally did not touch authenticated screens/pages, authenticated top nav, authenticated stores, More menu, onboarding, billing, Firebase, simulator/engine, ads/analytics, PWA/service-worker logic, or Workflow art.

## PUBLIC-30 — Minimal sign-in correction

- Reworked the sign-in page again after visual review to remove the extra product/reassurance treatment and keep the interface as a simple centered login card.
- Kept one clear Google sign-in CTA, the fitmacros brand mark, concise page copy, blocked-browser/auth-error messaging, and Terms/Privacy links.
- Simplified the shared public auth shell card to a narrower, calmer public/auth primitive with no decorative overlay or split-panel treatment.
- Kept auth behavior unchanged: `onLogin`, `loading`, `authError`, blocked-browser guidance, disabled state, and public legal-link navigation are preserved.
- Updated the LoginScreen test expectations to reflect the intentionally minimal sign-in page.
- Documented the actual active public asset inventory in `docs/dev-rule/paddle-sandbox-billing.md` so older Contact/Feedback hero notes are clearly historical and not treated as current source of truth.
- Validation: `npm install --no-audit --no-fund` passed; `npm run build` passed; targeted `LoginScreen` and `Button` tests passed with a single-fork Vitest run; targeted ESLint on touched JS files passed while CSS files were ignored by ESLint config; `npm run lint` and full `npm run test` were attempted and timed out in the sandbox.
- Intentionally did not touch authenticated screens/pages, authenticated top nav, authenticated stores, More menu, onboarding, billing, Firebase, simulator/engine, ads/analytics, PWA/service-worker logic, landing Workflow art, or landing business logic.

## PUBLIC-29 — Landing audit cleanup and sign-in page revamp

- Verified the current landing implementation against the actual code before changing public/auth UI: hero copy, Premium copy, viewport-specific hero/Premium WebP assets, shared `publicSecondary` Premium CTA, shared SPA-style public CTA navigation, and 1px landing section seams are present.
- Confirmed the 3-feature row, Workflow section, and `public/brand/fitmacros-landing-workflow.webp` were intentionally left unchanged.
- Simplified the sign-in page into a calm public/auth entry panel with shorter copy, one clear Google sign-in CTA, compact legal text, and no feature-list/testimonial/pricing detours.
- Kept auth behavior unchanged: `onLogin`, `loading`, `authError`, blocked-browser guidance, Google button disabled state, and public Terms/Privacy navigation are preserved.
- Moved the Google sign-in CTA onto the shared `Button` primitive using the public button system so the sign-in action shares public interaction behavior instead of maintaining a separate custom button state.
- Updated the shared public auth shell styling to align the login panel with the current dark public/landing visual language while keeping the primitive scoped to public auth layout.
- Removed unused public brand assets after audit: `fitmacros-contact-hero.webp`, `fitmacros-feedback-hero.webp`, `fitmacros-mark-monochrome.svg`, `fitmacros-landing-hero.webp`, and `fitmacros-landing-premium-bg.webp`.
- Documentation correction: the active landing implementation now uses only viewport-specific hero/Premium assets: `fitmacros-landing-hero-desktop/tablet/mobile.webp` and `fitmacros-landing-premium-bg-desktop/tablet/mobile.webp`. The older single fallback files were removed because current code does not reference them.
- Intentionally did not touch authenticated screens/pages, authenticated top nav, authenticated stores, More menu, onboarding, billing, Firebase, simulator/engine, ads/analytics, PWA/service-worker logic, or Workflow art.
- Validation: `npm install` passed with the existing 6 high-severity advisories; `npm run lint` passed; `npm run build` passed; targeted `Button` and `LoginScreen` tests passed; targeted `publicContentRuntime.test.js` was re-run and still has the pre-existing footer legal-link count mismatch; full `npm run test` was attempted and timed out in the sandbox.

## PUBLIC-28 — Shared public CTA navigation and landing divider audit

- Audited landing-page section divider declarations and found no landing-section border widths above `1px` in the landing CSS region.
- Added a shared public navigation helper for internal public-route CTAs so public buttons use SPA navigation instead of `window.location.assign` reloads.
- Routed the landing Premium `View Plans` CTA through the same public navigation path used by the public nav, Features, Pricing, and other internal public CTAs.
- Updated Landing, Features, Pricing, and About public CTA handlers to use the shared helper and preserve modifier-key/native link behavior where applicable.
- Validation: `npm install` passed with the existing 6 high-severity advisories; `npm run lint` passed; `npm run build` passed; targeted `Button`, `LoginScreen`, and `useRouteResolution` tests passed; `publicContentRuntime.test.js` still has the pre-existing footer legal-link count mismatch; full `npm run test` was attempted and timed out in the sandbox.
- Did not touch authenticated pages, authenticated nav, stores, More menu, onboarding, billing, Firebase, simulator/engine, ads/analytics, PWA/service-worker logic, Workflow image, or Premium background assets.

## PUBLIC-27 — Landing copy, Premium mockup background, and divider polish

- Updated landing hero copy to `Track. / Reflect. / Stay consistent.` with the shorter calorie-and-macro clarity subtext.
- Kept the 3-feature row and Workflow section unchanged.
- Replaced the Premium food-photo background assets with optimized WebP crops from the approved Premium phone/mockup master image.
- Updated Premium copy to `See the full picture.` with `Auto-logging. Full history. Smarter simulations.` while keeping the shared `publicSecondary` View Plans button.
- Updated the final CTA copy to focus on building better nutrition habits with a calmer workflow.
- Added explicit Premium/final divider polish so section seams remain 1px and the Premium-to-final separator is visible.
- Responsive strategy: desktop uses `fitmacros-landing-premium-bg-desktop.webp`, tablet uses `fitmacros-landing-premium-bg-tablet.webp`, and mobile uses `fitmacros-landing-premium-bg-mobile.webp`; CSS keeps the mockup anchored left with darker right-side copy space.
- Validation: `npm install` passed with the existing 6 high-severity advisories; `npm run lint` passed; `npm run build` passed; targeted `Button` and `LoginScreen` tests passed; `publicContentRuntime.test.js` still has the pre-existing footer legal-link count mismatch; full `npm run test` was attempted and timed out in the sandbox.
- Intentionally did not touch the 3-feature row, Workflow image, authenticated areas, onboarding, billing, Firebase, simulator/engine, ads/analytics, or PWA/service-worker logic.

## PUBLIC-26 — Hero master-crop asset application

- Replaced the hero desktop, tablet, mobile, and fallback background assets with crops from the same approved master image.
- Preserved identical scene details across all viewport variants by cropping only instead of regenerating separate breakpoint images.
- Desktop uses the wide crop at `2560x1120`; tablet uses the portrait crop at `1536x2048`; mobile uses the portrait crop at `1080x1920`.
- Kept existing public hero layout/CSS behavior from the prior pass; this pass only swaps the hero assets and records the change.
- Validation: `npm install` passed with the existing 6 high-severity advisories; `npm run lint` passed; `npm run build` passed; targeted `Button` and `LoginScreen` tests passed; `publicContentRuntime.test.js` still has the pre-existing footer legal-link count mismatch; full `npm run test` was attempted and timed out in the sandbox.
- Did not touch Premium, workflow, authenticated areas, onboarding, billing, Firebase, simulator/engine, ads/analytics, or PWA/service-worker logic.

## PUBLIC-25 — Hero smaller viewport crop correction

- Preserved the approved widescreen hero background direction.
- Rebuilt tablet and mobile hero assets as direct crops from the same wide hero master instead of adding black/inset-looking top and bottom bands.
- Kept the mobile hero copy left-aligned and vertically balanced.
- Simplified hero overlays so smaller viewports keep the same image feel without heavy black blurry borders.
- Updated `src/styles/globals.css` and the tablet/mobile hero assets under `public/brand/`.
- Did not touch Premium, workflow, authenticated areas, onboarding, billing, Firebase, simulator/engine, ads/analytics, or PWA/service-worker logic.

## PUBLIC-24 — Hero viewport framing and theme overlay correction

- Reduced hero subject cropping so the app device no longer gets clipped at desktop widths.
- Rebuilt desktop, tablet, and mobile hero WebP assets from the same approved direction with smaller right-side subject framing and preserved left-side dark texture.
- Switched hero overlay gradients to theme-neutral dark overlays so light theme no longer washes the hero into a blurred-out look.
- Changed mobile hero copy back to a left-aligned layout with more balanced vertical placement and a smaller background subject.
- Updated `src/features/public/LandingScreen.jsx`, `src/styles/globals.css`, and `public/brand/fitmacros-landing-hero*.webp`.
- Intentionally did not touch the Premium section, workflow image, authenticated areas, onboarding, billing, Firebase, simulator/engine, ads/analytics, or PWA/service-worker logic.

## PUBLIC-23 — Hero background subtle texture optimization
**Date:** 2026-06-14
**Type:** public landing hero asset refinement

### Changed
- Replaced the landing hero background variants with the approved original-hero direction that preserves the app-first composition while keeping subtle dark texture in the left copy area instead of a fully empty black void.
- Optimized hero background assets for desktop, tablet, and mobile from one master direction/composition.
- Updated the hero image intrinsic dimensions in `LandingScreen.jsx` to match the rendered desktop asset.
- Softened the hero overlay only enough to allow subtle background texture to remain visible behind the copy while preserving readability.

### Responsive strategy
- Desktop uses `fitmacros-landing-hero-desktop.webp` at `2560x1120`.
- Tablet uses `fitmacros-landing-hero-tablet.webp` at `1800x1180`.
- Mobile uses `fitmacros-landing-hero-mobile.webp` at `1080x1920`.
- `fitmacros-landing-hero.webp` remains the desktop fallback.

### Validation
- Passed `npm install`; npm still reports the existing 6 high-severity advisories.
- Passed `npm run lint`.
- Passed `npm run build`, including SEO generation, public-page prerendering, service-worker stamping, and SEO validation.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.
- Targeted `npx vitest run src/features/public/publicContentRuntime.test.js` still reports the existing footer metadata expectation mismatch: the test expects 4 legal links while current content provides 3.
- `npm run test` was attempted and timed out in the sandbox.

### Scope
- Public landing hero background only.
- Did not touch authenticated screens/pages, authenticated top nav, authenticated stores, authenticated More, onboarding, billing, Firebase, simulator/engine, ads/analytics, PWA/service-worker logic, workflow image, or Premium section assets.

## PUBLIC-22 — Premium viewport asset optimization
**Date:** 2026-06-14
**Type:** public landing responsive refinement

### Changed
- Replaced the Premium background with the approved salmon/asparagus visual direction, keeping the food distinct from the landing hero while matching the hero's dark premium food-photography theme.
- Added viewport-optimized Premium background assets for desktop, tablet, and mobile under `public/brand/` while preserving `fitmacros-landing-premium-bg.webp` as the desktop fallback.
- Restored the Premium `View Plans` action to the right-side button position so it aligns with the final CTA pattern.
- Kept the Premium button on the existing shared `publicSecondary` variant.
- Tuned Premium CSS background overlays and positioning so the image fills the section instead of feeling like a separate inset visual.

### Responsive strategy
- Desktop uses `fitmacros-landing-premium-bg-desktop.webp` for the wide band composition.
- Tablet uses `fitmacros-landing-premium-bg-tablet.webp` to avoid awkward crop loss around medium widths.
- Mobile uses `fitmacros-landing-premium-bg-mobile.webp` with stronger dark overlays and right-aligned action placement.
- Asset files were converted to WebP and compressed to reduce the load cost versus the generated PNG sources.

### Validation
- Passed `npm install`; npm still reports the existing 6 high-severity advisories.
- Passed `npm run lint`.
- Passed `npm run build`, including SEO generation, public-page prerendering, service-worker stamping, and SEO validation.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.
- Targeted `npx vitest run src/features/public/publicContentRuntime.test.js` still reports the existing footer metadata expectation mismatch: the test expects 4 legal links while current content provides 3.
- `npm run test` was attempted and timed out in the sandbox.

### Scope
- Public landing Premium section only.
- Did not touch authenticated screens/pages, authenticated top nav, authenticated stores, authenticated More, onboarding, billing, Firebase, simulator/engine, ads/analytics, PWA/service-worker logic, hero assets, or the approved workflow image.

## PUBLIC-21 — Premium section mockup-aligned correction
**Date:** 2026-06-14
**Type:** public landing corrective refinement

### Changed
- Reworked the Premium section toward the liked mockup direction: photographic dark nutrition scene on the left, quiet copy area on the right, and no boxed card treatment.
- Replaced the previous procedural-looking Premium background with a cleaner full-width band asset derived into a background-only WebP with no baked copy, buttons, logos, ratings, or app UI.
- Moved the Premium CTA into the copy stack so the title, body, and `View Plans` action read as one compact section instead of a split text/button row.
- Kept the Premium CTA on the existing shared `publicSecondary` button variant per preference.
- Preserved the approved workflow cutout and kept authenticated areas untouched.

### Responsive strategy
- Kept one optimized `public/brand/fitmacros-landing-premium-bg.webp` asset.
- Used desktop/tablet/mobile CSS positioning to keep the food-prep visual on the left and maintain a dark readable text zone.
- Kept the section short with controlled min-height and padding rather than turning it into another hero.

### Validation
- Passed `npm install`; npm still reports the existing 6 high-severity advisories.
- Passed `npm run lint`.
- Passed `npm run build`, including SEO generation, public-page prerendering, service-worker stamping, and SEO validation.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.
- Targeted `npx vitest run src/features/public/publicContentRuntime.test.js` still reports the existing footer metadata expectation mismatch: the test expects 4 legal links while current content provides 3.
- `npm run test` was attempted and timed out in the sandbox.

### Scope
- Public landing Premium section only.
- Did not touch authenticated screens/pages, authenticated top nav, authenticated stores, authenticated More, onboarding, billing, Firebase, simulator/engine, ads/analytics, PWA/service-worker logic, hero assets, or the approved workflow image.

## PUBLIC-20 — Premium section background polish
**Date:** 2026-06-14
**Type:** public landing visual refinement

### Changed
- Replaced `public/brand/fitmacros-landing-premium-bg.webp` with a new section-specific dark premium nutrition background asset sized for a shorter full-width landing band.
- Tuned the Premium section background overlays and positioning so the copy area stays quiet while the visual detail remains on the right side of the band.
- Switched the Premium `View Plans` CTA to the existing shared `publicPrimary` button variant for stronger readability and alignment with the public CTA system.
- Preserved the short Premium copy, removed/no crown state, and the approved workflow cutout.

### Responsive strategy
- Kept a single optimized WebP asset instead of adding unnecessary mobile variants.
- Used CSS background positioning and overlay adjustments for desktop/tablet/mobile behavior, with mobile breakpoints keeping the copy area darker and quieter.
- Reviewed the intended crop behavior for 390px, 430px, 768px, 1024px, 1440px, and 1920px widths through code and asset composition: text remains on protected dark space and visual detail stays away from the copy.

### Validation
- `npm install` initially timed out in the sandbox, then passed on retry; npm still reports the existing 6 high-severity advisories.
- `npm run lint` was attempted and timed out in the sandbox with no lint output; targeted ESLint on touched/relevant JSX files passed with `node ./scripts/run-eslint.mjs src/features/public/LandingScreen.jsx src/components/layout/PublicChrome.jsx src/components/ui/Button.jsx`.
- Passed `npm run build`, including SEO generation, public-page prerendering, service-worker stamping, and SEO validation.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.
- Targeted `npx vitest run src/features/public/publicContentRuntime.test.js` still reports the existing footer metadata expectation mismatch: the test expects 4 legal links while current content provides 3.
- `npm run test` was attempted and timed out in the sandbox.

### Scope
- Public landing Premium section only.
- Did not touch authenticated screens/pages, authenticated top nav, authenticated stores, authenticated More, onboarding, billing, Firebase, simulator/engine, ads/analytics, PWA/service-worker logic, hero assets, or the approved workflow image.

## PUBLIC-19 — Public nav collapse and Premium background correction
**Date:** 2026-06-13
**Type:** public landing correction

### Changed
- Corrected public top-nav auto-hide so the header row itself collapses when hidden instead of leaving an empty top bar behind.
- Replaced the Premium section background with a distinct full-width premium background asset that is not reused from the hero image.
- Reduced the Premium section vertical padding so the section does not feel oversized.
- Preserved the previously approved workflow image and all authenticated screens/pages.

### Validation
- Passed `npm install`; the existing npm audit output still reports 6 high-severity advisories.
- Passed `npm run lint`.
- Passed `npm run build`, including SEO generation, public-page prerendering, service-worker stamping, and SEO validation.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.
- `npm run test` was attempted and timed out in the sandbox.

### Scope
- Public landing correction only.
- Did not touch authenticated screens/pages, authenticated top nav, authenticated stores, authenticated More, workflow image, hero image, Firebase, billing, onboarding, simulator/engine, ads/analytics, or PWA/service-worker logic.

## PUBLIC-18 — Public nav behavior and Premium section pass
**Date:** 2026-06-13
**Type:** public landing refinement

### Changed
- Updated public filled CTA pressed state so accent-filled public primary buttons no longer darken on click.
- Updated public desktop nav hover/focus/active states so About, Features, and Pricing change text color to the current accent instead of showing a background fill.
- Added public-only top navigation auto-hide behavior using the public scroll container: the header hides while scrolling down, reappears on upward scroll, and reveals after 5 seconds of scroll inactivity.
- Kept authenticated pages, screens, nav, stores, and More menu untouched.
- Removed the Premium section crown icon from the landing page.
- Added `public/brand/fitmacros-landing-premium-bg.webp` as a section-optimized full-width Premium background image.
- Updated the Premium section layout to text/action only, with the background image and readability overlays handled in CSS.

### Validation
- Passed `npm run lint`.
- Passed `npm run build`, including SEO generation, public-page prerendering, service-worker stamping, and SEO validation.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.
- `npm run test` was attempted and timed out in the sandbox.

### Scope
- Public-only pass.
- Did not touch authenticated screens/pages, authenticated top nav, authenticated stores, authenticated More, workflow image, hero image, Firebase, billing, onboarding, simulator/engine, ads/analytics, or PWA/service-worker logic.

## PUBLIC-17 — Final workflow edge cleanup pass
**Date:** 2026-06-13
**Type:** landing workflow asset-only cleanup

### Changed
- Performed one final asset-only cleanup pass on the Log / Learn / Adjust workflow visual.
- Refined the approved workflow render into a cleaner transparent cutout with reduced visible edge imperfections and no checkerboard background showing through in the landing page.
- Preserved the approved composition, art direction, and the latest responsive layout work already present in the repo.

### Validation
- Passed `npm run lint`.
- Passed `npm run build`.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.
- `npm run test` was attempted and still timed out in the sandbox.

### Scope
- Scoped only to the workflow image asset and changelog.
- No layout, hero, premium, footer, nav, button, or authenticated-app changes were made in this pass.

## PUBLIC-16 — Workflow image true cutout correction
**Date:** 2026-06-13
**Type:** landing workflow asset correction

### Changed
- Corrected the Log / Learn / Adjust workflow image so the checkerboard background is no longer visible in the app.
- Converted the approved workflow visual into a true transparent cutout, matching the intended icon-like cutout treatment rather than showing the source background.
- Preserved the approved workflow art style, composition, and the latest responsive sizing/spacing adjustments already present in the repo.

### Validation
- Passed `npm run lint`.
- Passed `npm run build`.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.
- `npm run test` was attempted and still timed out in the sandbox.

### Scope
- Scoped only to the workflow asset cleanup and changelog.
- Did not touch hero, premium, footer, public navigation, authenticated More, buttons, Firebase, onboarding, simulator/engine, ads/analytics, or PWA/service-worker logic.

## PUBLIC-12 — Log/Learn/Adjust workflow image cleanup
**Date:** 2026-06-13
**Type:** landing workflow asset correction

### Changed
- Kept the approved Log / Learn / Adjust three-phone composition and cleaned it instead of redesigning it.
- Rebuilt `public/brand/fitmacros-landing-workflow.webp` from the approved generated composition by extracting the phones and shadows cleanly from the checkerboard background into a transparent WebP.
- Preserved the agreed visual direction: upright phones, center Quick Log phone in front, side phones only slightly angled.
- Updated the workflow image dimensions in `src/features/public/LandingScreen.jsx`.
- Increased the workflow visual footprint in `src/styles/globals.css` so the section image stays larger and more intentional.

### Validation
- Passed `npm install`; the existing npm audit output still reports 6 high-severity advisories.
- Passed `npm run lint`.
- Passed `npm run build`, including SEO generation, public-page prerendering, service-worker stamping, and SEO validation.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.
- `npm run test` was attempted but did not complete within the sandbox time window.

### Scope
- Scoped only to the Log / Learn / Adjust workflow asset, its image metadata, its rendered size, and changelog documentation.
- Did not touch authenticated More, public navigation, footer, premium imagery, button behavior, hero, Firebase, billing, stores, onboarding, simulator/engine, ads/analytics, or PWA/service-worker logic.

## PUBLIC-11 — Public CTA and normal button behavior correction
**Date:** 2026-06-13
**Type:** public button variant correction

### Changed
- Kept the fix scoped to the existing shared `src/components/ui/Button.jsx` / `Button.module.css` system.
- Standardized public `CTA` (`publicPrimary`) and public `NORMAL` (`publicSecondary`) variants to share the same public button minimum width and height.
- Updated `publicPrimary` hover behavior so filled accent CTAs do not change background on hover; they retain only pressed-state feedback from the shared button interaction state.
- Preserved `publicSecondary` as the normal outlined public button that changes border/background on hover and press.
- Changed the public header unauthenticated CTA label to `Sign In` and switched it to the filled accent CTA variant.
- Updated visible landing CTA labels to title case.

### Validation
- Passed `npm install`; the existing npm audit output still reports 6 high-severity advisories.
- Passed `npm run lint`.
- Passed `npm run build`, including SEO generation, public-page prerendering, service-worker stamping, and SEO validation.
- `npm run test` was attempted but did not complete within the sandbox time window.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx src/features/auth/LoginScreen.test.jsx`.

### Scope
- Scoped only to public button variants, public header CTA label/variant, landing CTA labels, and changelog documentation.
- Did not touch authenticated More, public menu structure, footer, landing imagery, premium imagery, Firebase, billing, stores, onboarding, simulator/engine, ads/analytics, or PWA/service-worker logic.

## PUBLIC-10 — Public shared-button alignment and landing visual correction
**Date:** 2026-06-13
**Type:** public shell and landing correction

### Changed
- Moved public CTA styling into the existing shared `src/components/ui/Button.jsx` system by adding `publicPrimary` and `publicSecondary` variants instead of continuing the separate `PublicButton` behavior path.
- Replaced former public button imports with the shared `Button` component and removed the duplicate `PublicButton` wrapper files after repository search confirmed no active source imports remained.
- Updated `PublicChrome` to use shared `Button` for the header CTA and shared `IconButton` for the mobile menu control, aligning public mobile nav behavior with the authenticated top-nav interaction pattern without importing authenticated navigation state.
- Reduced top navigation to the focused public links and kept broader public navigation in the footer.
- Removed the public top-nav border and softened public/landing section dividers to subtle 1px lines.
- Rebuilt the Log/Learn/Adjust workflow asset as a larger, sharper transparent WebP cutout and increased its rendered section footprint instead of shrinking the product visual.
- Kept the existing footer tagline and shared `PublicSocialLinks` component; no new footer tagline or separate social button system was added.

### Validation
- Ran `npm ci`; install completed with the existing npm audit report showing 6 high-severity advisories.
- Passed `npm run lint`.
- Passed `npm run build`, including SEO generation, public-page prerendering, service-worker stamping, and SEO validation.
- `npm run test` was attempted and timed out before completing in the sandbox.
- Passed targeted `npx vitest run src/components/ui/Button.test.jsx` for the shared button change.
- Passed targeted `npx vitest run src/features/auth/LoginScreen.test.jsx` for the auth-adjacent public button import migration.
- Passed targeted `npx vitest run src/features/public/components/PublicFormField.test.jsx src/features/public/components/PublicBotProtection.test.jsx` for public form-adjacent coverage.
- A targeted run including `src/features/public/publicContentRuntime.test.js` still reports an existing footer metadata expectation mismatch: the test expects 4 legal links and 6 social links while the current source data provides 3 legal links and 4 social links. This change did not alter `publicContent.js`.

### Scope
- Scoped to public shell composition, shared `Button` variants, public nav config, landing CTA usage, landing workflow asset, public/landing CSS, deletion documentation, and changelog.
- No authenticated screen layout, Firebase, billing, auth/onboarding flow, stores, simulator/engine, ads/analytics, or PWA/service worker logic was changed.

## PUBLIC-09 — Landing hero responsive composition hardening
**Date:** 2026-06-13
**Type:** public landing page responsive visual refinement

### Changed
- Added viewport-specific landing hero assets for desktop, tablet/medium, and mobile so the hero no longer depends on one landscape crop across every viewport.
- Updated the landing hero `<picture>` sources, image dimensions, object positioning, section heights, and font clamps to deliberately support narrow mobile, tablet, laptop, desktop, and full-width desktop layouts.
- Reworked the Log/Learn/Adjust workflow copy around History, Quick Log, and Insights, and refreshed the transparent phone cutout asset without adding a boxed background panel.
- Kept all landing copy rendered in React/HTML/CSS and kept accent treatment token-driven through shared CSS variables.
- Added subtle shared public button hover/focus states through the existing public button primitive instead of creating landing-only button hacks.

### Validation
- Passed `npm run lint`.
- Passed `npm run build`, including SEO generation, public-page prerendering, and SEO validation.
- Attempted `npm run test`; the sandbox returned a container client/runtime error during the run and reset the working directory, so the full test suite could not be completed in this environment.
- Manual code review targets: hero image variants load from `public/brand/`, mobile copy/CTA sizing is constrained, desktop hero remains seamless/full-width, and no fake proof sections were added.

### Scope
- Scoped to landing page markup, public home copy, public landing/shared-public-button CSS, self-hosted landing brand assets, and changelog only.
- No authenticated app screens, Contact/Feedback form logic, auth/onboarding, billing, Firebase, More/Profile, ads/analytics, simulator/engine, or PWA/service worker behavior changed.

## PUBLIC-08 — Landing hero photo reset and cutout workflow image
**Date:** 2026-06-13
**Type:** public landing page visual correction

### Changed
- Restored the hero to a cleaner professional photo treatment by replacing the heavily processed hero asset with the approved realistic wide photograph and using CSS overlays only for text readability.
- Replaced the workflow section image with a transparent cutout-style three-phone asset built from the actual History, Quick Log, and Insights screenshots, without a background photo or boxed image panel.
- Kept the two-asset hero model: one wide desktop hero and one vertical mobile hero.
- Preserved shared `PublicButton` usage for all landing CTAs.

### Scope
- Scoped to landing hero/workflow assets, landing image metadata, landing CSS, and changelog only.
- No authenticated app screens, Contact/Feedback, More menu, Profile, billing, Firebase, auth/onboarding, ads, analytics, simulator, or PWA behavior changed.

## PUBLIC-07 — Landing hero mobile responsiveness correction
**Date:** 2026-06-13
**Type:** public landing page responsive UI correction

### Changed
- Reworked the mobile landing hero so the section height is controlled by the responsive layout instead of the image's natural height, preventing the headline/subtext/buttons from being cut off on phone viewports.
- Replaced the mobile hero asset with an optimized vertical WebP variant designed for narrow screens while keeping the approved wide hero asset for desktop.
- Reduced the mobile hero headline clamp and restored the CTA row behavior so the hero remains readable without oversized text on small screens.
- Preserved the seamless full-width hero model and shared `PublicButton` usage.

### Scope
- Scoped to landing hero responsive CSS, the mobile hero asset, and changelog only.
- No authenticated app screens, Contact/Feedback, More menu, Profile, billing, Firebase, auth/onboarding, ads, analytics, simulator, or PWA behavior changed.

## PUBLIC-06 — Landing hero safe-area and workflow image refinement
**Date:** 2026-06-13
**Type:** public landing page visual refinement

### Changed
- Replaced the hero WebP with a wider optimized version of the approved realistic app/food/equipment image so larger desktop viewports have more right-side breathing room instead of forcing an awkward crop.
- Rebuilt the workflow image from the actual uploaded fitmacros History, Quick Log, and Insights screenshots so the third section tells a different product story from the hero and does not repeat the Today dashboard.
- Preserved the seamless full-width landing section model and kept the landing copy rendered in HTML rather than baked into the images.
- Verified the landing CTAs continue to use the shared `PublicButton` component.

### Scope
- Scoped to landing page markup metadata, landing hero CSS positioning, self-hosted landing brand assets, and changelog only.
- No authenticated app screens, Contact/Feedback, More menu, Profile, billing, Firebase, auth/onboarding, ads, analytics, simulator, or PWA behavior changed.

## PUBLIC-05 — Landing page seamless section correction
**Date:** 2026-06-12
**Type:** public landing page layout correction

### Changed
- Reworked the landing page away from boxed/card-style sections into full-width seamless bands so the hero image creates the top page division instead of being trapped in a card.
- Saved the approved wide realistic app/food/equipment image as the self-hosted hero asset under `public/brand/` and optimized it as WebP for production loading.
- Kept landing copy rendered by the app, not baked into the image, with the hero text constrained to the existing public content width over the full-width image.
- Simplified the value, workflow, premium, and final CTA sections so they use spacing and dividers instead of heavy containers.

### Scope
- Scoped to the landing page component, landing CSS, self-hosted hero assets, and changelog only.
- No authenticated app screens, Contact/Feedback, More menu, Profile, billing, Firebase, auth/onboarding, ads, analytics, simulator, or PWA behavior changed.

## PUBLIC-04 — Landing hero full-image section correction
**Date:** 2026-06-12
**Type:** public landing page visual correction

### Changed
- Reworked the landing hero from a bordered card with a cropped visual panel into a full-width image section so the hero image itself creates the page division.
- Replaced the desktop and mobile hero WebP assets with wider optimized versions that preserve the app/food/equipment composition instead of relying on page-level image cropping.
- Kept the hero copy constrained to the existing public content width while letting the image span the available page width behind it.
- Preserved accent-token usage for the CTA, pill, and UI highlights while keeping the hero image neutral and theme-friendly.

### Scope
- Scoped to the landing hero markup, landing CSS, self-hosted hero assets, and changelog only.
- No authenticated app screens, Contact/Feedback, More menu, Profile, billing, Firebase, auth/onboarding, ads, analytics, simulator, or PWA behavior changed.

## PUBLIC-02 — Landing page and footer visual revamp
## PUBLIC-03 — Landing page image-led correction

- Reworked the landing page toward the approved calmer reference: contained layout, natural hero image placement, fewer sections, and no gradient-heavy page background.
- Replaced the previous cramped hero crop with optimized self-hosted WebP assets under `public/brand/` for desktop, mobile, and workflow imagery.
- Kept accent-color usage in UI elements only while keeping the hero imagery neutral so it blends with light/dark theme treatment.
- Preserved authenticated screen spacing and avoided changes to Contact/Feedback, auth, billing, Firebase, PWA, or app product logic.

**Date:** 2026-06-12
**Type:** public landing page UI refinement / self-hosted brand asset

### Changed
- Reworked the landing page into a calmer, less wordy public layout with a contained hero card, three value cards, a simple Log/Learn/Adjust workflow section, a compact product summary, a restrained Premium teaser, and the existing final CTA band.
- Added optimized self-hosted landing hero assets under `public/brand/` using the actual fitmacros app screenshot, neutral food/equipment context, and theme-friendly dark imagery rather than fake partner/testimonial sections.
- Kept the landing page accent usage token-driven through `var(--accent)` so buttons, pills, icons, and highlights follow the selected theme accent without baking accent color into the hero image.
- Refined the public footer spacing and copy so it feels calmer and aligned with the same contained public/authenticated width discipline.

### Scope
- Scoped to the landing page component, public home content, public/footer styling, and self-hosted brand image assets only.
- No authenticated app screens, auth/onboarding, billing, Firebase, contact/feedback submission behavior, More menu, simulator math, ads, analytics event definitions, or PWA service worker behavior changed.

## PUBLIC-01 — Public page spacing variants
**Date:** 2026-06-12
**Type:** public layout spacing refinement

### Changed
- Added shared public spacing variants so authenticated app screen spacing remains unchanged while public surfaces can opt into stronger hero spacing.
- Applied the `publicNonHero` form spacing to Contact and Feedback to create more breathing room below the top navigation and between the intro copy and form card.
- Added a `publicHero` page shell variant and applied it to the landing page hero so the home page has a proper public hero spacing primitive.
- Kept the change scoped to shared public shells and avoided one-off Contact/Feedback spacing overrides.

### Scope
- Scoped to public page/form shells, Contact/Feedback form shell usage, landing hero shell usage, and global public page spacing variables only.
- No authenticated screen spacing, contact/feedback submission behavior, Turnstile, Resend, auth/onboarding, premium gates, Firebase, billing, simulator math, ads, analytics, or PWA behavior changed.

## MORE-03 — More Menu premium special item alignment


**Date:** 2026-06-12
**Type:** authenticated navigation UI polish

### Changed
- Updated the More Menu Go Premium special item so its crown icon occupies the same visual slot as the Profile avatar instead of sitting inline before the label.
- Kept Go Premium on the shared `SpecialMenuItem` structure so Profile and Go Premium align to the same two-column layout and height behavior.
- Added a lightweight premium visual style for the crown without adding a border or separate badge frame.

### Scope
- Scoped to the More overlay special-item markup and CSS only.
- No routing, premium entitlement logic, Paddle billing, Firebase, auth/onboarding, profile, public pages, or other menu categories changed.

## PROFILE-02 — Subscription polish and entitlement polling reduction
**Date:** 2026-06-12
**Type:** authenticated profile UI polish / billing read hardening

### Changed
- Updated Profile Subscription field labels to title case and replaced the user-facing `Paddle sync` label with `Updated On`.
- Kept the Profile Subscription crown icon on the normal accent color instead of using the premium/gold treatment in this informational section.
- Exposed `lastSyncedAt` through the subscription presentation selector so `Updated On` uses the stored entitlement update timestamp without adding a new sync call.
- Changed the entitlement observer so the default signed-in billing flow performs the initial Firestore entitlement read and refreshes on recovery signals, but no longer schedules continuous 5-minute reads after successful snapshots. Explicit polling remains available only when a caller provides a poll interval.

### Scope
- Scoped to Profile subscription copy/styling, subscription presentation data, Firestore entitlement observer scheduling, and targeted tests.
- No Paddle backend Functions, checkout flow, entitlement writes, Firebase rules, premium gates, auth/onboarding, food logging, simulator math, ads, analytics, PWA behavior, or public pages changed.

## PROFILE-01 — Profile subscription section revamp
**Date:** 2026-06-12
**Type:** authenticated profile UI refinement / Paddle billing presentation

### Changed
- Moved the Profile Subscription section to the end of the Profile screen after the Onboarding baseline card.
- Reworked the Subscription section into an even six-field summary using the same compact field-card rhythm as other profile summary sections.
- Replaced the previous action button with an inline text link field for Manage subscription. Premium users open the Paddle portal in a new tab/window; free users see a simple View plans link that keeps routing through the existing Premium tab.
- Expanded the visible subscription details to use the Paddle-backed billing summary already exposed by the billing store: plan, status, billing cycle, renewal/access date, Paddle sync date, and management action.

### Scope
- Scoped to Profile screen ordering, Profile subscription presentation, and session changelog only.
- No Paddle backend, entitlement sync, Firebase rules, checkout flow, premium gates, auth/onboarding, food logging, simulator math, ads, analytics, PWA behavior, or public pages changed.

## MORE-02 — More Menu special item and settings refinement
**Date:** 2026-06-12
**Type:** authenticated navigation UI refinement

### Changed
- Added a reusable `SpecialMenuItem` presentation inside the More overlay so Profile and Go Premium share the same special-item height and structure.
- Updated Profile helper text to `View Profile`.
- Updated Go Premium to use a crown icon, premium accent title styling, and `View Plans` helper text.
- Moved Theme, Accent, and Sign out into a new SETTINGS category placed at the end of the More menu.
- Kept APP focused on Simulator while preserving the existing premium lock marker behavior for locked simulator access.

### Verified
- Reviewed current route coverage in `src/app/routes.config.js`, `src/app/navigation.js`, `src/app/moreContextScreens.jsx`, `src/app/seo/routeManifest.js`, and public info page registration before changing the menu.
- Did not add new menu routes blindly: core app tabs remain in primary navigation, Premium/Profile remain special items, Notifications remains a top action, onboarding/login are not relevant signed-in More menu destinations, and Feedback remains an authenticated More context screen even though it is not a canonical public SEO route.

### Scope
- Scoped to the authenticated More overlay presentation, More overlay styling, and changelog only.
- No Firebase rules, auth/onboarding gates, Paddle entitlement logic, public page routing, contact/feedback form behavior, simulator math, food logging, ads, analytics, PWA behavior, or backend functions changed.

## MORE-01 — More Menu category refinement and premium card alignment
**Date:** 2026-06-12
**Type:** authenticated navigation UI refinement

### Changed
- Reorganized the categorized More overlay into APP, COMPANY, HELP & SUPPORT, CONTACT, and LEGAL & ACCOUNT sections using the latest approved grouping.
- Moved Simulator, Theme, and Accent into APP while preserving the existing premium lock marker behavior for locked premium entries.
- Changed Go Premium into a profile-style premium summary card without a photo/avatar so it visually aligns with the special Profile row while remaining distinct.
- Renamed EXPLORE to COMPANY and HELP to HELP & SUPPORT, and separated Contact and Feedback into their own CONTACT section.
- Kept Sign out under LEGAL & ACCOUNT with account/legal actions.

### Scope
- Scoped to the authenticated More overlay organization, More overlay styling, and session changelog only.
- No profile data model, Paddle entitlement logic, Firebase rules, public page routing, auth/onboarding, billing functions, contact/feedback forms, simulator math, food logging, ads, analytics, or PWA behavior changed.

## PROVIDER-12 — Contact/Feedback hero alignment and quiet Turnstile correction
**Date:** 2026-06-12
**Type:** public form UI correction / bot protection reliability

### Changed
- Corrected the shared Contact/Feedback hero layout so the self-hosted background image spans the full viewport width while the text remains constrained inside the app content width.
- Added route-specific one-word accent highlighting: Contact highlights only `connect`; Feedback highlights only `improve`.
- Widened the shared form card and kept the overlap against the hero image so the page matches the approved reference without looking cramped on laptop or wide screens.
- Replaced the Contact/Feedback category field with the shared select control plus an explicit dropdown icon so it no longer looks like a plain field.
- Removed blurry focus glow/shadow from public form controls. Focus now uses a normal 1px accent border only.
- Reworked the attachment drop zone so upload details and selected file chips live inside the dashed box. The dashed border uses the same border color as other fields by default and turns accent green on hover/focus only.
- Replaced random colored social icons with the same footer-style social icon treatment used elsewhere in the public shell, centered under `CONNECT WITH US`.
- Changed Turnstile from fragile invisible execute mode to a quiet Managed token flow: the widget renders only when a token is needed, prepares silently when the form is valid, and submit uses the prepared token without a separate visible checking step.
- Regenerated the self-hosted Contact/Feedback hero WebP assets from actual fitmacros app screenshots so the background better reflects the product.

### Scope
- Scoped to Contact/Feedback public form presentation, shared public form controls, attachment drop-zone presentation, Turnstile client flow, docs, and tests.
- No Paddle billing entitlement logic, Resend email behavior, Firebase rules, simulator math, food logging, onboarding calculations, ads, analytics, dashboard, meals, or insights changed.

## PROVIDER-05 — Final provider readiness and billing resilience
**Date:** 2026-06-11
**Type:** provider hardening / billing resilience

### Changed
- Added signed-in Paddle billing reconciliation through `syncPaddleBillingState` so checkout completion can recover when subscription webhooks are delayed.
- Added an explicit 14-day default `past_due` grace policy through `PADDLE_PAST_DUE_GRACE_DAYS`.
- Required a real verified Firebase auth email before creating Paddle customers, avoiding local pseudo-email billing identities.
- Cleaned up Paddle checkout event listeners if `Paddle.Checkout.open` fails.
- Added backend attachment signature checks for PNG, JPG/JPEG, WEBP, PDF, and TXT files.
- Updated provider readiness documentation with smoke checks and operational notes.

### Scope
- Paddle billing resilience, public submission attachment hardening, docs, tests, and env examples only.
- No Contact/Feedback visual redesign, email template redesign, food logging, onboarding calculations, ads, analytics, dashboard, meals, insights, simulator, or Firebase rules changed.

## PROVIDER-10 — Turnstile option fix and Contact/Feedback full form revamp
**Date:** 2026-06-11
**Type:** provider UX hotfix / public form redesign correction

### Changed
- Removed the invalid Turnstile `size: invisible` option that caused Cloudflare to reject the widget and left Contact/Feedback stuck on `Checking…`. Invisible behavior now uses deferred execution (`execution: execute`, `appearance: execute`) with the widget hidden by the app UI.
- Added a submit-time Turnstile timeout so failed/challenged token generation cannot leave the submit button stuck indefinitely.
- Rebuilt Contact and Feedback as a modern two-column support layout inspired by the approved reference: concise intro, left info panel, right form panel, and a lower-right Submit button.
- Locked signed-in Contact/Feedback name and email fields while keeping their disabled background neutral and app-like.
- Removed the duplicate large document-style Contact/Feedback header sections so these pages no longer feel overly sparse or newspaper-like.
- Tightened the transactional email header mark spacing so the logo and `fitmacros` wordmark sit closer together like the in-app brand positioning.

### Scope
- Scoped to Contact/Feedback page UI, Turnstile frontend option/timeout behavior, shared public form shell styling, email logo spacing, docs, and tests.
- No Paddle webhook entitlement model, Paddle checkout flow, Resend delivery behavior, Firebase rules, simulator math, food logging, onboarding calculations, ads, analytics, dashboard, meals, or insights changed.

## PROVIDER-09 — Phase 2 provider hardening and public submission confirmations
**Date:** 2026-06-11
**Type:** provider backend hardening / transactional email delivery

### Changed
- Replaced the email header mark URL with a normal email-safe `<img>` pointing to `/brand/fitmacros-mark-email.png`, a transparent PNG generated from the existing public SVG mark. No CSS background image, inline SVG, or generated CSS logo is used in the email header.
- Added Contact confirmation emails to the submitted user email after the internal support notification is accepted. The confirmation uses the same shared transactional email shell and BCCs the fitmacros support inbox.
- Added Feedback confirmation emails to the submitted/signed-in user email after the internal support notification is accepted. The confirmation uses the same shared transactional email shell and BCCs the fitmacros support inbox.
- Confirmation emails do not include attachments, technical context, or reply encouragement; they only confirm receipt, show the category, and route follow-ups through Contact or Feedback inside fitmacros.
- Added Resend response ID parsing and safe provider tags so Contact/Feedback internal and confirmation deliveries can be traced in logs without exposing message content.
- Tightened Turnstile Siteverify enforcement so success now requires the expected action and an allowed hostname, not just a successful token response.
- Added `TURNSTILE_ALLOWED_HOSTNAMES` to `functions/.env` and still derives hostnames from public submission origins/patterns.
- Hardened Paddle browser billing CORS/origin behavior so configured billing endpoints fail closed when `PADDLE_ALLOWED_ORIGINS` is missing, the request has no valid Origin, or the Origin is not allowlisted. CORS now echoes only accepted origins.
- Kept welcome alias handling privacy-safe by using only the fitmacros profile alias, not Google account display names.

### Scope
- Scoped to Phase 2 provider hardening: email logo safety, Contact/Feedback user confirmations, Resend ID/tags, Turnstile backend action/hostname checks, Paddle origin/CORS hardening, tests, env, and docs.
- No Paddle webhook entitlement model, Paddle post-checkout reconciliation, simulator math, food logging, onboarding calculations, ads, analytics, dashboard, meals, or insights changed.

## PROVIDER-08 — Gmail-safe email logo, invisible Turnstile, and simplified public forms
**Date:** 2026-06-11
**Type:** provider UX refinement / public form simplification

### Changed
- Updated transactional email branding to use the hosted public PNG app icon (`/icons/fitmacros-icon-192.png`) instead of inline SVG/CSS logo markup so Gmail mobile renders the fitmacros mark reliably.
- Kept the approved email layout, spacing, white body, dark header/footer, neon accent, and restrained typography; this is a Gmail compatibility fix, not an email redesign.
- Changed the Contact/Feedback Turnstile widget to invisible deferred execution (`execution: execute`, `appearance: execute`) so there is no visible bot-protection panel on the form while server-side Siteverify remains mandatory.
- Simplified the Contact and Feedback pages to short page copy and a cleaner form-only experience instead of magazine/newspaper-style explanatory sections.
- Refreshed Contact and Feedback forms to use the requested field order: Name, Email, Category, Message, Attachment, and a lower-right Submit button.
- Separated Attachment from Message as its own form row and kept supported files limited to PNG, JPG, WEBP, PDF, and TXT.
- Raised attachment limits to a more practical support-form standard: 3 files, 5 MB each, 10 MB total, enforced in both frontend and Firebase Functions.
- Preserved the alias privacy rule: Contact/Feedback never use Google `displayName`; signed-in users use the fitmacros alias or email fallback only.

### Scope
- Scoped to Gmail email-logo compatibility, invisible Turnstile UX, public Contact/Feedback form simplification, attachment-size limits, tests, and docs.
- No Paddle checkout/webhook entitlement logic, Paddle origin/CORS backend hardening, Resend secrets, Firebase rules, simulator math, food logging, onboarding calculations, ads, analytics, dashboard, meals, or insights changed.

## PROVIDER-07 — Turnstile Phase 1 UX and public submission screen refresh
**Date:** 2026-06-11
**Type:** provider UX hardening / public form redesign

### Changed
- Changed the public Contact/Feedback Turnstile flow from render-time verification to submit-triggered verification so mobile does not show bot protection as checked just because the page loaded.
- Replaced the older visible Turnstile checkbox-style panel with a compact app-like status panel that says protection runs when the user sends the form, then shows checking/verified/retry states during submit.
- Added timeout and unsupported-browser callback handling so non-success Turnstile lifecycle states clear the token and show a retry message.
- Removed `displayName` as a Contact/Feedback alias fallback. Signed-in submissions now use only the fitmacros-collected `preferredName` alias when present, otherwise the signed-in email.
- Refreshed the shared Contact/Feedback form shell to align more closely with authenticated app cards: centered max-width panel, app typography tokens, subtle app surface, accent dot, and safer responsive containment.
- Tightened public form field, attachment chip, and Turnstile container sizing so narrow/mobile viewports cannot push inputs or provider UI out of bounds.
- Included non-secret `.env`, `.env.development`, and `functions/.env` files in the delivery ZIP so Cloud Shell replacement does not require recreating runtime config by hand.
- Added regression coverage for deferred Turnstile execution and public submission alias handling.

### Scope
- Scoped to Phase 1 provider UX: public Contact/Feedback frontend Turnstile behavior, alias privacy, shared public form styling, tests, docs, and non-secret env files only.
- No Paddle checkout/webhook entitlement logic, Paddle origin/CORS backend hardening, Resend delivery logic, Firebase rules, simulator math, food logging, onboarding calculations, ads, analytics, dashboard, meals, or insights changed.

## PROVIDER-06 — Transactional email shell and attachment preparation fix
**Date:** 2026-06-11
**Type:** provider email polish / public form attachment bug fix

### Changed
- Replaced the heavier card-style email rendering with a restrained shared transactional email shell: dark header, centered max-width white body content, and dark copyright footer.
- Corrected email branding to reuse the actual fitmacros three-bar brand mark geometry and app tokens (`#1d1d1f` dark surface, `#00e676` default accent) instead of invented marks/colors.
- Reduced heavy email typography so the wordmark, headings, labels, and CTA use app-like 600–700 weights instead of overly thick display weights.
- Removed reply encouragement from welcome emails and kept support routing through Contact or Feedback inside fitmacros.
- Added a simple `Open fitmacros` CTA in the welcome email without showing a raw URL below the button.
- Simplified Contact/Feedback attachment summaries so the email body lists filenames only while files remain real Resend attachments.
- Fixed Contact/Feedback attachment selection so supported files such as PNG are read and prepared immediately on selection into base64-backed public submission attachment drafts, avoiding stale browser/mobile `File` handles at submit time.
- Added regression coverage for frontend attachment draft preparation and unsupported attachment errors.

### Scope
- Scoped to Resend email HTML/text rendering and Contact/Feedback frontend attachment preparation only.
- No Paddle checkout/webhook entitlement logic, billing secrets, simulator math, food logging, onboarding calculations, ads, analytics, Firebase rules, navigation, meals, dashboard, insights, or broad UI redesign changed.

## PROVIDER-05 — HTML email templates and attachment restrictions
**Date:** 2026-06-11
**Type:** provider email polish / public form attachment hardening

### Changed
- Added branded HTML email bodies for onboarding welcome email, Contact submissions, and Feedback submissions while preserving plain-text fallbacks.
- Added BCC visibility for welcome emails using the configured support inbox (`RESEND_TO_EMAIL`).
- Improved Contact/Feedback internal support email subjects and structured metadata layout for faster triage.
- Restricted public form attachments to PNG, JPG, WEBP, PDF, and TXT files only across frontend and backend validation.
- Added visible attachment helper text and clearer unsupported-file messages so files like `.md` are rejected before submission with an actionable explanation.
- Added email-template and Resend payload tests covering HTML, BCC, attachment payloads, and escaping.

### Scope
- Scoped to Resend email rendering and Contact/Feedback attachment handling only.
- No Paddle checkout, webhook entitlement logic, simulator math, food logging, onboarding calculations, ads, analytics, Firebase rules, navigation, meals, dashboard, insights, or broad UI redesign changed.


## PROVIDER-04 — Paddle checkout customer payload fix

- Fixed Paddle checkout startup so the client passes only the Paddle customer ID when one exists, instead of sending both `customer.id` and `customer.email`.
- Added regression coverage for customer-ID checkout and email-only checkout fallback.
- Scope: Paddle checkout frontend only; no Firebase Functions changes required.

## PROVIDER-03 — Paddle sandbox stylesheet CSP correction
**Date:** 2026-06-11
**Type:** provider integration CSP hotfix

### Changed
- Added Paddle CDN stylesheet hosts to the deployed Vercel app CSP so Paddle.js can load `paddle.css` during sandbox checkout initialization.
- Added an explicit `style-src-elem` policy for Paddle and Google Fonts stylesheet loading instead of relying only on `style-src` fallback behavior.
- Extended CSP regression coverage so Paddle sandbox stylesheet hosts remain allowed.

### Scope
- Scoped to Vercel CSP and CSP regression coverage only.
- No Firebase Functions code, secrets, simulator math, food logging, onboarding calculations, ads, analytics, Firebase rules, navigation, meals, dashboard, insights, or UI redesign changed.

## PROVIDER-02 — Runtime CSP and welcome-email retry hotfix
**Date:** 2026-06-11
**Type:** provider integration runtime hotfix

### Changed
- Added Cloudflare Turnstile script/frame/connect allowances to the deployed Vercel app CSP so the public bot-protection widget can load on staging and production.
- Added `https://*.run.app` to the app CSP connect policy so Firebase Functions 2nd Gen redirect targets remain reachable from the browser.
- Updated public submission runtime config to read `PUBLIC_SUBMISSION_ALLOWED_ORIGINS` / `PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS` before falling back to the older public/Paddle origin variables.
- Allowed welcome email delivery to retry after a failed send instead of treating `welcomeEmailStatus: failed` as permanently complete.
- Re-requested the welcome email when the user taps `Enter fitmacros`; backend duplicate protection still prevents duplicate sends when the email was already sent.

### Scope
- Scoped to provider runtime configuration, Vercel CSP, and welcome-email delivery reliability only.
- No simulator math, food logging, onboarding calculations, ads, analytics, Firebase rules, navigation, meals, dashboard, insights, or broad UI redesign changed.

## PROVIDER-01 — Paddle, Turnstile, Resend, and welcome-email hardening
**Date:** 2026-06-11
**Type:** provider integration / public form recovery / privacy hardening

### Changed
- Fixed the shared public select field so Contact and Feedback subject dropdowns render string-based option labels instead of blank entries.
- Fixed shared bounded text and textarea change events so public form fields preserve their `name` values and remain typeable.
- Made Contact and Feedback display signed-in email only, while submission names use the fitmacros-collected alias when available and never the Google account display name.
- Added a visible Turnstile protection shell with clear required/verified/error states for public Contact and Feedback submissions.
- Hardened public submission origin config by falling back to the existing Paddle allowed-origin list when a dedicated public-origin list is not set.
- Hardened Paddle customer creation by reusing existing Paddle customers by email before creating a new one and by not sending display names to Paddle.
- Added a Resend-backed `sendWelcomeEmail` Firebase Function that runs after onboarding completion, sends once per user, records durable delivery status, and does not block onboarding if delivery fails.
- Added safe env example files for frontend and Firebase Functions provider configuration without committing private secrets.

### Scope
- Scoped to Paddle checkout preparation, public Contact/Feedback forms, Turnstile rendering/verification readiness, Resend delivery helpers, welcome email delivery, and Google-display-name privacy handling.
- No simulator math, food logging, profile calculations, ads, analytics, Firebase rules, navigation, meals, dashboard, insights, PWA recovery, or broad visual redesign changed.

## BILLING-03 — Paddle secret scope fix
**Date:** 2026-06-10
**Type:** billing backend / Firebase Functions secret binding

### Changed
- Split Paddle runtime config from Paddle webhook config so customer-profile and customer-portal functions no longer read `PADDLE_WEBHOOK_SECRET`.
- Kept `PADDLE_WEBHOOK_SECRET` scoped only to the `paddleWebhook` function, where it is needed for Paddle signature verification.
- Updated Paddle sandbox billing notes to document the required Firebase Secret Manager boundary and prevent future secret-scope regressions.

### Scope
- Backend Paddle secret access only. No UI, pricing, Paddle product/price IDs, Resend setup, Turnstile setup, Firebase rules, entitlement document shape, simulator math, food logging, onboarding, PWA, nav, or toast visual design changed.

## BILLING-02 — Paddle-only billing cleanup
**Date:** 2026-06-10
**Type:** billing provider cleanup / legacy removal

### Changed
- Removed legacy card-processor checkout, portal, return-poller, webhook, dependency, CSP, and service-worker allowlist code paths so Paddle is the only active Premium billing provider.
- Added provider-aware entitlement normalization so stale non-Paddle backend premium records no longer keep test users tagged as Premium.
- Kept the existing Paddle sandbox checkout, customer portal, webhook, Premium screen, and entitlement document architecture.

### Scope
- Billing provider cleanup only. No visual redesign, onboarding input variant rollback, simulator math, food logging logic, ads placement logic, Firebase rules changes, nav redesign, or toast visual design changed.

## BILLING-01 — Paddle sandbox billing foundation
**Date:** 2026-06-10
**Type:** billing provider / sandbox subscription integration

### Changed
- Added Paddle Billing as the active Premium checkout provider for the web/PWA flow.
- Added frontend Paddle.js checkout support for the monthly and annual Premium prices using environment-driven client token and price IDs.
- Added Firebase Functions support for creating Paddle customer profiles, opening Paddle Customer Portal sessions, and receiving verified Paddle webhooks.
- Synced Paddle subscription lifecycle events into the existing premium entitlement document so Premium gates, ads gating, and billing store behavior continue to read from the same entitlement source.
- Added Paddle webhook signature verification without adding new package dependencies.
- Added targeted Paddle helper, client, and Premium screen tests.

### Scope
- Paddle sandbox billing foundation only.
- No visual redesign, input-field rollback, onboarding flow changes, simulator math, food logging logic, ads placement logic, Firebase rules/data contract, PWA/service-worker behavior, nav redesign, or toast visual design changed.

## INPUT-11B — Onboarding input typography override fix
**Date:** 2026-06-10
**Type:** shared UI / onboarding input polish

### Changed
- Fixed the real CSS cascade issue where the iOS/mobile zoom guard could override the approved onboarding input variant back to the normal 16px control size.
- Added a more specific onboarding variant override inside the iOS zoom guard so the onboarding name input keeps the larger shared onboarding typography while normal app inputs still avoid mobile zoom.
- Added targeted coverage that checks the onboarding typography override remains present in the global stylesheet.

### Scope
- Onboarding shared input typography cascade only.
- No onboarding flow order, validation logic, auth behavior, profile display formatting, Firebase rules/data contract, billing, ads, analytics, PWA/service-worker, nav, or toast behavior changed.


## AUTH-01 — Google account picker and logout session cleanup
**Date:** 2026-06-10
**Type:** authentication / PWA account switching hardening

### Changed
- Configured the shared Google auth provider with `prompt: select_account` so a user who signs out can choose a different Google account instead of being silently returned to the previous Google session.
- Cleared pending Google redirect handoff state before and after Firebase sign-out to prevent stale PWA redirect state from being reprocessed after logout.
- Explicitly reset auth store user/bootstrap state after successful logout so the local app shell does not keep the previous account in memory while Firebase auth state settles.
- Preserved the approved onboarding input variant from INPUT-11.
- Added targeted auth helper coverage for account-picker configuration, popup/redirect provider usage, and logout redirect cleanup.

### Scope
- Google sign-in and logout session cleanup only.
- No visual design, onboarding flow, shared input variant, package dependency versions, Firebase rules/data contract, billing, ads, analytics event semantics, PWA/service-worker, nav, or toast behavior changed.


## INPUT-11 — Onboarding input size variant
**Date:** 2026-06-10
**Type:** shared UI / onboarding input polish

### Changed
- Added an explicit `onboarding` variant to shared text/number entry controls so onboarding can use larger input typography without creating a screen-specific input implementation.
- Applied the onboarding variant to the onboarding name field and increased the onboarding input font token to better match the large rounded input shell.
- Added targeted coverage to ensure the onboarding variant stays on the shared input primitive instead of drifting into a local raw input.

### Scope
- Shared input variant and onboarding name input typography only.
- No onboarding flow order, validation rules, profile display formatting, business logic, Firebase rules/data contract, billing, ads, analytics, PWA/service-worker, nav, or toast behavior changed.


## INPUT-10 — Final shared input contract polish
**Date:** 2026-06-10
**Type:** shared UI / accessibility / mobile input contract

### Changed
- Added `sharedInputA11y` as the non-visual helper layer for consistent `aria-invalid`, `aria-describedby`, and accessible labels across normal and specialized input-like controls.
- Expanded `SharedFormControls` to cover checkbox, file upload, and honeypot inputs while preserving existing styling.
- Migrated consent checkboxes, reusable checkbox fields, profile avatar file inputs, public form attachment inputs, and public form honeypot fields to the shared input controls.
- Standardized the contract for specialized date, search, range slider, and onboarding precision slider controls without changing visual design.
- Added targeted tests for shared form controls and specialized input-contract behavior.
- Rounded onboarding precision slider step output to avoid floating-point artifacts such as `70.10000000000001`.

### Scope
- Input construction, accessibility attributes, disabled/read-only contract, file/checkbox/honeypot wiring, mobile keyboard intent, and targeted tests only.
- No visual redesign, dependency versions, package-lock intent, Firebase rules/data contract, Stripe IDs, billing rules, analytics event semantics, simulator math, food logging logic, Quick Log behavior, Meals/templates business behavior, onboarding flow order, PWA/service-worker behavior, nav, or toast visual design changed.


## INPUT-02-09 — Shared input primitive consolidation and validation hardening completion
**Date:** 2026-06-10
**Type:** shared UI / input validation architecture

### Changed
- Added `SharedFormControls` as the shared primitive layer for repeated text, number, select, textarea, read-only, and composer-style field-block controls.
- Migrated repeated screen/composer inputs in Meal Composer, History Adjustment, Profile Edit, Profile common controls, Projection profile/targets, public form fields, recurring template date wrappers, custom range date wrappers, and onboarding name input to the shared primitives.
- Preserved specialized input controls where they own unique behavior, including date picker internals, sliders/rulers, checkboxes, avatar file inputs, search fields, consent controls, honeypot fields, and upload file inputs.
- Kept validation intent explicit through `limitKey` instead of using DOM field names to infer calorie/macro behavior.

### Scope
- Shared input creation, validation forwarding, accessibility wiring, and mobile numeric input behavior only.
- No dependency versions, package-lock, Firebase rules/data contract, Stripe IDs, billing rules, analytics event semantics, simulator math, food logging logic, Quick Log business behavior, Meals/templates business behavior, onboarding flow order, PWA/service-worker behavior, nav, or toast visual design changed.


## INPUT-01 — Input Validation Hardening Pass

- Fixed History adjustment calories so they use the shared calorie adjustment bounds instead of the macro gram bounds.
- Added profile/onboarding goal consistency protection for current weight versus target weight.
- Locked contradictory goal choices in onboarding/profile UI and added helper copy explaining how to change the goal safely.
- Fixed public form field variants so Contact/Feedback select, textarea, disabled, error, and attachment behavior match their call sites.
- Added targeted coverage for History adjustment limits, profile goal consistency, and public form field variants.
## PREMIUM-ADS-10B — Premium and pricing copy strengthening
**Date:** 2026-06-09
**Type:** premium/public pricing copy polish

### Changed
- Strengthened the authenticated Go Premium `What you get` Free and Premium benefit wording so it matches the clearer value framing used on the public Pricing page.
- Updated public Pricing plan feature copy to avoid `1W` shorthand and use customer-facing `one week` wording instead.
- Clarified Premium value language around full ranges, advanced charts, projection PDF reports, auto-log, unlimited templates, and ad-free tracking.
- Added targeted copy assertions so `1W` shorthand does not return to the Premium/Pricing plan copy.

### Scope
- Premium page copy, public Pricing page content, targeted tests, docs, and changelog only.
- No billing logic, Stripe IDs, Firebase rules/data contract, package files, ads behavior, premium gates, simulator math, logging, onboarding, PWA behavior, nav, or toast behavior changed.

## PREMIUM-ADS-10 — Premium and ads audit implementation pass
**Date:** 2026-06-09
**Type:** premium contract hardening / ads placement cleanup / copy correction

### Changed
- Added store-level Auto-log mutation protection so free users cannot directly create or update templates with enabled recurring Auto-log setup.
- Removed the Profile ad placement from config and Profile rendering, leaving ads only on Today, History, Quick Log, Insights, and Meals.
- Updated the ad placement contract test to lock the approved five-placement map.
- Refined Premium plan presentation labels for trialing, billing-attention, canceled, and incomplete states without changing billing rules.
- Replaced internal-sounding public Pricing FAQ/CTA copy with customer-facing copy.
- Preserved sanitized checkout and subscription-settings failure messages through the existing feedback toast contract.
- Updated premium/ads status documentation to reflect the current 1W-free Insights decision and approved ads map.

### Scope
- Premium/ads guards, docs, public pricing copy, feedback message handling, and targeted tests only.
- No dependency versions, package-lock, Firebase rules/data contract, Stripe product/price IDs, billing product rules, analytics event semantics, simulator math, food logging logic, Quick Log business behavior, onboarding, PWA/service-worker behavior, top nav, bottom nav, or toast visual design changed.

## PREMIUM-08G — Balanced compact pricing cards
**Date:** 2026-06-09
**Type:** premium/public pricing UI correction

### Changed
- Rebalanced public Pricing cards so Free and Premium use the same section order: inline icon/title row, compact price box row, plan copy, Included label, feature list, and note.
- Wrapped the Free `$0` price inside the same compact price-box pattern used for Premium pricing, avoiding the previous loose/free-vs-boxed imbalance.
- Kept Premium Monthly and Annual prices side by side and restored the Annual label to `Recommended`; Monthly uses the muted section-description tone.
- Kept plan identity icons inline with labels: CircleCheckBig + Free and Crown + Premium.
- Reduced public pricing spacing and typography so the cards are compact but still readable, while preserving the smaller-viewport carousel.

### Scope
- Public pricing layout/content, authenticated Premium annual label, tests, docs, and changelog only.
- No billing logic, Stripe IDs, Firebase rules, package files, ads behavior, simulator math, logging, onboarding, PWA behavior, nav, or toast behavior changed.

## PREMIUM-08D — Shared dismissive button accent behavior
**Date:** 2026-06-09
**Type:** shared UI / button system correction

### Changed
- Removed the dedicated `accentOutline` Button variant from active usage and replaced it with the existing shared `secondary` Button plus `accentBorderOnInteraction`.
- Updated the Premium popup `Maybe Later` action and Monthly checkout action to use the same secondary Button family with configurable accent-border interaction.
- Kept Premium CTAs on the shared `premium` Button variant, so normal CTA and Premium CTA behavior stay centralized in `src/components/ui/Button.*`.

### Why
- Dismissive and secondary actions should not become a separate button family just because they need accent-border hover/focus behavior.
- The button system now handles normal secondary, accent-interactive secondary, and Premium CTA styling from one shared component.

### Scope
- Shared Button API, Premium popup, Monthly checkout button, tests, docs, and changelog only.
- No pricing, billing, Stripe, Firebase, package, ads, simulator, logging, onboarding, PWA, nav, or toast behavior changed.

## PREMIUM-08C — Shared premium CTA polish
**Date:** 2026-06-09
**Type:** shared UI / premium CTA correction

### Changed
- Removed the embossed gradient treatment from the shared `premium` Button variant and made it a flat Premium token button.
- Added shared hover and pressed states for the Premium button variant without adding shadows or local CTA overrides.
- Removed authenticated Premium screen local `premiumButton` overrides so Premium CTAs use the same shared Button height and behavior as other app buttons.

### Why
- Premium needs a distinct color, not a separate button family.
- CTA height, spacing, and interaction behavior should stay centralized in `src/components/ui/Button.*` so Premium popups, Premium screen checkout, and future Premium actions remain consistent.

### Scope
- Shared Button premium variant and Premium screen Button usage only.
- No pricing, billing, Stripe, Firebase, package, ads, simulator, logging, onboarding, PWA, nav, or toast behavior changed.

## PREMIUM-08B — Template mutation guards and public pricing alignment
**Date:** 2026-06-09
**Type:** premium contract hardening / public pricing UI correction

### Changed
- Added store-level template mutation guards so free users cannot bypass the saved-template library limit by calling template create actions directly.
- Added store-level edit/delete guards for the free weekly template management limit, while preserving favorite toggles as lightweight non-counted changes.
- Moved successful free edit/delete usage consumption into the template store mutation boundary so UI and direct calls share the same limit contract.
- Synced the public Pricing page with the approved Premium pricing: 14-day free trial, `$3.99/month`, and `$29.99/year`.
- Kept public plan cards balanced and compact, with Free and Premium side by side on larger screens and a horizontal carousel on smaller viewports.

### Scope
- Template store mutation guards, public pricing content/layout, docs, and targeted tests only.
- No Stripe price IDs, Firebase rules/data contract, package files, simulator math, food logging, onboarding, PWA behavior, nav design, or toast visual design changed.

# PREMIUM-08A — Backend entitlement coverage alignment and premium neon gold polish

- Moved backend billing entitlement payload constants into a dedicated `functions/billingEntitlements.js` module so checkout/webhook subscription sync and tests share the same contract source.
- Aligned backend free and Premium entitlement payloads with the frontend feature catalog, including `charts`, `autoLog`, and `simulator`, while keeping `historyAdjustment` free.
- Added cross-boundary entitlement coverage tests that compare backend billing entitlement keys and values against `src/domain/features.js` plan defaults.
- Brightened the shared premium accent token to neon gold so premium buttons, crowns, locks, and related accents do not look faded.
- Scope was limited to backend entitlement contract coverage, tests, docs, changelog, and the shared premium color token; no Stripe product/price IDs, package files, Firebase rules/data contract, billing product rules, analytics event names, ads behavior, simulator math, food logging, Quick Log, Meals/templates business logic, onboarding, profile, PWA/service-worker behavior, nav design, or toast visual design was changed.

# PREMIUM-07F — Monthly pricing accent polish

- Updated the Monthly plan tagline from muted text to the app accent color so it still feels like a Premium service option while Annual keeps the stronger gold Recommended cue.
- Kept pricing layout, billing behavior, Stripe price ID handling, and Premium CTA logic unchanged.

# PREMIUM-07D — Premium pricing and benefits copy correction

- Kept Monthly and Annual pricing cards side by side on smaller screens so the plan comparison remains compact and consistent.
- Changed both plan buttons to the same visible `Checkout` label with the checkout icon; Annual remains the emphasized CTA through the premium button variant.
- Corrected the trial framing so both plans clearly include a 14-day free trial and can be cancelled anytime before the selected monthly or annual billing starts.
- Simplified the bottom trial section to default to the monthly plan after the 14-day trial and removed the extra `Use monthly instead` action.
- Refined `What you get` so Premium benefits are more enticing while Free remains useful, with crown icons for Premium rows and check icons for Free rows.
- Scope was limited to Premium screen copy/layout/icons, app icon export, tests, docs, and changelog; no package dependency versions, package-lock, Firebase rules/data contract, Stripe product/price IDs, billing product rules, analytics event names, ads behavior, simulator math, macro calculations, food logging, Quick Log, Meals/templates business logic, onboarding, profile baseline behavior, PWA/service-worker behavior, top nav, bottom nav, or toast visual design was changed.

# PREMIUM-07C — Premium authenticated design alignment

- Updated the annual Premium display price from `$39.99 / year` to `$29.99 / year` while preserving environment-based Stripe price IDs and checkout boundaries.
- Added a conditional More menu `Go Premium` row directly below the profile card for non-Premium users, using the crown icon and premium accent; Premium users do not see the row.
- Rebuilt the Premium screen to follow authenticated-page design rules: no main-card borderlines, no floating descriptions outside wrappers, no all-caps section labels, no icon backgrounds/borders, no sticky CTA, and gold reserved for premium icons/buttons.
- Simplified Premium pricing into side-by-side Monthly and Annual cards, combined Premium and Free benefits into one seamless section, and added a concise 14-day free trial CTA section.
- Scope was limited to Premium pricing presentation, Premium screen layout, More menu Premium entry, tests, docs, and changelog; no package dependency versions, package-lock, Firebase rules/data contract, Stripe product/price IDs, billing product rules, analytics event names, ads behavior, simulator math, macro calculations, food logging, Quick Log, Meals/templates business logic, onboarding, profile baseline behavior, PWA/service-worker behavior, top nav, bottom nav, or toast visual design was changed.

# PREMIUM-07B — Premium pricing, adjustment access, and authenticated screen alignment

- Made History adjustment free because adjustment is already constrained by the selected/filtered History dates.
- Updated the premium entitlement catalog so free users receive `historyAdjustment` access while longer History/Insights ranges, simulator, auto-log, exports, and unlimited templates remain premium-gated.
- Updated Stripe entitlement payload constants so backend-synced free and Premium states also keep History adjustment available.
- Reworked the authenticated Premium screen to follow the current app-page design language with normal cards, section headers, list rows, and no sticky bottom CTA or special premium background wash.
- Updated Premium pricing to add a 14-day free trial and monthly/annual checkout buttons; the annual display price was later revised in PREMIUM-07C.
- Added monthly/annual checkout interval support through the existing Stripe Checkout function and a configurable `STRIPE_PREMIUM_TRIAL_DAYS` value that defaults to 14.
- Scope was limited to Premium pricing/access presentation, Stripe checkout interval/trial configuration, tests, docs, and changelog; no package dependency versions, package-lock, Firebase rules/data contract, Stripe price ids, analytics event names, ads behavior, simulator math, macro calculations, food logging, Quick Log, Meals/templates business logic, onboarding, profile baseline behavior, PWA/service-worker behavior, top nav, bottom nav, or toast visual design was changed.

# PREMIUM-07A — Premium visual language and screen revamp

- Standardized locked premium menu/button indicators on a golden padlock icon instead of text labels or tiny range dots.
- Updated shared range filters so locked History and Insights ranges show the golden padlock in the button corner.
- Changed More > Simulator and Meals template Auto-log locked entries to use the golden padlock icon while removing extra Premium wording from menu rows.
- Added a shared header-action lock adornment so the History adjustment action can keep its normal action icon and show the golden padlock in the upper-right corner.
- Updated Insights so free users can use the 1W Insights surface, while longer Insights ranges route to the shared premium prompt.
- Revamped the authenticated Premium screen to remove the sticky bottom CTA and special premium background washes while preserving shared cards, spacing, typography, and secure Stripe checkout/manage boundaries.
- Kept the crown as the Premium badge icon for popups and the Premium screen, with a heavier stroke for better visual weight.
- Set the premium token to a golden color in both light and dark themes so premium buttons/icons stay consistent.
- Scope was limited to premium visual language, range/button/menu indicators, Insights range access presentation, Premium screen layout/copy, tests, docs, and changelog; no package dependency versions, package-lock, Firebase rules/data contract, Stripe product/price IDs, billing product rules, analytics semantics, ads behavior, simulator math, macro calculations, food logging, Quick Log, Meals/templates business logic, onboarding, profile baseline behavior, PWA/service-worker behavior, top nav, bottom nav, or toast visual design was changed.

# PREMIUM-06 — Billing return boundary and offline write message contract

- Routed Stripe checkout success, checkout cancellation, delayed entitlement sync, and entitlement verification failure through the centralized toast master instead of the custom authenticated-shell upgrade banner family.
- Added handling for `?stripe=checkout-cancelled` so cancelled Stripe returns show one calm shared toast and clean the URL.
- Preserved the existing Stripe checkout, customer portal, billing snapshot refresh, and purchase-completed analytics event boundaries without changing Stripe product/price ids or billing product rules.
- Fixed the stale offline write test/message mismatch by aligning `runResilientWrite` and its test with the current centralized offline copy: `You are currently offline.`
- Added focused billing-boundary tests for cancellation, successful entitlement verification, verification failure, and offline write blocking.
- Scope was limited to billing return handling, shared toast message ownership, the attached offline-write test failure, validation, docs, and changelog; no package dependency versions, package-lock, Firebase rules/data contract, Stripe product/price IDs, billing product rules, ads behavior, simulator math, macro calculations, food logging, Quick Log, Meals/templates business behavior, onboarding, profile baseline behavior, PWA/service-worker behavior, top nav, bottom nav, or toast visual design was changed.

# PREMIUM-05 — Premium screen and upgrade prompt consistency

- Updated the authenticated Premium screen to use calm customer-facing copy while preserving the existing checkout and subscription-management function boundaries.
- Removed sandbox, webhook, and implementation-source wording from the Premium page so billing internals do not appear in the product UI.
- Aligned the Premium page and upgrade modal with the current fitmacros design language by keeping shared cards, buttons, overlays, spacing tokens, shadows, and responsive patterns while using the existing premium color token for the Premium accent.
- Added focused Premium screen tests to guard the customer-facing copy and prevent implementation wording from returning.
- Scope was limited to Premium screen/prompt copy, tokenized styling, validation, tests, docs, and changelog; no package dependency versions, package-lock, Firebase rules/data contract, Stripe product/price IDs, billing product rules, analytics semantics, ads behavior, simulator math, macro calculations, food logging, Quick Log, Meals/templates business behavior, onboarding, profile baseline behavior, PWA/service-worker behavior, top nav, bottom nav, or toast visual design was changed.

# M-PWA-10C — Final PWA documentation consolidation and stale-doc cleanup

- Consolidated mobile/PWA implementation guidance into `docs/dev-rule/pwa-installability-and-offline-shell.md` as the single current source of truth for installability, offline fallback, update handling, toast ownership, mobile shell behavior, validation, manual QA, and lightweight future enhancements.
- Removed stale `docs/dev-rule/mobile-pwa-*.md` phase documents so superseded Retry/Reload/static-fallback/service-worker-reset guidance no longer lives in the repo.
- Updated mobile and overlay validation scripts to validate against the single current PWA implementation document instead of deleted phase-specific docs.
- Scope was documentation and validation-script cleanup only; no runtime behavior, package dependency versions, service-worker behavior, offline writes, Firebase rules/data contract, food logging logic, macro math, simulator, billing, ads, analytics semantics, onboarding, profile, nav, bottom-nav, or toast visual behavior was changed.

# M-PWA-10B — Offline recovery reliability and Install App shell alignment

- Removed the destructive iOS static fallback recovery that unregistered service workers and cleared `fitmacros-sw-*` caches; the fallback now uses a non-destructive network probe and cache-busted navigation after reconnect.
- Added a dedicated offline recovery reload path for React startup offline recovery so Android and React-mounted recovery screens auto-navigate after reconnect without using the deployment-update service-worker reload path.
- Kept offline startup recovery buttonless and toast-free: the user sees one centered offline recovery screen and fitmacros recovers automatically after the app origin is reachable.
- Updated the Install App page so it ignores the More-context Back action and follows the public document page pattern without a back button.
- Scope was limited to offline recovery reliability, Install App shell alignment, validation, tests, docs, and changelog; no offline writes, Firebase rules/data contract, package dependency versions, food logging logic, macro math, simulator, billing, ads, analytics semantics, onboarding, profile, nav, bottom-nav, or toast visual behavior was changed.

# M-PWA-10 — Final mobile/PWA release QA closure

- Added the final mobile/PWA release closure checklist in `docs/dev-rule/mobile-pwa-final-release-qa-closure.md`, defining source validation, live device/browser evidence, go/no-go rules, toast-message boundaries, and release-stop conditions.
- Linked M-PWA-10 from the PWA shell contract and QA matrix so mobile/PWA readiness cannot be called complete from source validation alone.
- Scope was documentation/checklist only; no runtime behavior, package files, Firebase rules/data contract, food logging, macro math, simulator, billing, ads, analytics, onboarding, profile, nav, bottom-nav, or toast visual behavior was changed.

# M-PWA-09 — Offline write sync architecture

- Added the offline write sync architecture record in `docs/dev-rule/mobile-pwa-offline-write-sync-architecture.md` while keeping offline writes explicitly unimplemented.
- Documented the future operation-envelope model, idempotency requirements, replay guards, auth/account checks, duplicate-prevention rules, failure handling, and UI state requirements for any later offline write-sync project.
- Confirmed the current app remains read-only while offline: no queued writes, no background sync, no authenticated service-worker data caching, no mutation replay, and no Firebase rules/data-contract changes.
- Scope was architecture documentation only; no package files, runtime code, food logging logic, Firebase rules, macro math, simulator, billing, ads, analytics, onboarding, profile, nav, bottom-nav, or toast visual behavior was changed.

# M-PWA-08D — Install App public page and iOS fallback reset

- Rebuilt the stable `More > Install App` destination with the shared public document shell so it follows the same design language as public/help pages instead of More-specific card styling.
- Kept `More > Install App` always visible and clarified that browser install is available now while native App Store and Google Play versions are coming soon.
- Added app-shell entry tracking so manual deployment-update recovery prompts are reserved for after the authenticated shell is actually entered.
- Changed startup deployment-update failures to attempt automatic recovery first and show `Updating fitmacros.` instead of the manual `Update needed` reload card during startup.
- Hardened the static iOS offline fallback by unregistering current service workers, clearing `fitmacros-sw-*` caches, and navigating back into fitmacros after reconnect so the fallback can escape stale service-worker loops.
- Scope was limited to Install App public-page alignment, startup update recovery, static fallback recovery, validation, tests, docs, and changelog; no package dependency versions, offline writes, service-worker authenticated caching, Firebase rules/data contract, food logging, macro math, simulator, billing, ads, analytics, onboarding, profile, nav, or bottom-nav behavior was changed.

# M-PWA-08C — Install App and Startup Recovery Simplification

- Kept `More > Install App` always visible and routed it to a stable install help page.
- Updated the Install App page to mention browser install support plus App Store and Google Play native app availability status.
- Removed the manual reload button from offline startup recovery and made reconnect recovery automatic.
- Aligned the static iOS offline fallback with the React offline recovery copy and automatic reconnect behavior.
- Added startup auto-apply behavior for PWA updates detected before the app shell is entered.
- Preserved package versions, service-worker cache boundaries, Firebase rules/data contracts, and food logging behavior.

# M-PWA-08B — Install entry discoverability and iOS fallback reload fix

- Kept `More > Install app` visible whenever fitmacros is not already running in installed/standalone mode, so uninstalling the PWA no longer leaves the install entry hidden by prior accepted-install measurement.
- Preserved the native Android/Chrome prompt when `beforeinstallprompt` is available, while falling back to the approved install guidance screen when the native prompt is unavailable.
- Hardened the static iOS offline fallback reload by starting `Reload` disabled, probing the app root instead of a service-worker-managed manifest asset, avoiding automatic reload on reconnect, and using a user-tapped cache-busted navigation to re-enter fitmacros.
- Scope was limited to install entry visibility, static fallback reload reliability, validation, docs, and changelog; no offline writes, service-worker cache expansion, package dependency changes, Firebase rules/data contract, food logging, macro math, simulator, billing, ads, analytics, onboarding, profile, nav, bottom-nav, or toast visual behavior was changed.

# M-PWA-08 — Install prompt productization and measurement

- Added local-only install prompt productization measurement around the approved More > Install app entry point, recording install surface impressions and prompt outcomes without adding analytics, dependencies, or a new notification surface.
- Kept the install flow user-controlled: native prompt where `beforeinstallprompt` is available, iOS guidance where native prompt is unavailable, and no automatic onboarding/app-shell interruption.
- Added `npm run install:validate` and included it in `npm run pwa:validate` to guard the install prompt productization contract.
- Documented the M-PWA-08 install prompt contract in `docs/dev-rule/mobile-pwa-install-prompt-productization.md`.
- Scope was limited to install prompt lifecycle state, local QA measurement, validation, docs, and changelog; no package dependencies, analytics semantics, service-worker behavior, offline writes, Firebase rules/data contract, food logging logic, macro math, simulator, billing, ads, onboarding, profile, nav, bottom-nav, or toast behavior was changed.

# M-PWA-07 — Mobile performance and bundle ownership

- Added `npm run performance:validate` and `scripts/validate-mobile-performance-budget.mjs` to protect current mobile bundle owners, gzip budgets, lazy route boundaries, and connection-aware heavy preload behavior using existing Node tooling only.
- Documented the mobile bundle ownership baseline in `docs/dev-rule/mobile-pwa-mobile-performance-bundle-ownership.md`, including App shell, React, Firebase Lite, charts, Projection, Insights, History, Quick Log, Today, and CSS budgets.
- Lazy-loaded the bootstrap Firebase session recovery repo so normal startup no longer statically imports `sessionWarmupRepo` through `useAppBootstrap`.
- Scope was limited to performance validation, a tiny lazy-loading optimization, docs, and changelog; no package dependencies, Firebase transport decisions, service-worker behavior, offline writes, food logging logic, macro math, simulator, billing, ads, analytics, onboarding, profile, nav, bottom-nav, or toast behavior was changed.

# M-PWA-06 — Shared overlay and sheet behavior contract

- Added the shared mobile/PWA overlay and sheet behavior contract in `docs/dev-rule/mobile-pwa-shared-overlay-sheet-contract.md`.
- Added `useOverlayScrollLock` as the shared reference-counted body/root scroll lock used by `DialogOverlay` and `BottomComposer`, preventing touch-scroll leakage and nested-overlay premature unlocks.
- Added `npm run overlay:validate` and included it in `npm run mobile:validate` so shared overlay/sheet guardrails run with mobile validation.
- Added targeted tests for `DialogOverlay` scroll locking and the shared overlay scroll lock hook.
- Scope was limited to shared overlay contract, scroll-lock consolidation, validation, tests, docs, and changelog; no overlay redesign, screen-specific PWA safe-area hacks, package dependency changes, food logging, macro math, simulator, Firebase rules/data contract, billing, ads, analytics, onboarding, profile, nav behavior, bottom-nav behavior, or toast visual redesign was changed.

# M-PWA-05D — Offline recovery reload consistency

- Fixed Android installed PWA offline recovery so restoring connection enables `Reload` but does not automatically leave the recovery screen or proceed into update/app flow.
- Fixed the static iOS offline fallback so `Reload` is disabled until a real app-origin connection probe succeeds, then performs a cache-busted `/today` recovery navigation when tapped.
- Kept Android and iOS on the same product flow: offline recovery first, user-controlled reload only, no passive toast over recovery, and no auto-reload on reconnect.
- Documented why Android can reach React recovery while iOS can hit `public/offline.html`: Android often restores the cached React navigation shell, while iOS installed PWA can fail to restore the app shell after cache/update lifecycle changes and therefore falls back before React mounts.
- Scope was limited to offline recovery state latching, fallback reload readiness, tests, validation, docs, and changelog; no offline writes, service-worker cache expansion, Firebase rules/data contract, package dependency versions, food logging logic, macro math, simulator, billing, ads, analytics, onboarding, profile, nav, or bottom-nav behavior was changed.

# M-PWA-05C — Offline recovery UI unification and icon centering

- Unified the static service-worker offline fallback with the approved React offline recovery design so Android and iOS installed PWAs no longer show two different offline UI variants.
- Replaced the static fallback logo/marketing layout, long paragraph, and `Retry` wording with the approved recovery contract: `OFFLINE`, `You are currently offline.`, `Reconnect, then reload fitmacros.`, `Nothing is queued while offline.`, and a right-aligned `Reload` action.
- Kept the fallback functional by checking connection and reopening `/today` with a cache-busted recovery reload marker once the app origin is reachable.
- Made `GlobalFeedbackLayer` honor `suppressLoading` so passive toasts are cleared and hidden while startup/recovery screens are blocking app entry.
- Regenerated Android/iOS install icons so the visible logo mark is centered with equal measured margins, while keeping the Apple touch icon opaque to avoid the iOS light border.
- Scope was limited to offline recovery presentation, passive toast suppression during loading/recovery, icon asset centering, validation, docs, and changelog; no offline writes, service-worker cache expansion, Firebase rules/data contract, package dependency versions, food logging logic, macro math, simulator, billing, ads, analytics, onboarding, profile, nav, or bottom-nav behavior was changed.

# M-PWA-05B — Startup offline / update recovery hierarchy

- Fixed the installed-PWA startup hierarchy so an offline launch shows one centered offline recovery screen instead of playing the startup loader first.
- Made offline recovery take priority over update-needed copy while the browser is offline.
- Kept update-needed recovery for online deployment mismatch states only, with concise `Reload` copy.
- Gated passive offline/update toasts until after the authenticated app shell is entered.
- Shortened the passive offline toast to `You are currently offline.` and kept update toast as `A newer version is available.`.
- Prevented passive Today/History offline read errors from creating duplicate error toasts over the high-level offline state.
- Adjusted global toast top placement so it sits directly below the shared top-nav offset instead of double-counting iOS safe-area spacing.
- Scope was limited to startup/runtime recovery hierarchy, shared notification gating, concise toast copy, tests, validation, docs, and changelog; no offline writes, service-worker cache expansion, Firebase rules/data contract, package dependency versions, food logging logic, macro math, simulator, billing, ads, analytics, onboarding, profile, nav redesign, bottom-nav behavior, or toast visual redesign was changed.

# M-PWA-05 — Mobile/browser automation foundation

- Added dependency-free mobile/browser smoke automation using the existing Node/Vitest toolchain, keeping package dependency versions unchanged.
- Added `npm run mobile:validate` to statically guard the shared mobile shell, bottom nav mask, ContentFrame overflow/padding, BottomComposer viewport/safe-area contract, ToastNotice layering, runtime recovery viewport usage, and mobile viewport hardening hooks.
- Added `npm run test:mobile` to run the mobile validation script plus targeted Vitest smoke coverage for the shared app shell, bottom composer, viewport hardening, safe-area layout, and runtime recovery screen.
- Added mobile/browser smoke tests for `390x844`, `430x932`, `768x1024`, and desktop narrow `1024x768`, with the core route set documented for `/today`, `/quick-log`, `/meals`, `/history`, `/insights`, and `/more`.
- Added the M-PWA-05 implementation record in `docs/dev-rule/mobile-pwa-browser-automation.md` and linked it from the PWA shell contract.
- Scope was limited to automation/validation/docs/changelog; no Playwright/Lighthouse dependency, service-worker behavior, offline writes, Firebase rules/data contract, package dependency versions, food logging, macro math, simulator, billing, ads, analytics, onboarding, profile, nav redesign, or toast visual redesign was changed.

# M-PWA-04D — Offline update recovery layout stabilization

- Centered the blocking deployment-update recovery screen and removed the glowing primary button treatment.
- Changed the recovery primary action to a simple right-aligned `Reload` button.
- Prevented queued/offline toasts from stacking over blocking runtime recovery screens.
- Delayed offline/update toast mounting until the authenticated app shell is entered.
- Made deployment recovery reload use a cache-busting navigation path so the web button does not silently do nothing.
- Updated runtime validation, targeted tests, and PWA docs.

## M-PWA-04B — Offline Fallback Centered Retry Alignment

- Refined the static `public/offline.html` fallback after live iOS installed-PWA QA showed it looked too large and too close to the top of the screen.
- Kept the in-app offline state on the single shared toast master while aligning the pre-React static fallback with the same compact product direction.
- Centered the fallback with `100dvh` and safe-area-aware padding so it respects installed mobile PWA viewport edges.
- Made the Retry button perform a real connection check, show status feedback while still offline, and reopen fitmacros on Today once the app origin is reachable again.
- Hardened `npm run pwa:validate` so the offline fallback keeps the no-queued-writes copy, dynamic viewport centering, safe-area padding, and functional retry flow.
- Scope was limited to the static offline fallback, PWA validation, docs, and changelog; no React notification family, service-worker caching expansion, offline writes, Firebase rules/data contract, package files, food logging, macro math, simulator, billing, ads, analytics, onboarding, profile, nav behavior, bottom-nav behavior, or toast visual design was changed.


## M-PWA-04 — Offline UX v1, Read-Only Clarity, No Queued Writes

- Clarified the v1 offline product contract: fitmacros can reopen cached shell/offline fallback surfaces, but live food logging and account data require a connection.
- Updated the single shared toast master offline copy to `You’re offline. Live changes need connection.` so offline state remains calm and centralized.
- Updated shared network error copy so offline failures say `You’re offline. Connect and try again.` instead of implying actions will continue automatically after reconnect.
- Changed `runResilientWrite` to fail fast while the browser is known offline rather than waiting for online and replaying the write action. This keeps M-PWA-04 explicitly read-only with no queued writes.
- Updated the branded offline fallback to state that nothing is queued while offline, and hardened `npm run pwa:validate` to guard that contract.
- Added the M-PWA-04 implementation record in `docs/dev-rule/mobile-pwa-offline-ux-read-only-clarity.md` and linked it from the PWA shell contract.
- Scope was limited to offline UX/read-only clarity, shared network/write guards, validation, docs, and changelog; no service-worker caching expansion, offline write queue, Firebase rules/data contract, package files, food logging logic, macro math, simulator, billing, ads, analytics, onboarding, profile, nav behavior, bottom-nav behavior, or toast visual redesign was changed.


## M-PWA-03E — Toast Master Consolidation and iOS Icon Polish

- Consolidated the toast copy/configuration source into `feedbackToastMaster` so app code no longer imports separate `feedbackMessages` or `feedbackToastPresets` exports.
- Preserved the approved toast messages while allowing system notices such as offline and update available to use the full master entry for variant, persistence, dismissibility, and action defaults.
- Migrated existing `feedbackMessages` call sites to `feedbackToastMaster.<key>.message` to avoid maintaining two public toast catalogs.
- Regenerated `public/icons/apple-touch-icon.png` as an opaque full-bleed iOS home-screen icon so iOS does not render the previous transparent padding as a light border/halo.
- Hardened `scripts/validate-pwa-assets.mjs` so the Apple touch icon must remain opaque.
- Scope was limited to shared toast master consolidation, Apple install icon polish, validation, docs, and changelog; no service-worker behavior, package files, Firebase, logging logic, macro math, simulator, billing, ads, analytics, onboarding, profile, nav behavior, bottom-nav behavior, or toast visual redesign was changed.


## M-PWA-03D — Update Toast Presentation Alignment

- Aligned the PWA update toast with the approved shared warning/system notice format so `A newer version is available.` now uses the compact warning `!` badge instead of the neutral info icon.
- Updated the shared `ToastNotice` action order so neutral/dismissive actions render before positive actions; the update toast now reads `Dismiss` then `Reload`.
- Added centralized `feedbackToastPresets` for system/PWA notices so offline and update toast variant/copy/action defaults are defined in the UI feedback helper instead of being assembled per notification call site.
- Updated targeted toast and network-status tests to lock in the warning variant, persistent action contract, and dismiss-before-positive ordering.
- Scope was limited to shared toast presentation/configuration, system PWA update routing, tests, docs, and changelog; no service-worker activation behavior, package files, Firebase, logging logic, macro math, simulator, billing, ads, analytics, onboarding, profile, or nav behavior was changed.


## M-PWA-03C — iOS Installed PWA App-Height Launch Correction

- Followed up on the M-PWA-03B live-device result after screenshots confirmed the bottom nav still opened too high on iOS installed PWA until the user dragged/scrolls the viewport.
- Tightened the shared `useMobileViewportHardening.js` launch calculation so installed iOS PWA app height uses the largest reliable viewport signal available at startup: `window.innerHeight`, `visualViewport.height`, `documentElement.clientHeight`, or `screen.height`.
- Preserved the Android/non-standalone path so Android installed PWA behavior is not changed by the iOS fallback.
- Updated the shared PWA safe-area layout contract test and implementation doc to reflect the more precise root cause: iOS standalone can initially report a short app height, not just an excessive bottom inset.
- Scope was limited to shared PWA viewport-height stabilization and documentation; no BottomNav markup, screen-specific margins, service-worker caching, offline writes, package files, Firebase, logging logic, macro math, simulator, billing, ads, analytics, onboarding, profile, nav redesign, or toast visual design was changed.


## M-PWA-03B — iOS Installed PWA Bottom Nav Initial Position Fix

- Fixed the shared iOS installed-PWA shell behavior where the bottom navigation could initially sit too high until the user dragged/scrolls the viewport.
- Kept the conservative iOS top/content safe-area fallback, but changed the visible bottom nav inset to use the raw bottom safe-area value capped to a compact amount so the nav starts closer to the actual bottom.
- Added delayed installed-iOS-PWA viewport refreshes in `useMobileViewportHardening.js` so WebKit launch-time viewport settling is applied automatically instead of waiting for a manual drag.
- Updated the shared PWA safe-area layout test and implementation docs to lock in the shared-layer contract.
- Scope was limited to shared PWA safe-area/viewport shell behavior and documentation; no BottomNav markup, screen-specific margins, service-worker caching, offline writes, package files, Firebase, logging logic, macro math, simulator, billing, ads, analytics, onboarding, profile, nav redesign, or toast visual design was changed.


## M-PWA-03 — Service-Worker Lifecycle and Cache Hardening

- Completed a scoped service-worker lifecycle/cache hardening pass after the M-PWA-02 installability audit baseline.
- Replaced the manually maintained deployed cache-version requirement with a build-stamped `dist/sw.js` version placeholder flow through `scripts/stamp-service-worker-build.mjs` and the root build script.
- Added throttled service-worker update checks on initial registration, tab visibility return, window focus, reconnect, and a periodic long-lived-tab interval so stale deployments are discovered more reliably without silent reloads.
- Added runtime cache trimming after navigation/static asset cache writes so the service worker does not grow same-origin runtime cache entries indefinitely.
- Extended PWA runtime validation and targeted tests to lock in build stamping, cache trimming, proactive update checks, and the existing network-only Firebase/Auth/Stripe/product endpoint boundary.
- Preserved the existing shared update toast flow and user-initiated reload behavior; no offline writes, queued sync, Firebase rules/data contract, package dependency versions, food logging, macro math, simulator, billing, ads, analytics semantics, nav behavior, toast visual design, onboarding, or profile behavior was changed.


## M-PWA-02 — Installability Presentation Audit and Validation Hardening

- Completed an audit-first installability presentation pass against the current M-PWA-01 source-of-truth repo.
- Added `docs/dev-rule/mobile-pwa-installability-presentation-audit.md` to record the verified manifest, icon, Apple metadata, shortcut, screenshot, and manual QA status for installed-app presentation.
- Hardened `scripts/validate-pwa-assets.mjs` so `npm run pwa:validate` now verifies PNG signatures, icon dimensions, Apple touch icon dimensions, manifest identity/launch/display metadata, theme color shape, categories, and core route shortcut metadata.
- Linked the M-PWA-02 audit from the existing PWA installability/offline shell contract.
- Confirmed no manifest field replacement, icon redraw, screenshot asset addition, install prompt productization, service-worker lifecycle change, runtime behavior change, package change, Firebase change, logging/macro logic change, nav change, toast visual change, or offline write behavior was made.


## M-PWA-01 — Evidence Baseline and Live-Device QA Matrix

- Added `docs/dev-rule/mobile-pwa-qa-matrix.md` as the dedicated manual/browser/device evidence checklist for the current mobile + PWA readiness phase.
- Captured source-code verified PWA/mobile status separately from live browser, deployed environment, and cache-sensitive verification requirements.
- Added manual QA rows for Chrome DevTools manifest validation, Android install and launch, iOS install guidance and launch, update prompt behavior, offline fallback, offline logged-in behavior, mobile keyboard/composer behavior, safe-area behavior, toast layering, slow/SaveData behavior, protected route SEO headers, and Google auth `/__/auth` helper behavior.
- Linked the QA matrix from the existing PWA installability/offline shell contract so future PWA work starts from recorded evidence before runtime changes.
- Scope was limited to documentation and changelog only; no runtime code, service-worker behavior, package files, Firebase rules, logging logic, macro math, nav behavior, toast visual design, offline writes, billing, ads, analytics, onboarding, or profile behavior was changed.


## POST-ARCH-05J — Toast Message Copy Consistency Cleanup

- Audited the shared toast/message pathways after the POST-ARCH-05I badge experiment and standardized toast copy to short sentence-style messages with terminal punctuation.
- Expanded the shared `feedbackMessages` catalog so common toast outcomes now have one reusable source, including food logging, favorites, auto-log, profile/onboarding, premium checkout, delete, and connectivity messages.
- Added a defensive formatter in the shared feedback helper so toast strings that still arrive without punctuation are normalized before display.
- Shortened the long recurring meal success toast to `Auto-log updated.` / `Auto-log disabled.` and added aliases so older long recurring copy resolves to the compact approved message.
- Replaced several direct screen-level toast strings with shared catalog messages across Quick Log, Meals, Today, History, Profile, Premium, and system/PWA notifications.
- Updated targeted toast/store tests to lock in short copy normalization and punctuation consistency.
- Scope was limited to toast copy/catalog normalization and message call sites only; no Firestore, retry logic, logging math, composer UI, simulator, billing rules, ads, analytics, nav, PWA behavior, package, or dependency changes were made.


## POST-ARCH-05I — Toast Badge Glyph Consistency Experiment

- Restored the warning toast badge to the brighter neon yellow feedback surface after the amber warning surface felt visually off-brand.
- Replaced the warning Lucide triangle with a centered `!` badge glyph so the tiny warning badge reads cleanly at toast size.
- Standardized success, error, and warning toast badge glyphs to the same dark/black foreground treatment for this design trial.
- Preserved the approved centered adaptive mobile toast layout, compact dismissible height, and `Dismiss` default-background/accent-border interaction behavior.
- Scope was limited to shared toast badge styling, warning glyph rendering, feedback tokens, tests, and changelog only; no Firestore, retry logic, logging, composer behavior, simulator, billing, ads, analytics, nav, PWA, package, or dependency changes were made.


## POST-ARCH-05H — Warning Toast Badge and Compact Dismissible Height Polish

- Updated the warning toast icon badge to use an amber warning surface with a white warning triangle so success, error, and warning notifications share the same solid-badge/white-glyph language.
- Increased the warning glyph weight slightly so the triangle reads as a deliberate badge icon instead of a thin outline.
- Reduced dismiss/action button vertical sizing so one-line dismissible toasts stay visually aligned with normal compact toasts instead of becoming noticeably taller.
- Scope was limited to shared toast UI styling, toast icon sizing, shared warning feedback token, and changelog only; no Firestore, retry logic, logging, composer behavior, simulator, billing, ads, analytics, nav, PWA, package, or dependency changes were made.


## POST-ARCH-05G — Toast Copy, Warning Tone, and Dismiss State Polish

- Changed connection/system warning toast copy to concise one-sentence wording: `The connection is unstable.`
- Updated offline/system connectivity feedback to use the warning toast tone instead of error tone, because the app continues silent recovery in the background.
- Swapped warning toast iconography to the shared Lucide warning triangle via `appIcons.feedback.warning` and the yellow warning token.
- Refined the dismiss action so it has the shared background surface by default with no visible border, then shows a 1px accent border only on hover, focus, or active press.
- Added feedback message aliases so older long connection copy normalizes to the approved shorter toast copy.
- Scope was limited to shared toast UI/copy behavior, network toast routing, tests, and changelog only; no Firestore, retry logic, logging, simulator, billing, ads, analytics, nav, PWA, package, or dependency changes were made.


## POST-ARCH-05F — Centered Adaptive Mobile Toast Layout

- Corrected the shared `ToastNotice` mobile host so top toasts remain horizontally centered within the available safe viewport instead of drifting to the left edge.
- Preserved adaptive toast sizing: short messages stay compact while longer messages can expand up to the available mobile width and wrap naturally.
- Kept the dismiss action right-aligned, with its existing 1px border and shared background-fill hover/focus/active states.
- Scope was limited to shared toast CSS and changelog only; no Firestore, logging, meal composer validation, simulator, billing, ads, analytics, nav, PWA, package, or dependency changes were made.


## POST-ARCH-05E — Meal Composer Required Nutrition Guard and Adaptive Toast Width

- Updated the shared meal composer validation path so Quick Add and Meals template creation/editing require complete nutrition inputs before save/log actions can run.
- Prevented blank macro/calorie fields from being silently coerced into zero-calorie logged meals. Individual zero macros are still allowed when the meal has positive calories, so foods like mostly-fat items remain valid.
- Refined the shared toast mobile width behavior so short messages stay compact while longer dismissible messages expand up to the available safe viewport width instead of being forced into either a tiny column or a full-width bar.
- Scope was limited to shared meal composer validation, Quick Add/Meals validation call sites, shared toast CSS, tests, and changelog only; no Firestore transport, package, billing, ads, analytics, simulator, macro math, nav, or PWA logic was changed.


## POST-ARCH-05D — Toast Mobile Width and Wrapping Polish

- Updated the shared `ToastNotice` mobile layout so top toasts use the available viewport width while still respecting 16px side margins.
- Prevented dismissible toast copy from collapsing into a narrow column on mobile by making the mobile toast fill its safe viewport container.
- Preserved the existing desktop fit-content toast behavior, shared dismiss border/background states, portal layering, and quiet secondary dismiss treatment.
- Scope was limited to shared toast CSS and changelog only; no Firestore, logging, simulator, billing, ads, analytics, nav, PWA, package, or dependency changes were made.


## POST-ARCH-05C — Toast Dismiss Border and Background State Polish

- Updated the shared `ToastNotice` dismiss control so it keeps a 1px default border using the same shared `--button-background` surface color that fills the button on hover, focus, or active press.
- Preserved the quiet secondary dismiss treatment while making the state change read as a background fill instead of a border/ring highlight.
- Scope was limited to shared toast CSS and changelog only; no Firestore, logging, simulator, billing, ads, analytics, nav, PWA, package, or dependency changes were made.


## POST-ARCH-05B — Toast Dismiss Background Hover Polish

- Updated the shared `ToastNotice` dismiss control so hover/focus feedback changes the button background instead of emphasizing the border.
- Kept the dismiss action quiet and secondary by using the shared `--button-background` hover surface rather than the primary CTA/accent fill.
- Removed the inset border highlight from the dismiss hover/focus state so dark and light themes follow the same shared background-surface behavior.
- Scope was limited to the shared toast CSS and changelog only; no Firestore, logging, simulator, billing, ads, analytics, nav, PWA, package, or dependency changes were made.


## POST-ARCH-05A — Toast Alignment and Dismiss Action Polish

- Refined the shared `ToastNotice` layout so the icon, message, and action controls use a stable left-to-right grid with vertically centered content.
- Kept toast message text left-aligned and allowed it to wrap without clipping.
- Updated the dismissible toast action to use the shared `--button-background` surface in both light and dark themes instead of a one-off/undefined highlight background.
- Kept true toast action buttons visually distinct from the quiet `Dismiss` utility action.
- Scope was limited to the shared toast CSS and changelog only; no Firestore, logging, simulator, billing, ads, analytics, nav, or package changes were made.


## POST-ARCH-05 — Final Validation and Release Package

- Ran final release validation against the uploaded POST-ARCH-04C source-of-truth repo without changing dependency versions or regenerating the root lockfile.
- Fixed the Profile onboarding baseline card test cleanup so targeted validation remains reliable when Vitest runs files in a shared fork.
- Added test-local Firebase session controller mocks to App auth transition and onboarding gate tests so targeted runs do not initialize the real Firebase Auth client or emit mock-runtime stderr.
- Preserved the existing Firebase Lite, operation-runner, shared toast, input-bounds, PWA, nav, billing, ads, analytics, and simulator behavior.

## POST-ARCH-04C — Package Restore and Notification Catalog Consolidation

- Restored the validated root `package.json` and `package-lock.json` files supplied during StackBlitz validation without changing dependency versions.
- Removed the separate `src/lib/notifications/notificationMessages.js` catalog and moved shared notification copy into the existing UI feedback helper layer.
- Kept persistent dismissible system notices on the same shared toast pathway with the existing `Dismiss` button behavior.
- Adjusted toast alignment so messages are vertically centered, action controls align to the right, and full messages wrap instead of clipping.

## POST-ARCH-04B — Notification catalog and shared input bounds revamp
**Date:** 2026-06-05
**Type:** validation / toast copy / shared input guardrails

### Changed
- Added a shared notification message catalog so common toast copy is short, clear, and centralized instead of scattered as long ad-hoc strings.
- Updated the shared toast surface so notification messages wrap and display in full instead of being clipped with ellipses.
- Added shared input bounds for food names, meal macros/calories, servings, adjustment entries, profile body fields, daily targets, and simulator target inputs.
- Set the shared food/meal name maximum length to 100 characters.
- Applied shared bounds to meal composers used by Meals and Quick Log, History adjustments, Profile edit controls, daily target controls, and Projection simulator inputs.
- Clamped macro preview values so extreme typed input cannot break the composer preview chart or labels.
- Updated template domain write validation to use the shared product limits for food names, servings, calories, protein, carbs, and fat.
- Cleaned Firebase repo tests that were emitting session mock stderr and updated billing entitlement polling tests to match operation-runner recovery behavior.

### Why
- Toasts must always display the full message while still using compact, user-safe copy.
- Macro/calorie/name inputs should not accept absurd values that break the composer preview or create unusable saved meals.
- Input bounds belong in shared domain/form utilities, not in one-off screen patches.

### Scope
- Notification copy/display and shared form input bounds only.
- No Firebase rules, food logging math, simulator math, billing product rules, ads, analytics, top nav, bottom nav mask, or PWA viewport behavior changed.


## POST-ARCH-01 — Toast layering and error surface cleanup
**Date:** 2026-06-05
**Type:** UI feedback architecture hardening

### Changed
- Kept one shared toast notification family and extended the existing `ToastNotice` to support persistent dismissible messages and optional action buttons.
- Moved toast rendering through a document-level portal with a higher global z-index so transaction and system feedback appear above composers, dialogs, bottom sheets, modal backdrops, and blurred app content.
- Converted `NetworkStatusBanner` into a non-visual bridge that routes offline and PWA-update states through the shared toast system instead of rendering a separate banner surface.
- Removed Today/Dashboard and History inline passive-read error notices from the page content and routed those errors through the shared toast system with Dismiss support.
- Added a dev/staging QA helper at `window.fitmacrosQa.showToast(...)` and `window.fitmacrosQa.clearToast()` for testing toast behavior above composers without forcing Firebase failures.
- Added tests and source guards for dismissible toasts, portal layering, offline/update routing, and keeping passive system errors out of inline app-card notice surfaces.

### Why
- Toasts were appearing behind composer overlays and were blurred with the background, making user-triggered save/log/delete failures hard to see or dismiss.
- Non-form system/data errors should not live inside primary app cards. Form validation remains inline inside forms, but transaction and system feedback now share one consistent toast surface.

### Scope
- Shared feedback/toast layer, invisible network/update bridge, Dashboard/History passive-error surface, QA trigger, tests, and documentation only.
- No Firebase data contract changes, no Firestore rules changes, no food logging math, no simulator changes, no billing product-rule changes, no nav redesign, and no cleanup/dead-code deletion.


## ARCH-06 through ARCH-10 — Firebase operation migration and console-noise stabilization

- Migrated Today/History daily-log reads to the centralized Firebase operation runner while preserving existing store-facing return shapes.
- Migrated Meals/template reads and writes to the centralized operation runner.
- Migrated profile, target, program phase, and weight-log operations to the centralized operation runner where safe.
- Migrated daily adjustment, delete, auto-log slot/batch maintenance, and billing entitlement polling through the centralized operation runner.
- Moved passive auto-log checkpoint persistence out of Firestore user-root writes and into client-local maintenance state to stop permission-denied Firestore commit noise during passive startup reconciliation.
- Set Firestore Lite SDK logging to silent unless explicit Firebase debug logging is requested.
- Added test-safe Firebase runtime env defaults in `vitest.setup.js` so app/auth transition tests do not fail when importing the Firebase session controller without local `.env` files.
- Added documentation for the combined ARCH-06 through ARCH-10 stabilization pass.

## FIRESTORE-49 — Move client Firestore operations to Firestore Lite
**Date:** 2026-06-04
**Type:** Emergency Firebase client stabilization before ARCH-06

### Changed
- Moved production client Firestore imports under `src/` from the full Firestore SDK to `firebase/firestore/lite` to avoid the watch/listen transport path that continued producing `ca9` / `b815` internal assertion loops on staging.
- Removed the `enableNetwork(db)` dependency from `sessionController`; Firestore Lite does not expose the full SDK network toggle, so the session controller now warms Auth token readiness while operation-level reads/writes prove transport readiness.
- Kept billing entitlement polling, but made entitlement polling failures quiet: preserve the last known subscription state, mark the connection degraded internally, and do not show the top-page “Subscription status needs attention” banner.
- Skipped the passive account-deletion status check in staging/development so Cloud Functions CORS allowlist issues do not spam the console during normal app QA. User-triggered delete/restore actions still call the Functions endpoint.
- Added `docs/dev-rule/firestore-lite-emergency-stabilization.md` to document the emergency decision and ARCH-06 resume criteria.

### Why
- The earlier entitlement listener removal was not enough. Staging logs showed Firestore `12.13.0` internal assertion failures during profile/onboarding/history reads as well, which means ordinary full-SDK reads were still entering the listen/watch stream path. Once that client state is poisoned, logging, meal creation, reads, and writes can all fail until refresh.

### Scope
- Emergency stabilization only. No ARCH-06 migration, no Firestore rules change, no simulator change, no billing product-rule redesign, no ads/analytics, no navigation chrome, and no macro calculation changes.

## FIRESTORE-48 — Disable Firestore entitlement watch listener
**Date:** 2026-06-04
**Type:** Emergency Firebase watch-stream stabilization before ARCH-06

### Changed
- Replaced the premium entitlement `onSnapshot` listener in `billingRepo` with a safe `getDoc` polling compatibility wrapper.
- Kept the existing `observePremiumEntitlement()` public API so billing store wiring does not change.
- Added retry polling after failed entitlement reads and immediate retry on `online` / visible-tab lifecycle signals.
- Matched the StackBlitz-safe package setup provided during QA: Firebase pinned to `12.13.0`, Vite held to the install-safe `6.3.x` line, and no `package-lock.json` included in this validation ZIP.
- Added billing repo tests proving entitlement reads/polling use `getDoc` and do not open a Firestore watch listener.

### Why
- Browser QA still showed Firestore `12.13.0` internal assertion loops with `ca9` followed by repeated `b815`. The stack trace points to `PersistentListenStream` / watch-stream handling, not normal `getDoc` or transaction code. Since `billingRepo` was the only production client file using `onSnapshot`, removing that listener is the smallest safe stabilization before continuing ARCH-06.

### Scope
- Emergency watch-stream stabilization only. No ARCH-06 Today/History migration, no Firestore rules change, no billing product logic change, no simulator, no ads/analytics, no navigation, and no macro calculation changes.

## ARCH-05 — Migrate Quick Log/manual writes
**Date:** 2026-06-04
**Type:** Firebase architecture migration phase

### Changed
- Migrated manual daily-log template and custom entry writes to `writeWithFirebaseSession()` so Quick Log/manual writes now use the shared ARCH-03 operation runner contract.
- Added stable `clientActionId` handling in the daily log store for user-triggered manual logging retries.
- Persisted pending failed manual-log action IDs briefly so a user retry after a recoverable failure can target the same durable operation instead of creating a separate entry.
- Derived deterministic `fm_log_` entry document IDs from manual write idempotency keys.
- Changed manual write transactions to check the target entry document before writing or incrementing summary totals, returning already-applied data when the intended entry already exists.
- Added tests for operation-runner migration, deterministic idempotent entry IDs, already-applied/no-double-count behavior, and retry reuse of `clientActionId`.

### Why
- ARCH-05 stabilizes the highest-frequency user-triggered mutation surface. A temporary Firestore/auth/session failure or uncertain commit must not require a refresh, duplicate food entries, or double-count daily summary totals.

### Scope
- Quick Log/manual daily-log write migration only.
- No Today/History read migration, Meals/templates migration, target/profile write migration, Firestore rules changes, simulator math, billing, ads, analytics, bottom nav, PWA viewport, or macro calculation changes.

## ARCH-04 — Migrate Profile/onboarding baseline
**Date:** 2026-06-04
**Type:** Firebase architecture migration phase

### Changed
- Migrated `getInitialOnboardingRecordResult()` to `readWithFirebaseSession()` so the `initial_profile` read now uses the shared ARCH-03 operation runner contract.
- Migrated `saveInitialOnboardingRecord()` to `writeWithFirebaseSession()` with a stable `initial_profile` idempotency key and already-applied handling for existing baseline documents.
- Added stricter onboarding baseline read-shape validation before normalization so invalid snapshots do not get fabricated into default values.
- Kept loaded, missing, unavailable/failed, and invalid Profile baseline states distinct and product-safe.
- Connected the Profile baseline retry trigger to the ARCH-02 Firebase session controller readiness signal while preserving the existing timed retry fallback until broader migrations remove local compatibility paths safely.
- Updated tests for loaded, missing, failed, invalid, save success, already-applied, and required-write-failure behavior.

### Why
- ARCH-04 is the first real migration onto the session/operation architecture. The Profile onboarding baseline is the highest-risk proof path because existing users may already have `users/{uid}/onboarding_records/initial_profile`, and the app must not falsely display it as missing or require refresh after recoverable Firebase session issues.

### Scope
- Profile/onboarding baseline read/write migration only.
- No Quick Log migration, Today/History migration, Meals/templates, target/profile write migration, Firestore rules changes, simulator math, billing, ads, analytics, bottom nav, PWA viewport, or macro calculation changes.

## ARCH-03 — Operation runner foundation
**Date:** 2026-06-04
**Type:** Firebase architecture foundation phase

### Changed
- Added `src/lib/firebase/operationRunner.js` with shared `readWithFirebaseSession()` and `writeWithFirebaseSession()` foundations.
- Added typed product-safe operation result helpers in `src/lib/firebase/operationResult.js`.
- Added central read/write policy modules for priority, stale-data behavior, retry budgets, idempotency guardrails, and recovery settings.
- Connected the runner foundation to the ARCH-02 session controller so operations can ensure session readiness, mark degraded state, recover before retry, and return clean `success`, `missing`, `unavailable`, `rejected`, and `already-applied` results.
- Added tests proving read/write success contracts, missing reads, unavailable stale-data fallback, durable rejection behavior, session recovery before retry, idempotent already-applied writes, and non-idempotent retry limiting.
- Added ARCH-03 documentation while preserving existing repo behavior; no Firebase repository was migrated in this phase.

### Why
- The ARCH roadmap requires a single operation runner contract before migrating Profile, Quick Log, Today/History, Meals, Targets, and remaining Firebase surfaces. This foundation gives later phases a typed shared policy layer without mixing migration work into ARCH-03.

### Scope
- Operation-runner foundation, read/write policy/result contracts, tests, and documentation only.
- No Profile/onboarding migration, no Quick Log migration, no Today/History read migration, no UI changes, no Firestore rules changes, no simulator/billing/ads/analytics changes, and no macro calculation changes.

## ARCH-02 — Session controller foundation
**Date:** 2026-06-04
**Type:** Firebase architecture foundation phase

### Changed
- Added `src/lib/firebase/sessionController.js` as the first-class Firebase session state foundation required by the ARCH roadmap.
- Added shared session statuses: `starting`, `auth-ready`, `firestore-ready`, `degraded`, `recovering`, and `offline`.
- Centralized authenticated token warmup, Firestore `enableNetwork(db)` warmup, warmup success/failure TTL behavior, retry budget state, session diagnostics, and subscription support in the session controller.
- Added online/offline and visibility-resume lifecycle recovery hooks for degraded authenticated sessions.
- Updated `sessionWarmupRepo` to delegate to the new controller while preserving the existing public warmup/recovery API used by emergency stabilization code.
- Updated `useAppBootstrap` to start the controller lifecycle, mirror auth readiness into the controller, and mark bootstrap data-layer failures as degraded session state.
- Added controller tests for status transitions, warmup success, failed warmup retry behavior, shared retry budget, and online lifecycle recovery.
- Added ARCH-02 documentation and updated the Firebase entry-point source guard to approve the new controller file.

### Why
- The ARCH roadmap requires Firebase readiness to become a first-class application state before operation runner work starts. This creates the central session foundation without prematurely migrating repositories or deleting existing emergency fixes.

### Scope
- Session-controller foundation, compatibility wiring, tests, source guard, and docs only.
- No operation runner implementation, no Profile/onboarding migration, no Quick Log migration, no daily read migration, no UI changes, no Firestore rules changes, no simulator/billing/ads/analytics changes, and no macro calculation changes.

## ARCH-01 — Firebase operation inventory
**Date:** 2026-06-04
**Type:** Firebase architecture roadmap / inventory-only phase

### Changed
- Added a repo-local Firebase/Auth operation inventory for the ARCH roadmap.
- Classified current Firebase/Auth entry points by operation type, wrapper usage, retry/recovery behavior, UI behavior, idempotency risk, migration priority, and assigned ARCH phase.
- Documented approved temporary exceptions so existing emergency fixes are preserved until the central session/operation architecture replaces them safely.
- Added a permissive ARCH-01 source guard for new production Firebase/Auth entry-point files. The guard prevents new direct SDK surfaces from being added silently before the inventory is updated.

### Why
- The roadmap requires ARCH-01 to create the safety map before ARCH-02 introduces the Firebase session controller. This prevents further drift and makes later migrations traceable.

### Scope
- Documentation and source-guard tooling only.
- No runtime code migration, no UI changes, no Firestore rules changes, no simulator/billing product changes, no analytics/ads changes, and no macro calculation changes.

## FIRESTORE-47 — user-triggered write recovery hardening
**Date:** 2026-06-04
**Type:** Firebase write recovery hardening / Quick Log blocker fix

### Changed
- Added a recovery hook to resilient Firestore writes so recoverable write failures can force authenticated Firebase session recovery before retrying.
- Treated transient Firestore write failures such as unavailable, unauthenticated, permission-denied, failed-precondition, aborted, internal, and unknown as recoverable for retry purposes, while keeping invalid payload/rule-shape failures non-retryable.
- Connected Quick Log/manual daily-log writes to `recoverAuthenticatedFirebaseSession(uid)` so a temporary Firestore/auth/network session issue can self-heal during the same user-triggered log action.
- Made manual daily-log transaction retries idempotent for the generated entry document id by checking whether the entry already exists before incrementing the day summary.
- Added focused tests proving write recovery runs before retrying recoverable Firestore failures and does not retry non-recoverable validation failures.

### Why
- User QA still showed a blocking `Log failed` toast on Quick Log after the read/startup recovery pass. Startup reads could self-heal, but user-triggered Firestore writes still did not force session recovery before retrying. A temporary Firestore session failure should not require a full refresh before logging food works again.

### Scope
- Resilient Firestore write retry behavior and manual daily-log write transactions only.
- No Firebase rules, onboarding contract, passive-read UI, simulator math, billing, ads, analytics, shared top/bottom nav layout, or food macro calculations changed.

## FIRESTORE-46 — Firestore session self-healing recovery
**Date:** 2026-06-04
**Type:** Firebase session recovery hardening / degraded-read retry refinement

### Changed
- Changed authenticated Firebase session warmup so successful warmup TTL is recorded only after token warmup and `enableNetwork(db)` succeed.
- Added a short retry window for failed warmups instead of poisoning the normal 10-minute warmup TTL after a failed attempt.
- Updated session data warmup so core/route warmup timestamps are written only after the warmup queue succeeds.
- Added forced Firestore session recovery for degraded bootstrap retries and lifecycle recovery on online/visible events when a degraded bootstrap retry is pending.
- Updated bootstrap reads to use explicit throw-on-error mode so failed profile/target/day reads can schedule quiet recovery instead of settling permanently as degraded state.
- Added Profile onboarding baseline self-retry after failed reads, including scheduled retry and online/visibility retry, so a temporary Firestore read failure can resolve without a full page refresh.
- Added targeted tests for warmup TTL behavior, bootstrap recovery retry, and onboarding baseline read self-retry.

### Why
- User QA showed Profile could temporarily show “Baseline — Unavailable right now” after login, then load correctly only after a full browser refresh. The app was preventing fatal recovery, but it was not actively healing a failed Firestore session/read lifecycle. A failed warmup could also suppress later warmup attempts for the full TTL window.

### Scope
- Firestore session warmup, app bootstrap degraded-read retry, profile onboarding baseline retry, tests, and documentation only.
- No Firebase rules, simulator math, billing, ads, analytics, shared top/bottom nav layout, food macro calculations, or product UI redesign changed.

## RUNTIME-45 — data-layer-safe startup recovery
**Date:** 2026-06-04
**Type:** runtime recovery hardening / startup gating refinement

### Changed
- Added an explicit data-layer error classifier for Firestore/network/permission/offline failures so startup reads can degrade locally without entering App Recovery.
- Changed app bootstrap so Firestore-style bootstrap failures are logged internally and resolved as degraded data state instead of creating a blocking runtime issue.
- Added profile and target read-status fields so failed passive startup reads are distinguishable from still-loading reads.
- Added auth bootstrap status tracking so failed profile bootstrap after Firebase Auth no longer traps the app on the full-screen startup loader.
- Updated app startup gating so a degraded profile read renders the authenticated shell instead of redirecting to onboarding or showing App Recovery.
- Added focused tests proving Firestore bootstrap failures do not create blocking runtime issues and that profile read failures after auth do not leave the app stuck on the startup loader.

### Why
- The audit found that Firebase/data-layer failures could still create full-screen loading or recovery-style instability even when there was no deployment update. Runtime recovery must stay reserved for actual boot/render failures, while Firestore read failures should be handled as degraded data state and logged internally.

### Scope
- Runtime startup classification, auth/profile/target read-status state, app startup gating, tests, and documentation only.
- No Firebase rules, passive-read UX cleanup, onboarding write contract, simulator math, billing, ads, analytics, shared top/bottom nav layout, or food macro calculation logic changed.

## PASSIVE-44 — passive read UI cleanup
**Date:** 2026-06-04
**Type:** passive-read UX hardening / data-load fallback refinement

### Changed
- Stopped Today day-summary and day-entry read failures from writing loud inline error copy into the primary dashboard UI.
- Stopped History day/range and selected-day entry read failures from writing inline error copy such as selected-day load failures into History cards.
- Marked History visible-row prefetch and Quick Log recent-day hydration as quiet prefetch reads so background hydration cannot pollute shared error state.
- Stopped meal-template library read failures from writing inline composer/library errors while preserving mutation errors for save/update/delete actions.
- Preserved cached summaries, entries, history days, selected-day entries, and templates on read failure where available; otherwise the existing normal empty state remains visible.
- Added focused passive-read tests and source guards proving noisy passive-read copy is absent from the touched read surfaces and that passive hydration calls use quiet prefetch options.

### Why
- User QA rejected passive Firestore read messages such as “Unable to load entries for the selected day” because they make the app feel broken. Read failures should be logged internally and should preserve usable UI whenever possible; user-facing errors should stay focused on user-triggered mutations.

### Scope
- Passive read actions and passive hydration callers for Today, History, Quick Log, and Meals/templates only.
- No Firebase rules, onboarding write contract, runtime recovery, simulator math, billing, ads, analytics, top nav behavior, bottom-nav mask behavior, or food macro calculation logic changed.

## FIREBASE-43 — onboarding baseline contract and daily transaction rules repair
**Date:** 2026-06-04
**Type:** Firebase data contract fix / onboarding persistence hardening

### Changed
- Added a status-aware onboarding baseline read contract so Profile can distinguish loaded, missing, failed, and invalid initial onboarding records.
- Updated the Profile Onboarding reference card so a failed baseline read shows a calm unavailable state instead of claiming the snapshot is not saved.
- Made the initial onboarding baseline snapshot write required before onboarding completion can be marked true.
- Repaired daily-log transaction compatibility with the strict deployed Firestore rules by allowing signed adjustment entries and by allowing legacy missing `createdAt` fields to be repaired safely during owner updates.
- Updated daily summary write helpers so transaction/batch writes preserve valid `createdAt` timestamps and repair missing legacy timestamps when needed.
- Changed adjustment removal to write a valid zero-entry day summary instead of deleting the day summary document, preserving the rule contract that day summaries are not client-deleted.
- Added targeted tests for onboarding baseline read status, required onboarding snapshot writes, Profile baseline fallback rendering, daily summary timestamp repair helpers, and Firestore rule coverage for signed adjustment entries / legacy summary timestamp repair.

### Why
- User QA showed Profile could fail to display an existing `users/{uid}/onboarding_records/initial_profile` document and that strict Firebase rules were now rejecting current write flows. The root issue was a mixed read contract that collapsed failed reads into missing records, a non-fatal onboarding snapshot write, and daily-log transaction shapes that were stricter than the app’s adjustment and legacy-summary behavior.

### Scope
- Firebase rules, onboarding baseline persistence/read contract, Profile baseline rendering, daily-log summary transaction write helpers, adjustment summary cleanup, tests, and documentation only.
- No simulator math, billing, ads, analytics, onboarding visual design, shared nav layout, bottom-nav mask behavior, or food macro calculation logic changed.

## NAV-42 — shared bottom-nav mask and top-nav reveal refinement
**Date:** 2026-06-04
**Type:** authenticated shell layout refinement / accessibility fix

### Changed
- Added a bottom-nav-owned solid mask using the system background so scrolling content no longer visibly passes beneath the floating bottom navigation rail.
- Kept the bottom nav visually floating while lowering the usable bottom inset to a compact app-wide gap that applies to both web and installed PWA shells.
- Added shared top-nav reveal behavior: the top nav hides on deliberate downward scrolling, reappears on upward scrolling, and reappears after 5 seconds of scroll idle time.
- Restored the `Skip to main content` link to proper focus-only visibility so it remains available for accessibility without appearing during normal touch use.
- Added layout and scroll-behavior tests covering the bottom mask, skip link, and top-nav reveal contract.

### Why
- User QA confirmed PWA auth and top safe-area behavior were improving, but the bottom nav still floated too high and content was visible beneath it. The desired behavior is app-wide, not PWA-only: the bottom nav should own a solid lower mask while preserving the floating pill design.

### Scope
- Shared authenticated app-shell layout, bottom nav CSS, top nav scroll visibility, skip-link accessibility CSS, tests, and documentation only. No auth, service-worker, runtime recovery, food logging, simulator, Firebase rules, billing, ads, analytics, onboarding, profile, or PWA install prompt behavior changed.

## PWA-41 — installed PWA safe-area viewport fix
**Date:** 2026-06-04
**Type:** PWA layout regression fix / safe-area hardening

### Changed
- Added shared app safe-area tokens for top and bottom chrome so installed PWA layout is constrained to the workable viewport instead of drifting into the iOS status bar or away from the bottom edge.
- Added an iOS standalone PWA fallback for cases where WebKit reports unstable or missing `env(safe-area-inset-*)` values in fullscreen/standalone mode.
- Anchored the visible bottom nav rail to the bottom of its fixed shell and capped the visual bottom inset so the nav does not float too high on installed PWA screens.
- Updated the authenticated top nav to use the shared app top safe-area token.
- Added a layout contract test covering top safe-area padding, bottom nav anchoring, and iOS standalone PWA fallback tokens.

### Why
- After installed PWA auth started working, the authenticated shell was visible in fullscreen/standalone mode and exposed safe-area issues: the app could consume the status-bar/camera area and the bottom nav could sit too high instead of staying in the usable bottom section.

### Scope
- PWA/mobile viewport chrome layout only. No auth flow, service-worker route handling, simulator, food logging, Firebase rules, billing, ads, analytics, onboarding, profile behavior, or PWA install prompt behavior changed.

## AUTH-40 — installed PWA Google auth helper route hardening
**Date:** 2026-06-04
**Type:** auth / PWA redirect helper regression fix

### Changed
- Kept installed standalone PWA and Safari redirect sign-in on the same-site Firebase auth helper path, but hardened the Vercel `/__/auth/*` route so the Firebase helper page is not constrained by the broad app CSP.
- Expanded the Firebase helper CSP to allow the Google/Firebase scripts, frames, and API connections required by the proxied `/__/auth/iframe` and `/__/auth/handler` pages.
- Changed the broad app CSP route from a full catch-all to a route that excludes `/__/auth`, preventing the app-shell security policy from stacking onto Firebase helper responses.
- Expanded PWA runtime validation and added a targeted Vercel auth-helper config test so future PWA auth work cannot accidentally reintroduce a blank helper page.

### Why
- Installed PWA sign-in uses redirect auth and same-site helper pages to avoid third-party storage issues. If the proxied Firebase helper route receives the normal app CSP, helper scripts/frames can be blocked and the user can see a blank auth screen instead of completing Google sign-in.

### Scope
- Vercel auth-helper headers, PWA runtime validation, targeted config tests, and auth-domain documentation only. No auth store flow, profile bootstrap, service-worker caching strategy, simulator, food logging, billing, ads, analytics, onboarding, or profile behavior changed.

## AUTH-39 — Google auth helper domain regression fix
**Date:** 2026-06-04
**Type:** auth / PWA service-worker regression fix

### Changed
- Restored normal Chrome/Edge/Firefox popup sign-in to the configured Firebase helper domain instead of forcing all deployed fitmacros domains through same-site `/__/auth` helper rewrites.
- Kept same-site deployed fitmacros auth helpers only for Safari-style privacy restrictions and installed standalone PWA windows where redirect auth benefits from app-origin helper pages.
- Added runtime config coverage for normal browser popup auth, Safari redirect auth, standalone PWA auth, and preview-domain behavior.

### Why
- Forcing every deployed browser session to use the app hostname as `authDomain` could route standard Google popup helper traffic through the service-worker/Vercel helper path unnecessarily. That raised the risk of blank auth screens after the recent PWA/update hardening.

### Scope
- Firebase auth-domain resolution, tests, and auth-domain documentation only. No auth store flow, profile bootstrap, service-worker caching, simulator, food logging, billing, ads, analytics, onboarding, or profile behavior changed.

## RUNTIME-38 — website-wide deployment update recovery hardening
**Date:** 2026-06-04
**Type:** runtime deployment recovery / PWA service-worker safety

### Changed
- Added a shared deployment-update error classifier for stale dynamic imports, chunk-load failures, module-script failures, and JS/Wasm MIME mismatches.
- Routed global runtime guards, startup import failures, and render boundaries through a one-time safe reload path before any fatal recovery screen can appear.
- Added a calm `fitmacros was updated` reload prompt after the one safe update reload is already used, without incrementing fatal recovery attempts or clearing user state.
- Reset deployment-update retry tracking together with runtime recovery tracking after successful app bootstrap.
- Hardened the service worker so script/module asset requests are served only when cached or fetched responses have valid JS/Wasm content types; HTML fallbacks now fail as network errors instead of becoming MIME crashes.
- Kept service-worker cache versioning and stale cache cleanup aligned with the runtime recovery contract.
- Added targeted runtime deployment recovery and service-worker safety tests, and expanded PWA runtime validation checks.

### Why
- Normal website deployments and installed-PWA service-worker/app-shell mismatches can leave an already-open tab pointing at stale hashed assets. Those update mismatches should reload once or ask for a calm reload, not show the scary App Recovery flow.

### Scope
- Runtime recovery classification, deployment update retry tracking, service-worker module safety, update/reload copy, tests, validation script, and documentation only.
- No simulator math, food logging behavior, Firebase rules/schema, billing, ads, analytics semantics, onboarding, profile behavior, or PWA install prompt behavior changed.

## PWA-37 — install prompt lifecycle, update UX, and connection-aware preloading
**Date:** 2026-06-03
**Type:** PWA product hardening / mobile performance guardrail

### Changed
- Added a centralized PWA install prompt lifecycle that captures `beforeinstallprompt`, stores accepted/dismissed outcomes, and exposes controlled install state to product UI.
- Added an `Install app` entry in the More menu when the native prompt is available or when iOS Safari needs Add-to-Home-Screen guidance.
- Added an authenticated/public More context screen with concise iPhone/iPad and Android/desktop install instructions.
- Added a service-worker update lifecycle: waiting service workers now surface an `Update ready` banner and apply `SKIP_WAITING` only after the user chooses to reload.
- Made AppShell route preloading connection-aware so heavy routes are skipped/deferred on save-data and constrained mobile networks.
- Added `scripts/validate-pwa-runtime.mjs` and expanded `npm run pwa:validate` to cover install lifecycle, update lifecycle, service-worker network-only markers, and connection-aware preload guardrails.
- Updated PWA documentation with install UX, update UX, cache-safety, and mobile performance rules.

### Why
- The PWA foundation was installable/offline-capable, but product-level PWA readiness still needed install CTA behavior, update handling, runtime validation, and safer preloading before user QA.

### Scope
- PWA install/update lifecycle, More-menu install guidance, route preload guardrails, validation, and documentation only.
- No Firebase rules/schema, food logging writes, billing, ads, analytics semantics, simulator math, onboarding flow, or visual redesign changed.

## PWA-36 — PWA auth hardening and projection report QA fix
**Date:** 2026-06-03
**Type:** PWA hardening / projection report polish / validation fix

### Changed
- Hardened the service worker so Firebase helper paths such as `/__/auth` remain network-only and same-origin runtime caching is limited to built/static assets instead of arbitrary source-module requests.
- Added development cleanup that unregisters stale fitmacros service workers and deletes fitmacros service-worker caches so Vite module requests are not served cached HTML during local/preview testing.
- Added modern `mobile-web-app-capable` metadata alongside the existing Apple mobile-web-app metadata.
- Made Google redirect pending state survive installed-PWA returns by writing the redirect marker to both session storage and local storage, then clearing both after redirect resolution.
- Replaced Projection's direct `EngineSmartInsightsList` import with a Projection-owned analysis card list so the guidance surface architecture boundary remains intact.
- Updated Today hero Recharts tests to expect the approved `--subtle-darker-background` neutral track token.
- Removed the `aria-hidden` wrapper from carousel hover navigation so focused carousel buttons are not hidden from assistive technology.
- Stabilized the Projection Report export-PDF icon so pressing it does not shift the header action position.
- Improved PDF Weekly Path formatting with compact columns for protein, carbs, and fat instead of a wide wrapped macro string.
- Strengthened Projection report protein copy to explain that high protein is weight-anchored, protects plan quality, and should not be treated as a direct scale-speed lever.

### Why
- User QA found test failures, console noise when navigating to Insights, a blank installed-iPhone Google sign-in return, a moving PDF export icon, wrapped Sustainable Path PDF rows, and weak protein explanation copy.
- The fixes keep the PWA/service-worker layer conservative while preserving Firebase/Auth network correctness and the existing food logging/UI behavior.

### Scope
- PWA hardening, Projection report presentation/copy, architecture/test alignment, and accessibility cleanup only.
- No simulator math, food logging writes, Firebase rules, billing, ads, analytics semantics, onboarding flow, or PWA install-prompt CTA was changed.

## PWA-35 — installability foundation, offline shell, and projection report path tables
**Date:** 2026-06-03
**Type:** PWA foundation / projection trust presentation / overlay layout fix

### Changed
- Added the PWA installability foundation: `public/manifest.webmanifest`, app icons, maskable icon, Apple touch icon, manifest link, theme-color metadata, and iOS mobile web app metadata.
- Added a conservative production-only service worker registration and `public/sw.js` offline shell strategy that caches only app shell/static assets while keeping Firebase, Auth, Stripe, analytics, ads, Sentry, and Cloud Functions network-only.
- Added `public/offline.html` as a branded offline fallback and `scripts/validate-pwa-assets.mjs` with `npm run pwa:validate` to guard required PWA assets.
- Updated the Projection Report Weekly Path to show separate Adaptive, Sustainable, and Baseline tables instead of one opaque adaptive-only checkpoint list.
- Kept Baseline macros fixed to the entered macro plan while Sustainable and Adaptive rows use weight-aware macro targets.
- Centered the Projection Report title independently of the export-PDF icon and increased the report sheet height on larger viewports.
- Updated PWA documentation in `docs/dev-rule/pwa-installability-and-offline-shell.md`.

### Why
- The mobile/PWA readiness audit identified missing manifest, icons, service worker, offline fallback, and install metadata as P0 PWA blockers.
- The Projection Report needed to expose the three model layers separately so the simulator brain is easier to inspect and trust.
- The report header was visually off-center because the export-PDF action participated in the title layout.

### Scope
- PWA infrastructure, Projection Report presentation, documentation, and validation only.
- No food logging writes, Firebase schema/rules, billing, ads, analytics semantics, onboarding, routing behavior, simulator input controls, or PWA install prompt CTA were changed.

## BRAIN-34 — Projection trust correction for weekly path and adaptive protein
**Date:** 2026-06-03
**Type:** simulator brain correctness / trust hardening

### Changed
- Corrected Projection Weekly Path checkpoint semantics so each week row now reports the calorie balance/intake used to produce that row's displayed weight change, preventing final-row contradictions such as a weekly loss paired with a positive balance.
- Anchored adaptive projection protein to the displayed checkpoint weight when the macro plan has a protein-per-kg target, so high protein targets such as 2.2 g/kg do not stay frozen at starting weight as the user gets lighter.
- Passed checkpoint weight into in-app and PDF adaptive macro generation so weekly path cards/tables show weight-aware adaptive protein.
- Improved sensitivity wording so a lever that changes projected end weight but not the rounded goal week is no longer described as only “barely changes the projected timeline.”
- Added regression coverage for final weekly-row energy consistency and weight-anchored adaptive protein.
- Updated the Projection PI7 status document with the trust correction details.

### Why
- The prior report could show internally inconsistent data that would damage user trust: Week 12 could show continued loss while the same row showed a positive or maintenance balance.
- The prior adaptive macro output kept protein fixed at starting weight, causing the effective g/kg target to silently rise during a cut even though the report called the macros adaptive.

### Scope
- Projection engine/report macro generation, sensitivity wording, documentation, and tests only.
- No UI redesign, PWA implementation, Firebase schema/auth/rules, billing, ads, analytics, onboarding, food logging, routing, or persistence behavior changed.


## PERF-33 — cost-aware Firebase session warm-up
**Date:** 2026-06-03
**Type:** performance readiness / Firebase cost guardrail

### Changed
- Added a shared session data warm-up layer that starts only after auth, profile resolution, onboarding completion, and app bootstrap are complete.
- Warmed Firebase/Auth/network readiness through a lightweight session warm-up helper without changing the existing food logging UI sequence.
- Added quiet/prefetch read options so background warm-up can hydrate Today, template, History, and Insights-support caches without showing route loaders or loading copy.
- Made warm-up cost-aware with idle scheduling, a 10-minute session freshness guard, slow/save-data connection skips, bounded History/Insights ranges, and no broad realtime listeners.
- Documented the Firebase session warm-up contract and cost guardrails in `docs/dev-rule/firebase-session-warmup.md`.

### Why
- The first food log can feel slower because Firebase/Auth/Firestore are cold, while subsequent writes are much faster once the session is warm.
- The correct fix is readiness underneath the existing `+ -> loader -> check -> toast` interaction, not optimistic UI, pending labels, fake loaders, or broad listeners that increase Firestore cost.

### Scope
- Shared warm-up orchestration, quiet store-read support, documentation, and this changelog only.
- No food logging write behavior, simulator math, PWA implementation, Firebase rules, billing, ads, analytics semantics, routing, or UI interaction redesign changed.


## UI-CLEANUP-32 — shared highlight background foreground regression fix
**Date:** 2026-06-03
**Type:** focused UI regression fix / shared surface behavior cleanup

### Changed
- Corrected shared hover/focus highlight behavior so `--button-background` changes only the background surface and does not overwrite semantic text/icon colors.
- Restored bottom-nav accent coloring on active items during hover and preserved danger coloring for More menu destructive rows such as Sign out.
- Kept More menu rows, preference controls, quick filters, bottom nav items, and icon-button hover surfaces aligned to the same shared `--button-background` treatment without creating new highlight variants.
- Removed non-macro color bullets from the Insights Weight Analysis metric footer while keeping protein/carbs/fat bullets on macro-related chart cards.

### Why
- The previous highlight cleanup correctly unified the background role, but it overreached by changing foreground colors on hover/focus. Background-surface cleanup should not alter semantic meaning conveyed by accent, danger, muted, or active text/icon colors.
- Weight Analysis footer bullets did not carry useful macro-category meaning and created visual noise compared with true macro metric footers.

### Scope
- Shared control highlight CSS and Insights Weight Analysis footer decoration only. No data prefetching, Firebase write behavior, food logging logic, PWA implementation, routing, billing, ads, analytics, or layout changes were made.


## UI-CLEANUP-31 — light highlight correction and silent history entry prefetch
**Date:** 2026-06-03
**Type:** focused UI regression fix / perceived-speed cleanup

### Changed
- Retuned light-theme `--button-background` from the heavy dark pill fill to the same clean grey highlight family as the rest of the light surface ladder.
- Kept dark-theme `--button-background` unchanged so dark circular controls and hover/focus highlights retain the approved neutral grey treatment.
- Removed visible in-screen loading copy from shared section loading states and loading section metadata so app screens do not show `Loading ...` text while data catches up.
- Added idle prefetching for the first visible History day-entry rows after history summaries load, so expanding recent History days is usually instant instead of showing an intermediate loading state.
- Treated freshly fetched empty History entry arrays as cacheable so days with no visible rows do not repeatedly re-request and re-show a loading gap.

### Why
- The previous light theme used the same dark button fill value as dark theme, which made light-theme hover/active highlights look like black pills instead of the matching neutral highlight surface.
- Removing loaders without removing loading text still made History feel slow and visually unfinished. Prefetching recent visible days keeps the multi-level History dropdown feeling responsive without changing the logging data model.

### Scope
- Neutral button/highlight token value for light theme, shared loading-state presentation, History entry prefetch/cache behavior, documentation, and this changelog only.
- No PWA implementation, simulator math, food logging writes, Firebase rules, billing, ads, analytics event semantics, routing, or feature UI layout redesign changed.


## UI-CLEANUP-30 — neutral button background, light grey ladder, and text-free brand loader
**Date:** 2026-06-03
**Type:** focused regression fix / surface governance / brand loading polish

### Changed
- Replaced the former icon-button background role with the broader `--button-background` neutral highlight role and removed old neutral background aliases instead of keeping compatibility mappings.
- Retuned the light theme surface ladder to clean neutral greys: `#f1f2f4`, `#f8f9fb`, `#eef0f3`, and `#e1e4e8`, while keeping `--button-background: #2f2f32` shared across both themes.
- Kept transparent icon buttons readable in light theme by using normal text color before hover and switching to `--button-foreground` only when `--button-background` is visible.
- Applied the shared `--button-background` hover/focus highlight to bottom nav items, More menu rows/options, quick filter buttons, and circular action controls.
- Reworked the full-screen loader into the centered stack `[logo] / fitmacros / dots` and removed all visible app-level loader copy such as `Preparing fitmacros...`, `Signing you in...`, and `Opening fitmacros...`.
- Removed the global in-app feedback loader overlay so normal app screens do not show full-screen or card loaders during saves/background work. Toast feedback remains unchanged.
- Enlarged and strengthened the shared brand mark, kept it balanced beside the top-nav wordmark, and made the top-nav brand button navigate back to Today.

### Why
- The previous pass still had alias-based background names and a light theme that drifted into a dirty-white/greenish family instead of a clean grey counterpart to the dark theme.
- `icon-button-background` was too narrow because the same neutral highlight is also used for hover/click treatment on reusable app controls.
- Visible loading text across auth, refresh, and in-app screens made the app feel slower and less polished.

### Scope
- Surface tokens, shared button/highlight usage, light theme neutral background values, brand/loader rendering, top-nav brand navigation, documentation, and tests only.
- No PWA implementation, simulator math, food logging behavior, Firebase/auth/rules, billing, ads, analytics event semantics, or feature business logic changed.


## UI-CLEANUP-29 — background ladder correction, brand mark reliability, and avatar grid restore
**Date:** 2026-06-03
**Type:** focused regression fix / surface background governance

### Changed
- Replaced the shared brand mark `<img>` rendering with an inline shared SVG mark so the top navigation and full-screen loader cannot show a broken image when public SVG paths fail in the dev/runtime shell.
- Aligned the brand mark height to the wordmark font size so the logo mark stays visually as tall as the `f` in `fitmacros`.
- Restored the Profile Picture composer to a strict three-items-per-row avatar/action grid on both large and small viewports.
- Added bundled profile-avatar display URLs while preserving saved `/avatars/...` profile values, preventing avatar options and existing selected avatars from disappearing if public avatar paths fail.
- Set `--button-background` to the same `#2f2f32` value in both light and dark themes and kept icon controls using the shared icon-button foreground.
- Retuned the light background ladder into the same muted green-gray family: `#f4f6f3`, `#f8faf7`, `#eef2ec`, and `#e4eae2`.
- Moved non-circular row/menu/filter hover fills away from `--button-background` and back onto the normal surface ladder.

### Why
- The previous surface pass correctly reduced background drift, but it also exposed regressions where asset-backed brand/avatar images could render broken and where icon-button background was reused for non-icon row hover states.
- Circular icon buttons should be the only consumers of the icon-button background; normal rows and filters must stay in the app surface family.

### Scope
- Brand component rendering, profile avatar display/grid CSS, background token values, non-icon hover background usage, surface documentation, and this changelog only.
- No PWA implementation, business logic, simulator math, food logging behavior, Firebase/auth/rules, billing, ads, analytics, routing, or onboarding flow changed.

## UI-CLEANUP-28 — app-wide background surface ladder revamp
**Date:** 2026-06-03
**Type:** app-wide UI surface cleanup / background token governance

### Changed
- Replaced feature-owned background thinking with the five canonical app-wide background roles: `--system-background`, `--main-background`, `--subtle-dark-background`, `--subtle-darker-background`, and `--button-background`.
- Preserved the approved dark system, main, subtle-dark, and icon-button colors while adding a distinct dark `--subtle-darker-background` for inactive/recessed fills.
- Added matching light-theme values for the same five roles so both themes share the same hierarchy.
- Remapped legacy surface aliases to the canonical roles for compatibility, while moving touched shared/components CSS to the new role names.
- Aligned composer bodies, composer wrappers, enabled fields, disabled/read-only fields, shared icon buttons, food rows, chart metric footers, empty ring/gauge tracks, mini cards, History rows, and shared cards to the simplified surface ladder.
- Updated the surface background system documentation to make `system-background` separate from the actual app design surfaces.

### Why
- Background colors were drifting because feature-specific tokens and local color mixes allowed composer, chart, food row, card, and input surfaces to evolve separately.
- The app needs one shared hierarchy that can be reused across every completed screen without inventing new subtle background variants.

### Scope
- Background/surface color tokens, shared UI CSS, selected feature CSS surface usage, chart empty-track color, documentation, and this changelog only.
- No PWA implementation, simulator math, food logging behavior, Firebase/auth/rules, billing, ads, analytics, routing, onboarding flow, or business logic changed.


## UI-CLEANUP-27 — Profile Picture Reliability and Surface Background Roles

- Expanded Profile Picture composer avatar choices from 9 to 15 self-hosted circular fitness avatars.
- Kept reset, take photo, choose image, and avatar choices in one shared circular option grid.
- Added Firestore-embedded profile photo fallback when Firebase Storage upload is unavailable, so selected/taken photos can still sync across devices through the existing profile document path.
- Increased profile photo URL/reference limits in client security helpers and Firestore rules to support embedded optimized photo data.
- Consolidated dark-theme surface aliases around the approved main, card, subtle, empty-fill, and icon-button background roles.
- Updated chart mini cards to use the shared subtle card surface.
- Added documentation for the fitmacros surface background system.

## UI-CLEANUP-26 — subtle surface consolidation and profile picture picker correction
**Date:** 2026-06-02
**Type:** focused UI consistency / profile picture composer correction

### Changed
- Added `--surface-subtle-card` as the shared nested-card subtle surface alias and aligned History date rows plus chart metric cards to it.
- Removed the extra dark fill from History hero gauge cards so the gauges no longer sit inside another dark wrapper.
- Reworked the Profile Picture composer option grid so reset, camera, image picker, and avatar options are the same circular size and live in one group.
- Added the Lucide Ban/reset option as the first Profile Picture choice to remove the selected picture and return to the default avatar.
- Replaced the previous logo-tile avatar set with 9 self-hosted circular profile-style avatars and removed the tenth unused option.
- Kept the existing custom photo save path: selected/captured photos still use the profile photo upload flow, while self-hosted avatars save as local `/avatars/` paths.

### Why
- Nested card surfaces should not drift across History, charts, and list rows. The darker fill should stay reserved for empty-state/state-icon style treatments, not normal nested content cards.
- Profile picture options should behave like one avatar picker, not separate labeled action cards followed by logo tiles.

### Scope
- Shared surface token, History nested surfaces, chart metric cards, shared EditableAvatar composer, self-hosted profile avatar assets, and icon mapping only.
- No simulator logic, report modal drag behavior, mobile/PWA implementation, Firebase rules, billing, ads, analytics, routing, onboarding, or food logging behavior changed.

## BRAND-PROFILE-25 — brand casing audit, report sheet anchoring, history surface, and profile picture composer
**Date:** 2026-06-02
**Type:** focused branding/profile/report interaction cleanup

### Changed
- Added a dark-background fitmacros favicon asset so the browser tab uses the approved mark with better small-size contrast.
- Updated Projection report/PDF section titles to title case and replaced the old simulator-style PDF eyebrow with a simple inline fitmacros logo mark plus lowercase wordmark.
- Reworked the Projection detailed report sheet anchoring so drag resizing keeps the bottom edge fixed like the shared BottomComposer pattern.
- Updated the History date-level result card to use the shared subtle surface instead of the heavier darker local background.
- Replaced the profile photo action menu with a shared `BottomComposer` titled `Profile Picture`, including Take Photo, Choose Image, and 10 self-hosted fitmacros avatar choices.
- Added self-hosted fitmacros avatar SVGs under `public/avatars/` and allowed profile records to persist those local avatar paths.
- Added focus controls for chosen/captured profile photos before saving, using a square crop in the profile image optimizer.
- Updated the food icon composer title to `Set Icon` for title-case consistency.

### Why
- Branding should remain lowercase `fitmacros` everywhere while still using the new logo mark in reports and browser surfaces.
- The report modal should reuse the composer mental model: the bottom stays anchored while the sheet height changes and snaps back below threshold.
- Profile picture selection should use the shared composer pattern and self-hosted visual assets instead of a small action menu.

### Scope
- Branding strings/assets, Projection report/PDF headings/header, report sheet anchoring, History date-card background, shared profile picture composer, local avatar support, and profile photo focus crop only.
- No simulator path math, food logging behavior, onboarding flow, Firebase rules, billing, ads, analytics, routing, or PWA implementation changed.

## BRAND-24 — self-hosted fitmacros logo mark and lowercase brand lockup
**Date:** 2026-06-02
**Type:** focused branding implementation / self-hosted asset setup

### Changed
- Added the approved Option 1 fitmacros logo mark as self-hosted SVG assets under `public/brand/`.
- Added a shared `FitmacrosBrand` component so the logo mark and lowercase `fitmacros` wordmark render consistently across app surfaces.
- Updated authenticated top navigation, public header/footer, login, and full-screen loader branding to use the shared brand component.
- Updated the favicon link to use the self-hosted fitmacros mark instead of the temporary inline SVG favicon.
- Preserved lowercase `fitmacros` as the only user-facing brand casing.

### Why
- The brand mark should be self-hosted like the app's food icon assets and reused from a shared component instead of duplicated text or one-off SVGs.
- Keeping `fitmacros` lowercase everywhere protects brand consistency while allowing the new mark to become the visual identity.

### Scope
- Branding assets, shared brand component, header/login/loader/public chrome usage, favicon link, and casing cleanup only.
- No simulator logic, mobile/PWA implementation, Firebase/auth/rules, billing, ads, analytics, routing behavior, or food logging behavior changed.

## SIMULATOR-REPORT-23 — projection macro protection, baseline contract, composer-style drag, and final interaction fixes
**Date:** 2026-06-02
**Type:** P0 simulator trust correction / shared interaction alignment

### Changed
- Corrected adaptive macro allocation so protein is protected first, fat is protected second, and carbs absorb remaining adaptive calorie changes.
- Added constrained adaptive macro output when calories are too low to support protected protein and fat targets instead of silently lowering protein.
- Clarified and enforced the Baseline contract: Baseline keeps entered calories/macros fixed while body weight and TDEE still adapt over time, with no target-seeking intake correction.
- Updated Baseline path wording in the shared path contract and report methodology.
- Changed Projection report drag behavior to match the shared composer pattern: dragging starts from the top handle, resizes the sheet, snaps back below threshold, and closes above threshold.
- Made More menu Accent selection more tolerant of small laptop pointer movement while preserving drag/wheel scrolling.
- Reduced the editable profile avatar accent focus/hover ring through the shared avatar editor styling instead of adding a Profile-only override.
- Added projection tests for protected adaptive macros and Baseline dynamic TDEE behavior.

### Why
- The previous adaptive macro helper incorrectly scaled protein down with calories, which violates the product model that protein should be treated as the primary protected target.
- Baseline should answer what happens if the user keeps the same kcal/macros, not a static-body model or another target-seeking path.
- The report sheet interaction should reuse the same mental model as shared composers rather than introducing a Projection-only drag pattern.

### Scope
- Projection macro/report model, Baseline path contract, Projection report drag behavior, More Accent selection, shared avatar editor ring styling, and targeted tests only.
- No onboarding, food logging, Firebase/auth/rules, billing, ads, analytics, routing, persistence, or unrelated recommendation systems changed.

## SIMULATOR-REPORT-22 — projection report shared status chips, PDF parity, adaptive macros, and accent selection correction
**Date:** 2026-06-02
**Type:** focused report/PDF semantic parity / shared UI reuse / interaction correction

### Changed
- Reused the shared `AnalysisStateChip` mapping for Projection path feasibility pills instead of keeping a Projection-only pill style.
- Added shared feasibility labels such as Very close, Manageable gap, Off pace, Partial, and Aggressive to the shared chip state mapper so Today, Insights, and Projection use one status-chip semantic path.
- Matched PDF path feasibility pills to the same shared state mapping used by the in-app report.
- Preserved border-only highlighting in the PDF for coach insight items, including Projection outlook and Macro support, so highlighted in-app report sections have the same highlighted meaning in export.
- Formatted Birth Date with the app's shared display-date formatter instead of raw ISO text.
- Restored the report typography split: field/metric labels use muted meta color, while descriptions and sentences use body/guidance color.
- Added Adaptive macro targets beside Adaptive intake in the report inputs, methodology, weekly path cards, and PDF weekly path table.
- Changed report drag-to-close feedback so only the top drag handle moves during pull-down feedback; the full report card no longer slides with the pointer unless the close threshold is met.
- Made More menu Accent color selection robust on laptop/desktop by selecting the tapped accent on pointer release when no drag occurred, while preserving drag/wheel scrolling.

### Why
- Projection was drifting into screen-specific pill, typography, and PDF semantics instead of using the same shared status/contrast language as Today and Insights.
- Adaptive calorie targets are incomplete without the macro targets that make the weekly plan actionable.
- The previous report drag feedback moved the whole sheet, which felt heavier than the intended top-handle affordance.
- Accent rail scrolling was working, but pointer capture made laptop click selection unreliable.

### Scope
- Projection report/PDF parity, adaptive macro display, shared status-chip mapping, More Accent selection, and report drag feedback only.
- No onboarding, food logging, Firebase/auth/rules, billing, ads, analytics, routing, persistence, or unrelated simulator math changed.

## SIMULATOR-REPORT-21 — projection report parity, contrast, and accent selection fix
**Date:** 2026-06-02
**Type:** focused report/PDF polish / settings interaction correction / simulator consistency audit

### Changed
- Increased Projection report text contrast by aligning report body, labels, descriptions, and helper text closer to the shared guidance typography used by Today recommendations and Insights analysis.
- Changed highlighted report elements to use border-only emphasis instead of tinted blue/green/red backgrounds.
- Matched the PDF export highlight treatment with the in-app report by using border emphasis and stronger PDF text contrast.
- Added Birth Date, Height, Age, and Activity parity across the Projection inputs section so the in-app report and PDF export expose the same profile information.
- Added the shared scroll-down indicator to the report sheet when more report content is available below the current viewport.
- Fixed the More menu Accent rail so normal clicks select colors again while keeping desktop/laptop drag and wheel scrolling.
- Removed the slider thumb glow effect from the shared RangeSlider while preserving the existing accent-colored track and focus outline.
- Added report coverage in the targeted overlay test for the Profile fields newly surfaced in the Projection inputs section.

### Why
- The report/PDF text was too muted for dense coach-style reading, and highlighted sections were relying on tinted surfaces instead of the app's preferred border-only emphasis.
- The in-app report and PDF should not drift in the information they present.
- The previous Accent rail drag threshold was too sensitive, so small pointer movement during a normal click could suppress selection.
- Slider glow was visually distracting and did not match the requested calmer control style.

### Scope
- Projection report/PDF presentation, shared RangeSlider visual polish, More Accent rail click/drag handling, and targeted Projection report tests only.
- No onboarding, food logging, Firebase/auth/rules, billing, ads, analytics, routing, persistence, or unrelated simulator math changed.

## SIMULATOR-DESIGN-20 — gain-path aggressiveness and smoother influence sliders
**Date:** 2026-06-02
**Type:** focused simulator logic correction / Projection UI interaction fix

### Changed
- Adjusted gain-path weekly change bounds so Adaptive can use a stronger practical surplus path than Sustainable when the selected gain target and horizon require it.
- Kept Sustainable intentionally gentler so it can miss aggressive gain timelines by design instead of converging with Adaptive.
- Added a regression test for a 63 kg to 70 kg, 12-week gain scenario where Adaptive reaches the target while Sustainable remains slower.
- Added release-commit support to the shared `RangeSlider` so Projection sliders move locally and smoothly while expensive chart/outlook recalculation happens after the user releases the control.
- Changed Projection Influences to use a responsive two-column slider grid on wider screens and a one-column layout on smaller/mobile viewports.
- Tightened compact slider dimensions while preserving larger touch targets for coarse-pointer/mobile devices.

### Why
- The previous gain cap made Sustainable and Adaptive converge in assertive surplus scenarios, which contradicted the intended path contract.
- Updating Projection output on every tiny slider movement caused the chart/outlook text to recalculate while dragging, making the UI feel jumpy and causing visible layout shifts.
- Larger screens have enough width for two Influence controls per row, which makes the section more compact without hurting mobile usability.

### Scope
- Projection gain-path bounds, Projection Influence slider interaction/layout, shared `RangeSlider` commit behavior, and Projection tests only.
- No onboarding, food logging, Firebase/auth/rules, Profile behavior, billing, ads, analytics, routing, persistence, or unrelated screens changed.

## SIMULATOR-DESIGN-19 — projection slider stability, outlook wording, weekly arrows, and accent rail drag fix
**Date:** 2026-06-02
**Type:** small simulator UI/wording correction / settings interaction fix

### Changed
- Made the shared `RangeSlider` support a compact density with stable tabular value widths, then applied it only to the Projection Influences sliders.
- Tightened the Projection Influences section spacing while keeping touch-friendly slider hit areas on mobile/coarse pointers.
- Removed the extra Recovery Quality word label from the slider UI; the control now displays the percentage only.
- Strengthened Projection outlook wording so near-zero target gaps read as “very close” instead of awkward statements such as “within about 0 kg.”
- Centered the detailed report Weekly path left/right scroll buttons by disabling the shared pulse transform for that horizontal use case.
- Restored desktop/laptop mouse-drag and wheel/trackpad scrolling for the More menu Accent rail without changing the compact three-color visual design.
- Kept report/PDF Recovery Quality reference values percentage-only and softened zero-gap comparison display to “On target.”

### Why
- Slider values with changing text width and the extra recovery label made the Influences block feel unstable and taller than necessary while dragging.
- The simulator should avoid robotic or nonsensical copy when a rounded gap is effectively zero.
- The weekly path controls use a horizontal placement, so the shared down-indicator animation should not override vertical centering.
- Accent color selection needs to remain compact but still be scrollable/draggable on desktop and mobile.

### Scope
- Projection Influences UI, Projection outlook/report/PDF wording display, detailed report weekly-scroll indicator alignment, shared RangeSlider density support, and More overlay Accent rail interaction only.
- No onboarding, food logging, Firebase/auth/rules, Profile behavior, billing, ads, analytics, routing, persistence, or unrelated simulator math changed.

## SIMULATOR-BRAIN-18 — path comparison contract and final influence model

**Date:** 2026-06-02
**Type:** Focused Simulator/brain hardening pass

### Changed
- Added a first-class Projection path comparison contract for Baseline, Sustainable, and Adaptive, including ending weight, gap to target, average intake, average balance, weekly change, and feasibility status.
- Surfaced the path comparison contract in the in-app detailed report and PDF export so coaches/users can compare the entered setup against safer and stronger target-seeking routes.
- Replaced the user-facing influence controls with Execution, Calorie Bias, Activity Bias, Protein Bias, and Recovery Quality.
- Added named Projection constants for bias ranges, default execution/recovery values, recovery labels, path definitions, and model influence guidance.
- Restricted calorie, activity, and protein bias controls to the practical -25% to +25% range.
- Added Activity Bias as a burn/TDEE-side scenario influence and Recovery Quality as a plan-tolerance/aggression modifier.
- Kept migration-compatible aliases for legacy `consistency`, `proteinAdherence`, and realistic/best/worst path fields while moving user-facing language to the new contract.
- Updated Projection report methodology, scenario read, sensitivity analysis, plateau context, and PDF reference tiles to match the new influence model.
- Updated Projection-focused tests to cover the new influence normalization, path comparison contract, report output, and detailed report rendering.

### Preserved
- No onboarding changes, food logging changes, Profile behavior changes, Firebase/auth/rules changes, billing changes, ads changes, analytics changes, routing changes, or unrelated shared UI changes were made.


## SIMULATOR-DESIGN-17 — path model labels and report/menu polish correction

**Date:** 2026-06-01
**Type:** Focused Simulator/report/menu correction

### Changed
- Reframed the Projection chart model from worst/realistic/best to Baseline, Sustainable, and Adaptive.
- Baseline now represents the entered setup without adaptive correction.
- Sustainable now applies a safer target-focused adjustment and is intentionally less aggressive than Adaptive.
- Adaptive remains the strongest practical target-seeking path for the selected horizon.
- Updated Projection chart legend pills to brighter neon colors with black text for better readability.
- Kept the chart/report summary metric cards tied to the Adaptive path as the primary simulator recommendation.
- Updated methodology wording so the report concisely explains Baseline, Sustainable, Adaptive, and Target line roles.
- Changed Sensitivity cards to a vertical list to match the Methodology layout and avoid imbalanced report card grids.
- Adjusted Weekly path arrow positioning to center against the scrollable weekly-card area.
- Stabilized the More menu Accent selector so the three-dot viewport aligns with the Theme controls while count indicators appear in fixed outside slots.

### Preserved
- No unrelated screen redesign, navigation changes, onboarding changes, Profile behavior changes, food logging changes, Firebase/auth changes, billing, ads, analytics, routing, persistence, or unrelated brain logic were modified.


## SIMULATOR-DESIGN-16 — adaptive weekly intake and report/menu polish

**Date:** 2026-06-01
**Type:** Focused Simulator/report/menu finishing pass

### Changed
- Reworked the Projection simulator track to use true adaptive weekly intake, recalculating intake each week from remaining goal gap, projected TDEE, selected horizon, consistency, calorie bias, and protein adherence.
- Added per-checkpoint adaptive intake and daily balance values so the weekly path no longer implies a fixed deficit while TDEE changes.
- Updated Projection chart and report Balance values to use the average adaptive daily balance rather than the static calories-minus-starting-TDEE value.
- Updated Simulator/report wording so the path is explained as an adaptive weekly intake plan, not a manually selected adaptive mode.
- Changed the report Methodology layout to a vertical list for cleaner balance across viewport sizes.
- Updated Weekly path cards and PDF table copy to show adaptive intake and daily balance.
- Adjusted Weekly path arrow positioning so the shared arrows sit closer to the vertical center of the scrollable card area.
- Stabilized the More menu Accent selector layout with fixed left/right hidden-count slots so the three-dot viewport does not shift when counts appear or disappear.
- Updated projection tests to cover the new adaptive path wording and preserved deterministic scenario bundle expectations.

### Preserved
- Projection screen layout, report section order, navigation, onboarding flow, food logging, Profile behavior, Firebase/auth, billing, ads, analytics, routing, persistence, and unrelated brain logic remain unchanged.



## SIMULATOR-DESIGN-15 — report finishing, target guardrails, and desktop polish

**Date:** 2026-06-01
**Type:** Focused Simulator/report finishing pass

### Changed
- Made the Projection report sheet keep composer-like mobile margins instead of becoming full-width on small viewports.
- Added visual drag feedback to the report sheet while retaining drag-down, backdrop, and Escape dismissal.
- Added a Projection inputs reference section below the chart and before Methodology in the detailed report.
- Updated PDF report intro wording to describe the projection data, removed artifact-explainer copy, and added stronger page/screen margins.
- Added Profile/Targets reference context to the PDF report.
- Changed the chart report action icon from book-open text to the shared file-chart-column icon.
- Standardized report/export icon sizing through the shared IconButton variables.
- Added shared side-arrow controls to the report weekly path carousel.
- Improved desktop/web accent color controls so the rail no longer requires awkward mouse dragging.
- Added Simulator target guardrails for unrealistic calories/macros and macro-calorie mismatches, with inline errors inside Targets.
- When Targets are invalid, projection output falls back to the saved profile baseline until the input is corrected.
- Derived the Simulator goal from current vs target weight and changed Goal to a read-only field.

### Preserved
- Projection formulas, chart data, onboarding flow, food logging, Profile behavior, Firebase/auth, billing, ads, analytics, routing, persistence, and brain logic remain unchanged.


## SIMULATOR-DESIGN-14 — report sheet, live input, and adaptive wording fix

**Date:** 2026-05-31
**Type:** Focused Simulator/report behavior correction

### Changed
- Reworked the Projection report sheet closer to the composer display: drag handle, scrollable body, compact in-body report title, icon-only PDF action, and no close button.
- Kept drag-down-to-close, backdrop close, and Escape close for report dismissal.
- Hardened PDF export by opening a print document directly from the user action with an iframe fallback.
- Made Simulator number inputs clearable while editing instead of immediately forcing blank values back to `0`.
- Profile/goal changes now refresh recommended calories and macro targets immediately after BMR/TDEE recalculation, while leaving all target fields editable afterward.
- Renamed the Configuration action from `Optimize` back to `Adaptive`.
- Added clearer protein-adherence impact in the simulator readout, sensitivity section, plateau context, and methodology/report output.

### Preserved
- Projection formulas, chart data, report section order, configuration layout, Firebase/auth, Profile screen behavior, food logging, billing, ads, analytics, routing, and persistence behavior remain unchanged.



## SIMULATOR-DESIGN-13 — professional projection report sheet and wording polish

- Restyled the detailed projection report as a composer-like sheet with a drag handle, icon-only PDF export, and compact header treatment.
- Added drag-down-to-close behavior for the report sheet while preserving backdrop and Escape close behavior.
- Removed the verbose report header copy and kept the report body focused on chart, methodology, coach view, sensitivity, feasibility, and weekly path.
- Updated projection methodology and scenario read wording to sound more natural while preserving deterministic projection calculations.
- Updated PDF export content to follow the same report order and concise professional copy, with weekly path printed as a table.

Intentionally not changed: projection formulas, chart data, simulator configuration behavior, report export mechanics, Firebase/auth, food logging, Profile, billing, ads, analytics, routing, and persistence behavior.
## SHARED-METRIC-UI-02 — projection chart labels and date bounds cleanup

**Date:** 2026-05-31
**Type:** Focused Simulator/shared chart mini-card cleanup

### Changed
- Renamed Projection chart context mini card `Energy` to `Balance`.
- Renamed Projection chart footer `Projected Weight` to `Projected`.
- Reordered Projection chart mini cards to `TDEE`, `Balance`, `Weight`, then `Start Weight`, `Target Weight`, `Projected`.
- Added explicit shared `overview` and `chart` variants to chart metric mini cards.
- Made chart-variant mini cards open the full-value popover regardless of whether the visible text is truncated.
- Hardened formatted date fields to clamp selected values to configured min/max bounds.
- Clamped Simulator `From` date display and date-mode switching so past dates cannot remain selected.

### Preserved
- Projection math, chart data, report calculations, configuration layout, Insights calculations, and persistence behavior remain unchanged.

### Scope
- Shared chart metric display labels/interactions and Simulator date bounds only.
- No Firebase/auth, food logging, billing, ads, analytics, routing, Profile, or brain logic changed.

## SHARED-METRIC-UI-01 — unit sizing and overflow details hardening

**Date:** 2026-05-31
**Type:** Focused shared mini-card display fix

### Changed
- Added a shared value-details popover for compact metric cards whose labels or values are truncated.
- Updated shared chart metric footer cards so labels/values can reveal their full text without using a visible pressed/tap effect.
- Standardized metric card value rendering so units display in a smaller font beside the numeric value.
- Reused the shared chart metric footer for Projection context mini cards so TDEE, Energy, Weight, Start Weight, Projected Weight, and Target Weight follow the same behavior.

### Preserved
- Projection math, chart data, report output, configuration behavior, composer behavior, and food logging behavior remain unchanged.
- Existing food details popup behavior remains unchanged.

### Scope
- Shared metric card display behavior only.
- No Firebase/auth, Profile, billing, ads, analytics, routing, persistence, or brain logic changed.

## COMPOSER-UI-01 — shared meal composer containment hardening

**Date:** 2026-05-31
**Type:** Focused shared composer UI containment fix

### Changed
- Hardened the shared bottom composer body to prevent horizontal overflow and give footer composers safer bottom breathing room.
- Added explicit width, max-width, min-width, and box-sizing containment to shared composer section cards.
- Hardened the shared meal composer form and food summary surfaces so Details/Macros cards stay contained inside the sheet body instead of visually pushing into the wrapper edge.

### Preserved
- No meal logging, template saving, macro calculation, projection, Firebase/auth, Profile, billing, ads, analytics, routing, or persistence behavior changed.
- Composer field order, labels, actions, footer behavior, and scroll behavior remain unchanged.

### Scope
- Shared composer containment and spacing only.

## SIMULATOR-DESIGN-11 — generic projection labels and calorie streak cleanup

**Date:** 2026-05-31
**Type:** Focused projection/Insights label cleanup

### Changed
- Renamed Projection chart footer labels to `Start Weight`, `Projected Weight`, and `Target Weight`.
- Renamed Projection context mini cards to generic labels: `TDEE`, `Energy`, and `Weight`.
- Changed Energy and Weight values to signed values where applicable so the same labels work for deficit, surplus, gain, loss, and maintenance scenarios.
- Removed the icon decoration from the Insights calorie-trend streak footer item.

### Preserved
- Projection math, chart data, Insights calculations, report output, and all persistence behavior remain unchanged.
- Chart layout, Configuration layout, sliders, and detailed report behavior remain unchanged.

### Scope
- Label/presentation cleanup only.
- No Firebase/auth, food logging, billing, ads, analytics, routing, Profile, or brain logic changed.

## SIMULATOR-DESIGN-10 — slider hit area and grouped configuration actions

**Date:** 2026-05-31
**Type:** Focused Simulator UI usability correction

### Changed
- Enlarged the shared `RangeSlider` touch target and thumb size, with extra hit area on coarse/mobile pointers so Simulator sliders are easier to drag and tap.
- Moved `Reset` and `Optimize` into one final wrapper card at the bottom of Configuration, without an icon or section title.
- Removed the Profile subsection `Reset` action and the Targets subsection `Optimize` action so actions no longer interrupt the form sections.
- Preserved short descriptions on Configuration, Profile, Targets, and Influences through existing section helper text.

### Preserved
- Projection math, chart data, report output, Profile screen behavior, and persistence behavior remain unchanged.
- Existing Profile, Targets, and Influences inputs remain in the same order.

### Scope
- Simulator configuration presentation and shared slider hit-area usability only.
- No Firebase/auth, food logging, billing, ads, analytics, routing, or brain logic changed.

## SIMULATOR-DESIGN-09 — mobile projection chart spacing correction

- Tightened the Projection chart card mobile layout so the chart, x-axis, legend, and footer no longer crowd each other.
- Added viewport-aware x-axis grouping for Projection chart ticks, using fewer labels on compact mobile screens and date mode.
- Reduced Projection chart stroke widths slightly and added explicit axis spacing to prevent the legend from sitting too close to the x-axis.
- Extended shared chart primitives with optional x-axis spacing and footer class support while preserving existing Insights chart behavior.
- No projection math, report calculations, configuration behavior, Firebase/auth, Profile, food logging, billing, ads, analytics, routing, or persistence behavior was changed.

## SIMULATOR-DESIGN-08 — projection chart and configuration action polish

**Date:** 2026-05-31
**Type:** Focused Simulator UI correction

### Changed
- Kept the Simulator chart-first flow and changed the chart helper copy to show TDEE, deficit/surplus, and average weekly weight change below the `Projection` title.
- Updated projection x-axis tick grouping so longer horizons do not overlap on mobile, and reduced projection line thickness.
- Kept the report icon on the chart card but moved it back onto shared `IconButton` behavior with an accent outline on hover/press instead of a permanent accent icon color.
- Moved the reset action into the Profile subsection as `Reset` after TDEE.
- Moved the adaptive action into the Targets subsection as `Optimize` after Fat.
- Removed the Targets recommended summary line from the main configuration view.
- Removed the old Influences Profile/Adaptive action row and kept only Week/Date plus the sliders/date controls.
- Hid the disabled native date input overlay to avoid browser ghost date text behind the formatted From date.

### Preserved
- Projection formulas, scenario calculation outputs, report content, PDF export, reads, and chart data remain unchanged.
- Existing Profile, Targets, and Influences fields remain available except for the intentionally moved actions.

### Scope
- Simulator chart/card presentation and action placement only.
- No Firebase/auth, Profile screen behavior, food logging, billing, ads, analytics, routing, persistence, or brain logic changed.

## SIMULATOR-DESIGN-05 — configuration spacing and section hierarchy correction

**Date:** 2026-05-31
**Type:** Focused Simulator UI correction

### Changed
- Tightened nested Configuration subsection hierarchy by adding compact shared `LogSectionCard` support for smaller icons, smaller titles, and row-like subsection headers.
- Added proper body padding and spacing to Simulator Profile, Targets, and Influences subsections so fields no longer sit against card edges or feel overlapped.
- Aligned shared Simulator field labels with the Profile/composer-style uppercase label treatment.
- Kept the Profile and Targets grids at exactly two fields per row on larger viewports and one field per row on smaller viewports.
- Set the default Simulator consistency value to 100% for new/reset profile scenarios.

### Preserved
- The chart-first Simulator flow, report icon action, projection reads, Profile/Targets/Influences grouping, normal sliders, Profile/Adaptive actions, detailed report overlay, and PDF export remain available.
- Projection formulas were not otherwise changed.

### Scope
- Simulator configuration spacing/section hierarchy and shared card/field presentation only.
- No Firebase/auth, Profile screen behavior, food logging, billing, ads, analytics, routing, persistence, or brain logic changed.

## SIMULATOR-DESIGN-04 — profile-style configuration correction

**Date:** 2026-05-31
**Type:** Focused Simulator UI correction

### Changed
- Corrected Simulator configuration fields to use a shared Profile-style field card/grid pattern with exactly two fields per row on larger viewports and one field per row on smaller viewports.
- Restored the Profile configuration field list to Birth Date, Age, Gender, Height, Weight, Activity, BMR, and TDEE, with Age/BMR/TDEE shown as derived read-only fields.
- Replaced the rejected compact ruler controls with normal shared range sliders for Weeks, Consistency, Calorie bias, and Protein adherence.
- Simplified Targets recommendations into one compact line at the bottom of the section instead of repeating helper text under each macro field.
- Updated the detailed report icon action to use the same round/subtle/hover treatment as the Profile edit icon.

### Preserved
- The chart-first Simulator page order, detailed report overlay, PDF export, projection analysis reads, Profile/Adaptive actions, and existing Simulator controls remain available.
- Projection formulas and scenario calculations were not changed.

### Scope
- Simulator configuration and shared control presentation only.
- No Firebase/auth, Profile screen behavior, food logging, billing, ads, analytics, routing, persistence, or brain logic changed.

## SIMULATOR-DESIGN-03 — chart-first simulator configuration cleanup

**Date:** 2026-05-30
**Type:** Focused Simulator design correction

### Changed
- Removed the separate Simulator projection hero/result card so the page now starts with the `Projected path` chart card.
- Converted `ProjectionChartCard` from the previous custom SVG path to the shared Recharts chart primitives and added the Lucide BookOpenText report action to the chart header.
- Changed the Configuration icon from BrainCog to Lucide SlidersHorizontal through the shared `appIcons` map.
- Reworked Configuration into clean Profile-style dropdown subsections: `Profile`, `Targets`, and `Influences`.
- Removed macro diagnostic mini cards and planning summary tiles from Configuration so deeper BMR/TDEE/goal/plateau details stay in the detailed report.
- Merged planning and execution into the `Influences` subsection with Week/Date selection, shared compact ruler sliders, and compact Profile/Adaptive actions.
- Removed the separate date-target quick action from the main configuration flow.

### Preserved
- Projection report, PDF export, projection chart payload, scenario state flow, adaptive target action, and all editable Simulator configuration fields remain available.
- Core projection formulas were preserved, with only the accepted influence input bounds widened to support the requested slider ranges.

### Scope
- Simulator presentation/configuration cleanup plus the shared compact ruler control needed by this screen.
- No Firebase/auth, Profile, food logging, billing, ads, analytics, routing, or persistence behavior changed.

## SIMULATOR-DESIGN-02 — profile-aligned simulator layout correction

**Date:** 2026-05-30
**Type:** Small Simulator design alignment fix

### Changed
- Moved `Projected path` out of the Simulator hero card so the page now flows as hero result card, chart card, projection analysis, then configuration.
- Simplified the Simulator hero to follow the cleaner Profile hero language: centered icon, title, short context, compact metrics, and report action.
- Renamed `Scenario setup` to `Configuration` and changed the dropdown icon to an accent-colored Lucide BrainCog icon through the shared `appIcons` map.
- Removed extra explanatory copy from the configuration card header so the section stays self-explanatory.
- Changed the configuration body from a two-column layout to a single vertical stack to avoid congesting profile, macro, planning, and influence controls.
- Reworded the first projection read at the presentation layer so `Scenario read` becomes a dynamic goal/status-based title such as `Cut path looks reachable` or `Gain path needs review`.

### Preserved
- All existing Simulator controls, quick actions, chart payloads, detailed report behavior, PDF export, projection analysis content, and projection math were preserved.
- No core projection engine files were changed.

### Scope
- Simulator presentation/layout correction only.
- No Firebase/auth, Profile, food logging, billing, ads, analytics, routing, persistence, brain/PI logic, or projection formulas changed.

## SIMULATOR-DESIGN-01 — hero result, dropdown setup, and insight-style reads

**Date:** 2026-05-30
**Type:** Simulator UI refinement / projection presentation hardening

### Changed
- Reworked the Simulator top surface into a hero-style projection result card that combines the primary projection metrics, scenario context, report action, and projected path chart.
- Converted the Simulator input/configuration area into one collapsible `Scenario setup` card using the shared `LogSectionCard` dropdown pattern while preserving all body, macro, planning, influence, quick-action, reset, adaptive-plan, and target-date controls.
- Added a projection analysis section that normalizes existing projection insights into the same grouped `EngineSmartInsightsList` presentation used by Insights analysis.
- Removed the redundant sticky summary from the Simulator screen composition so the page now flows as hero result, setup dropdown, then analysis reads.

### Preserved
- Projection math, scenario state transitions, chart payload generation, target-date solving, plateau logic, adaptive recommendations, PDF report export, detailed report overlay, and all existing Simulator controls were preserved.
- The Safari Google auth-domain fix remains present and was not changed.

### Scope
- Simulator presentation/layout only.
- No core engine/projection formulas, brain/PI logic, Firebase behavior, profile behavior, food logging, ads, billing, analytics, routing, or persistence behavior changed.

## AUTH-01 — Safari Google redirect auth-domain hardening

- Updated Firebase runtime auth-domain resolution so deployed `fitmacros.app` hosts use the current same-site app hostname for Firebase redirect sign-in.
- Kept preview/local hosts on the configured Firebase helper domain to avoid relying on unauthorized temporary OAuth redirect domains.
- Added Firebase/Google Cloud setup notes for staging and production redirect URIs.
- No auth provider, Firestore, Storage, profile, routing, billing, simulator, or projection math behavior was changed.

## PHASE-D-01 — shared date and readonly field hardening
**Date:** 2026-05-30
**Type:** Phase D shared form/date/read-only field hardening

### Changed
- Standardized the shared `FormattedDateField` shell on the global app-control height, wider date minimum, and disabled state metadata so date fields align with text/select controls.
- Added an explicit shared read-only class export and moved Profile and Projection reference fields onto the shared locked-field contract.
- Hardened custom date-range and auto-log date grids so formatted dates have enough width before stacking on smaller screens.
- Removed the stale local Projection body-goal read-only CSS module after migrating those reference fields to the shared contract.
- Added focused `FormattedDateField` regression coverage for formatted display value and disabled/read-only state handling.

### Preserved
- Simulator/projection math, profile save behavior, auto-log scheduling logic, date-range behavior, Firebase behavior, and all unrelated app areas were not changed.

### Scope
- Shared field/date/read-only presentation only.
- No brain/PI logic, routing, ads, billing, analytics, food logging, persistence schema, Firebase rules, or projection formulas changed.

## PHASE-C-01 — simulator redesign and projection presentation hardening

**Date:** 2026-05-30
**Type:** Phase C UI redesign / projection presentation hardening

### Changed
- Added a main Simulator projection result section that separates the live scenario readout, coach read, feasibility context, and projected path before the input controls.
- Extracted the projection chart into a reusable `ProjectionChartCard` built on the shared chart card frame so the main screen and detailed report share one projection chart surface.
- Reorganized Simulator inputs into a responsive two-column panel layout that keeps body/macro inputs separate from planning/execution controls on wider screens and returns to one column on smaller screens.
- Replaced the detailed report overlay close control with the shared `IconButton` path and `appIcons.projection.close`, fixing the undeclared `<X />` runtime risk found during Phase B.
- Moved the report PDF button sizing out of inline JSX styles and into a CSS module.
- Softened Simulator diagnostic, planning, and slider support surfaces to better match the completed app row/card language.
- Added focused overlay coverage proving the detailed report renders and the shared close action calls `onClose`.

### Preserved
- Projection math, scenario transition helpers, target-date solving, plateau logic, sensitivity analysis, adaptive recommendations, chart payload generation, and report view-model behavior were not changed.
- Simulator still seeds its baseline from the saved profile path used before this phase.
- Simulator still reads the same `historyDays` selector without adding new fetch behavior or extra loading states.

### Scope
- Simulator UI/presentation and projection report composition only.
- No brain/PI logic, Firebase schema/rules, profile behavior, food logging, ads, billing, analytics, routing, or persistence behavior changed.


## PHASE-A-01 — shared food detail trigger hardening
**Date:** 2026-05-30
**Type:** Phase A source-of-truth correction / shared UI regression coverage

### Changed
- Corrected the shared `FoodEntryRow` details popup anchor so it opens from the full food icon/name trigger group instead of shifting to the food-name text start.
- Added focused regression coverage proving food details open from both the shared food icon and food name paths.
- Added regression coverage for the popup anchor CSS variable so the shared row cannot silently drift back to a text-only anchor.

### Verified
- `ProfileStickySummary.jsx` and `ProfileStickySummary.module.css` are not present in the latest repo and have no live references.
- `docs/firebase/profile-photo-storage-cors-deferred.md` is present and documents the deferred Firebase Storage CORS setup.
- Recent approved UI fixes remain present: Today Eaten/Burned accent icons, More avatar without Google fallback, compact scrollable More accent rail, shared date-field height treatment, avatar-click photo menu trigger, and Remove photo option.

### Scope
- Shared `FoodEntryRow` behavior and focused test coverage only.
- No nutrition math, brain/PI logic, Firebase configuration, routing, billing, ads, analytics, Profile behavior, or persistence behavior changed.

## FOOD-ROW-DETAIL-ANCHOR — shared food details trigger correction
**Date:** 2026-05-29
**Type:** UI correction / shared food row behavior

### Changed
- Updated the shared `FoodEntryRow` so the food details popup opens from the food icon/name trigger area instead of only the food name button.
- Added shared popup trigger class and anchor offset support so the details panel anchors consistently after the food icon, not from the text-only trigger position.
- Preserved long-name drag behavior and existing row action/favorite controls.

### Scope
- Shared food row and shared log info popup trigger positioning only.
- Applies across Today, History, Quick Log, and Meals wherever `FoodEntryRow` is used.
- No brain/PI logic, Firebase, routing, billing, ads, analytics, profile, or persistence behavior changed.


## PROFILE-PHOTO-CORS-DEFERRED — Firebase Storage CORS follow-up note
**Date:** 2026-05-29
**Type:** documentation / deferred environment setup

### Changed
- Added `docs/firebase/profile-photo-storage-cors-deferred.md` to document the Firebase Storage CORS setup still required for profile photo upload/read validation in browser preview environments.
- Marked this as deferred until after the Simulator redesign, so the next development pass does not lose the operational context.

### Why
- Profile photo UI/upload code exists, but browser access to Firebase Storage can still fail from WebContainer/preview origins until the bucket CORS config is applied outside the React repo.

### Scope
- Documentation only.
- No app code, Firebase rules, UI, brain/PI logic, routing, billing, ads, analytics, or persistence behavior changed.

## PROFILE-DESIGN-10 — avatar-trigger photo menu and global date field sizing
**Date:** 2026-05-29  
**Type:** UI correction / shared avatar and date input behavior

### Changed
- Removed the separate Profile camera icon/button entirely; the centered avatar/photo now opens the photo action menu directly.
- Added accent-border hover/focus/open feedback to the avatar trigger while keeping the default avatar/photo borderless and plain.
- Kept the photo menu options as Take photo, Choose photo, and Remove photo with no descriptions.
- Updated shared custom date field sizing to use the shared control-height baseline and consistent control typography.
- Increased shared custom range date field space so full dates such as `23-May-2026` and `29-May-2026` are not clipped in the custom range panel.

### Scope
- Shared avatar/photo trigger and shared date/custom range field sizing only.
- No brain/PI logic, target math, Firebase schema, routing, ads, billing, analytics, recommendations, or food logging behavior changes.

## PROFILE-DESIGN-09 — avatar camera alignment and shared date field height
**Date:** 2026-05-29  
**Type:** UI correction / shared avatar and form control behavior

### Changed
- Moved the Profile camera action out of the avatar layout flow by positioning the shared action-menu trigger beside the avatar stage instead of positioning only the inner icon button.
- Kept the avatar stage width equal to the photo size so the profile photo remains visually centered while the camera action sits outside the right side on the same vertical centerline.
- Kept the camera action on the shared IconButton treatment with neutral default styling and hover/open border highlight.
- Added shared `FormattedDateField` class extension support so date fields can inherit the same control dimensions as neighboring text/select controls.
- Applied the shared composer control class to the Profile composer Birth Date field so its height matches the other meal-composer-style inputs.

### Scope
- Shared avatar editor layout and shared date field sizing behavior only.
- No brain/PI logic, recommendations, ads, billing, analytics, routing, target math, persistence schema, or food logging behavior changes.

## PROFILE-DESIGN-08 — avatar placement and composer field correction
**Date:** 2026-05-29  
**Type:** UI correction / profile avatar and composer field behavior

### Changed
- Kept the Profile avatar perfectly centered by making the avatar stage only the photo size and positioning the camera action outside the photo wrapper.
- Moved the camera action to the right side of the avatar with no overlap and reused the shared IconButton hover/active border treatment.
- Kept the camera icon neutral by default with no permanent accent fill or photo-border styling.
- Corrected the Profile/Targets composer so Current weight under Profile is editable instead of locked.
- Removed Current weight and TDEE from the Targets edit section to avoid reference-field confusion.
- Preserved BMR and TDEE as disabled derived fields in the Profile section only.

### Scope
- Profile avatar layout and Profile/Targets composer field behavior only.
- No brain/PI logic, recommendations, ads, billing, analytics, routing, target math, persistence schema, or food logging behavior changes.

## PROFILE-DESIGN-07 — avatar controls and profile composer cleanup
**Date:** 2026-05-29  
**Type:** UI correction / profile media and composer behavior

### Changed
- Moved the Profile camera action to the right side of the avatar instead of overlapping the avatar circle.
- Removed visible border treatment from shared avatar frames in both Profile and More menu.
- Kept the camera action plain by default, with a border/highlight only on hover or active/open state.
- Added a Remove photo option to the profile photo menu, with quiet background clearing of the saved Firebase Storage profile photo reference.
- Added Firebase Storage delete support for owner profile photos and updated storage rules to allow owner-only deletes.
- Renamed the combined edit composer title to `Edit profile/targets`.
- Removed the Use recommended action from the Profile/Targets composer and kept recommended kcal as left-aligned reference text.
- Updated derived/reference composer fields to use the shared locked/read-only control behavior so they are disabled, unclickable, and visually darker.
- Reordered target inputs in the composer to Protein, Carbs, Fat, then Calories.

### Scope
- Profile avatar controls, Profile/Targets composer cleanup, shared locked field styling, and profile photo storage delete support only.
- No brain/PI logic, recommendations, ads, billing, analytics, routing, target math, or food logging behavior changes.

## PROFILE-DESIGN-06 — combined composer and quiet photo save
**Date:** 2026-05-29  
**Type:** UI correction / profile editing and media save behavior

### Changed
- Increased the Profile hero avatar size slightly so it reads as the main identity element.
- Repositioned the camera action to the true 5 o'clock edge of the avatar with the button overlapping the circle.
- Removed Profile and Targets section-level edit actions.
- Added one hero-level edit action in the upper-right of the Profile hero card.
- Replaced the separate Profile and Targets composers with one combined Profile workspace composer containing Profile and Targets sections.
- Rebuilt the Profile workspace composer to use the same shared structure/classes as the Meal composer: BottomComposer, ComposerSectionCard, two-column field rows, shared composer controls, ComposerActionBar footer, and compact meta section.
- Changed profile photo selection/capture to show a local avatar preview immediately and save quietly in the background.
- Removed the global feedback loader/success modal from profile photo saves; failures now show only an error toast and safely revert the preview.
- Adjusted profile photo store saving so avatar uploads no longer toggle the global profile-saving lock state.

### Scope
- Profile hero, Profile edit composer, shared avatar editor, and profile photo save behavior only.
- No brain/PI logic, recommendations, ads, billing, analytics, routing, target math, persistence schema, or food logging behavior changes.

## PROFILE-DESIGN-05 — profile polish and rollback recovery
**Date:** 2026-05-29  
**Type:** UI correction / rollback recovery

### Changed
- Removed Age from the Profile section field list while keeping Birth Date as the source value.
- Replaced the hero mini stat Height card with TDEE, and kept the three hero mini stat values at 14px.
- Increased the Profile hero name to 16px.
- Adjusted the avatar camera action so it sits at the 5 o'clock edge with the button overlapping the avatar circle.
- Added short helper descriptions to the Profile, Targets, and Onboarding dropdown sections.
- Updated Profile and Targets edit composers to follow the meal-composer format: centered header, card surface, no close button, no backdrop-close, shared ComposerSectionCard sections, and shared ComposerActionBar footer.
- Restored Today hero Eaten and Burned icons to use the active accent token instead of calorie color.
- Updated the More menu fallback avatar icon to use the active accent token while keeping the avatar background plain.

### Verified rollback status
- Confirmed the Insights chart height/title/nav indicator and solid sticky panel work are still present.
- Confirmed the More menu accent rail still uses compact drag/scroll behavior.
- Confirmed the Today Eaten/Burned accent-color change had been rolled back and restored it in this pass.

### Scope
- Profile display/composer polish, Today hero icon color, and More menu avatar color only.
- No brain/PI logic, recommendations, ads, billing, analytics, routing, persistence schema, or food logging behavior changes.

## PROFILE-DESIGN-04 — profile composer editing and avatar corrections
**Date:** 2026-05-29  
**Type:** UI correction / profile editing flow

### Changed
- Removed the hero-level Edit profile button and expanded the three Profile mini stat cards to fill the available hero width.
- Updated Profile mini stats to show value first and label second with no icons; age now displays as the plain number.
- Added pencil-line edit actions to the Profile and Targets dropdown section headers.
- Added shared-composer edit flows for Profile details and Targets, keeping Profile view mode display-first.
- Added the missing Weight field to the Profile section and added TDEE to the Targets section.
- Fixed target macro display by falling back to the profile record active target when the target store has not hydrated yet.
- Updated the More menu profile avatar to reuse the same Firebase-backed photo/fallback avatar logic as the Profile screen, without an accent-tinted background.
- Simplified the profile photo menu to icon + label rows, using Image for Choose photo and Camera for Take photo.
- Added a real camera capture flow through `getUserMedia` so Take photo can use a laptop webcam instead of behaving like another image picker.
- Changed the profile photo Firestore save from `updateDoc` to merge `setDoc` so photo saves are safer when the user document needs patch-style persistence.

### Why
- Profile view mode should stay a polished display page, while editing belongs in composer flows.
- Avatar behavior should be consistent between Profile and More, and Take photo should actually attempt camera capture on laptop/desktop devices.

### Scope
- Profile display/edit composer, shared avatar display/editor, More profile avatar, and profile photo patch persistence only.
- No brain/PI logic, recommendations, ads, billing, analytics, routing, or food logging behavior changes.

## PROFILE-DESIGN-03 — profile hero and dropdown-section correction
**Date:** 2026-05-29  
**Type:** UI correction / shared profile display patterns

### Changed
- Removed the hero glow treatment so the Profile hero uses the same plain clean-surface language as Today hero cards.
- Kept profile photo fallback gender-aware and app-owned, and stopped rendering external/Google photo URLs as profile defaults.
- Replaced inline Choose/Take photo buttons with one camera icon overlapping the avatar at the 5 o'clock position.
- Added a device-aware shared avatar photo menu: mobile presents the camera action first, while larger pointer-based devices show Choose photo and Take photo options.
- Converted the Profile, Targets, and Onboarding summary sections to use the shared dropdown `LogSectionCard` pattern used by food-category sections.

### Why
- Profile should remain a polished summary page, not a form or a glowing promo card.
- Photo editing should feel like a modern avatar control with one obvious camera affordance.
- Profile summary sections should visually match the app's completed food-category section pattern.

### Scope
- Profile display, shared avatar editor, shared summary field sections, and profile photo URL resolution only.
- No brain/PI logic, target math, recommendations, ads, billing, analytics, routing, or food logging behavior changes.

## PROFILE-DESIGN-02 — display-first profile summary and photo upload
**Date:** 2026-05-29  
**Type:** UI redesign / profile media persistence

### Changed
- Rebuilt Profile view mode around a centered hero, gender-aware avatar fallback, name, compact goal summary, and three shared mini stat cards for height, weight, and age.
- Added shared summary field sections and field cards for Profile, Targets, and Onboarding so Profile no longer displays read-only values as disabled form fields.
- Added optimized profile photo upload through Firebase Storage, storing the resulting storage path in the user profile document root `photoURL` field.
- Added Firebase Storage rules for owner-scoped profile photo reads/writes and updated Firestore profile patch rules to allow safe root `photoURL` updates.
- Kept edit mode behind the existing Edit profile action so future onboarding-style composer editing can replace it cleanly later.

### Why
- Profile should read as a polished user summary page, not a filled-out form.
- Profile photos should avoid relying on Google imagery and should be optimized before upload.

### Scope
- Profile display, shared field sections, profile photo storage, and required Firebase rules only.
- No brain/PI logic, target math, recommendations, ads, billing, analytics, routing, or food logging behavior changes.

## INSIGHTS-STICKY-01 — insights chart spacing and shared sticky surfaces
**Date:** 2026-05-29  
**Type:** UI refinement / shared layout behavior

### Changed
- Increased the shared Insights chart frame height so trend cards have more vertical breathing room.
- Center-aligned shared chart card titles.
- Updated mobile Insights carousel arrows to reuse the shared scroll indicator visual language with left/right arrows.
- Made shared sticky panels solid through `ScreenScaffold` so History and Insights range controls no longer fade into a transparent background.

### Why
- Insights charts felt vertically compressed, and carousel arrows should match the existing content-overflow indicator language.
- Sticky filter/range controls should behave consistently across History, Quick Log, Insights, and Meals without transparent bleed-through.

### Scope
- Shared chart, carousel indicator, and sticky scaffold styling only.
- No Profile changes, brain/PI logic, Firebase, persistence, routing, billing, ads, analytics, or recommendation behavior changes.

## PROFILE-DISPLAY-01 — profile display-first revamp and accent rail behavior
**Date:** 2026-05-29  
**Type:** UI refinement / profile display redesign

### Changed
- Rebuilt Profile update mode as a display-first profile dashboard instead of showing disabled form controls by default.
- Added a non-sticky profile overview with identity, goal direction, daily target summary, macro tiles, body detail rows, and calculated reference tiles.
- Kept the existing save/edit form behavior available only after the user chooses to edit, preserving current persistence while leaving room for a future onboarding-style composer edit flow.
- Kept the More menu Accent row visually compact with three visible accent dots while making the dot rail draggable/scrollable across viewport sizes.
- Replaced More menu profile imagery with a generic app profile icon so the menu does not depend on Google profile photos.

### Why
- Profile view mode should present the user's setup cleanly, not look like an always-editable admin form.
- Accent selection needed a behavior fix, not a visible redesign.

### Scope
- Profile display and More menu accent/avatar behavior only.
- No brain/PI logic, Firebase, persistence schema, routing, billing, ads, analytics, or recommendation behavior changes.

## P3.1-STABILIZATION-01 — validate and harden ProgramPhase foundation
**Date:** 2026-05-28  
**Type:** Data model hardening / validation coverage

### Changed
- Hardened `programPhaseRepo` updates so existing `createdAt` is preserved on updates, matching Firestore rules that protect creation timestamps.
- Added ProgramPhase security contract test coverage.
- Added Firestore rules tests for owner-only program phase create/update and invalid/non-owner denial.
- Revalidated ProgramPhase domain, repo, engine resolver, core engine selector, Insights loading, Profile target payload, build, generated artifacts, and typography guardrails.

### Why
- P3.1 introduced a foundation data model. Before moving to phase-aware guidance/projection behavior, the persistence contract needed validation and update-safety coverage.

### Scope
- ProgramPhase validation and persistence hardening only.
- No UI redesign, no food logging behavior changes, no chart changes, no projection math changes, no onboarding, billing, ads, analytics, auth, routing, or icon changes.

## P3.1-PROGRAM-PHASE-01 — ProgramPhase data and engine foundation
**Date:** 2026-05-28  
**Type:** Data model / brain foundation

### Changed
- Added a first-class ProgramPhase domain model for cut, maintenance, gain, and recomp phases.
- Added Firestore persistence under `users/{uid}/program_phases/{phaseId}`.
- Added program phase store/selectors for loading and saving phase history.
- Added engine program phase state resolution and output under `engineOutput.programPhase`.
- Wired saved program phases into core engine input by default.
- Insights now loads program phases alongside history and weight logs.
- Target saves now create/update a matching active program phase in the background.
- Added Firestore rule validation for `program_phases`.
- Added domain, repo, and engine tests for ProgramPhase behavior.

### Why
- Program phases are needed as a durable foundation for lifter-style cut/maintenance/gain/recomp seasons so future guidance and projections do not infer season context only from targets, weight trend, or daily logs.

### Scope
- Data/domain/repo/store/rules/engine-input foundation only.
- No UI redesign, no chart visual changes, no food logging behavior changes, no projection math changes, no onboarding, billing, ads, analytics, auth, routing, or icon changes.

## P2.3-CSS-OWNERSHIP-01 — shared screen scaffold CSS ownership
**Date:** 2026-05-28  
**Type:** CSS ownership / non-visual shared layout cleanup

### Changed
- Added shared screen scaffold classes in `src/components/layout/ScreenScaffold.module.css`.
- Migrated repeated screen-level page, sections, sticky toolbar panel, and sticky search stack styling out of individual feature CSS modules.
- Updated Dashboard, History, Insights, Quick Log, Profile, Projection, Food Library/Templates, Notifications, and Premium screens to consume shared screen scaffold classes.
- Removed the stale JS style-object layout helper `src/components/layout/screenLayout.js` after migrating its remaining consumers to CSS ownership.
- Removed the now-empty `src/features/insights/InsightsScreen.module.css`.

### Why
- The audit identified CSS ownership drift as a maintainability risk. Repeated page/section/sticky layout styling across screens makes future spacing and mobile behavior changes prone to screen-by-screen regressions.

### Scope
- Shared screen-level layout CSS ownership only.
- No visual redesign, no food logging behavior, no chart logic, no Firestore schema changes, no projection math changes, no onboarding, billing, ads, analytics, auth, routing, or icon changes.

## TODAY-RING-RECHARTS-NOISE-01 — remove Today ring chart sizing warnings
**Date:** 2026-05-28  
**Type:** Console-noise hotfix

### Changed
- Removed `ResponsiveContainer` from the Today calorie/macro ring charts and rendered the ring charts with fixed Recharts dimensions scaled by CSS.
- Preserved the approved responsive visual sizing through the existing ring wrapper CSS.
- This prevents Recharts from measuring transient `-1` container sizes during first paint/dev preview layout.

### Scope
- Today hero ring chart rendering only.
- No macro/calorie math, food logging, Firebase schema, routing, onboarding, billing, ads, analytics, auth, or icon changes.

## P2.2-DIALOG-SHEET-02 — complete shared overlay migration
**Date:** 2026-05-28  
**Type:** Shared UI / overlay behavior hardening

### Changed
- Completed the P2.2 overlay ownership pass in one full phase.
- Extended `DialogOverlay` to support:
  - external panel refs,
  - custom panel elements such as `aside`,
  - root styles,
  - panel ARIA attributes,
  - shared backdrop/escape/portal behavior.
- Migrated `MoreOverlay` to use the shared dialog overlay while preserving its left panel, drag-to-close behavior, accent selector, scroll hint, premium prompt, and cookie preferences flow.
- Migrated `ProjectionDetailedReportOverlay` to use the shared dialog overlay while preserving its full-height report panel, blurred backdrop, scroll behavior, report layout, and close behavior.
- Migrated `BottomComposer` onto `SheetOverlay` for shared portal/backdrop/root layering while preserving its approved mobile sheet behavior, drag resize/close behavior, focus trap, keyboard handling, footer behavior, and body scroll lock.
- Kept `CustomRangeModal` and `GoPremiumModal` on the shared overlay primitive from the previous P2.2 pass.

### Why
- The audit identified overlay/dialog/sheet drift as a P2 maintainability risk. This completes the shared primitive adoption for the major app-owned overlay surfaces without redesigning the approved UI.

### Scope
- Overlay ownership and structure only.
- No visual redesign, no Firestore schema changes, no food logging behavior changes, no projection math changes, no onboarding, billing, ads, analytics, auth, routing, or icon changes.

## P2.2-DIALOG-SHEET-01 — shared Dialog/Sheet primitives
**Date:** 2026-05-28  
**Type:** Shared UI / overlay behavior hardening

### Changed
- Added shared overlay primitives under `src/components/ui/overlays`:
  - `DialogOverlay`
  - `SheetOverlay`
  - shared overlay structural CSS
- Migrated `CustomRangeModal` to use the shared dialog overlay while preserving its anchored layout and transparent backdrop.
- Migrated `GoPremiumModal` to use the shared dialog overlay while preserving its existing centered card visual treatment.
- Centralized common overlay behavior for:
  - portal rendering,
  - Escape close handling,
  - backdrop close handling,
  - optional body scroll lock,
  - optional focus trapping,
  - shared root/backdrop/panel layering.

### Why
- The audit identified separate dialog/sheet implementations as a P2 risk because scroll, focus, backdrop, z-index, and mobile behavior can drift across overlays.
- This pass establishes the shared primitive first and migrates two low-risk overlays before touching heavier approved surfaces like BottomComposer.

### Scope
- Shared overlay primitive foundation and two low-risk migrations only.
- No redesign, no BottomComposer migration, no food logging behavior, no Firestore schema changes, no projection math, no onboarding, billing, ads, analytics, auth, routing, or icon changes.

## P2.1B-MODULE-SPLIT-02 — complete current split pass with real daily-log modules
**Date:** 2026-05-28  
**Type:** Architecture cleanup / split continuation

### Changed
- Completed the current split work instead of moving to the next PDF phase.
- Moved the actual daily-log Firebase implementations out of `dailyLogRepoCore.js` into responsibility-owned modules:
  - `dailyLogReads`
  - `dailyLogManualWrites`
  - `dailyLogAdjustments`
  - `dailyLogAutoLog`
  - `dailyLogDeletes`
  - `dailyLogShared`
- Kept `dailyLogRepoCore.js`, `dailyLogs/index.js`, and `dailyLogRepo.js` as compatibility facades so existing callers remain stable.
- Extracted projection constants and shared projection utility helpers into:
  - `projectionConstants.js`
  - `projectionUtils.js`
- Kept the projection responsibility facades from P2.1 stable while reducing shared helper ownership inside `projectionCore.js`.
- Restored/preserved the approved food icon asset set from the latest verified package.

### Why
- P2.1 created split facades, but deeper extraction was still useful before moving to the next PDF item. This keeps the current split phase easier to review and reduces the largest remaining daily-log core surface.

### Scope
- Architecture/module ownership only.
- No UI changes, no Firestore schema changes, no food logging behavior changes, no projection math changes, no onboarding, billing, ads, analytics, auth, routing, or icon design changes.

## P2.1-MODULE-SPLIT-01 — split dailyLogRepo and projection facades by responsibility
**Date:** 2026-05-28  
**Type:** Architecture cleanup / module responsibility split

### Changed
- Split the `dailyLogRepo` public surface into responsibility-owned Firebase modules:
  - `dailyLogReads`
  - `dailyLogManualWrites`
  - `dailyLogAdjustments`
  - `dailyLogAutoLog`
  - `dailyLogDeletes`
- Kept `src/lib/firebase/dailyLogRepo.js` as a compatibility facade so existing store imports remain stable.
- Split the projection public surface into responsibility-owned engine modules:
  - `projectionScenarioState`
  - `projectionMacroPlanning`
  - `projectionReports`
  - `projectionTargetDate`
  - `projectionSimulation`
- Kept `src/core/engine/projection/projection.js` as a compatibility facade so existing Projection imports remain stable.
- Preserved behavior by moving the current implementations into compatibility core modules and exposing them through responsibility facades.

### Why
- The audit identified oversized modules as a long-term maintainability risk. This pass creates stable responsibility boundaries before deeper internal decomposition, reducing future churn when reads/writes, auto-log, deletes, projection reports, and simulation logic evolve independently.

### Scope
- Module ownership and public API organization only.
- No UI changes, no Firestore schema changes, no food logging behavior changes, no projection math changes, no onboarding, billing, ads, analytics, auth, or routing changes.

## P1.4-FEATURE-IMPORTS-01 — remove feature-to-feature shared imports
**Date:** 2026-05-28  
**Type:** Architecture cleanup / shared ownership hardening

### Changed
- Moved shared chart theme ownership out of Dashboard into `src/components/ui/charts/chartTheme.js`.
- Moved reusable profile option constants out of Profile into `src/domain/profileOptions.js`.
- Moved shared public layout primitives out of `features/public/components/layout` into `src/components/layout/public`.
- Moved More contextual screen composition into `src/app/moreContextScreens.jsx` so the More feature no longer imports other feature screens directly.
- Left compatibility re-export files in the old feature-owned paths where useful, so internal feature code can remain stable while new/shared users import from the correct layer.
- Verified feature-to-feature imports under `src/features/**` are now zero.

### Why
- The audit identified feature-to-feature imports as a P1 architecture risk because reusable UI/domain code living in feature folders makes future redesigns harder and raises regression risk.

### Scope
- Import ownership and file-location cleanup only.
- No UI redesign, chart logic, food logging, Firestore schema, onboarding, billing, ads, analytics, auth, or routing behavior changed.

## P1.3-WEIGHT-LOGS-01 — persisted weight log model
**Date:** 2026-05-28  
**Type:** Data model / brain input foundation

### Changed
- Added a persisted `users/{uid}/weight_logs/{dayId}` model for actual scale-weight history.
- Added domain normalization, validation, sorting, and latest-weight helpers for weight logs.
- Added Firestore repository functions for saving and listing weight logs.
- Added a weight log store and selectors.
- Wired saved weight logs into the core engine `weightHistory` input by default.
- Insights now loads recent weight logs so Weight Analysis and progress logic can use actual saved weight history.
- Existing Profile current-weight save now creates/updates today's weight log as the first minimal entry point.
- Added Firestore rules support and rule-test coverage for weight logs.

### Why
- The engine already supported `weightHistory`, but the product did not persist user weight entries. This made Weight Analysis and future adaptive guidance depend too much on estimated calorie balance.
- P1.3 from the audit requires a persisted weight log foundation before advanced lifter-style progress guidance.

### Scope
- Data/domain/repo/store/rules/engine-input foundation only.
- No Profile redesign, chart UI redesign, billing, ads, analytics, auth, or routing behavior changed.

## ENGINE-DAILY-CONTEXT-01 — shared phase-aware daily context resolver
**Date:** 2026-05-28  
**Type:** Brain / engine maintainability hardening

### Changed
- Added a shared engine daily-context resolver for day target snapshots, TDEE snapshots, logged-day normalization, target-series values, and snapshot coverage diagnostics.
- Migrated behavior/Insights trend calculations to use the shared resolver instead of local helper functions.
- Exported the daily-context helpers through the public engine boundary for future Today, History, Projection, and Simulator reuse.
- Added regression coverage for phase-aware target/TDEE resolution, target averages, target-series values, fallback behavior, and snapshot coverage.

### Why
- Phase-aware logic was working, but the resolver lived inside the behavior engine file. That made future features likely to duplicate target/TDEE fallback rules.
- Centralizing this keeps cut/gain/maintenance program context consistent across Today, Insights, History, Projection, and future weight analysis features.

### Scope
- Engine/brain daily-context ownership only.
- No Firestore schema changes, onboarding changes, food logging changes, chart UI changes, billing, ads, analytics, or routing changes.

## SHARED-CHARTS-01 — shared Insights chart frame foundation
**Date:** 2026-05-28
**Type:** shared UI architecture / chart rendering cleanup

### Changed
- Added shared chart-card and chart-frame primitives under `src/components/ui/charts`.
- Migrated Insights trend cards away from Dashboard-specific chart primitives and `DashboardHeroCards.module.css`.
- Centralized chart card title/header, chart body height, Recharts frame setup, x/y axis behavior, guide lines, target series lines, reference lines, area/line series helpers, and tooltip shell styling.
- Preserved the approved Insights chart sequence and visual behavior.

### Why
- Insights charts were repeatedly drifting because chart layout, axes, target lines, and tooltip/card styling were assembled inside a feature screen while importing Dashboard-owned styles.
- Shared chart behavior now has a product-level home before future Today, Insights, Projection, and History chart work expands.

### Scope
- Shared chart UI foundation and Insights chart rendering only.
- No brain calculations, data model, Firestore rules, onboarding, food logging, auth, billing, ads, analytics, or routing behavior changed.

## ONBOARDING-SAVE-04 — mobile-safe phase-aware target save
**Date:** 2026-05-27  
**Type:** Onboarding persistence hotfix / Firestore schema compatibility

### Changed
- Onboarding/profile target payloads now explicitly include `effectiveFromDayKey`.
- Target normalization and target writes preserve `effectiveFromDayKey`.
- Firestore rules still allow the phase-aware field, but now tolerate cached older clients that do not send it during the transition.

### Why
- Mobile Safari/PWA can briefly run cached JavaScript after rules are deployed. If rules require a newly added field before the cached client sends it, onboarding target save can fail with a generic error.

### Scope
- Onboarding/profile target save compatibility only.
- No chart UI, food logging math, auth, billing, ads, analytics, or routing behavior changed.

## PHASE-AWARE-DAILY-CONTEXT-01 — daily target/TDEE snapshots for phase-aware insights
**Date:** 2026-05-27  
**Type:** Brain/data persistence hardening

### Changed
- Added daily context snapshots to daily log summaries so future logged days can carry the target and physiology context active when the day was written.
- Added `effectiveFromDayKey` to active target and target-history persistence.
- Updated daily log writes, custom logs, template logs, day adjustments, deletes, and auto-log writes to preserve/write daily context snapshots.
- Updated Insights brain chart models to use per-day target/TDEE snapshots when available.
- Updated Calorie Trend and Macro Trend chart rendering so dashed target lines can behave as target series instead of only flat reference lines.
- Updated Firestore rules to validate the new target effective date and daily `contextSnapshot` schema.

### Why
- Cut/gain/maintenance phases can change over time. Insights should not apply the current active target or current TDEE blindly across all days.
- Future users now get phase-aware chart context from day one without requiring historical backfill.

### Scope
- Persistence schema, daily log write context, target save payloads, engine chart model, shared chart rendering, Firestore rules, and docs only.
- No food macro math, auth, billing, ads, analytics, public routing, onboarding flow, or visual redesign changes.

## INSIGHTS-CHARTS-08 — weight impact chart and calorie target-line color
**Date:** 2026-05-27  
**Type:** Insights chart refinement / brain-backed weight impact update

### Changed
- Updated Insights Calorie Trend target line to use the calorie chart color instead of a neutral reference color.
- Changed Weight Analysis from an intake-vs-TDEE repeat into an energy-balance trend.
- Weight Analysis now plots daily surplus/deficit against a zero balance line.
- Weight Analysis footer now prioritizes average balance, projected weekly weight change, and status.
- Added shared diverging chart-axis tick helper for positive/negative balance charts.

### Why
- Intake vs TDEE repeated Calorie Trend too closely. Showing deficit/surplus and estimated weekly weight impact gives users a clearer weight-direction signal.

### Scope
- Insights chart model and chart rendering only.
- No food logging, target saving, auth, Firebase, billing, ads, analytics, routing, onboarding, or profile save behavior changed.

## INSIGHTS-CHARTS-07 — macro trend rename and weight analysis chart
**Date:** 2026-05-27  
**Type:** Insights chart refinement / brain-backed chart model update

### Changed
- Removed repeated title icons from Insights chart cards so chart headers use text-only labels.
- Changed Insights `Calorie Trend` to use the same line-chart treatment as the macro intake chart, without the previous gradient area fill.
- Kept the calorie target as a dashed reference line.
- Changed the Calorie Trend `Streak` footer icon to the shared fire/burn icon.
- Renamed `Macro Intake Trend` to `Macro Trend` while preserving its grams-based macro intake and target-line behavior.
- Replaced the final placeholder with a real `Weight Analysis` chart comparing calorie intake against estimated TDEE burn.
- Added brain-built Weight Analysis footer labels for average intake, TDEE, and average balance.

### Why
- The previous repeated chart title icons no longer added enough meaning.
- The grams-based macro trend is the primary macro trend chart, while the stacked card remains `Macro Split Trend`.
- Users need a clear way to compare calorie intake against estimated burn to understand likely weight direction.

### Scope
- Insights chart model and shared chart renderer only.
- No food logging, target saving, auth, Firebase, billing, ads, analytics, routing, onboarding, or profile save behavior changed.

## FOOD-ROW-VISUAL-03 — muted fallback food-row icons
**Date:** 2026-05-27  
**Type:** shared food-row UI refinement

### Changed
- Updated shared `FoodIconBadge` with a `fallbackTone` option so callers can choose muted fallback icon color without changing selected/custom food icons.
- Updated shared `FoodEntryRow` so rows display selected food icons normally, while category fallback icons for templates without a selected icon render muted.

### Why
- Template icons are optional. When no icon is selected, the Breakfast/Lunch/Dinner/Snack fallback should read as a neutral placeholder instead of looking like a chosen accent/icon style.

### Scope
- Shared food-row icon presentation only. No food logging, template save, nutrition math, Firestore, auth, billing, ads, analytics, or routing behavior changed.

### Validation
- `npm ci --no-audit --prefer-offline` passed.
- `npm run lint` passed.
- Targeted tests passed: `DashboardScreen.test.jsx`, `HistoryScreen.test.jsx`.
- `npm run build` passed.
- `rm -rf dist && node ./scripts/check-generated-artifacts.mjs` passed.
- `npm run lint:typography` passed.
- `npm run lint:typography:contrast` passed.

## REDESIGN-HARDENING-26 — accent picker fix, shared analysis/highlights, insights chart cleanup
**Date:** 2026-05-25  
**Type:** deploy cleanup / shared UI correction / insights alignment

### Changed
- Fixed the newly added Breakfast, Lunch, and Dinner accent choices so they now apply to the app root `data-accent` value instead of falling back to Green.
- Removed the More menu accent auto-scroll/focus behavior and changed the accent picker to a fixed three-visible horizontal strip; when a non-default accent is selected it is ordered into the visible first group instead of forcing scroll.
- Extracted the Today recommendation card presentation into shared `GuidanceSummaryCard` and migrated Today guidance plus grouped Insights Analysis to that shared UI.
- Removed the standalone Insights Analysis section title so it now follows the Today recommendation structure with icon, status/count row, title, and expandable details.
- Made Insights Highlights a shared dropdown section using a distinct Highlights icon and shared medium highlight cards; highlight status chips now use the same analysis-state color system as Today recommendations.
- Removed the Insights `TRENDS` section wrapper and kept only the charts.
- Removed remaining border/shadow treatment from Insights chart cards through the shared trend slide/card wrappers.
- Aligned chart title icon/label treatment with the mini-card icon rhythm.
- Standardized completed-page section spacing to match Today’s approved 18px rhythm instead of tighter per-screen overrides.

### Why
- The new accent options were present in UI but not wired into the actual runtime accent application.
- The More menu should not scroll itself just to reveal selected accent state; layout/order should solve visibility.
- Insights needed to use the finalized shared History quick-filter/section approach and Today recommendation treatment instead of maintaining competing presentation layers.
- Completed screens should share the same section spacing rhythm to reduce redesign drift.

### Scope
- Runtime accent application, More accent picker behavior, shared recommendation/highlights UI, Insights presentation, completed-screen spacing, related tests, and changelog only.
- No Firestore, auth, billing, ads, analytics event logic, or nutrition calculation logic changed.

### Validation
- `npm ci --no-audit --prefer-offline` passed.
- `npm run test -- src/features/history/HistoryScreen.test.jsx src/features/dashboard/DashboardScreen.test.jsx src/features/insights/InsightsScreen.test.jsx src/features/insights/lib/insightsViewModel.test.js src/features/insights/components/InsightsSmartSection.test.jsx src/components/ui/EngineSmartInsightsList.test.jsx src/components/ui/IconButton.test.jsx src/components/ui/Button.test.jsx` passed.
- `npm run lint` passed.
- `npm run build` passed.
- `node ./scripts/check-generated-artifacts.mjs` passed after `dist` cleanup.
- `npm run lint:typography` passed.
- `npm run lint:typography:contrast` passed.

## REDESIGN-HARDENING-26 — shared section primitives and Insights redesign alignment
**Date:** 2026-05-26  
**Type:** shared UI cleanup / Insights redesign / More accent expansion

### Changed
- Added shared `CustomRangeModal` and rewired the History custom range wrapper to use it.
- Updated Insights range filtering to use the same shared quick-filter + custom-range modal behavior as History, removing the old inline custom-range control from the active Insights path.
- Added shared `OverviewSection` and rewired History and Meals overview cards to consume the same section + mini-card grid pattern.
- Added shared `HighlightsSection` / medium highlight cards and rewired Insights Highlights so the title/icon lives inside the section card.
- Updated `AnalyticsSectionFrame` to render completed-screen-style section cards with accent-colored section icons instead of floating uppercase labels.
- Updated Insights Analysis to keep using the Today-style shared recommendation list inside the new completed-screen section frame.
- Standardized section icons toward the current accent color by default and removed feature-specific section icon colors from touched Today, History, Quick Log, and Meals sections.
- Added only the old Breakfast, Lunch, and Dinner colors as additional accent choices in More, with a horizontally scrollable accent picker that keeps the selected color visible.
- Aligned Insights chart title icon/label styling closer to the shared mini-card icon/label rhythm.

### Why
- The History quick-filter presentation had become the approved shared pattern and Insights needed to consume that same behavior instead of keeping a competing filter implementation.
- Overview and Highlights should be reusable shared section primitives before broader redesign continues.
- Section icons were drifting into too many decorative colors; using the app accent improves consistency across completed screens.

### Scope
- Shared UI primitives, History/Meals overview wiring, Insights presentation, More accent options, section icon color defaults, and changelog only.
- No metric calculations, Firestore logic, auth, billing, ads, or analytics behavior changed.

### Validation
- `npm run test -- src/features/history/HistoryScreen.test.jsx src/features/dashboard/DashboardScreen.test.jsx src/features/insights/InsightsScreen.test.jsx src/features/insights/lib/insightsViewModel.test.js src/components/ui/IconButton.test.jsx src/components/ui/Button.test.jsx` passed.
- `npm run lint` passed.
- `npm run build` passed.
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `npm run lint:typography` passed.
- `npm run lint:typography:contrast` passed.

## REDESIGN-HARDENING-25 — shared range filter, History overview split, and Insights surface refresh
**Date:** 2026-05-26  
**Type:** shared UI extraction / History layout refinement / Insights redesign foundation

### Changed
- Added shared `RangeQuickFilterBar` so History and Insights use the same quick-filter presentation instead of maintaining separate row styles.
- Rewired History quick filters through the shared bar while preserving the direct calendar custom-range trigger behavior.
- Updated `DateRangeControls` to use the shared quick-filter presentation so Insights inherits the new filter design.
- Added the `3M` range option to Insights so its filter row matches History's `1W / 1M / 3M / 6M / 1Y / Calendar` pattern.
- Split History into the requested flow: quick filter, History gauge card, Overview, Logs.
- Added `HistoryOverviewCard`, matching the Meals overview section pattern with `LogSectionCard`, `OverviewCard`, and shared `MiniStatCard` items.
- Removed the mini summary cards from the History gauge card so the card now focuses on date/range and target gauges only.
- Updated Insights screen structure to use the same sticky quick-filter shell and completed-screen spacing/background approach.
- Refreshed Insights card surfaces to better match the completed screen card treatment.
- Strengthened shared Recharts pointer-event guarding so chart animation layers do not capture mobile navigation taps while animations continue playing.

### Why
- The quick-filter row was already conceptually shared between History and Insights, but the History redesign had drifted into a feature-specific presentation.
- Extracting the presentation into shared UI makes future Insights redesign work safer and avoids duplicated filter CSS.
- History should match the established Meals pattern by putting mini cards inside a dedicated Overview section instead of embedding them inside the hero card.

### Scope
- Shared quick-filter UI, History layout/presentation, Insights presentation foundation, Recharts pointer-event guard, and changelog only.
- No metric calculations, Firestore logic, auth, billing, ads, or analytics behavior changed.

### Validation
- `npm run test -- src/features/history/HistoryScreen.test.jsx src/features/dashboard/DashboardScreen.test.jsx src/features/insights/InsightsScreen.test.jsx src/features/insights/lib/insightsViewModel.test.js src/components/ui/IconButton.test.jsx src/components/ui/Button.test.jsx` passed.
- `npm run lint` passed.
- `npm run build` passed.
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `npm run lint:typography` passed.
- `npm run lint:typography:contrast` passed.

## REDESIGN-HARDENING-24 — history gauge needle endpoint and shared UI audit
**Date:** 2026-05-25  
**Type:** focused history hero visual correction / shared UI audit

### Changed
- Adjusted the History hero gauge needle endpoint so the fixed-length needle lands deeper inside the main arc band across all four charts, including non-over-target states such as Carbs.
- Kept the needle neutral and theme-aware, with no color or length changes between normal and over-target states.
- Completed a History screen shared/reusable UI audit for future redesign planning.

### Why
- Visual review showed the non-over-target Carbs needle appeared short relative to the arc even though the rest of the History screen layout was approved.
- The History screen is becoming redesign-sensitive, so its current shared-component usage needed to be documented before future refinement work.

### Scope
- History hero gauge needle geometry and changelog only.
- No History calculations, brain logic, data loading, routing, auth, billing, ads, or analytics behavior changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-23 — neutral history gauge needle
**Date:** 2026-05-25  
**Type:** tiny History visual polish / docs alignment

### Changed
- Changed the History hero gauge needle from fixed neon violet back to a neutral theme-aware color using the existing text color token.
- Removed the violet glow treatment so the needle now reads black/white depending on the active theme while keeping a subtle neutral depth shadow.

### Why
- The neon/violet needle added too much color against the macro arcs.
- The needle should be functional and neutral while the macro colors remain the primary visual focus.

### Scope
- History gauge needle styling and changelog only.
- No History calculations, gauge math, actions, routing, auth, billing, ads, or analytics behavior changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-22 — history custom range trigger and direct adjustment action
**Date:** 2026-05-25  
**Type:** focused History UI placement correction / docs alignment

### Changed
- Restored the History quick-filter Custom Range entry to a direct calendar icon button instead of a more-menu trigger.
- Made the calendar quick-filter button the only highlighted filter state when Custom Range is open or selected.
- Moved History Adjustment back to a direct Logs header icon action placed before the expand/collapse control.
- Removed the Custom Range / Adjustment combined quick-filter menu from History.

### Why
- Custom Range is a primary range selector and should behave like a direct quick-filter action.
- Adjustment belongs with the Logs section actions, not inside the range-filter menu.

### Scope
- History quick-filter presentation, Logs header action placement, and changelog only.
- No History calculations, gauge logic, Firestore, auth, billing, ads, analytics, or routing behavior changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-21 — keep top-nav menu classic and neutralize history action trigger
**Date:** 2026-05-25  
**Type:** tiny shared icon correction / history quick-filter polish

### Changed
- Restored the app shell top-nav menu icon to the classic Lucide `Menu` icon via `appIcons.layout.menu`.
- Kept screen-level action menus on the Lucide `SquareMenu` icon, including the History quick-filter action menu and Meals/template action menu paths.
- Made the History quick-filter action/menu trigger remain neutral while open so it no longer highlights at the same time as the selected range button.

### Why
- The prior shared icon patch over-applied the square-menu icon to the top navigation, even though only screen-level action menus were requested.
- The History quick-filter action trigger is an actions menu, not a selected range value, so it should not use the active quick-filter styling.

### Scope
- Shared icon registry, History quick-filter trigger state, and changelog only.
- No History calculations, gauge math, data loading, auth, billing, ads, or analytics behavior changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-20 — shared square menu icon and gauge needle center polish
**Date:** 2026-05-25  
**Type:** tiny shared icon refinement / History gauge polish

### Changed
- Replaced shared vertical ellipsis menu usage with Lucide `SquareMenu` through `appIcons` so History quick-filter actions and Meals template action menus use the same menu symbol.
- Kept the History gauge needle a single fixed length and adjusted its endpoint to land in the center of the main arc band instead of appearing short on non-over charts.

### Why
- The vertical ellipsis action trigger felt visually weak in the compact quick-filter row.
- The non-over Carbs gauge made the fixed needle look slightly short because the tip stopped inside the inner edge of the arc band.

### Scope
- Shared icon registry, History gauge needle presentation, and changelog only.
- No data, brain, routing, auth, billing, ads, analytics, or logging behavior changed.

### Validation
- Targeted tests, lint, build, generated-artifact check, and typography checks passed.

## REDESIGN-HARDENING-19 — history quick-filter actions and non-blocking chart taps
**Date:** 2026-05-25  
**Type:** focused history UI refinement / shared interaction polish / docs alignment

### Changed
- Changed the History gauge needle to a fixed neon-violet treatment with subtle depth so it stays visually consistent across themes and no longer resembles the calorie color.
- Kept the History gauge needle at a fixed length across normal and over-target states; the needle now only rotates.
- Moved History `Custom Range` and `Adjustment` into the quick-filter action menu, replacing the standalone calendar quick-filter button.
- Removed the Adjustment action menu from the Logs header so History actions live in one upper control.
- Added a coarse-pointer Recharts pointer-event guard so chart animation layers do not intercept mobile navigation taps while animations are running.

### Why
- The History needle needed a distinct stable color and fixed geometry.
- Custom range and adjustment are both History range/actions and belong in the quick-filter control area.
- Recharts animations should remain visible but should not block moving to another screen on touch devices.

### Scope
- History quick-filter presentation/actions, History gauge needle styling, shared coarse-pointer Recharts interaction CSS, and changelog only.
- No History calculations, logging behavior, Firestore, auth, billing, ads, or analytics logic changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-18 — history metrics aligned to Insights and shared mobile interaction cleanup
**Date:** 2026-05-25  
**Type:** engine alignment / shared interaction hardening / docs alignment

### Changed
- Aligned History hero mini-card consistency and adherence with the finalized Insights consistency/adherence model instead of using a History-specific logging-coverage formula.
- Added a shared engine helper for consistency/adherence metrics so History and Insights use the same calculation source.
- Changed range-based behavior/insight calculations to trim eligible range days from the first logged day, preventing long filters from penalizing days before the user began logging.
- Kept History averages and target gauges based on logged days only, with History gauge targets scaled to the logged-day count.
- Kept the History gauge needle on a fixed size/color treatment while preserving the existing over-arc model.
- Reduced lingering mobile hover/tap visuals by clearing touch pointer focus in the shared interaction hook and guarding hover-only CSS behind hover-capable media queries in touched shared/app surfaces.
- Made the global feedback loading layer non-intercepting so visible background refresh feedback does not block bottom-nav navigation.

### Why
- History and Insights should not show different values for the same Consistency and Adherence concepts.
- Consistency should measure the user’s actual logging period rather than the full calendar range before the first logged day.
- Mobile tap highlights were lingering like hover states, and refresh feedback should not trap users on a screen.

### Scope
- Engine behavior metrics, History hero metric consumption, Insights consistency/adherence metric consumption, shared interaction hook, hover-capable CSS guards, global feedback layer pointer behavior, related tests, and changelog only.
- No Firestore/data loading, food logging, adjustment math, auth, billing, ads, or analytics behavior changed.

### Validation
- `npm ci --offline --ignore-scripts --no-audit --progress=false` passed.
- Targeted Vitest passed for behavior, History, Insights, Dashboard, IconButton, and Button coverage.
- Targeted ESLint passed for touched JS/JSX files.
- `npm run build` passed.
- `node ./scripts/check-generated-artifacts.mjs` passed after removing generated `dist`.
- `npm run lint:typography` passed.
- `npm run lint:typography:contrast` passed.
- Full `npm run lint` was attempted, but exceeded the execution window in this container; touched-file ESLint completed successfully.

## REDESIGN-HARDENING-17 — history gauge needle color and brain-aligned logged-day metrics
**Date:** 2026-05-25  
**Type:** focused history UI / engine metric alignment / docs alignment

### Changed
- Changed the History hero gauge needle to a darker gold token so it remains visible without using black/white styling.
- Kept the History gauge needle length fixed across normal and over-target states; the needle now only changes angle while staying centered within the main arc band.
- Moved History hero mini-card metric ownership back to the engine output by having History consume `averageCalories`, average macro grams, `consistency`, and `adherence` from `buildEngineHistoryInsights` instead of deriving consistency in the screen component.
- Updated `buildEngineHistoryInsights` to follow the Insights logged-day pattern for averages: calorie and macro averages are calculated from logged days within the selected range, not blindly across every calendar day.
- Added engine outputs for `loggedDayCount`, `totalDayCount`, `consistency`, and macro/calorie totals so History target gauges can compare selected-range logged totals against selected-range logged-day targets.
- Passed the selected History range into the engine boundary so History metrics are evaluated against the same entered range context as Insights.

### Why
- The History hero mini cards should be brain/view-model driven rather than screen-specific derived logic.
- History averages needed to match the Insights behavior of using logged days inside the selected range.
- The gauge needle needed a stable, balanced visual treatment across all four charts.

### Scope
- History hero gauge presentation, History view-model/controller data plumbing, engine History insights aggregation, related tests, and changelog only.
- Shared mobile tap behavior and navigation-blocking behavior are intentionally not part of this patch.
- No Firestore loading, adjustment math, delete behavior, routing, auth, billing, ads, or analytics behavior changed.

### Validation
- `npm run test -- src/features/history/HistoryScreen.test.jsx src/features/history/lib/historyViewModel.test.js src/features/dashboard/DashboardScreen.test.jsx` passed.
- `npm run test -- src/core/engine/behavior/behavior.test.js src/features/insights/lib/insightsViewModel.test.js` passed.
- `npm run lint` passed.
- `npm run build` passed.
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `npm run lint:typography` passed.
- `npm run lint:typography:contrast` passed.

## REDESIGN-HARDENING-16 — history gauge over-arc geometry correction
**Date:** 2026-05-25  
**Type:** focused history hero gauge correction / docs alignment

### Changed
- Corrected the History hero needle-gauge logic so the inner target arc and the outer over-target arc share one stable, pre-reserved geometry.
- Kept the over-target arc space reserved even when there is no overage so the needle no longer drifts when overage appears.
- Updated the History needle behavior so values above target point into the reserved over arc (matching the Today overage model) instead of staying on the completed inner arc.
- Switched the History gauge renderer to one fixed internal SVG/Recharts coordinate system so all four gauges use the same center point, radii, and needle lengths.
- Preserved rounded track/fill treatment, the reserved over-label line, and the existing mobile 2-up gauge layout.

### Why
- The previous History gauge patches still let the needle drift because the over arc was being treated as an add-on instead of a pre-reserved layer.
- Over-target values need to point into the over arc itself and stay visually consistent with the Today overage model.

### Scope
- History hero gauge presentation and changelog only.
- No History data/loading/business logic, auth, billing, ads, or analytics behavior changed.

### Validation
- `npm run test -- src/features/history/HistoryScreen.test.jsx src/features/history/lib/historyViewModel.test.js src/features/dashboard/DashboardScreen.test.jsx` passed.
- `npm run lint` passed.
- `npm run build` passed.
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `npm run lint:typography` passed.
- `npm run lint:typography:contrast` passed.

## REDESIGN-HARDENING-14 — history gauge needle alignment and reserved overage line
**Date:** 2026-05-25  
**Type:** focused history UI correction / chart polish

### Changed
- Centered the History hero gauge needle against the same measured center as the Recharts arc.
- Shortened the needle so its tip lands inside the middle of the arc band instead of crossing the chart.
- Added a smooth needle transition so it no longer jumps directly to the final value.
- Reserved the overage-label row height even when there is no overage, preventing gauge cards from shifting when an over-target state appears.

### Why
- Visual review showed the needle did not feel centered within the gauge arc and the conditional overage label could alter card height.

### Scope
- History hero gauge presentation and changelog only.
- No History data loading, target math, logging behavior, routing, auth, billing, ads, or analytics logic changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-13 — history hero needle gauges and custom-range footer trim
**Date:** 2026-05-25  
**Type:** focused history UI refinement / hero visualization / docs alignment

### Changed
- Kept the existing History hero mini stat cards and added four new target-comparison gauges for Calories, Protein, Carbs, and Fat directly inside the same hero card.
- Implemented the new History gauges with Recharts `PieChart` / `Pie` / `Cell` composition plus a needle indicator so the charts follow the approved Recharts direction instead of a custom non-Recharts visual.
- Added a static neutral base arc, animated filled arc, and an over-target overlay treatment that mirrors the Today hero ring language.
- Switched the History gauge values to full numbers with explicit unit spacing (for example `3,270 / 2,200 kcal`, `820 / 700 g`) and surfaced an over-target text indicator when applicable.
- Preserved the hero mini stat cards and updated the wider-layout chart presentation so each gauge sits in a subtle mini-card-like container while mobile keeps a compact 2-up layout.
- Threaded the active daily target from the History controller into the History hero so the new gauges compare logged totals against the selected-range target totals.
- Removed the extra separator line above the Custom Range modal action buttons to reduce wasted vertical space.
- Expanded the touched History test mock coverage for Recharts usage without reintroducing console-noise warnings.

### Why
- The approved History change was to add four Recharts needle gauges inside the hero without removing the existing mini cards.
- The previous visualization attempts moved away from the requested composition and did not reflect the Today hero over-target language closely enough.
- The Custom Range action footer still used unnecessary vertical space on small viewports.

### Scope
- History hero presentation, History controller data plumbing, Custom Range modal footer spacing, HistoryScreen tests, and changelog only.
- No logging business rules, dashboard engine behavior, auth, onboarding, billing, ads, or analytics logic changed.

### Validation
- `npm run test -- src/features/history/HistoryScreen.test.jsx src/features/history/lib/historyViewModel.test.js src/features/dashboard/DashboardScreen.test.jsx` passed.
- `npm run lint` passed.
- `npm run build` passed.
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `npm run lint:typography` passed.
- `npm run lint:typography:contrast` passed.

## REDESIGN-HARDENING-12 — guidance icon restore, curated rename, quick-log row parity, compact food details
**Date:** 2026-05-08  
**Type:** small refinement / shared UI cleanup / docs alignment

### Changed
- Restored the Today guidance icon to the earlier guidance/analysis look and changed the Quick Log curated icon to a distinct system/curated symbol.
- Renamed the Quick Log `System` section to `Curated`.
- Updated Quick Log Recent and Templates rows to use the same shared row rhythm and surfaced inline action treatment as Today.
- Reduced the food-detail popup size, switched it to a solid surface background, and removed the hero icon tile background for a cleaner borderless icon treatment.

### Why
- The previous guidance icon change moved away from the approved visual language.
- Quick Log rows still felt visually different from Today even though both used the same shared row component.
- The food-detail popup felt too large and visually heavy.

### Scope
- `appIcons`, `FoodEntryRow`, food-detail popup styling, Quick Log section copy/icon usage, and related docs only.
- No business logic, store contracts, or analytics behavior changed.

### Validation
- `npm run lint` passed.
- targeted Vitest passed.
- `npm run build` passed.

## REDESIGN-HARDENING-11 — onboarding / today / quick log icon alignment and quick log food-row cleanup
**Date:** 2026-05-08  
**Type:** shared authenticated redesign refinement / cleanup / docs alignment

### Changed
- Added a centralized touched-scope icon registry in `src/components/ui/appIcons.js` and migrated the touched Onboarding, Today, and Quick Log screens to consume it.
- Replaced the duplicated Today guidance / Quick Log system icon pairing with distinct icons.
- Removed Quick Log sort actions and kept Recent and Templates ordered newest-first by default.
- Removed visible date, time, and category metadata from shared food rows used in the touched authenticated flows.
- Updated the shared food detail popup to a richer card with a meal icon placeholder, title, kcal donut, and macro percentage breakdown inspired by the approved reference.
- Cleaned dead quick-log sort state/imports and obsolete shared-row metadata usage in the touched scope.

### Why
- The redesign direction now treats Onboarding, Today, and Quick Log as one shared authenticated pattern family.
- Repeated icons and extra row metadata made Quick Log feel inconsistent with Today.
- The food details interaction needed a clearer, more visual summary treatment.

### Scope
- Shared food-row presentation, food detail popup presentation, shared icon registry for the touched redesign scope, Quick Log section behavior, touched Onboarding/Today icon usage, and related docs only.
- No business rules for logging, engine calculations, auth, billing, ads, or analytics changed.

### Validation
- `npm run lint` passed.
- Targeted Vitest suite passed for touched/related areas.
- `npm run build` passed.

- Removed the remaining `Today,` prefix from the Today hero date so the upper hero label is date-only text with year.
- Added a repo/redesign implementation audit and a safe cleanup execution audit before Quick Log redesign.
- Removed generated `dist/` output from the delivered source package; build output remains generated by `npm run build`.
- Implemented the Today burned-calorie estimator in the brain/domain layer using resting, TEF, and activity curves instead of the previous flat active-burn estimate.
- Added `docs/redesign/burned-calorie-estimator.md` as the strict handoff source of truth for the burned-calorie mechanism.
## TODAY-HERO-RECHARTS-2 — restore visible centered rings and render app shell during refresh
**Date:** 2026-05-07
**Type:** ui correction / startup rendering / repo cleanup

### Changed
- Kept Today hero calorie and macro rings on Recharts while fixing the chart layer so arcs stay visible and centered around the value labels.
- Changed the Today Recharts ring renderer away from detached fixed pixel centers to responsive center/radius sizing inside the existing approved layout.
- Allowed completed/onboarded users to see the authenticated app shell once auth/profile/onboarding state is known while daily dashboard data continues refreshing.
- Removed the verified-unused legacy `CaloriesHeroCard.jsx` file after confirming it had no imports/references.

### Why
- Visual review showed the values were visible but the Recharts ring arcs disappeared from the Today hero.
- The previous positioning approach was too fragile for the responsive card.
- Ordinary data refreshes should not leave completed users staring at a blank/fullscreen loading state.
- Dead legacy hero files increase rollback risk during future Today work.

### Scope
- Today hero presentation, app-shell render gate, directly related auth transition test/docs, and one verified-unused legacy hero file only.
- No dashboard engine, macro calculation, food logging behavior, guidance, auth provider logic, onboarding behavior, public pages, async delete, toast, bottom nav, Firebase, billing, ads, or analytics logic changed.

## REDESIGN-HARDENING-9 — Today hero rings restored to Recharts

**Type:** focused UI correction / dashboard Today hero

### Changed
- Migrated the approved Today summary hero calorie ring and protein/carbs/fat rings back onto Recharts while preserving the current visual layout.
- Replaced the temporary custom SVG ring implementation in `TodaySummaryHeroCard.jsx` with Recharts `PieChart` / `Pie` / `Cell` rings using the same calorie and macro data already supplied by the dashboard view.
- Kept the ring center labels, eaten/burned side metrics, macro labels, sizing, and card composition intact.

### Why
- The approved redesign expectation was to migrate the existing Recharts ring behavior into the new Today layout, not to replace the calorie/macro rings with custom SVG.
- Recharts should remain the ring/chart foundation because it provides the desired animation and interactive chart behavior.

### Scope
- Today summary hero ring presentation, related docs, and changelog only.
- No dashboard engine, macro calculation, logging behavior, guidance, auth, onboarding, public pages, bottom nav, async delete, toast, Firebase, billing, ads, or analytics logic changed.

# fitmacros changelog

## REDESIGN-HARDENING-8 — async delete result feedback and neutral toast surface
**Date:** 2026-05-07
**Type:** shared component refinement / visual polish / test-doc protection

### Changed
- Added an opt-in shared async icon-action result flow for food-entry delete actions: idle minus icon, real spinner during deletion with the accent highlighter kept visible, success check with app-accent background, and failure X with shared neon red background.
- Kept the loading state from switching to the accent background; the accent/red surfaces are used only after the async action completes.
- Added shared neon red feedback tokens for failed action/result states.
- Updated Today meal-entry delete actions to use the opt-in async result feedback without changing food logging business logic.
- Simplified global toast notifications to a neutral compact surface similar to the approved solid bottom nav, with success/error color limited to the icon chip.
- Made the bottom nav surface solid in light and dark themes and removed the glass blur treatment.
- Moved analysis chip helpers out of the component file to clear Fast Refresh lint warnings.
- Updated tests to protect hover-capable icon-button interactions, async result feedback, neutral toast variants, and Today delete action presentation.

### Why
- The approved idle delete-entry UI should stay as-is, but the async feedback sequence needs to reflect the true delete lifecycle: spinner while deleting, then check/X result after completion.
- The universal popup should be cleaner and less heavy by avoiding full green/red toast backgrounds.
- The transparent bottom nav did not add value and made light theme look blurry.

### Scope
- Shared icon-button/async-action presentation, Today delete-entry usage, universal toast presentation, bottom nav surface tokens/styles, related tests, redesign docs, and changelog only.
- No guidance engine, dashboard engine, macro calculations, auth, onboarding, public pages, Firebase, billing, ads, or analytics changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-7 — shared icon-button surface and hover accent highlighter controls
**Date:** 2026-05-06  
**Type:** shared component refinement / visual polish / test-doc protection

### Changed
- Removed the rejected icon-button `tone` API from the shared icon-button path.
- Kept the old optional icon-button border customization path removed; do not restore `showBorder` or `borderColor`.
- Added timing-based `highlight` support with `none`, `hover`, `active`, and `always`.
- Kept `surface="none" | "hover" | "always"` so callers can decide whether the soft button background never appears, appears on interaction, or is always visible.
- Updated Today meal-entry delete actions to use `surface="always"` and `highlight="hover"`: background visible by default, app-accent highlighter only on hover/focus.
- Added shared `IconButton` tests and updated the dashboard test to protect the new delete-entry presentation.
- Updated redesign docs so future passes do not restore permanent icon-button borders or tone-based delete coloring.

### Why
- The tone-coloring direction did not match the approved visual direction.
- The delete-entry action needs a visible default surface for alignment, while the app-accent highlighter should appear only on hover/focus.
- The highlighter belongs in the shared icon-button primitive and should render as a non-layout-shifting inset ring rather than a real border.

### Scope
- Shared icon-button primitives, Today delete-entry action presentation, related tests, redesign docs, and changelog only.
- No guidance engine, dashboard engine, macro calculations, logging behavior, auth, onboarding, public pages, bottom nav, Firebase, billing, ads, or analytics changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-6 — shared guidance state chip and delete border color fix
**Date:** 2026-05-06  
**Type:** regression fix / shared component refinement / visual polish

### Changed
- Added a shared `AnalysisStateChip` primitive for analysis/guidance status pills.
- Updated Today guidance to use the shared chip without a visible border, so On Track, Over, Open, and Closed resolve to distinct state colors instead of inheriting one warning/yellow treatment.
- Updated the existing engine smart insights list to use the same shared chip mapping instead of owning separate local badge classes.
- Restored the Today meal-entry delete button outline for alignment and tied its border color to the icon color with `currentColor`.
- Updated tests to protect the shared chip states, Today guidance collapsed status state, and delete button border color behavior.
- Updated redesign docs to protect the shared chip mapping and delete outline behavior.

### Why
- The Today guidance status pill had regressed to local tone styling, causing multiple statuses to look yellow instead of matching the analysis state chip treatment.
- The delete-entry action looked misaligned once its outline was removed; keeping the outline but using the icon color preserves alignment without returning to the accent-colored border.

### Scope
- Shared analysis/guidance chip presentation, Today guidance presentation, Today delete-entry action presentation, related tests, redesign docs, and changelog only.
- No guidance engine, dashboard engine, macro calculations, logging behavior, auth, onboarding, public pages, bottom nav, Firebase, billing, ads, or analytics changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-5 — Today guidance expanded-title de-dupe and delete border removal
**Date:** 2026-05-06  
**Type:** regression fix / visual polish / test-doc protection

### Changed
- Removed the repeated guidance title from the expanded Today guidance body while keeping the title in the card header.
- Kept expanded Today guidance focused on detail descriptions only, with each visible detail row rendered once.
- Kept the collapsed Today guidance status pill, item counter, and title behavior unchanged.
- Removed the outlined border from the Today meal-entry delete action while preserving the existing delete click/loading/disabled behavior.
- Updated the dashboard guidance test to protect against repeating the header title inside the expanded guidance body.
- Updated redesign docs to protect title/header ownership, expanded detail de-duplication, matching item counts, and borderless Today delete-entry actions.

### Why
- Visual review showed the guidance title was duplicated after expansion because expanded rows rendered both the insight title and description.
- The guidance header already owns the title; expanded content should contain detail copy only.
- The delete-entry action border conflicted with the approved borderless icon-button treatment.

### Scope
- Today guidance presentation, Today meal-entry delete action presentation, stale dashboard guidance test coverage, redesign docs, and changelog only.
- No guidance engine, dashboard engine, macro calculations, logging behavior, auth, onboarding, public pages, bottom nav, Firebase, billing, ads, or analytics changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-4 — Today guidance collapsed metadata restoration
**Date:** 2026-05-06  
**Type:** regression fix / test-doc protection

### Changed
- Restored the collapsed Today guidance status pill and item counter while keeping the guidance detail sentence out of the collapsed card.
- Kept the collapsed guidance title visible as the only guidance copy in the header.
- Kept the expanded guidance body responsible for all detail text, including the summary detail when present, with each visible detail row rendered once.
- Updated the dashboard guidance test to protect status pill, item counter, title-only collapsed copy, and expanded detail visibility.
- Updated redesign docs to explicitly protect status pill + item counter + title in collapsed guidance.

### Why
- The latest uploaded repo had the Today guidance detail behavior mostly correct, but the collapsed metadata had been rolled back/removed.
- The item counter needs to match the expanded rows so future passes do not hide, duplicate, or miscount guidance details.

### Scope
- Today guidance presentation, the stale dashboard guidance test, redesign docs, and changelog only.
- No guidance engine, dashboard engine, macro calculations, logging behavior, auth, onboarding, public-page visuals, bottom nav, Firebase, billing, ads, or analytics changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-3 — Today guidance rollback fix and cleanup prompt pass
**Date:** 2026-05-06  
**Type:** redesign foundation protection / repo cleanup / docs-test alignment

### Changed
- Restored the approved tidy Today guidance behavior: collapsed guidance now shows only the guidance title beside the icon and expand control.
- Moved the summary guidance description into the expanded detail list so all guidance detail copy is visible only after expansion.
- Updated the Today dashboard test to protect collapsed-title-only guidance behavior instead of expecting the old visible status badge.
- Updated redesign docs so the protected guidance rule and next recommended action match the current implementation direction.
- Removed the verified-unused `RoundIconButton` compatibility wrapper after confirming it had no imports or route/test/script references.

### Why
- The previous hardening pass accidentally reintroduced the first guidance detail line outside the expanded view, which made the card feel duplicated and less tidy.
- The repo-cleanup prompt calls for removing only verified-unused clutter without changing behavior or broadening scope.

### Scope
- Today guidance presentation, one stale dashboard test expectation, redesign docs, changelog, and one verified-unused wrapper deletion only.
- No guidance engine, dashboard engine, macro calculations, logging behavior, auth, Firebase, billing, ads, analytics, or public-page visuals changed.

### Validation
- Validation details are recorded in the handoff response.

## REDESIGN-HARDENING-2 — shared shell CSS ownership and stale test cleanup
**Date:** 2026-05-06  
**Type:** design-system hardening / shared primitive cleanup / test-doc protection

### Changed
- Moved authenticated `AppShell` static layout, background, color, and sizing styles from JSX into `AppShell.module.css`.
- Moved authenticated `ContentFrame` static scroll/container styles from JSX into `ContentFrame.module.css` and removed the stray file-delivery comment.
- Moved shared `IconButton` static visual styling into `IconButton.module.css`, keeping JSX responsible for semantics, state attributes, ARIA, and runtime CSS variables only.
- Updated the stale direct-onboarding refresh test to protect the current no-extra-loader onboarding refresh behavior once an incomplete profile is confirmed.
- Updated stale dashboard guidance and Insights chart-color tests to protect the current approved guidance/status and macro color token behavior.
- Updated redesign docs so Phase 0 is no longer described as both completed and in progress, and marked Phase 1 shared-shell work as started.

### Why
- The previous hardening pass created the typography foundation, but shared shell/layout/icon primitives still owned static design in JSX.
- Uploaded validation showed three failing tests caused by stale expectations after the approved onboarding refresh, Today guidance, and chart-token behavior.

### Scope
- Shared layout/style ownership, icon-only button styling ownership, stale test expectations, and docs only.
- No Firebase, billing, ads logic, analytics, macro calculations, dashboard engine logic, guidance engine logic, food-entry write behavior, public-page visuals, or screen redesign changed.

### Validation
- Local validation in this environment was limited by unavailable installed dependencies after upload extraction.
- Final validation details are recorded in the handoff response.

## REDESIGN-HARDENING-1 — authenticated typography and Today foundation cleanup
**Date:** 2026-05-06  
**Type:** design-system hardening / typography foundation / repo cleanup / test-doc protection

### Changed
- Added shared authenticated typography role tokens derived from the approved Onboarding + Today UI instead of introducing a new type scale.
- Migrated approved Onboarding typography, Today hero typography, Today guidance typography, Today meal-card typography, and authenticated top-nav brand typography toward shared authenticated roles.
- Updated shared `IconButton` with CSS-variable sizing/color hooks so onboarding back behavior can be reused without local button implementations.
- Replaced the onboarding back action with the shared `IconButton` path while preserving the existing visual behavior.
- Rendered the Today guidance collapsed description and aligned the expanded-count pill with the actual visible expanded detail items.
- Removed the nested `role="banner"` landmark from authenticated `TopNav` because it renders inside the app `<main>`.
- Decoupled shared `AdSlot` radius from the old Today-specific `--today-card-radius` token.
- Removed verified-unused old dashboard presentation components that could confuse future rollback work.
- Updated the dashboard test expectation to protect the current grouped meal-category logged-food design.
- Updated redesign docs to record separate public/authenticated typography ownership and the approved Onboarding + Today foundation.

### Why
- Onboarding and Today are the approved foundation for authenticated screens, but typography and icon-button behavior still had repeated local values that could drift during later screen migrations.
- Shared components should not depend on Today-specific tokens, and tests/docs should protect the current redesign rather than old dashboard labels.

### Scope
- Authenticated typography ownership, shared icon-only button behavior, Today presentation cleanup, stale dashboard component removal, docs, and tests only.
- No auth, onboarding persistence, Firebase, billing, ads logic, analytics, macro calculations, dashboard engine logic, guidance engine logic, food-entry write behavior, routing, or public-page visual redesign changed.

### Validation
- `npm run lint:typography` passed.
- `npm run lint:typography:contrast` passed.
- `npm run readiness:style-ownership` completed as an informational inventory.
- `npm test` could not run because uploaded repo dependencies are not installed (`vitest: not found`).
- `npm run lint` could not run because uploaded repo dependencies are not installed (`eslint` package not found).
- `npm run build` could not run because uploaded repo dependencies are not installed (`vite: not found`).

## TODAY-REDESIGN-3 — Today visual refinement and shared icon-button behavior
**Date:** 2026-05-05  
**Type:** visual refinement / shared UI primitive / Today screen composition

### Changed
- Updated shared `IconButton` behavior to match the approved onboarding back-button treatment: transparent by default, neutral hover/press surface, no green hover background, and green only for active/meaningful states.
- Replaced the top-nav profile/avatar treatment with a Lucide user icon and reused the shared icon-button primitive for profile and notifications.
- Aligned Today calories with the existing metric color system by using `--macro-kcal` for calorie/kcal chart accents while keeping protein, carbs, and fat on their semantic macro colors.
- Standardized Today hero, guidance, and meal-category card corners to the same medium radius and removed visible card borders in the touched Today scope.
- Changed Today logged foods to a single vertical meal-category stack on desktop and mobile instead of a two-column desktop grid.
- Updated Today meal display icons to use larger, bolder, semantic Lucide icons without icon backgrounds or borders.

### Why
- The first Today pass followed the major layout direction but still had inconsistent card edges, bordered icon containers, a two-column logged-food layout on desktop, and calorie color usage that did not follow the existing metric tokens.
- Icon-only button behavior belongs in the shared `IconButton` primitive so top nav and Today actions do not keep separate local button behavior.

### Scope
- Shared icon-button visual behavior and Today visual refinement only.
- No auth, loaders, routing, onboarding flow, Firebase, billing, ads, analytics, macro calculations, or logging write behavior changed.

### Validation
- `node --check src/components/ui/sharedButtonStyles.js` passed.
- `node --check src/features/dashboard/lib/chartTheme.js` passed.
- `node --check src/features/dashboard/lib/dashboardViewModel.js` passed.
- JSX `node --check` could not be used because Node does not parse `.jsx` files directly in this repo setup.

## TODAY-REDESIGN-2 — daily coach and meal-category logged foods pass
**Date:** 2026-05-05  
**Type:** visual redesign / Today screen composition / dashboard presentation model

### Changed
- Redesigned the authenticated Today follow-up area around an expandable daily coach card and meal-category logged-food cards.
- Added dashboard view-model grouping for Breakfast, Lunch, Dinner, and Snack totals while preserving existing log row, sort, collapse, and delete behavior.
- Refined the Today hero rings, authenticated top nav buttons, and floating bottom nav styling for the approved neutral foundation with green used only as functional accent.

### Why
- The Today screen needed to move away from generic admin-like `GUIDANCE` and `ENTRIES` blocks and toward the approved Nutrio-inspired hierarchy.
- Meal grouping belongs in the dashboard presentation model so the screen markup stays reviewable and does not duplicate category/totals logic inside JSX.

### Scope
- Today visual composition, feature-level Today presentation components, and dashboard view-model grouping only.
- No auth, loaders, routing, onboarding, logging writes, macro calculation, billing, Firebase, ads, analytics, or public pages changed.

### Validation
- `node --check src/features/dashboard/lib/dashboardViewModel.js` passed.
- `node --check src/features/dashboard/lib/dashboardViewModel.test.js` passed.
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `node ./scripts/check-style-ownership.mjs` passed as an informational inventory.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.
- Relevant Vitest and ESLint commands could not run because dependencies are not installed in the uploaded repo (`vitest` and `eslint` not found).


## TODAY-REDESIGN-1 — reference-led Today hero and app chrome first pass
**Date:** 2026-05-05  
**Type:** visual redesign / app shell / Today screen composition / engine presentation estimate

### Changed
- Reworked authenticated top navigation into a scrollable content header with profile, centered fitmacros wordmark, and notification actions.
- Reworked bottom navigation into a fixed floating translucent/blurred surface instead of a full-width bar.
- Removed the visible active bottom-nav tile background; active nav now uses green icon/text only.
- Added a reference-led Today hero card with centered current date, eaten calories, calorie-left ring, estimated burned calories, and protein/carbs/fat rings.
- Removed the old separate Today macro split/highlight card from the first layout pass.
- Added an engine-owned, read-only active burn estimate for presentation until real activity tracking exists.
- Reconfirmed neutral dark/light foundation tokens and green action/highlight accent ownership for this Today pass.
- Updated redesign docs with the Today reference layout and nav rules.

### Why
- The Today screen needs to follow the provided Nutrio-style layout reference before deeper guidance/logged-food redesign work continues.
- Top/bottom app chrome should feel more modern and less like rigid desktop bars.
- Burned calories are not supported by activity tracking yet, so the Today hero needs a safe presentation-only engine estimate without writing new data.

### Scope
- Today visual composition, app chrome styling, and read-only engine presentation estimate only.
- No auth, loader behavior, routing decisions, onboarding flow, logging writes, macro target persistence, billing, Firebase schema/rules, ads, analytics, public pages, or dashboard entry logic changed.

### Validation
- `node --check src/core/engine/presentation/presentation.js` passed.
- `node --check src/core/engine/indexPublic.js` passed.
- `node --check src/features/dashboard/lib/dashboardViewModel.js` passed.
- `node --check src/components/ui/sharedButtonStyles.js` passed.
- Full Vitest/ESLint/build could not run because dependencies are not installed in this uploaded repo.

## AUTH-LOADER-2 — confirmed-profile auth loader cleanup
**Date:** 2026-05-03  
**Type:** auth UX / startup loader fix / cleanup

### Changed
- Removed the login phase/session-storage loader transition system from `App.jsx`.
- Removed route-based onboarding loader detection so `/onboarding` is never treated as proof that a user needs onboarding.
- Added auth bootstrap profile state to `authStore` so loader copy can be based on the real user document returned by `ensureUserProfileBootstrap`.
- Kept popup sign-in on the public login screen while the Google popup is open, then showed `Logging in...` only after popup auth enters the real app handoff.
- Showed `Initiating onboarding...` only after the bootstrap/profile result confirms a brand-new or incomplete-onboarding user.
- Kept completed users on neutral startup copy during profile loading so they do not see onboarding copy.
- Removed unused `googleAuthSucceeded` event wiring and stale login loader helper exports.

### Why
- Onboarded users were seeing `Initiating onboarding...` because the previous loader resolver used temporary route state as an onboarding signal.
- Brand-new users needed onboarding-specific copy only after the app had real profile/bootstrap evidence, not from a fake timer or route guess.
- Multiple loader owners were competing, which caused `Preparing fitmacros...` to override the intended auth/onboarding copy.

### Scope
- Auth startup loader state/copy only.
- No onboarding form logic, macro calculations, billing, daily log, Firestore schema, dashboard, public pages, ads, analytics, or visual redesign changes.

### Validation
- `node --check src/app/authLoaderMessages.js` passed.
- `node --check src/stores/authStore.js` passed.
- `node --check src/stores/authStore.selectors.js` passed.
- `node --check src/lib/stores/storeEvents.js` passed.
- Full Vitest/ESLint validation could not run in this container because dependencies are not installed.

## AUTH-LOADER-1 — real Google auth handoff loader stabilization
**Date:** 2026-05-03  
**Type:** auth UX / bootstrap loader fix

### Changed
- Started the login handoff loader from the real Firebase authenticated-user event during popup sign-in, instead of waiting only for the Google popup promise to resolve.
- Kept first-time users on `Logging in...` during actual profile creation/app bootstrap, then handed off to `Initiating onboarding...` once bootstrap resolves to onboarding.
- Kept completed users on the login-specific loader during bootstrap and handed off to `Opening fitmacros...` before the app shell renders.
- Removed the onboarding-refresh loader suppression that could create a blank gap between startup loader phases.
- Added auth transition coverage for the first-time user popup-auth handoff and updated loader-message tests for the expanded lifecycle phases.

### Why
- First-time users could appear stuck on the login page after the Google popup closed because profile bootstrap could run before the existing popup-success event reached the app-level loader.
- Refreshes could show loader/blank/loader because startup loading and app bootstrap were visually split by a suppressed loading branch.
- The loader copy needed to reflect real lifecycle stages without reverting to arbitrary fake delay sequencing.

### Scope
- Auth loader state and copy only.
- No onboarding form logic, macro calculations, billing, daily log, routing schema, Firestore write shape, dashboard, public page, ads, analytics, or visual redesign changes.

### Validation
- `npm test -- --run src/app/authLoaderMessages.test.js src/app/App.authTransitions.test.jsx` passed.
- `node ./scripts/run-eslint.mjs src/app/App.jsx src/app/authLoaderMessages.js src/stores/authStore.js src/app/App.authTransitions.test.jsx src/app/authLoaderMessages.test.js` passed.
- Full `npm test` was attempted twice, but the full suite timed out in this container before producing per-test output.
- Full `npm run lint` was attempted twice, but the repo-wide lint run timed out in this container before producing per-file output.

## REDESIGN-FOUNDATION-1 — universal token ownership for approved onboarding visuals
**Date:** 2026-05-01  
**Type:** design-system foundation / onboarding visual ownership cleanup / redesign requirements

### Changed
- Promoted the approved onboarding/app visual language out of onboarding-owned tokens and into universal app/theme tokens in `src/styles/tokens.css`.
- Updated onboarding layout, shared onboarding CSS, precision ruler styling, stat blocks, welcome highlights, recommended-plan mini stats, shared fullscreen loader, authenticated shell, and content frame to consume universal tokens directly.
- Removed onboarding token aliases instead of keeping a compatibility layer.
- Kept the current approved onboarding visual design unchanged while correcting style ownership.
- Replaced the welcome `Start / Clean` icon with `Sparkles` while preserving the existing mini-card structure.
- Added a strict reference-led redesign requirements document for future screen-by-screen redesign work with product-owner sample images.
- Updated current-state redesign docs to clarify that onboarding is a consumer of the universal theme, not the owner of it.

### Why
- The redesign foundation must be app-wide and easy to retheme later from one universal design system.
- Onboarding was the first approved visual implementation area, but reusable background, accent, typography, icon, loader, card, and progress treatments belong at the universal token/shared primitive layer.
- Future redesign packages need strict guardrails so screen-by-screen visual changes do not create fragmented styling or accidental business-logic regressions.

### Scope
- Styling ownership migration only.
- Current approved onboarding visuals preserved.
- Documentation and redesign requirement update included.
- No onboarding save flow, routing, Firestore schema, macro calculation, dashboard, quick log, history, insights, projection, billing, ads, analytics, auto-log behavior, or public page redesign changes.

### Validation
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `node ./scripts/check-style-ownership.mjs` passed as informational inventory.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.
- `npm run test` could not run because repo dependencies are not installed in this container; `vitest` was not found.
- `npm run lint` could not run because repo dependencies are not installed in this container; `eslint` could not be resolved.
- `npm run build` could not complete in this container because dependency installation is unavailable; it timed out after starting the SEO generation/build chain.

## ONBOARDING-POLISH-11 — branded onboarding exit and strict auto-log gate
**Date:** 2026-04-30  
**Type:** onboarding UX polish / auto-log runtime guard / theme foundation

### Changed
- Restyled the existing shared loading animation to use the approved green accent and dark app background tokens.
- Made fullscreen loader copy configurable so incomplete users transition from `Logging in...` to `Initiating onboarding...`, while completed users transition to `Opening fitmacros...`.
- Added a short `Opening fitmacros...` transition after tapping **Enter fitmacros** before hydrating the completed profile into the app shell.
- Reworked the welcome step into a more polished completion screen with a branded fitmacros panel and setup highlights.
- Started the app-theme migration through shared dark surface tokens and authenticated shell background/font inheritance.
- Restored strict auto-log gating: reconciliation now requires completed onboarding, premium access, and at least one enabled recurring template before it can run.
- Added a store-level auto-log guard so direct reconciliation calls also no-op without premium access or enabled recurring templates and do not write `autoLog` checkpoints.

### Why
- The welcome screen is already post-save confirmation, so it should feel like a finished onboarding completion moment.
- The login and onboarding-exit transitions should reuse the existing loading animation while matching the new onboarding visual language.
- A brand-new free user has no premium entitlement and no recurring templates, so auto-log should not trigger, write checkpoints, or flood the console.

### Scope
- Shared loader styling/copy only; no new spinner or new loading primitive.
- Onboarding welcome/exit polish only; no change to macro calculations or step flow.
- Auto-log runtime gating only; no template, billing, daily-log entry, dashboard, quick log, history, insights, projection, ads, analytics, or public page logic changes.
- Shared app surface token migration only; no page-specific redesign pass.

### Validation
- Pending full npm validation after delivery package is applied in the user environment.

## ONBOARDING-POLISH-10 — onboarding completion and auto-log checkpoint stabilization
**Date:** 2026-04-30  
**Type:** onboarding save completion / auto-log permission fix

### Changed
- Persisted `onboardingCompleted: true` as part of the successful recommended-plan save before showing the welcome screen.
- Kept the welcome screen in the active onboarding session by deferring local profile hydration until the user taps **Enter fitmacros**.
- Prevented global auto-log reconciliation from running while onboarding is incomplete.
- Added the missing narrow Firestore rule patch for owner-owned `autoLog` checkpoint updates.
- Kept auto-log checkpoint writes restricted to `autoLog`, `schemaVersion`, `writeScope`, and `updatedAt`.

### Why
- The welcome screen is post-save confirmation; by that point the user's profile, macro target, onboarding record, and completion status should already be persisted.
- Auto-log reconciliation was running during the onboarding/welcome phase and repeatedly attempted `user_auto_log` root patches before the app was fully entered.
- The published rules allowed profile, active target, and onboarding completion patches, but they did not yet allow the existing `saveUserAutoLogState()` write shape.

### Scope
- Onboarding completion timing.
- App bootstrap auto-log gating.
- Narrow user-root auto-log patch permission.
- No onboarding visual redesign, macro calculation changes, dashboard redesign, quick log, history, insights, projection, public pages, billing, ads, analytics, or unrelated Firebase logic.

### Validation
- Pending full npm validation in this delivery package.


## ONBOARDING-POLISH-9 — clean-database onboarding save repair
**Date:** 2026-04-30  
**Type:** onboarding save fix / test stabilization

### Changed
- Stopped writing the optional root `autoLog` block during clean user bootstrap and fresh canonical profile creates.
- Preserved existing valid `autoLog` state on later canonical user writes so auto-log checkpoints are not lost for established users.
- Kept `/onboarding` route isolation from ONBOARDING-POLISH-8 and updated the affected route tests to match the new onboarding route contract.
- Replaced the dev diagnostic `console.info` with an allowed warning-only diagnostic path so lint no longer fails.
- Mocked the profile repository in the onboarding screen unit test so it no longer imports Firebase runtime config without test env variables.

### Why
- The live diagnostic run proved the save blocker is a clean-database create at `/users/{uid}`: auth uid and path uid match, the project id is correct, the document does not exist, and Firestore rejects the first bootstrap create.
- The rejected clean create included the optional `autoLog` map even before auto-log state is needed. Since `autoLog` is optional in the rules, the smallest safe repair is to omit it from initial onboarding/bootstrap writes and only preserve it when an existing valid value already exists.
- The routing tests were still asserting the old behavior that kept deep-link URLs such as `/history` while rendering onboarding. The redesign contract is now `/onboarding` until setup is complete.

### Scope
- User-root onboarding/bootstrap payload shape only.
- Existing route diagnostics and onboarding route isolation only.
- Test updates for the touched route/onboarding scope only.
- No dashboard, quick log, history, insights, projection, public page, billing, ads, analytics, macro calculation, onboarding visual redesign, or Firestore rule weakening.

### Validation
- `node --check src/lib/firebase/securityContract.js` passed.
- `node --check src/lib/firebase/profileRepo.js` passed.
- `node --check src/lib/hooks/useRouteResolution.js` passed.
- `node --check src/lib/hooks/useRouteResolution.test.js` passed.
- `node --check src/lib/firebase/securityContract.test.js` passed.
- Full npm validation could not be completed in this container because dependency installation timed out before `node_modules` was fully created.

## ONBOARDING-POLISH-8 — onboarding route isolation and save diagnostics
**Date:** 2026-04-30  
**Type:** onboarding routing fix / Firestore diagnostic hardening

### Changed
- Routed authenticated users with incomplete onboarding to the dedicated `/onboarding` URL instead of allowing onboarding to render under `/today`.
- Kept onboarded users on normal app routes and redirects `/onboarding` back to the dashboard once onboarding is complete.
- Added safe, non-sensitive diagnostics around user-root Firestore bootstrap/profile/completion writes so the next failing browser run exposes auth uid, path uid, project id, document existence, payload keys, write scope, and error code/message.

### Why
- Onboarding was being shown as a render state inside the authenticated app shell while the browser URL had already moved to `/today`. The redesign flow needs onboarding to be a real route until completion.
- The clean Firestore database test removed the legacy malformed document theory. The remaining `save_user_profile` denial must now be diagnosed from the actual runtime auth/path/payload context rather than by further loosening rules.

### Scope
- Authenticated route resolution for incomplete onboarding users.
- Safe Firestore user-root diagnostics only.
- No onboarding redesign, macro calculation, dashboard, quick log, history, insights, projection, public page, billing, ads, analytics, or unrelated Firebase logic changed.

### Validation
- Static syntax was checked on touched files with bounded `node --check` where the container allowed it.
- Delivery archive integrity was verified with `unzip -t`.

## ONBOARDING-POLISH-7 — stale legacy uid onboarding save repair
**Date:** 2026-04-30  
**Type:** onboarding save fix / Firestore schema repair

### Changed
- Updated canonical `users/{uid}` writes so the persisted root `uid` is always rebuilt from the authenticated/path uid instead of preserving a stale legacy root `uid` value.
- Clamped canonical root `email`, `displayName`, and `photoURL` values to the same maximum lengths enforced by Firestore rules so malformed legacy text values are not preserved into onboarding saves.
- Relaxed only the legacy compatibility patch metadata check so owner-safe profile, active-target, and onboarding-completion patches are not blocked by an already-malformed root `uid` field that the patch is not changing.
- Added rules/client coverage for stale legacy root uid recovery.

### Why
- The remaining recommended-plan save failure can still happen before target saving: `save_user_profile` builds a rules-safe document, but if an existing legacy `users/{uid}` document contains a non-empty stale `uid` or over-limit root text field, the canonical write preserves that invalid value and strict rules reject the final document.
- The fallback patch was also still checking the final legacy `uid` value even though the patch did not change `uid`, so the fallback could not recover from that specific malformed legacy root.

### Scope
- User-root onboarding save contract only.
- Firestore compatibility rule metadata only.
- No onboarding visual redesign, macro calculation, dashboard, quick log, history, insights, projection, public page, billing, ads, analytics, or unrelated Firebase logic changed.

### Validation
- `node --check src/lib/firebase/securityContract.js` passed.
- `node --check src/lib/firebase/securityContract.test.js` passed.
- `node --check tests/firestore/firestore.rules.test.js` passed.
- `node -e "import('./src/lib/firebase/securityContract.js')"` passed.
- Full npm/browser validation could not be completed in this container because `npm ci` repeatedly failed at the container level before dependency installation.

## ONBOARDING-POLISH-6 — legacy-safe onboarding save fallback
**Date:** 2026-04-30  
**Type:** onboarding save fix / Firestore rules compatibility

### Changed
- Added narrow owner-only Firestore update validators for `profile`, `activeTarget`, and `onboardingCompleted` user-root patches.
- Kept the canonical full user-document write as the primary save path, then added a permission-denied-only fallback patch for legacy malformed `users/{uid}` documents.
- Added Firestore rules coverage for legacy malformed user documents so profile, active-target, and onboarding completion patches can proceed without allowing protected-field smuggling.
- Adjusted the onboarding ruler center marker so it ends at the ruler tick baseline instead of extending below it toward the numeric label area.

### Why
- The recommended-plan save path can still fail on existing legacy user-root documents because strict full-document validation is evaluated against the final `users/{uid}` shape. A malformed legacy root can cause the profile write to be denied, which makes the onboarding screen show `Profile could not be saved`.
- The fallback is intentionally narrow: it only runs after a permission-denied canonical write on an existing user document, and the rules only allow the specific owner-owned onboarding/profile/active-target fields needed by this flow.

### Scope
- Onboarding save compatibility for `users/{uid}` profile, active-target, and completion writes.
- Firestore rules and rules tests for the same compatibility path.
- Onboarding ruler center marker length only.
- No dashboard, quick log, history, insights, projection, public pages, billing, ads, analytics, domain calculations, macro recommendation logic, or onboarding visual redesign changes.

### Validation
- `npm ci --ignore-scripts --no-audit --no-fund` passed.
- `node --check src/lib/firebase/profileRepo.js` passed.
- `node --check src/lib/firebase/targetRepo.js` passed.
- `node --check tests/firestore/firestore.rules.test.js` passed.
- `node -e "import('./src/lib/firebase/securityContract.js')"` passed.
- `npx eslint src/lib/firebase/profileRepo.js src/lib/firebase/targetRepo.js tests/firestore/firestore.rules.test.js` passed.
- `VITE_FIREBASE_* dummy env npx vitest run src/features/profile/OnboardingFlowScreen.test.jsx src/stores/onboardingGate.integration.test.js --exclude tests/firestore/**` passed with 3 tests. Firebase Auth emitted an existing test-environment internal assertion warning, but the suite passed.
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `node ./scripts/check-style-ownership.mjs` passed as informational inventory.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.
- `VITE_FIREBASE_* dummy env npm run build` passed, including SEO prerender and validation.
- `npm run test:rules` could not run because the Firebase CLI is not installed in this container (`firebase: not found`).

## ONBOARDING-POLISH-5 — legacy user repair rule and onboarding save cleanup
**Date:** 2026-04-30  
**Type:** onboarding save fix / Firestore rules compatibility

### Changed
- Updated Firestore user update rules to allow a client-owned canonical user write to repair missing or invalid legacy `createdAt` metadata while still preserving valid existing `createdAt` timestamps.
- Hardened profile and active-target user-root writes so invalid/missing existing `createdAt` values are replaced with `serverTimestamp()` during the repair write.
- Suppressed the global loading overlay during incomplete onboarding so the onboarding saving screen is the only saving loader shown.
- Extended the onboarding ruler center marker further down to meet the ruler baseline more clearly.

### Why
- The save failure persisted because an existing malformed/legacy `users/{uid}` document can fail the strict update rule before the canonical user document can repair it. The old rule required `request.resource.data.createdAt == resource.data.createdAt`, which blocks repair when `resource.data.createdAt` is missing or not a timestamp.
- The onboarding saving screen should not visually stack with the global feedback loader.

### Scope
- Firestore user update rule compatibility for legacy user document repair.
- Firebase profile/target write helpers.
- Authenticated app feedback-layer loading suppression during onboarding.
- Onboarding ruler center marker length only.
- No dashboard, quick log, history, insights, projection, public pages, billing, ads, analytics, domain calculations, or macro recommendation logic changed.

### Validation
- Source-level review completed for touched Firestore rule and onboarding/Firebase write files.
- `firestore.rules` now keeps valid `createdAt` immutable but allows repair when the existing user document has missing/non-timestamp `createdAt`.

## ONBOARDING-POLISH-4 — save transition and Firestore canonical user writes
**Date:** 2026-04-29  
**Type:** onboarding fix / Firestore rules compatibility

### Changed
- Extended the onboarding ruler center marker so it reaches the ruler baseline without touching the numeric value.
- Added an internal `savingPlan` onboarding step so recommended-plan saving uses the onboarding loader screen instead of the global feedback loader overlay.
- On save success, the flow advances to the welcome page; on save failure, the flow returns to the recommended-plan page with error feedback.
- Changed profile, onboarding completion, and active-target projection writes to write canonical rules-safe user documents instead of relying on partial merge patches.
- Canonical user writes preserve allowed root data, sanitize preferences/auto-log, preserve `createdAt` on updates, and remove legacy/protected root fields from the client write shape.

### Why
- The strict Firestore rules validate the final root `users/{uid}` document on every create/update. Partial merge patches can still fail when the existing user document is missing required root fields or contains legacy disallowed fields.
- The previous save loader also stacked the global feedback loader on top of the onboarding saving screen.

### Scope
- Onboarding save transition and Firebase user/target write contracts only.
- No dashboard, quick log, history, insights, projection, public pages, billing, ads, analytics, Firebase rules, or domain calculation changes.

### Validation
- `node -e "import('./src/lib/firebase/securityContract.js')"` passed.
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `node ./scripts/check-style-ownership.mjs` passed.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.
- Full lint/test/build could not run because repo dependencies are not installed in this container.

## ONBOARDING-POLISH-3 — recommended save rule fix and centralized accent token
**Date:** 2026-04-30  
**Type:** onboarding bug fix / token cleanup

### Changed
- Fixed the recommended-plan save path by adding the required root user schema metadata to the active-target projection patch written during target save.
- Updated the dynamic default birthday to `15 Jun` of `currentYear - 26`, so the date reel starts with a visually centered, age-realistic default without hardcoding a static year.
- Kept the centered ruler's major label visible when the selected marker lands exactly on the same value.
- Earlier package centralized the onboarding green accent locally; this has now been superseded by universal `--color-brand-accent` ownership.

### Why
- Firestore rules validate the nested `activeTarget` schema and the root user document schema during user document writes. The active-target patch needs root schema metadata as part of the same merge so the write remains compliant with the strict user document contract.
- Product-owner validation confirmed the onboarding visual system is close; the remaining work was a save-path bug and a maintainable accent-token cleanup.

### Scope
- Onboarding runtime defaults and ruler presentation.
- Firebase client security-contract payload construction for active-target projection writes.
- Global token mapping for the onboarding accent color.
- Documentation/status updates.
- No dashboard, quick log, history, insights, projection, public pages, billing, ads, auth, analytics, Firebase rules, stores, or domain calculation changes.

### Validation
- `npx eslint` passed for touched JS files.
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `node ./scripts/check-style-ownership.mjs` passed as informational inventory.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.
- Targeted `OnboardingFlowScreen.test.jsx` passed with dummy Firebase env values.
- `npm run build` passed with dummy Firebase env values.

## ONBOARDING-POLISH-2 — birthday, ruler label, goal inference, and save recovery
**Date:** 2026-04-29  
**Type:** onboarding polish / bug fix

### Changed
- Updated the dynamic default birthday to use `15 Jun` of `currentYear - 26`, keeping the birthday reel visually centered while avoiding hardcoded years.
- Kept ruler value labels visible when the selected center marker lands exactly on a major tick label.
- Added intelligent goal inference from current weight versus target weight:
  - target lower than current = lose weight
  - target higher than current = gain weight
  - near-equal target = maintain weight
- Made onboarding profile bootstrap non-blocking when the user document already exists and Firestore rejects a duplicate bootstrap write; the normal profile/target save remains the source of truth.
- Removed `preventDefault()` from the birthday reel wheel handler to avoid passive-listener console errors.

### Why
- User validation showed the birthday reel was visually close but should default to a more centered aesthetic date.
- The center ruler marker was hiding the label when the selected value matched a major tick.
- The goal step should feel smarter by reflecting the current/target weight relationship.
- Step 9 could fail before reaching the welcome page due to a nonessential bootstrap write error.

### Scope
- Onboarding flow/runtime only.
- No dashboard, quick log, history, insights, projection, public pages, billing, ads, auth, analytics, Firebase rules, stores, or domain calculation changes.

### Validation
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `node ./scripts/check-style-ownership.mjs` passed.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.
- Full npm lint/test/build was not run in this container because local dependencies are not installed.

This root changelog tracks current cleanup and redesign-reset work after the documentation reset. Historical implementation history may still exist under `CHANGELOG.md` until it is reviewed and migrated or archived.

## ONBOARDING-SIMPLE-2 — fixed shell and final onboarding polish
**Date:** 2026-04-30  
**Type:** onboarding UX polish / responsive shell refinement

### Changed
- Converted onboarding to a fixed top navigation + scrollable middle content + fixed bottom CTA shell.
- Added a down-arrow scroll hint that appears only when the middle content has hidden content below and disappears when the content bottom is reached.
- Reduced vertical gap between the top progress navigation and the question block.
- Added dynamic default birthday handling: June 15 of current year minus 26 years.
- Updated height/weight unit active state to use a filled green pill instead of a green outline inside the unit toggle.
- Changed the recommended-plan CTA label from `Use recommended` to `Continue`.
- Preserved ruler labels and existing ruler behavior.
- Updated recommended-plan macro icons to use the existing app macro color roles: `--macro-kcal`, `--macro-protein`, `--macro-carbs`, and `--macro-fat`.

### Why
- Product-owner review confirmed the simplified onboarding direction is now close to approved; this package addresses final spacing, scrolling, default birthday, unit-toggle, CTA-label, and macro-color consistency issues.

### Scope
- Onboarding layout, onboarding shared styles, onboarding defaults, recommended-plan presentation, and current-state docs only.
- No dashboard, quick log, history, insights, projection, public pages, billing, auth, ads, analytics, Firebase schema/rules, or domain calculation changes.

### Validation
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `node ./scripts/check-style-ownership.mjs` passed as informational inventory.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.
- Full npm lint/test/build could not be run in this container because local dependency installation failed.

## ONBOARDING-SIMPLE-1 — Lucide-only simplified onboarding correction
**Date:** 2026-04-30  
**Type:** onboarding UX simplification / recovery

### Changed
- Replaced the active onboarding icon strategy with Lucide React icons only; no generated SVG/PNG/WebP onboarding icon assets are used by the active onboarding screens.
- Kept gender simple with plain `Mars` and `Venus` icons and gave each goal/activity/recommendation item a distinct Lucide icon and meaning color.
- Simplified selected/focused states to a plain green line treatment with no glow/shadow and no green-filled selection state.
- Reworked the birthday reel presentation to remove borders, make the selected value largest, and fade top/bottom values more strongly.
- Added `cm` / `ft` height unit support in onboarding while continuing to persist height as centimeters.
- Corrected ruler density/orientation for height and weight, including kg/lb visual scale consistency.
- Removed the active manual-target decision path from onboarding; the recommended page now explains that targets can be edited later in Profile.

### Why
- The previous onboarding recovery still drifted from the reference and introduced visual clutter through poor generated assets, boxed icon imagery, and overly noisy selected states.
- The product direction is now a simpler, faster onboarding using the existing Lucide icon stack until final custom icon assets are available.

### Scope
- Onboarding flow, onboarding components, onboarding shared styles, and onboarding current-state documentation only.
- No dashboard, quick log, history, insights, projection, public pages, billing, auth, ads, analytics, Firebase schema/rules, or domain calculation changes.

### Validation
- `./node_modules/.bin/eslint` passed for touched onboarding files.
- `node ./scripts/check-generated-artifacts.mjs` passed after removing local build output.
- `node ./scripts/check-style-ownership.mjs` passed as informational inventory.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.
- `npm run build` passed with dummy Firebase env values.
- Targeted `OnboardingFlowScreen.test.jsx` passed with dummy Firebase env values.
- Full `npm run test -- --run` was attempted with dummy Firebase env values but timed out in this container before completing.

## ONBOARDING-RECOVERY-1 — onboarding flow recovery and icon optimization
**Date:** 2026-04-29  
**Type:** app fix / onboarding recovery

### Changed
- Recovered the reference-led onboarding flow and restored the intended 10-step shared journey plus recommended/manual plan endings.
- Restored default onboarding values through `applyOnboardingDefaults(...)` and bumped onboarding draft storage version so stale broken drafts no longer wipe the default ruler values.
- Reworked the birthday picker into a larger reel-style selector with keyboard, wheel, and touch support to fix the broken/clipped birthday experience.
- Corrected weight ruler configuration so kg and lb keep a consistent ruler density rather than visually drifting when the unit changes.
- Replaced onboarding choice icons with the user-supplied icon set and optimized them into lightweight `.webp` assets for production-friendly delivery.
- Updated BMR/TDEE onboarding cards to use the supplied BMR/TDEE icon assets.

### Why
- The prior recovery package regressed onboarding behavior:
  - birthday selection was still visually broken
  - height/current/target ruler defaults were not consistently preserved
  - weight ruler scaling drifted when switching between kg and lb
  - onboarding icons were not grounded on the supplied asset pack

### Scope
- `src/features/profile/OnboardingFlowScreen.jsx`
- `src/features/profile/onboarding/**`
- `public/assets/onboarding/icons/*`
- documentation updates reflecting the recovery work

### Validation
- Code-level recovery package prepared from the latest uploaded repo baseline.
- Visual fixes were applied directly to onboarding picker, onboarding defaults, and weight ruler configuration.
- Package includes optimized onboarding icon assets for direct replacement in the repo.

## DOC-CLEAN-5 — documentation path/status cleanup
**Date:** 2026-04-29  
**Type:** documentation / repository cleanup

### Changed
- Updated root and docs references that still pointed to the retired `src/docs/` location.
- Updated readiness/current-state status to reflect that generated-artifact validation now passes in the uploaded cleanup repo.
- Recorded that no additional files were deleted in this package.

### Why
- The repo has moved to root `docs/`, so stale `src/docs/` references made the current-state docs misleading.
- Cleanup should keep the docs aligned with the actual repo before the redesign work begins.

### Scope
- Documentation only.
- No app source, UI behavior, routing, store, Firebase, auth, billing, analytics, auto-log, projection, dashboard, or business logic changed.

### Validation
- `node ./scripts/check-generated-artifacts.mjs` passed.
- `node ./scripts/check-style-ownership.mjs` passed.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.

## DOC-CLEAN-4 — current-state source-of-truth docs
**Date:** 2026-04-29
**Type:** documentation / repository cleanup

### Changed
- Added root `README.md` as the current documentation entry point.
- Added `docs/current-state/fitmacros_current_state_audit.md`.
- Added `docs/current-state/fitmacros_project_status.md`.
- Added root `docs/readiness/fitmacros_audit_checklist_v2.md` so readiness status is no longer dependent on `src/docs`.
- Updated `DELETIONS.md` with a DOC-CLEAN-4 no-deletion status entry.

### Why
- The repo needs one current source of truth before more dead docs/files are deleted.
- The previous documentation was split between root files, `src/docs`, phase prompts, old audits, readiness ledgers, and package-specific cleanup notes.
- UI redesign should begin only after the current product behavior, cleanup status, and do-not-touch areas are documented.

### Scope
- Documentation only.
- No app source, UI behavior, routing, store, Firebase, auth, billing, analytics, auto-log, projection, dashboard, or business logic changed.

### Validation
- `node ./scripts/check-style-ownership.mjs` passed.
- `node ./scripts/check-typography-guardrails.mjs` passed.
- `node ./scripts/check-typography-contrast.mjs` passed.
- `node ./scripts/check-generated-artifacts.mjs` currently fails on the uploaded baseline because `dist/` is present and should be deleted in a cleanup package.

## TODAY-REFINE-3 — guidance/header and meal-card polish
**Date:** 2026-05-05
**Type:** ui refinement / today screen

### Changed
- Replaced the Today guidance kicker with the real tone/status label such as `On track`.
- Replaced the circular guidance expand icon with `See more...` / `See less...` text action.
- Upper-left aligned the guidance icon and removed the positive-state border treatment.
- Removed Today `Logged foods`, item-count, sort, and hide controls so the meal stack begins directly under the ad slot.
- Replaced meal-card add buttons with per-card collapse/expand toggles.
- Kept Today meal entries sorted newest-first only.
- Removed repeated category/serving text from Today grouped food rows.
- Expanded Today meal-entry usable row width and increased row surface contrast.
- Unified Today card corner radius through `--today-card-radius` across hero, guidance, and meal cards.
- Applied separate meal icon color tokens so meal-category icons no longer reuse calorie/macro colors.

### Why
- The previous Today pass still carried leftover generic log controls and guidance header affordances that made the screen feel less polished than the approved direction.
- Meal rows also wasted horizontal space due to leftover indentation and repeated metadata.

### Scope
- Today screen presentation only.
- No auth, loaders, routing, onboarding, billing, Firebase, ads, analytics, public pages, or nutrition business logic changed.

## TODAY-REFINE-4 — guidance toggle, row dividers, and shared icon hover polish
**Date:** 2026-05-05
**Type:** ui refinement / today screen / shared control polish

### Changed
- Swapped the Today guidance text affordance back to the shared chevron icon button and kept it aligned in the upper-right like the meal cards.
- Reworked the guidance header layout so the summary line uses the available horizontal space more naturally.
- Removed the boxed Today meal-entry row surface and changed grouped rows to a divider-based presentation.
- Added a full divider below each meal-card header and indented dividers between food entries.
- Tuned shared icon-button hover and pressed backgrounds to be more visible inside cards while still working on darker surrounding surfaces.

### Why
- The prior text toggle solved the earlier request but introduced an awkward guidance header composition.
- The previous meal-entry row surface was still too subtle and boxy.
- Shared icon-button hover state needed stronger contrast in card contexts.

### Scope
- Today screen presentation and shared icon-button hover state only.
- No auth, onboarding, loader, Firebase, billing, ads, analytics, routing, or nutrition business logic changed.

## TODAY-REFINE-5 — alignment, borderless status pills, and light nav contrast
**Date:** 2026-05-05
**Type:** ui refinement / today screen / shared nav polish

### Changed
- Aligned all food-entry rows in each meal card by removing the left offset from later entries.
- Kept inset dividers between food entries using a pseudo-element instead of shifting row content.
- Reworked the Today guidance header so the title and description align with the food-entry content rhythm.
- Kept the guidance chevron control in the upper-right, matching the meal-card collapse control.
- Removed borders from all Today guidance status pills, including `On Track`, `Over`, `Open`, `Closed`, and fallback/neutral states.
- Increased light-mode bottom nav surface and border contrast while preserving the darker translucent treatment in dark mode.

### Why
- The previous divider treatment visually shifted every food entry after the first one.
- Guidance content still felt too offset compared with the meal-entry rows.
- Status pills should read as soft filled states, not bordered chips.
- The floating bottom nav was readable in dark mode but too faded in light mode.

### Scope
- Today screen presentation and bottom-nav light/dark surface tuning only.
- No auth, onboarding, loader, Firebase, billing, ads, analytics, routing, logging, grouping, calorie, or macro business logic changed.

## TODAY-REFINE-6 — guidance de-duplication, row background return, and optional icon borders
**Date:** 2026-05-05
**Type:** ui refinement / today screen / shared component

### Changed
- Removed the duplicated first guidance description from the expanded guidance body.
- Guidance only expands when additional detail lines actually exist.
- Restored darker boxed backgrounds for Today food-entry rows to improve spacing and readability.
- Replaced the divider-only meal-entry treatment with spaced background rows inside each meal card.
- Added optional border support to the shared `IconButton` / `AsyncIconActionButton` path.
- Enabled the optional accent-colored border for Today food-entry action buttons.

### Why
- The expanded guidance body was repeating the summary line already shown in the header.
- Divider-only meal rows felt too compressed visually.
- Food-entry action icons needed a reusable shared way to opt into visible bordered treatment.

### Scope
- Today screen presentation and shared icon-button primitive only.
- No auth, onboarding, routing, loaders, Firebase, billing, ads, analytics, or nutrition business logic changed.

## TODAY-REFINE-7 — food-row spacing and border-only action accent
**Date:** 2026-05-05
**Type:** ui refinement / today screen

### Changed
- Darkened Today food-entry row surfaces and removed their borders.
- Increased spacing around and between meal-category food rows.
- Slightly increased spacing between Today follow-up sections and meal cards.
- Kept the food-entry action button accent treatment on the optional border only; the icon remains neutral.

### Why
- The restored row backgrounds were too light and bordered, making the meal-card area feel cramped.
- The action button accent should indicate affordance through the border without turning the icon into another accent element.

### Scope
- Today screen presentation only.
- No auth, onboarding, loader, Firebase, billing, ads, analytics, routing, or nutrition business logic changed.

## TODAY-REFINE-8 — guidance hierarchy and food-row radius alignment
**Date:** 2026-05-05
**Type:** ui refinement / today screen

### Changed
- Moved the guidance title directly under the status row so it reads as the title for the current guidance state.
- Added a borderless guidance item-count pill beside the status label, matching the meal-card count pill treatment.
- Kept expanded guidance detail de-duplicated so the first summary does not repeat.
- Aligned Today food-entry row radius with the Today card radius token so nested food rows no longer look sharper than the parent cards.

### Why
- Guidance hierarchy needed to read top-down from status to title to description.
- Food-entry cards visually used a sharper radius than the Today card system.

### Scope
- Today guidance and Today food-entry presentation only.
- No auth, onboarding, loader, routing, Firebase, billing, ads, analytics, or nutrition business logic changed.

## TODAY-REFINE-9 — icon sizing, collapsed guidance, and bottom-nav glass polish
**Date:** 2026-05-05
**Type:** ui refinement / today screen / shared nav polish

### Changed
- Confirmed the shared compact icon-button sizing is standardized at 38x38 with an 18px icon baseline.
- Kept collapsed Today guidance focused on status/count plus title only; the description is shown only in expanded detail content.
- Expanded guidance detail rows now use the card width more fully instead of staying offset under the icon column.
- Increased light-mode bottom-nav glass effect with more translucent surface, stronger blur/saturation, subtle inset highlight, and a clearer floating shadow.
- Preserved the existing dark-mode bottom-nav treatment.

### Why
- Icon buttons needed consistent touch targets without making the UI look oversized.
- Collapsed guidance should stay concise while expanded guidance should use the available horizontal space.
- Light-mode bottom nav felt faded instead of glassy.

### Scope
- Today guidance presentation, shared bottom-nav styling, and docs only.
- No auth, onboarding, routing, loaders, Firebase, billing, ads, analytics, or nutrition business logic changed.

## TODAY-REFINE-10 — icon sizing, guidance collapse, and light glass nav polish
**Date:** 2026-05-05
**Type:** ui refinement / shared controls / today screen

### Changed
- Kept shared icon buttons on the 38x38 touch target with an 18px Lucide icon baseline.
- Normalized Today meal action controls to the same shared 38x38 button sizing.
- Removed the first guidance description from the expanded guidance body so it no longer repeats.
- Collapsed guidance remains status/count plus title only.
- Strengthened light-mode bottom-nav glass with stronger translucency, blur, inset highlight, and shadow.
- Strengthened light-mode bottom-nav active accent by using the stronger accent token, while preserving the dark-mode active accent.

### Why
- Local button overrides made the controls feel inconsistent even though they were using Lucide icons.
- The light theme needed a stronger glass surface and a less faded active accent.

### Scope
- Today guidance, Today meal action sizing, shared bottom-nav styling, and light-theme active nav token only.
- No auth, onboarding, loader, Firebase, billing, ads, analytics, routing, or nutrition business logic changed.

## TODAY-REFINE-11 — bottom nav accent-fill experiment
**Date:** 2026-05-06
**Type:** ui refinement / bottom navigation

### Changed
- Restored the floating bottom nav shell to a neutral translucent glass surface without accent-tinted glow.
- Changed the active bottom-nav item from accent-colored icon/text to an accent-filled active pill.
- Active bottom-nav icon and label now use the accent contrast color instead of the accent color itself.

### Why
- Coloring only the active icon/text made the light theme feel faded and pulled the overall theme green again.
- The nav container should stay neutral/glassy while the selected item carries the functional accent state.

### Scope
- Bottom navigation styling only.
- No routing, auth, onboarding, Firebase, billing, analytics, ads, or dashboard logic changed.

## BOTTOM-NAV-REVERT-1 — revert active-pill and greenish glass experiment
**Date:** 2026-05-05
**Type:** ui revert / bottom navigation

### Changed
- Reverted the bottom navigation to the neutral pre-greenish glass treatment.
- Removed the accent-filled active item experiment.
- Restored active nav icon/text color behavior using the existing bottom-nav tokens.

### Why
- The accent-filled active item and tinted light-mode glass treatment did not fit the approved neutral foundation.
- The bottom nav should remain neutral while a better light-mode active-state color pairing is evaluated separately.

### Scope
- Bottom navigation CSS only.
- No routing, auth, onboarding, loaders, Firebase, billing, ads, analytics, or Today business logic changed.

## TODAY-LIGHT-THEME-1 — neutral light foundation and bottom-nav active clarity
**Date:** 2026-05-06
**Type:** theme refinement / bottom navigation / today presentation

### Changed
- Kept `--color-brand-accent` unchanged across light and dark themes.
- Shifted the light theme foundation from pure white to a slightly warmer neutral off-white.
- Added dedicated bottom-nav tokens for neutral glass surface, border, shadow, hover surface, inactive state, active state, and active indicator.
- Updated the bottom nav so the shell remains neutral glass and only the active icon/indicator uses the accent.
- Updated the active bottom-nav label to use strong neutral text in light mode instead of green text.
- Added a small active accent indicator and slightly stronger active icon stroke for clearer light-mode emphasis.
- Added a dedicated Today food-entry surface token so light rows have stronger neutral contrast without changing the accent color.

### Why
- The accent color looked faded in light mode because the surrounding light theme was too pure-white and low-depth.
- Changing the accent color would create a different theme, so the fix belongs in neutral surfaces, contrast, weight, and active-state composition.

### Scope
- Theme tokens, bottom-nav styling, and Today food-entry row surface only.
- No auth, onboarding, routing, loader, Firebase, billing, ads, analytics, or nutrition business logic changed.

## TODAY-REFINE-12 — neutral glass nav and guidance count correction
**Date:** 2026-05-06
**Type:** ui refinement / today screen

### Changed
- Removed the active bottom-nav dot indicator so selected nav items no longer add an extra dot.
- Removed the active bottom-nav icon glow/filter that made the selected item look blurry.
- Made the bottom-nav shell more transparent while preserving neutral blur/glass behavior and keeping the brand accent unchanged.
- Updated Today guidance count to reflect only the expanded detail rows that are actually shown, instead of counting the hidden summary/title item.
- Hid the guidance count pill when there are no expanded detail rows.

### Why
- The active indicator and glow made the bottom nav look blurry and visually noisy.
- The nav shell still felt too solid for the intended glass treatment.
- Guidance displayed a count that did not match the visible expanded details after the summary item was hidden from the expanded body.

### Scope
- Today guidance and bottom-nav presentation only.
- No auth, onboarding, routing, loaders, Firebase, billing, ads, analytics, or nutrition business logic changed.
## Quick Log shared card migration — 2026-05-08

- Extracted the Today meal-category card shell into a reusable `LogSectionCard` shared UI primitive.
- Migrated Today meal-category cards to use the shared section-card shell while preserving the approved visual layout and existing food-entry/delete behavior.
- Migrated Quick Log Recent and Templates sections to the same shared section-card shell and added visible future-ready Favorites and System sections without adding fake data or business logic.
- Extracted Onboarding choice cards into a reusable `ChoiceCard` primitive while preserving the existing onboarding visual design.
- No store, domain, Firebase, auth, Today engine, Recharts, or onboarding flow behavior was changed.

## SHARED-UI-HARDENING-29 — completed-screen shared UI cleanup
**Date:** 2026-05-26
**Type:** shared UI hardening / cleanup / no-redesign refactor

### Changed
- Hardened `OverviewSection` so overview cards own their dropdown behavior and overview mini-card icons use the shared accent default instead of screen-level data colors.
- Removed Meals and History `Avg Calories` icon color overrides.
- Extracted chart footer mini-label cards into shared `ChartMetricFooter`.
- Centralized common chart axis/tick/grid/cursor config in shared chart metric config.
- Removed Insights chart header status pills while preserving footer mini-label cards.
- Extracted repeated count pills into shared `CountPill` and wired the main completed-screen usages.
- Extracted composer/editor/settings section-card styling into shared `ComposerSectionCard`.
- Extracted profile form subsection cards into shared `FormSubsectionCard`.
- Extracted simulator summary stat cards into shared `SummaryStatCard`.
- Fixed More > Accent so the accent list keeps fixed order while opening the local accent strip to the selected 3-color window.
- Deleted stale CSS modules that had no active imports after the shared UI migrations.

### Why
- Completed screens were visually approved, but some repeated UI primitives still lived inside feature files or exposed screen-specific styling escape hatches.
- The Meals/History Avg Calories color bug proved overview icon color needed to be enforced by shared UI rather than screen config.

### Scope
- Shared UI ownership and cleanup only.
- No nutrition math, auth, onboarding flow, Firebase, billing, ads, analytics, routing, or save behavior changed.
- No intentional approved-UI appearance changes except the requested overview accent-icon correction.

## SHARED-UI-HARDENING-30 — overview accent and chart grid correction
**Date:** 2026-05-26
**Type:** shared UI hardening / visual correctness fix

### Changed
- Fixed shared `OverviewSection` mini-card CSS so overview item icons use the current accent color instead of muted/data colors.
- Added shared chart horizontal guide-line rendering so each visible y-axis tick has a matching chart line.
- Replaced loose Recharts `tickCount` behavior with shared explicit four-point y-axis ticks for Calorie Trend and Macro Trend.
- Applied the same four-point percent tick/grid standard to Macro Adherence and Consistency & Adherence.

### Why
- The approved overview pattern requires mini-card icons to follow the accent color from shared UI, not feature-local metric colors.
- The chart axis labels had four levels in some cases, but the grid lines were not reliably matching those levels across chart types.

### Scope
- Shared overview icon color and shared chart axis/grid presentation only.
- No nutrition math, auth, onboarding flow, Firebase, billing, ads, analytics, routing, or save behavior changed.

## SHARED-UI-HARDENING-31 — chart axis tick/grid enforcement
**Date:** 2026-05-26
**Type:** shared UI hardening / chart correctness fix

### Changed
- Forced all shared completed-screen chart y-axes to render every tick from the shared four-point tick list.
- Updated Insights percent charts to use the shared chart-axis tick renderer instead of a local custom tick component.
- Updated shared chart guide-line rendering so the 0 baseline is included from the same tick list as the y-axis labels.

### Why
- Recharts was still allowed to hide some y-axis labels even when the tick list contained four values.
- The previous guide-line helper skipped 0, so trend charts did not display a line for the baseline even though 0 was part of the shared axis list.

### Scope
- Chart axis and guide-line presentation only.
- No chart data logic, nutrition math, auth, onboarding flow, Firebase, billing, ads, analytics, routing, or save behavior changed.

## FOOD-ROW-VISUAL-01 — shared food-row icon display
**Date:** 2026-05-26
**Type:** shared UI enhancement

### Changed
- Added the existing shared `FoodIconBadge` into `FoodEntryRow` so logged foods and saved templates show their food icon directly in the row.
- Kept the icon implementation inside the shared row component so Today, History, Quick Log, and Meals inherit the same presentation without screen-specific row markup.

### Why
- Food rows already carried `foodIconId` for details and composers, but the primary row list did not display it. Showing the icon improves scanability and visual appeal while preserving the shared food-row source of truth.

### Scope
- Shared `FoodEntryRow` presentation only.
- No logging, template, nutrition, auth, Firebase, billing, ads, analytics, routing, or save behavior changed.

## FOOD-ROW-VISUAL-02 — bare food-row icon and stable name interaction
**Date:** 2026-05-26
**Type:** shared UI correction

### Changed
- Updated the shared `FoodEntryRow` icon presentation to use the bare `FoodIconBadge` variant, removing the icon card surface, border, and background from row icons.
- Disabled the global button press transform/filter on the food-name trigger used for details and drag-to-reveal behavior.

### Why
- Food-row icons should sit directly on the row surface and inherit the row background rather than introducing a nested card treatment.
- Press feedback on the food-name trigger caused visible layout shifting while opening details or dragging long names.

### Scope
- Shared `FoodEntryRow` presentation and interaction stability only.
- No screen-specific row configuration, logging, template, nutrition, auth, Firebase, billing, ads, analytics, routing, or save behavior changed.

## FOOD-ROW-VISUAL-03 — muted fallback food-row category icons
**Date:** 2026-05-26
**Type:** shared UI correction

### Changed
- Kept selected food icons visible in the shared food row.
- Rendered fallback meal/category icons muted when no custom food icon was selected.

### Why
- A fallback Breakfast/Lunch/Dinner/Snack icon should read as a neutral placeholder, not as an intentionally chosen food icon.

### Scope
- Shared `FoodEntryRow` / `FoodIconBadge` presentation only.
- No logging, template, nutrition, auth, Firebase, billing, ads, analytics, routing, or save behavior changed.

## INSIGHTS-CHARTS-01 — macro split and intake trend model
**Date:** 2026-05-26
**Type:** brain/view-model + shared chart UI enhancement

### Changed
- Renamed the existing stacked macro contribution chart to `Macro Split Trend`.
- Changed its footer from latest-day split to brain-computed average macro split across logged days in the selected range.
- Added `Macro Intake Trend` after Calorie Trend, showing protein/carbs/fat grams with three dashed target lines.
- Added a final empty placeholder chart after Consistency & Adherence for the future Insights metric.
- Moved Insights trend chart calculations into the engine/view-model boundary so screen components render prepared chart models instead of computing macro averages/splits locally.
- Kept the shared chart card, chart footer, axis/grid, tooltip, and title icon standards for the new chart sequence.

### Why
- The old `Macro Trend` chart mixed stacked calorie contribution with latest-day percentage footer values, which made the card confusing.
- Macro gram intake versus macro calorie split are separate questions and now have separate chart cards.

### Scope
- Insights trend chart model and shared chart rendering only.
- No food logging, target save behavior, auth, Firebase, billing, ads, analytics, routing, or onboarding flow changed.

### PROFILE-DESIGN-11
- Centered the profile photo action menu directly below the avatar trigger instead of using right-aligned menu placement.
- Standardized shared disabled/read-only input styling so Profile BMR/TDEE fields match the disabled auto-log date field treatment.


## SIMULATOR-DESIGN-06 — composer-style configuration section correction
**Date:** 2026-05-31
**Type:** simulator UI correction

### Changed
- Tightened Simulator Configuration subsection hierarchy so Profile, Targets, and Influences read as nested dropdown sections instead of full top-level cards.
- Matched Simulator field labels to the meal composer/Profile field labeling treatment: smaller muted labels, no uppercase transform, and consistent field-to-label spacing.
- Added proper inner body padding and divider treatment to nested Configuration subsections so fields no longer sit against card edges.
- Preserved the required 2-field larger viewport / 1-field smaller viewport grid.

### Why
- The previous Simulator Configuration pass still looked visually different from completed screens and the meal composer, with overly heavy nested section headers and cramped field spacing.

### Scope
- Simulator Configuration and shared compact `LogSectionCard` / shared field-card presentation only.
- No projection math, chart data, report content, auth, Firebase, Profile behavior, food logging, billing, ads, analytics, routing, or persistence behavior changed.

## SIMULATOR-DESIGN-07 — chart and configuration control alignment
**Date:** 2026-05-31
**Type:** simulator UI correction

### Changed
- Renamed the Simulator chart card title from `Projected path` to `Projection`.
- Removed the accent-only color override from the detailed-report icon so it follows the shared `IconButton` color/hover behavior.
- Increased the projection chart drawing height and reduced line stroke widths so the chart uses its card space better without heavy lines.
- Centered the chart legend and changed legend pills to solid color backgrounds.
- Moved Targets Grams / Split % controls into the Targets section body with equal-width two-column buttons and CTA styling for the active option.
- Replaced the Week / Date tabs and Profile / Adaptive action row with equal-width two-column buttons inside Influences.
- Wrapped Influences From / To date fields in the same shared field-card label pattern as the other Configuration fields.
- Removed disabled native date ghost text from shared formatted date fields.
- Ensured Simulator field-card controls suppress the generic focus shadow so active inputs match composer-style control behavior.

### Why
- The chart, report icon, mode controls, date labels, and active field state were still visually drifting from completed screens and composer behavior.

### Scope
- Simulator chart/configuration presentation and shared chart/form helper behavior only.
- No projection math, Firebase/auth, Profile behavior, food logging, billing, ads, analytics, routing, or persistence behavior changed.

## SIMULATOR-DESIGN-08 — dynamic projection axis and section descriptions
**Date:** 2026-05-31
**Type:** simulator UI correction

### Changed
- Made the Projection chart x-axis switch automatically between week labels and date labels based on the selected Week / Date planning mode.
- Kept x-axis tick grouping sparse so longer horizons and mobile widths do not crowd labels.
- Made the Influences From date editable with a minimum of today and a maximum of the selected To date.
- Guarded the To date so it cannot move before the selected From date.
- Added short helper descriptions to Configuration, Profile, Targets, and Influences.
- Kept the detailed report icon on shared icon-button behavior with accent outline only during hover/press states.

### Why
- The Simulator chart should reflect the selected planning mode, and the date range controls should remain editable while still respecting valid date ordering.
- Configuration sections needed brief context without adding heavy explanatory copy.

### Scope
- Simulator chart axis, date-control validation, and section copy only.
- No projection math, report calculations, Firebase/auth, Profile behavior, food logging, billing, ads, analytics, routing, or persistence behavior changed.

## SIMULATOR-DESIGN-10 — mobile chart spacing and food detail containment
**Date:** 2026-05-31
**Type:** simulator UI correction / shared popup hardening

### Changed
- Moved Projection context values out of the chart title helper line and into three compact mini cards below the chart legend.
- Tightened the mobile Projection chart height, chart/card gaps, legend spacing, and footer spacing so the plot, legend, context cards, and Start/Projected/Target footer no longer compete for the same vertical space.
- Reduced Projection chart line thickness again for a lighter mobile chart presentation.
- Kept the detailed-report icon on the shared `IconButton` path with a fixed button/icon size so it does not shrink on mobile.
- Added viewport-aware max-height and internal scrolling to the shared food detail popup so the details panel stays contained inside the available viewport space above the bottom navigation.

### Why
- The previous mobile Projection chart still had poor spacing: the helper text crowded the header, the legend sat too close to the x-axis, and the footer felt compressed.
- Shared food details could exceed the usable viewport area on constrained screens instead of containing its content cleanly.

### Scope
- Simulator Projection chart presentation and shared food detail popup containment only.
- No projection math, report calculations, configuration behavior, Firebase/auth, Profile behavior, food logging logic, billing, ads, analytics, routing, or persistence behavior changed.

## SIMULATOR-DESIGN-12 — projection axis density and report quality pass
**Date:** 2026-05-31
**Type:** simulator chart/report polish

### Changed
- Increased Projection chart x-axis density so compact/mobile chart labels target at least seven ticks when the horizon allows it, while larger viewports can show more.
- Slightly widened the chart y-axis space so mobile axis labels are less likely to clip at the card edge.
- Added a Methodology section to the detailed Projection report explaining the starting point, energy model, execution inputs, scenario bands, and macro support behind the projection.
- Added the same methodology content to the printable/PDF report output.
- Softened the detailed report header copy so the report reads less like a raw technical dump and more like a user-facing explanation.

### Why
- The previous x-axis grouping was too aggressive on mobile/date mode and made the chart feel under-labelled.
- The detailed report needed to explain how the projection was produced, including basic parameters and assumptions, instead of only listing outputs.

### Scope
- Simulator chart axis display and Projection report presentation only.
- No projection formulas, scenario calculations, report export mechanics, Firebase/auth, Profile behavior, food logging, billing, ads, analytics, routing, or persistence behavior changed.

## SIMULATOR-DESIGN-15 — report sheet margins, PDF chart, and web accent selection fix
**Date:** 2026-06-01
**Type:** simulator report polish / settings interaction fix

### Changed
- Added side and bottom breathing room to the Projection report sheet so it no longer sits flush against the viewport edge on mobile.
- Added the Projection chart, legend, and summary metric cards to the printable/PDF report output.
- Kept the report sheet dismissible by drag, backdrop, and Escape while preserving the icon-only PDF action.
- Fixed web/desktop accent color selection by preventing the accent rail drag handler from capturing mouse clicks. Touch/pen drag scrolling remains available.

### Why
- The Projection report should visually align with the composer-style sheet spacing while still keeping its simplified report-only header/body.
- The exported PDF should include the same Projection chart context users see in the app.
- Accent color buttons on web should behave like normal clickable settings controls instead of being intercepted by the horizontal drag handler.

### Scope
- Projection report sheet spacing, printable/PDF report content, and More overlay accent-control interaction only.
- No projection formulas, simulator configuration behavior, food logging, Firebase/auth, Profile behavior, billing, ads, analytics, routing, or persistence behavior changed.

## SIMULATOR-DESIGN-16 — simulator simplification and accent rail correction
**Date:** 2026-06-01
**Type:** simulator cleanup / settings interaction fix

### Changed
- Removed the Projection simulator `Grams / Split %` segmented control from Targets; Simulator macros now remain grams-based in the UI.
- Removed the Projection simulator `Week / Date` segmented control from Influences; Simulator timeline controls now stay weekly with the existing Weeks slider.
- Removed the bottom Reset / Adaptive action card from Configuration.
- Added a shared `rotate-ccw` reset icon action to the Configuration header beside the expand/collapse control.
- Kept adaptive recommendation/readout behavior available automatically through the existing simulation output instead of exposing a manual Adaptive action.
- Updated the detailed report Weekly path arrows so left/right indicators render only when hidden content exists on that side.
- Restored the Accent selector to a three-dot horizontal rail with subtle hidden-count indicators on the left and right.
- Kept accent swatch selected-state styling unchanged while making the rail naturally scrollable on both desktop/web and mobile.

### Why
- The Simulator had too many exposed modes for the finalized authenticated-screen flow. Grams and weekly timeline are now the fixed product behavior.
- Reset belongs in the Configuration header as a compact shared action, not as a separate bottom action block.
- Weekly path arrows should not appear when no scrollable content exists.
- The Accent selector should remain compact in the menu and still expose hidden colors clearly without widening the panel.

### Scope
- Projection simulator controls, report weekly-scroll indicator visibility, and More overlay Accent selector only.
- No projection formulas, report layout redesign, navigation, global styling, food logging, Firebase/auth, Profile behavior, billing, ads, analytics, routing, or persistence behavior changed.

## PWA-RUNTIME-41 — installed PWA workable viewport and calmer background runtime guard
**Date:** 2026-06-04
**Type:** installed PWA layout correction / runtime recovery sensitivity fix

### Changed
- Moved the authenticated scroll frame below the iOS installed-PWA status/camera area instead of allowing scrolled content to pass underneath it.
- Kept the top nav padding controlled by shared viewport tokens so the header is not double-padded when the PWA workspace already starts below the safe area.
- Reduced the installed iOS PWA bottom-nav visual inset so the rail sits closer to the bottom usable area instead of floating high above it.
- Changed global post-boot runtime guards to report background errors without replacing the running app with recovery UI.
- Changed update-like background errors after successful boot to be non-blocking and non-reloading; startup/import failures and render-boundary failures still use the deployment-update recovery path.

### Why
- Installed iOS PWA fullscreen mode exposes camera/status and bottom home-indicator regions differently from Safari tabs. The app should maximize the workable viewport without letting app content sit under system chrome.
- The previous runtime guard was still too aggressive after successful boot: ordinary background errors or update-like preload failures could flicker into an error/reloading flow even when the app itself was usable.

### Scope
- Shared authenticated layout tokens, ContentFrame top inset, TopNav padding token, and global runtime guard sensitivity only.
- No Google auth flow, service-worker auth proxy, food logging, simulator math, Firebase rules, billing, ads, analytics, onboarding, profile behavior, or PWA install prompt behavior changed.

## POST-ARCH-04 — Audit remediation and safe cleanup implementation
**Date:** 2026-06-05
**Type:** architecture remediation / repo cleanup / Firebase guard hardening

### Changed
- Changed saved meal/template creation from `addDoc()` to deterministic `fm_template_...` document ids driven by a stable store-level `clientActionId`.
- Added retry-safe template create behavior that checks for an already-created template before writing, preventing duplicate saved meals after uncertain create failures.
- Removed the inline template transaction error block from the meal builder composer; template transaction failures continue through the shared toast feedback layer.
- Gated profile Firestore write diagnostics behind explicit debug configuration instead of writing `console.warn` during normal development/staging use.
- Reclassified completed Firebase migrations in the source guard as approved migrated Firebase boundaries.
- Tightened the Firebase entry-point guard to block production client imports from the full Firestore SDK and production `onSnapshot()` usage.
- Added the official root `package-lock.json` back to the full repo for deterministic installs.
- Removed verified obsolete UI/CSS/compatibility files after import/search checks.

### Why
- POST-ARCH-02 found the remaining high-risk idempotency gap in template creation and one remaining transaction error living inside composer UI.
- POST-ARCH-03 identified safe cleanup candidates and stale Firebase guard/docs wording.
- The official full repo should be deterministic and clean after the emergency StackBlitz-only no-lock packaging workaround.

### Scope
- Template creation idempotency, template composer transaction error routing, Firebase guard/docs cleanup, debug-gated diagnostics, root lockfile restoration, and verified dead-file cleanup only.
- No Firebase rules, food logging math, simulator math, billing product rules, ads, analytics, top nav, bottom nav mask, or PWA viewport behavior changed.

## PREMIUM-07E — Premium pricing balance, benefit icons, and shared accent outline button
**Date:** 2026-06-09
**Type:** premium authenticated UI correction

### Changed
- Balanced the Monthly and Annual pricing cards by giving Monthly a matching `Flexible` tagline while Annual keeps `Recommended`.
- Kept pricing cards side by side on small screens and preserved Annual as the emphasized CTA.
- Corrected pricing copy so both plans clearly include the 14-day free trial and then bill according to the selected plan, with cancellation available anytime.
- Changed the `What you get` section icon to the Lucide list-todo icon.
- Kept Premium item bullets as golden checks while retaining the crown only for the Premium subsection icon.
- Changed the Free subsection icon and bullets to accent-colored check icons.
- Removed the Premium popup close `X` action and removed the premium chip border.
- Added a shared `accentOutline` button variant for neutral buttons that keep the normal background interaction while switching the border to the theme accent on hover, press, and focus.
- Reused the shared `accentOutline` button for the Premium popup `Maybe Later` action and the Monthly checkout button.

### Scope
- Premium screen pricing/benefit presentation, Premium popup presentation, shared Button variant, docs, and targeted tests only.
- No billing rules, Stripe price ids, package files, Firebase rules, simulator math, food logging, onboarding, PWA behavior, nav design, or toast visual design changed.

## PREMIUM-08E — Shared rectangle button consolidation
**Date:** 2026-06-09
**Type:** shared UI hardening

### Changed
- Extended the shared `Button` primitive with reusable `size` and `shape` props so standard, large/pill, compact, and toast-sized rectangle buttons come from one component.
- Kept normal CTA, Premium CTA, secondary/dismissive, and accent-border secondary behavior inside the shared Button system instead of screen-specific button families.
- Migrated onboarding bottom actions to the shared large/pill Button sizing while preserving onboarding accent colors.
- Migrated toast `Dismiss` and action buttons to the shared Button primitive with the toast size.
- Migrated Quick Log/Meals inline Add button sizing to the shared compact Button sizing.
- Migrated the auto-log duration mode controls to the shared Button primitive while preserving the two-option active/inactive behavior.

### Scope
- Shared Button primitive and rectangle button usages only.
- No billing, pricing, Firebase rules, package files, ads behavior, simulator math, logging behavior, onboarding flow logic, service-worker behavior, nav design, or toast message copy changed.

## PREMIUM-08F — Compact pricing card balance
**Date:** 2026-06-09
**Type:** premium/public pricing UI correction

### Changed
- Made authenticated Premium pricing cards more compact while keeping Monthly and Annual side by side.
- Replaced the Annual `Recommended` wording with a value-focused `Save 37%` label and kept the Monthly label balanced as `Flexible`.
- Kept pricing labels as proper text labels rather than pill badges.
- Removed public Pricing page pill badges such as `Free`, `Premium`, and `Most value` from the comparison header and replaced them with proper labels.
- Compactly balanced the public Free/Premium comparison cards and retained the mobile carousel behavior.

### Scope
- Premium screen pricing layout/copy, public Pricing layout/copy, docs, and targeted tests only.
- No billing logic, Stripe price ids, Firebase rules, package files, food logging, simulator math, ads behavior, onboarding, PWA behavior, nav design, or toast behavior changed.

## ADS-01 — Layout-safe ad rendering and Premium ad-free readiness
**Date:** 2026-06-09
**Type:** ads hardening / premium readiness

### Changed
- Updated `AdSlot` to wait for billing ad-free entitlement readiness before rendering ad inventory so Premium users do not see temporary ad flashes during billing restore.
- Reworked the ad slot shell to reserve a fixed, clipped layout box so AdSense content cannot expand or break authenticated screen layout.
- Replaced the older dashed placeholder treatment with a calmer app-surface placeholder using the shared background hierarchy.
- Constrained live AdSense `ins` and injected iframe sizing to the configured placement height/width inside a clipped layer.
- Normalized the profile ad placement to the same compact 84px slot used by other compact placements.

### Scope
- Ads rendering, ad slot layout containment, Premium ad-free readiness, targeted tests, docs, and changelog only.
- No Stripe product/price IDs, billing product rules, Firebase rules, package files, simulator math, food logging, onboarding, PWA/service-worker behavior, nav design, or toast behavior changed.

## ADS-02 — Ad placement QA and tuning
**Date:** 2026-06-09
**Type:** ads layout tuning

### Changed
- Tuned all enabled authenticated ad placements to a compact fixed 84px reserved slot so ads take less vertical space and cannot expand the screen layout.
- Added screen metadata to placement config and rendered ad shells for easier QA of Today, History, Quick Log, Meals, and Profile placements.
- Forced compact AdSense placements to horizontal, non-full-width-responsive rendering inside the clipped slot box.
- Added placement contract tests so enabled authenticated ad slots remain compact, fixed-height, and protected by the Premium ad-free gate.

### Scope
- Ads config, shared AdSlot layout metadata, targeted ads tests, docs, and changelog only.
- No ad provider ids, Stripe product/price ids, billing rules, Firebase rules, package files, simulator math, logging behavior, onboarding, PWA/service-worker behavior, nav design, or toast behavior changed.

## ADS-03 — Ad QA controls and Premium prompt polish
**Date:** 2026-06-09
**Type:** ads QA / premium popup correction

### Changed
- Added staging/local-only ad QA helpers under `window.fitmacrosQa.ads` so ad visibility issues can be inspected without changing production behavior.
- Added QA controls to preview layout-safe ad placeholders, bypass consent for layout testing, bypass Premium ad-free gating for layout testing, enable marketing consent locally, and reset QA state.
- Updated `AdSlot` to respect the new QA preview state while keeping normal runtime behavior gated by marketing consent and Premium ad-free readiness.
- Improved Premium prompt copy so feature locks explain the value more clearly and align better with the Premium pricing page language.
- Changed the Premium prompt confirm action to `View Plans` to better match what the action does.
- Tightened the Premium modal centering on larger viewports by making the shared panel wrapper fill and center within the viewport.

### Scope
- Ads QA tooling, Premium prompt copy/centering, targeted tests, docs, and changelog only.
- No ad placement locations, AdSense publisher/slot ids, Stripe product rules, Firebase rules, package files, simulator math, food logging, onboarding, PWA/service-worker behavior, nav design, or toast visual design changed.

## ADS-04 — Ad visibility placement correction and Premium prompt strengthening
**Date:** 2026-06-09
**Type:** ads placement / premium prompt correction

### Changed
- Moved authenticated ad placements to the requested second-element position for Today, History, and Meals while preserving compact 84px layout-safe slots.
- Added the missing Insights ad placement so Today, History, Quick Log, Insights, and Meals now all have authenticated ad slots.
- Added staging/local default placeholder preview so QA builds visibly show layout-safe ad placements without requiring live AdSense or marketing-consent setup.
- Kept production live ad behavior protected by marketing consent and Premium ad-free entitlement readiness.
- Strengthened Premium prompt copy to better match the Pricing page value proposition and changed modal confirmation copy to `Start free trial`.

### Scope
- Ads placement visibility, ad QA preview behavior, Premium prompt copy, targeted tests, docs, and changelog only.
- No ad provider ids, Stripe product rules, Firebase rules, package files, simulator math, food logging, onboarding, PWA/service-worker behavior, nav design, or toast behavior changed.

## ADS-05 — Final authenticated ad placement tuning
**Date:** 2026-06-09
**Type:** ads placement correction / session handoff

### Changed
- Kept one ad slot per primary authenticated screen and moved placements after the first meaningful content block instead of forcing ads into the second element on every page.
- Moved History ads after the History hero/card.
- Moved Quick Log ads after the Recent section.
- Moved Insights ads after the Highlights section.
- Moved Meals ads after the Overview card.
- Left Today as-is with the ad after the main Today summary hero card.

### Scope
- Authenticated ad placement ordering, docs, changelog, and validation only.
- No AdSense provider ids, Stripe setup, billing product rules, Firebase rules, package files, simulator math, food logging, onboarding, PWA/service-worker behavior, nav design, or toast behavior changed.

## PUBLIC-06 — Contact/Feedback shared form revamp and Turnstile submit hotfix
**Date:** 2026-06-11
**Type:** public/authenticated support form refinement

### Changed
- Rebuilt Contact and Feedback around a shared `PublicSupportSubmissionForm` so both pages use the same Name, Email, Category, Message, Attachment, and Submit structure.
- Removed the Contact/Feedback information side panel and public support email disclosure.
- Removed the extra soft page background from Contact and Feedback; only the form card now owns a visible surface.
- Updated Contact and Feedback copy to a concise page intro and centered composer-style form card using existing public/shared form controls.
- Kept signed-in Name and Email fields locked while preserving the same neutral input background as editable fields.
- Fixed textarea padding and changed the message placeholder to `Type here..`.
- Changed submit feedback from inline success cards to shared toast notifications while keeping errors as compact helper text.
- Changed Turnstile to render only when Submit requests verification, preventing page-load checks and reducing stuck `Checking…` states.
- Removed Feedback from public routing/footer exposure; Feedback remains available for signed-in users through More.

### Scope
- Contact/Feedback public form components, shared public form styles, route exposure, targeted tests, docs, and changelog only.
- No Paddle entitlement logic, Resend delivery behavior, Firebase rules, simulator math, food logging, onboarding, dashboard, meals, insights, ads, or analytics were modified.

## PUBLIC-07 — Contact/Feedback hero polish and attachment simplification
**Date:** 2026-06-12
**Type:** public/authenticated support form refinement

### Changed
- Updated Contact and Feedback to keep the same shared form structure while using route-specific hero copy and self-hosted hero backgrounds.
- Added optimized hero background assets under `public/brand/fitmacros-contact-hero.webp` and `public/brand/fitmacros-feedback-hero.webp`, generated from actual fitmacros app screenshots so the page stays closer to the product design language.
- Changed Contact copy to `Let’s connect` with the shorter billing/account/company description approved in-session.
- Changed Feedback copy to `Help improve fitmacros` with the approved concise feedback description.
- Kept form content left-aligned and tightened the form heading scale.
- Reworked the attachment area to keep the upload icon, upload instruction, file type copy, and size details inside the dashed upload box.
- Reduced allowed Contact/Feedback attachment types to basic support files only: PDF, JPG/JPEG, and PNG.
- Matched frontend and Firebase Functions attachment validation to the same PDF/JPG/PNG-only policy.
- Changed social links to colored Instagram, Facebook, TikTok, and YouTube icon links pointing to the default fitmacros site until final social URLs exist.
- Updated invisible Turnstile timing so it silently prepares after required fields are valid and submit no longer exposes a separate `Checking…` button state.

### Scope
- Contact/Feedback shared UI, hero assets, attachment validation, Turnstile timing, targeted tests, docs, and changelog only.
- No Paddle entitlement logic, Resend email delivery behavior, Firebase rules, simulator math, food logging, onboarding, dashboard, meals, insights, ads, or analytics were modified.

## PUBLIC-08 — Contact/Feedback visible hero asset correction
**Date:** 2026-06-12
**Type:** public/authenticated support form visual correction

### Changed
- Replaced the too-dark Contact and Feedback hero WebP assets with visibly readable self-hosted hero backgrounds derived from the approved fitmacros contact/feedback mockup direction.
- Kept the hero background full-width while preserving constrained left-aligned copy and the wide overlapping form card.
- Reduced the hero overlay strength so the app/nutrition image remains visible instead of reading as a plain black block.
- Tightened mobile hero typography so the heading remains strong without becoming oversized.

### Scope
- Contact/Feedback hero assets and hero presentation CSS only.
- No Turnstile logic, Paddle billing, Resend delivery, Firebase rules, simulator math, food logging, onboarding, dashboard, meals, insights, ads, or analytics were modified.

## PUBLIC-09 — Contact/Feedback theme width and Turnstile reliability correction
**Date:** 2026-06-12
**Type:** public/authenticated support form hotfix

### Changed
- Reworked the quiet Turnstile client flow to use a managed widget token path with a real off-screen widget instance instead of fragile invisible execution assumptions.
- Extended the Turnstile timeout and preserved normal `Sending…` submit behavior so users do not see a separate bot-protection step.
- Added explicit webcontainer hostname suffix support for preview testing while keeping staging/production host verification intact.
- Added webcontainer origins to the non-secret public submission origin pattern list used in Functions `.env`.
- Constrained the Contact/Feedback form card to the existing public content width while keeping the hero image layer full viewport width.
- Reduced hero and form heading scale and kept styles tied to existing light/dark theme tokens.

### Scope
- Contact/Feedback hero width/theme CSS, Turnstile client flow, Turnstile hostname preview support, targeted tests, docs, and changelog only.
- No Paddle entitlement logic, Resend delivery templates, Firebase rules, simulator math, food logging, onboarding, dashboard, meals, insights, ads, or analytics were modified.

## PUBLIC-10 — Contact/Feedback app-rail cleanup and managed Turnstile stabilization
**Date:** 2026-06-12
**Type:** public/authenticated support form hotfix

### Changed
- Removed Contact/Feedback hero image usage after visual review; the intro is now a smaller app-native hero block with the form pulled closer underneath it.
- Kept Contact/Feedback readable content and form card inside the existing central content rail, with internal margins so the card no longer touches the rail edges.
- Updated the authenticated top nav to render a full-width bar while keeping menu, brand, and notification content constrained to the app content width.
- Reused the shared app card radius for the Contact/Feedback form instead of the oversized rounded treatment.
- Removed noisy placeholders from Name, Email, Category, and Message fields.
- Extracted shared public social links so Contact/Feedback and the public footer use one icon/touch behavior path.
- Updated social links to use the existing footer-style visual treatment with non-lingering mobile touch handling.
- Updated attachment helper copy to `PDF, JPG, or PNG • Max 3 Files • Max 10.0 MB` while keeping PDF/JPG/PNG-only validation.
- Changed the submit CTA to keep the `Submit` label and show a small inline spinner while sending instead of replacing the CTA with `Sending…`.
- Changed Turnstile to quietly render a managed widget on mount and reuse its token on submit, avoiding the fragile delayed invisible execution path.

### Scope
- Contact/Feedback shared UI, public social links, authenticated top-nav width behavior, Turnstile client behavior, targeted tests, docs, and changelog only.
- No Paddle entitlement logic, Resend delivery templates, Firebase rules, simulator math, food logging, onboarding, dashboard, meals, insights, ads, or analytics were modified.

## PUBLIC-11 — Contact/Feedback submit feedback and Turnstile token reliability correction
**Date:** 2026-06-12
**Type:** public/authenticated support form hotfix

### Changed
- Reworked Contact/Feedback Turnstile again to use Cloudflare's documented managed widget options with `appearance: interaction-only`, `execution: render`, and `size: flexible`, so the widget can generate a token without being scaled or hidden in a way that blocks completion.
- Moved non-field submission failures, including bot-protection and API delivery failures, to the shared toast feedback layer instead of showing large or inline form-level error messages.
- Kept field-specific validation errors inline for only the fields they belong to.
- Updated the submit CTA to always keep the `Submit` label and show a Lucide send icon in the idle state, switching that icon slot to the shared spinner while sending.
- Tightened Contact/Feedback spacing to use the app content rail more closely, reducing the doubled mobile margins and using the shared app card radius.
- Strengthened shared social link touch cleanup so taps do not leave a lingering focused/pressed state on mobile.

### Scope
- Contact/Feedback shared UI spacing, submit CTA icon state, social touch behavior, Turnstile client behavior, targeted tests, docs, and changelog only.
- No Paddle entitlement logic, Resend delivery templates, Firebase rules, simulator math, food logging, onboarding, dashboard, meals, insights, ads, or analytics were modified.

## PUBLIC-12 — Contact/Feedback quality validation and confirmation receipt refinement
**Date:** 2026-06-12
**Type:** public/authenticated support form hardening

### Changed
- Added shared frontend message-quality validation for Contact and Feedback so obvious random/repeated-character messages are rejected before submit.
- Added matching Firebase Functions message-quality validation so bypassed frontend checks still fail before email delivery.
- Simplified the managed Turnstile submit path so submit no longer waits on a long token timeout; users are prompted to complete bot protection if no token is available.
- Kept the submit CTA as `Submit` and made the spinner icon animation inline so it visibly animates beside the label while the API request is sending.
- Updated user confirmation emails to include the submitted message and attachment filenames, while still not echoing attachment files or technical/internal context back to users.
- Tightened shared public social links by exposing shared interaction state to CSS and clearing hover/focus/pressed visuals on touch devices.

### Scope
- Contact/Feedback validation, Turnstile submit handling, confirmation receipt content, submit icon animation, social touch behavior, targeted tests, docs, and changelog only.
- No Paddle entitlement logic, Resend support-notification templates, Firebase rules, simulator math, food logging, onboarding, dashboard, meals, insights, ads, or analytics were modified.

## NAV-01 — More menu premium marker and Profile subscription section
**Date:** 2026-06-12
**Type:** authenticated navigation/profile refinement

### Changed
- Updated premium-gated menu rows so the original feature icon remains visible and a small shared gold lock badge appears at the far right instead of replacing the original icon or tinting the whole row.
- Applied the same shared premium lock badge pattern to the main More menu Simulator row and the meal template Auto-log action menu row.
- Refined the premium accent token from harsh neon yellow to a richer gold that remains more readable across light and dark themes.
- Grouped secondary More menu entries under lightweight category labels without divider lines, while preserving the special Profile card and keeping Theme, Accent, and Sign out in their bottom placement area.
- Added a Home entry in the More menu to open the landing page from the authenticated app context.
- Added a Subscription section to Profile immediately after the profile summary card, with Free users seeing their plan and a Go Premium action, and subscribed users seeing their plan, start date, next billing date, and a Manage subscription action through the existing Paddle portal flow.
- Changed Profile, Targets, Onboarding, and Subscription sections so they are collapsed by default instead of expanding automatically.
- Preserved Paddle entitlement normalization while carrying subscription metadata needed by the Profile subscription section.

### Scope
- More menu organization, shared premium badge display, meal action premium marker, profile subscription presentation, subscription metadata plumbing, targeted tests, docs, and changelog only.
- No Contact/Feedback submit flow, Resend templates, Firebase rules, simulator math, food logging, onboarding flow, dashboard, meals logging logic, insights, ads, or analytics behavior was modified.

- Landing polish: darkened the phone in the hero WebP assets to better align the hero device treatment with the Premium section while preserving the approved composition and recent CTA/layout work.
- Landing hero correction: reverted the hero background assets to the provided pre-darkening versions and kept only the requested landing polish changes (hero subtext period + mobile line break, and slightly reduced CTA widths).

## PUBLIC-37 — Landing and Sign In semantic color migration
**Date:** 2026-06-16
**Type:** public landing/sign-in semantic cleanup

### Changed
- Added shared media/scrim semantic tokens for photographic public surfaces so approved Hero and Premium mask values no longer live as one-off hardcoded section colors.
- Added shared on-media text tokens so Premium title/body colors preserve the approved visual treatment while moving color ownership into the semantic layer.
- Migrated Hero overlay masks, Premium overlay masks, Premium matte surfaces, Premium on-media copy colors, and the public status dot to shared tokens without changing layout, assets, copy, or navigation behavior.
- Simplified the Sign In warning notice to use the existing shared `--warning` token instead of carrying local hardcoded fallback values.
- Added a focused semantic migration hardening note and a root `.gitignore` for generated folders/logs without ignoring `.env`, `.env.*`, `functions/.env`, or `functions/.env.*` files.

### Scope
- Landing/Sign In color ownership, shared semantic tokens, repo hygiene, docs, and changelog only.
- No images, layout, public chrome behavior, Google sign-in behavior, Facebook placeholder behavior, email placeholder behavior, authenticated screens, onboarding, billing, Firebase rules, simulator/engine, ads, analytics, food logging, or stores were modified.

## PUBLIC-38 — Public semantic token cleanup
**Date:** 2026-06-16
**Type:** semantic layer cleanup

### Changed
- Audited token usage after the Landing/Sign In semantic migration and removed unused color-related semantic aliases that had no source-code `var(--token)` consumers.
- Kept the newly introduced shared media/scrim tokens because they are consumed by the Landing Hero and Premium treatments.
- Left broader typography, spacing, radius, motion, and authenticated-app aliases untouched to avoid expanding this public Phase 1 pass into a risky global token refactor.

### Scope
- Shared token cleanup, docs, and changelog only.
- No visual CSS values, images, layout, auth behavior, public chrome behavior, authenticated screens, stores, Firebase, simulator/engine, ads, analytics, or food logging behavior was modified.
## PUBLIC-39 — Landing CSS structural hardening
**Date:** 2026-06-16
**Type:** public landing implementation cleanup

### Changed
- Consolidated the final approved Hero, Premium, Workflow, and Landing CTA CSS values from later public override blocks into the canonical Landing section rules.
- Removed superseded `PUBLIC-25`, `PUBLIC-27`, and `PUBLIC-36` override blocks after preserving their final computed values in the main Landing CSS structure.
- Updated the public semantic migration hardening note with the Phase 2 structural cleanup scope.

### Scope
- Landing CSS structure and docs only.
- No images, visual redesign, Landing copy, CTA order, public chrome behavior, Sign In behavior, provider logic, authenticated screens, stores, Firebase, billing, simulator/engine, ads, analytics, or food logging behavior was modified.

## PUBLIC-40 — Public/Auth shell alignment
**Date:** 2026-06-16
**Type:** public shell accessibility/copy cleanup

### Changed
- Updated the Landing primary and final CTA copy from `Start Tracking` to `Start Free` through the shared public content source.
- Added a named accessible Sign In shell region tied to the existing `Sign in to continue` heading.
- Exposed the public mobile menu link list as a `Mobile navigation` landmark instead of a generic container.
- Added targeted tests for the updated CTA copy and Sign In shell landmark.
- Updated the public semantic migration hardening note with the Phase 3 shell alignment scope.

### Scope
- Public Landing CTA copy, Sign In shell semantics, public mobile navigation semantics, targeted tests, docs, and changelog only.
- No visual redesign, image assets, Landing layout, CTA order, public chrome behavior, provider implementation, Firebase auth flow, stores, authenticated screens, billing, simulator/engine, ads, analytics, or food logging behavior was modified.

## PUBLIC-41 — Public shell dead-code cleanup
**Date:** 2026-06-16
**Type:** verified public shell cleanup

### Changed
- Removed the unused public `PublicAuthShell` re-export under `src/features/public/components/layout` after verifying Sign In imports the shared auth shell directly.
- Removed the unused `publicHero` spacing branch from the shared `PublicPageShell` primitive.
- Removed the unused `.fm-public-page-shell--public-hero` CSS block from global public shell styles.
- Updated the public semantic migration hardening note with the verified deletion scope.

### Scope
- Public shell dead-code cleanup, docs, and changelog only.
- No Landing shell migration, visual styling, images, CTA copy beyond the already approved `Start Free` change, public chrome behavior, Sign In provider behavior, authenticated screens, stores, Firebase, billing, simulator/engine, ads, analytics, or food logging behavior was modified.

## PUBLIC-42 — Premium headline desktop polish
**Date:** 2026-06-16
**Type:** landing visual regression cleanup

### Changed
- Adjusted the Landing Premium desktop text lane so the approved `See the full picture.` headline can render on one line at full desktop width.
- Added a Landing-local Premium copy-width layout variable and kept mobile wrapping behavior intact.
- Updated the public semantic migration hardening note with the Premium headline polish scope.

### Scope
- Landing Premium desktop headline layout only.
- No images, semantic color tokens, Premium masks, CTA behavior, public chrome behavior, Sign In provider behavior, Firebase auth flow, stores, authenticated screens, billing, simulator/engine, ads, analytics, or food logging behavior was modified.


## AUTH-01 — Auth provider foundation hardening
**Date:** 2026-06-16
**Type:** auth foundation cleanup

### Changed
- Added shared auth provider ids and Firebase provider-id normalization for future Google, Facebook, and email-link flows.
- Added provider-in-progress and last-provider state to the auth store so provider handoff and signup analytics no longer assume Google-only auth.
- Replaced hardcoded Google signup tracking with provider-aware resolution from auth store state or Firebase user provider data.
- Removed a duplicate redirect finalization call from auth bootstrap.
- Added provider selectors/hooks for future provider UI wiring.
- Added targeted tests for auth provider normalization and auth store provider resolution.
- Added an auth provider foundation hardening note for the upcoming Facebook and magic-link implementation phases.

### Scope
- Auth foundation and tests only.
- No Facebook sign-in implementation, magic-link implementation, Sign In visual behavior, public page UI, onboarding, billing, simulator/engine, ads, analytics configuration, Firebase rules, or authenticated feature screens were modified.

## AUTH-02 — Facebook sign-in repo-side implementation
**Date:** 2026-06-16
**Type:** auth provider implementation

### Changed
- Added Firebase Web Auth Facebook provider support through a popup-based `signInWithFacebook` helper.
- Added `loginWithFacebook` to the auth store with provider-specific loading state, analytics provider tracking, handoff state, and user-facing error messages.
- Wired the Sign In page's `Continue with Facebook` button through `App` and `PublicRouter` into the real Facebook auth action.
- Added Facebook button loading/disabled behavior while preserving the existing Sign In layout and Google behavior.
- Added targeted tests for the Firebase helper, auth store Facebook flow, and LoginScreen Facebook action/loading behavior.
- Added a Firebase/Meta setup guide for the external Facebook provider configuration required before production verification.

### Scope
- Facebook sign-in repo-side implementation, tests, docs, and changelog only.
- No magic-link implementation, account-linking UI, Facebook redirect fallback, Landing UI, public page migration, onboarding, billing, simulator/engine, ads, Firebase rules, or authenticated feature screens were modified.

## AUTH-03 — Email magic-link sign-in repo-side implementation

- Added Firebase email magic-link send and completion helpers.
- Added pending email storage and missing-email fallback handling.
- Wired Sign In email flow through App/PublicRouter/auth store.
- Added sent, resend, completing, and needs-email Sign In states.
- Added focused tests and Firebase setup documentation.
- Preserved Google/Facebook behavior and did not change Landing UI.

## AUTH-08 — Email-aware magic-link rate-limit feedback
**Date:** 2026-06-16
**Type:** auth UX and backend abuse-protection refinement

### Changed
- Kept the two-minute backend magic-link rate-limit window, but scoped the limiter to the normalized requested email as well as request IP/origin.
- Returned structured retry timing from backend rate-limit responses.
- Updated the frontend email-link send helper to preserve backend retry metadata.
- Added auth store and Sign In UI handling for same-email retry limits, including countdown copy and a disabled same-email retry button.
- Allowed a different email address to proceed immediately instead of being blocked by the previous email's rate-limit window.
- Added focused tests for backend retry metadata propagation, auth store retry state, and Sign In retry UI behavior.

### Scope
- Magic-link send rate limiting, retry feedback, tests, docs, and changelog only.
- No Firebase Auth link completion, email template design, Google/Facebook behavior, Landing UI, onboarding, billing, simulator/engine, ads, analytics, Firebase rules, or authenticated feature screens were modified.

## PUBLIC-45 — About, Features, and Pricing baseline revamp
**Date:** 2026-06-17
**Type:** public marketing page refinement

### Changed
- Reworked About around the approved Landing/Sign In baseline: shorter copy, shared public section structure, shared public cards, and corrected page-view analytics.
- Reworked Features to use the shared public card/grid structure instead of older long row-specific layout, while keeping feature claims sourced from the existing growth content runtime.
- Reworked Pricing copy for clearer Free/Premium positioning and added plan-level CTAs that route to the existing sign-in entry without changing billing logic.
- Added shared public marketing layout classes for split sections, copy stacks, card grids, tags, and inline links.
- Removed the old About/Features-specific global CSS blocks after replacing them with shared public marketing classes.
- Added focused render tests for About, Features, and Pricing baseline behavior.

### Scope
- Public About, Features, Pricing UI/copy structure, shared public marketing CSS, analytics event correction for About/Features, tests, docs, and changelog only.
- No Landing visuals, Sign In auth behavior, auth providers, account linking, Paddle/billing checkout logic, authenticated screens, Firebase rules, simulator/engine, ads, or food logging behavior was modified.

## ADMIN-17 — Server-owned auto-log backfill and shared chart metric typography
**Date:** 2026-06-17
**Type:** admin backend job, client auto-log migration, shared UI refinement

### Changed
- Added server-owned premium auto-log backfill support through Firebase Functions with a scheduled job, admin dry-run endpoint, and admin run endpoint.
- Added duplicate-safe auto-log slot/entry creation using deterministic slot keys so scheduled and manual runs do not create repeated entries.
- Added an auto-backfill job lock, preview summary, job run records, and admin audit logging for manual and scheduled executions.
- Wired the Admin Auto-backfill Job section to real Dry Run and Run Job actions while keeping the section refresh scoped to job state.
- Disabled client-side recurring auto-log creation/backfill so the client no longer overlaps with the scheduled Cloud Function path.
- Updated auto-log integration/bootstrap tests to assert the client is now server-managed for recurring auto-log maintenance.
- Corrected shared chart metric footer typography so chart footer values use the shared 14px value sizing and units like `m` render separately at the shared micro/unit styling.
- Kept Auto-backfill helper text aligned with the action button group.

### Scope
- Admin auto-backfill backend job wiring, Firebase Functions scheduled/manual endpoints, client auto-log write-path migration, shared chart metric footer typography, tests, and changelog only.
- No Stripe function cleanup, Paddle subscription behavior, Firestore rules, public pages, onboarding, simulator, food entry UI, or analytics configuration was modified.

## ADMIN-18 — Client auto-log cleanup after server migration
**Date:** 2026-06-17
**Type:** server-owned auto-log cleanup

### Changed
- Removed the remaining client-side recurring auto-log reconciliation action, selectors, bootstrap props, and no-op compatibility state.
- Removed the old client Firestore auto-log backfill writer module and stopped exporting client auto-log write helpers from the daily log repository surface.
- Removed client-side auto-log localStorage profile merge/cache behavior because recurring auto-log maintenance is now owned by Firebase Functions.
- Simplified the auto-log domain helper surface to legacy read/status normalization used by existing profile compatibility and delete-slot handling.
- Updated bootstrap, daily log, profile, and auto-log tests so the client no longer references recurring auto-log reconciliation/backfill APIs.

### Scope
- Client recurring auto-log cleanup, tests, deletion manifest, and changelog only.
- The scheduled server job, admin dry-run/run endpoints, Admin UI, Paddle/Stripe functions, Firestore rules, food logging manual writes, and billing behavior were not changed in this cleanup pass.

## 2026-06-18 — Admin section-scoped refresh closeout

- Split Admin refresh flows into section-scoped API calls for Overview, Daily User Movement, and Auto-backfill Job.
- Added per-section refreshed timestamps for Overview, Daily User Movement, and Auto-backfill Job.
- Stopped Auto-backfill refresh from fetching unused audit logs and stopped Overview refresh from refreshing chart/job state.

## 2026-06-18 — Admin refresh helper compact alignment

- Made Overview and Auto-backfill refresh helper text compact through a shared LogSectionCard meta class hook.
- Moved the Daily User Movement refresh timestamp out of the centered chart description and into the upper-left chart header area at 11px.


## 2026-06-18 — Admin rebuild action and compact timestamp closeout

- Added a compact Overview header action for rebuilding Admin metrics aggregates using the existing admin rebuild function.
- Moved Admin section refresh timestamps into reserved upper-right 10px header areas and removed the `Refreshed:` label prefix.
- Kept Daily User Movement chart copy compact by returning the centered description to range-only text.
- Corrected Admin Daily User Movement X-axis formatting to use compact month/day labels instead of full fitmacros date strings.

## 2026-06-18 — Admin timestamp placement and rebuild confirmation correction

- Moved Admin refresh timestamps into true top-right card metadata slots instead of title/action-row flow.
- Added shared top-right metadata support to LogSectionCard and ChartCardFrame for compact card timestamps.
- Added a guarded Admin metrics rebuild flow: Blocks prompt, X cancel, Check confirm, spinner during rebuild, and completion/error toasts.
- Added short success/error toast feedback for Overview, Daily User Movement, and Auto-backfill refresh actions.

## 2026-06-19 — Admin Server Jobs shared UI and generic controls

- Reworked Admin Server Jobs summary cards to use the same high-level fields for every job: Status, Due, Last Run, and Failures.
- Reused the existing shared form-control primitives for the Jobs selector instead of Admin-only dropdown styling.
- Reused the shared IconButton default sizing for the Logs CSV action instead of custom smaller icon sizing.
- Added job description and scheduled frequency text under the Jobs selector.
- Added generic Admin Server Job preview/run endpoints for queue-safe manual Dry Run and Run Job actions across Auto-log Backfill, Premium Billing Reconciliation, and Template Access Reconciliation.
- Changed Admin job-run retention to be type-scoped: 48 Auto-log records and 10 records each for Premium Billing and Template Access reconciliation.
- Added job-run type filtering so Admin Logs show the selected job's retained high-level records only.

### Scope
- Admin Server Jobs UI/API, backend Admin job controls, type-scoped job-log retention, Firestore index support, tests, docs, and changelog only.
- No Premium billing rules, Paddle checkout logic, template locking rules, Auto-log core scheduling behavior, account deletion logic, onboarding, food logging, public pages, or unrelated UI areas were modified.

## 2026-06-19 — Always-visible Go Premium menu entry

- Kept the More menu Go Premium entry visible for all authenticated users, including users who already started or hold Premium access.
- Removed the Premium-plan visibility condition from the More overlay so the Premium page remains discoverable as the canonical billing, plan, and subscription-management surface.

### Scope
- More overlay navigation visibility only.
- No Premium page checkout logic, billing entitlement logic, Paddle webhook logic, Firestore rules, Admin UI, Plan Simulator logic, or feature gating behavior was modified.

## 2026-06-19 — Observability ingest CORS console cleanup

- Updated client observability transport to avoid `sendBeacon` for cross-origin ingest URLs and use credentialless fetch instead.
- Updated the observability ingest function CORS response to include `Access-Control-Allow-Credentials: true` for allowed origins.
- Restricted observability CORS origin echoing to allowed origins so the endpoint does not reflect arbitrary origins.
- Documented the observability ingest console-noise rule.

### Scope
- Observability transport and ingest CORS only.
- No billing entitlement logic, Paddle checkout logic, Admin data APIs, Firestore rules, Plan Simulator logic, or user-facing UI behavior was modified.

## 2026-06-20 — Assisted barcode and food photo scanners

- Added a shared compact Add menu to Quick Log and Meals/Templates with Manual, Barcode, and Scan actions.
- Preserved existing Manual flows while routing Barcode and Scan into a shared camera-first scanner composer.
- Added barcode scanning with camera detection plus manual barcode fallback for denied permissions, unavailable cameras, unreadable barcodes, or lookup failures.
- Added server-side barcode lookup through Open Food Facts with server-owned Firestore cache support under `barcodeProductCache/{barcode}`.
- Added food-photo scan capture with camera-only input, compressed WebP/JPEG processing via the existing image optimizer path, and editable estimate results.
- Added a server-side Gemini food-photo estimation endpoint with payload validation, rate limiting, no image persistence, and no frontend API keys.
- Added a Premium feature gate for Food Photo Scan while keeping barcode lookup free with rate limits and cache protection.
- Scanner results are mapped into the existing meal composer shape, so users can review/edit name, description, calories, protein, carbs, fat, serving, and category before saving/logging.
- Gallery/upload-from-device selection is intentionally out of scope for this scanner phase.

## 2026-06-20 — Structured scanner nutrition breakdown descriptions

- Updated barcode and food-photo scanner results to preserve a structured `foods[]` breakdown with component calories, protein, carbs, fat, and estimated grams where available.
- Added normalized `totals` support so the editable composer values come from the scanner's total estimate while the saved description explains how that estimate was built.
- Barcode descriptions now include scanned barcode/source metadata plus a readable product nutrition breakdown instead of only short brand/serving notes.
- Food-photo descriptions now include visible food components, per-item estimates, total estimate, confidence, and the existing image-estimate disclaimer.
- Kept fallback support for older flat scanner responses so the mapper remains tolerant if a provider returns non-componentized nutrition data.

## 2026-06-23 — Meal Scan prompt accuracy and barcode serving prefill

- Expanded the Gemini Meal Scan prompt from a generic estimator into a scenario-aware food-photo prompt covering visible components, edible portion grams, visual scale cues, rice/noodles/starches, proteins, sauces/oil-heavy foods, drinks, packaged foods, mixed scenes, confidence rules, and concise uncertainty notes.
- Kept the safety rule that Meal Scan must not look up packaged products by product name or assume exact barcode/product data unless label values are visible.
- Added package/serving measure parsing for barcode products, including grams, kilograms, ounces, milliliters, liters, centiliters, fluid ounces, and simple multipacks such as `2 x 100g`.
- Barcode results now include package quantity metadata and suggested servings when package quantity and serving basis can be matched safely.
- Barcode Meal Composer prefill now uses backend suggested servings instead of always defaulting to `1`, so examples like a 200g package with 100g serving prefill as `2`, and a 330ml drink with 100ml basis prefill as `3.3`.
- Bumped the barcode mapping version so stale cached barcode records are ignored and recalculated with the improved serving/package metadata.
- This phase changes Firebase Functions and frontend scanner mapping. Deploy `functions:lookupBarcodeProduct,functions:estimateFoodPhoto` and deploy the frontend through Vercel. Firestore rules, Storage rules, and indexes are unchanged.

## Follow-up: Global mobile interaction and chart navigation guards

Date: 23-Jun-2026

- Added a global mobile interaction guard that suppresses touchmove/drag ghost clicks and mismatched trailing clicks after UI shifts, instead of adding Set Meal Image or screen-specific blur patches.
- Mounted the mobile interaction guard once at the app root and connected shared tab/context navigation plus BottomComposer close/drag paths to the same guard.
- Enlarged the shared BottomComposer top drag hit area across the full top edge while keeping the visible handle centered.
- Preserved full camera-frame aspect ratio when capturing Meal Image and Profile Image photos so the frozen preview no longer jumps into a square crop after capture.
- Added a Recharts adapter and chart animation runtime so tab navigation globally suppresses chart entry animations during navigation without adding per-chart hooks.
- Kept current direct `recharts` imports working through a Vite alias so future chart components automatically receive the shared animation guard when importing Recharts normally.
- Documented that the native iOS upload picker may still show a Take Photo option; fitmacros cannot remove that single native option from the browser-provided picker.
- No backend quota, Firebase Function, Firestore rule, Storage rule, index, barcode lookup, scanner provider, Gemini flow, billing, or analytics behavior changed.

## Follow-up: Camera exact freeze and active check button — 23-Jun-2026

- Kept Set Meal Image camera confirm/check visually active instead of disabling and muting it before a photo is captured; tapping it before capture now uses the existing guarded "capture a photo first" path.
- Removed the separate frozen-frame display rule that changed captured camera previews from the live camera framing.
- Meal Image and Profile Image camera captures now save the original full video frame instead of center-cropping based on visual zoom.
- Meal Scan capture now uses the current video frame canvas path consistently instead of switching to native `ImageCapture.takePhoto()` or applying a second zoom crop, preventing captured previews from jumping in scale or position.
- Updated camera capture regression coverage for full-frame capture behavior.
- Scope is frontend-only. No Firebase Functions, Firestore rules, Storage rules, Firestore indexes, quota logic, billing, ads, analytics, or deployed auth behavior changed.

## 2026-06-25 — Food details composer image-section correction

- Corrected the food details composer away from the nested/overlapping card treatment.
- The top food image now sits in a direct composer-body image section contained by full-width subtle horizontal lines instead of a separate image card.
- The details panel now uses normal composer margins, a subtle-dark surface, and a simple 1px border.
- Hidden native description scrollbars so long descriptions rely on the shared `ScrollDownIndicator` only.
- Improved label/value contrast in the details card so section labels are muted and saved content remains readable.
- Reduced new display/upload food image optimization targets while keeping Meal Scan/Gemini analysis image quality on the separate scan path.
- Kept food row image behavior fixed: reserved slot, centered crop, rounded wrapper, clipped placeholder, and no row-height expansion.

Scope: frontend/shared UI and image utility only. No Firebase Functions, Firestore rules, Storage rules, indexes, auth, billing, scanner backend, barcode backend, or profile-photo storage logic changed.

## 2026-06-25 — Food details fixed hero layout and thumbnail derivatives

- Finalized the food details composer toward a single fixed layout for both photo-backed foods and icon/fallback foods.
- Kept only enough top spacing for the shared drag handle, then rendered a full-width square hero section directly from the composer body.
- Added a subtle monochrome repeated fitmacros mark pattern behind fallback/icon hero states, avoiding colored logo backgrounds and glow effects.
- Kept food photos center-cropped, rounded, and masked only for edge enhancement/readability without blurring the food image.
- Kept the details card slightly overlapping the hero image with normal composer margins, subtle-dark styling, and a simple 1px border.
- Kept the details order as food name/favorite, category • serving • date-time subtext, Macro Split, and Description.
- Updated food image upload to create a small square thumbnail derivative alongside the saved display image. Food rows request the thumbnail first and fall back to the display image for older records without thumbnails.
- Reduced data usage for new food-photo rows by using a dedicated 160px thumbnail target while preserving a separate display image for details and a separate Meal Scan/Gemini analysis image path.
- Updated backend meal-image upload/delete support so thumbnail files are uploaded and deleted with their display image without adding thumbnail fields to Firestore documents.

### Scope
- Frontend shared UI/image utility and Firebase Functions meal image upload/delete only.
- No Firestore rules, Storage rules, Firestore indexes, auth, billing, barcode lookup, Meal Scan provider prompt, or profile-photo storage behavior changed.

## 2026-06-25 — Camera layout recovery refinement

- Reapplied only the safe camera refinements that were lost during the camera recovery rollback.
- Camera composers now use the full existing inner camera body while keeping the stable bottom X/check control area separate.
- Removed the extra inner bordered camera-card treatment by making the camera panel fill the composer body directly.
- Meal Scanner and Set Meal Image now share the same wider, less boxy meal guide.
- Set Profile Image now uses a larger profile guide.
- Barcode Scanner manual entry now uses the shared `SearchField` `cameraOverlay` variant so the input background matches the camera status pill.
- Meal Image and Meal Scan camera captures again auto-rotate landscape frames into portrait output before optimization.
- Kept the recovery guardrail: no floating camera footer, no camera preview behind bottom controls, and no broad camera-shell rewrite.

### Scope
- Frontend shared camera/search/image utility only.
- No Firebase Functions, Firestore rules, Storage rules, Firestore indexes, auth, billing, scanner provider, barcode lookup backend, food details, or meal image backend changes.
