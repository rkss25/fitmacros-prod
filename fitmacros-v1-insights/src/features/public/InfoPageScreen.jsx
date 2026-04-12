import Card from '../../components/ui/Card';
import { createTextStyle } from '../../styles/typography';
import ContactForm from './components/ContactForm';
import FeedbackForm from './components/FeedbackForm';

export default function InfoPageScreen({ page, action = null, onNavigate = null, pathname = '/' }) {
  if (!page) return null;

  return (
    <section style={pageStyle}>
      {action ? <div style={pageUtilityRowStyle}>{action}</div> : null}

      <div style={pageHeaderStyle}>
        <div style={pageHeaderCopyStyle}>
          <div style={eyebrowStyle}>{page.eyebrow}</div>
          <h1 style={pageTitleStyle}>{page.title}</h1>
          <p style={pageDescriptionStyle}>{page.description}</p>
        </div>
      </div>

      {page.status ? (
        <Card padding="var(--space-3)" style={sectionCardStyle}>
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={statusPillStyle}>{page.status.state}</span>
              <span style={mutedTextStyle}>Last updated {page.status.lastUpdated}</span>
            </div>
            <p style={paragraphStyle}>{page.status.summary}</p>
            {page.status.areas?.length ? <ul style={bulletListStyle}>{page.status.areas.map((item)=><li key={item}>{item}</li>)}</ul> : null}
          </div>
        </Card>
      ) : null}

      {page.supportRoutes?.length ? (
        <div style={hubGridStyle}>
          {page.supportRoutes.map((item) => (
            <Card key={item.href} padding="var(--space-3)" style={sectionCardStyle}>
              <div style={{ display: 'grid', gap: 'var(--space-1)' }}>
                <h2 style={sectionTitleStyle}>{item.title}</h2>
                <p style={paragraphStyle}>{item.body}</p>
                <button type="button" style={linkButtonStyle} onClick={() => onNavigate?.(item.href)}>{item.cta}</button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {page.issues?.length ? (
        <div style={contentGridStyle}>
          {page.issues.map((issue) => (
            <Card key={issue.title} padding="var(--space-3)" style={sectionCardStyle}>
              <h2 style={sectionTitleStyle}>{issue.title}</h2>
              <p style={paragraphStyle}><strong>Symptom:</strong> {issue.symptom}</p>
              <p style={paragraphStyle}><strong>Likely cause:</strong> {issue.cause}</p>
              <div style={{ display: 'grid', gap: 6 }}>
                <div style={subheadingStyle}>What to try</div>
                <ul style={bulletListStyle}>{issue.steps.map((step) => <li key={step}>{step}</li>)}</ul>
              </div>
              <p style={paragraphStyle}><strong>Escalate:</strong> {issue.escalate}</p>
            </Card>
          ))}
        </div>
      ) : null}

      <div style={contentGridStyle}>
        {page.sections.map((section) => (
          <Card key={section.title} padding="var(--space-3)" style={sectionCardStyle}>
            <h2 style={sectionTitleStyle}>{section.title}</h2>
            {section.body ? <p style={paragraphStyle}>{section.body}</p> : null}
            {section.bullets?.length ? <ul style={bulletListStyle}>{section.bullets.map((bullet)=><li key={bullet}>{bullet}</li>)}</ul> : null}
          </Card>
        ))}
      </div>

      {page.key === 'contact' ? <ContactForm /> : null}
      {page.key === 'feedback' ? <FeedbackForm pathname={pathname} onSignIn={onNavigate} /> : null}
    </section>
  );
}

const pageStyle = { display: 'grid', gap: 'var(--space-3)', paddingBottom: 'max(var(--space-2), env(safe-area-inset-bottom, 0px))' };
const pageUtilityRowStyle = { display: 'flex', alignItems: 'center', justifyContent: 'flex-start' };
const pageHeaderStyle = { display: 'grid', gap: 'var(--space-2)' };
const pageHeaderCopyStyle = { display: 'grid', gap: 'var(--space-1)' };
const eyebrowStyle = createTextStyle('pageEyebrow');
const pageTitleStyle = createTextStyle('pageTitle', { margin: 0 });
const pageDescriptionStyle = createTextStyle('pageDescription', { margin: 0, maxWidth: '62ch' });
const contentGridStyle = { display: 'grid', gap: 'var(--space-2)' };
const hubGridStyle = { display: 'grid', gap: 'var(--space-2)', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' };
const sectionCardStyle = { display: 'grid', gap: 'var(--space-1)' };
const sectionTitleStyle = createTextStyle('cardTitle', { margin: 0 });
const paragraphStyle = createTextStyle('cardBody', { margin: 0 });
const bulletListStyle = { margin: 0, paddingLeft: 18, display: 'grid', gap: 6, color: 'var(--type-color-card-body)' };
const linkButtonStyle = { padding: 0, marginTop: 4, background: 'none', border: 'none', color: 'var(--accent)', font: 'inherit', textAlign: 'left', cursor: 'pointer' };
const statusPillStyle = { display: 'inline-flex', padding: '6px 10px', borderRadius: 999, border: '1px solid var(--border-strong)', fontSize: 'var(--type-size-label)', fontWeight: 'var(--font-weight-semibold)' };
const mutedTextStyle = { color: 'var(--text-muted)', fontSize: 'var(--type-size-caption)' };
const subheadingStyle = { fontSize: 'var(--type-size-label)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text)' };
