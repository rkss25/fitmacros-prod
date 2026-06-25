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

## 2026-06-25 — Shared camera media section and tap focus polish

- Shared camera composers now treat the camera preview as the composer media section itself. The camera view is no longer visually wrapped in an extra rounded inner card; the shared `BottomComposer` owns the shell, header, footer, and clipping.
- The Meal Scanner guide is intentionally wider and less box-like. It remains a framing hint only and does not imply measurement, portion certainty, or automatic recognition boundaries.
- Camera preview taps now show a focus reticle. When the browser/device exposes supported camera track controls, fitmacros attempts to apply the tapped point as a focus/exposure point. If unsupported, the app still shows feedback and falls back to continuous/native autofocus without interrupting capture.
- Meal Image and Meal Scan camera captures auto-rotate landscape frames into portrait files before image optimization. This keeps camera-captured food photos aligned with the portrait composer/review flow while leaving backend Gemini/image persistence architecture unchanged.
- The scanner/image upload derivative path remains unchanged: Meal Scan still has its separate analysis optimization, and saved meal images still use display + thumbnail derivatives for low-data UI loading.

## 2026-06-25 — Camera media fill, shared guide contract, and barcode overlay input

- Shared camera composers now let the camera preview fill the available composer media/body area. The cancel/check action buttons float over the preview instead of reserving a separate footer strip below the camera.
- Meal Scan and Set Meal Image use the same `meal` camera guide configuration. The guide values live in `src/lib/images/cameraGuideFrames.js` and are used by both the visible guide overlay and the capture crop helper.
- The meal guide is wider than the older box-like frame so plates, bowls, and landscape food arrangements are easier to fit inside the intended focus area.
- Set Profile Image uses a larger separate profile guide. Profile camera captures are cropped from the same guide frame before optimization so the saved profile photo matches the user-facing framing more closely.
- Camera guides are no longer treated as visual-only decoration. If a camera capture uses a supported guide variant, the image utility crops from that guide frame before optimization.
- Barcode Scanner manual input now uses `SearchField` with the shared `cameraOverlay` variant, matching the same translucent dark surface used by the camera status pill.
- Tap-to-focus remains progressive enhancement: unsupported browsers/devices keep the reticle feedback and native/continuous autofocus fallback.
- Firebase Functions, Firestore rules, Storage rules, and indexes are not changed by this pass.
