export const ARTICLE_PILLAR_KEYS = Object.freeze({
  TARGETS_METABOLISM: 'targets-metabolism',
  EXECUTION_ADHERENCE: 'execution-adherence',
  MEALS_MACROS: 'meals-macros',
  PLANNING_TRENDS: 'planning-trends',
});

export const articlePillars = Object.freeze([
  Object.freeze({
    key: ARTICLE_PILLAR_KEYS.TARGETS_METABOLISM,
    title: 'Targets & metabolism',
    description: 'Understand where calorie and macro targets come from, what calculators can estimate, and when real tracking evidence should change your confidence.',
  }),
  Object.freeze({
    key: ARTICLE_PILLAR_KEYS.EXECUTION_ADHERENCE,
    title: 'Execution & adherence',
    description: 'Separate the quality of the plan from the quality and completeness of the data used to judge how the plan is being followed.',
  }),
  Object.freeze({
    key: ARTICLE_PILLAR_KEYS.MEALS_MACROS,
    title: 'Meals & macros',
    description: 'Turn calorie and macro targets into repeatable meal decisions without requiring perfect food repetition or rigid meal plans.',
  }),
  Object.freeze({
    key: ARTICLE_PILLAR_KEYS.PLANNING_TRENDS,
    title: 'Planning & trends',
    description: 'Review weight, historical targets, plateaus, and longer tracking windows before deciding whether the current plan should change.',
  }),
]);

export const ARTICLE_START_HERE_SLUGS = Object.freeze([
  'how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong',
  'how-much-protein-do-you-actually-need-per-day',
  'meal-prep-for-macro-tracking-the-approach-that-actually-saves-time',
  'why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them',
]);

export const ARTICLE_DECISION_GUIDE_SLUGS = Object.freeze([
  'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
  'when-to-adjust-your-targets-and-when-to-stay-the-course',
  'plateau-water-weight-or-logging-noise-what-to-check-before-changing-calories',
  'what-observed-tdee-means-and-when-you-should-not-trust-it-yet',
]);

export function getArticlePillar(pillarKey = '') {
  return articlePillars.find((pillar) => pillar.key === pillarKey) || null;
}

export function groupArticlesByPillar(articles = []) {
  return articlePillars.map((pillar) => ({
    ...pillar,
    articles: (Array.isArray(articles) ? articles : []).filter((article) => article.pillarKey === pillar.key),
  }));
}
