import Card from '../../../components/ui/Card';
import { createTextStyle } from '../../../styles/typography';

export default function MetricScoreCard({ card }) {
  if (!card) return null;
  return (
    <Card style={cardStyle}>
      <div style={headerStyle}>
        <div style={labelStyle}>{card.label}</div>
        <span style={{ ...toneDotStyle, background: card.tone || 'var(--accent)' }} />
      </div>
      <div style={valueStyle}>{card.value}</div>
      {card.caption ? <div style={captionStyle}>{card.caption}</div> : null}
      {card.recommendation ? <div style={recommendationStyle}>{card.recommendation}</div> : null}
    </Card>
  );
}

const cardStyle = { display: 'grid', gap: 8, alignContent: 'start', minHeight: 168 };
const headerStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 };
const labelStyle = createTextStyle('eyebrow');
const valueStyle = createTextStyle('cardTitle');
const captionStyle = createTextStyle('helperSoft');
const recommendationStyle = createTextStyle('helper', { color: 'var(--text-secondary)' });
const toneDotStyle = { width: 10, height: 10, borderRadius: 999, flexShrink: 0 };
