# FitMacros analytics system - phase G2

## Goal
Implement a centralized growth analytics layer on top of the existing observability foundation without duplicating business logic or weakening routing correctness.

## Current verified outcome
- Source of truth for tracking remains the centralized analytics module.
- GA4 remains the primary analytics destination, but runtime bootstrap is now consent-aware and is initialized only after analytics consent is granted.
- DebugView is enabled automatically for local and staging sessions so verification does not depend on console hacks.
- Internal startup and operational-readiness telemetry remains captured in observability, but no longer pollutes GA4 business reporting.

## Central tracking module
- Source of truth: `src/lib/observability/analytics.js`
- Compatibility wrapper: `src/lib/analytics/analytics.js`
- Rule: no direct `window.gtag(...)` calls anywhere outside the centralized analytics module.
- Rule: do not send raw internal identifiers such as `userId` to GA4 event payloads.

## Delivery model
The centralized analytics module now splits event delivery by destination:
- **Observability only** for operational health, startup diagnostics, runtime failures, and other internal telemetry.
- **Observability + GA4** for acquisition, activation, engagement, retention, and monetization events that answer business questions.

## GA4 bootstrap
- Measurement ID remains `G-54LSJNHQSG`.
- Script injection is now handled centrally inside `src/lib/observability/analytics.js` after analytics consent is granted.
- Route and product events are dispatched through `trackEvent(eventName, payload)` only.
- `debug_mode` is automatically enabled for:
  - `localhost`
  - `127.0.0.1`
  - `staging.*`
  - optional `?ga_debug=1`

## Event taxonomy

| Event | Trigger | Core properties | Owner | Destination | Decision use |
|---|---|---|---|---|---|
| `page_view` | Browser route changes to a new pathname | `pathname`, `authenticated`, `routeGroup` | app shell | GA4 + observability | Understand page traffic and route mix |
| `landing_view` | Landing screen mounts | `pathname` | public web | GA4 + observability | Measure homepage traffic quality |
| `login_viewed` | Login route becomes active | `pathname` | auth | GA4 + observability | Measure sign-in entry traffic |
| `dashboard_viewed` | Today route becomes active | `pathname` | dashboard | GA4 + observability | Measure core daily usage entry |
| `quick_log_opened` | Quick Log route becomes active | `pathname` | quick log | GA4 + observability | Measure fast-log feature reach |
| `more_opened` | More route becomes active | `pathname` | more | GA4 + observability | Measure utility/settings navigation |
| `templates_viewed` | Templates route becomes active | `pathname` | templates | GA4 + observability | Measure reusable-meal browsing |
| `profile_viewed` | Profile route becomes active | `pathname` | profile | GA4 + observability | Measure profile/settings reach |
| `notifications_viewed` | Notifications route becomes active | `pathname` | notifications | GA4 + observability | Measure notification center usage |
| `projection_simulator_opened` | Projection Simulator route becomes active | `pathname` | projection simulator | GA4 + observability | Measure planning-tool usage |
| `signup_completed` | Google auth bootstrap creates the first user profile document | `provider` | auth/profile | GA4 + observability | Measure first-time acquisition conversion |
| `onboarding_completed` | Onboarding completion write succeeds | `completed` | profile/onboarding | GA4 + observability | Measure onboarding completion rate |
| `first_macro_logged` | First successful food log when no prior logged day exists in hydrated history state | `dayId`, `entryId`, `entryCount`, `source` | daily log | GA4 + observability | Measure first-value activation |
| `quick_add_used` | Successful quick add log write | `dayId`, `entryId`, `entryCount`, `source`, `kcal` | quick log / daily log | GA4 + observability | Measure fast-log adoption |
| `history_viewed` | History screen mounts | `pathname` | history | GA4 + observability | Measure retention behavior |
| `template_created` | Template create write succeeds | `templateId`, `templateName` | templates | GA4 + observability | Measure reusable-meal creation |
| `template_used` | Successful log-from-template write | `dayId`, `entryId`, `templateId`, `templateName`, `entryCount` | templates / daily log | GA4 + observability | Measure reusable-meal adoption |
| `insights_opened` | Insights screen mounts | `pathname` | insights | GA4 + observability | Measure retention and premium interest |
| `premium_viewed` | Premium screen mounts | `pathname` | billing / premium | GA4 + observability | Measure premium funnel visits |
| `paywall_opened` | Premium gate modal opens from a locked feature | `featureKey`, `source`, `plan` | billing / gating | GA4 + observability | Measure monetization friction points |
| `premium_upgrade_clicked` | User presses the paywall upgrade CTA | `featureKey`, `source`, `plan` | billing / gating | GA4 + observability | Measure paywall CTA response |
| `checkout_started` | Stripe checkout URL is successfully returned and redirect is about to happen | `source`, `destination` | billing / premium | GA4 + observability | Measure checkout initiation |
| `purchase_completed` | Stripe success poller confirms premium entitlement after checkout return | `source`, `plan` | billing | GA4 + observability | Measure successful conversions |
| `billing_portal_opened` | Stripe billing portal URL is successfully returned and redirect is about to happen | `source`, `destination` | billing | GA4 + observability | Measure subscription self-serve usage |
| `daily_log_completed` | A day transitions from zero entries to at least one entry after a confirmed log write | `dayId`, `entryId`, `entryCount`, `source` | daily log | GA4 + observability | Measure daily habit completion |
| `streak_progressed` | A confirmed log increases the current consecutive logged-day streak | `dayId`, `streakLength`, `previousStreakLength`, `source` | daily log | GA4 + observability | Measure retention momentum |
| `release_health_snapshot_captured` | Release-readiness snapshot captured during startup | startup health counts only | observability | observability only | Internal release-readiness checks |
| `startup_smoke_checklist_captured` | Startup smoke checklist captured | startup health counts only | observability | observability only | Internal operational checks |
| `startup_diagnostics_captured` | Startup diagnostics captured | startup health counts only | observability | observability only | Internal startup diagnostics |
| `operational_readiness_captured` | Operational readiness snapshot captured | readiness counts only | observability | observability only | Internal rollout checks |

## Store-driven trigger decisions
- **Auth store** tracks `signup_completed` only after the first profile bootstrap is confirmed.
- **Profile store** tracks `onboarding_completed` only after the success write path finishes.
- **Daily log store** tracks logging milestones only after confirmed write success and derived summary updates.
- **Billing / premium flows** track `paywall_opened`, `premium_viewed`, `checkout_started`, `purchase_completed`, and `billing_portal_opened` from confirmed UI or backend-confirmed states.
- **Operational readiness modules** still emit telemetry, but those events remain internal to observability and do not go to GA4.

## Notes and guardrails
- Page views are deduped per pathname in the app shell hook so auth hydration does not emit duplicate route events.
- Existing mount-driven screen business events (`landing_view`, `history_viewed`, `insights_opened`, `premium_viewed`) remain in their dedicated surfaces.
- Additional route-driven coverage for `/login`, `/today`, `/quick-log`, `/more`, `/templates`, `/profile`, `/notifications`, and `/projection-simulator` is emitted centrally from `src/lib/hooks/useAnalyticsContext.js` so screen coverage improves without touching UI components.
- Logging milestone events are emitted from the store after state reconciliation, not from button clicks.
- `purchase_completed` is only emitted when the Stripe return flow confirms the premium entitlement, not when checkout opens.
- `checkout_started` is reserved for real checkout entry only; opening the billing portal is tracked separately.
- The centralized analytics module strips `userId`, `occurredAt`, and internal bookkeeping fields from GA4 payloads.


## G3 update
- Starting in G3, `trackEvent(...)` is consent-gated. No non-essential analytics event is emitted before explicit analytics consent is granted.
- The consent model lives in `src/lib/consent/*`, while the analytics API surface remains stable for stores and shared hooks.
