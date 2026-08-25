import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import { articleRegistry, getArticleBySlug, getArticlePath } from './articles/articleRegistry';
import {
  ARTICLE_DECISION_GUIDE_SLUGS,
  ARTICLE_START_HERE_SLUGS,
  groupArticlesByPillar,
} from './articles/articlePillars';
import { handlePublicNavigationEvent } from './publicNavigation';

function resolveArticles(slugs = []) {
  return slugs.map((slug) => getArticleBySlug(slug)).filter(Boolean);
}

function ReadingPath({ title, description, articles, onNavigateToArticle }) {
  return (
    <section className="fm-articles-path" aria-labelledby={`articles-path-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <h2 id={`articles-path-${title.toLowerCase().replace(/\s+/g, '-')}`} className="fm-articles-path__title">{title}</h2>
      <p className="fm-public-body fm-articles-path__description">{description}</p>
      <ol className="fm-articles-path__list">
        {articles.map((article) => (
          <li key={article.slug} className="fm-articles-path__item">
            <a
              href={getArticlePath(article.slug)}
              className="fm-public-inline-link"
              onClick={(event) => handlePublicNavigationEvent(
                event,
                getArticlePath(article.slug),
                typeof onNavigateToArticle === 'function' ? () => onNavigateToArticle(article.slug) : null
              )}
            >
              {article.title}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ArticleCard({ article, onNavigateToArticle }) {
  function handleArticleNavigation(event) {
    if (typeof onNavigateToArticle !== 'function') {
      return;
    }

    handlePublicNavigationEvent(
      event,
      getArticlePath(article.slug),
      () => onNavigateToArticle(article.slug)
    );
  }

  return (
    <a
      className="fm-articles-card"
      href={getArticlePath(article.slug)}
      onClick={handleArticleNavigation}
    >
      <div className="fm-articles-card__meta">
        <span className="fm-articles-card__eyebrow">{article.category}</span>
        <span className="fm-articles-card__time">{article.readTime}</span>
      </div>
      <h3 className="fm-articles-card__title">{article.title}</h3>
      <p className="fm-articles-card__body">{article.excerpt}</p>
      <span className="fm-articles-card__link">Read article →</span>
    </a>
  );
}

export default function ArticlesScreen({
  onNavigateToArticle = null,
  onNavigateToMethodology = null,
  onNavigateToAbout = null,
}) {
  const startHereArticles = resolveArticles(ARTICLE_START_HERE_SLUGS);
  const decisionGuideArticles = resolveArticles(ARTICLE_DECISION_GUIDE_SLUGS);
  const pillarGroups = groupArticlesByPillar(articleRegistry);

  function handleTrustNavigation(event, path, callback) {
    handlePublicNavigationEvent(event, path, callback);
  }

  return (
    <div>
      <PublicPageHeader
        eyebrow="Articles"
        title="Practical guides for serious macro trackers"
        description="Learn the fundamentals first, then use decision guides and topic pillars to understand targets, execution, meals, and longer-term trends without overreacting to noisy data."
      />

      <PublicSection divider density="tight">
        <div className="fm-articles-trust">
          <p className="fm-public-body">Guides are published by fitmacros, carry real update dates and references, and separate evidence-backed nutrition concepts from fitmacros-specific product methodology.</p>
          <div className="fm-public-trust-links">
            <a href="/methodology" onClick={(event) => handleTrustNavigation(event, '/methodology', onNavigateToMethodology)} className="fm-public-inline-link">How fitmacros interprets tracking data →</a>
            <a href="/about" onClick={(event) => handleTrustNavigation(event, '/about', onNavigateToAbout)} className="fm-public-inline-link">Content standards and publisher information →</a>
          </div>
        </div>

        <div className="fm-articles-paths" aria-label="Recommended reading paths">
          <ReadingPath
            title="Start here"
            description="New to macro tracking? Read these in order to understand your starting targets, protein, repeatable meals, and the habits that make tracking sustainable."
            articles={startHereArticles}
            onNavigateToArticle={onNavigateToArticle}
          />
          <ReadingPath
            title="Decision guides"
            description="Already tracking? Use these when you are deciding whether the plan is wrong, whether the data is noisy, or whether a target change is actually justified."
            articles={decisionGuideArticles}
            onNavigateToArticle={onNavigateToArticle}
          />
        </div>
      </PublicSection>

      {pillarGroups.map((pillar, index) => (
        <PublicSection key={pillar.key} divider={index < pillarGroups.length - 1} density="tight">
          <section className="fm-articles-pillar" aria-labelledby={`articles-pillar-${pillar.key}`}>
            <div className="fm-articles-pillar__header">
              <h2 id={`articles-pillar-${pillar.key}`} className="fm-articles-pillar__title">{pillar.title}</h2>
              <p className="fm-public-body fm-articles-pillar__description">{pillar.description}</p>
            </div>
            <div className="fm-articles-grid">
              {pillar.articles.map((article) => (
                <ArticleCard
                  key={article.slug}
                  article={article}
                  onNavigateToArticle={onNavigateToArticle}
                />
              ))}
            </div>
          </section>
        </PublicSection>
      ))}
    </div>
  );
}
