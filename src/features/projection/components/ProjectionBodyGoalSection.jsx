import { useState } from 'react';

import FormattedDateField from '../../../components/ui/FormattedDateField';
import FormFieldCard, { FormFieldCardGrid } from '../../../components/ui/FormFieldCard';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import {
  NumberEntryControl,
  ReadOnlyEntryControl,
  SelectEntryControl,
} from '../../../components/ui/SharedFormControls';
import { appIcons } from '../../../components/ui/appIcons';
import { activityOptions, sexOptions } from '../../../domain/profileOptions';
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
          <ReadOnlyEntryControl value={scenario.age ? String(scenario.age) : ''} />
        </FormFieldCard>

        <FormFieldCard label="Gender">
          <SelectEntryControl
            value={scenario.sex}
            onChange={(event) => onUpdateField('sex', event.target.value)}
          >
            {sexOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectEntryControl>
        </FormFieldCard>

        <FormFieldCard label="Height">
          <NumberEntryControl
            limitKey="heightCm"
            value={scenario.heightCm}
            onValueChange={(value) => onUpdateField('heightCm', value === '' ? '' : Number(value))}
          />
        </FormFieldCard>

        <FormFieldCard label="Weight">
          <NumberEntryControl
            limitKey="weightKg"
            value={scenario.currentWeightKg}
            onValueChange={(value) => onUpdateField('currentWeightKg', value === '' ? '' : Number(value))}
          />
        </FormFieldCard>

        <FormFieldCard label="Activity">
          <SelectEntryControl
            value={scenario.activityLevel}
            onChange={(event) => onUpdateField('activityLevel', event.target.value)}
          >
            {activityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectEntryControl>
        </FormFieldCard>

        <FormFieldCard label="BMR">
          <ReadOnlyEntryControl value={bmr ? formatValueWithUnit(bmr, 'kcal') : ''} />
        </FormFieldCard>

        <FormFieldCard label="TDEE">
          <ReadOnlyEntryControl value={tdee ? formatValueWithUnit(tdee, 'kcal') : ''} />
        </FormFieldCard>
      </FormFieldCardGrid>
    </LogSectionCard>
  );
}

function getTodayDateIso() {
  return new Date().toISOString().slice(0, 10);
}
