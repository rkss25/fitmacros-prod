export const cssAndUiSystemArticle = {
  id: 'css-and-ui-system',
  title: 'CSS and UI system',
  category: 'CSS and UI System',
  summary: 'How fitmacros styling is supposed to be owned: tokens first, shared primitives second, feature CSS only for feature-specific layout.',
  keywords: ['css', 'tokens', 'typography', 'spacing', 'theme', 'accent', 'screen scaffold', 'button', 'icon button'],
  sections: [
    {
      id: 'css-ownership-model',
      title: 'CSS ownership model',
      body: [
        {
          type: 'paragraph',
          text: 'The styling architecture is intentionally layered. Global theme variables live in tokens, reusable visual behavior lives in shared components or shared CSS modules, and feature CSS modules should only express layout or presentation that is genuinely private to that feature. This prevents the same visual rule from being re-created differently across Today, History, Quick Log, Meals, Insights, Premium, Admin, and Wiki.',
        },
        {
          type: 'table',
          columns: ['Layer', 'Current owner', 'What belongs there'],
          rows: [
            ['Theme tokens', 'src/styles/tokens.css', 'Backgrounds, text roles, accent, spacing, radius, shadows, and theme-specific values.'],
            ['Typography registry', 'src/styles/typography.js and src/styles/screenTypography.js', 'Named text roles and screen-level typography validation.'],
            ['Layout primitives', 'src/components/layout/', 'Shared page/scaffold, app shell, content frame, top nav, bottom nav, and screen-loading structures.'],
            ['UI primitives', 'src/components/ui/', 'Button, IconButton, SearchField, Card, skeletons, charts, input helpers, and shared interaction behavior.'],
            ['Feature CSS modules', 'src/features/**/**.module.css', 'Feature-specific spacing and composition only when there is no reusable shared owner.'],
          ],
        },
      ],
    },
    {
      id: 'theme-background-roles',
      title: 'Theme background roles',
      body: [
        {
          type: 'paragraph',
          text: 'The repo separates the overall app background from the app card/surface background. The wiki should follow the same rule. The large wiki surface uses main background because it behaves like one continuous app card, while the surrounding shell remains system background.',
        },
        {
          type: 'table',
          columns: ['Token', 'Current meaning in practice', 'Wiki usage'],
          rows: [
            ['--system-background', 'The broader app/shell background.', 'Used outside the wiki card by the shared app shell.'],
            ['--main-background', 'Primary app surface/card background.', 'Used for the large continuous wiki document card.'],
            ['--subtle-dark-background', 'Low-emphasis nested surface/supporting shade.', 'Used sparingly for tables/code, not as a decorative highlight.'],
            ['--accent', 'Selected theme accent.', 'Used only for numbering/progress cues and restrained active states.'],
          ],
        },
      ],
    },
    {
      id: 'accent-use-policy',
      title: 'Accent use policy',
      body: [
        {
          type: 'paragraph',
          text: 'Accent should guide orientation, not decorate everything. In this wiki, accent is appropriate for section numbering, the active rail bullet, and small progress indicators. It should not wash formulas, headings, tables, or large blocks unless there is a product-level reason approved for that surface.',
        },
        {
          type: 'list',
          items: [
            'Allowed: article numbers such as 01, active rail bullet, small active section cue.',
            'Avoid: colored formula boxes, glowing selected cards, aggressive borders around the current content area.',
            'Default: use spacing, hierarchy, and typography before adding color.',
          ],
        },
      ],
    },
    {
      id: 'shared-component-reuse-rule',
      title: 'Shared component reuse rule',
      body: [
        {
          type: 'paragraph',
          text: 'When a wiki interaction needs a button, icon button, or search field, it should reuse the existing shared primitive first. The wiki can pass className for layout placement, but it should not invent a new button variant or bypass shared Button/IconButton/SearchField behavior.',
        },
        {
          type: 'table',
          columns: ['Need', 'Use first', 'Why'],
          rows: [
            ['Text button', 'Button', 'Preserves shared size, press feedback, disabled behavior, and validation expectations.'],
            ['Icon-only control', 'IconButton', 'Preserves shared icon sizing, accessibility labels, and interaction surface rules.'],
            ['Search input', 'SearchField', 'Preserves shared search icon, clear button, input sizing, and mobile zoom protection.'],
            ['Plain nav row interaction', 'TapFeedbackButton', 'Allows row-like button behavior while keeping tap feedback centralized.'],
          ],
        },
      ],
    },
    {
      id: 'typography-and-spacing-rule',
      title: 'Typography and spacing rule',
      body: [
        {
          type: 'paragraph',
          text: 'The wiki is intentionally text-heavy, so typography has to be calmer than a dashboard card. The hierarchy should come from page/article headings, section headings, body copy, tables, formula/code text, and captions. Spacing should carry most of the layout work; extra rules and color should be used only when they improve scanning.',
        },
        {
          type: 'list',
          items: [
            'Article title: large enough to anchor a documentation chapter, not repeated in every section.',
            'Section title: clear but not over-styled, because the content itself is the focus.',
            'Formula: separated from prose with monospace and spacing, not a highlighted callout.',
            'Tables: compact reference material, not decorative cards.',
            'Navigation: active section only receives a subtle cue; article and section should not both be heavily highlighted.',
          ],
        },
      ],
    },
    {
      id: 'wiki-css-file-boundary',
      title: 'Wiki CSS file boundary',
      body: [
        {
          type: 'paragraph',
          text: 'FitmacrosWikiScreen.module.css owns the wiki-specific document layout: the large card, navigation rail, expanded navigation panel, document scroller, bottom fade, table rhythm, formula rhythm, and long-form content spacing. It should not redefine app-wide button behavior, top/bottom nav behavior, theme token values, or global typography roles.',
        },
        {
          type: 'note',
          title: 'Future extraction rule',
          text: 'If another screen later needs the same rail/panel/document-shell pattern, extract the layout into a shared component instead of copy-pasting the wiki CSS into another feature.',
        },
      ],
    },
  ],
};
