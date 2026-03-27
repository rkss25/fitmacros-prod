import Card from '../../../components/ui/Card';
import Text from '../../../components/ui/Text';
import { formatGoalLabel } from '../../../lib/utils/text';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';

export default function OnboardingReportCard({ report, title = 'Starting profile' }) {
  if (!report) {
    return null;
  }

  const rows = [
    ['Starting weight', formatValueWithUnit(report.startingWeightKg, 'kg')],
    ['Target weight', formatValueWithUnit(report.targetWeightKg, 'kg')],
    ['Goal', formatGoalLabel(report.goal)],
    ['BMR', formatValueWithUnit(report.bmr, 'kcal')],
    ['TDEE', formatValueWithUnit(report.tdee, 'kcal')],
    ['Protein', formatValueWithUnit(report.proteinG, 'g')],
    ['Carbs', formatValueWithUnit(report.carbsG, 'g')],
    ['Fat', formatValueWithUnit(report.fatG, 'g')],
    ['Calories', formatValueWithUnit(report.calorieTarget, 'kcal')],
    ['Start date', formatDateRangeDisplay(report.createdAt)],
  ];

  return (
    <Card variant="subtle" padding="16px" style={cardStyle}>
      <div style={headerStyle}>
        <div style={copyStyle}>
          <Text as="div" variant="eyebrow">
            Onboarding record
          </Text>
          <Text as="div" variant="sectionTitle">
            {title}
          </Text>
          <Text as="div" variant="helperSoft">
            This snapshot stays separate from your editable profile settings.
          </Text>
        </div>
      </div>

      <div style={rowsStyle}>
        {rows.map(([label, value]) => (
          <div key={label} style={rowStyle}>
            <Text as="div" variant="helperSoft">
              {label}
            </Text>
            <Text as="div" variant="bodyStrong" style={rowValueStyle}>
              {value}
            </Text>
          </div>
        ))}
      </div>
    </Card>
  );
}

const cardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const headerStyle = {
  display: 'grid',
};

const copyStyle = {
  display: 'grid',
  gap: '4px',
};

const rowsStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: '10px',
};

const rowStyle = {
  display: 'grid',
  gap: '4px',
  padding: '10px 12px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface) 94%, transparent)',
};

const rowValueStyle = {
  minWidth: 0,
};
