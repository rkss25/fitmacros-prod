# Input Validation Hardening Status

Source of truth for this update: the latest repository uploaded for the input validation pass, then the approved in-session changes delivered from it.
Older prompts and reports are reference only and must not override the current code.

## Completed in INPUT-01 through INPUT-09 one-pass implementation

- History adjustment calories now use an explicit semantic validation key (`adjustmentCalories`) instead of inferring limits from the DOM field name.
- History adjustment macro fields keep the shared `adjustmentMacroG` limits.
- Profile/onboarding goal selection now follows current weight versus target weight instead of allowing silent contradictions.
- Profile domain validation rejects a saved profile whose goal contradicts the current/target weight relationship.
- Onboarding goal choices show only the weight-aligned goal as selectable and explain that the target weight should be changed first if the goal changed.
- Profile edit surfaces disable contradictory goal options and show the same explanation.
- Public form fields honor `as="select"` and `as="textarea"`, support disabled/error accessibility attributes, and support the attachment setter contract used by Contact and Feedback forms.
- Shared input creation is now centralized for the repeated text, number, select, textarea, read-only, checkbox, file, honeypot, and composer field-block patterns through `src/components/ui/SharedFormControls.jsx`.
- Specialized input-like controls now share the same accessibility contract through `src/components/ui/sharedInputA11y.js` without changing their visual design.
- Meal composer, History adjustment composer, Profile edit composer, Profile common controls, Projection profile/target fields, public forms, custom range date wrappers, recurring template date wrappers, and onboarding name input now use the shared input primitives where they are normal form fields.

## INPUT-11 onboarding input variant

- Onboarding now uses an explicit `variant="onboarding"` on the shared text entry control for the name step.
- The variant keeps onboarding inside the shared input architecture while allowing the larger onboarding input typography needed by the oversized rounded field shell.
- The onboarding variant must also win inside the iOS/mobile zoom guard in `src/styles/globals.css`; normal controls keep the 16px zoom-safe fallback, but `.fm-text-entry-control.fm-text-entry-control--onboarding` keeps `--app-type-onboarding-input-size`.
- Do not replace onboarding normal text/number fields with local raw inputs for typography changes. Add or reuse a shared input variant instead.
- The variant is visual-size only; it does not change validation rules, limit keys, mobile keyboard behavior, or onboarding flow logic.

## Architecture notes

- Numeric field limits remain centralized in `src/domain/inputLimits.js` and applied through `src/lib/forms/inputBounds.js`.
- Repeated field construction belongs in `src/components/ui/SharedFormControls.jsx`, not inside screen-specific composers.
- Screen-specific layout remains in the screen/component CSS modules; the shared controls own repeated control semantics, limit forwarding, mobile input mode, disabled/read-only states, checkbox/file/honeypot construction, and accessibility wiring.
- Domain-level profile consistency belongs in `src/domain/profile.js` because profile and target writes depend on that relationship.
- Screen-level UI affordances may disable contradictory goal options, but write protection must remain in the domain layer.
- Specialized controls remain intentionally separate when they are not normal form fields: date picker internals, range slider internals, onboarding precision/ruler slider internals, and search field composition. These controls now consume the shared input accessibility helper so labeling, described-by wiring, invalid state, disabled state, and mobile input intent remain consistent without forcing a visual redesign.
- The History adjustment fix intentionally avoids changing adjustment math, daily log storage, or Firebase contracts.

## Follow-up caution

- Do not collapse specialized controls into `SharedFormControls` unless their behavior is truly the same as a standard text/number/select/textarea/read-only/checkbox/file field. Keep unique visual controls specialized, but route their labels, helper/error IDs, invalid state, and mobile input intent through the shared contract.
- Simulator/projection math was not changed; only the repeated field primitives around projection inputs were standardized.
- Future input changes should add validation intent through `limitKey` and should not infer domain meaning from DOM `id` or `name`.

## PROFILE-DISPLAY-01 — Profile display-value standardization
**Date:** 2026-06-10
**Type:** profile display architecture / formatting consistency

### Changed
- Added `src/features/profile/lib/profileDisplay.js` as the single formatter/model layer for Profile read-only display values.
- Centralized Profile display name, Birth Date, Gender, Height, Weight, Activity, BMR, TDEE, Target, macro, mini-stat, and onboarding baseline field construction.
- Aligned Profile Birth Date display with the shared date-field display format (`dd-Mmm-yyyy`) without changing the visual layout.
- Preserved the existing Profile visual shell (`SummaryFieldSection`, `SummaryFieldCard`, `ProfileOverviewPanel`, and `ProfileOnboardingBaselineCard`).
- Added targeted tests for the Profile display model so date/unit/empty-value/goal/gender/activity formatting does not drift back into screen-local logic.

### Scope
- Profile display-value formatting and read-only field construction only.
- No CSS, visual redesign, input behavior, validation limits, domain math, onboarding flow order, Firebase rules/data contract, billing, ads, analytics, PWA/service-worker, nav, or toast behavior changed.


## AUTH-01 account switching note

- The INPUT-11 onboarding input variant remains present and should not be removed during auth or publishing fixes.
- Google sign-in now asks Google for account selection through the shared provider custom parameter (`prompt: select_account`).
- Logout clears pending Google redirect handoff state before and after Firebase sign-out, then resets local auth/bootstrap state so installed PWA sessions do not keep stale app-side account state.
- This is an auth hardening change only; it does not change shared input styling, onboarding input typography, validation limits, PWA/service-worker behavior, or visual design.


## BILLING-01 Paddle sandbox billing foundation

- Paddle is now the only active Premium checkout provider for the web/PWA sandbox path.
- Legacy card-processor code paths were removed from client and Firebase Functions; only Paddle-marked backend entitlements activate Premium.
- Paddle checkout configuration is environment-driven and must not hardcode secrets or price IDs in source code.
- Frontend public values belong in Vite env variables: `VITE_PADDLE_ENV`, `VITE_PADDLE_CLIENT_TOKEN`, `VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID`, and `VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID`.
- Backend private values belong in Firebase Functions secrets/env: `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_ENV`, `PADDLE_ALLOWED_ORIGINS`, `PADDLE_PREMIUM_MONTHLY_PRICE_ID`, and `PADDLE_PREMIUM_ANNUAL_PRICE_ID`.
- Paddle webhook events must be signature verified before any entitlement write.
- Premium entitlement remains the app source of truth for feature gates and ad-free behavior. Billing-provider-specific IDs are mirrored into private billing/profile state, but UI gates must continue reading the normalized entitlement model.
- The approved onboarding input variant and profile display standardization remain part of the current source of truth and must not be rolled back during billing work.
