import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import { articleRegistry } from './articles/articleRegistry';

export default function ArticlesScreen({ onNavigateToArticle = null }) {
  function handleArticleClick(slug) {
    if (typeof onNavigateToArticle === 'function') {
      onNavigateToArticle(slug);
    }
  }

  return (
    <div>
      <PublicPageHeader eyebrow="Articles" title="Practical guides for serious macro trackers" description="No coming soon filler. These pieces exist to help people use fitmacros more intelligently: clearer targets, calmer planning, and less workflow friction." />

      <PublicSection divider density="tight">
        <div className="fm-articles-grid">
          {articleRegistry.map((article) => (
            <TapFeedbackButton key={article.slug} className="fm-articles-card" onClick={() => handleArticleClick(article.slug)}>
              <div className="fm-articles-card__meta">
                <span className="fm-articles-card__eyebrow">{article.category}</span>
                <span className="fm-articles-card__time">{article.readTime}</span>
              </div>
              <h2 className="fm-articles-card__title">{article.title}</h2>
              <p className="fm-articles-card__body">{article.excerpt}</p>
              <span className="fm-articles-card__link">Read article →</span>
            </TapFeedbackButton>
          ))}
        </div>
      </PublicSection>
    </div>
  );
}
