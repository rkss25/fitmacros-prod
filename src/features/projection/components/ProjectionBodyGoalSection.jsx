import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';
import FieldGrid from '../../../components/ui/FieldGrid';
import FormField from '../../../components/ui/FormField';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import { HelperTooltipLabel } from '../../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../../components/ui/helperTooltipConfig';
import {
  lockedFieldControlStyle,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from '../../../components/ui/sharedFieldStyles';
import { activityOptions, sexOptions } from '../../profile/lib/profileOptions';

const GOAL_OPTIONS = [
  { value: 'cut', label: 'Cut' },
  { value: 'maintain', label: 'Maintain' },
  { value: 'gain', label: 'Gain' },
];

export default function ProjectionBodyGoalSection({
  scenario,
  referenceMetrics,
  onUpdateField,
}) {
  return (
    <CompactFeatureSection
      title="Body and goal"
      description="Reference inputs the simulator uses before it projects the path."
    >
      <FieldGrid minWidth="min(100%, 132px)" gap="8px 10px">
        <FormattedDateField
          label="Birth date"
          value={scenario.birthDate}
          onChange={(value) => onUpdateField('birthDate', value)}
          max={getTodayDateIso()}
        />

        <FormField label="Gender">
          <select
            className={sharedSelectControlClassName}
            value={scenario.sex}
            onChange={(event) => onUpdateField('sex', event.target.value)}
            style={standardFormControlStyle}
          >
            {sexOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Height (cm)">
          <input
            className={sharedTextEntryControlClassName}
            type="number"
            min="100"
            max="260"
            value={scenario.heightCm}
            onChange={(event) => onUpdateField('heightCm', Number(event.target.value))}
            style={standardFormControlStyle}
          />
        </FormField>

        <FormField label="Current weight (kg)">
          <input
            className={sharedTextEntryControlClassName}
            type="number"
            min="25"
            max="400"
            step="0.1"
            value={scenario.currentWeightKg}
            onChange={(event) => onUpdateField('currentWeightKg', Number(event.target.value))}
            style={standardFormControlStyle}
          />
        </FormField>

        <FormField label="Target weight (kg)">
          <input
            className={sharedTextEntryControlClassName}
            type="number"
            min="25"
            max="400"
            step="0.1"
            value={scenario.targetWeightKg}
            onChange={(event) => onUpdateField('targetWeightKg', Number(event.target.value))}
            style={standardFormControlStyle}
          />
        </FormField>

        <FormField label="Activity level">
          <select
            className={sharedSelectControlClassName}
            value={scenario.activityLevel}
            onChange={(event) => onUpdateField('activityLevel', event.target.value)}
            style={standardFormControlStyle}
          >
            {activityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Goal">
          <select
            className={sharedSelectControlClassName}
            value={scenario.goal}
            onChange={(event) => onUpdateField('goal', event.target.value)}
            style={standardFormControlStyle}
          >
            {GOAL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <ReadOnlyMetricField
          labelText="Age"
          labelTooltip="System calculated from birth date."
          ariaLabel="Age information"
          value={referenceMetrics.age ? `${referenceMetrics.age} years` : '—'}
        />

        <ReadOnlyMetricField
          labelText="BMR"
          labelTooltip="System calculated basal metabolic rate."
          ariaLabel="BMR information"
          value={`${referenceMetrics.bmr} kcal`}
        />

        <ReadOnlyMetricField
          labelText="TDEE"
          labelTooltip="System calculated total daily energy expenditure."
          ariaLabel="TDEE information"
          value={`${referenceMetrics.tdee} kcal`}
        />
      </FieldGrid>
    </CompactFeatureSection>
  );
}

function ReadOnlyMetricField({ labelText, labelTooltip, ariaLabel, value }) {
  return (
    <FormField
      label={
        <HelperTooltipLabel
          text={labelText}
          tooltip={labelTooltip}
          ariaLabel={ariaLabel}
          {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
        />
      }
    >
      <input
        className={sharedTextEntryControlClassName}
        readOnly
        value={value}
        style={compactLockedControlStyle}
      />
    </FormField>
  );
}

const compactLockedControlStyle = {
  ...lockedFieldControlStyle,
  minHeight: 38,
  paddingBlock: 8,
};

function getTodayDateIso() {
  return new Date().toISOString().slice(0, 10);
}
