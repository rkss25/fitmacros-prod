import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicButton from './components/layout/PublicButton';
import { articleRegistry } from './articles/articleRegistry';

export default function ArticleDetailScreen({ slug, onBack = null }) {
  const article = articleRegistry.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div>
        <PublicPageHeader eyebrow="Articles" title="Article not found" description="The article you're looking for doesn't exist or may have been moved." />
        <PublicSection divider density="tight">
          <PublicButton variant="secondary" onClick={onBack}>← Back to articles</PublicButton>
        </PublicSection>
      </div>
    );
  }

  return (
    <div>
      <style>{css}</style>
      <PublicPageHeader
        eyebrow={article.category}
        title={article.title}
        description={article.excerpt}
        utility={<span style={timeStyle}>{article.readTime}</span>}
      />

      <PublicSection divider density="tight">
        <div style={{ display: 'grid', gap: 18 }}>
          {article.sections.map((section, index) => (
            <article key={section.heading} className="fm-article-card" style={sectionCardStyle}>
              <div className="fm-article-num" style={numberStyle}>{String(index + 1).padStart(2, '0')}</div>
              <div style={{ display: 'grid', gap: 10 }}>
                <h2 className="fm-article-title" style={sectionTitleStyle}>{section.heading}</h2>
                <p style={bodyStyle}>{section.body}</p>
              </div>
            </article>
          ))}
        </div>
      </PublicSection>

      <PublicSection density="tight">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <PublicButton variant="secondary" onClick={onBack}>← Back to articles</PublicButton>
        </div>
      </PublicSection>
    </div>
  );
}

const css = `
  @media (max-width: 900px) {
    .fm-article-card { grid-template-columns: 48px minmax(0,1fr) !important; gap: 12px !important; padding: 18px 20px !important; }
    .fm-article-num { width: 32px !important; height: 32px !important; font-size: 11px !important; }
    .fm-article-title { font-size: 16px !important; }
  }
`;

const timeStyle = { fontSize: 13, color: 'var(--text-muted)' };
const sectionCardStyle = { display: 'grid', gridTemplateColumns: '64px minmax(0,1fr)', gap: 18, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const numberStyle = { width: 40, height: 40, borderRadius: 999, border: '1px solid var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' };
const sectionTitleStyle = { margin: 0, fontSize: 20, lineHeight: 1.3, color: 'var(--type-color-card-title)', fontWeight: 700, letterSpacing: '-0.02em' };
const bodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--type-color-card-body)' };
