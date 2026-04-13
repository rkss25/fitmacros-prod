import PublicPageHeader from './PublicPageHeader';
import PublicSection from './PublicSection';

export default function PublicDocumentShell({ eyebrow, title, description, sections }) {
  return (
    <div>
      <PublicPageHeader eyebrow={eyebrow} title={title} description={description} />
      <PublicSection divider density="tight">
        <div style={{ display: 'grid', gap: 18 }}>
          {sections.map((section) => (
            <article key={section.title} style={cardStyle}>
              <h2 style={cardTitleStyle}>{section.title}</h2>
              <p style={bodyStyle}>{section.body}</p>
              {Array.isArray(section.bullets) && section.bullets.length > 0 ? (
                <ul style={listStyle}>
                  {section.bullets.map((bullet) => <li key={bullet} style={listItemStyle}>{bullet}</li>)}
                </ul>
              ) : null}
            </article>
          ))}
        </div>
      </PublicSection>
    </div>
  );
}

const cardStyle = { display: 'grid', gap: 12, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const cardTitleStyle = { margin: 0, fontSize: 18, lineHeight: 1.3, color: 'var(--type-color-card-title)', fontWeight: 700, letterSpacing: '-0.02em' };
const bodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--type-color-card-body)' };
const listStyle = { margin: 0, paddingLeft: 18, display: 'grid', gap: 8 };
const listItemStyle = { fontSize: 15, lineHeight: 1.7, color: 'var(--type-color-card-body)' };
