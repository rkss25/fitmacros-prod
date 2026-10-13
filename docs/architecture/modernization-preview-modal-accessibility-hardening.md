## 2026-10-13 — Role-based corners in canonical Preview primitives

The authenticated geometry token owner now includes modalRadius 24, fieldRadius 14 and compactControlRadius 12, alongside previously approved primaryRadius 22 and insetRadius 16. The shared FormControl input and its SVG notch path both consume fieldRadius, ensuring the top-border label gap and rounded field match. The shared ModalComposerShell, details/confirmation variants and popovers use their semantic radius roles; canonical PreviewSurface and existing pills/actions retain their distinct intentional rounded geometry.

Voice consumes the shared modal footer and focus-scroll and does not add a second focus, form, keyboard or modal primitive. These are source implementation rules only; runtime/device acceptance remains pending.

# Modernization Preview — MP-IH6 modal and accessibility hardening

Updated: 2026-10-08

Source baseline entering phase: 073c812b9a1182ee55b18511e26932ebffc435c5

## Result

MP-IH6 hardens the shared modal, form-error and tab keyboard contracts without changing the approved Modernization Preview visual design.

The phase builds on:

- MP-IH2 shared viewport ownership
- MP-IH3 focused-control visibility
- MP-IH4 shared form/modal/page focus owners
- MP-IH5 specialized Camera/Barcode/Voice lifecycle ownership

## Shared modal accessibility scope

Web modal behavior now belongs to:

- `interaction/modal/modalAccessibility.contract.ts`
- `interaction/modal/modalAccessibility.web.ts`
- `interaction/modal/usePreviewModalAccessibilityScope.web.ts`

The native counterpart keeps the same API while React Native `Modal` and the existing `accessibilityViewIsModal` semantics remain the native platform owner.

`ModalComposerShell` supplies one stable modal scope ID and consumes this shared behavior.

## Web focus scope and trap

When a shared modal opens on web:

- the previously focused trigger is captured
- the modal scope is assigned `role="dialog"` and `aria-modal="true"`
- a shared accessible label is assigned
- initial focus follows the modal policy
- Tab and Shift+Tab cannot escape the scope
- script-driven focus that tries to leave the scope is brought back inside
- if a modal has no focusable child, the dialog scope itself is the fallback focus target

The implementation does not create a screen-specific focus trap.

## Initial-focus policy

`ModalComposerShell` now exposes:

- `initialFocus: 'first' | 'none'`
- `initialFocusTargetId`

The default policy is `first`.

A target ID takes priority when it resolves inside the modal scope.

Search is migrated to this policy:

- its previous local `autoFocus` is removed
- the Search input has a stable native/web ID
- `ModalComposerShell` targets that ID on open

This keeps initial focus under the modal owner.

## Trigger focus restoration

When the web modal closes, the modal hook restores focus to the element that opened it when:

- that trigger still exists
- no other shared modal has replaced the closing modal

This avoids restoring focus behind a newly opened modal.

## Background isolation

While a shared web modal is open, sibling background branches outside the modal scope are temporarily:

- `aria-hidden="true"`
- `inert = true`

Their previous values are restored when the modal closes.

The modal backdrop remains inside the modal scope, so pointer dismissal remains available.

## FormControl error semantics

`FormControl` now owns shared error IDs and description relationships.

On web:

- `aria-invalid` marks invalid controls
- `aria-describedby` points to helper/error content
- `aria-errormessage` points to the current error

Across platforms, rendered error copy is exposed as an alert/polite live region.

Native accessibility hints also include the current error text so the focused control and its error remain connected without screen-specific code.

The existing visual error border remains unchanged.

## Shared tab and segmented-control keyboard behavior

The canonical tab/segmented owner now supports roving keyboard focus on web.

Supported keys:

- ArrowRight / ArrowDown
- ArrowLeft / ArrowUp
- Home
- End

Disabled tabs are skipped.

The model is owned by:

`interaction/controls/rovingTabs.ts`

and consumed by the shared SegmentedControl, QuickFilterRow and RangeSelector paths.

Mouse/touch behavior and the existing visual indicator remain unchanged.

## Shared application error announcement

`AppStateView` now exposes the existing error presentation as an accessibility alert/polite live region when its state is `error`.

Loading and empty states retain their existing semantics and appearance.

## Reduced motion

MP-IH6 does not replace the existing Preview motion owner.

The shared modal still reads `motion.reducedMotion`, and this phase does not add independent animation timing or accessibility-specific motion branches.

## Deliberately unchanged

MP-IH6 does not change:

- modal visual design
- Camera/Barcode/Voice presentation or provider behavior
- production auth/Firebase/billing/Brain/state
- business/domain logic
- Preview navigation behavior
- approved motion timing or visual hierarchy

Anchored popovers keep their lighter non-modal interaction model; full dialog trapping is only applied to `ModalComposerShell`.

## Validation

Source regression coverage now includes:

- modal tabbable collection
- Tab and Shift+Tab wrapping
- non-interference with internal Tab movement
- background inert/aria-hidden restore
- roving-tab selection and disabled-item skipping
- modal ownership/source architecture
- Search initial-focus ownership
- FormControl error relationships/live announcement
- shared AppStateView error announcement

## Acceptance

MP-IH6 source acceptance requires:

- one shared web modal focus scope/trap
- trigger focus restoration
- shared initial-focus API
- Search migrated away from local autoFocus
- web background isolation with restoration
- FormControl error relationships and announcements
- shared tab/segmented keyboard navigation
- reduced-motion ownership preserved
- no unrelated production implementation changes

Runtime/browser/device evidence remains Pending.

## 2026-10-11 — Shared outlined floating-label presentation

The canonical `FormControl` now renders its label as a visual, non-interactive element inside the same outlined field. Empty/blurred labels are in-field; focused and filled labels shrink and overlap the upper-left border. The label itself is transparent, with no separate painted background or chip (the input outline remains visible beneath its text). `Animated.timing` respects reduced-motion preference. The input keeps a stable accessibilityLabel, nativeID and all existing error/helper semantics. No second `TextInput`, focus hook, screen-specific keyboard offset, viewport transformation, or modal implementation was introduced.

The Manual Food editor and its editable metric cells consume `FormControl`, and `FoodNutritionBoxes` remains the single nutrition-card skeleton across read-only and editable contexts. Existing Barcode and Voice iOS keyboard issues stay OPEN / DEFERRED; source changes do not establish device success.

## 2026-10-11 — Transparent label outline-notch refinement

After the transparent-label corrective landed, `FormControl` now renders a measured stroke-only top-border notch while its label floats. The outline uses the already-declared `react-native-svg` dependency and preserves the original rounded field geometry and focus/error stroke color. The floating `Animated.Text` remains transparent; no label background or separate card is rendered. The notch persists during the return animation and closes only after an empty/blurred label settles.

All labeled Preview `FormControl` consumers inherit the same behavior. The sole `PreviewTextInput` owner, focus reveal, accessibility labels/alerts, error helpers and reduced-motion contract are unchanged. Source-level checks do not establish browser/device acceptance; outstanding iPhone Barcode/Voice keyboard placement issues remain OPEN / DEFERRED.
