import Card from '../../../components/ui/Card';
import { createTextStyle } from '../../../styles/typography';
import MoreMenuRow from './MoreMenuRow';

export default function MoreMenuSection({ title, items }) {
  return (
    <section style={groupStyle}>
      <div style={sectionLabelStyle}>{title}</div>
      <Card variant="subtle" padding="6px 10px">
        <div style={listStyle}>
          {items.map((item, index) => (
            <MoreMenuRow
              key={item.key}
              icon={item.icon}
              label={item.label}
              onClick={item.onClick}
              danger={item.danger}
              premium={item.premium}
              hideDivider={index === items.length - 1}
            />
          ))}
        </div>
      </Card>
    </section>
  );
}

const groupStyle = { display: 'grid', gap: 'var(--space-2)' };
const sectionLabelStyle = {
  ...createTextStyle('eyebrow', { color: 'var(--text-muted-ui)' }),
  padding: '0 4px',
};
const listStyle = { display: 'grid' };
