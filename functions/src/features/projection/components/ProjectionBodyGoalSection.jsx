import { useState } from 'react';

import FormattedDateField from '../../../components/ui/FormattedDateField';
import FormFieldCard, { FormFieldCardGrid } from '../../../components/ui/FormFieldCard';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import {
  lockedFieldControlClassName,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from '../../../components/ui/sharedFieldStyles';
import { activityOptions, sexOptions } from '../../../domain/profileOptions';
import { getInputLimitAttributes, parseBoundedOptionalNumber } from '../../../lib/forms/inputBounds';
import { formatValueWithUnit } from '../../../lib/utils/format';
import styles from './ProjectionBodyGoalSection.module.css';

export default function ProjectionBodyGoalSection({
  scenario,
  referenceMetrics,
  onUpdateField,
}) {
  const [expanded, setExpanded] = useState(true);
  const bmr = referenceMetrics?.bmr || 0;
  const tdee = referenceMetrics?.tdee || 0;

  return (
    <LogSectionCard
      icon={appIcons.profile.current}
      title="Profile"
      metaText="Body details used to estimate your baseline burn."
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      toggleTitle="Toggle profile configuration"
      compact
      bodyClassName={styles.sectionBody}
    >
      <FormFieldCardGrid className={styles.sectionGrid}>
        <FormFieldCard label="Birth Date">
          <FormattedDateField
            label={null}
            value={scenario.birthDate}
            onChange={(value) => onUpdateField('birthDate', value)}
            max={getTodayDateIso()}
            ariaLabel="Open birth date picker"
          />
        </FormFieldCard>

        <FormFieldCard label="Age">
          <ReadOnlyValue value={scenario.age ? String(scenario.age) : ''} />
        </FormFieldCard>

        <FormFieldCard label="Gender">
          <select
            className={sharedSelectControlClassName}
            value={scenario.sex}
            onChange={(event) => onUpdateField('sex', event.target.value)}
          >
            {sexOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormFieldCard>

        <FormFieldCard label="Height">
          <input
            className={sharedTextEntryControlClassName}
            type="number"
            {...getInputLimitAttributes('heightCm')}
            value={scenario.heightCm}
            onChange={(event) => onUpdateField('heightCm', parseBoundedOptionalNumber(event.target.value, 'heightCm'))}
          />
        </FormFieldCard>

        <FormFieldCard label="Weight">
          <input
            className={sharedTextEntryControlClassName}
            type="number"
            {...getInputLimitAttributes('weightKg')}
            value={scenario.currentWeightKg}
            onChange={(event) => onUpdateField('currentWeightKg', parseBoundedOptionalNumber(event.target.value, 'weightKg'))}
          />
        </FormFieldCard>

        <FormFieldCard label="Activity">
          <select
            className={sharedSelectControlClassName}
            value={scenario.activityLevel}
            onChange={(event) => onUpdateField('activityLevel', event.target.value)}
          >
            {activityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormFieldCard>

        <FormFieldCard label="BMR">
          <ReadOnlyValue value={bmr ? formatValueWithUnit(bmr, 'kcal') : ''} />
        </FormFieldCard>

        <FormFieldCard label="TDEE">
          <ReadOnlyValue value={tdee ? formatValueWithUnit(tdee, 'kcal') : ''} />
        </FormFieldCard>
      </FormFieldCardGrid>
    </LogSectionCard>
  );
}

function ReadOnlyValue({ value }) {
  return (
    <input
      className={[sharedTextEntryControlClassName, lockedFieldControlClassName].filter(Boolean).join(' ')}
      value={value}
      readOnly
      disabled
      aria-readonly="true"
      tabIndex={-1}
    />
  );
}


function getTodayDateIso() {
  return new Date().toISOString().slice(0, 10);
}
