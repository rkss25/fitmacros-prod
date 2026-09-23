# Approved public design integration — 23 September 2026

## Scope and source of truth

Workflow 1 — Online Repo. The user approved the completed isolated Sites design and explicitly authorized its integration into the full existing repository. Authenticated redesign is deferred until the user validates this delivery.

Baseline: `fitmacros-mobile-web-visual-parity-corrective-2026-09-16-full-repo(1).zip`. The untouched supplied ZIP remains frozen; this delivery is a separate cumulative working copy. No remote repository, production site or backend was changed.

The approved visual source was the isolated `fitmacros-public` Sites project. Its React presentation was ported into the existing Expo public-web boundary. **No Next/Vinext, Tailwind runtime, Cloudflare runtime, second router or new package dependency was added.** Root/functions package manifests and lockfiles, Expo configuration and `vercel.json` are unchanged.

## What changed and where

| File/group | Change and architecture reason |
| --- | --- |
| `src/features/public/universal/PublicSiteChrome.web.tsx` | New public navigation/footer/scroll surface; Expo navigation and original session-aware redirects retained. Delegates login to preserved shell. |
| `src/features/public/universal/PublicAuthEntryChrome.web.tsx` | Exact copy of the original public shell, retained specifically to keep login presentation and behavior unchanged. |
| `src/features/public/universal/PublicRouteScreen.web.tsx` | Renders approved public templates, retaining canonical RouteSeo and the existing structured-data builder. |
| `src/features/public/modern/pages.web.tsx` | All 17 public pages and 16 canonical article presentations. Canonical article, pillar, information, methodology and roadmap modules remain the content owners. |
| `src/features/public/modern/interactions.web.tsx` | Accessible mobile menu, product states, local-only logging demo, search, print and consent preferences. Login links are same-origin `/login`; consent uses existing persistence. |
| `src/features/public/modern/primitives.web.tsx` | Small semantic web-only tab/table primitives replacing Sites-specific dependencies. Native HTML selects and dialog remain within the public web boundary. |
| `src/features/public/modern/publicDesign.web.css` | Approved green/citrus/editorial design, responsive layouts and motion, scoped to the new public surface so app styles are not replaced. |
| `src/features/public/modern/terms.json`, `privacy.json` | Exact policy-section snapshots, tested against existing legal source. Future authorized legal edits must update both representations. No legal meaning changed. |
| `src/features/public/components/ContactForm.jsx` | Optional `presentation="modern"` wrapper. Existing identity, validation, attachments, honeypot, Turnstile, API, loading, retry and feedback controller retained. |
| `public/images/public-modern/*` | Six optimized responsive food images copied from the approved design; existing assets retained. |
| `src/features/public/modern/*.spec.jsx` | Focused integration and mocked contact-controller tests. No live messages sent. |
| `scripts/vitest-public-integration.config.mjs` | Focused test configuration matching Expo automatic JSX; does not alter the legacy test configuration. |
| `scripts/validate-public-design-export.mjs` | Checks the actual exported HTML and metadata for all 33 public routes and login isolation. |
| `CHANGELOG.md`, `src/features/wiki/wikiContent/cssAndUiSystem.js` | Documents the public-only design boundary and canonical ownership. |

The authenticated routes, native implementations, authentication service, onboarding, stores, Brain/domain logic, Firebase/Functions/rules, billing and entitlements were not modified. Existing source files were not deleted.

## Production behavior, not prototype behavior

- Contact uses the existing real submission controller; it is no longer a fake submission demonstration. Local tests mock the API and do not send messages.
- Cookie preferences call the existing consent hook/service. There is no parallel consent store.
- Product previews remain labeled synthetic examples, not a claim that authenticated UI was redesigned. Logging demos never write account data.
- Current provider prices, trial terms and service health are not invented. Pricing directs visitors to account offers; status explicitly does not claim live monitoring.
- Public canonicals/indexing remain repository-owned. The prototype's global noindex setting is not copied.
- Article titles, dates, slugs, text, references and related links are read from the canonical registry. Policies preserve the original section text.

## Validation evidence

See `VALIDATION-2026-09-23.md` for final results and known pre-existing failures. Passing a production export or DOM test does not establish visual parity in a real browser or on a physical device.

## Your deployment workflow

1. Extract this full repository ZIP into your existing StackBlitz/GitHub working project, preserving its Git connection. Do not nest the repository under an extra source folder.
2. Use the existing install/start workflow: `npm ci`, then `npm run dev`.
3. Review public pages and the unchanged login/authenticated app.
4. Commit and push using your existing StackBlitz → GitHub workflow. Vercel continues to use the unchanged `npm ci`, `npm run web:build`, `dist` configuration.

No Firebase deployment or native binary build is required by this public-web-only change. Keep existing environment configuration. No live deployment has been performed by the assistant.

Useful local checks:

```sh
npm run web:build
node scripts/validate-public-design-export.mjs
npx --no-install vitest run --config scripts/vitest-public-integration.config.mjs
npm run uiux:web:parity:validate
```

After your acceptance, this full repository—not the old baseline or standalone Sites source—becomes the next implementation checkpoint. Authenticated-page redesign must start from it.
