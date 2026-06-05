import { useState } from 'react';

import FormFieldCard, { FormFieldCardGrid } from '../../../components/ui/FormFieldCard';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import { lockedFieldControlClassName, sharedTextEntryControlClassName } from '../../../components/ui/sharedFieldStyles';
import { formatGoalLabel } from '../../../domain/goals';
import { getInputLimitAttributes, parseBoundedOptionalNumber } from '../../../lib/forms/inputBounds';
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
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              {...getInputLimitAttributes('weightKg')}
              value={scenario.targetWeightKg}
              onChange={(event) => onUpdateField('targetWeightKg', parseBoundedOptionalNumber(event.target.value, 'weightKg'))}
            />
          </FormFieldCard>

          <FormFieldCard label="Goal">
            <input
              className={[sharedTextEntryControlClassName, lockedFieldControlClassName].filter(Boolean).join(' ')}
              value={formatGoalLabel(scenario.goal)}
              readOnly
              disabled
              aria-readonly="true"
              tabIndex={-1}
            />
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
      <input
        className={sharedTextEntryControlClassName}
        type="number"
        {...getInputLimitAttributes(limitKey)}
        value={value}
        onChange={(event) => onChange(parseBoundedOptionalNumber(event.target.value, limitKey))}
      />
    </FormFieldCard>
  );
}

