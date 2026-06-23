import { useState } from 'react';

import FormFieldCard, { FormFieldCardGrid } from '../../../components/ui/FormFieldCard';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import {
  NumberEntryControl,
  ReadOnlyEntryControl,
} from '../../../components/ui/SharedFormControls';
import { appIcons } from '../../../components/ui/appIcons';
import { formatGoalLabel } from '../../../domain/goals';
import styles from './ProjectionMacroSection.module.css';

export default function ProjectionMacroSection({
  scenario,
  onUpdateField,
  targetValidation,
}) {
  const [expanded, setExpanded] = useState(true);
  const validationErrors = Array.isArray(targetValidation?.errors) ? targetValidation.errors : [];

  return (
    <LogSectionCard
      icon={appIcons.profile.target}
      title="Targets"
      metaText="Daily intake and goal values the projection compares against."
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      toggleTitle="Toggle target configuration"
      compact
      bodyClassName={styles.sectionBody}
    >
      <div className={styles.targetsStack}>
        <FormFieldCardGrid className={styles.sectionGrid}>
          <FormFieldCard label="Target Weight">
            <NumberEntryControl
              limitKey="weightKg"
              value={scenario.targetWeightKg}
              onValueChange={(value) => onUpdateField('targetWeightKg', value === '' ? '' : Number(value))}
            />
          </FormFieldCard>

          <FormFieldCard label="Goal">
            <ReadOnlyEntryControl value={formatGoalLabel(scenario.goal)} />
          </FormFieldCard>

          <MacroInputField
            label="Calories"
            value={scenario.calories}
            limitKey="targetCalories"
            onChange={(value) => onUpdateField('calories', value)}
          />

          <MacroInputField
            label="Protein"
            value={scenario.proteinInput}
            limitKey="targetProteinG"
            onChange={(value) => onUpdateField('proteinInput', value)}
          />

          <MacroInputField
            label="Carbs"
            value={scenario.carbsInput}
            limitKey="targetCarbsG"
            onChange={(value) => onUpdateField('carbsInput', value)}
          />

          <MacroInputField
            label="Fat"
            value={scenario.fatInput}
            limitKey="targetFatG"
            onChange={(value) => onUpdateField('fatInput', value)}
          />
        </FormFieldCardGrid>

        {validationErrors.length ? (
          <div className={styles.validationPanel} role="alert">
            <div className={styles.validationTitle}>Targets need adjustment</div>
            {validationErrors.map((message) => (
              <p key={message} className={styles.validationMessage}>{message}</p>
            ))}
            <p className={styles.validationHint}>Projection is using your saved profile defaults until these values make sense together.</p>
          </div>
        ) : null}
      </div>
    </LogSectionCard>
  );
}

function MacroInputField({ label, value, limitKey, onChange }) {
  return (
    <FormFieldCard label={label}>
      <NumberEntryControl
        limitKey={limitKey}
        value={value}
        onValueChange={(nextValue) => onChange(nextValue === '' ? '' : Number(nextValue))}
      />
    </FormFieldCard>
  );
}
