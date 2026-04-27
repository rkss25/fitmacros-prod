# Typography governance model

## Core principle

Typography is not defined per screen. It is governed by:

1. Global CSS tokens in `src/styles/tokens.css`
2. Semantic role objects in `src/styles/typography.js`
3. Screen-purpose allowlists in `src/styles/screenTypography.js`
4. Readability guardrails in `scripts/check-typography-contrast.mjs`

This keeps revamp work shared-system-first instead of screen-by-screen styling.

---

## Screen types

### Content screens

Used for reading-heavy pages such as public pages, articles, legal pages, roadmap, and account deletion.

Allowed typography roles:

- `pageLabel`
- `pageEyebrow`
- `pageTitle`
- `pageDescription`
- `sectionTitle`
- `sectionDescription`
- `paragraph`
- `body`
- `bodyLongForm`
- `cardTitle`
- `cardBody`
- `controlMuted`

### Product screens

Used for authenticated app interaction and logged nutrition data.

Allowed typography roles:

- `sectionLabel`
- `rowTitle`
- `rowMeta`
- `miniCardLabel`
- `miniCardBody`
- `metricPrimary`
- `metricSecondary`
- `compactCardDescription`
- `optionButton`

---

## Registered screen files

The source of truth for file registration is `SCREEN_FILE_TYPE_MAP` in `src/styles/screenTypography.js`.

Current registered product screens:

- `src/features/dashboard/DashboardScreen.jsx`
- `src/features/history/HistoryScreen.jsx`
- `src/features/quick-log/QuickLogScreen.jsx`
- `src/features/insights/InsightsScreen.jsx`
- `src/features/templates/FoodLibraryScreen.jsx`

Current registered content screens:

- `src/features/account/DeleteAccountScreen.jsx`
- `src/features/legal/PrivacyScreen.jsx`
- `src/features/legal/TermsScreen.jsx`
- `src/features/public/AboutScreen.jsx`
- `src/features/public/ArticleDetailScreen.jsx`
- `src/features/public/ArticlesScreen.jsx`
- `src/features/public/FeaturesScreen.jsx`
- `src/features/public/InfoPageScreen.jsx`
- `src/features/public/LandingScreen.jsx`
- `src/features/public/PricingScreen.jsx`
- `src/features/public/RoadmapScreen.jsx`

---

## Enforcement

Run:

```bash
npm run lint:typography
npm run lint:typography:contrast
```

`npm run lint:typography` checks that registered files only use typography roles allowed for their screen type and that all registered files still exist.

`npm run lint:typography:contrast` reads `src/styles/tokens.css` directly and verifies that semantic text roles meet minimum contrast thresholds in both light and dark themes. The contrast guardrail intentionally validates current tokens instead of hardcoding expected color values, so future token changes are checked against readable thresholds.

---

## Rules

Allowed:

- Use semantic typography roles from `src/styles/typography.js`.
- Add screen files to `src/styles/screenTypography.js` when governance should apply.
- Adjust shared CSS tokens when improving readability across screens.

Forbidden:

- Hardcoded font sizes for governed text roles.
- Hardcoded text colors for governed text roles.
- Content roles inside product screens unless the screen is reclassified intentionally.
- Product roles inside content screens unless the screen is reclassified intentionally.

---

## Revamp guidance

Before redesigning a screen, first check whether the issue belongs to:

1. shared color/type tokens,
2. shared primitive styling,
3. screen structure.

Prefer fixing the earliest shared layer that explains the issue. Screen-specific styling should be the last option.
