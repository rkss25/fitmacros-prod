# Public design integration — validation evidence

Environment: Linux, Node 24.19.0, clean root and Functions installs from unchanged npm lockfiles. Repository/Vercel Node requirement remains unchanged. Workflow 1 — Online Repo.

| Check | Result | Evidence / limitation |
| --- | --- | --- |
| Root `npm ci` | PASS | Clean install from supplied lockfile; no dependency changes. |
| `npm run web:build` | PASS | Complete Expo static export, source/content/asset gates, service-worker stamp and export validation. |
| `node scripts/validate-public-design-export.mjs` | PASS | All 33 exported public routes have one H1, correct source titles/canonicals/robots, matching source JSON-LD when applicable, existing image files and approved public surface. Login retains original shell. |
| Focused public integration suite | PASS | 65 tests: 33 route presentations/links, 16 complete article bodies/references, policies, tabs, logging simulation, article search, mobile-menu event/focus handling, real contact-controller loading/success/failure with mocked API, consent delegation, Expo routing and session redirects, login and CSS isolation. |
| Functions tests | PASS | 138/138. No Functions changes or deployment. |
| Lint | PASS with existing warning | Zero errors; one existing Fast Refresh warning in `ProtectedNavigationContext.jsx`. |
| Authenticated mobile-web parity source validator | PASS | Existing protected presentation contract remains intact. Not a visual/device test. |
| Full TypeScript check | FAIL — pre-existing | Same six diagnostics reproduced on untouched baseline using the same installed dependencies. No new integration diagnostics remain. |
| Broad default test suite | FAIL — pre-existing | Baseline and integration each report 72 failed / 199 passed files and 273 failed / 1087 passed tests. Failure names match. The dominant existing issues include the default JSX transform, missing protected-navigation providers in old tests, and stale source-contract expectations. No baseline tests were rewritten or weakened. |
| Production dependency audit | OPEN — inherited advisories | Unchanged root graph: 5 findings (2 high, 3 moderate). Unchanged Functions graph: 4 findings (1 high, 3 moderate). No dependency upgrades attempted in this public-only task. |
| `npm outdated` | PASS — inventory obtained | Informational dependency inventory only; no versions changed. |
| Real-browser visual and responsive verification | BLOCKED | Browser could not connect to the local preview server in this execution environment. No new desktop/mobile screenshots or seven-width visual passes are claimed. |
| Browser hydration, real keyboard/print/reduced-motion behavior | OPEN | Implementation and DOM tests are present; real-browser verification remains necessary. DOM emulation is not browser proof. |
| Live contact, Turnstile, authenticated consent sync | OPEN | Real controller/service retained; API was mocked in tests. No messages or production account writes made. |
| Sign-in, authenticated sessions and native iOS/Android runtime | OPEN | No credentials/device sessions used. Authenticated/native source preserved; deferred native checks remain deferred. |
| Live billing/provider offers and service health | OPEN | No fabricated prices, trial terms, uptime or status claims. |
| Vercel / Firebase deployment | NOT PERFORMED | ZIP handoff only; user owns commit/push/deployment. |

## Existing TypeScript diagnostics

- `src/app/(protected)/(tabs)/quick-log.web.tsx`: two errors concerning `onOpenMeals` and inferred navigation callable type.
- `src/app/(protected)/(tabs)/today.web.tsx`: two errors concerning `onAddFood` and inferred navigation callable type.
- `src/features/dashboard/native/DashboardNativeScreen.tsx`: string versus null/undefined inference.
- `src/navigation/protected/NativeProtectedTabs.tsx`: React Native ColorValue versus string.

These are not introduced by the public integration. They were left untouched to honor the deferred authenticated-work boundary. A successful Expo/Vercel build does not mean the whole pre-existing test/type gate is green.

## Release classification

The repository-owned release planner reports Vercel web deployment required; no Firebase/Firestore deployment, native binary build or dependency installation change required. It conservatively flags native validation/EAS Update eligibility because some public content and documentation paths do not carry platform suffixes. Those files are used by the web-only public presentation; no OTA update has been published or authorized by this delivery. Native runtime evidence remains OPEN.

## Owner review before the next phase

Review the homepage and supporting public pages at desktop and mobile widths; check menu open/close, product tabs, simulated logging, article filtering/reading, real contact form, cookie preferences, login handoff, browser back/forward and a normal signed-in session. Verify the approved design visually before approving this checkpoint.

Authenticated redesign has not started. Subsequent work must build on this delivered repository after acceptance.
