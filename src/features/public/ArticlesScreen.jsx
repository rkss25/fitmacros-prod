import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import { articleRegistry, getArticlePath } from './articles/articleRegistry';
import { handlePublicNavigationEvent } from './publicNavigation';

export default function ArticlesScreen({
  onNavigateToArticle = null,
  onNavigateToMethodology = null,
  onNavigateToAbout = null,
}) {
  function handleTrustNavigation(event, path, callback) {
    handlePublicNavigationEvent(event, path, callback);
  }

  function handleArticleNavigation(event, article) {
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
    <div>
      <PublicPageHeader
        eyebrow="Articles"
        title="Practical guides for serious macro trackers"
        description="Detailed guides for setting targets, separating plan from execution, handling incomplete logs, reading weight trends, and knowing when evidence is strong enough to adjust."
      />

      <PublicSection divider density="tight">
        <div className="fm-articles-trust">
          <p className="fm-public-body">Guides are published by fitmacros, carry real update dates and references, and separate evidence-backed nutrition concepts from fitmacros-specific product methodology.</p>
          <div className="fm-public-trust-links">
            <a href="/methodology" onClick={(event) => handleTrustNavigation(event, '/methodology', onNavigateToMethodology)} className="fm-public-inline-link">How fitmacros interprets tracking data →</a>
            <a href="/about" onClick={(event) => handleTrustNavigation(event, '/about', onNavigateToAbout)} className="fm-public-inline-link">Content standards and publisher information →</a>
          </div>
        </div>

        <div className="fm-articles-grid">
          {articleRegistry.map((article) => (
            <a
              key={article.slug}
              className="fm-articles-card"
              href={getArticlePath(article.slug)}
              onClick={(event) => handleArticleNavigation(event, article)}
            >
              <div className="fm-articles-card__meta">
                <span className="fm-articles-card__eyebrow">{article.category}</span>
                <span className="fm-articles-card__time">{article.readTime}</span>
              </div>
              <h2 className="fm-articles-card__title">{article.title}</h2>
              <p className="fm-articles-card__body">{article.excerpt}</p>
              <span className="fm-articles-card__link">Read article →</span>
            </a>
          ))}
        </div>
      </PublicSection>
    </div>
  );
}
