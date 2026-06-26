# Premium, Admin Jobs, Observability, and Scaling Hardening Implementation

Date: 19-Jun-2026

## Scope

This implementation follows the code-based audit and applies only the approved hardening phases that do not change the intentionally configured 14-day trial copy / 1-day Paddle sandbox trial test setup.

## Implemented changes

### Premium trial identity hardening

- Added a server-owned `trialIdentities` collection for normalized email hash reservation and used-trial marking.
- Checkout intent now reserves the normalized email hash before returning a trial price.
- Trial usage writes now also mark the global trial identity as used.
- Firestore rules explicitly deny all client access to `trialIdentities`.

### Template access reconciliation cost hardening

- Template access reconciliation now skips no-op writes when the server-owned lock state and access rank are already correct.
- Job summaries include updated/skipped counts so Admin logs can show whether the reconciliation actually wrote anything.

### Admin metrics and server job scaling hardening

- Admin metrics rebuild no longer depends on broad `users` and `entitlements` scans for normal rebuild paths.
- User/profile counts now use Firestore count aggregation queries.
- Premium user counts now use an indexed active-premium entitlement query.
- Daily movement rebuild reads existing daily aggregate docs rather than reconstructing history from broad scans.
- Manual auto-log schedule seeding now uses an indexed, limited active-premium entitlement query instead of scanning all entitlements.

### Observability console-noise and cost hardening

- Client observability transport now keeps all records locally, but throttles repeated identical remote sends after 10 records per minute.
- Backend observability ingest now has an in-memory per-instance throttle that accepts but does not log repeated identical records after 30 records per minute.
- Existing cross-origin credentialless fetch behavior remains preserved.

## Deployment notes

Firebase deployment is required because Functions, Firestore rules, and Firestore indexes changed.

Frontend deployment is required because the client observability transport changed.

## Validation expectations

- `node --check functions/index.js`
- Targeted observability transport test
- Relevant billing/admin/template focused tests if practical
- `npm run build`
- Deploy Firestore indexes before relying on the new active-premium entitlement query at scale

## Not changed

- The visible 14-day trial copy was intentionally left unchanged because the 1-day Paddle sandbox/product trial setting is being used only to test gating in a natural flow.
- No Premium page visibility logic was changed.
- No Admin screen layout or KPI ordering was changed.
- No product features were removed.

## Follow-up regression lock and Admin metrics correction

Date: 19-Jun-2026

### Admin overview metric caps

- Admin overview raw counts should not be capped against `totalUsers` before display.
- The backend now preserves raw `premiumUsers`, `activeUsers`, `onboardedUsers`, and `newUsers7d` counts.
- Derived percentages remain capped to 0-100% to avoid impossible percentage UI during temporary aggregate drift.
- `freeUsers` remains derived as `max(totalUsers - premiumUsers, 0)`.

### Regression tests added

- More menu tests now verify that Go Premium remains visible when Premium features are locked and unlocked.
- More menu tests now verify that Go Premium routes to the Premium tab.
- Billing selector tests now verify Actual mode uses real entitlement state for admins.
- Billing selector tests now verify non-admin users cannot spoof Premium through simulation state.
- Projection Simulator tests were aligned to the current shared Premium gate copy.

## Follow-up server cost and retention hardening

Date: 19-Jun-2026

### Server-owned operational retention

- Added bounded retention metadata to new Admin audit logs and Paddle webhook event tracking docs.
- Added a scheduled server retention cleanup function that deletes old `adminAuditLogs` and `paddle_webhook_events` records in small daily batches.
- Cleanup is intentionally backend-only and does not change user-facing behavior, Admin layout, Premium gating, Paddle checkout flow, or job execution flow.
- The cleanup uses conservative 90-day retention windows and capped batch deletes to avoid broad, expensive deletes.

### Why this matters for scale

- Admin audit logs and Paddle webhook event records are useful operationally, but they are server-owned collections that should not grow forever.
- Keeping these records bounded reduces long-term Firestore storage, index storage, and Admin operational noise while preserving enough history for normal troubleshooting.
- This is complementary to the existing `adminJobRuns` pruning and the queue-first reconciliation model.

### Deployment note

- Deploy the new `scheduledServerRetentionCleanup` scheduled Function with the other Functions changes.
- If a Firestore TTL policy is added later for the shared `expiresAt` field, the scheduled cleanup can remain as a safe fallback or be simplified after verifying TTL behavior in production.

## Follow-up: Admin / Premium / Free access-tier hardening

Admin is now treated as a first-class access tier instead of being forced into a fake Premium billing plan.

- `Admin` means a server-issued custom claim grants full internal access for verification and operations.
- `Premium` means a real backend-owned Paddle entitlement is active.
- `Free` means no Admin role and no active Premium entitlement.
- The Admin plan simulator remains frontend-only and only affects the current Admin UI session.
- Admin `Actual` mode now resolves to `Admin` access, even when the real billing plan is Free.
- Admin `Free` and `Premium` simulator modes still override only the frontend UI for QA.
- Backend auto-log and template-access reconciliation now honor the verified Admin custom claim when deciding server-owned feature eligibility.
- Paddle checkout, trial eligibility, one-trial enforcement, and billing reconciliation remain billing-owned and are not affected by the simulator.

The Go Premium screen now distinguishes role-based Admin access from paid Premium access. Admins can still see pricing for QA/reference, but Actual Admin mode no longer presents Admin access as a Paddle subscription.

## Follow-up: Admin label and compact shared search header polish

- The Admin plan simulator keeps the internal `actual` mode value, but the visible Admin control now labels that mode as `Admin` for clarity.
- The Go Premium Admin action label was shortened from `Admin access active` to `Admin` while preserving disabled role-access behavior.
- Server Jobs now presents `Description` and `Schedule` as separate shared summary wrappers instead of combining schedule text inside the description value.
- The Auto-log Backfill description now reads `Creates due server-owned recurring meal logs for eligible users.` so it covers Premium and Admin access without over-explaining billing internals.
- The shared `SearchFilterQuickAddHeader` now places the Add button beside the search field with matching height. This updates Quick Log and Meals/Templates through the shared header instead of screen-specific CSS.


## Follow-up: Server Jobs description compact correction

- Server Jobs now returns to a single `Description` shared summary field.
- Auto-log Backfill copy reads: `Creates due server-owned recurring meal logs for eligible Premium users. The schedule runs every 30 minutes.`
- The separate Schedule summary card was removed because the single field is clearer and more compact for this Admin section.


## Follow-up: Server Jobs selector compact polish

- Removed the visible `Jobs` label from the Server Jobs selector.
- Expanded the shared select control to the full available card width.
- Preserved accessibility by keeping an `aria-label` on the select control.


## Follow-up: Restore shared Add button in compact search header

- Restored the shared `Add` button inside `SearchFilterQuickAddHeader` beside the search field.
- Added a component regression test so Quick Log and Meals/Templates cannot silently lose the shared Add button again.


## Follow-up: Shared Add button edge correction

- Updated the shared Quick Log / Meals Add button to use the shared rounded button edge token while staying height-aligned with the search field.
- This keeps the compact header layout without making the Add button corners sharper than the shared app button treatment.

## Follow-up: Shared overlay blur, composer footer sizing, and meal description field

- Added shared overlay backdrop tokens based on the approved More menu blur treatment:
  - `--overlay-backdrop-background`
  - `--overlay-backdrop-filter`
  - `--overlay-backdrop-webkit-filter`
- Updated modal/backdrop users that had their own blur treatment to consume the shared tokens so Premium prompts, composers, More overlays, and projection report overlays no longer drift into bluish one-off backdrops.
- Refined the shared `BottomComposer` footer sizing so mobile/PWA composer action bars stay shorter and vertically centered while still respecting safe-area padding.
- Added an optional `Description` field to the shared `MealComposerForm`.
- The Description field is not required, stays compact by default, expands on focus, and is persisted through Quick Add, saved templates, template snapshots, and server-owned auto-log entries.
- Firestore rules were updated to allow optional `description` fields on template documents, template snapshots, and daily log entries while preserving length limits.

## Follow-up: Shared modal blur and meal composer description

- Added shared overlay backdrop tokens based on the approved More menu backdrop treatment.
- Replaced the stronger/bluish modal blur treatments on Premium prompts, bottom composers, More modal surfaces, and the Projection detailed report overlay with the shared neutral backdrop tokens.
- Adjusted the shared bottom composer footer so mobile/PWA composer action buttons sit in a more compact, vertically centered action area while still respecting safe-area padding.
- Added an optional `Description` field to the shared meal composer form.
- The Description field is not required, starts at normal input height, and expands while focused so users can write notes, preparation details, or recipes.
- Description data is preserved through template create/update, Quick Add one-off entries, saved-template creation from Quick Add, template snapshots, and server-owned auto-log snapshots.
- Firestore rules now allow optional `description` fields on templates, daily log entries, and template snapshots while keeping the field bounded to 2,000 characters.

## Follow-up: Admin job failure remarks

- Added an Admin job log `Remarks` field for failed or warning job runs only.
- Successful job rows intentionally keep remarks blank so the log table stays readable.
- Premium billing and template access reconciliation failures now capture the sanitized caught error cause on the existing job-run document, together with retry/backoff context when available.
- The Admin logs table and CSV export now include `Remarks` as the last field.
- This does not add a new collection, new per-item logs, or additional read paths; it appends short sanitized text to the existing job-run write.
- The audit finding behind this change: failed queue records are released and moved into a future retry window, so an immediate Dry Run can correctly show `Due 0 / Checked 0` even though the previous run failed. The Remarks field explains the actual caught cause so this behavior is understandable without opening Cloud Functions logs first.

## 2026-06-20 — Meal image composer and optimized food photos

- Removed helper/placeholder text from the shared meal composer description field so the Details section stays compact.
- Replaced the icon-only composer copy with the title-only `Set Meal Image` composer; the picker now avoids a subtitle so the shared menu/grid surface stays compact.
- Split the image composer into the requested shared sections: `Menu` and `Icons`.
- Added a reusable `ImageActionMenu` shared control with Clear, Camera, and Image actions so the same pattern can be reused later for profile photos or other image pickers.
- Updated the preset food icon grid to four columns so each icon can render larger and remain easier to tap in mobile/PWA contexts.
- Added shared food image optimization utilities that resize and compress selected camera/library photos before upload. The utility targets WebP first, falls back to JPEG, aims around 140 KB, and rejects only images that cannot be decoded/processed or cannot be brought under the hard safety ceiling.
- Added Firebase Storage support for optimized meal images under owner-scoped `meal_images/{uid}/...` paths. The app uploads optimized images only; it does not upload originals and does not store base64 image data in Firestore.
- Added optional food image metadata to templates, daily log entries, template snapshots, server auto-log snapshots, and security payload builders.
- Updated Firestore and Storage rules so food image metadata/storage writes are owner-scoped, bounded, and image-only.
- Preserved existing food-icon fallback behavior. Choosing a preset icon clears any pending/uploaded meal photo; choosing a photo clears the preset icon.
- Meal images are intentionally not deleted when a template is edited or removed because historical daily log entries may still reference the same optimized image. Failed uploads created during an unsuccessful save are cleaned up where safe.

## 2026-06-20 — Profile image composer and optimized profile photos

- Replaced the profile avatar picker surface with the shared image-composer pattern:
  - Composer title: `Set Profile Image`
  - Composer description: none; the profile image options composer stays title-only and uses the shared Menu/Avatars sections for context.
  - Sections: `Menu` and `Avatars`
- Reused the shared `ImageActionMenu` for Clear, Camera, and Image controls so meal images and profile images share the same control pattern.
- Replaced the previous profile-specific square-cropping optimizer with the shared app image optimizer. Profile photos now preserve their original rectangular/square aspect ratio and are optimized for web before upload.
- Added lightweight profile-photo focus metadata (`profilePhotoFocus`) so uploaded rectangular photos can be positioned correctly inside circular UI containers without destructively cropping the stored image.
- Updated profile avatar display surfaces to respect saved focus metadata through CSS `object-position` while keeping the uploaded image file itself rectangular/square.
- Tightened profile photo Storage rules to optimized WebP/JPEG files under the same owner-scoped `profile_photos/{uid}/...` path with a 300 KB safety limit.
- Replaced the generated avatar SVG assets in both `src/assets/profile-avatars` and `public/avatars` using the existing filenames so imports and saved avatar references remain stable.
- Added regression coverage for the shared Profile Image composer labels and sections.

## 2026-06-20 — Gender-friendly profile avatar asset refresh

- Replaced the profile avatar SVG asset set with gender-friendly fitness/activity badge avatars inspired by a clean sports-avatar direction.
- Preserved the existing avatar filenames and `/avatars/...` public paths so saved profile avatar references remain stable.
- Updated avatar option labels to describe the activity/persona instead of older placeholder names.
- This is an asset-only refresh on top of the cumulative Profile Image composer package; it does not change profile image upload, Storage, Firestore, Premium, Admin, or job logic.

## 2026-06-20 — Descriptive profile avatar filenames

- Renamed the profile avatar asset files from generic `fitmacros-avatar-##.svg` names to descriptive globally numbered names such as `fitmacros-runner-001.svg`, `fitmacros-strength-002.svg`, and `fitmacros-cyclist-003.svg`.
- Updated `profileAvatarOptions.js` so new avatar selections save the descriptive `/avatars/fitmacros-activity-###.svg` paths.
- Preserved legacy path resolution inside `resolveProfileAvatarDisplaySrc` so old saved `/avatars/fitmacros-avatar-##.svg` values still display through the new imported assets without keeping duplicate old files.

## 2026-06-20 — Meal description cleanup before save

- Added a shared meal-description cleanup helper in the domain layer so user-entered free text is cleaned before being saved to templates, daily log entries, and template snapshots.
- The cleanup is intentionally conservative: it trims leading/trailing whitespace, normalizes line endings, collapses repeated spaces, limits excessive blank lines, removes control characters, removes spaces before punctuation, applies the existing 2,000-character limit, and capitalizes only the first basic lowercase letter.
- The cleanup does not use AI, does not rewrite the user's wording, and does not render markdown. Food details screens can safely show the saved description exactly as stored.
- Adjustment entries continue to keep descriptions empty.



## 2026-06-22 — Meal Scanner shared camera UI and zoom alignment

- Phase 2C cleans the in-app Meal Scanner camera surface so the normal camera state shows the `Meal Scanner` title, scanner-style camera panel, capture control, and shared composer footer actions only.
- The normal camera state no longer shows the earlier subtitle, extra guidance block, visible Close button, or visible Native camera button. Native camera fallback remains available only when in-app camera startup fails. The take-photo button uses a subtle transparent fill with an accent ring and no inner green fill.
- Meal Scanner continues to use the shared scanner camera lifecycle helpers used by Barcode for camera start/stop/fallback behavior, while retaining Meal Scanner-specific capture/review behavior.
- The check action remains visually available like Barcode, but it is guarded: Barcode only initiates when a barcode value exists, and Meal Scanner only estimates after a photo has been captured.
- Barcode and Meal Scanner now use the same larger shared camera height. Barcode keeps its manual input inside the camera view near the bottom so both scanner composers feel visually aligned.
- Meal Scanner now supports native track zoom when the browser/device exposes camera zoom, and falls back to visual pinch/preset zoom. Visual zoom is applied to the captured canvas crop so the image sent through optimization matches the user preview. Zoom controls fade to a lighter transparent state shortly after selection.
- Meal photo capture/crop logic now lives in the in-house food scan image utility before the existing `optimizeFoodScanImage` compression path sends the payload to Gemini.
- The scanner shows the captured photo inside the main Meal Scanner camera view, then stays in the Meal Scanner surface for the `Estimating…` spinner and `Ready` confirmation before opening the shared Meal Composer with prefilled fields.
- No Firebase Functions, Firestore rules, Storage rules, or indexes changed in this phase. Deploy through Vercel for the frontend update only.

## 2026-06-22 — Meal Scanner in-app camera productization

- Phase 2B moves the primary Meal Scanner capture path from a hidden native camera/file input to a fitmacros-owned in-app camera composer.
- The composer uses the shared scanner camera panel, starts a live camera stream through a reusable camera-stream helper, captures a JPEG frame in-app, and then routes the captured file through the existing image optimization and `estimateFoodPhoto` pipeline.
- The user can review the captured photo inside fitmacros, choose Retake, Use photo, Close, or fall back to the native camera picker if in-app camera access is unavailable or unreliable.
- Native capture remains as a fallback only; it is not removed because iOS/Safari/PWA camera behavior can vary by environment.
- Meal Scanner continues to require user review/edit in the shared Meal Composer before logging or saving. The implementation does not auto-log AI estimates.
- The scanner description now states that image-based nutrition estimates may be inaccurate and should be reviewed before logging.
- Cooldown messages now include the wait time when the backend provides it, while preserving server-side rate limiting and provider-cost protection.
- Backend scanner logs include a specific app-rate-limit marker for food-photo cooldowns without logging raw photos, base64 payloads, or provider-derived meal content.
- Firestore rules, Storage rules, indexes, photo persistence, Premium entitlement logic, and billing behavior are unchanged. Firebase Functions and Vercel deploys are both required because this phase touches backend error logging and frontend camera UX.

## 2026-06-22 — Meal Scanner post-capture UX and error feedback

- Phase 2A keeps the native camera capture behavior in place while improving what happens after the user taps `Use Photo`.
- Quick Log and Meals now show a persistent `Estimating meal…` status while the compressed image is being prepared and sent to the server-side scanner function.
- Scanner failures bypass the generic resolved error-toast normalizer so Meal Scanner can show specific user-facing messages instead of `Action failed.`
- `estimateFoodPhoto` now returns stable error codes for scanner UI mapping: `food_scan_rate_limited`, `food_scan_not_configured`, `food_scan_no_estimate`, `food_scan_parse_failed`, and `food_scan_unavailable`.
- Gemini/provider 429 responses are returned to the frontend as a 429 scanner response with copy that tells users the Meal Scanner is rate-limited right now and they can try again later or use Manual.
- The phase intentionally does not rebuild the camera as an in-app preview. That remains a separate larger Phase 2B because browser/iOS camera behavior has more regression risk than post-capture feedback.
- Firestore rules, Storage rules, indexes, and scanner photo persistence are unchanged. A Firebase Functions deploy is required because `functions/index.js` changed, and a Vercel deploy is required because frontend scanner feedback code changed.

## 2026-06-22 — Meal Scanner Gemini contract hardening

- Added an explicit Gemini structured response schema for food-photo nutrition estimates so the provider contract is not prompt-only.
- Kept the existing `estimateFoodPhoto` Firebase Function, shared scanner/composer flow, Premium gate, auth requirement, rate limiting, image compression, and no-photo-persistence behavior.
- The expected Gemini response remains `foods[]`, `totals`, `confidence`, and `qualityNote`; confidence is normalized to `low`, `medium`, or `high` before returning to the frontend.
- Empty or nutrition-free provider responses now fail safely instead of opening a misleading Meal Scanner composer draft.
- `GEMINI_API_KEY` remains a Firebase Function secret and must never be exposed to frontend code.
- Optional function configuration used by the scanner includes `GEMINI_FOOD_SCAN_MODEL`, `FOOD_SCAN_TIMEOUT_MS`, `FOOD_SCAN_RATE_LIMIT_WINDOW_MS`, `FOOD_SCAN_MAX_IMAGE_BYTES`, `FOOD_SCAN_MAX_IMAGE_BASE64_LENGTH`, and `SCANNER_RATE_LIMIT_COLLECTION`.
- A Firebase Functions deploy is required for this hardening pass because `functions/index.js` and `functions/foodScannerHelpers.js` changed. Firestore rules, Storage rules, and indexes are unchanged.

## 2026-06-22 — Meal Scanner capture recovery and composer drag restoration

- Phase 2F hardens the in-app Meal Scanner capture path after live iPhone testing showed black captured previews and an unwanted native camera fallback.
- Vercel image CSP now allows `blob:` previews because Meal Scanner captured photos are rendered from local object URLs before being processed. Without this, the browser can show a broken/black preview with fallback alt text.
- The food-scan image utility now treats camera capture as part of the shared in-house image pipeline: it attempts native track photo capture only when usable, rejects likely blank or undecodable frames, retries canvas capture across multiple video frames, and throws a safe capture error instead of previewing or sending a black image to Gemini.
- Meal Scanner no longer offers the native camera picker as a visible fallback. When camera startup or capture recovery is needed, the scanner stays in the fitmacros surface and offers `Refresh camera` to restart the shared camera stream.
- Meal Scanner camera startup retries the shared camera stream up to three times before showing recovery, because live testing showed a single manual refresh could often recover a transient camera-start failure.
- Quick Log and Meals no longer wire the hidden native food-photo capture input for Meal Scanner fallback. The primary and recovery path both stay in the in-app scanner.
- The approved Phase 2E scanner UX remains intact: larger shared camera view, captured photo in the main camera panel, retake icon, guarded check action, scanner spinner/ready states, and mandatory Meal Composer review/edit before save/log.
- Shared bottom composers now visually move with the drag using translate-based motion and snap back to their original position when the drag does not pass the close threshold. The implementation suppresses the next synthetic click after a drag so mobile release does not focus/tap controls behind the overlay.
- This is a frontend/Vercel-config/docs-only phase. Firebase Functions, Firestore rules, Storage rules, indexes, Gemini configuration, barcode cache behavior, billing, and scanner kcal authority are unchanged. Deploy through Vercel only.

## Follow-up: Assisted barcode and food photo scanners

- Added a production-oriented assisted food-entry path without replacing the existing manual flow.
- The shared Quick Log / Meals header now supports a compact plus-only Add menu with `Manual`, `Barcode`, and `Scan` actions.
- `Manual` preserves the existing composer behavior.
- `Barcode` and `Scan` use a shared camera-first composer. There is intentionally no gallery/image-upload option in this phase.
- Barcode scanning uses a browser barcode library instead of relying only on the native `BarcodeDetector` API, because iOS/Safari compatibility is not reliable enough for a production PWA scanner.
- Barcode nutrition lookup is performed server-side through the `lookupBarcodeProduct` Firebase Function and Open Food Facts. API/cache logic stays out of the UI.
- Barcode cache is server-owned at `barcodeProductCache/{barcode}` with documents shaped around the normalized product nutrition result, source metadata, `cachedAt`, and `expiresAt`.
- Food photo scanning captures from camera, compresses through `optimizeFoodScanImage`, which reuses `optimizeImageForWeb`, then sends the compressed WebP/JPEG payload to the `estimateFoodPhoto` Firebase Function.
- Food photos are not persisted by fitmacros in the scanner flow. The compressed payload is used for temporary estimation only and is not logged to Functions logs.
- Food photo estimation uses a server-side Gemini provider adapter with `GEMINI_API_KEY` stored as a Firebase Function secret. Frontend code never receives provider secrets.
- Food photo scan is gated behind the existing Premium feature system using the `foodPhotoScan` feature key. Barcode lookup remains free, rate-limited, and cacheable.
- Scanner results are converted into the existing `MealComposerForm` draft shape instead of creating a separate scanner food object.
- Users must review and edit scanner results before logging or saving. The implementation does not silently log AI estimates.
- Cost controls include image compression, payload-size limits, auth-required Functions, durable rate limiting, compact AI prompts, barcode cache reuse, no repeated automatic retries, and no raw photo persistence.

## Follow-up: Structured scanner nutrition breakdown descriptions

- Barcode and food-photo scanner responses now support a shared structured nutrition shape: `foods[]`, `totals`, and `confidence`.
- The backend still returns top-level calorie/macro fields for compatibility, but the editable composer now prefers `totals` so multi-food scan estimates map cleanly into the existing meal form.
- The saved meal description is a human-readable breakdown generated from the structured response, not raw JSON. This keeps Food Details and the future composer-style details modal readable for users while preserving the estimate rationale.
- Food-photo AI prompting now asks for visible food components with estimated grams and item-level nutrition, then total calories/macros. Results remain editable and clearly marked as estimates.
- Barcode lookup usually returns one packaged product in `foods[]`, with source/barcode metadata and a high-confidence label when Open Food Facts data is available.
- Fallback support remains for older flat response fields so scanner mapping does not break if a provider omits `foods[]`.


## 2026-06-22 — Meal Scanner Gemini provider diagnostics and fallback

- Phase 3 keeps the camera/composer flow untouched and hardens only the server-side Gemini provider boundary.
- `estimateFoodPhoto` now logs safe provider diagnostics for failed Gemini calls: HTTP status, provider status/code/message, request mode, model, and fallback metadata. Logs must not include raw images, base64 payloads, API keys, prompts, or full generated meal content.
- The first Gemini request continues to use structured output with `responseMimeType: 'application/json'` and `responseSchema`. The Gemini API documents schema-based structured output for predictable JSON responses, but provider/runtime errors can still occur and must be diagnosed safely.
- If the structured-schema request is rejected or the provider returns a retriable invalid/unavailable response, the function retries once with the same strict JSON prompt and `responseMimeType: 'application/json'` but without `responseSchema`. This keeps the Meal Scanner usable if the provider rejects schema mode while preserving the existing parser and normalization gates.
- User-facing error codes are now more specific at the backend boundary: rate-limited, provider auth/config failure, invalid provider request, provider unavailable, parse failure, and no estimate.
- This phase changes Firebase Functions code and requires deploying `functions:estimateFoodPhoto`. It does not require Vercel, Firestore rules, Storage rules, or Firestore indexes unless a separate frontend change is made later.


## 2026-06-22 — Shared scanner auto-process and compact result preview

- Phase 4 solidifies scanner UX without changing the scanner shell, controls, buttons, camera sizing, or composer layout.
- Meal Scanner now treats photo capture as the action that starts estimation. The captured photo remains visible while the existing status area shows `Estimating meal…`, then the same status area is replaced by a compact result summary containing item name, calories, protein, carbs, and fat.
- Barcode Scanner now treats a successful camera barcode decode as the action that starts product lookup. The detected frame remains visible while the existing status area shows lookup progress, then the same status area is replaced by the compact result summary.
- Manual barcode input remains deliberate to avoid backend calls while typing: first check performs lookup and displays the compact result; the next check opens the Meal Composer.
- The shared `ScannerResultSummary` component owns the compact name/macros format so Barcode and Meal Scanner do not drift.
- This phase is frontend-only. Firebase Functions, Firestore rules, Storage rules, indexes, Gemini provider behavior, barcode cache behavior, billing, and scanner kcal authority are unchanged.

## 2026-06-22 — Scanner stabilization: status-owned loading, retry visibility, and text polish

- This follow-up keeps the Phase 4 scanner UI shell unchanged and only corrects scanner behavior inside the existing controls/status layer.
- Meal Scanner and Barcode Scanner now keep API processing spinners in the status pill. The footer check button remains visually stable during photo estimation, camera barcode lookup, and manual barcode lookup.
- Successful Meal Scanner estimates hide the retake/retry affordance so users do not accidentally waste additional AI calls after a valid estimate. Failed estimates still allow retaking the photo before trying again.
- The Meal Scanner no longer retries the same captured file from the footer check action. One capture produces one automatic estimate; another estimate requires a new capture.
- Scanner result names and scanner confidence labels are display-formatted for readability, and generated descriptions add a blank line before scanner notes.
- Scanner camera recovery now handles app foreground/background transitions by pausing the camera when the scanner is open and the app becomes hidden, then restarting only when the app is visible and still in an uncaptured/no-result state.
- This phase is frontend-only. Firebase Functions, Firestore rules, Storage rules, indexes, Gemini provider behavior, barcode cache behavior, billing, and scanner kcal authority are unchanged.



## 2026-06-22 — Scanner quotas, Voice Log placeholder, and camera recovery correction

- Added server-enforced scanner quotas in Firebase Functions before expensive downstream calls. Meal Scan defaults are 3/day for free users and 30/day for Premium users. Barcode Scan defaults are 5/day for free users and 50/day for Premium users.
- Added signup bonus scanner credit support as a separate server wallet: 10 Meal Scan credits, 25 Barcode Scan credits, and 10 reserved Voice Log credits. Free users consume daily quota first, then signup bonus credits. Premium users use their Premium daily quota and do not bypass the daily cap with signup credits.
- Quota checks happen after auth/input validation and short abuse cooldown, but before Gemini/Open Food Facts calls. Failed provider attempts still count once the provider/product lookup is attempted because they can still consume provider quota/cost.
- Added safe food-photo request metadata logging only: compressed size, dimensions, content type, base64 length, access tier, and quota source. The Function must not log raw images, base64 payloads, prompts, API keys, food names, or generated nutrition content.
- Meal Scan access is now quota-controlled instead of fully blocked for free users at the UI and backend. This keeps the feature discoverable while preserving cost control.
- Camera foreground/background recovery now restarts only from an intentional paused state after the app returns to visibility. It no longer silently retries unavailable camera failures.
- Added the Voice Log placeholder to the shared assisted-entry menu with the Lucide Mic icon. The placeholder opens a non-functional composer explaining that spoken meals will later become editable entries before logging.
- This phase changes Firebase Functions and frontend UI. Deploy `functions:lookupBarcodeProduct,functions:estimateFoodPhoto` and deploy the frontend through Vercel. Firestore rules, Storage rules, and indexes are unchanged.

## 2026-06-22 — Scanner naming and Add menu row polish

- The scanner review flow now treats generic provider titles like `Scanned Meal` as a fallback only. When component `foods[]` are available, the shared scanner result mapping layer builds a compact human-readable name from the detected foods.
- Generated scan names use the approved pattern: two detected foods render as `Food A + Food B`; three or more render as `Food A + Food B + N more`. The full component list remains in the generated Meal Composer description so no scan detail is lost.
- `ScannerResultSummary` now uses the same shared mapping helper as the Meal Composer draft, keeping the compact scanner preview and final editable review title aligned.
- The shared ActionMenu now reserves enough width and prevents wrapping for assisted-entry labels such as `Barcode Scan`. This is a shared menu style fix, not a Quick Log screen-specific workaround.
- No hybrid product lookup-by-name was added for packaged foods recognized by Meal Scan. Product database nutrition remains tied to Barcode Scan/barcode lookup until a future hybrid scanner phase can safely decode visible barcodes from meal photos.
- This phase is frontend-only. No Firebase Functions, Firestore rules, Storage rules, indexes, Gemini model/provider settings, barcode cache behavior, scanner quota behavior, or camera recovery logic changed.

## 2026-06-23 — Scanner focus guide and Meal Composer image camera foundation

- Introduced a shared `InAppCameraPanel` UI primitive for in-app camera previews. It preserves the approved scanner status-pill behavior by keeping the same visual surface across ready, loading, success, and error states; only the pill content changes.
- Added an optional 1px L-corner focus guide to the shared camera panel. Meal Scan now uses this guide as a subtle framing hint without adding scale, ruler, depth, or measurement claims.
- The existing assisted-entry `ScannerCameraPanel` now delegates to the shared in-app camera primitive so Meal Scan, Barcode Scan, Meal Composer image capture, and future Profile Photo camera work can converge on the same camera foundation without screen-specific camera styling.
- Meal Composer Set Image now uses an in-app environment-facing camera path instead of the native camera picker. Captured images are center-cropped from the guided area before going through the existing food-image optimization/upload flow. Device library selection and food icon selection remain available.
- Food-photo upload failures now surface as food-photo save errors instead of being normalized into the generic `Action failed` toast, while preserving the existing upload/storage pipeline.
- The Gemini Meal Scan prompt now includes explicit packaged/canned/branded food guidance: identify visible product/brand text, prefer visible nutrition labels when present, avoid inventing exact label nutrition when only front packaging is visible, and keep packaged and unpackaged visible foods as separate `foods[]` components.
- No automatic product-name database lookup was added for packaged foods. Barcode/product database nutrition remains tied to Barcode Scan or a future hybrid flow that can safely decode a visible barcode from the captured meal image.
- Profile photo behavior was not changed in this phase, but the camera primitive was built in shared UI specifically so Profile Photo can migrate to the same in-app camera in a future small pass.
- This phase requires Vercel frontend deployment and Firebase Functions deployment for `functions:estimateFoodPhoto` because the food-photo Gemini prompt changed. Firestore rules, Storage rules, indexes, barcode lookup/cache behavior, scanner quotas, and camera quota behavior are unchanged.

## 2026-06-23 — Camera guide sizing and barcode L-frame alignment

- The shared `InAppCameraPanel` now supports guide variants for meal, image, barcode, and future profile-photo capture.
- Meal Scan uses the larger meal guide so users are encouraged to frame the whole meal/product area with surrounding context.
- Meal Composer Set Image continues to use a medium guide because its captured image is saved as a compact food photo.
- Barcode Scanner now uses the shared L-corner focus guide with a wide barcode aspect instead of a separate rectangular scan frame.
- A circular profile guide variant is available in the shared primitive for a future Profile Photo camera migration, but Profile Photo behavior was intentionally not changed in this pass.
- This pass is frontend-only and does not change Firebase Functions, rules, indexes, scanner quotas, Gemini prompt/provider behavior, or barcode lookup behavior.

## 2026-06-23 — Meal Scan prompt accuracy and barcode serving prefill

- Meal Scan prompting is now scenario-aware instead of relying on a single generic estimation instruction. It explicitly guides Gemini to identify visible edible components, estimate edible grams, use visual scale cues, separate starch/protein/sauce/drink components, and explain uncertainty through `qualityNote`.
- Packaged-food behavior remains conservative: visible labels may be used, but product-name-only lookup and assumed barcode/product nutrition are still intentionally disallowed.
- Barcode normalization now separates package quantity from serving size and stores safe package metadata for mass/volume products.
- Barcode prefill now uses suggested servings when the package quantity and serving basis are compatible. Examples: `200g package / 100g serving = 2`, `330ml bottle / 100ml basis = 3.3`, and `200g package / 40g serving = 5`.
- The barcode mapping version was bumped so old cached Open Food Facts mappings without package/serving metadata are not reused.
- This pass requires Firebase Functions deployment for `lookupBarcodeProduct` and `estimateFoodPhoto`, plus frontend deployment through Vercel. Firestore rules, Storage rules, and indexes are unchanged.
## Follow-up: Rolling quota authority and image-flow hardening

Date: 23-Jun-2026

### Shared rolling usage quota system

- Added a backend-owned rolling quota document per user at `_usageQuotas/{uid}`.
- The quota helper supports daily, weekly, and monthly groups inside the same user document.
- Period reset is handled by comparing the stored period key with the current UTC period key inside read/transaction logic.
- This avoids daily/weekly/monthly quota document growth and does not require a scheduled reset job.
- Scanner signup bonuses remain separate finite wallets because they do not reset by period.

### Quotas currently governed by the shared system

- Meal Scan daily quota: Free 3/day, Premium/Admin 30/day.
- Barcode Scan daily quota: Free 5/day, Premium/Admin 50/day.
- Voice Log quota type is reserved for the future placeholder flow.
- Meal photo edit-change daily quota: Free 10/day, Premium/Admin 30/day. This applies only to existing meal/template edits that persist a new/replaced uploaded or captured photo.
- Profile photo-change daily quota: Free 3/day, Premium/Admin 10/day. This applies only to persisted uploaded or captured profile photos.
- Template management weekly quota: Free 10 edits/deletes per week, Premium/Admin unlimited.

### Frontend quota behavior

- Added preflight checks for quota-sensitive entry points so users are not asked to complete camera/upload work when the limit is already exhausted.
- Added final reservation checks at the actual persistence point so cross-device races remain backend-authoritative.
- The frontend caches only blocked quota states until `resetAt`; allowed states are not aggressively cached.

### Image flow boundaries

- Meal create-flow photos do not consume the meal photo edit-change quota.
- Meal edit-flow new/replaced photos consume the meal photo edit-change quota only on final composer save.
- Icon changes, built-in avatar changes, clear/delete actions, camera retries, upload previews, and canceled composers do not consume photo quotas.
- Profile photo uploads/camera photos consume profile photo quota at the profile photo confirmation point.

### Shared UI alignment

- Set Image and Profile Photo camera flows use the shared in-app camera foundation.
- Set Image and Profile Photo camera flows omit scanner status pills and use shared X/check controls.
- Photo clear confirmations use a reusable shared confirmation sheet with the same bottom X/check pattern.
- Image action controls use shared button styling and Clear remains visible as a stable no-op when there is nothing to clear.

### Not changed

- Firestore rules, Storage rules, and indexes were not changed.
- Billing entitlement authority and Premium access gates remain plan/access features, not rolling quotas.
- Scanner signup bonuses were not moved into rolling daily quota counters.
- Barcode serving prefill, Meal Scan prompt accuracy, and Voice Log placeholder behavior were preserved.
## Follow-up: Shared camera composer variants

Date: 23-Jun-2026

- Added a shared camera composer view layer above the lower-level `InAppCameraPanel`.
- Meal Scan, Barcode Scan, Meal Image, and Profile Image now share the same full camera layout and only differ by variant behavior.
- Meal Scan keeps the status/result pill and meal framing.
- Barcode Scan keeps the barcode guide and manual barcode input overlay.
- Meal Image uses the same full camera surface without scanner status messaging.
- Profile Image uses the same full camera surface with the circular profile guide.
- This corrected the earlier implementation that reused the camera primitive but still left Meal Image and Profile Image with smaller embedded camera sections.
- No quota, billing, Firestore rule, Storage rule, index, scanner provider, or barcode lookup behavior changed in this follow-up.
## Follow-up: Complete shared camera experience variants

Date: 23-Jun-2026

- `CameraComposerView` now represents the complete camera-mode experience instead of only wrapping the inner camera panel.
- The shared experience owns the BottomComposer shell, full camera body, fixed dark camera surface, footer X/check action bar, focus guide, status-pillar slot, and variant overlay slot.
- Barcode, Meal Scan, Meal Image, and Profile Image use the same component with variant props instead of separate camera-mode layouts.
- Meal Image no longer renders camera mode as an embedded section inside the image picker.
- Profile Image no longer uses a separate smaller camera panel.
- Camera overlay controls use fixed dark camera styling so the camera view does not drift between light and dark app themes.
- No backend quota, Firebase Function, Firestore rule, Storage rule, index, barcode lookup, or scanner provider behavior changed in this follow-up.
## Follow-up: Assisted camera cleanup

Date: 23-Jun-2026

- Removed the obsolete `ScannerCameraPanel` alias and stylesheet after all active camera modes moved to the shared `CameraComposerView` and `InAppCameraPanel` structure.
- Removed the stale `NativeScannerCaptureInputs` fallback component because active scanner/image flows now use the in-app camera experience.
- No scanner behavior, image save behavior, quota behavior, Firebase rule, Storage rule, or index behavior changed.



## Follow-up: Shared camera controls and modal sizing

Date: 23-Jun-2026

- Moved reusable camera zoom, capture, and retake controls into `CameraComposerView` so Meal Scan, Set Meal Image, and Profile Image use the same complete camera-mode interaction layer.
- Kept media capture/session logic in each existing flow to avoid a risky scanner/provider refactor while centralizing the visible camera controls and modal layout ownership.
- Set Meal Image camera mode now uses the same native-camera-style zoom/capture/retake pattern as Meal Scan, without the scanner status pill and without saving the image until the Meal Composer final Check.
- Profile Image camera mode now uses the same shared camera surface and circular profile guide, with uploaded/camera photo saving still gated by the existing profile-photo confirmation flow.
- Camera surface, guide, overlays, and camera controls now use fixed dark camera styling so the camera UI does not drift between light and dark app themes.
- Set Meal Image and Profile Image option composers now use the shared fixed BottomComposer sizing baseline instead of content-height one-offs, aligning their modal behavior with Quick Add.
- Removed the now-unused Meal Scanner local camera stylesheet after its controls moved into the shared camera composer module.
- No backend quota, Firebase Function, Firestore rule, Storage rule, index, barcode lookup, scanner provider, Gemini prompt, or billing behavior changed in this follow-up.


## Follow-up: Camera panel fill sizing

Date: 23-Jun-2026

- Corrected the shared `CameraComposerView` camera panel sizing so camera mode fills the available fixed `BottomComposer` body height instead of using a separate clamp height.
- Kept the fix in the shared camera composer CSS layer to avoid Meal Image/Profile Image screen-specific sizing hacks.
- No scanner provider, barcode lookup, Gemini flow, image persistence, profile photo quota, meal photo quota, Firebase Function, Firestore rule, Storage rule, or index behavior changed.

## Follow-up: Global mobile interaction and chart navigation guards — 23-Jun-2026

- Added a single global mobile interaction guard in `src/lib/ui/mobileInteractionGuard.js` and mounted it once from `App.jsx`.
- The guard tracks coarse-pointer interactions globally, suppresses drag/scroll ghost clicks, suppresses mismatched trailing clicks after UI shifts, and can be explicitly armed by shared navigation/composer infrastructure.
- `BottomComposer` now uses the global guard for close and drag-close paths instead of its former local one-off click suppression helper.
- Shared tab/context navigation now arms the same guard before changing authenticated app sections, keeping mobile tap/focus cleanup global instead of screen-specific.
- Added a chart animation runtime plus a Vite-level Recharts adapter so chart entry animations are suppressed globally during tab navigation without requiring per-chart hooks or future chart opt-in code.
- Meal Image and Profile Image camera captures now preserve the camera frame aspect ratio, leaving final display/focus cropping to the existing image presentation layer.
- The native upload picker may still include a Take Photo option on iOS/Safari because that picker is controlled by the browser/OS, not fitmacros UI.
- Scope stayed frontend-only. Firebase Functions, Firestore rules, Storage rules, Firestore indexes, quota helpers, scanner providers, and billing logic were not changed.
## Follow-up: Captured preview framing and composer drag hit zone — 23-Jun-2026

- Kept the upload-photo native picker behavior unchanged because iOS/Safari controls whether its file picker offers “Take Photo”.
- Adjusted shared captured camera previews in `InAppCameraPanel` so frozen still frames are contained in the camera surface instead of being cropped again by the panel after capture.
- Increased the shared `BottomComposer` drag handle touch target across the top edge while preserving the centered visual handle, avoiding screen-specific camera or picker hit-zone hacks.
- No Firebase Functions, Firestore rules, Storage rules, indexes, quota logic, scanner provider logic, barcode logic, billing, ads, analytics, or PWA runtime behavior changed.
## Follow-up: Profile photo utility removal and meal photo persistence — 23-Jun-2026

- Removed the active Profile Image focus-adjust utility from `EditableAvatar`; uploaded/camera profile photos now hand the selected file directly to the profile save path with centered default focus.
- Profile photo quota ownership remains in `ProfileScreen` at the actual save/reserve step, so opening the camera, opening the native image picker, canceling, and retrying no longer wait for a quota preflight.
- Added Firebase Storage display URL cache busting for profile photos because profile photos intentionally overwrite the stable `profile_photos/{uid}/avatar.webp` object path.
- Hardened custom daily-log idempotency by including meal payload and persisted food-image metadata in the pending request fingerprint, preventing same-name Quick Add/scanner logs from reusing a stale no-image entry.
- Left the native iOS upload picker unchanged; the system-owned file picker can still show “Take Photo” even though fitmacros also provides a dedicated Camera action.
- No Firebase Functions, Firestore rules, Storage rules, indexes, scanner provider code, Meal Scan Gemini logic, Barcode Scan logic, or quota limits changed.

## Follow-up: Shared edge drag handle primitive — 23-Jun-2026

- Added a shared `EdgeDragHandle` UI primitive so edge-based drag hit zones are no longer duplicated between the More menu and shared composer infrastructure.
- `BottomComposer` now uses the shared top-edge variant, giving every composer the same larger invisible drag target without adding layout height above the title/header.
- The More menu now uses the shared right-edge variant and its previous local drag-handle CSS was removed.
- This corrects the oversized composer hit-zone regression by keeping the touch target absolute and out of normal layout flow, matching the working More menu approach.
- Corrected the checked-in frontend Firebase Storage bucket env value to `fitmacros-219b1.appspot.com`; Vercel environment variables should use the same value if they currently point at the unresolved `fitmacros-219b1.firebasestorage.app` host.
- Added profile-photo Storage failure cooldown/cache behavior so `firebasestorage.googleapis.com` DNS/network failures do not repeatedly trigger Storage SDK lookup attempts across Profile and More photo consumers during the same session.
- Aligned Functions billing entitlement constants with the frontend `foodPhotoScan` feature key so full test coverage stays consistent with the current product feature catalog.
- Scope now includes a small Functions entitlement constant alignment. No Firebase Function executable flow, Firestore rules, Storage rules, Firestore indexes, quota logic, scanner provider code, ads, analytics, or PWA runtime behavior changed.

## Follow-up: Profile photo no-Storage display and deployed Google redirect auth — 23-Jun-2026

- Removed profile-photo display dependence on Firebase Storage `getDownloadURL()` after deployed staging continued to emit `firebasestorage.googleapis.com` DNS errors from SDK retry behavior.
- Legacy `profile_photos/.../avatar.webp` references now resolve to an empty display URL without a network call, allowing the UI to fall back calmly instead of creating console noise.
- New uploaded/camera profile photos are stored as optimized embedded data URLs in the profile record. This keeps the current product behavior durable while avoiding Firebase Storage reads for profile-photo display.
- Deployed `fitmacros.app` hosts now prefer Google redirect sign-in, reducing Chrome Cross-Origin-Opener-Policy `window.closed` warnings caused by the popup flow. Local development keeps popup sign-in for fast iteration.
- Added targeted regression coverage for embedded profile photo persistence, legacy Storage path fallback, and deployed-host redirect selection.
- Scope is frontend-only for this follow-up. No Firebase Functions, Firestore rules, Storage rules, Firestore indexes, quota logic, scanner provider code, billing, ads, analytics, or shared composer behavior changed.

## Follow-up: Camera exact freeze and active check button — 23-Jun-2026

- Corrected the camera preview contract so frozen/captured frames use the same shared camera panel rendering as the live preview instead of switching object-fit behavior after capture.
- Kept Set Meal Image's composer check action visually active; the action is guarded in code when no photo exists, but the UI no longer presents a muted disabled check button.
- Removed capture-time zoom crops from Meal Image, Profile Image, and Meal Scan canvas capture paths so captured files retain the original full video frame. Visual zoom remains a live preview/presentation concern instead of changing the stored image unexpectedly.
- Meal Scan now avoids native `ImageCapture.takePhoto()` for the preview capture path because native track photos can differ from the rendered video frame and create visible jumps after capture.
- This is a frontend-only UI/camera correction. Firebase Functions, Firestore rules, Storage rules, Firestore indexes, quota helpers, scanner provider APIs, billing, ads, analytics, and deployed auth behavior were not changed.

## Follow-up: Template edit save guard — 23-Jun-2026

- Verified the saved-template edit regression came from the template composer still allowing the create-flow `Log this now` path during edit mode.
- Kept the fix frontend-only by hiding `Log this now` while editing, resetting stale log-now state when an existing template opens, and guarding the post-save log call so it can only run during template creation.
- Added targeted coverage for the edit-save contract and template save/log decision helper.
- No Firebase Functions, Firestore rules, Storage rules, Firestore indexes, rolling quota helpers, scanner quota logic, meal image upload logic, profile photo persistence, billing, ads, analytics, camera behavior, or shared composer infrastructure changed.

## Follow-up: Image utility consolidation and camera fallback cleanup — 23-Jun-2026

- Consolidated the previous food/profile/scanner/web image optimizer entrypoints into `src/lib/images/imageUtility.js` so every user-provided image path shares one utility owner.
- Food image upload now defensively prepares the image through the shared utility before Storage upload, keeping meal image writes Storage-backed while ensuring Firestore only receives small metadata.
- Meal image camera capture still preserves the full frame composition; optimization now handles safe resizing/compression rather than visual cropping or zoom-shifting.
- Camera unavailable recovery now renders as a centered Refresh CTA inside the shared camera surface and hides unusable zoom/capture controls while unavailable.
- Removed the obsolete split image utility files after repository-wide import verification.
- No Firebase Functions, Firestore rules, Storage rules, Firestore indexes, quota helpers, scanner provider APIs, billing, ads, analytics, profile photo persistence, or template save semantics changed.

## 2026-06-26 — Recent-work audit implementation follow-up

The recent-work audit implementation completed the safe frontend/readiness repairs without changing Firebase backend behavior.

- Camera composer and in-app camera styles now inherit the selected app accent through shared camera tokens instead of hardcoded green values.
- The camera composer flush-body/footer layout is covered by component regression coverage and the overlay/sheet contract validator.
- The Firebase/Auth entry-point guard now records the approved recent API/storage boundaries already present in the current codebase.
- The Templates screen now uses the existing free-plan weekly management state for edit/delete entry and consumes that state only after successful edit/delete actions; the existing store-level server quota reservation remains unchanged.
- Recent-work tests isolate scanner/Firebase modules so UI validation does not initialize unrelated Firebase/Auth clients.
- No Firebase Functions, Firestore rules, Storage rules, Firestore indexes, scanner providers, billing, ads, analytics, or auth behavior changed.

