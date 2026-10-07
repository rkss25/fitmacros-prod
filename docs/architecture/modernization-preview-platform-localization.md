# Modernization Preview — MP-IH1 platform capability localization

> Historical phase record. MP-IH2 later replaced the localized maximum-height keyboard heuristic with the shared Preview viewport model documented in `modernization-preview-viewport-model.md`.

Updated: 2026-10-07

Source baseline entering phase: 85caa03749cbd403c5e2d0186487e62278346887

## Result

MP-IH1 localizes the Preview capability implementations that previously depended on production `src/platform/**`.

The Preview now owns:

- `src/modernization-preview/platform/camera/**`
- `src/modernization-preview/platform/media/**`
- `src/modernization-preview/platform/audio/**`
- `src/modernization-preview/platform/keyboard/**`

Production platform implementations remain unchanged.

## Camera

The Preview web Camera no longer wraps the production Camera service, production Assisted Entry scanner access, production UI camera helpers, or production image utility.

A narrow `cameraWebSupport.ts` owns only the behavior the Preview currently consumes:

- browser camera stream acquisition and teardown
- rear/front facing attempts
- zoom capability/read/apply
- torch state and capture flash
- direct video-frame photo capture with the existing blank-frame retry behavior

Barcode scanning continues to use Expo Camera through the Preview-local Camera component. Native Camera behavior is localized with the same current Expo Camera contract and lens behavior.

This is implementation isolation, not a Camera redesign.

## Media

Preview photo-library selection now calls Expo Image Picker directly through `modernization-preview/platform/media/mediaPickerService.ts`.

The production service-adapter layer is intentionally not copied because Preview does not need that production abstraction.

## Voice

The existing Expo Audio permission/start/stop/cancel/cleanup behavior is now owned by Preview-local Voice files.

The presentation caller imports only `modernization-preview/platform/audio/useVoiceCapture`.

## Keyboard

The current keyboard viewport hook is copied under the Preview platform boundary and callers now use the local copy.

Its maximum-ever-height behavior is intentionally unchanged in MP-IH1. The known orientation defect remains pinned by the interaction evidence test and is corrected in MP-IH2, where the Preview-local viewport semantics will be redesigned.

## Boundary state

The six MP-IH0 `src/platform/**` debt edges are removed.

Two temporary repository debt edges remain:

1. PreviewDeepPageScreen -> production Terms JSON.
2. PreviewDeepPageScreen -> production Privacy JSON.

The 26 shared static assets remain explicitly classified and unchanged.

The boundary validator continues to deny new dependencies on `src/components/**`, `src/features/**`, `src/platform/**`, `src/runtime/**`, `src/stores/**`, `src/domain/**`, and `src/core/**` unless an exact temporary debt edge is deliberately recorded.

## Validation

Preview source validation now permits provider mechanics only inside `src/modernization-preview/platform/**`; presentation code remains prohibited from importing Expo Camera/Image Picker/Audio provider mechanics directly.

Preview tests include the platform folder and verify:

- callers use Preview-local capability paths
- Camera has no transitive production Assisted Entry/UI/image/platform dependency
- Media and Voice provider ownership is local
- the boundary contains no remaining `src/platform/**` debt
- the two legal-content debt edges remain finite and explicit

## Deliberately unchanged

MP-IH1 does not:

- fix the Barcode focused-input visibility defect
- correct the keyboard/orientation baseline algorithm
- introduce the MP-IH2 viewport model
- change Camera or Voice visual presentation
- change production capability implementations
- change production auth/Firebase/billing/Brain/state
- change Today/Home

Runtime/browser/device evidence remains Pending; successful source/build validation is not relabeled as device acceptance.
