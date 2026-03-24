# FitMacros release QA checklist

## Launch blockers

- [ ] Auth works for new and returning users
- [ ] Onboarding completes successfully
- [ ] Profile save works
- [ ] Macro target save works
- [ ] Meal template create/delete works
- [ ] Food logging create/delete works
- [ ] Daily totals remain accurate
- [ ] No white screen on app boot
- [ ] No runtime console crashes during normal usage
- [ ] Firebase env configuration loads correctly
- [ ] Firestore rules are deployed and validated
- [ ] Premium state is not treated as backend-secure until backend verification is live

## High-priority checks

- [ ] Top navigation routes correctly to Go Premium and Notifications
- [ ] Profile is reachable from More
- [ ] Bottom navigation routes correctly to Today, History, Quick Log, Insights, and More
- [ ] Quick Log overlay bridge opens and closes without trapping navigation state
- [ ] More screen exposes Profile, Meals, Simulator, theme toggle, and sign-out correctly
- [ ] More root shows the compact list-first layout without the extra Settings/More/Shortcuts header block
- [ ] More row labels use regular 14px type and remain aligned in both themes
- [ ] Embedded Terms / Privacy / FAQ / Support pages show a single compact page header only
- [ ] Opening Terms, Privacy, FAQ, Support, and other More subpages does not trap bottom navigation state
- [ ] Tapping Today / History / Quick Log / Insights after opening a More subpage always replaces content correctly
- [ ] Signed-out legal/support/company pages render inside public chrome with fixed top bar and centered footer
- [ ] Today shows Calories as the primary surface
- [ ] Today Logged / Target / Progress metrics remain accurate
- [ ] Today macro rows exclude Calories and show correct values
- [ ] Today log section hide/show behavior works correctly
- [ ] History filter rail remains visible while scrolling
- [ ] History 7D / 14D / 30D / All / Date Range controls behave correctly
- [ ] History premium locks behave correctly for non-premium users
- [ ] History expanded rows load correct entries and remain readable
- [ ] History load-more works correctly for All history
- [ ] Screen lists no longer trap vertical mobile scrolling in Today / History / Meals
- [ ] Free-plan template limits behave correctly
- [ ] Locked feature messaging is clear
- [ ] Error notices are understandable
- [ ] Loading states appear in the correct position
- [ ] Empty states feel polished
- [ ] Insights render without layout breakage
- [ ] App works after refresh
- [ ] App works with slow network
- [ ] App works after sign-out/sign-in cycle

## Visual QA

- [ ] Branding is consistently `fitmacros`
- [ ] Typography uses only the locked 32 / 20 / 14 / 12 / 11 scale in updated surfaces
- [ ] Informational page headers use 14px titles and 13px supporting copy
- [ ] Updated dark and light themes use neutral surfaces without the earlier bluish cast
- [ ] Cards, radii, and spacing are visually consistent
- [ ] Go Premium has a premium visual treatment without clashing with the theme
- [ ] Notifications is icon-only and not boxed like a standard button
- [ ] Today no longer feels editorial or card-heavy
- [ ] Today primary metric hierarchy is obvious at first glance
- [ ] Today macros card uses compact row formatting
- [ ] History filters no longer feel like large cards
- [ ] History rows feel compact and easy to scan
- [ ] No visible scrollbars appear across updated screens
- [ ] Premium screen feels compact and not card-heavy
- [ ] Ad placeholders do not break layout

## Observability QA

- [ ] App open event fires
- [ ] Page view events fire
- [ ] Profile save event fires
- [ ] Macro save event fires
- [ ] Template create/delete events fire
- [ ] Food log create/delete events fire
- [ ] Premium gate events fire
- [ ] Error events are captured when failures are simulated

## Observability operations

- [ ] Remote observability ingest is configured for the deployed environment
- [ ] `client_observability_record` appears in Functions / Cloud Logging after a smoke event
- [ ] Auth failure path produces a visible backend telemetry record
- [ ] Billing failure path produces a visible backend telemetry record
- [ ] Startup diagnostics warnings can be observed outside the browser

## Test readiness

- [ ] Domain tests pass
- [ ] Manual smoke test passes
- [ ] Regression pass completed after major UI changes
- [ ] Release candidate checked in target browsers/devices

## Final sign-off

- [ ] Product
- [ ] UX
- [ ] Data correctness
- [ ] Security
- [ ] Observability
- [ ] Release readiness


## Monetization trust

- Confirm template library messaging does not overstate client-side limits as backend-enforced subscription controls.
- Confirm Premium billing remains sourced from Stripe + webhook-synced Firestore entitlements.
- If template limits remain app-level for launch, keep copy honest and consistent across Food Library, Quick Log, and Premium surfaces.


## Phase 7 launch-safe mobile checks
- Complete the real-device checks in `docs/mobile-web-launch-checklist.md`.
- Confirm there is no horizontal overflow on Dashboard, Quick Log, Templates, History, Insights, Premium, and Profile.
- Confirm Stripe checkout return shows either active Premium state or the non-blocking sync notice.
- Confirm the soft-launch gate in `docs/launch-soft-gate.md` is fully signed off before public rollout.
