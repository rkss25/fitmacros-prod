# fitmacros admin screen hardening

## Current status

Phase 3 connects the admin screen to the first real backend authority layer.

The admin screen is available at `/admin` as a protected authenticated route. It remains excluded from public route maps, public navigation, sitemap surfaces, and public SEO indexing.

The screen is still one compact owner-operations page divided into dropdown sections. It is not a separate admin app and not a customer-facing product screen.


## Current dashboard KPI model

The Admin dashboard separates current-state counts, growth-health rates, and day-by-day movement so the sections do not repeat each other. UI copy should stay compact; source definitions belong here instead of in noisy dashboard helper text.

### User KPIs

- `Total Users`: Firestore `users/{uid}` profile documents.
- `Total Premium`: active premium entitlement documents owned by Firestore user profiles.
- `Total Free`: total users minus active premium users.
- `Active Users (7d)`: users with recent daily-log activity in the last seven days.

### Growth KPIs

- `Conversion Rate`: total premium divided by total users.
- `New Users (7d)`: Firestore user profiles created in the last seven days.
- `Activation Rate`: onboarded users divided by total users.
- `Active Rate (7d)`: active users divided by total users.

### Daily User Movement

The Admin chart is not a cumulative total chart. It shows daily movement for the selected range:

- `New Users`: Firestore user profiles created on that day.
- `New Free`: new users created on that day who did not start premium on the same day.
- `Premium Starts`: premium entitlements that started on that day, whether from new or existing users.
- `Premium Ends`: premium entitlements that ended, expired, or were cancelled on that day when the entitlement is no longer active.

This keeps KPI cards responsible for current totals while the chart explains what changed each day. The chart uses compact sparse X-axis labels with a maximum of seven visible labels, matching the Insights-style chart behavior.


## System Health model

System Health should track product-facing admin signals, not the browser's internet state or raw Auth presence.

Current cards:

- `Database`: Admin overview data was returned with a metrics summary.
- `Admin API`: the Admin overview request completed successfully.
- `Billing`: Paddle billing is enabled by backend system metadata or configured in the client environment.
- `Auto-log`: auto-log maintenance is enabled by backend system metadata.

System Health supports `Checking`, `Online`, and `Offline`. It should show `Checking` while the first overview request is still pending, not false offline. Icons stay on the theme accent. Offline values use the app danger/accent-red token so the problem is visible without turning every icon into status-specific noise.


## Index and metric resilience notes

`Active Users (7d)` depends on a collection-group query over `users/{uid}/daily_logs/{dayId}` using `updatedAt >= recentStartAt`. Firestore treats this as a single-field index control, so it should not be declared as a composite index in `firebase.indexes.json`.

The Admin overview should fail soft if this active-user query is temporarily unavailable. Total user, premium, free, and daily movement metrics should still load instead of collapsing the whole Admin page to zeros.

## Authority model

Admin authority is read from Firebase Auth custom claims, not from editable user profile fields.

Expected owner claim shape:

```json
{
  "admin": true,
  "adminRole": "owner"
}
```

The frontend reads the current user's ID token claims and normalizes them into:

- `admin`
- `adminRole`
- `adminScopes`
- `adminClaimsStatus`

The backend independently verifies the same ID token claim before returning admin data. A normal authenticated user can visit `/admin`, but the screen shows an access denied state unless the server-issued custom claim is present.

## Backend functions added

Phase 3 adds these admin-only HTTP functions:

- `adminGetOverview`
- `adminGetAuditLogs`
- `adminGetJobRuns`

All use bearer-token authentication and reject requests unless the decoded token has `admin === true`.

The admin HTTP functions use the admin origin policy from:

- `ADMIN_ALLOWED_ORIGINS`
- `ADMIN_ALLOWED_ORIGIN_PATTERNS`

If those are not set, they fall back to:

- `PUBLIC_ALLOWED_ORIGINS`
- `PUBLIC_ALLOWED_ORIGIN_PATTERNS`
- `PADDLE_ALLOWED_ORIGINS` as a final origin-list fallback

## Firestore admin collections

Phase 3 introduces admin collection rules for:

- `adminAuditLogs/{logId}`
- `adminJobRuns/{jobId}`

Rules behavior:

- admins can read
- normal users cannot read
- client writes are blocked, even for admins
- backend/Admin SDK writes are the intended write path

## Audit and job infrastructure

Phase 3 adds backend helpers for:

- `assertAdminToken`
- `writeAdminAuditLog`
- `writeAdminJobRun`
- audit log serialization
- job run serialization

`adminGetOverview` writes an audit record when the admin screen loads successfully. Admin jobs are readable now and ready for future maintenance actions, but no maintenance jobs are executed in this phase.

## Screen sections

The admin page keeps these sections:

- Admin Overview
- System Health
- User Lookup / Support
- Auto-log Maintenance
- Admin Jobs
- Admin Audit Log
- Roadmap & Public Content
- Feature Requests
- Auth / Email / Billing Operations
- Dangerous Actions

Phase 3 connects overview, audit logs, and job runs to backend admin APIs. The following remain intentionally disabled until later phases:

- roadmap CRUD
- feature request CRUD
- feedback inbox storage
- user lookup
- user impersonation
- user data editing
- auto-log execution
- billing write actions

## Bootstrap an admin account

Use the Firebase Admin SDK script from the `functions` directory.

Install function dependencies first:

```bash
cd functions
npm install --no-audit --no-fund
```

Set an account as owner admin by email:

```bash
npm run admin:set-claim -- --email YOUR_EMAIL@example.com --role owner
```

Or by UID:

```bash
npm run admin:set-claim -- --uid FIREBASE_UID --role owner
```

Remove admin access:

```bash
npm run admin:set-claim -- --email YOUR_EMAIL@example.com --remove
```

After setting the claim, sign out and sign back in, or open `/admin` and use **Refresh Access** to refresh the ID token.

## Deployment note

Because Phase 3 touches Functions and Firestore rules, deploy both before expecting `/admin` backend rows to load:

```bash
firebase deploy --only functions:adminGetOverview,functions:adminGetAuditLogs,functions:adminGetJobRuns,firestore:rules
```

If origin checks fail, configure `ADMIN_ALLOWED_ORIGINS` or reuse the existing public allowed origins used by the current backend submission flows.

## Admin active users metric hardening — 18 Jun 2026

Active Users (7d) must use the product-level user profile activity marker, not a collection-group scan over daily log summaries.

Current definition:

- `users/{uid}.lastActiveAt` is the source for Admin Active Users (7d).
- The client touches this marker after successful authenticated app bootstrap.
- The touch is throttled in browser storage to at most once per user per 24 hours.
- New profile creation also writes `lastActiveAt`, so newly-created users can be counted as active immediately.
- `adminGetOverview` counts active users from the same Firestore `users` profile scan used for Total Users. This avoids a fragile/read-heavy `daily_logs` collection-group query and does not require a new Firestore index.

Rules requirement:

- Root user documents allow `lastActiveAt` and `lastActiveSource`.
- Users may patch only those activity fields with `writeScope: user_activity`.

Deployment requirement:

- Deploy `functions:adminGetOverview` because Admin metrics changed.
- Deploy `firestore:rules` because the client now writes the user activity marker.
- Deploy the frontend because bootstrap now performs the throttled activity touch.
- Do not deploy Firestore indexes for this phase.

## Daily User Movement footer metrics — 18 Jun 2026

The Daily User Movement chart footer should summarize averages across the selected range, not duplicate raw totals already visible in the KPI sections.

Footer mini-cards:

- Avg New
- Avg Free
- Avg Prem Start
- Avg. Prem End

Backend summary fields:

- `averageDailyNewUsers`
- `averageDailyNewFreeUsers`
- `averageDailyPremiumStarts`
- `averageDailyPremiumEnds`

Daily User Movement footer layout:

- 4 mini-cards in one row on larger viewports.
- 2 mini-cards per row on smaller viewports.
- Labels stay compact: Avg New, Avg Free, Avg PremStart, Avg PremEnd.

## Admin metrics aggregate hardening — 18 Jun 2026

Normal Admin overview refreshes should not scan the entire `users` collection or all premium entitlement documents.

Current scalable model:

- `adminDashboardSnapshots/current` stores current aggregate KPI totals.
- `adminMetricsDaily/{dayKey}` stores daily movement aggregate values.
- `syncAdminMetricsOnUserWrite` updates user totals, onboarding totals, and daily new-user movement.
- `syncAdminMetricsOnPremiumEntitlementWrite` updates premium totals and daily premium start/end movement.
- `adminRebuildMetricsAggregates` is an admin-only recovery function for manual rebuilds after migrations or data repair. Normal Admin refreshes do not run full collection scans. The Admin Overview header may expose this as a compact Blocks icon action beside refresh.
- `adminGetOverview` reads aggregate docs for normal dashboard refreshes. It only performs a full rebuild when aggregate schema is missing/stale after deployment.
- Active Users (7d) uses `users/{uid}.lastActiveAt` with a Firestore count aggregation so the rolling 7-day window does not stay stale when old activity expires.

Cost intent:

- Normal Admin overview reads one current aggregate doc, the selected daily aggregate docs, job state docs, and a count aggregation for active users.
- Full user/entitlement scans are reserved for aggregate rebuild/recovery only, not ordinary Admin refresh.

### Admin screen operating-cost model

Normal Admin overview refresh, after aggregates exist:

- 1 read for `adminDashboardSnapshots/current`.
- 7 reads for the default 7-day `adminMetricsDaily/{dayKey}` chart range, or up to 90 reads for the supported custom range.
- 1 aggregation query for Active Users (7d), billed by matched index-entry batches rather than reading every user profile.
- A small fixed number of job-state reads for Auto-backfill status.
- Job Logs reads at most the latest 48 `adminJobRuns` docs when that section loads/refreshes.

Write-side aggregate maintenance:

- User profile creation/deletion updates the current aggregate and the relevant daily movement doc.
- Premium entitlement start/end updates the current aggregate and the relevant daily movement doc.
- App activity writes `users/{uid}.lastActiveAt` at most once per user per 24 hours from the client.

Full scans:

- `adminRebuildMetricsAggregates` is recovery-only. It reads all root user profiles and premium entitlement docs, then rewrites the current aggregate and recent daily aggregate docs.
- Normal Admin refresh must not call the rebuild path except for first-run/schema-migration recovery when aggregate docs are missing or stale.

## Admin section-scoped refresh closeout — 18 Jun 2026

Admin refresh actions are section-scoped:

- Overview refresh calls `adminGetOverviewSummary` and updates only System Health, User KPIs, Growth KPIs, and Plan Simulator context.
- Daily User Movement refresh calls `adminGetDailyUserMovement` and updates only chart series, chart range, and chart footer averages.
- Auto-backfill Job refresh calls `adminGetAutoBackfillOverview` and `adminGetJobRuns`, updating only job stats and the latest 48 job-log rows.

Each section stores its own successful refresh timestamp:

- Overview uses the `refreshedAt.overview` timestamp in the upper-right header action area.
- Daily User Movement uses the `refreshedAt.chart` timestamp in the upper-right chart action area.
- Auto-backfill Job uses the `refreshedAt.autoBackfill` timestamp in the upper-right header action area.

Timestamps represent when the browser successfully received that section's data and are formatted in the user's local timezone.

## Admin refresh helper typography correction — 18 Jun 2026

Refresh timestamps must stay compact and unobtrusive:

- Refresh timestamps show only the local date/time, without a `Refreshed:` prefix.
- Overview, Daily User Movement, and Auto-backfill use a reserved upper-right 10px timestamp area.
- Daily User Movement keeps the selected range as the centered chart description only.
- Daily User Movement X-axis labels must stay compact month/day labels aligned with Insights chart behavior, not full fitmacros date strings.


## Admin timestamp and rebuild confirmation correction — 18 Jun 2026

Refresh timestamps belong in the true top-right corner metadata slot of each Admin section/card, not beside the section title or inside the centered chart title/subtitle flow.

Rules:

- Timestamp text is local date/time only, 10px, no `Refreshed:` prefix.
- Overview and Auto-backfill use LogSectionCard `topRightMeta`.
- Daily User Movement uses ChartCardFrame `topRightMeta`.
- Chart descriptions remain range-only.
- The Admin rebuild action must be guarded: Blocks icon starts confirmation, X cancels, Check confirms, shared spinner shows while running, and a short toast reports completion/failure.
- Section refresh buttons should show short, concise toast feedback after completion.
