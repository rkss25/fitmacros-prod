import Text from '../ui/Text';
import Card from '../ui/Card';

import styles from './CompactFeatureSection.module.css';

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
      className={styles.card}
      style={cardStyle}
    >
      <div className={styles.headerRow}>
        <div className={styles.header}>
          <Text as="div" variant="cardTitle">
            {title}
          </Text>
          {description ? (
            <Text as="div" variant="sectionDescription">
              {description}
            </Text>
          ) : null}
        </div>

        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </div>

      <div className={styles.content} style={contentStyle}>{children}</div>
    </Card>
  );
}
