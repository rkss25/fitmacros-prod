# FitMacros manual test plan

## Objective

Validate the highest-risk user journeys before release and after every significant refactor.

## 1. Authentication

- App loads correctly for signed-out users
- Google sign-in succeeds
- Returning user remains signed in after refresh
- Sign-out succeeds
- Error messaging is clear if auth fails

## 2. Onboarding

- New user sees onboarding instead of the main app
- Information form validates required fields correctly
- Macro target setup validates correctly
- Onboarding completes successfully
- Returning onboarded user skips onboarding

## 3. Profile

- Profile is reachable from More
- Existing profile loads correctly
- Editing information saves successfully
- Editing macro targets saves successfully
- Success and error notifications appear correctly
- Saved data persists after refresh

## 4. Meal templates

- Meals remain reachable from More
- Template list loads correctly
- New template can be created
- Invalid template values are blocked
- Template deletion works correctly
- Free-plan limit messaging appears correctly
- Long template lists do not trap vertical page scrolling on mobile

## 5. Food logging

- Quick Log tab opens and closes correctly
- A template can be logged successfully from Quick Log
- The new log appears in Today immediately
- Daily totals update correctly
- Deleting a logged entry updates totals correctly
- Repeated taps do not create duplicate entries

## 6. Today

- Today shows Calories as the primary metric
- Remaining calories match previous dashboard totals
- Logged, Target, and Progress values remain accurate
- Highlights renders directly below the Calories hero and above Logs
- Highlights header uses the same eyebrow treatment as CALORIES
- Manage appears as small blue non-bold text
- Default widgets render for Calories, Protein, Carbs, Fat, and Macro split
- Protein icon shows chicken-leg treatment and Fat shows avocado treatment
- Widget primary value text renders at 12px and is not bold
- Macro split shows P, C, and F on the same primary line
- Odd widget counts do not stretch the last widget and show a subtle add placeholder instead
- Manage modal enforces max 6 active widgets and prevents duplicates
- Log count matches actual entry count
- Hide/Show log control works correctly
- Logged entries remain readable in both themes
- Delete action still removes the intended entry
- Empty state renders correctly when no entries exist
- Long Today logs do not create a nested mobile scroll trap

## 7. History

- History filter rail stays visible while scrolling
- History supports 7D, 14D, 30D, All, and Date Range controls
- 30D and All remain locked correctly for non-premium users
- Date picker respects free-plan date limits
- Sort toggle switches newest/oldest correctly
- Day rows remain compact and readable on narrow mobile width
- Expanding a day loads the correct detailed entries
- Expanded rows show servings, timestamp, and macros correctly
- Day detail shows a compact Adjustment action using the shared Quick Add secondary button treatment
- Expanded History detail uses a darker separated surface without an extra divider below the Adjustment action row
- Adjustment action becomes disabled once that day already has an adjustment entry
- Expanded History detail shows a short instruction on the left and the Adjustment action on the right
- Adjustment modal stays compact on mobile, opens centered, and blurs the backdrop
- Adjustment modal keeps the helper copy visible and places the date back on the right side of the header
- Adjustment inputs stay ordered as Protein / Carbs / Fat / Calories
- Calories input shows `Recommended: Nkcal` under the field and remains manually editable
- Saving an adjustment adds or updates exactly one Adjustment row for that day
- Adjustment row stays pinned at the top of the detailed list and does not use a persistent highlighted state
- Adjustment row shows the same right-side date/time superscript treatment as normal detailed rows
- Adjustment row keeps the detailed-list macro order and spacing: kcal, P, C, F
- Editing an adjustment updates the same row instead of creating duplicates
- Deleting an adjustment removes only the adjustment row and recalculates totals correctly
- Adjustment does not appear as a visible meal category anywhere in History
- Load more works correctly for All history
- Empty-history states render correctly
- Premium handoff/unlocked state renders correctly
- With `adsConfig.enabled = false`, no ad placement renders anywhere even if placements are enabled
- With `adsConfig.enabled = true` and `premiumGating.enabled = true`, free users can still see enabled ad placements
- With `adsConfig.enabled = true` and `premiumGating.enabled = true`, premium users with ad-free access do not see enabled ad placements
- With `adsConfig.enabled = true` and `premiumGating.enabled = false`, enabled ad placements render regardless of premium status
- Long History lists do not create a nested mobile scroll trap

## 8. Premium and notifications shell

- Top navigation remains responsive on narrow widths
- Top navigation shows fitmacros / Go Premium / notification icon correctly
- Go Premium stays centered and visually distinct
- Notifications remains icon-only without a boxed button look
- Profile is no longer in the top nav
- Premium screen renders in both light and dark mode
- Notifications screen is reachable and does not break shell layout
- More screen routes correctly to Profile, Meals, and Simulator
- Theme toggle works from More

## 9. Observability

- Analytics arrays exist in the browser console:
  - `window.__fitmacrosAnalyticsEvents`
  - `window.__fitmacrosReportedErrors`
  - `window.__fitmacrosLogs`
- Successful actions create expected analytics events
- Failed actions create expected error reports

## 10. UI and responsiveness

- App works in both light and dark mode
- No visible scrollbars appear across updated screens
- Top navigation uses a compact responsive layout without clipping
- Bottom navigation uses Today / History / Quick Log / Insights / More without clipping
- Today summary, macro rows, and logs remain compact on narrow mobile width
- History filter rail and compact rows remain usable on small screens
- Meals list remains usable on small screens without scroll trapping
- App works on tablet/desktop width
- Loaders and notices are centered correctly
- No broken layout in Today, History, Insights, Meals, More, Premium, Notifications, or Profile

## 11. Release smoke test

- Fresh login
- Fresh onboarding
- Open Go Premium from top navigation
- Open Notifications from top navigation
- Open More then open Profile
- Toggle theme from More
- Create meal template
- Log food from Quick Log
- Open History
- Expand a day in History
- Reload app
- Verify data remains correct

## 12. Auto-log recurring behavior

- Premium user with recurring templates gets missing recurring entries after reopening the app
- Creating a new recurring-enabled template for today auto-logs immediately without waiting for the next day
- Enabling recurring on an existing template for today auto-logs immediately
- Changing weekday selection to include today auto-logs immediately
- Disabling recurring prevents any new auto-log entry creation
- Editing template macros or default servings updates the existing auto-log entry for today instead of leaving stale data behind
- Free user does not receive recurring auto-log entries
- Same recurring template/day does not create duplicates across multiple opens
- Slot exists but entry is missing: reopening the app recreates the missing entry
- Deleting an auto-log entry keeps that slot deleted after reopening the app
- Auto-log entries appear with the recurring indicator in Today and History
- Manual template logs still remain manual even if the template is recurring-enabled

- Quick Log Quick Add opens in the same centered blurred modal style instead of inline expansion
- Templates Quick Add opens in the same centered blurred modal style instead of inline expansion

## Quick Add modal copy

- Verify Quick Log "Quick Add" shows a concise helper description explaining it logs a one-off meal and can also save as a template.
- Verify Templates "Quick Add" shows a concise helper description explaining it creates a reusable template and can optionally log it now.
- Verify both descriptions only appear in their respective centered blurred quick-add modals.

## Ad placement configuration

- Open `src/lib/config/adsConfig.js` and confirm setting `adsConfig.enabled = false` hides every shared `AdSlot` placement.
- Set `adsConfig.enabled = true` and enable only `quickLogAfterSticky`; verify the ad section appears directly below the Quick Log sticky card and above the Recent/Templates sections.
- Toggle `quickLogAfterSticky.enabled` back to `false`; verify the Quick Log ad section disappears without leaving an empty gap.
- Toggle one of the other placement booleans (for example `historyMain.enabled`) and verify only that screen's ad placement appears.
- Set `adsConfig.webProvider = 'placeholder'`; verify every enabled placement renders the shared placeholder layout.
- Set `adsConfig.webProvider = 'adsense'` with a valid `publisherId` and one placement `adsenseSlotId`; verify the enabled placement switches from placeholder content to a live AdSense container.
- Remove the placement slot ID while keeping `webProvider = 'adsense'`; verify that placement falls back to the shared placeholder state.
- Keep `webProvider = 'adsense'` with a valid publisher and slot, then test with an unfilled or blocked ad response; verify the placement falls back to the shared placeholder state instead of showing a blank container.
- Confirm Quick Log still opens the centered Quick Add modal with its dynamic helper description after the ad slot changes.

## Premium gating validation
- Verify locked history and insights ranges remain visible, show a gold premium indicator, and open the Go Premium modal when tapped.
- Verify free users can see snapshots, but charts are blurred and the Go Premium CTA opens the Premium screen only after confirming the modal.
- Verify History Adjustment is disabled for today, premium-gated for past days on free accounts, and fully usable on premium accounts.
- Verify free users are capped at 10 templates and 10 template edits/deletes per week, with the Go Premium modal shown when limits are reached.
- Verify Auto-log settings open the Go Premium modal for free users and work normally for premium users.
- Verify the Simulator row in More opens the Go Premium modal for free users and navigates normally for premium users.


## Projection simulator — gender input regression

1. Open **Profile** and confirm Gender is set to Male or Female.
2. Open **Simulator** and verify the new **Gender** field is prefilled from the saved profile.
3. Change Gender in the simulator and verify **BMR** and **TDEE** update immediately.
4. Use **Reset to profile** and verify Gender returns to the saved profile value.
5. Confirm other simulator inputs and calculations still behave normally after changing Gender.

## Mobile web auth regression coverage
- Verify Google sign-in on desktop still uses popup flow and completes successfully.
- Verify Google sign-in on deployed mobile Chrome and Safari uses redirect flow and returns to the app signed in.
- Verify local preview hosts still use popup-first behavior so development and local smoke testing remain unchanged.

## Mobile auth + onboarding regression coverage
- Verify iPhone Safari can complete Google sign-in from the login screen and return to the app authenticated.
- Verify iPhone in-app browsers (for example Instagram or Messenger) do not launch Google sign-in; instead the login card shows a clear instruction to open the site in Safari.
- Verify Android Chrome can complete Google sign-in and proceed into onboarding.
- Verify Android onboarding can scroll from top to bottom before and after focusing fields, including after the keyboard opens and closes.


## Onboarding flow regression coverage
- Verify first-run users now enter the dedicated step-based onboarding flow instead of the old one-screen profile workspace.
- Verify intro frames advance cleanly, the progress indicator appears after the intro, and the bottom action rail stays visible on desktop, Android Chrome, and iPhone Safari.
- Verify keyboard opening on height, weight, macro, and calorie steps does not hide the focused field or primary action area on mobile web.
- Verify Back navigation preserves every value already entered, including manual macro overrides and the calorie target.
- Verify using recommended protein, carbs, or fats fills the correct value and still allows later manual override on that same step.
- Verify calorie synthesis reflects the selected macro values before the final calorie target is confirmed.
- Verify completing onboarding saves profile, target, onboardingCompleted, and a single immutable onboarding baseline record.
- Verify Profile later shows the saved onboarding baseline card and that editing the current profile does not overwrite that baseline card.

## Highlights management + reorder regression coverage
- Verify the **Manage** action now uses the shared compact utility button treatment instead of blue text.
- Verify tapping **Manage** opens the shared bottom composer presentation and the composer close action matches the shared compact utility button styling.
- Verify widget rows inside the composer no longer highlight the full row when active.
- Verify active widget rows show **Active** and inactive widget rows show **Add**; once eight widgets are active, remaining inactive rows show **Full**.
- Verify the widget limit is now eight and duplicate widgets still cannot be added.
- Verify active widgets can be dragged directly on the Highlights grid to reorder them and that the new order persists after refresh.
- Verify the empty add-placeholder still appears only when the active widget count does not fill the current row.
- shared `Card` forwards native drag attributes/events so dragging a Highlights card actually reorders instead of only showing the grab cursor
