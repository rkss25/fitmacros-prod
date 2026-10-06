# Production readiness

Repository checks establish source quality, not production readiness. Validate changed scope with `npm run release:validate`; use `npm run release:validate:extended` for the broader local suite. Production claims require evidence for the target environment.

For web, verify a built `dist/`, Vercel environment/configuration, public routes, PWA/service worker behavior, analytics/observability, forms and bot protection. For Firebase, verify the intended project, deployed Functions/rules/indexes, required secrets, and post-deploy behavior. For billing, ads, and consent, verify provider configuration and production policy separately.

Native work is deferred. The retained Expo / React Native code is a frozen baseline, so source checks do not establish EAS, signing, builds, device behavior, store readiness, privacy disclosure, or provider integration. Any future native release starts with a fresh source audit and then gathers actual build/device/store evidence.

Never deploy, publish, or infer readiness from repository validation alone.


## Modernization Preview assisted-entry hardening — 2026-10-06

The isolated Modernization Preview now includes real local microphone recording through Expo Audio for Voice Log, plus the existing real local Photo/Barcode capture paths. This is source/runtime foundation work only. Voice understanding remains deterministic Preview-local processing; no production transcription API, Firebase voice-processing path, Brain logic, billing/entitlement behavior or production persistence path was added.

The shared assisted-entry presentation now preserves dynamic barcode identity, including the actual barcode number, through the Preview food model and renders it with one gradient barcode visual owner. Shared action feedback also owns fixed toast geometry/status semantics and shared authenticated bottom-content clearance.

These changes do **not** establish native production readiness. Native microphone permission prompts, iOS/Android recording lifecycle, interruption/background behavior, EAS builds, privacy disclosures and real-device assisted-entry flows remain deferred evidence gates and must be validated when native development resumes.
