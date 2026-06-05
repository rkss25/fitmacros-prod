# fitmacros Firebase session warm-up

fitmacros keeps the existing food logging interaction model: `+ -> loader -> check -> toast`. The app must not add fake pending rows, transaction banners, or new screen loaders to hide backend delay. Perceived speed should come from making Firebase/auth/core data ready earlier.

## Goals

- Warm Firebase/Auth/Firestore after auth and onboarding are confirmed.
- Keep the first food-log write closer to later-session write speed.
- Warm common screen data silently so route changes do not introduce visible loading states.
- Keep read cost bounded and predictable.
- Do not change food logging UI, write semantics, toast timing, or business logic.

## Cost guardrails

Warm-up must stay small and targeted:

- Run core warm-up once per user/session window, with a 10-minute freshness guard.
- Skip warm-up on `saveData`, `slow-2g`, and `2g` connections.
- Use idle scheduling so warm-up does not compete with first paint or active logging.
- Do not open broad collection listeners.
- Do not prefetch all History, all Insights ranges, all templates repeatedly, or full historical entries.
- Prefer existing store cache checks before any read.
- Keep warm-up reads mostly to data that is already likely to be needed: today summary/entries, templates, small History summary range, and route-specific Insights support data only when the user navigates there.

## Current warm-up contract

The session warm-up layer lives in `src/lib/hooks/useSessionDataWarmup.js` and is wired from `src/app/App.jsx` after authenticated bootstrap completes.

Core warm-up:

- Auth token/network warm-up through `warmAuthenticatedFirebaseSession`.
- Today summary and entries with quiet read options.
- Templates with quiet cache-aware read options.
- A small History summary cache for the currently available history tier.

Route warm-up:

- Today warms today summary/entries.
- Quick Log and Meals warm templates.
- History warms summary cache for the visible history tier.
- Insights warms only a bounded 30-day support set: History summaries, weight logs, and program phases.

## UI rules

Warm-up is invisible. It must not:

- show section loaders,
- show `Loading ...` copy,
- change the food logging button sequence,
- show success toasts before writes complete,
- change active screen state unexpectedly.

Store read actions support quiet/prefetch options so background reads hydrate caches without flipping loading/error UI states.
