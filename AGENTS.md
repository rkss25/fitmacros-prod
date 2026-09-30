# fitmacros repository instructions

## Source of truth

The latest user-supplied repository is the implementation source of truth. Approved changes made after that handoff become the new source of truth. Never restore older code over newer approved work without explicit rollback authorization.

Before changing behavior, inspect the actual implementation. Documentation is guidance and must be reconciled with code.

## Current development priority

The active UI/UX program is the isolated **Modernization Preview** under `src/modernization-preview/`.

- Keep Preview data deterministic and local-only.
- Do not write production Firebase/user state from Preview.
- Do not change billing, ads, Brain/domain formulas, production authentication, or production authenticated UI while correcting Preview visuals unless the user explicitly authorizes that work.
- Prefer shared Preview components/tokens/layout primitives over screen-specific hacks.
- Preview changes must remain usable on web/PWA and preserve the future cross-platform architecture.

Production migration begins only after the complete Preview is explicitly approved.

## Native development is deferred

The current native implementation is retained as a frozen code baseline, not as an active development stream.

Historical React Native migration phases/evidence/validators were intentionally retired on 2026-09-30. Do not recreate them. When native development resumes, perform a fresh audit of the then-current codebase and establish new validation from actual current requirements.

Keep existing `.native.*`, Expo configuration, platform adapters, dependencies, and implementation source unless a current task explicitly changes them. Do not infer native correctness from old history.

## Workflow

Default Workflow 1:

1. work from the latest full repository ZIP;
2. make changes locally;
3. run relevant source/test/build checks;
4. return a complete updated repository ZIP;
5. user reviews in StackBlitz and commits/pushes to GitHub main.

Do not perform ordinary development directly through GitHub APIs. Use StackBlitz sync helpers only when there is an actual sync problem.

## Implementation rules

- Make small, reviewable, non-breaking changes.
- Prefer shared components, shared styles, primitives, and layout logic.
- Keep business/domain logic out of presentation layers.
- Preserve Firebase data contracts unless explicitly changing them.
- Do not duplicate Brain formulas or create alternate calculation authorities.
- Do not remove incomplete product capabilities merely to simplify validation; complete or defer them according to product direction.
- No new console/accessibility noise in touched UI scope.
- Validate web, mobile web/PWA, and future cross-platform implications for UI architecture.

## Delivery

Every implementation handoff must include the full updated repository ZIP, preserving folder structure and excluding generated dependency/build outputs. If ZIP delivery fails, provide full updated contents for every affected file rather than snippets.