# M-PWA-03E — Toast Master Consolidation and iOS Home-Screen Icon Polish

Date: 2026-06-05

## Scope

This phase is a small continuation of the M-PWA-03 update-toast presentation work. It consolidates the toast copy/configuration source and fixes the iOS installed PWA icon border observed on the home screen.

## Root cause

### Toast master split

The previous implementation had two exported sources:

- `feedbackMessages` for message strings only.
- `feedbackToastPresets` for selected system/PWA toast behavior.

That still allowed call sites to combine copy and behavior manually, which weakened the single-master toast contract.

### iOS icon border

The Android installed PWA uses the maskable icon and looked correct. iOS uses `apple-touch-icon.png`. The previous Apple touch icon had transparent corner padding around an already rounded dark tile. iOS then rendered that transparent padding against the system icon background, creating the visible light border/halo.

## Implementation

### Toast master

`src/stores/uiStore.helpers.js` now exports one central `feedbackToastMaster` object. Each entry contains:

- `message`
- `variant`
- duration/default timing fields
- dismiss/action defaults where applicable

Existing toast messages were preserved. Existing call sites that only need the string now read from `feedbackToastMaster.<key>.message`. System/PWA notices that need behavior defaults, such as offline and update available, use the full master entry.

`feedbackMessages` and `feedbackToastPresets` are no longer exported or used by app code.

### iOS home-screen icon

`public/icons/apple-touch-icon.png` was regenerated as an opaque full-bleed 180x180 icon. The logo mark remains unchanged, but the transparent outer border was removed so iOS can apply its own icon mask without showing a light border.

`npm run pwa:validate` now checks that the Apple touch icon has no alpha channel.

## Architecture placement

- Toast copy and default toast behavior belong in `src/stores/uiStore.helpers.js`, because this is already the shared UI feedback normalization layer.
- The Apple touch icon belongs in `public/icons`, because it is platform installability metadata.
- The opaque-icon guard belongs in `scripts/validate-pwa-assets.mjs`, because it prevents future iOS icon-border regressions without runtime code.

## Manual QA

After deployment:

1. Remove the existing installed iOS PWA from the home screen.
2. Re-add fitmacros from Safari so iOS fetches the updated Apple touch icon.
3. Confirm the icon no longer shows the light border/halo.
4. Trigger the update toast or QA toast and confirm the shared warning format remains `!`, with `Dismiss` before `Reload`.

## Not changed

- No toast visual redesign.
- No new notification family.
- No service-worker behavior change.
- No offline writes or queued sync.
- No package/dependency changes.
- No Firebase, Firestore, food logging, Quick Log, Meals/templates, simulator, macro math, billing, ads, analytics, onboarding, profile, nav, or bottom-nav behavior changes.
