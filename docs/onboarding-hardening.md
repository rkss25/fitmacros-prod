# Onboarding hardening

## March 27, 2026 refresh

### Active source of truth

The live onboarding flow is `src/features/profile/OnboardingFlowScreen.jsx`.

The deprecated duplicate onboarding implementation under `src/features/onboarding/` was removed to stop drift and prevent future edits from landing in the wrong flow.

### What was hardened

- Removed the duplicate onboarding implementation so the repo now has a single onboarding source of truth.
- Rebuilt the active onboarding layout into a full-screen centered stage instead of a framed card or modal-like container.
- Reduced typography density across onboarding to match the smaller, cleaner direction requested by product.
- Removed the large “Guided setup” heading and other unnecessary top explanatory chrome.
- Standardized brand casing to `fitmacros` within onboarding copy and CTAs.
- Reworked the name step input into a compact rounded input surface.
- Reworked reel controls so they display five visible rows, avoid duplicate values, and support cleaner wheel/touch stepping.
- Rebalanced the DOB step into three equal columns with day, month, and year labels.
- Rebuilt numeric slider controls so the displayed value is editable and remains synchronized with the slider.
- Tightened slider ranges to more realistic human and nutrition bounds.
- Replaced the explanatory recommendation text under sliders with a visual center marker and aligned labels.
- Preserved profile save, target save, immutable onboarding record save attempt, completion handoff, and local draft persistence.
- Preserved the real app tab icons for the onboarding orientation steps by continuing to derive them from `src/app/navigation.js`.

### Risks handled

- Onboarding completion still tolerates immutable baseline save failure without blocking user entry.
- Local draft persistence version was bumped to invalidate stale oversized-layout drafts.
- Tab handoff still routes the user to dashboard after successful completion.

### Manual verification checklist

- Verify no onboarding step requires vertical scrolling on iPhone Safari standard viewport.
- Verify wheel and touch interaction for reel controls on desktop and mobile browsers.
- Verify centered numeric entry updates the slider and blur/enter commits correctly.
- Verify the completion flow still saves profile, target, and onboarding completion state.
- Verify onboarding entry lands on the Today tab after finish.
