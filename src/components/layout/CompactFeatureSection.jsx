import Text from '../ui/Text';
import Card from '../ui/Card';

export default function CompactFeatureSection({
  title,
  description = '',
  actions = null,
  children,
  padding = '12px',
  cardStyle = {},
  contentStyle = {},
  variant = 'subtle',
}) {
  return (
    <Card
      variant={variant}
      padding={padding}
      style={{ ...sectionCardStyle, ...cardStyle }}
    >
      <div style={sectionHeaderRowStyle}>
        <div style={sectionHeaderStyle}>
          <Text as="div" variant="cardTitle" style={sectionTitleStyle}>
            {title}
          </Text>
          {description ? (
            <Text as="div" variant="sectionDescription">
              {description}
            </Text>
          ) : null}
        </div>

        {actions ? <div style={sectionActionsStyle}>{actions}</div> : null}
      </div>

      <div style={{ ...sectionContentStyle, ...contentStyle }}>{children}</div>
    </Card>
  );
}

const sectionCardStyle = {
  display: 'grid',
  gap: 10,
};

const sectionHeaderRowStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 8,
  flexWrap: 'wrap',
};

const sectionHeaderStyle = {
  display: 'grid',
  gap: 2,
  minWidth: 0,
  flex: 1,
};

const sectionTitleStyle = {};

const sectionActionsStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  flexShrink: 0,
};

const sectionContentStyle = {
  display: 'grid',
  gap: 10,
};

// FILE: /src/components/layout/CompactFeatureSection.jsx
