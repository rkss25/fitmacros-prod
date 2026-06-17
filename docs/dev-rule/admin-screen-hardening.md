# fitmacros admin screen hardening

## Current status

Phase 2 adds the first real admin authority and route layer for fitmacros. The admin screen is available at `/admin` as a protected authenticated route and is intentionally excluded from public SEO surfaces and public route handling.

The implementation is not a public marketing page and is not a user-facing product screen. It is a compact owner-operations screen that will later host roadmap, feature request, user support, monitoring, and maintenance tools.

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

A normal authenticated user can visit `/admin`, but the screen shows an access denied state unless the server-issued custom claim is present.

## Route behavior

`/admin` is registered as a protected app route and app tab key only for route resolution. It is not added to public navigation, public route maps, sitemap paths, or bottom navigation.

Admin rendering is owned by `AuthenticatedShell`, outside the normal `AppShell` tab screen map, so the screen does not inherit user-facing bottom navigation or app content tab behavior.

## Screen structure

The admin page uses one compact screen divided into collapsible sections:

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

Only the authority and screen shell are active in Phase 2. Backend admin APIs, audit collections, job runs, user lookup, roadmap/feedback CRUD, and maintenance actions remain disabled until their own implementation phases.

## Safety boundaries

This phase intentionally does not implement:

- roadmap CRUD
- feature request CRUD
- feedback inbox storage
- user impersonation
- user data editing
- auto-log execution
- billing write actions
- backend admin functions
- Firestore admin collections

Future admin powers must be backed by Cloud Functions admin checks, Firestore rule protection, audit logs, and job-run records.

## Bootstrap note

The first owner account should be promoted using Firebase Admin SDK or Cloud Shell, not a client-editable profile field. After setting the custom claim, the user may need to sign out/in or use Refresh Access on `/admin` to refresh the ID token.
