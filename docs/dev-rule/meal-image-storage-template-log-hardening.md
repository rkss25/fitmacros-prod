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
