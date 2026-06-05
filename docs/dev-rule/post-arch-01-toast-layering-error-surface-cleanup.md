# POST-ARCH-01 — Toast Layering and Error Surface Cleanup

## Phase status

Completed.

## Source-of-truth rule

This pass builds on the approved ARCH-06 through ARCH-10 combined repo. It does not roll back Firebase Lite, the operation runner migrations, or the approved bottom-nav/composer behavior.

## Goal

Use one shared toast notification system for all non-form app feedback and guarantee that toast feedback appears above composers, dialogs, bottom sheets, backdrops, and blurred app content.

## Rules confirmed in this pass

- Form validation errors stay inside forms.
- Transaction feedback uses the shared toast system.
- System/app feedback uses the shared toast system.
- No separate system notice component was introduced.
- No separate banner UI is rendered for offline/update states.
- Passive read/system errors should not be rendered inside primary app cards.

## Implementation summary

### Shared toast layer

`ToastNotice` now supports:

- auto-dismiss messages
- persistent messages
- dismissible messages
- optional action button
- document-level portal rendering
- z-index above composer/dialog/modal surfaces

The toast remains visually the same toast family. The change is layering and capability, not a new notification variant.

### Network/update bridge

`NetworkStatusBanner` no longer renders banner markup. It now acts as a compatibility bridge that observes offline and PWA-update state, then routes feedback into the shared toast store.

### Dashboard/History passive errors

Dashboard and History no longer render inline `InlineNotice` for passive data errors. When an error state exists, the screen requests a persistent dismissible toast and clears the local error when the user dismisses the toast.

### QA trigger

In dev, local, StackBlitz/WebContainer, and staging runtime, this pass exposes:

```js
window.fitmacrosQa.showToast({
  variant: 'error',
  message: 'Couldn’t save. Try again.',
  persistent: true,
  dismissible: true,
});

window.fitmacrosQa.clearToast();
```

This is intentionally scoped to test/dev/staging-safe environments and is not meant for production user workflows.

## Manual QA checklist

1. Open any normal authenticated screen and run the QA trigger for a success toast.
2. Open a composer or bottom-sheet form and run the QA trigger for an error toast.
3. Confirm the toast appears above the composer and is not blurred.
4. Confirm Dismiss works on persistent dismissible toasts.
5. Confirm normal success toasts still auto-dismiss.
6. Trigger/observe offline state and confirm it appears as a shared toast, not a custom banner.
7. Confirm Dashboard and History no longer show inline system/data error cards.
8. Confirm field-level validation messages still appear inside their forms.

## Guardrails

- Do not add another notification component family.
- Do not bring back page-level passive-read error banners in primary app cards.
- Do not move form validation errors into toasts.
- Do not lower the toast z-index below composer/dialog/modal layers.
- Do not use raw Firebase/security/network wording in user-facing toast copy.
