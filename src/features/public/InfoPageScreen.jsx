import Card from '../../components/ui/Card';
import { createTextStyle } from '../../styles/typography';

export default function InfoPageScreen({ page, action = null }) {
  if (!page) {
    return null;
  }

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

      <div style={contentGridStyle}>
        {page.sections.map((section) => (
          <Card key={section.title} padding="var(--space-3)" style={sectionCardStyle}>
            <h2 style={sectionTitleStyle}>{section.title}</h2>
            <p style={paragraphStyle}>{section.body}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

const pageStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  paddingBottom: 'max(var(--space-2), env(safe-area-inset-bottom, 0px))',
};

const pageUtilityRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
};

const pageHeaderStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const pageHeaderCopyStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const eyebrowStyle = createTextStyle('pageEyebrow');

const pageTitleStyle = createTextStyle('pageTitle', {
  margin: 0,
});

const pageDescriptionStyle = createTextStyle('pageDescription', {
  margin: 0,
  maxWidth: '62ch',
});

const contentGridStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const sectionCardStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const sectionTitleStyle = createTextStyle('cardTitle', {
  margin: 0,
});

const paragraphStyle = createTextStyle('cardBody', {
  margin: 0,
});
