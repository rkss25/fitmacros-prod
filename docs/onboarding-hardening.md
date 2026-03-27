# Onboarding hardening

## Scope
- Replaced the previous one-screen `ProfileScreen` onboarding mode with a dedicated `OnboardingFlowScreen`.
- Reused the existing profile and target domain logic for validation, BMR, TDEE, recommended macros, and persistence.
- Added immutable onboarding report persistence under `users/{uid}/onboarding_records` with a stable initial snapshot record.

## Cross-platform safeguards
- Full-screen onboarding shell avoids inheriting the main app shell navigation offsets.
- Bottom action area remains stable with safe-area and keyboard inset padding.
- Numeric inputs, wheel pickers, range sliders, and step cards use shared form controls and typography tokens.
- Back navigation preserves onboarding drafts through a persisted Zustand store.

## Regression boundaries
- Existing profile editing continues to use the same underlying profile and target save actions.
- Main app shell, daily logging, templates, insights, and history flows were not changed.
- Profile now exposes the immutable onboarding snapshot without mixing it into mutable profile controls.

## Firestore changes
- Added `onboardingCompletedAt` and `onboardingReportRecordId` to the user document contract.
- Added a guarded `onboarding_records` subcollection for immutable onboarding snapshots.

- Step validation is scoped to the current question so users are not blocked by future unanswered fields.
- Option-based onboarding questions now use wheel-style pickers, and birth date uses a custom day / month / year wheel to avoid browser-native calendar inconsistencies.
- Current weight and target weight now use bounded sliders for a more tactile and guided first-run experience.
