# FitMacros consent and cookie governance - phase G3

## Goal
Introduce a real consent model that keeps non-essential analytics off until a user explicitly allows it, while preserving product correctness, routing stability, and revisitable privacy controls.

## Current verified outcome
- Consent is centralized in `src/lib/consent/*` with a versioned, explicit state model.
- Default behavior is strict: analytics and marketing are off until the user makes a choice.
- Consent preferences persist through local storage and are restored safely on subsequent sessions.
- GA4 is no longer bootstrapped from `index.html`; it is initialized only after analytics consent is allowed.
- Shared in-app ad placements now fail closed behind stored marketing consent, so no AdSense script or ad request is attempted before the user explicitly opts in.
- Consent can be revisited from the More screen through the Cookie Preferences entry.

## Consent state model
Source of truth: `src/lib/consent/consentTypes.js`

```js
{
  version: 1,
  necessary: true,
  analytics: false,
  marketing: false,
  hasInteracted: false,
  updatedAt: null,
}
```

### Rules
- `necessary` is always enabled and is not user-toggleable.
- `analytics` stays off until explicitly granted.
- `marketing` stays off until explicitly granted.
- Sponsored placements and advertising scripts are treated as marketing consent dependents.
- `hasInteracted` distinguishes a strict default state from an explicit rejection.
- `updatedAt` records the latest saved preference change.

## Persistence model
Source of truth: `src/lib/consent/consentStorage.js`

- Storage key: `fitmacros_consent_v1`
- Uses guarded local storage helpers so malformed or partial payloads do not crash the app.
- Corrupt values normalize back to the strict safe default.

## Runtime gating
Source of truth: `src/lib/consent/consentRuntime.js`

Exposed helpers:
- `getConsentState()`
- `subscribeConsent(listener)`
- `hasUserMadeConsentDecision()`
- `canTrackAnalytics()`
- `canTrackMarketing()`
- ad rendering must also require `marketing === true` and `hasInteracted === true`
- `acceptAllConsent()`
- `rejectNonEssentialConsent()`
- `saveConsentPreferences({ analytics, marketing })`

## Analytics integration
Source of truth: `src/lib/observability/analytics.js`

### Guardrail
- `trackEvent(...)` becomes a safe no-op until `canTrackAnalytics()` returns true.
- No GA4 event is emitted before consent.
- No observability analytics record is published before consent.

### GA4 runtime behavior
- GA4 script injection is consent-aware and initialized lazily.
- The measurement ID remains `G-54LSJNHQSG`.
- `window['ga-disable-G-54LSJNHQSG']` is kept in sync with consent state.
- `send_page_view` remains false so route events stay controlled by the analytics layer.

## User experience
### Initial banner
- Displayed only when the user has not yet made a consent choice.
- Actions:
  - Accept all
  - Reject non-essential
  - Manage preferences

### Preferences sheet
- Shows:
  - Necessary (always enabled)
  - Analytics toggle
  - Marketing toggle
- Saving applies immediately for future analytics decisions.

### Revisit entry
- More screen → Cookie Preferences
- Marketing consent also controls whether shared in-app sponsored placements can render

## Policy alignment
- Privacy policy now states that non-essential analytics remains off until explicitly enabled.
- Cookie page now explains the necessary/analytics split and where the choice can be changed later.

## Guardrails
- Do not scatter consent checks across components.
- Do not reintroduce GA bootstrap in `index.html`.
- Do not treat banner dismissal as consent.
- Do not replay blocked analytics events retroactively unless explicitly designed later.
