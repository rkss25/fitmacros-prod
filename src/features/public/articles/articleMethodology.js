import { PUBLIC_EDUCATIONAL_DISCLAIMER } from '../contentTrust.js';

export const DEFAULT_ARTICLE_METHODOLOGY_KEY = 'fitmacros-nutrition-guidance';

export const articleMethodologyRegistry = Object.freeze({
  [DEFAULT_ARTICLE_METHODOLOGY_KEY]: Object.freeze({
    label: 'fitmacros content methodology',
    href: '/methodology',
    disclaimer: PUBLIC_EDUCATIONAL_DISCLAIMER,
    sourceNote: 'References support the evidence background for the guide. fitmacros-specific workflow rules and decision guardrails are product methodology unless a source explicitly supports a threshold.',
  }),
});

export function getArticleMethodology(key = DEFAULT_ARTICLE_METHODOLOGY_KEY) {
  return articleMethodologyRegistry[key] || articleMethodologyRegistry[DEFAULT_ARTICLE_METHODOLOGY_KEY];
}
