# M-PWA-03D — Update Toast Presentation Alignment

Date: 2026-06-05

## Scope

This patch aligns the deployed-update toast with the existing shared toast contract after live QA showed the PWA update notification still used the neutral info icon and rendered the positive action before the neutral dismiss action.

## Root cause

`NetworkStatusBanner` routed the PWA update notice through the shared toast surface, but it still configured that notice as `variant: 'info'`. `ToastNotice` therefore rendered the neutral info glyph instead of the approved warning `!` badge used for calm system-attention messages.

`ToastNotice` also rendered the primary action before the dismiss action when both actions were present. That made the PWA update toast read as `Reload` then `Dismiss`, which did not follow the approved action ordering used elsewhere: neutral/dismissive action first, positive/confirming action last.

## Implementation

- `ToastNotice` now renders `Dismiss` before the positive action when both are present.
- `NetworkStatusBanner` now uses the centralized toast preset for update availability, which sets the update notice to `warning` and keeps the approved copy/action labels together.
- Offline and update system notices now use the shared toast master from the UI feedback helper so the system notification configuration has one shared source instead of per-call-site variant/copy assembly. M-PWA-03E later consolidated this into `feedbackToastMaster`.

## Architecture boundary

This remains a shared notification-layer fix:

- Shared presentation: `src/components/ui/ToastNotice.jsx`
- Shared system/PWA notification route: `src/components/system/NetworkStatusBanner.jsx`
- Shared toast copy/preset contract: `src/stores/uiStore.helpers.js`

Do not add another banner, notification family, or feature-screen toast implementation for PWA update notices.

## Manual QA

Use staging/local QA console to compare the shared toast presentation:

```js
window.fitmacrosQa.showToast({
  variant: 'warning',
  message: 'A newer version is available.',
  persistent: true,
  dismissible: true,
  actionLabel: 'Reload',
  actionAriaLabel: 'Reload fitmacros to use the latest version',
  onAction: () => console.log('Reload action clicked.'),
});
```

Expected result:

- Warning `!` badge is shown.
- Message remains `A newer version is available.`
- `Dismiss` appears before `Reload`.
- `Reload` keeps the positive/action styling.
- Toast remains in the shared global toast layer above app surfaces.

## Not changed

- No service-worker update activation behavior changed.
- No silent reload behavior added.
- No new notification surface added.
- No toast visual redesign beyond action ordering and update variant alignment.
- No package/dependency change.
- No Firebase, logging, macro math, simulator, billing, ads, analytics, onboarding, profile, or nav behavior changed.
