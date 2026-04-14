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
      <style>{css}</style>
      <PublicPageHeader eyebrow="Articles" title="Practical guides for serious macro trackers" description="No coming soon filler. These pieces exist to help people use fitmacros more intelligently: clearer targets, calmer planning, and less workflow friction." />

      <PublicSection divider density="tight">
        <div className="fm-articles-grid" style={gridStyle}>
          {articleRegistry.map((article) => (
            <button key={article.slug} type="button" style={cardStyle} onClick={() => handleArticleClick(article.slug)}>
              <div style={metaRowStyle}><span style={eyebrowStyle}>{article.category}</span><span style={timeStyle}>{article.readTime}</span></div>
              <h2 style={titleStyle}>{article.title}</h2>
              <p style={bodyStyle}>{article.excerpt}</p>
              <span style={linkStyle}>Read article →</span>
            </button>
          ))}
        </div>
      </PublicSection>
    </div>
  );
}

const css = `
  @media (max-width: 900px) {
    .fm-articles-grid { grid-template-columns: 1fr !important; }
  }
`;
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 };
const cardStyle = { display: 'grid', gap: 12, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)', textDecoration: 'none', textAlign: 'left', fontFamily: 'inherit', cursor: 'pointer', width: '100%' };
const metaRowStyle = { display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' };
const eyebrowStyle = { fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const timeStyle = { fontSize: 12, color: 'var(--text-muted)' };
const titleStyle = { margin: 0, fontSize: 24, lineHeight: 1.2, letterSpacing: '-0.03em', color: 'var(--type-color-card-title)', fontWeight: 700 };
const bodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--type-color-card-body)' };
const linkStyle = { fontSize: 14, fontWeight: 600, color: 'var(--text)' };
