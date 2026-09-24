# fitmacros authenticated redesign handoff

## Source and intent

Continue from this complete repository, not an older Codex session or migration branch. See STATUS.md for the checksum-pinned accepted public-design baseline. The current folder is a source snapshot, not a Git checkout. The user authorized reimagining navigation/grouping/discovery as well as visual design, while preserving product capabilities and domain behavior.

## Experience map

| Section | Capabilities and canonical paths |
| --- | --- |
| Today | Daily nutrition/guidance/food details at `/today`; Journal, date ranges, adjustments and history at `/history` |
| Food | Search/categories, recent/favorite/saved/curated foods, servings, manual/photo/barcode logging at `/quick-log`; saved meals, editing and auto-log schedules at `/meals` |
| Progress | Trends, ranges, highlights and guidance at `/insights`; scenarios, assumptions, full reports and PDF at `/projection-simulator` |
| You | Profile, body/targets, baseline and review at `/profile`; Premium plan/billing at `/premium` |
| Settings | Theme/accent, consent, notifications, feedback, help/legal, deletion and sign-out; existing claim-gated admin/wiki destinations |

`experienceNavigation.ts` owns visible grouping. `ExperienceFrame.tsx` and the shared feature surfaces render on React Native and React Native Web. Width/spacing/wrapping can adapt; no separate desktop navigation or product hierarchy is introduced. Native internal Expo tabs preserve routing/state but their legacy tab bar is hidden. Existing direct routes remain valid.

## Stack and boundaries

Expo 57, Expo Router, React 19, React Native 0.86, React Native Web, Zustand and Firebase remain the stack. Vercel still serves the Expo static `dist/` output. No Vite/Capacitor runtime or second router was introduced. Canonical Brain code, Functions, Firebase rules and indexes are unchanged.

New Expo-compatible dependencies: print, sharing, document-picker and file-system, for native report export and feedback attachments. Existing Android ads compatibility pin remains 16.3.4. Native binaries must be rebuilt to include added modules; a web deploy does not update installed native apps.

Shared controllers retain entitlement checks, quotas, authoritative calorie/domain calculations, uploads/cleanup, deletion confirmation and recurring schedule semantics. Platform adapters handle auth users, billing (Paddle versus RevenueCat), camera/photo/file access, printing/sharing, consent, notifications and persistent preferences. Native users come from AuthSessionProvider; browser users retain the existing web selector. Native preferences and weekly meal-management usage persist through AsyncStorage. Food icons are bundled on native.

Public marketing and its independent theme remain untouched. Login/onboarding and administrative feature bodies retain their established implementations. Existing native Brain memory/admin/provider activation policies are not expanded by this UI work. Notifications on web accurately indicate the existing unsupported provider boundary. Voice entry remains the existing placeholder.

## Verification and remaining acceptance

See VALIDATION.md for exact executed checks and remaining failures. JavaScript exports are not native application compilation, installation, device QA or provider certification. No authenticated browser screenshots were obtained: the available browser rejected the local preview URL. No live sign-in, camera-device exercise, payments, push delivery, destructive account request or production Firebase write was performed.

The complete historical test suite remains red and must not be described as an unchanged baseline failure set or a passed release gate. Focused shared-controller tests cover critical new interactions. Review current failures against the included report before production acceptance. Previously deferred migration/provider/store/privacy and Phase 2M evidence remain open.

## Run and review

Use Node 22+ and `npm ci`. Keep existing project environment configuration. Use the repository Expo development scripts for local/StackBlitz review; run `npm run build` for the Vercel production web output. Use `npm run expo:typecheck`, `npm run lint`, `npm run uiux:source:validate` and `npm run test:authenticated-design` for the focused checks. Existing native development-build workflows remain repository-owned.

Import this source into the intended GitHub working repository after reviewing its diff; do not blindly replace newer independent changes. Commit/push through the existing GitHub→Vercel workflow when ready. Review a preview deployment with a real signed-in test account before production acceptance. Use the same navigation/flows on narrow and wide web, installed PWA, iOS and Android. Exercise profile save/photo, food manual/scan/save/log/delete, recurring meal schedules, history ranges/adjustments, planning PDF, platform billing, feedback attachments, consent and notifications. Verify keyboard/safe-area/back behavior and accessibility on devices.

No Firebase deployment is required by the unchanged backend/rules/indexes in this handoff. Native builds and runtime verification remain separate from Vercel. Nothing has been pushed or deployed by this session.

## Continuation instruction

Read AGENTS.md and applicable repository workflow/migration instructions, then this directory. Preserve this implementation and the approved public pages. Resolve documented failing tests and obtain authenticated browser/device evidence without reviving the older desktop/mobile split. Do not mark Phase 2M complete from source checks or JS exports. Do not alter Brain formulas, production data or provider configuration to make a UI check pass.
