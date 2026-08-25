import { describe, expect, it } from 'vitest';
import { collectArticleContractFailures } from '../../../../scripts/validate-public-content.mjs';
import { articleRegistry } from './articleRegistry.js';

describe('public content validation guardrails', () => {
  it('accepts the current reviewed article contract without imposing a word-count rule', () => {
    for (const article of articleRegistry) {
      expect(collectArticleContractFailures(article, articleRegistry)).toEqual([]);
    }
  });

  it('rejects malformed metadata, empty sections, invalid sources, and broken related links', () => {
    const source = articleRegistry[0];
    const malformed = {
      ...source,
      title: '   ',
      updatedAt: '2026-02-31',
      sections: [{ heading: 'Empty section', paragraphs: [] }],
      sourceReferences: [{
        id: 'bad-source',
        title: 'Broken source',
        publisher: 'Example',
        year: '2026',
        url: 'http://example.com/not-https',
        supports: 'Validation probe only.',
      }],
      relatedSlugs: ['missing-related-guide'],
    };

    const failures = collectArticleContractFailures(malformed, articleRegistry);

    expect(failures).toEqual(expect.arrayContaining([
      expect.stringMatching(/missing title/i),
      expect.stringMatching(/valid updatedAt date/i),
      expect.stringMatching(/section 1 is empty/i),
      expect.stringMatching(/URL must use HTTPS/i),
      expect.stringMatching(/broken related article reference/i),
    ]));
  });
});
