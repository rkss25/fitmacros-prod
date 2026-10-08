# Modernization Preview — MP-IH2 shared viewport model

> Historical phase record. MP-IH3 later added the shared focus/reveal contract documented in `modernization-preview-focus-visibility.md`; the Barcode focus-before-typing scenario is no longer left on the feature-specific keyboard offset mechanism.

Updated: 2026-10-08

Source baseline entering phase: 5d9bfc25ba841c305285c0957ca3bdb0faeae63e

## Current keyboard-root correction (2026-10-08)

The subsequent iPhone reports showed that holding `AuthenticatedScreenShell` at its previous height was insufficient: the parent `PreviewRoot` still had percentage-height geometry and clipped its descendants when the browser's layout viewport changed. The stable baseline therefore belongs to the **root** Preview coordinate system, not an individual authenticated shell.

The web signal adapter now samples `VisualViewport.pageTop` alongside `offsetTop`, and checks the actual document-body top as a fallback for iOS versions that report visual-page movement incompletely. The shared signal uses the larger observed document displacement without summing or double-counting them. These viewport measurements report different information: `offsetTop` is the viewport offset relative to the layout viewport, whereas `pageTop` tracks the visual viewport origin in document coordinates. The canonical viewport model stores the last unfocused document-page origin and, during focused editing, provides only the measured positive page-pan delta as `pageAnchor.correctionY`. If blur occurs before WebKit returns the page to its original position, the correction remains active until that origin is restored, preventing a closing-keyboard jump. `PreviewRoot` uses that delta to keep background chrome in its original document-space position without a keyboard-height offset.

The root also uses `baseline.height` as its own explicit height, including while a focused keyboard transition briefly reports inconsistent VisualViewport and layout geometry. `AuthenticatedScreenShell` no longer owns a separate `keyboardStableHeight` policy. `FloatingBottomNav` remains unchanged and continues to be positioned by the normal shared bottom-nav offset. The shared modal and focus providers remain independent, so screen anchoring is not reused as an input-reveal algorithm.

The web correction is scoped to focused-page panning; native platform signals do not request document-pan compensation. Source/model tests cover focus transition, late VisualViewport events, blur, orientation, and native isolation. **The browser/PWA iPhone screenshots that exposed the issue are evidence of the previous failure, not evidence that this correction has passed on-device.**

## Result

MP-IH2 establishes one Preview viewport owner for responsive layout, VisualViewport geometry, software-keyboard occlusion, orientation changes, split-screen/window resizing, safe-area clipping, and the shared safe visible rect.

The owner lives under:

- `src/modernization-preview/interaction/viewport/PreviewViewportProvider.tsx`
- `src/modernization-preview/interaction/viewport/viewportModel.ts`
- `src/modernization-preview/interaction/viewport/viewportTypes.ts`

Raw platform events remain under:

- `src/modernization-preview/platform/keyboard/usePreviewViewportSignals.web.ts`
- `src/modernization-preview/platform/keyboard/usePreviewViewportSignals.native.ts`
- `src/modernization-preview/platform/keyboard/viewportSignals.contract.ts`

## Root cause corrected

The previous localized keyboard adapter kept a maximum-ever viewport height and interpreted large height loss as keyboard occlusion.

That made a real portrait-to-landscape transition capable of looking like a software keyboard because the old portrait height survived as the baseline.

MP-IH2 removes that inference model.

## Web model

Web publishes layout width/height, VisualViewport width/height/offset, and whether the active browser element is an editable control.

Keyboard occlusion requires focused editable context plus sufficient VisualViewport occlusion. A shorter viewport without focused editable context is treated as a genuine layout change, not as a keyboard.

The model explicitly handles:

- portrait -> landscape
- landscape -> portrait
- desktop/tablet window resize
- split-screen resizing
- software keyboard open/close
- VisualViewport offset/panning
- orientation change while the keyboard is open

The keyboard threshold remains explicit and testable rather than hidden in presentation code.

## Native model

Native keyboard visibility and height come from actual native keyboard events:

- keyboardWillShow
- keyboardDidShow
- keyboardWillHide
- keyboardDidHide

Native keyboard state is not inferred from a difference between current and historical layout heights.

The existing app-host KeyboardProvider remains neutral host infrastructure; MP-IH2 does not move production runtime ownership into Preview.

## Layout epoch and baseline

The Preview model tracks an orientation-aware layout baseline and a layout epoch.

A genuine layout/orientation change establishes the new baseline.

An active software-keyboard transition preserves the current layout baseline so keyboard occlusion can be measured without converting the keyboard-shrunken viewport into the new app layout.

If orientation changes while the keyboard is open, the new orientation becomes the baseline immediately. The old portrait/landscape height is not carried into the new orientation.

## Safe visible rect

The shared snapshot exposes:

- layout rect and orientation
- layout baseline
- layout epoch
- visual rect
- safe visible rect
- keyboard visibility and inset

The safe visible rect combines the current visual viewport with current safe-area insets. Consumers do not calculate their own competing viewport baseline.

## Consumer migration

The following Preview areas now consume the shared viewport context rather than subscribing independently to `useWindowDimensions`:

- shared shells
- analytics responsive layouts
- hero cards
- hero carousel
- Simulator
- modal/composer geometry
- Camera / Barcode
- Voice

Only `PreviewViewportProvider.tsx` owns the direct `useWindowDimensions` subscription inside Modernization Preview.

Camera / Barcode uses the shared baseline, visual top, and keyboard inset. The previous local `cameraLayoutViewport` maximum-height workaround is removed.

Voice uses the same shared baseline, visual top, and keyboard inset.

## Regression coverage

The pure viewport model has source-level tests for:

- portrait-to-landscape baseline reset
- landscape-to-portrait baseline reset
- split-screen/window resize without keyboard
- focused web software-keyboard opening
- VisualViewport offset plus safe-area handling
- keyboard close without stale inset
- rotation while keyboard is open
- native keyboard-event ownership
- explicit keyboard threshold behavior

The viewport scenarios in the shared interaction-hardening matrix are now marked `source-hardened`.

This does not claim browser/device runtime acceptance.

## Deliberately still open for MP-IH3

The Barcode manual-entry issue is not reclassified as fixed.

MP-IH2 gives the app correct shared viewport geometry, but focus itself still does not own a guarantee that the focused control is revealed.

That belongs to MP-IH3, where focused-control measurement, scroll-owner registration, and minimal reveal behavior will be implemented.

The Barcode focus-before-typing scenario therefore remains `known-failure` until MP-IH3.

## Removed legacy Preview ownership

The MP-IH1 maximum-height keyboard files are retired:

- `platform/keyboard/keyboardViewport.contract.ts`
- `platform/keyboard/useKeyboardViewport.web.ts`
- `platform/keyboard/useKeyboardViewport.native.ts`

They are replaced by raw platform signal adapters plus the interaction-layer model.

Production keyboard/runtime code is unchanged.

## Isolation state

No new production implementation dependency is introduced.

The two legal-content JSON debt edges and the 26 explicitly classified shared static assets remain unchanged.

## Acceptance

MP-IH2 source acceptance requires:

- one Preview viewport owner
- no direct `useWindowDimensions` subscription elsewhere inside Preview
- focused editable context for web keyboard inference
- actual native keyboard events for native keyboard state
- orientation change resets the baseline
- split-screen/window resize without keyboard resets the baseline
- a shared safe visible rect
- Camera/Barcode and Voice consume the shared model
- MP-IH3 focus ownership remains explicitly separate

Runtime/browser/device evidence remains Pending.
