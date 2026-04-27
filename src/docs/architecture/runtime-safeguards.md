# Runtime safeguards

## Purpose

This layer protects FitMacros from four production failure modes:

1. startup/import failures that would otherwise become a blank screen
2. corrupted persisted client state rehydrating into stores
3. unexpected runtime errors or async rejections escaping without a user-facing recovery path
4. repeated startup failures trapping the user in a dead-end without bounded recovery actions

## Components

### 1. Startup guard in `src/main.jsx`
- App startup is now async and guarded.
- `App.jsx` is imported inside `bootstrapApplication()`.
- If startup import fails, the error is reported and `RuntimeFallbackScreen` is rendered immediately.
- The startup fallback now supports three explicit actions:
  - retry startup
  - reset approved unstable local state and retry
  - hard reload

### 2. Browser runtime guard listeners
- `installGlobalRuntimeGuards()` registers `window.error` and `unhandledrejection` listeners.
- Each incident is reported through observability and mirrored into `runtimeStore`.
- Blocking incidents surface a recovery UI instead of leaving the app in a silently broken state.

### 3. Runtime incident store
- `runtimeStore` owns:
  - `blockingRuntimeIssue`
  - `runtimeIssues`
  - `bootstrapRetryToken`
- App-level rendering can switch to the safe fallback without coupling every feature module to runtime guard internals.
- `bootstrapRetryToken` gives the app a clean, observable way to re-run guarded bootstrap logic without forcing a full page reload once React is already mounted.

### 4. Persisted storage hydration guards
- `storageGuards.js` centralizes guarded local-storage read/write/remove behavior.
- `uiStore` validates persisted theme values.
- `onboardingStore` sanitizes and validates persisted onboarding draft payloads.
- Invalid or corrupt payloads are cleared, classified, and reported.

### 5. Bootstrap payload validation
- `useAppBootstrap()` validates the critical startup payload set:
  - profile
  - target
  - templates
  - day summary
  - day entries
- Invalid payloads trip the blocking runtime fallback before broken UI is rendered.

### 6. Recovery module
- `recovery.js` centralizes:
  - recovery reason normalization
  - bounded retry tracking for the current tab/session
  - selective approved local-state reset
  - observability records for recovery actions
  - blocking issue construction with escalation metadata
- Recovery reason codes live in `recoveryReasonCodes.js` and currently include:
  - `storage_parse_failure`
  - `storage_schema_invalid`
  - `bootstrap_payload_invalid`
  - `runtime_guard_triggered`
  - `unrecoverable_startup_error`
  - `recovery_reset_executed`
  - `recovery_retry_requested`

## Selective reset policy

Recovery reset is intentionally narrow.

### Approved to clear
- UI preferences and shell-level local state:
  - `theme`
  - `dashboard-log-expanded`
- Local onboarding draft state:
  - `fitmacros-onboarding-draft-v1`
  - per-user onboarding flow draft keys built from `fitmacros:onboarding-draft:<uid>`
- Non-authoritative UI expansion state:
  - quick-log section expansion keys
  - history expansion keys
- Device-local template-management usage counter:
  - `fitmacros.templateManagementUsage`
- Session-scoped recovery loop tracking state

### Explicitly not cleared
- Firebase auth session state
- premium entitlement sources
- billing data sources
- server-backed meal logs
- server-backed templates
- any remote Firestore user record

No broad `localStorage.clear()` or blanket storage wipe is allowed in this recovery path.

## UX behavior

When a blocking safeguard trips:
- the app shows `RuntimeFallbackScreen`
- the user gets a retry startup path
- the user gets a selective reset-and-retry path
- the user can still hard reload if needed
- repeated failures in the same tab escalate the supporting copy
- every recovery action is recorded through observability
- the app avoids rendering partial or corrupted state

## Guardrail rule

Future persisted client hydration must go through the runtime storage guard helpers instead of direct `localStorage` parsing when the payload affects startup, auth, onboarding, or shell behavior.

Any future recovery reset path must extend the allowlist explicitly. Never widen recovery by clearing all storage.

## Public startup handoff polish

The public shell now includes critical inline startup styling in `index.html` so prerendered public-page content inherits the intended dark canvas, typography, and spacing before the main application bundle mounts. This reduces the visible unstyled flash during first load without changing prerender semantics or SEO output.

## Authenticated route scroll reset

The authenticated shell now resets the shared `fitmacros-content-frame` scroll position whenever the resolved in-app pathname changes. This keeps Today, History, Quick Log, Insights, More, Profile, Simulator, Meals, and More sub-screens aligned with the existing public-page behavior while avoiding per-screen scroll reset effects.
