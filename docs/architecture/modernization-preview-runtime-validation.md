# Modernization Preview — MP-IH7 runtime validation evidence

Updated: 2026-10-08

Current source checkpoint: e38249cbb3755c63602205d9ad6ecb2379a15841

Current production deployment: dpl_8JGUbFsfcjmfPYUpPXYVShEPBJ8a

Desktop Chrome smoke source checkpoint: 70446a59a324049254c9973174827daae9c6cd92

Desktop Chrome smoke deployment: dpl_4vfVrYanvZPs1jDrgSUP9qt7udtR

## Result

MP-IH7 is an evidence phase plus narrowly scoped runtime-accessibility corrections discovered while validating the deployed Preview.

This record separates:

- current source/deployment readiness
- browser behavior that was actually executed
- source-only regression coverage
- gates that remain Pending

A Pending item is not a failure and must not be relabeled as passed until the corresponding environment is genuinely exercised.

## Current production checkpoint

Status: **Passed**

Vercel reports source SHA `e38249cbb3755c63602205d9ad6ecb2379a15841` as deployment `dpl_8JGUbFsfcjmfPYUpPXYVShEPBJ8a`.

The deployment state is READY.

Production aliases include:

- fitmacros.app
- www.fitmacros.app

Framework reported by Vercel: Vite.

The current IH7 source delta adds explicit web `aria-selected` state to:

- authenticated Bottom Nav destinations
- shared segmented/tab controls
- QuickFilterRow tab items
- RangeSelector tab items

and includes source regression coverage in `webTabSemanticsArchitecture.test.ts`.

## Production route reachability

Status: **Passed on the browser-smoke deployment**

An isolated runtime runner made real HTTPS requests to:

- https://fitmacros.app/
- https://fitmacros.app/modernization

Both returned **HTTP 200**.

These requests were executed while production was serving source checkpoint `70446a59a324049254c9973174827daae9c6cd92` through deployment `dpl_4vfVrYanvZPs1jDrgSUP9qt7udtR`.

The later `aria-selected` checkpoint is separately verified as READY by Vercel, but the external HTTP runner was not rerun after that narrow delta.

## Desktop Chrome — Preview Login

Status: **Passed for the exercised login surface**

Chrome-for-Testing version **141.0.7390.78** loaded:

https://fitmacros.app/modernization

The exercised deployment was `dpl_4vfVrYanvZPs1jDrgSUP9qt7udtR`.

Observed runtime result:

- HTTP status 200
- Preview Login rendered
- fitmacros public chrome rendered
- Magic Email input rendered
- Google and Facebook Preview provider controls rendered
- no dialog was unexpectedly open
- **zero console warnings/errors**
- **zero page errors**

The rendered login input exposed the expected accessible label: `Email address`.

This is real browser runtime evidence, not a source-string or jsdom assertion.

## Explicit web tab selected state

Status: **Source-hardened; runtime rerun Pending**

During IH7, the shared web tab semantics were tightened so React Native Web does not rely solely on `accessibilityState.selected` mapping.

The current source explicitly emits `aria-selected` for:

- Bottom Nav
- SegmentedControl
- SelectionPill when used as a tab
- RangeSelector options and custom-range tab

This correction is present in current source checkpoint `e38249cbb3755c63602205d9ad6ecb2379a15841`.

The current Vercel deployment is READY.

A fresh authenticated browser pass against this exact delta remains Pending.

## Authenticated Preview interaction matrix

Status: **Pending**

The Preview intentionally supports `?entry=main` for direct authenticated Preview entry.

The isolated runtime sandbox expired before the authenticated interaction pass could be executed.

No application failure was observed. The expiration was an external runner-lifecycle limitation.

The following desktop browser interactions therefore remain Pending:

- authenticated Home render
- responsive wide/narrow transition
- Search initial focus
- modal Tab / Shift+Tab containment
- modal trigger focus restoration
- background inert / aria-hidden behavior
- segmented/tab Arrow/Home/End navigation
- runtime verification of explicit `aria-selected`
- FormControl runtime error relationship verification
- Barcode focus-before-typing runtime verification
- Photo Camera permission/capture flow
- Voice permission/record/transcribe lifecycle

## Browser runner notes

The runtime browser tooling was kept outside the fitmacros repository.

Playwright browser installation was unavailable for the isolated sandbox image because the sandbox identified itself as Ubuntu 26.04, which the attempted Playwright package did not support.

A separate Puppeteer/Chrome-for-Testing runner was successfully installed and used for the executed desktop Chrome Login evidence.

No browser-runner dependency was added to fitmacros.

## Mobile web / installed PWA

Status: **Pending**

Not executed in this environment.

Still required:

- iOS Safari
- installed iOS PWA
- Android Chrome
- installed Android PWA
- safe-area behavior
- bottom-navigation clearance
- software-keyboard behavior
- orientation restoration
- modal focus containment with software keyboard
- Photo / Barcode / Voice permission lifecycle

## iOS native

Status: **Pending**

Not executed in this environment.

Still required on simulator and/or physical device as appropriate:

- safe-area behavior
- native Back/navigation behavior
- Photo camera capture / flash / lens switching
- Barcode scanning and manual-entry keyboard
- image library
- Voice microphone permission and background/resume lifecycle
- portrait / landscape modal geometry
- VoiceOver modal focus, error announcement and segmented-control navigation

## Android native

Status: **Pending**

Not executed in this environment.

Still required on emulator and/or physical device as appropriate:

- system-navigation clearance
- hardware Back
- Photo camera capture / torch / front-back switching
- Barcode scanning and manual-entry keyboard
- image library
- Voice microphone permission and lifecycle
- portrait / landscape modal geometry
- TalkBack modal focus, error announcement and segmented-control navigation

## Source-validator corrective finding

During MP-IH7, the cross-platform validator was found to retain one obsolete pre-IH5 Voice assertion requiring:

- `spaceBelowModal`
- direct `previewViewport.keyboard.inset`
- direct `previewViewport.visual.top`

Those tokens were intentionally removed by MP-IH5 when Voice migrated to the shared focus-visibility contract.

The validator is corrected in this phase to require the current Voice ownership instead:

- shared modal geometry
- `PreviewFocusVisibilityLift`
- `usePreviewOperationGuard`
- `usePreviewAppActivity`

and to explicitly forbid restoration of the retired custom keyboard-offset model.

No Voice application implementation change was required for this correction.

## Acceptance status

MP-IH7 currently establishes:

- current production deployment readiness — Passed
- production route reachability on the executed smoke deployment — Passed
- desktop Chrome Preview Login smoke — Passed
- login-surface console/page-error check — Passed
- explicit web tab selected-state source hardening — Passed
- authenticated desktop interaction matrix — Pending
- mobile web / installed PWA — Pending
- iOS native — Pending
- Android native — Pending

This phase must not be described as full cross-platform runtime acceptance.

It is a verified runtime-evidence checkpoint with remaining browser/device gates explicitly preserved.
