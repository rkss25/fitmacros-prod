import { useState } from 'react';

import FieldGrid from '../../../components/ui/FieldGrid';
import FormField from '../../../components/ui/FormField';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import {
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from '../../../components/ui/sharedFieldStyles';
import { activityOptions, sexOptions } from '../../../domain/profileOptions';

export default function ProjectionBodyGoalSection({
  scenario,
  onUpdateField,
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <LogSectionCard
      icon={appIcons.profile.current}
      title="Profile"
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      toggleTitle="Toggle profile configuration"
    >
      <FieldGrid minWidth="min(100%, 260px)" gap="8px 10px">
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
          >
            {sexOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Height">
          <input
            className={sharedTextEntryControlClassName}
            type="number"
            min="100"
            max="260"
            value={scenario.heightCm}
            onChange={(event) => onUpdateField('heightCm', Number(event.target.value))}
          />
        </FormField>

        <FormField label="Current weight">
          <input
            className={sharedTextEntryControlClassName}
            type="number"
            min="25"
            max="400"
            step="0.1"
            value={scenario.currentWeightKg}
            onChange={(event) => onUpdateField('currentWeightKg', Number(event.target.value))}
          />
        </FormField>

        <FormField label="Activity">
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
        </FormField>
      </FieldGrid>
    </LogSectionCard>
  );
}

function getTodayDateIso() {
  return new Date().toISOString().slice(0, 10);
}
