- Centered modal overlays now stay visually centered by default and switch to keyboard-safe alignment only while the virtual keyboard is open on touch devices.
- iOS form controls now force a 16px text floor through both coarse-pointer and WebKit-touch targeting to prevent Safari auto-zoom in Quick Add, onboarding, and shared forms.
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

## Scroll-shell hardening

- Keep the main app, onboarding, and public-page vertical scroll regions inside absolute-positioned shell containers instead of viewport-fixed overflow layers, because several mobile browsers intermittently drop scroll gestures and native pickers inside fixed scrolling panes.
- Preserve `-webkit-overflow-scrolling: touch`, explicit top/bottom insets, and `touch-action: pan-y pinch-zoom` on shared scroll regions so touch scrolling remains stable on iPhone Safari, Android Chrome, and desktop device emulation.


## March 25, 2026 hardening follow-up

- Google auth return flow now keeps the app in a loader state while redirect sign-in is still resolving, preventing a brief jump back to the login screen on mobile browsers.
- Centered modal overlays now use a shared scroll-safe overlay surface with internal vertical scrolling and safe-area padding, covering Quick Add, template builder, and history adjustment flows more reliably on iPhone Safari.
- Global feedback loader now renders above modal overlays and shows the active save message so save actions do not look frozen when a composer is still open.

- 2026-03-25 overlay hardening follow-up: modal sheets now use a single scroll surface to avoid iOS Safari dead-zone / "wall" behavior in Quick Add and template composer flows.
- 2026-03-25 form-control hardening: touch devices now force 16px input/select/textarea text to prevent Safari auto-zoom during onboarding and composer entry.

## 2026-03-25 regression guardrail update

- do not apply global `appearance: none` or 16px iOS zoom-prevention rules to checkbox/radio inputs; keep those rules scoped to text-entry controls so composer toggles remain visible across Quick Log, Templates, and other shared forms

