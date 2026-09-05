---
name: fitmacros-product-redesign
description: Audit, design, plan, implement, and review authenticated fitmacros product UX/UI, interactions, shared design-system evolution, responsive layouts, accessibility, and native experience quality. Use for product parity, read-only UX audits, explicitly authorized redesign, or design-system work; route public marketing to fitmacros-public-marketing and migration authority to fitmacros-migration-control.
---

# fitmacros product redesign

Follow root `AGENTS.md`. Read applicable sibling skills at `../<name>/SKILL.md`: `fitmacros-migration-control` for sequencing/parity/feature ownership, `fitmacros-validation-evidence` for proof, `fitmacros-git-native-safety` for recovery/native ownership, `fitmacros-expo-native` for engineering/runtime, `fitmacros-agent-orchestration` for coordination, `fitmacros-public-marketing` for public pages, and `fitmacros-handoff-delivery` for delivery. Do not duplicate their workflows. Repository paths below are root-relative.

## Choose mode and protect product intent

The legacy application is a product/behavioral reference, not automatically the visual or interaction target. Materially improving daily usability, especially iOS/Android experience, is a principal goal of the universal rebuild. Within explicitly authorized improvement, preserve correct capability, business/domain behavior, and useful expectations while correcting weak interaction, hierarchy, responsiveness, accessibility, native fit, and perceived speed. Do not reproduce a poor WebView interaction solely for parity when redesign is authorized. Migration itself is not blanket redesign permission.

Declare one mode:

- **PARITY:** preserve approved capability, workflow, data semantics, hierarchy, and shared interaction intent during architecture migration. Behavioral compatibility need not mean pixel identity. Document weaknesses and distinguish defects from intentional behavior; platform/accessibility corrections require applicable scope. Do not perpetuate WebView defects when the controlling requirement permits correction, or silently redesign unrelated behavior.
- **UX AUDIT:** read-only assessment of tasks, friction, hierarchy, interaction cost, consistency, navigation/state feedback, accessibility, responsiveness, native compromises, performance, reuse, and design drift. No implementation without separate authorization.
- **REDESIGN:** explicitly authorized improvement of screens, workflows, interaction systems, hierarchy, layout, navigation presentation, inputs, sheets, feedback, motion, and platform adaptation. Identify domain/business changes separately and obtain appropriate authorization; never alter rules or remove intended features to simplify UI work.
- **DESIGN SYSTEM:** improve shared tokens, typography, spacing, radii/elevation/surfaces/themes, icons, controls, rows/cards, navigation, overlays/composers, dates/selectors, feedback/loading/empty states, charts, and layout/responsive primitives. Inspect actual owners; do not create a parallel style system or over-generalize unique behavior.

Always separate observed behavior, problem, recommendation, proposed direction, approved decision, and implementation. Substantial redesign requires approval of a concrete direction unless already explicitly approved. Every intentional change stays inside that boundary.

## Inspect source and identify the right owner

Inspect actual implementation, shared primitives/components, tokens/styles, navigation/layout owners, platform variants, relevant legacy behavior, approved newer redesigns, and tests/parity evidence. Never redesign from memory, assume missing features, or replace newer approved patterns with historical code/screenshots. Inspect current routes for applicable authenticated areas such as onboarding, Today/History, logging/meals/templates/scanner, Insights/Projection/guidance, Profile/Premium/More/Settings/account flows, charts, and overlays; this is not a permanent route inventory.

Evaluate ownership in order: token → primitive → shared component → shared interaction system → shared layout → feature component → screen → platform boundary/component. Fix the highest appropriate reusable owner while keeping abstractions understandable. No repeated magic numbers, duplicate styling/interactions, route hacks, or screen overrides for shared root causes. Do not refactor unrelated systems.

For design-system changes, inspect duplication/drift, use semantic tokens, preserve existing consumers unless deliberately migrated, verify representative consumers and both themes, and migrate incrementally. Do not replace the whole system merely because redesign began.

## Define universal intent and deliberate adaptations

Share business/domain behavior, information architecture, capability, identity, design semantics, and component intent across Web/PWA, iOS, and Android. Presentation need not be identical. A shared composer can use a phone sheet, tablet adaptive overlay, and desktop semantic dialog with the same fields, validation, rules, save behavior, and feedback semantics. Keep differences behind shared/platform boundaries, not scattered `Platform.OS` decisions in feature/domain code.

Aim for fast, calm, coherent, polished daily use: touch-friendly, keyboard-friendly, responsive, and native where useful. Avoid a wrapped website, generic starter, disconnected cards, squeezed desktop layout, stretched mobile layout, or imitation of another app. Platform conventions, pickers, haptics, and gestures should improve usability rather than exist for novelty. Preserve discoverable alternatives to gestures and avoid hover-only touch actions. Do not blindly impose iOS aesthetics on Android/web.

Review navigation hierarchy, tabs/back, push/replace, browser history, native gestures, deep links/modal/nested flows, restoration, scroll, safe areas, and nav consistency/discoverability. Canonical route changes require applicable architecture/migration authorization.

## Review interaction and visual systems

- **Composers/sheets/dialogs:** shared opening/closing, backdrop/gesture dismissal, bounds/safe areas, keyboard avoidance, internal scroll, focus/background interaction, nav visibility, close/confirmation, pending/success/error, and accessibility. Adapt phone/tablet/desktop presentation without duplicating feature implementations.
- **Repeated entry:** optimize high-frequency logging for field count/defaults, keyboard/numeric/decimal/unit handling, validation timing, selectors/dates, focus/autofocus, errors/disabled states, submit placement, touch reach, and mobile-web zoom. Avoid decorative friction and unnecessary confirmations; retain warranted destructive confirmation.
- **Lifecycle/feedback:** preserve approved startup/auth/onboarding semantics. Use real lifecycle loading, immediate local response, safe optimism, background refresh, useful skeletons, and narrow pending states. No fake delays, repeated fullscreen spinners, routine blocking navigation overlays, or loaders concealing performance defects. Communicate press/pending/success/failure/disabled/retry with the smallest effective mechanism; avoid duplicate success feedback and preserve approved frequent log/delete patterns absent redesign authorization.
- **Hierarchy/layout:** make location, priority, available action, change, and next step clear. Use grouping, alignment, typography, spacing, and progressive disclosure instead of excessive cards/borders/chrome. Inspect page margins/width, density, rhythm, nav clearance, safe areas, sheet padding, tablet space, and mobile reach.
- **Typography/theme/icons:** use current shared roles and semantic tokens for scale/weight/line height/casing, numeric emphasis, labels/guidance/rows/charts. Avoid tiny text, excessive bold/uppercase, and oversized headings. Preserve macro/category meaning, light/dark contrast, and warning/success/info distinctions. Keep icon weight/size/alignment/states and targets consistent; text may communicate better than an icon. Avoid per-screen palettes and decorative backgrounds/accents everywhere.
- **Charts/guidance:** start from the user's question; review scale, labels, legends, tooltip/touch/hover, empty/loading, summaries, sizing, semantics, and meaningful motion. Touch cannot depend on hover. Guidance must be actionable, concise, prioritized, target-aware, and noncontradictory. Resolve presentation in UI owners, never Brain/domain recommendation formulas.
- **Empty/error states:** explain absence and the next action; avoid vague decorative cards. Preserve input, explain the immediate problem, offer retry or useful next steps, distinguish permanent failures, and avoid raw technical errors. Keep useful diagnostic logs.
- **Accessibility/motion:** inspect roles/labels, screen readers, focus order/visibility, keyboard, touch targets, text scaling, contrast, reduced motion, forms/error and state announcements, chart summaries, and overlay focus management. Motion should explain hierarchy/state/navigation, not block interaction, shift layout, or create constant/excessive movement. No new accessibility, console, runtime, or type noise in touched scope.
- **Performance:** investigate measured render/rerender, list virtualization, chart/image cost, JS/native boundaries, animation threading, layout work, synchronous/data loads, startup, and transitions. Do not prematurely optimize or mask slowness with fake loaders; use validation-evidence/Expo-native for proof.

Treat mobile, large mobile, tablet, desktop, and wide desktop deliberately. Choose stacking/columns, density, sheets/dialogs, navigation, fixed/sticky behavior, reading width, and touch/pointer affordances by task while preserving hierarchy. Tablet is not a large phone. Desktop remains first-class: verify keyboard/hover/focus, history, widths/density, dialogs, scroll, and large-screen composition.

On native redesign, inspect safe areas/system bars, transitions, scroll, keyboard/focus, press/targets, gesture conflicts, sheets, haptics if used, back, relevant rotation, system text scaling, and screen readers. Browser/React Native Web preview cannot prove native polish.

## Execute redesign with evidence

1. **Inspect:** establish strengths, approved improvements, regressions, friction, duplicated/inconsistent patterns, WebView compromises, accessibility/responsive/performance issues, and drift.
2. **User goal:** state who acts, what they need, frequency, friction, and desired outcome. Prioritize daily high-frequency ergonomics over decorative polish.
3. **Root cause:** classify token, primitive, shared component/interaction, layout/navigation, feature/screen, platform, runtime/performance, or product/domain behavior. Do not patch shared problems locally.
4. **Direction:** specify preserved versus intentionally changed behavior, hierarchy, interactions, owners, universal/platform/responsive adaptation, accessibility, motion/loading/feedback, and expected benefit. Secure missing substantial-direction approval before implementation.
5. **Foundations and implementation:** where needed sequence tokens → primitives → shared components/interactions → layout → features/screens. Implement the smallest coherent reviewable cross-platform slice; do not rewrite a feature group for a shared-component fix.
6. **Review:** inspect default/loading/empty/error/pending/success, overflow/long content, keyboard open/dismissed, overlay open, scrolling, touch/pointer, small/tablet/desktop, and light/dark states. Static screenshots alone cannot approve interaction-heavy work.
7. **Accept:** use validation-evidence, Expo-native for actual native runtime proof, and migration-control for applicable phase gates. A beautiful screen does not prove migration completion.

Capture before/after evidence sufficient to separate reference behavior, intentional redesign, and regression: screenshots where appropriate, interaction notes, viewport/device/theme, expected differences, and runtime evidence. Old screenshots provide context, not a pixel-perfect target during authorized redesign. Record intentional differences explicitly.

When authorized and useful, research interaction/platform patterns in tracking, wellness, logging/finance, habits/productivity, dashboards, and official platform guidance. Separate observation, why it works, fitmacros relevance, and proposed adaptation; do not copy competitor layouts, identity, wording, screenshots, proprietary assets, or distinctive expression.

Use orchestration only when useful and explicitly authorized. UX/interaction/visual/accessibility/native/performance reviewers are normally read-only. Avoid competing redesigns of the same screen/shared owner. The lead owns direction, shared ownership, consistency, source-of-truth, integration, and acceptance recommendation.

## Required task output

For meaningful product UX/UI tasks, report:

1. **Mode** — PARITY, UX AUDIT, REDESIGN, or DESIGN SYSTEM.
2. **Authorization / migration status**
3. **Current verified UX state**
4. **User goal / workflow**
5. **Observed friction or requirement**
6. **Legacy constraint versus actual product requirement**
7. **Root UX/UI owner** — token, primitive, shared component, interaction system, layout, navigation, feature, screen, or platform boundary.
8. **Behavior that must remain**
9. **Intentional redesign changes**
10. **Recommended interaction/design**
11. **Universal versus platform-specific behavior**
12. **Affected files/components/owners**
13. **Accessibility implications**
14. **Performance/perceived-speed implications**
15. **Responsive/platform implications**
16. **Validation and visual/runtime evidence required**
17. **Intentional differences from legacy/reference**
18. **Stop boundary**

Recommendations are not approvals. Stop at the authorized audit, design, implementation, or acceptance endpoint without phase advancement or unrelated scope expansion.
