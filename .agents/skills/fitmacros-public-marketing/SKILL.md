---
name: fitmacros-public-marketing
description: Analyze, plan, write, design, and review fitmacros public/marketing pages, positioning, conversion, SEO, content strategy, and AdSense low-value-content readiness. Use for public-site parity, explicitly authorized improvement/redesign, or AdSense audits/remediation; does not authorize early Phase 1G migration, redesign, deployment, or review submission.
---

# fitmacros public marketing

Follow root `AGENTS.md`. Use sibling skills at `../<name>/SKILL.md` when applicable: `fitmacros-migration-control` for sequencing/authorization, `fitmacros-validation-evidence` for proof, `fitmacros-git-native-safety` for Git/ownership, `fitmacros-expo-native` for Expo, and `fitmacros-agent-orchestration` for delegation. Do not duplicate their workflows. Repository paths below are root-relative.

Full public website migration belongs to controlling **Phase 1G — Public website, SEO and PWA migration**. This skill does not authorize starting it early. Verify applicable authority with migration-control; public-site quality alone cannot establish phase completion. The user identifies the public experience as weak and reports repeated AdSense rejection for **Low value content**. Treat publisher value as a first-class concern without assuming the historical rejection describes the current deployment.

## Select an explicit mode and boundary

- **PARITY:** preserve current production behavior during architecture migration. Do not silently change messaging, information architecture, navigation, pricing presentation, visual hierarchy, or conversion flows. Document defects; behavior-changing fixes need appropriate authorization.
- **IMPROVEMENT:** deliberately improve strategy, positioning, messaging, design, conversion, content, IA, SEO, trust, accessibility, performance, and responsiveness only with explicit improvement/redesign authorization. Never convert parity into improvement implicitly.
- **ADSENSE READINESS:** assess or remediate publisher value against current official guidance before another review. Audit permission does not authorize edits or submission. Improve visitor usefulness, originality, crawlability, and credibility rather than gaming approval; never guarantee approval.

State whether scope is audit, recommendation, approved implementation, or acceptance. Distinguish observation, recommendation, user-approved decision, and implementation throughout. For broad redesign, develop a concrete direction and obtain approval before broad implementation unless that direction is already explicitly approved.

## Establish current public truth

Before significant work, inspect actual route manifests, navigation, implementations, SEO configuration, generated/static output, and responsive behavior. Inventory landing/home, product/features, pricing, About, Contact, Support, Careers, Feedback, Privacy, Terms, Cookies, articles/guides, and public utilities as they actually exist; do not invent missing routes or reuse remembered inventories.

Inspect sitemap, robots, ads.txt, canonical metadata, manifest/PWA assets, and relevant ad configuration. Preserve canonical URLs unless an approved IA change requires otherwise. Keep private/protected routes noindex and personal data out of static public HTML. Read only applicable repository migration/parity/validation docs and inspect `package.json` for existing checks.

Evaluate the connected funnel: visitor intent → value proposition → differentiation → product understanding/proof → trust → pricing/value/objections → CTA → onboarding/login handoff, with supporting content retaining interest. Give each significant page a clear acquisition, education, trust, conversion, support, product-understanding, or search-discovery role; avoid one template for every page.

## Ground strategy, claims, and visuals

For significant improvement, define audience, problem, value proposition, differentiator, supporting capabilities, available proof, primary/secondary CTAs, objections, and page-specific messaging before visual implementation. Explain what fitmacros does, who benefits, how tracking and the Brain help, actual workflows, Premium value, and reasons to trust/start in concrete language. Always style the brand `fitmacros`. Avoid SaaS jargon, empty superlatives, excessive AI claims, transformation promises, fitness clichés, long hero copy, feature dumping, and repetition.

Verify material claims against current code, approved product state, or authoritative documentation. Never invent features, integrations, AI abilities, outcomes, science/medical claims, pricing, subscription/trial eligibility, users, statistics, testimonials, reviews/ratings, credentials, biographies, endorsements, awards, press, partnerships, or platform/native-store availability. Do not change Brain formulas to support copy or disclose proprietary details that should remain private. Separate product behavior, fitmacros methodology, general education, and sourced scientific/nutritional claims; avoid unnecessary medical advice and diagnosis/treatment implications.

Verify approved monthly/annual prices, trials/eligibility, Premium entitlement, web/native billing state, and actual platform availability. Historical docs do not prove live billing readiness. Keep provider implementation details out of consumer copy unless useful. No dark patterns: fake urgency/scarcity/activity, hidden pricing, misleading trials/CTAs, or obstructed cancellation/decline.

When external research is allowed and useful, compare relevant tracking/nutrition/coaching or adjacent SaaS experiences for positioning, first-screen clarity, navigation, demos, pricing/trials, trust/methodology, objections, content/search intent, mobile/accessibility/performance, and publisher quality. Cite sources and separate observed patterns, interpretation, and fitmacros recommendations. Do not copy wording, distinctive layout expression, branding, screenshots, illustrations, or proprietary assets.

Use real product screenshots, accurate frames/states/charts/workflows, and focused demonstrations where authorized. Do not fabricate UI/capabilities; use safe sample data without exposing private users. Preserve approved identity, tokens, macro colors, light/dark semantics, and universal visual direction unless rebranding is authorized. Favor hierarchy, typography, spacing, content rhythm, restrained effects, useful imagery, and purposeful motion. Avoid generic gradient/glass-heavy templates, clutter, empty heroes, meaningless animation, and visuals unrelated to the app.

Reuse shared tokens/primitives and justified public components. Durable shared decisions belong in shared owners. Semantic HTML and web-only public components are appropriate where native abstractions harm accessibility, static rendering, SEO, performance, or layout. Avoid duplicated page JSX and route-specific styling hacks.

## Review public quality

- **SEO/content:** inspect search intent, unique useful crawlable body content, title/description, canonical/robots, headings/landmarks, internal links, sitemap, applicable truthful structured data, social metadata, and duplicate/thin risks. No keyword/link stuffing, low-value programmatic URL expansion, or generic keyword-led articles.
- **Editorial:** for each proposed page, define intent, fitmacros qualification, unique value, product/topic relationships, appropriate CTA, research/evidence needs, and indexability. Prefer fewer strong pages. AI text needs factual review, original fitmacros insight, clear structure, readability, and removal of filler/repetitive templates; technical uniqueness is not value.
- **Trust/conversion:** inspect methodology/data/privacy explanations, genuine attribution, About/Contact/Support/legal completeness, pricing/FAQ/limitations, CTA hierarchy/consistency, navigation friction, feature/content-to-product paths, trust at commitment points, mobile CTAs, and onboarding handoff.
- **Accessibility:** check keyboard/focus, landmarks/headings, labels/forms, touch targets, contrast, reduced motion, alt text, text resizing, meaningful links, screen readers, and accessible charts. No new accessibility or console noise in touched scope.
- **Performance/responsiveness:** inspect JS weight, images/dimensions/formats/lazy loading, fonts, layout shift, animation, hydration/interactivity, third-party/analytics/ad scripts, and static rendering. Use repository reference viewports for mobile, large mobile, tablet, desktop, and wide desktop; inspect content order, hero/nav, imagery, pricing/tables/cards, articles/reading width, CTAs, and footer rather than scaling one layout.
- **Infrastructure:** preserve robots.txt, sitemap.xml, ads.txt, manifest/icons/service worker, applicable .well-known assets, Firebase auth-helper routing, Vercel redirects/rewrites, security headers/CSP, static HTML generation, and canonical routing. Use validation-evidence for actual proof.

## AdSense readiness workflow and report

When this mode is requested, establish actual visible/crawlable production content, article/methodology/product/trust inventory, indexability/static HTML, and ad eligibility/configuration. With internet access, consult CURRENT OFFICIAL Google AdSense/Publisher guidance on low-value, unique/value-added and replicated content, navigation, publisher content, and placement. Record source URLs, review date, and applicable guidance. Without access, state policy verification is blocked; do not present remembered guidance as current. Forums are secondary anecdotes, never policy. Do not invent word/article minimums, scoring formulas, approval recipes, or crawling deadlines.

Classify each route by content type (marketing, methodology, education/article, feature/comparison, pricing, support/trust, tool/utility, legal, duplicate, private) and value: **STRONG VALUE**, **NEEDS IMPROVEMENT**, **THIN / LOW-VALUE RISK**, **UTILITY / NECESSARY**, **NOINDEX / PRIVATE**, or **CONSOLIDATION CANDIDATE**. Explain depth, originality, usefulness, expertise, purpose, editorial quality, completeness, topical coherence, trust, and crawlability. Legal/contact/login/account URLs are not equivalent to substantive editorial content.

Flag CTA/navigation-only, generic/templated/duplicative, placeholder, boilerplate, login-gated, crawler-empty, mass-generated, promotional, or bare embedded-tool pages. Ask whether each helps a visitor beyond the CTA, adds original explanation/tooling/examples/interpretation, and remains useful without ads. Do not automatically delete necessary utility pages.

Prioritize original value grounded in real fitmacros behavior: methodology, BMR/TDEE and macro targets, goals/projections, adherence/trends, manual versus recommended targets, logging/meals/templates, tutorials, worked examples, original charts, and thoughtful comparisons. Form useful contextual topic clusters around calories/macros, targets/goals, tracking/progress, and methodology; avoid content farming and automatic article batches.

Evaluate ads separately from content volume: identify suitable pages and thin, private/auth, utility, legal, sensitive, or insufficient-content contexts better left unmonetized. Ads must not dominate meaningful content. Preserve Premium gating and existing placement architecture unless explicitly changed; never bypass product ad gating for readiness.

Report these fourteen items for meaningful readiness audits:

1. Current rejection/problem.
2. Official guidance checked: source, date, and relevant requirement/guidance.
3. Crawlable public-content inventory.
4. Strong/high-value pages.
5. Thin/low-value-risk pages.
6. Missing original-content opportunities.
7. Trust/publisher-credibility gaps.
8. Technical crawl/indexability issues.
9. SEO/content-architecture issues.
10. Ad-placement/inventory-value risks.
11. Page actions: improve, consolidate, canonicalize, noindex, keep, leave unmonetized; remove only when unnecessary and authorized.
12. Prioritized remediation: P0 structural/indexability/policy blocker; P1 major publisher-value gap; P2 trust/content architecture; P3 conversion/SEO enhancement; P4 polish.
13. Evidence required before resubmission.
14. Recommendation: **NOT READY TO RESUBMIT**, **LIKELY READY TO RESUBMIT**, or **BLOCKED BY UNRESOLVED ISSUE**.

Before recommending resubmission, verify important fixes are deployed, production content is crawlable and not auth-gated, sitemap/robots/canonicals are correct, thin/placeholders addressed, useful internal links and appropriate placements exist, and relevant crawling/indexing time/evidence has been considered. Deployment/submission require separate authorization; repository changes alone do not prove production readiness. Even technical compliance does not guarantee AdSense approval.

## Deliver improvement in controlled stages

1. **Audit:** inspect actual strengths/weaknesses in positioning, conversion, content/AdSense value, SEO, visual/responsive quality, accessibility, performance, and constraints. Do not implement broad redesign under audit-only scope.
2. **Strategy:** define messaging, IA/page roles, funnel/CTAs, content/publisher value, visual/proof, and SEO direction. Obtain broad-direction approval before broad implementation as described above.
3. **Plan:** map approved direction to shared primitives/public components, semantic web templates, content architecture, real assets, routes/metadata, placement eligibility, and validation.
4. **Implement:** use the smallest coherent slices; shared foundations generally precede route work. Avoid an uncontrolled whole-site rewrite.
5. **Independent review:** use orchestration when authorized/beneficial for marketing, AdSense, SEO, accessibility/performance, responsive/visual, and parity specialists. Keep research/audits normally read-only; never have several agents redesign the same homepage/shared component. Lead owns strategy, page architecture/shared owners, integration, and acceptance; allocate separated writes only after direction approval.
6. **Accept:** use validation-evidence and migration-control for applicable checks and Phase 1G requirements. Marketing quality alone is not Phase 1G acceptance.

## Required public-task output

For meaningful tasks, report:

1. **Task mode** — PARITY, IMPROVEMENT, or ADSENSE READINESS.
2. **Authorization / migration phase status**
3. **Current public-site state**
4. **Visitor/search intent**
5. **Main weaknesses or controlling requirements**
6. **Recommended strategy**
7. **Affected routes/components/owners**
8. **Shared versus web-specific implementation**
9. **Content-value / AdSense implications**
10. **SEO implications**
11. **Conversion implications**
12. **Accessibility/performance implications**
13. **Research/policy evidence, if used**
14. **Validation required**
15. **Stop boundary**

Include the AdSense report when applicable. Recommendations are not approvals. Stop at the authorized audit, strategy, implementation, or acceptance boundary.
