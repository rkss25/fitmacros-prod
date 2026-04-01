import Text from '../ui/Text';
import Card from '../ui/Card';
import {
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionsLayoutStyle,
} from './screenLayout';

export default function ContentPageScreen({
  eyebrow,
  title,
  description,
  sections = [],
  children = null,
  action = null,
}) {
  return (
    <section style={pageLayoutStyle}>
      <div style={sectionsLayoutStyle}>
        <div style={sectionBlockLayoutStyle}>
          {action}

          <div style={pageHeaderStyle}>
            {eyebrow ? (
              <Text as="div" variant="pageEyebrow">
                {eyebrow}
              </Text>
            ) : null}
            {title ? (
              <Text as="h1" variant="pageTitle" style={pageTitleStyle}>
                {title}
              </Text>
            ) : null}
            {description ? (
              <Text as="p" variant="pageDescription" style={pageDescriptionStyle}>
                {description}
              </Text>
            ) : null}
          </div>

          {sections.map((section) => (
            <Card key={section.title} variant="subtle" style={sectionCardStyle}>
              <Text as="div" variant="cardTitle" style={sectionTitleStyle}>
                {section.title}
              </Text>
              {section.body ? (
                <Text as="p" variant="cardBody" style={bodyStyle}>
                  {section.body}
                </Text>
              ) : null}
              {section.bullets?.length ? (
                <ul style={listStyle}>
                  {section.bullets.map((bullet) => (
                    <li key={bullet} style={listItemStyle}>
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.note ? (
                <Text as="div" variant="legalNote">
                  {section.note}
                </Text>
              ) : null}
            </Card>
          ))}

          {children}
        </div>
      </div>
    </section>
  );
}

const pageHeaderStyle = {
  display: 'grid',
  gap: 4,
};

const pageTitleStyle = {
  margin: 0,
};

const pageDescriptionStyle = {
  margin: 0,
  maxWidth: 680,
};

const sectionCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const sectionTitleStyle = {};

const bodyStyle = {
  margin: 0,
};

const listStyle = {
  margin: 0,
  paddingLeft: 18,
  display: 'grid',
  gap: 8,
  color: 'var(--type-color-card-body)',
  fontSize: 'var(--type-size-body)',
  lineHeight: 'var(--line-height-loose)',
};

const listItemStyle = {
  paddingLeft: 2,
};
