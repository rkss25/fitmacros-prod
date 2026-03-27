import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Text from '../../../components/ui/Text';
import NumericInputStep from './NumericInputStep';
import { formatValueWithUnit } from '../../../lib/utils/format';

export default function MacroStep({
  macroKey,
  value,
  recommendation,
  mode,
  description,
  onUseRecommended,
  onCustomize,
  onChange,
}) {
  const isCustom = mode === 'custom';
  const isRecommended = mode === 'recommended';

  return (
    <div style={wrapStyle}>
      <Card variant="subtle" padding="16px" style={cardStyle}>
        <Text as="div" variant="statLabel">
          Recommended {macroKey}
        </Text>
        <Text as="div" variant="metricPrimary">
          {formatValueWithUnit(recommendation, 'g')}
        </Text>
        <Text as="div" variant="body">
          {description}
        </Text>
      </Card>

      <div style={actionRowStyle}>
        <Button
          variant={isRecommended ? 'primary' : 'secondary'}
          onClick={onUseRecommended}
        >
          Use recommended
        </Button>
        <Button
          variant={isCustom ? 'primary' : 'secondary'}
          onClick={onCustomize}
        >
          Customize
        </Button>
      </div>

      {isCustom ? (
        <NumericInputStep
          value={value}
          onChange={onChange}
          unit="g"
          helper="Experienced users can define a custom target here."
          autoFocus
        />
      ) : null}
    </div>
  );
}

const wrapStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  width: '100%',
};

const cardStyle = {
  display: 'grid',
  gap: '8px',
};

const actionRowStyle = {
  display: 'flex',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
};
