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
- Macros card excludes Calories
- Macros card shows Protein, Carbs, and Fat in compact row format
- Each macro row shows current, target, and percent correctly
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
- Load more works correctly for All history
- Empty-history states render correctly
- Premium handoff/unlocked state renders correctly
- Long History lists do not create a nested mobile scroll trap

## 8. Premium and notifications shell
- Premium screen opens real Stripe checkout for non-premium users
- Premium screen opens Stripe customer portal for premium users
- Firestore entitlement changes from Stripe reflect in the app billing state
- Premium unlocks disappear after a Stripe cancellation or subscription deletion webhook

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
- Free user does not receive recurring auto-log entries
- Same recurring template/day does not create duplicates across multiple opens
- Deleting an auto-log entry keeps that slot deleted after reopening the app
- Auto-log entries appear with the recurring indicator in Today and History
- Manual template logs still remain manual even if the template is recurring-enabled
