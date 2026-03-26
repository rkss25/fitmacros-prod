# Mobile Web Launch Checklist

This checklist is the Phase 7 guardrail for FitMacros web-first launch. It is intentionally focused on real-phone browser safety and non-regression execution.

## Devices
- iPhone Safari
- Android Chrome

## Critical smoke flows
1. Login and redirect recovery
2. Dashboard initial load
3. Quick Log keyboard interaction
4. Template save / edit / delete prompt
5. Auto-log persistence after refresh
6. Premium upgrade and Stripe return
7. Logout and relogin

## What to verify on phone browsers
- no horizontal overflow
- no clipped cards or CTA buttons
- sticky top/bottom chrome does not hide key actions
- keyboard does not cover focused inputs
- scroll remains stable after focusing inputs
- Stripe checkout return lands safely back in-app
- post-checkout state shows either Premium confirmation or a safe syncing message

## Release rule
Only fix proven issues. Prefer shared layout, shared spacing, and shared viewport safeguards before touching individual screens. Limit screen-specific changes to Dashboard and Insights only when testing proves they are necessary.

## Google auth launch guardrail
- Deployed mobile browsers must use Firebase redirect-based Google sign-in.
- Desktop browsers can remain popup-first.
- Local preview hosts should remain popup-first to avoid breaking rapid development loops.
- Confirm every deployed domain is added to Firebase Authentication > Settings > Authorized domains before launch.

## Google auth redirect hardening

- Keep `VITE_FIREBASE_AUTH_DOMAIN` on the Firebase handler domain (`fitmacros-219b1.firebaseapp.com`), not the staging or production vanity domain.
- After any Vercel environment-variable change, force a fresh redeploy before retesting mobile sign-in.
- The client auth bootstrap must use explicit browser persistence plus the popup/redirect resolver so redirect-based sign-in can restore the session on mobile browsers.
- Redirect completion must wait for Firebase auth-state hydration before route guards decide whether the user is logged in.



## Shared date-input rule
- Use `FormattedDateField` as the only date-input primitive across the product.
- Range-based screens should compose two `FormattedDateField` controls rather than maintaining a second hidden-input date-picker implementation.
- Keep the native `input[type="date"]` mounted as the real tap target on mobile web; do not move back to a button-triggered hidden-input pattern because it is unreliable on actual mobile browsers.


## Shared date field hardening

- Keep `FormattedDateField` as the single shared date-input primitive for onboarding, profile, simulator, template auto-log, history, and insights.
- The visible field shell must open the picker through the native input with `showPicker()` when available and `focus()` / `click()` fallback for desktop browsers.
- Do not regress to a mobile-only hidden-input approach that works only on physical phones but breaks desktop web or desktop device emulation.
- Error and recovery buttons must keep explicit text-fill colors so light theme actions remain readable on WebKit browsers.

- [ ] Confirm embedded/in-app browsers show a browser-guidance message instead of attempting unsupported Google sign-in.
- [ ] Confirm onboarding remains vertically scrollable on Android Chrome, including with the software keyboard open.

- Shared text-entry controls now use a single mobile-safe input sizing path. Audit covered all JSX screens/components containing input/select/textarea elements, and interactive text/search/number/date/select fields were migrated to shared control classes so iOS Safari can enforce a 16px minimum without affecting checkboxes, radios, buttons, or desktop typography.

- Bottom composer mobile rule: when open, lock background scrolling, prevent viewport recentering for fields inside the composer, and avoid applying keyboard inset twice when the visual viewport is already reduced by the on-screen keyboard.
- Inline async action rule: use circular icon controls for compact log/delete actions and keep feedback localized to the triggering control.

- Regression guardrail: when extending inline async action states, verify all touched screens retain their existing shared component imports and that menu-trigger transitions cover both log and delete paths where the trigger remains visible after selection.

- Shared composer rule: Quick Add, History Adjustment, and Template Auto-log must continue using the same composer shell and the same footer action bar; do not reintroduce screen-specific close/cancel/confirm styling.
- Shared icon-action rule: icon-only actions should use the shared subtle circular button behavior, including row menus, delete triggers, and composer action buttons.
- Deferred delete rule: delete interactions in Today, History, and Templates must keep the row visible through spinner and success states before removal; do not remove items immediately after the loading state.
- History adjustment row rule: adjustment entries should stay on the shared food-entry row treatment with no highlight card variant and no timestamp/action overlap.

- Composer audit: Quick Add and template builder must use the shared `BottomComposer.footer` action rail, not an in-body action bar, so keyboard spacing stays consistent on iPhone Safari.

- Shared keyboard-open chrome behavior now hides the top nav and bottom nav while the mobile keyboard is active. Shared icon buttons also route all glyph states through the same centered wrapper and suppress sticky hover highlighting on touch devices.
