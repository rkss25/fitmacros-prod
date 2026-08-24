import Button from '../../ui/Button';
import { getArticleMethodology } from '../../../features/public/articles/articleMethodology.js';
import { getArticleBySlug, getArticlePath } from '../../../features/public/articles/articleRegistry.js';
import PublicContentMeta from './PublicContentMeta';
import PublicPageHeader from './PublicPageHeader';
import PublicSection from './PublicSection';
import PublicSourceReferences from './PublicSourceReferences';

function handleInternalNavigation(event, href, onNavigate) {
  if (
    typeof onNavigate !== 'function'
    || event.defaultPrevented
    || event.button !== 0
    || event.metaKey
    || event.ctrlKey
    || event.shiftKey
    || event.altKey
  ) {
    return;
  }

  event.preventDefault();
  onNavigate(href);
}

export default function PublicArticleShell({ article, onBack = null, onNavigate = null }) {
  const introParagraphs = Array.isArray(article.introduction) && article.introduction.length > 0
    ? article.introduction
    : [
        'This guide is meant to read like a practical working note, not a placeholder. The goal is to help you make better day-to-day decisions inside fitmacros with clear reasoning, real tradeoffs, and a workflow you can actually maintain.',
      ];
  const methodology = getArticleMethodology(article.methodologyKey);
  const relatedArticles = (article.relatedSlugs || [])
    .map((slug) => getArticleBySlug(slug))
    .filter(Boolean);

  return (
    <div>
      <PublicPageHeader
        eyebrow={article.category}
        title={article.title}
        description={article.excerpt}
        utility={<span className="fm-public-article__read-time">{article.readTime}</span>}
      />

      <PublicSection divider density="tight">
        <article className="fm-public-article">
          <div className="fm-public-article__intro">
            <p className="fm-public-article__lead">{article.excerpt}</p>
            {introParagraphs.map((paragraph) => (
              <p key={paragraph} className="fm-public-article__body">{paragraph}</p>
            ))}
          </div>

          <PublicContentMeta
            publisher="fitmacros"
            publishedAt={article.publishedAt}
            updatedAt={article.updatedAt}
            disclaimer={methodology.disclaimer}
            methodologyHref={methodology.href}
            methodologyLabel={methodology.label}
            onNavigate={onNavigate}
          />

          <section className="fm-public-article__coverage">
            <div className="fm-public-article__coverage-eyebrow">In this article</div>
            <ul className="fm-public-article__coverage-list">
              {article.sections.map((section) => (
                <li key={section.heading} className="fm-public-article__coverage-item">{section.heading}</li>
              ))}
            </ul>
          </section>

          <div className="fm-public-article__content">
            {article.sections.map((section) => {
              const paragraphs = Array.isArray(section.paragraphs)
                ? section.paragraphs
                : (section.body ? [section.body] : []);

              return (
                <section key={section.heading} className="fm-public-article__section">
                  <h2 className="fm-public-article__heading">{section.heading}</h2>
                  <div className="fm-public-article__paragraphs">
                    {paragraphs.map((paragraph) => (
                      <p key={paragraph} className="fm-public-article__body">{paragraph}</p>
                    ))}
                  </div>
                  {Array.isArray(section.bullets) && section.bullets.length > 0 ? (
                    <ul className="fm-public-article__list">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="fm-public-article__list-item">{bullet}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              );
            })}
          </div>

          {(article.conclusion || []).length > 0 ? (
            <div className="fm-public-article__conclusion">
              {(article.conclusion || []).map((paragraph) => (
                <p key={paragraph} className="fm-public-article__body">{paragraph}</p>
              ))}
            </div>
          ) : null}

          <PublicSourceReferences
            references={article.sourceReferences}
            note={methodology.sourceNote}
            headingId={`sources-${article.slug}`}
          />

          {relatedArticles.length > 0 ? (
            <section className="fm-public-related-reading" aria-labelledby={`related-${article.slug}`}>
              <h2 id={`related-${article.slug}`} className="fm-public-article__heading">Related reading</h2>
              <ul className="fm-public-related-reading__list">
                {relatedArticles.map((relatedArticle) => {
                  const href = getArticlePath(relatedArticle.slug);
                  return (
                    <li key={relatedArticle.slug}>
                      <a
                        className="fm-public-related-reading__link"
                        href={href}
                        onClick={(event) => handleInternalNavigation(event, href, onNavigate)}
                      >
                        {relatedArticle.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </article>
      </PublicSection>

      <PublicSection density="tight">
        <div className="fm-public-article__actions">
          <Button variant="secondary" onClick={onBack} size="medium" shape="rounded">← Back to articles</Button>
        </div>
      </PublicSection>
    </div>
  );
}
