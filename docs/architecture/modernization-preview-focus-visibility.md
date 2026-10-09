## 2026-10-09 — Production-aligned web focus scroll capacity

Production `BottomComposer` preserves its established sheet geometry during keyboard-only changes and scrolls the focused input within the composer body. Modernization Preview already used one viewport and focus model, but the web scroll owner lacked a way to extend its scrollable content when a focused field was below the keyboard and beyond the natural scroll extent. Its prior `scrollBy` request could have no effect; the residual focus reveal then translated the entire modal.

The shared Preview web `PreviewFocusScrollView` now owns **transient React-managed bottom content padding**, exactly the missing scroll distance calculated by `resolvePreviewFocusScrollCapacity`. `PreviewFocusVisibilityProvider.web` measures the actual focused input and the intersection of the scroll owner with the safe visible viewport. It requests internal scrolling first, extends the scroll content only when its measured natural extent is insufficient, then retries scrolling after the content update before asking the existing shared non-scroll reveal surface for any residual correction. The transient padding resets when keyboard visibility ends. The browser DOM is not mutated directly, and neither Voice nor Manual Entry contains new keyboard logic.

`ModalComposerShell` also retains its measured *web session height* while the keyboard is visible, so adding scroll capacity cannot enlarge the modal. Modal baseline sizing, focus owner geometry, and input scrolling remain separate responsibilities. The existing native focus provider, Barcode footer reveal, scrolling screens, root viewport/page-pan policy, and product functionality are unchanged.

This is **source behavior**, supported by focused pure-model and architecture checks. Real iOS Safari/PWA input-focus acceptance (including keyboard open, close, orientation, switching fields, and bottom navigation coverage), Android, and desktop browser results remain pending.

# Modernization Preview — MP-IH3 focused-control visibility contract

> Historical MP-IH3 phase record updated with the current shared-owner result. The original `PreviewFocusVisibilityLift` implementation was retired; non-scroll surfaces now use the generic `PreviewFocusRevealSurface` while scrollable pages/modals use `PreviewFocusScrollView`. Current migration status is also recorded in `modernization-preview-shared-focus-migration.md`.

Updated: 2026-10-08

Source baseline entering phase: 84270f97d85295e6b60aaaebca98669607b800c4

## Result

MP-IH3 establishes one Preview-owned focus visibility contract under:

- `src/modernization-preview/interaction/focus/**`

The contract is layered on top of the MP-IH2 viewport model and does not create a second keyboard or viewport owner.

## Current shared web modal reveal (2026-10-09)

Web now registers both scroll owners and optional residual non-scroll surfaces. After a focused input moves, `PreviewFocusVisibilityProvider.web.tsx` requests the least possible scroll within its nearest registered ancestor, waits for the layout to settle, then asks `PreviewFocusRevealSurface` to remeasure the focused DOM input through `focusedInputTarget.web.ts`. It translates the shared modal only if scrolling did not reveal the field, using the same focus geometry model as native. The model can prioritize an actual focused field over whole-panel containment when a tall modal cannot physically fit above the keyboard. The independent Barcode footer remains on its original strict clamping path.

No new modal geometry calculation lives in Voice or Manual Entry. This source-level corrective is not evidence of successful iPhone/PWA runtime keyboard behavior.

## Web behavior

The web provider uses the actual `document.activeElement` and registered Preview scroll owners.

When a focused editable control is outside the intersection of:

- its registered scroll owner's visible rect
- the shared MP-IH2 safe visible rect

the provider computes the smallest required scroll delta and calls `scrollBy` with immediate behavior.

The provider also tracks recent user scrolling and waits for the short settle window before issuing a reveal so focus correction does not fight active user scrolling.

Programmatic reveal scrolling is tracked separately from user scrolling.

## Authenticated navigation and keyboard overlay

The earlier authenticated-child-height correction did **not** pass iPhone browser screenshot verification. The current owner is `PreviewRoot`, which establishes the baseline height above the authenticated shell and uses the viewport model's `pageAnchor.correctionY` to counter focused iOS document panning (including the interval after blur while the browser is still returning to its resting page position). `AuthenticatedScreenShell` no longer owns a competing keyboard height. The bottom navigation remains attached to the natural authenticated layout; the keyboard may cover it but must not drive its position. This background-layout responsibility is independent of `ModalComposerShell` and the focused-control reveal contract.

The 2026-10-08 attempt to shrink Voice's modal while typing **failed** on iPhone: the editor became hidden and the surface turned into a mostly empty panel. That failed typing-only minimum-height override has been retired. Voice again maintains its established modal minimum and fill behavior in all states. The shared web focus provider now requests the same existing non-scroll `PreviewFocusRevealSurface` used on native, only **after** the modal's own scroll owner has been given time to scroll. When a tall modal cannot fit within the keyboard-visible viewport, focused-field visibility takes priority; Barcode's independent footer retains its stricter safe-area clamping. These are Preview shared-ownership changes, not Voice-specific keyboard offsets. Real-device/browser acceptance remains pending.

## Registered scroll owners

`PreviewFocusScrollView.web.tsx` registers the actual web scrollable node with the shared focus provider.

The native `PreviewFocusScrollView` now registers a React Native `ScrollView` with `PreviewFocusVisibilityProvider.native.tsx`. The native provider resolves the currently focused host input, checks native ancestry to select the nearest registered scroll owner, measures both rectangles, intersects the scroll owner's visible rect with the shared `safeVisibleRect`, and requests only the required scroll delta.

The native scroll owner clamps to its actual content extent. Where keyboard occlusion would make a previously fitting form unscrollable, it adds only the missing **temporary** content padding while the keyboard is present, never a permanent keyboard-height spacer. The extra padding clears when the keyboard closes. A generic `PreviewFocusRevealSurface` surrounds the floating modal panel for residual translation when scrolling itself cannot expose the field; it evaluates *after* the scroll owner, and moves nothing if the input is already visible. This is the existing reusable translation owner, not a modal-specific keyboard-offset formula. Barcode continues to use its explicitly targeted shared reveal surface unchanged.

The previous automatic `KeyboardAwareScrollView` focus pan is retired from Preview shared scroll owners. The dependency remains installed because this change does not audit or remove other consumers.

MP-IH3 creates this shared scroll-owner primitive but does not yet replace every existing screen/modal ScrollView. Broad shell/FormControl migration belongs to MP-IH4.

## Non-scrollable focus surfaces

Some focused controls live in non-scrollable surfaces, such as the Barcode camera footer.

`PreviewFocusRevealSurface` is the shared owner for those cases. It measures the actual focused input and the smallest movable surface containing that input against the MP-IH2 `safeVisibleRect`.

The focused input determines whether movement is needed. The surrounding surface is used only to clamp the correction so the temporary transform cannot create a new safe-area collision. If the input is already visible, translation is exactly zero.

The transform is temporary presentation state; it does not rewrite height, padding, margin, or the natural layout position.

## Barcode acceptance path

The Barcode manual-entry footer no longer computes its own keyboard-specific bottom offset.

Removed mechanism:

- feature-local `barcodeFooterBottom`
- `previewViewport.keyboard.inset + previewSpacing.sm`

The footer remains structurally centered in the lower camera shade and uses `PreviewFocusRevealSurface` only while the Barcode input is focused.

The old `keyboardBottomInset` / focused-footer `top` formula is removed. Visibility comes from the same focused-rect model used by scroll owners, with a non-scroll transform strategy instead of a screen-specific keyboard offset.

## Interaction evidence

The original `barcode-focus-before-typing` scenario is now marked `source-hardened`.

All six MP-IH0 interaction scenarios are therefore source-hardened at the source-contract level.

This is not a claim that browser/device runtime evidence has passed.

## Validation coverage

MP-IH3 adds pure regression coverage for:

- already-visible target -> no scroll
- below-safe-rect target -> minimum downward scroll
- above-safe-rect target -> minimum upward scroll
- scroll-owner/safe-rect intersection
- non-scroll focused-control reveal translation
- zero translation when the focused field is already visible
- clamp protection so correction cannot push the movable surface beyond the safe viewport

Architecture tests verify:

- one root focus provider inside the Preview viewport provider
- actual focused web element ownership
- registered web scroll owners
- safe-visible-rect consumption
- active-user-scroll settling
- native measured and bounded `ScrollView` focus ownership
- Barcode removal of feature-specific keyboard offset logic

## Deliberately deferred to MP-IH4

MP-IH3 does not migrate every input-bearing shared surface.

MP-IH4 will integrate the shared focus/viewport contract into the reusable owners that govern ordinary forms and modal/page scrolling, including:

- FormControl
- ModalComposerShell
- AuthLoginShell
- AuthenticatedScreenShell
- DeepPageShell
- Onboarding and their consumers

That phase should replace remaining incidental form scrolling with the shared scroll-owner primitive rather than adding local keyboard workarounds.

## Unchanged

MP-IH3 does not change:

- production auth/Firebase/billing/Brain/state
- production platform implementations
- Camera provider behavior
- Voice recording provider behavior
- business/domain logic
- Modernization visual design

The two legal-content debt edges and 26 shared static assets remain unchanged.

## Acceptance

MP-IH3 source acceptance requires:

- one Preview focus visibility provider
- actual focused element ownership on web
- registered scroll owners with minimal scroll
- active-scroll protection
- native measured scroll owner with transient, field-driven scroll capacity
- reusable non-scroll `PreviewFocusRevealSurface`
- focused input rect is the visibility authority
- Barcode-specific keyboard placement removed
- Barcode focus-before-typing marked source-hardened
- no production implementation coupling introduced

Runtime/browser/device evidence remains Pending.
