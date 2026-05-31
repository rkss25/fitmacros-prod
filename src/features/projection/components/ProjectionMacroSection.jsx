import { useState } from 'react';

import Button from '../../../components/ui/Button';
import FormFieldCard, { FormFieldCardGrid } from '../../../components/ui/FormFieldCard';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import { sharedSelectControlClassName, sharedTextEntryControlClassName } from '../../../components/ui/sharedFieldStyles';
import { goalOptions } from '../../../domain/profileOptions';
import styles from './ProjectionMacroSection.module.css';

export default function ProjectionMacroSection({
  scenario,
  onUpdateField,
  onToggleMacroMode,
  onApplyAdaptivePlan,
}) {
  const [expanded, setExpanded] = useState(true);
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
        <div className={styles.modeButtonGrid} aria-label="Macro target mode">
          <Button
            variant={scenario.macroMode === 'grams' ? 'primary' : 'secondary'}
            fullWidth
            noPressEffect
            onClick={() => onToggleMacroMode('grams')}
            className={styles.modeButton}
          >
            Grams
          </Button>
          <Button
            variant={scenario.macroMode === 'percent' ? 'primary' : 'secondary'}
            fullWidth
            noPressEffect
            onClick={() => onToggleMacroMode('percent')}
            className={styles.modeButton}
          >
            Split %
          </Button>
        </div>

        <FormFieldCardGrid className={styles.sectionGrid}>
          <FormFieldCard label="Target Weight">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              min="25"
              max="400"
              step="0.1"
              value={scenario.targetWeightKg}
              onChange={(event) => onUpdateField('targetWeightKg', Number(event.target.value))}
            />
          </FormFieldCard>

          <FormFieldCard label="Goal">
            <select
              className={sharedSelectControlClassName}
              value={scenario.goal}
              onChange={(event) => onUpdateField('goal', event.target.value)}
            >
              {goalOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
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
            label={scenario.macroMode === 'percent' ? 'Protein (%)' : 'Protein'}
            value={scenario.proteinInput}
            min="0"
            max={scenario.macroMode === 'percent' ? '100' : '1000'}
            step="1"
            onChange={(value) => onUpdateField('proteinInput', value)}
          />

          <MacroInputField
            label={scenario.macroMode === 'percent' ? 'Carbs (%)' : 'Carbs'}
            value={scenario.carbsInput}
            min="0"
            max={scenario.macroMode === 'percent' ? '100' : '1000'}
            step="1"
            onChange={(value) => onUpdateField('carbsInput', value)}
          />

          <MacroInputField
            label={scenario.macroMode === 'percent' ? 'Fat (%)' : 'Fat'}
            value={scenario.fatInput}
            min="0"
            max={scenario.macroMode === 'percent' ? '100' : '1000'}
            step="1"
            onChange={(value) => onUpdateField('fatInput', value)}
          />
        </FormFieldCardGrid>

        <div className={styles.actionRow}>
          <Button variant="secondary" fullWidth onClick={onApplyAdaptivePlan} className={styles.modeButton}>
            Optimize
          </Button>
        </div>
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
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </FormFieldCard>
  );
}
