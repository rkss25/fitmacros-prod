import Card from '../../../components/ui/Card';
import Text from '../../../components/ui/Text';
import { formatValueWithUnit } from '../../../lib/utils/format';

export default function MetabolismCard({ bmr = 0, tdee = 0 }) {
  return (
    <Card variant="subtle" padding="16px" style={cardStyle}>
      <div style={metricsGridStyle}>
        <div style={metricItemStyle}>
          <Text as="div" variant="statLabel">
            BMR
          </Text>
          <Text as="div" variant="metricPrimary">
            {formatValueWithUnit(bmr, 'kcal')}
          </Text>
          <Text as="div" variant="helperSoft">
            Estimated calories your body uses at rest.
          </Text>
        </div>

        <div style={metricItemStyle}>
          <Text as="div" variant="statLabel">
            TDEE
          </Text>
          <Text as="div" variant="metricPrimary">
            {formatValueWithUnit(tdee, 'kcal')}
          </Text>
          <Text as="div" variant="helperSoft">
            Estimated total daily burn after activity.
          </Text>
        </div>
      </div>

      <Text as="div" variant="body">
        These numbers give FitMacros a baseline for how much energy you burn before we define your nutrition targets.
      </Text>
    </Card>
  );
}

const cardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const metricsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: 'var(--space-2)',
};

const metricItemStyle = {
  display: 'grid',
  gap: '6px',
};
