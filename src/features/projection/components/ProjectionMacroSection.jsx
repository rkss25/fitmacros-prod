import { useState } from 'react';

import FormFieldCard, { FormFieldCardGrid } from '../../../components/ui/FormFieldCard';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import { lockedFieldControlClassName, sharedTextEntryControlClassName } from '../../../components/ui/sharedFieldStyles';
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
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              min="25"
              max="400"
              step="0.1"
              value={scenario.targetWeightKg}
              onChange={(event) => onUpdateField('targetWeightKg', parseOptionalNumber(event.target.value))}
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
            min="800"
            max="8000"
            step="10"
            onChange={(value) => onUpdateField('calories', value)}
          />

          <MacroInputField
            label="Protein"
            value={scenario.proteinInput}
            min="0"
            max="1000"
            step="1"
            onChange={(value) => onUpdateField('proteinInput', value)}
          />

          <MacroInputField
            label="Carbs"
            value={scenario.carbsInput}
            min="0"
            max="1000"
            step="1"
            onChange={(value) => onUpdateField('carbsInput', value)}
          />

          <MacroInputField
            label="Fat"
            value={scenario.fatInput}
            min="0"
            max="1000"
            step="1"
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

function MacroInputField({ label, value, min, max, step, onChange }) {
  return (
    <FormFieldCard label={label}>
      <input
        className={sharedTextEntryControlClassName}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(parseOptionalNumber(event.target.value))}
      />
    </FormFieldCard>
  );
}

function parseOptionalNumber(value) {
  return value === '' ? '' : Number(value);
}
