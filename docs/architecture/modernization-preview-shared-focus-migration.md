# Modernization Preview — MP-IH4 shared form/modal/page focus migration

> Historical phase record. MP-IH5 later migrated the specialized Voice composer away from its custom keyboard translation and hardened Camera/Barcode/Voice lifecycle ownership in `modernization-preview-specialized-capture-hardening.md`.

Updated: 2026-10-07

Source baseline entering phase: 46c94aa6753cac57280a2c995904a37c70c541f7

## Result

MP-IH4 moves the ordinary input-bearing Preview shells onto the viewport/focus ownership established by MP-IH2 and MP-IH3.

The migration is shared-owner-first. It does not add keyboard or focus code to individual screens.

## Shared control ownership

`FormControl` now consumes the shared focus visibility context.

On focus it requests a visibility re-check through `requestFocusedControlReveal`.

Web resolves that request against the actual focused element and its registered scroll owner. Native focus-aware scroll surfaces continue to use `KeyboardAwareScrollView` behavior.

This keeps SearchField and all FormControl consumers on one focus contract without screen-specific hooks.

## Shared scroll owner

`PreviewFocusScrollView` now exposes one cross-platform ref contract based on the standard React Native ScrollView API.

This preserves the existing authenticated-shell behaviors that need:

- measureInWindow
- scrollTo
- scrollToEnd

while native additionally supports the keyboard-controller focused-input behavior.

The web implementation registers the real scrollable DOM node with MP-IH3.

## Migrated shared shells

The following reusable owners now render `PreviewFocusScrollView` instead of ordinary ScrollView:

- AuthLoginShell
- AuthenticatedScreenShell
- DeepPageShell
- ModalComposerShell
- OnboardingFrame

Each supplies a stable semantic focus owner ID.

The authenticated shell retains its existing section-jump, Bottom Nav shrink/restore, and scroll snapshot behavior. Those are navigation/section mechanics, not a second keyboard-focus implementation.

## Consumer coverage

Because ownership is at the shared shell/control layer, existing consumers inherit the behavior without local migration logic.

This includes:

- Magic Email Login
- Search modal autofocus and search input
- Profile inline editing
- Notifications reminder input
- Support search
- Contact and Feedback forms
- Onboarding name/metric inputs
- ordinary Food/History modal FormControls
- Simulator scenario FormControls
- other FormControl consumers inside authenticated pages and modal composers

The consumer screens remain composition/data owners only.

## Modal behavior

ModalComposerShell now owns a unique focus scroll owner for its content.

Ordinary scroll-enabled modal forms therefore reveal focused controls through the shared contract.

Specialized modal surfaces that deliberately disable modal scrolling keep their existing specialized behavior until their scheduled hardening phase.

In particular, Voice remains an MP-IH5 specialized consumer and is not opportunistically redesigned in MP-IH4.

## Onboarding

OnboardingFrame now owns the focus-aware scroll surface for every onboarding step.

The inputs themselves remain shared FormControl consumers.

No onboarding-specific keyboard offset or viewport calculation is introduced.

## Deliberately unchanged

MP-IH4 does not change:

- visual design or content hierarchy
- production auth/Firebase/billing/Brain/state
- domain/business logic
- Camera provider behavior
- Voice provider or specialized composer geometry
- modal focus trap/restoration/initial-focus policy, which remains MP-IH6
- error announcement semantics, which remains MP-IH6

The two legal-content debt edges and 26 shared static assets remain unchanged.

## Acceptance

MP-IH4 source acceptance requires:

- FormControl requests the shared reveal contract
- AuthLoginShell uses PreviewFocusScrollView
- AuthenticatedScreenShell uses PreviewFocusScrollView without losing existing scroll APIs
- DeepPageShell uses PreviewFocusScrollView
- ModalComposerShell uses PreviewFocusScrollView
- OnboardingFrame uses PreviewFocusScrollView
- consumers inherit behavior without screen-local keyboard/focus ownership
- no unrelated production implementation changes

Runtime/browser/device evidence remains Pending.
