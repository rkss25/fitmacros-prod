FILE: /docs/firestore-security-rules-spec.md

# Firestore Security Rules Specification

This document describes the intended client-owned Firestore schema contract and the expected security boundaries for the FitMacros application.

## Collection map

Top-level collection:

- `/users/{uid}`

User-owned subcollections:

- `/users/{uid}/targets/{targetId}`
- `/users/{uid}/templates/{templateId}`
- `/users/{uid}/daily_logs/{dayId}`
- `/users/{uid}/daily_logs/{dayId}/entries/{entryId}`
- `/users/{uid}/entitlements/{entitlementId}`

System/private reserved path:

- `/users/{uid}/private/{documentId}`

## Reserved private path

The `/private` subcollection is reserved for non-client-readable or future backend-only data.

Examples that may live under `/users/{uid}/private/{documentId}` in future:

- payment processor metadata
- receipt verification artifacts
- audit trails
- moderation signals
- migration notes
- backend reconciliation snapshots

Client access to `/private/**` is denied for all operations.

## Reserved system document ids

The following ids are formally reserved for future backend-owned records:

- `billing_profile`
- `subscription_state`
- `usage_counters`
- `migration_state`

Intended purpose:

- `billing_profile`
  - provider-specific customer/billing linkage or non-client-owned billing metadata
- `subscription_state`
  - backend-owned subscription reconciliation state beyond client-readable entitlement projection
- `usage_counters`
  - internal usage accounting, quota bookkeeping, or metering support
- `migration_state`
  - schema transition progress or operational migration flags

These documents are reserved for naming consistency and future backend use.
They are **not** client-owned and remain fully inaccessible to the client under current rules.

## Root user document contract

Allowed root user document keys:

- `uid`
- `email`
- `displayName`
- `photoURL`
- `onboardingCompleted`
- `preferences`
- `autoLog`
- `profile`
- `activeTarget`
- `schemaVersion`
- `writeScope`
- `createdAt`
- `updatedAt`

Disallowed client-owned root fields include:

- `billing`
- `entitlements`
- `roles`
- `role`
- `isAdmin`
- `admin`
- `usage`
- `security`
- `moderation`
- `audit`
- `subscription`
- `plan`
- `premium`

## Read rules

A signed-in user may read only their own documents under:

- `/users/{uid}` where `request.auth.uid == uid`
- `/users/{uid}/targets/{targetId}` where `request.auth.uid == uid`
- `/users/{uid}/templates/{templateId}` where `request.auth.uid == uid`
- `/users/{uid}/daily_logs/{dayId}` where `request.auth.uid == uid`
- `/users/{uid}/daily_logs/{dayId}/entries/{entryId}` where `request.auth.uid == uid`
- `/users/{uid}/entitlements/{entitlementId}` where `request.auth.uid == uid`

A signed-in user may not read:

- another user’s data
- `/users/{uid}/private/{documentId}` even for their own uid

## Auto-log state contract

When present on the root user document, `autoLog` is a client-owned checkpoint object with the following approved keys:

- `lastAutoLogCheckDayKey`
- `lastEntitlementSyncDayKey`
- `lastPremiumState`
- `lastTemplateStateSignature`

Additional constraints:

- both day-key fields are strings
- `lastPremiumState` must be either `free` or `premium`
- `lastTemplateStateSignature` is a string snapshot of the recurring-template state used by reconciliation
- the shape must remain aligned with the client payload builder and rules tests

## Write rules

### `/users/{uid}`

Owner-only create/update is allowed when:

- `uid` equals the authenticated uid
- only the allowed root fields are present
- `preferences` shape is valid
- `profile` shape is valid when present
- `autoLog` shape is valid when present
- `activeTarget` shape is valid when present
- `schemaVersion == 1`
- `writeScope` is one of:
  - `user_profile`
  - `user_onboarding`
  - `user_auto_log`
- `createdAt` is preserved on updates

### `activeTarget` rules

`activeTarget` is allowed only as a read-optimized projection on the root user document.

Required projection fields:

- `targetId`
- `goal`
- `proteinG`
- `carbsG`
- `fatG`
- `kcal`
- `currentWeightKg`
- `targetWeightKg`
- `schemaVersion`
- `writeScope`

Additional constraints:

- numeric values stay within agreed limits
- `writeScope == 'active_target'`
- projection fields must remain lean and stable

### `/users/{uid}/targets/{targetId}`

Owner-only create is allowed when:

- all target numeric fields are within agreed limits
- `schemaVersion == 1`
- `writeScope == 'target_history'`
- `createdAt` and `updatedAt` are timestamps

Owner update/delete is not currently allowed by the client.

### `/users/{uid}/templates/{templateId}`

Owner-only create is allowed when:

- required template fields exist
- macro values are within agreed limits
- `schemaVersion == 1`
- `writeScope == 'template_library'`
- template `recurringLog` must be a map with only:
  - `enabled`
  - `isInfinite`
  - `startDate`
  - `endDate`
- if recurring logging is enabled:
  - `startDate` must exist
  - `endDate` must be blank for infinite mode or a valid end date for ranged mode

Owner delete is allowed.
Owner update is allowed when:

- the full template document remains valid
- `createdAt` is preserved
- recurring-log settings remain within the approved template shape

### `/users/{uid}/daily_logs/{dayId}`

Owner-only create/update is allowed when:

- `dayId` matches the document id
- `totals` contains only approved keys
- `entryCount` is valid
- `schemaVersion == 1`
- `writeScope == 'daily_log_summary'`
- `createdAt` is preserved on updates

### `/users/{uid}/daily_logs/{dayId}/entries/{entryId}`

Owner-only create is allowed when:

- entry fields match the approved shape
- required `source` exists and is one of: `manual`, `quick_log`, `quick_add`, `auto_log`
- optional `templateSnapshot` matches the approved template snapshot shape
- `schemaVersion == 1`
- `writeScope == 'daily_log_entry'`
- timestamps are valid

Owner delete is allowed.
Owner update is not currently allowed by the client.

### `/users/{uid}/entitlements/{entitlementId}`

Client rules:

- owner read allowed
- client create denied
- client update denied
- client delete denied

### `/users/{uid}/private/{documentId}`

Client rules:

- client read denied
- client create denied
- client update denied
- client delete denied


## 2026-03-20 — Auto-log security additions

- User root document now allows an `autoLog` map for recurring checkpoint metadata.
- Daily log entries now allow `autoLogSlotKey` and `autoLoggedForDayKey` string fields.
- Added `users/{uid}/auto_log_slots/{slotKey}` for client-owned slot dedupe and deleted-slot suppression.
- Auto-log slot documents remain owner-readable, owner-create/update only, and cannot be deleted directly by the client.
