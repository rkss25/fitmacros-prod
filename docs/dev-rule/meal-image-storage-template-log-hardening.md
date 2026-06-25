# Meal image storage and template log hardening

## Scope

This note documents the safe fix for the meal photo persistence regression where a photo could preview inside a composer, the final check could succeed, but the saved direct log or saved template later rendered the fallback meal icon.

## Verified architecture

- Profile photos stay as optimized embedded Firestore data URLs because a profile avatar is a single small image and this avoids Firebase Storage display retry noise.
- Meal images stay in Firebase Storage under `meal_images/{uid}/{imageId}.webp|jpg` with Firestore storing metadata only.
- Scanner payload images continue to go through the shared image utility before provider/function submission.
- The single active image utility owner remains `src/lib/images/imageUtility.js`.

## Root causes addressed

1. The deployed/frontend bucket value could point at `fitmacros-219b1.appspot.com` while Firebase Console showed the default bucket as `fitmacros-219b1.firebasestorage.app`.
2. Composer image previews could be represented by `foodImage.source === "pending_upload"`. If the matching optimized `pendingFoodImage.blob` was missing, save code previously fell through to Firestore sanitization, which correctly rejects pending previews and returns `null`. That allowed a successful log/template save with no image.
3. Firebase Storage upload errors were flattened to `Couldn’t save food photo.`, hiding useful Firebase codes such as `storage/bucket-not-found` or `storage/unauthorized`.
4. Template row/menu action feedback could finish after the template builder opened, allowing stale log-action copy to surface during edit/save flows.

## Current guardrails

- `resolveFoodImageForSave(...)` is the shared save boundary for composer food images.
- Pending previews without an upload blob now fail clearly instead of silently saving as no-image.
- Uploads still run through `prepareFoodImageForUpload(...)` before Firebase Storage.
- Upload success also resolves and caches the download URL so just-saved templates/logs can render the uploaded photo immediately without waiting on a separate uncached read.
- Upload failures preserve `error.code`, `reasonCode`, `cause`, and safe upload context for diagnostics.
- Template builder open/close cancels stale row/menu action feedback.

## Deployment notes

- Frontend redeploy is required because Vite bakes `VITE_FIREBASE_STORAGE_BUCKET` into the built bundle.
- Firebase Functions deploy is not required for this change.
- Firestore rules deploy is not required for this change.
- Storage rules deploy is only required if production Storage rules are stale or if preserved diagnostics show `storage/unauthorized`.

## Follow-up: template create idempotency image persistence

A second verified issue was found after the first meal-image persistence pass: template create idempotency was still keyed mostly by meal text/macros and did not include the uploaded `foodImage` metadata. That meant repeated attempts with the same meal name/macros could reuse a stale create action/document from a prior no-image save and return the old no-image template even after a new upload succeeded.

Current guardrails:

- Template create fingerprints include `description`, `foodIconId`, and the uploaded food-image metadata fingerprint (`source`, `storagePath`, `contentType`, `width`, `height`, `sizeBytes`).
- A newly uploaded meal photo therefore produces a different create action ID instead of reusing a previous no-image template create action.
- `templateRepo.createTemplate(...)` also heals an existing deterministic create document when the incoming create payload contains an uploaded image and the existing document has no image or a different image path.
- Template edit continues to use the update path and now has explicit coverage that uploaded food-image metadata is passed into `updateTemplate(...)`.

Deployment remains frontend-only unless preserved Storage diagnostics show a deployed Storage rules problem.


## 2026-06-24 — Persistence hardening follow-up

The verified remaining failure was not the visible composer handoff: the photo could reach the composer, but stale idempotent daily-log/template-log paths could still return existing no-image records. The current guardrail is:

- `resolveFoodImageForSave(...)` remains the only save boundary for meal photos.
- A composer save with an uploaded photo must return a saved template/log record whose `foodImage.storagePath` or `templateSnapshot.foodImage.storagePath` matches the uploaded image.
- If that persisted metadata is missing, the UI must show a food-photo save error instead of reporting `Food logged` or `Template saved`.
- Daily manual log writes heal existing idempotent no-image entries when the incoming retry now contains uploaded `foodImage` metadata.
- Template log request keys include the current template image fingerprint so image-bearing template logs do not reuse stale no-image action ids.

Meal images still use Firebase Storage plus Firestore metadata only. Profile photo remains Firestore-embedded and must not be reverted to Storage display reads.


## 2026-06-24 — Backend-backed Storage reliability fallback

Additional production evidence showed that meal image objects can exist in Firebase Storage while browser reads/uploads to `firebasestorage.googleapis.com` fail or retry in some client environments. The architecture remains Storage + Firestore metadata, but direct browser Storage SDK upload/display is no longer the only path.

Current guardrails:

- `uploadFoodImage(...)` still prepares every user-provided image through `prepareFoodImageForUpload(...)`.
- Meal image uploads now use the authenticated `uploadMealImage` Firebase Function as the primary path.
- `uploadMealImage` writes the optimized image to Firebase Storage through the Admin SDK under `meal_images/{uid}/{imageId}.webp|jpg` and returns Firestore-safe metadata only, plus an in-memory display data URL for immediate UI rendering.
- Meal image display now resolves through `getMealImageDataUrl` instead of repeatedly calling Firebase Storage download URLs from the browser.
- Failed image display resolutions are suppressed for the current session to avoid console retry storms and repeated failed reads.
- Meal image deletes use the authenticated `deleteMealImage` function best-effort path.
- If backend Storage is unavailable, the save fails fast with `Couldn’t reach food photo storage. Check your connection and try again.` and does not report a false successful log/template save.

Deployment now requires Firebase Functions for `uploadMealImage`, `getMealImageDataUrl`, and `deleteMealImage`, plus a Vercel frontend redeploy. Firestore rules and Storage rules remain unchanged because the Admin SDK function writes the same Storage object shape and Firestore continues storing metadata only.

## 2026-06-24 — Shared food image presentation layer

After backend-backed Storage resolved meal photo persistence/display reliability, the next hardening step standardized how saved meal photos are presented in the UI.

Current guardrails:

- Uploaded meal images continue to use Firebase Storage files plus Firestore metadata only.
- Gemini/scanner and Storage upload images still preserve the full optimized photo and are not cropped for analysis/storage.
- UI presentation now uses a separate shared display layer: `FoodImageFrame` plus display-frame metadata from `imageUtility.js`.
- Food row thumbnails use fixed-size, center-safe framing with shared rounded corners so photos cannot expand row height.
- Food detail hero images use the same shared image frame with a theme-aware edge mask overlay applied on top of the image. This mask blends the image into the sheet/card background without creating a separate blurred background implementation.
- Food details now use the shared `BottomComposer` shell rather than a custom popover, so drag, close, overlay, safe-area, and mobile/desktop behavior stay consistent with existing composers.

This was a frontend/shared UI hardening pass only. Firebase Functions, Firestore rules, Storage rules, Storage bucket configuration, indexes, profile-photo architecture, scanner backend logic, and barcode backend logic were intentionally untouched.

## 2026-06-24 — Food details hero sheet refinement

The food details sheet now follows the same shared composer contract as meal composers while presenting a recipe-book-style read-only food profile.

Current guardrails:

- Food details must keep using the shared `BottomComposer` shell. It should not return to a custom popover implementation.
- The food details sheet uses the same composer width/height contract as meal composers, but hides the visible header/close row so the content starts with the hero image.
- The food details composer must use the normal shared composer border/radius/shadow. Do not add a custom accent outline or inner frame.
- The large hero image remains owned by `FoodImageFrame`; the edge treatment is a theme-aware mask over the image, not a separate blurred background.
- The hero image should be tall enough to feel like a food profile image, close to half the composer height where viewport space allows.
- A theme-aware top mask must protect the shared drag handle so it remains readable over bright food photos.
- Food details content should stay as one flowing profile ordered as food name, description, serving, and macro split. Do not reintroduce the three metadata cards.
- Macro split remains the single source for displayed kcal/macro values in details. Do not repeat kcal/protein/carbs/fat in a separate title meta line or card wrapper.
- Macro values in the details split include `g` units and stay centered.
- Meal composer selected-image thumbnails must use shared rounded corners through the same food-image presentation layer.

This was frontend/shared UI only. Backend Storage, Firebase Functions, Firestore rules, Storage rules, indexes, profile-photo architecture, barcode handoff, and Meal Scan backend behavior remain unchanged.


## 2026-06-24 — Food details overlapping profile card guardrails

The food details composer now uses a single presentation-card layout inside the shared `BottomComposer` shell. Future changes must preserve these rules:

- Food details continues to use the shared `BottomComposer` shell and normal composer outer border/radius/shadow. Do not restore a custom popover or custom outer border.
- The inner presentation card may use its own 1px gradient border, but the gradient must fade out toward the bottom so it does not create a heavy boxed panel.
- The hero meal image is owned by `FoodImageFrame` and should occupy roughly the top 60% of the inner presentation card where viewport space allows.
- The drag handle area must remain readable over the hero image through a theme-aware mask.
- The overlapping centered details card should present macro split first, then food name, category, serving, and description.
- Food-details icons should use a larger detail role, not compact row icon sizing.
- Food rows must reserve the thumbnail slot before image load completes. Text must not jump left while `getMealImageDataUrl` resolves.
- Food row photos must be vertically centered, clipped within the fixed placeholder, and use shared rounded corners. Photos must not change row height.

This remains frontend/shared UI only. Meal images still use Firebase Storage files plus Firestore metadata only. Profile photos remain Firestore-embedded.


## 2026-06-25 — Food details square-image card guardrails

The food details sheet remains a shared `BottomComposer` view. The current visual contract is now a rounded square hero image with a smaller centered details card overlapping it.

Current guardrails:

- Food details must keep using the shared `BottomComposer` shell and normal composer outer border/radius/shadow.
- The food photo area is a direct composer-body image section, not a nested large presentation card.
- The food detail hero image must be square, centered on the food-photo focal area, rounded, and visually contained by the subtle composer image-section lines.
- The image mask must enhance the photo edges and handle readability without making the image blurry.
- The details card overlaps the image, uses `var(--subtle-dark-background)`, and should not have a visible border.
- The details order remains: food name with favorite action, category/serving/date-time subtext, Macro Split, and Description.
- Category, serving, and date-time are subtext. Serving should display as compact counts such as `1x` or `2x`.
- Description must preserve the saved text and line breaks. Do not summarize or flatten it into one continuous line.
- Description should show the full saved text by default and become internally scrollable only when it exceeds ten lines. Use the shared `ScrollDownIndicator` for overflow, not a custom icon.
- New saved/display meal images should remain lighter than scan-analysis images. `FOOD_IMAGE_OPTIMIZATION` is the display/upload path; `FOOD_SCAN_IMAGE_OPTIMIZATION` remains the Meal Scan/Gemini analysis path.
- Food rows must reserve the thumbnail slot before image load completes. Text must not jump left while `getMealImageDataUrl` resolves.
- Food row photos must remain vertically centered, center-cropped, clipped within the fixed placeholder, and use shared rounded corners. Photos must not change row height.

This remains frontend/shared UI and image-utility only. Meal images still use Firebase Storage files plus Firestore metadata only. Profile photos remain Firestore-embedded.

## 2026-06-25 — Food details profile-card and faster display-image guardrails

The food details sheet remains a shared `BottomComposer` view, but the visual contract has shifted away from nested/overlapping cards.

Current guardrails:

- Food details must keep using the shared `BottomComposer` shell and normal composer outer border/radius/shadow.
- The top food-photo area is a direct image section in the composer body, not a large inner card. It is visually contained by two subtle horizontal lines.
- The image mask must enhance the photo with theme-aware edge treatment. Do not add a blurred background layer or heavy blur effect that makes the food photo look unclear.
- The detail content is one full 1px-border card ordered as: food name with favorite action, category/serving/timestamp subtext, Macro Split, and Description.
- Category, serving, and timestamp are subtext. Do not add labels or icons for those values. Serving should display as compact counts such as `1x` or `2x`.
- Macro Split and Description are labeled sections and are left-aligned in the details card.
- Long descriptions must preserve saved line breaks, show a preview with See more, and expand into a scrollable ten-line area with the shared down-arrow overflow indicator when additional text remains.
- New saved/display meal images should stay lighter than scan-analysis images. `FOOD_IMAGE_OPTIMIZATION` is the display/upload path; `FOOD_SCAN_IMAGE_OPTIMIZATION` remains the Meal Scan/Gemini analysis path.
- Food rows must reserve the thumbnail slot before image load completes. Text must not jump left while `getMealImageDataUrl` resolves.
- Food row photos must remain vertically centered, center-cropped, clipped within the fixed placeholder, and use shared rounded corners. Photos must not change row height.

This remains frontend/shared UI and image-utility only. Meal images still use Firebase Storage files plus Firestore metadata only. Profile photos remain Firestore-embedded.

## 2026-06-25 — Food details image-section correction

Current guardrails after the correction pass:

- Food details must keep using the shared `BottomComposer` shell and normal composer outer border/radius/shadow.
- The top meal image belongs directly to the composer body. Do not wrap it in a separate large inner card.
- The image section should be contained by full-width subtle horizontal lines on the composer itself.
- The food image should use shared rounded corners and the shared `FoodImageFrame` hero path.
- The image mask must enhance the image edge treatment only; do not add heavy blur or make the photo unclear.
- The details card should sit below the image with normal composer margins, subtle-dark background, and a simple 1px border.
- Details order remains: food name with favorite action, category/serving/date-time subtext, Macro Split, and Description.
- Labels such as Macro Split and Description should use muted label color; saved values/content should use stronger readable text color.
- Description must preserve saved line breaks and show the saved text. It may become internally scrollable after ten lines, but native scrollbars must stay hidden. Use the shared `ScrollDownIndicator` only when additional description content remains below.
- New saved/display meal images should remain lighter than Meal Scan/Gemini analysis images. Keep `FOOD_IMAGE_OPTIMIZATION` separate from `FOOD_SCAN_IMAGE_OPTIMIZATION`.
- Food rows must always reserve the thumbnail slot before image load completes. Text must not jump left while `getMealImageDataUrl` resolves.
- Food row photos must remain vertically centered, center-cropped, clipped within the fixed placeholder, and use shared rounded corners. Photos must not change row height.

This remains frontend/shared UI and image-utility only. Meal images still use Firebase Storage files plus Firestore metadata only. Profile photos remain Firestore-embedded.

## 2026-06-25 — Food details full-width image-section correction

Current guardrails after the full-width correction pass:

- Food details must keep using the shared `BottomComposer` shell and normal composer outer border/radius/shadow.
- The top meal image belongs directly to the composer body. It must span the full available composer width, not sit as a smaller inset image card.
- The image section is visually created by composer-level horizontal borders/lines and the shared `FoodImageFrame` hero path.
- Food details hero framing is square, centered, rounded, and center-cropped through the shared image frame.
- The details card may overlap the image slightly, but it should use normal composer margins and subtle-dark card styling.
- Description must preserve saved line breaks and use the available details-card space instead of being capped to exactly ten lines. If it overflows, hide native scrollbars and use the shared `ScrollDownIndicator` only when more content remains below.
- New saved/display meal images should remain lighter than Meal Scan/Gemini analysis images. Keep `FOOD_IMAGE_OPTIMIZATION` separate from `FOOD_SCAN_IMAGE_OPTIMIZATION`.
- Food rows must always reserve the thumbnail slot before image load completes. Text must not jump left while `getMealImageDataUrl` resolves.
- Food row photos must remain vertically centered, center-cropped, clipped within the fixed placeholder, and use shared rounded corners. Photos must not change row height.

This remains frontend/shared UI and image-utility only. Meal images still use Firebase Storage files plus Firestore metadata only. Profile photos remain Firestore-embedded.

## 2026-06-25 — Final food-details hero and thumbnail derivative guardrails

Current guardrails after the fixed hero/thumbnail pass:

- Food details must use one fixed shared `BottomComposer` layout for both photo foods and icon/fallback foods.
- The composer should reserve only enough top space for the shared drag handle before the hero image section starts.
- The hero area belongs directly to the composer body and must span the full available composer width.
- The hero area must be square. Photo-backed foods use a centered square crop with rounded edges. Icon/fallback foods use the same square hero area with a subtle, monochrome repeated fitmacros mark pattern behind the centered icon. Do not use glow effects or colored logo backgrounds.
- The food image mask should enhance image edges and handle readability only. Do not blur the photo or make the food unclear.
- The details card may overlap the hero image slightly and should use normal composer margins, subtle-dark styling, and a simple 1px border.
- Details order remains: food name with favorite action, category/serving/date-time subtext, Macro Split, and Description.
- Description must preserve saved line breaks and use the available details-card space. If it overflows, hide native scrollbars and use the shared `ScrollDownIndicator` only when more content remains below.
- New food-photo saves must create two UI derivatives: a small square thumbnail for `FoodEntryRow` and a medium square display image for composer/details. Do not load the medium display image in rows when a thumbnail exists.
- Do not add thumbnail metadata to Firestore unless rules and compatibility are updated intentionally. The current thumbnail path is deterministically derived as a `-thumb` sibling of the display image path.
- Meal Scan/Gemini analysis optimization remains separate from saved/display image optimization.
- Food rows must always reserve the thumbnail slot before image load completes. Text must not jump left while image URLs resolve. Row photos must stay vertically centered, center-cropped, clipped within the fixed placeholder, use shared rounded corners, and never change row height.

This phase changes frontend shared image/UI code and Firebase Functions meal-image upload/delete support. Firestore documents still store only the existing food-image metadata shape. Profile photos remain Firestore-embedded.


## 2026-06-25 — Controlled full-width hero and recommended-calorie rounding guardrails

Current guardrails after the correction pass:

- In food details, “full width” means the hero image spans the composer horizontally. It must not consume the full vertical sheet or starve the details card.
- The food details hero display frame is controlled at `16 / 10`; new saved/display images should be cropped to this same frame so the stored display derivative matches how the UI renders it.
- Row thumbnails remain separate square derivatives and should stay tiny, centered, rounded, clipped, and reserved before image load completes.
- The top food-details spacing should be just enough for the shared drag handle. Do not reintroduce a large blank header area.
- Photo-backed hero images should keep rounded edges and use only a minimal all-edge mask/softening treatment. Do not make the food image visibly blurry or dim.
- Fallback/icon hero states must use the same layout as photo-backed foods, with a subtle-dark background and a monochrome repeated fitmacros mark pattern. Do not use glowing or colored fallback backgrounds.
- The details card may overlap the hero slightly, but it must retain enough vertical room for name, metadata, centered Macro Split, and Description.
- Recommended calorie helper values should be rounded through the shared `roundRecommendedCalories` helper so future decimal-control changes happen in one place.

This phase is frontend/shared UI and image-utility only. The already deployed meal image upload/delete Functions remain compatible and do not need redeployment for this correction.
