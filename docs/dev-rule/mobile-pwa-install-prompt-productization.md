# M-PWA-08 — Install prompt productization and measurement

Date: 2026-06-06

## Status

Implemented as a conservative, non-intrusive productization pass.

M-PWA-08 keeps the current approved entry point: the user chooses install from **More > Install App**. It does not add an automatic pop-up, onboarding interruption, global banner, analytics event, package dependency, or new notification family.

## Product contract

- Install suggestions must be user-controlled and calm.
- The More menu remains the first install surface.
- Android/desktop Chrome may use the native `beforeinstallprompt` flow when available.
- iOS Safari continues to use the install guidance screen because iOS does not expose the same native prompt event.
- Installed users should not see install prompts.
- Accepted or recently dismissed users should not be prompted again.
- Any future proactive CTA must be separately approved and gated by usage/context.

## Local measurement only

The implementation records install surface and outcome state locally for QA/debugging:

- install surface shown;
- last install surface;
- surface shown count;
- accepted/dismissed/error outcome;
- outcome timestamp.

This is not an analytics integration. No GA, consent, ads, billing, or external measurement semantics were changed.

## Source ownership

- `src/lib/pwa/pwaRuntime.js` owns local install measurement storage helpers.
- `src/lib/pwa/installPromptStore.js` owns native prompt capture, outcome recording, and state publication.
- `src/lib/hooks/usePwaInstallPrompt.js` exposes controlled prompt state/actions to UI.
- `src/features/more/MoreOverlay.jsx` owns the approved install entry point.
- `src/features/more/PwaInstallHelpScreen.jsx` owns iOS/manual install guidance.
- `scripts/validate-pwa-install-productization.mjs` guards the install productization contract.

## Deferred

The following remain deferred until separately approved:

- post-onboarding install CTA;
- after-N-logs install CTA;
- analytics event tracking;
- consent-aware install measurement;
- screenshots/tutorial assets;
- any dependency-backed browser automation for install flows.
