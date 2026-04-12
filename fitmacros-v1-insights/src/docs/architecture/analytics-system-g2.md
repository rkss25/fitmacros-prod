# FitMacros analytics system - phase G2

## Goal
Implement a centralized growth analytics layer on top of the existing observability foundation without duplicating business logic or weakening routing correctness.

## Central tracking module
- Source of truth: `src/lib/observability/analytics.js`
- Compatibility wrapper: `src/lib/analytics/analytics.js`
- Rule: no direct `window.gtag(...)` calls anywhere outside the centralized analytics module.

## GA4 bootstrap
- Current GA4 measurement ID wired in `index.html`: `G-54LSJNHQSG`
- Script is async and initialized once.
- Staging and local environments enable GA4 `debug_mode` automatically so DebugView receives route and product events without manual code execution.
- Route and product events are dispatched through `trackEvent(eventName, payload)` only.

## Event taxonomy

| Event | Trigger | Core properties | Owner | Decision use |
|---|---|---|---|---|
| `page_view` | Browser route changes to a new pathname | `pathname`, `authenticated`, `routeGroup`, `occurredAt` | app shell | Understand page traffic and route mix |
| `landing_view` | Landing screen mounts | `pathname`, `occurredAt` | public web | Measure homepage traffic quality |
| `signup_completed` | Google auth bootstrap creates the first user profile document | `provider`, `occurredAt` | auth/profile | Measure first-time acquisition conversion |
| `onboarding_completed` | Onboarding completion write succeeds | `completed`, `occurredAt` | profile/onboarding | Measure onboarding completion rate |
| `first_macro_logged` | First successful food log when no prior logged day exists in hydrated history state | `dayId`, `entryId`, `entryCount`, `source`, `occurredAt` | daily log | Measure first-value activation |
| `quick_add_used` | Successful quick add log write | `dayId`, `entryId`, `entryCount`, `source`, `kcal`, `occurredAt` | quick log / daily log | Measure fast-log adoption |
| `history_viewed` | History screen mounts | `pathname`, `occurredAt` | history | Measure retention behavior |
| `template_used` | Successful log-from-template write | `dayId`, `entryId`, `templateId`, `templateName`, `entryCount`, `occurredAt` | templates / daily log | Measure reusable-meal adoption |
| `insights_opened` | Insights screen mounts | `pathname`, `occurredAt` | insights | Measure premium and retention interest |
| `premium_viewed` | Premium screen mounts | `pathname`, `occurredAt` | billing / premium | Measure premium funnel visits |
| `paywall_opened` | Premium gate modal opens from a locked feature | `featureKey`, `source`, `plan`, `occurredAt` | billing / gating | Measure monetization friction points |
| `checkout_started` | Stripe checkout URL is successfully returned and redirect is about to happen | `source`, `destination`, `occurredAt` | billing / premium | Measure checkout initiation |
| `purchase_completed` | Stripe success poller confirms premium entitlement after checkout return | `source`, `plan`, `occurredAt` | billing | Measure successful conversions |
| `daily_log_completed` | A day transitions from zero entries to at least one entry after a confirmed log write | `dayId`, `entryId`, `entryCount`, `source`, `occurredAt` | daily log | Measure daily habit completion |
| `streak_progressed` | A confirmed log increases the current consecutive logged-day streak | `dayId`, `streakLength`, `previousStreakLength`, `source`, `occurredAt` | daily log | Measure retention momentum |

## Store-driven trigger decisions
- **Auth store** tracks `signup_completed` only after the first profile bootstrap is confirmed.
- **Profile store** already tracks `onboarding_completed` only after the success write path finishes.
- **Daily log store** tracks logging milestones only after confirmed write success and derived summary updates.
- **Billing / premium flows** track `paywall_opened`, `premium_viewed`, `checkout_started`, and `purchase_completed` from confirmed UI or backend-confirmed states.

## Notes and guardrails
- Page views are deduped per pathname in the app shell hook so auth hydration does not emit duplicate route events.
- Logging milestone events are emitted from the store after state reconciliation, not from button clicks.
- `purchase_completed` is only emitted when the Stripe return flow confirms the premium entitlement, not when checkout opens.
