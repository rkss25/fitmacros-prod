# M-PWA-05C — Offline recovery UI unification and icon centering

Date: 2026-06-06

## Purpose

Live Android and iOS installed-PWA QA showed that offline launch could still split into two different-looking recovery paths:

- Android often loaded the React runtime recovery screen.
- iOS could fall back to the static service-worker `public/offline.html` page when the React shell could not be restored offline.

Both paths are valid technically, but they must follow one product design contract.

## Source-verified changes

- `public/offline.html` now matches the approved React recovery content and layout:
  - `OFFLINE`
  - `You are currently offline.`
  - `Reconnect, then reload fitmacros.`
  - `Nothing is queued while offline.`
  - right-aligned `Reload`
- The static fallback no longer uses a separate logo-led centered marketing card, `Retry` wording, or long explanatory paragraph.
- The static fallback `Reload` button checks connection and navigates to `/today` with a cache-busted `fitmacros_recovery_reload` marker once the app origin is reachable.
- `GlobalFeedbackLayer` now honors `suppressLoading`; when the authenticated app shell is not fully entered, passive queued toasts are cleared and not rendered.
- Install icons were regenerated so the visible logo mark is centered with equal measured margins in:
  - `public/icons/fitmacros-icon-192.png`
  - `public/icons/fitmacros-icon-512.png`
  - `public/icons/fitmacros-maskable-512.png`
  - `public/icons/apple-touch-icon.png`
- `apple-touch-icon.png` remains opaque so iOS does not render a light icon border.

## Design contract

Static fallback and React runtime recovery are separate technical layers, but they must look like the same recovery surface.

Do not add a third offline notification surface.

Do not show passive offline/update toasts while a blocking startup or recovery screen is visible.

## Out of scope

- Offline writes
- Queued sync
- Service-worker cache expansion
- Firebase rules/data contract
- Package dependency changes
- Food logging, Quick Log, Meals/templates, simulator, macro math, billing, ads, analytics, onboarding, profile, nav, or bottom-nav behavior
