import PublicPageHeader from './PublicPageHeader';
import PublicSection from './PublicSection';

export default function PublicDocumentShell({ eyebrow, title, description, sections }) {
  return (
    <div>
      <style>{css}</style>
      <PublicPageHeader eyebrow={eyebrow} title={title} description={description} />
      <PublicSection divider density="tight">
        <div style={{ display: 'grid', gap: 18 }}>
          {sections.map((section, index) => (
            <article key={section.title} className="fm-doc-card" style={cardStyle}>
              <div className="fm-doc-num" style={numberStyle}>{String(index + 1).padStart(2, '0')}</div>
              <div style={{ display: 'grid', gap: 10 }}>
                <h2 className="fm-doc-title" style={cardTitleStyle}>{section.title}</h2>
                <p style={bodyStyle}>{section.body}</p>
                {Array.isArray(section.bullets) && section.bullets.length > 0 ? (
                  <ul style={listStyle}>
                    {section.bullets.map((bullet) => <li key={bullet} style={listItemStyle}>{bullet}</li>)}
                  </ul>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </PublicSection>
    </div>
  );
}

const css = `
  @media (max-width: 900px) {
    .fm-doc-card { grid-template-columns: 48px minmax(0,1fr) !important; gap: 12px !important; padding: 18px 20px !important; }
    .fm-doc-num { width: 32px !important; height: 32px !important; font-size: 11px !important; }
    .fm-doc-title { font-size: 16px !important; }
  }
`;

const cardStyle = { display: 'grid', gridTemplateColumns: '64px minmax(0,1fr)', gap: 18, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const numberStyle = { width: 40, height: 40, borderRadius: 999, border: '1px solid var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' };
const cardTitleStyle = { margin: 0, fontSize: 18, lineHeight: 1.3, color: 'var(--type-color-card-title)', fontWeight: 700, letterSpacing: '-0.02em' };
const bodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--type-color-card-body)' };
const listStyle = { margin: 0, paddingLeft: 18, display: 'grid', gap: 8 };
const listItemStyle = { fontSize: 15, lineHeight: 1.7, color: 'var(--type-color-card-body)' };
