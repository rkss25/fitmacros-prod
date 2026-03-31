import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { pageLayoutStyle } from '../../components/layout/screenLayout';

export default function InfoPageScreen({ eyebrow, title, description, sections, backAction = null }) {
  return (
    <section style={pageLayoutStyle}>
      <div style={headerRowStyle}>
        <div style={headerCopyStyle}>
          <div style={eyebrowStyle}>{eyebrow}</div>
          <div style={titleStyle}>{title}</div>
          {description ? <div style={descriptionStyle}>{description}</div> : null}
        </div>

        {backAction ? (
          <Button type="button" onClick={backAction} noPressEffect variant="secondary" style={backButtonStyle}>
            Back
          </Button>
        ) : null}
      </div>

      <div style={sectionsStyle}>
        {sections.map((section) => (
          <Card key={section.title} variant="subtle" padding="18px" style={sectionCardStyle}>
            <div style={sectionTitleStyle}>{section.title}</div>
            <div style={sectionBodyStyle}>{section.body}</div>
          </Card>
        ))}
      </div>
    </section>
  );
}

const headerRowStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 'var(--space-3)',
};

const headerCopyStyle = {
  display: 'grid',
  gap: 4,
  minWidth: 0,
};

const eyebrowStyle = {
  fontSize: '10px',
  lineHeight: 1.2,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
};

const titleStyle = {
  fontSize: '14px',
  lineHeight: 1.25,
  fontWeight: 600,
  color: 'var(--text)',
};

const descriptionStyle = {
  fontSize: '13px',
  fontWeight: 400,
  lineHeight: 1.45,
  color: 'var(--text-secondary)',
  maxWidth: 720,
};

const backButtonStyle = {
  flexShrink: 0,
};

const sectionsStyle = {
  display: 'grid',
  gap: 'var(--section-gap)',
};

const sectionCardStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const sectionTitleStyle = {
  fontSize: '14px',
  lineHeight: 1.3,
  fontWeight: 600,
  color: 'var(--text)',
};

const sectionBodyStyle = {
  fontSize: '13px',
  fontWeight: 400,
  lineHeight: 1.7,
  color: 'var(--text-secondary)',
};
