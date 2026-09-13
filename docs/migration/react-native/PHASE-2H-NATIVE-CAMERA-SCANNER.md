# Phase 2H — native camera, barcode and assisted entry

Status: `source_implementation_complete_runtime_validation_deferred`

Checkpoint: `native_camera_scanner_source_complete`

Date: 2026-09-13

## Sequencing authority

The original migration master plan places Phase 2G native charts before Phase 2H. After accepting the Phase 2F repository, the user explicitly instructed the migration to implement **Phase 2H next**. That later explicit sequencing decision controls this checkpoint. Phase 2G is therefore **still pending**, not skipped as completed and not relabeled as passed.

## Accepted input source

- repository: `fitmacros-phase2f-native-animation-touch-haptics-source-2026-09-13.zip`
- SHA-256: `e7518c9f1176d3f66d839c68c48ccc5e48aa177aa6f5b2e58903c44a374451ab`
- forward runtime: Expo / Universal React Native / React Native Web
- generated CNG `ios/` / `android/`: not repository source

## What Phase 2H now implements

### Native camera ownership

- `expo-camera` owns iOS/Android camera preview, barcode recognition and still-photo capture.
- CNG configuration lives in `app.config.ts`; the camera permission message is fitmacros-specific, barcode support is enabled, iOS microphone permission is disabled, and Android audio recording permission is disabled because Phase 2H does not record video/audio.
- `src/platform/camera/cameraService.native.ts` is active through Expo Camera while the existing web adapter remains browser media + ZXing.
- Native assisted-entry files contain no `navigator.mediaDevices`, `@zxing/browser`, Capacitor or WebView camera path.

### Permission and lifecycle behavior

- permission is requested contextually when a scanner is opened for the first time;
- denied users can retry while the OS allows another prompt;
- permanently denied users can open OS Settings;
- permission state is refreshed after app foreground/resume;
- live `CameraView` surfaces unmount whenever the app is not active;
- camera mount failures remain recoverable: Barcode Scan retains manual entry and Meal Scan presents a clear error instead of crashing the feature.

### Barcode Scan

`BarcodeScannerNativeComposer` provides:

- native `CameraView` barcode recognition for food/package barcode families;
- back-camera preview with torch control;
- duplicate-result suppression;
- request/cancellation generation guards so closed/restarted scans do not apply stale async results;
- manual barcode fallback;
- shared scanner error/result processing;
- editable handoff into the existing Quick Log or Meals form rather than directly writing unreviewed provider data.

### Meal Scan

`MealScannerNativeComposer` provides:

- native still-photo capture through `CameraView`;
- front/back camera switching;
- back-camera torch control;
- native zoom controls;
- photo preview, retake and cancellation-safe estimation;
- native image resize/compression through the current `expo-image-manipulator` contextual API, with separate scan, persisted display and thumbnail variants;
- shared backend-owned Gemini/provider quota and estimation semantics;
- an explicit review/edit handoff before logging/saving;
- pending food-image metadata that is uploaded only when the user saves/logs the reviewed result;
- save-time upload includes a bounded display image plus a smaller thumbnail sibling, and failed log/template mutations clean up newly uploaded image storage instead of leaving a fresh orphan.

### Shared processing and backend ownership

`scannerProcessingContract.js` now owns scanner-normalization/error/result logic used by both the existing web processor and the native processor. Provider lookup, Gemini estimation, durable rate/quota behavior and food-image storage remain server-owned.

Native Firebase data ownership now activates:

- `scannerRepo.native.ts` for authenticated barcode/photo-estimation requests;
- `foodImageRepo.native.ts` for authenticated image upload/read/delete and save-time resolution;
- the existing shared `foodImage` schema/sanitizer rather than introducing a native-only Firestore shape.

Quick Log and Meals now consume both native scanner composers and map results through the existing shared `buildMealFormFromScannerResult` contract. This is real product integration, not scanner-only demonstration UI.

### Native Function transport

The scanner and food-image HTTPS Functions previously enforced browser Origin for every request. React Native HTTPS requests do not provide the browser Origin contract. Phase 2H therefore extends only the five relevant authenticated endpoints to accept **identified originless native requests** via the already-established `isNativeAppRequest(req)` boundary:

- `lookupBarcodeProduct`
- `estimateFoodPhoto`
- `uploadMealImage`
- `getMealImageDataUrl`
- `deleteMealImage`

Firebase bearer authentication, UID ownership checks, payload validation, quota/rate limiting and browser Origin enforcement remain in place. This is a Functions source change and requires a tested Firebase Functions deployment before native runtime can depend on it.

## Web/PWA preservation

The existing browser assisted-entry architecture remains the web owner:

- browser camera/media APIs stay in the web camera adapter;
- ZXing remains web-only;
- shared scanner mapping/error/provider contracts are reused rather than copied;
- no Expo Camera import is added to the web camera adapter.

Phase 2H does not replace browser scanning with a native module on web and does not use a WebView for native scanning.

## Dependencies and native binary impact

Accepted `package.json` adds:

- `expo-camera` `~57.0.5` (current SDK 57 patch alignment; original Phase 2H source checkpoint used `~57.0.4`)
- `expo-image-manipulator` `~57.0.16`

The root `package-lock.json` remains intentionally unreconciled under the user's current validation deferral. Later validation must regenerate the lock from the accepted `package.json`; dependencies must not be rolled backward to make the old lock agree.

Because `expo-camera` is a native module/config-plugin change, a fresh iOS/Android binary is required after dependency reconciliation. This is not an EAS Update-only change for an older binary.

## Source validation

Dependency-free source gate:

```bash
npm run migration:phase2h:source:validate
npm run migration:phase2a2h:source:validate
```

The Phase 2H source validator requires real camera/product integration and rejects regression to browser/Capacitor camera mechanics in native files.

Dependency-backed gate retained for the later validation campaign:

```bash
npm run migration:phase2h:validate
npm run migration:phase2a2h:validate
```

## Deferred evidence — not passed

The following remain explicitly open:

- root dependency/lock reconciliation;
- focused Vitest and strict TypeScript with installed accepted dependencies;
- Expo Doctor / Expo dependency compatibility;
- clean development CNG generation after camera dependencies/config;
- iOS and Android compile/launch;
- EAS development builds;
- real-device first-run permission, denied, permanently denied/settings-return behavior;
- camera unavailable/mount failure on representative hardware;
- background/foreground and interruption behavior;
- device rotation while scanning/capturing;
- barcode recognition/duplicate suppression/cancellation on real packages;
- torch/front-back/zoom support and behavior on representative iOS/Android hardware;
- meal-photo capture/compression/estimate/upload/save lifecycle;
- provider quota/rate-limit/error recovery using deployed Functions;
- VoiceOver/TalkBack/touch-target QA;
- Firebase Functions deployment and post-deploy verification.

No runtime/native/device evidence above is represented as passed by this source checkpoint.

## Later sequencing note

At this Phase 2H checkpoint, Phase 2G was intentionally pending. The user later implemented Phase 2I and then explicitly returned to Phase 2G; see `PHASE-2G-NATIVE-CHARTS.md`. This note does not alter the historical Phase 2H evidence.

## Stop boundary

Phase 2H ends here. It does not authorize or claim later-phase runtime evidence.
