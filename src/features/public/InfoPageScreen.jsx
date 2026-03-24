import Card from '../../components/ui/Card';
import {
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import { createTextStyle } from '../../styles/typography';

export default function InfoPageScreen({ page, action = null }) {
  if (!page) {
    return null;
  }

  return (
    <section style={pageLayoutStyle}>
      <div style={sectionsLayoutStyle}>
        <div style={sectionBlockLayoutStyle}>
          <div style={pageHeaderStyle}>
            <div style={pageHeaderCopyStyle}>
              <div style={eyebrowStyle}>{page.eyebrow}</div>
              <h1 style={pageTitleStyle}>{page.title}</h1>
              <p style={pageDescriptionStyle}>{page.description}</p>
            </div>
            {action ? <div style={pageActionStyle}>{action}</div> : null}
          </div>

          <div style={contentGridStyle}>
            {page.sections.map((section) => (
              <Card key={section.title} padding="18px" style={sectionCardStyle}>
                <h2 style={sectionTitleStyle}>{section.title}</h2>
                <p style={paragraphStyle}>{section.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const pageHeaderStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  alignItems: 'start',
  gap: 10,
};

const pageHeaderCopyStyle = {
  display: 'grid',
  gap: 4,
};

const pageActionStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'flex-end',
};

const eyebrowStyle = createTextStyle('pageEyebrow');

const pageTitleStyle = createTextStyle('pageTitle', {
  margin: 0,
});

const pageDescriptionStyle = createTextStyle('pageDescription', {
  margin: 0,
});

const contentGridStyle = {
  display: 'grid',
  gap: 'var(--section-gap)',
};

const sectionCardStyle = {
  display: 'grid',
  gap: 10,
};

const sectionTitleStyle = createTextStyle('cardTitle', {
  margin: 0,
});

const paragraphStyle = createTextStyle('cardBody', {
  margin: 0,
});
