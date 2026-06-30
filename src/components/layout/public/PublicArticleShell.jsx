import Button from '../../ui/Button';
import PublicPageHeader from './PublicPageHeader';
import PublicSection from './PublicSection';

export default function PublicArticleShell({ article, onBack = null }) {
  const introParagraphs = Array.isArray(article.introduction) && article.introduction.length > 0
    ? article.introduction
    : [
        'This guide is meant to read like a practical working note, not a placeholder. The goal is to help you make better day-to-day decisions inside fitmacros with clear reasoning, real tradeoffs, and a workflow you can actually maintain.',
      ];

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
