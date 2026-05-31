import { useState } from 'react';

import FieldGrid from '../../../components/ui/FieldGrid';
import FormField from '../../../components/ui/FormField';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import { TabButton, Tabs } from '../../../components/ui/Tabs';
import { goalOptions } from '../../../domain/profileOptions';
import styles from './ProjectionMacroSection.module.css';
import { sharedSelectControlClassName, sharedTextEntryControlClassName } from '../../../components/ui/sharedFieldStyles';

export default function ProjectionMacroSection({
  scenario,
  adaptiveRecommendation,
  adaptiveMacroRecommendation,
  onUpdateField,
  onToggleMacroMode,
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <LogSectionCard
      icon={appIcons.profile.target}
      title="Targets"
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      toggleTitle="Toggle target configuration"
      headerExtras={
        <Tabs marginTop="0" className={styles.sectionTabs}>
          <TabButton compact label="Grams" active={scenario.macroMode === 'grams'} onClick={() => onToggleMacroMode('grams')} title="Use grams" />
          <TabButton compact label="%" active={scenario.macroMode === 'percent'} onClick={() => onToggleMacroMode('percent')} title="Use percentages" />
        </Tabs>
      }
    >
      <FieldGrid minWidth="min(100%, 260px)" gap="8px 10px">
        <FormField label="Target weight">
          <input
            className={sharedTextEntryControlClassName}
            type="number"
            min="25"
            max="400"
            step="0.1"
            value={scenario.targetWeightKg}
            onChange={(event) => onUpdateField('targetWeightKg', Number(event.target.value))}
          />
        </FormField>

        <FormField label="Goal">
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
        </FormField>

        <MacroInputField
          label="Calories"
          helper={`Recommended: ${adaptiveRecommendation.recommendedCalories} kcal`}
          value={scenario.calories}
          min="800"
          max="8000"
          step="10"
          onChange={(value) => onUpdateField('calories', value)}
        />

        <MacroInputField
          label={scenario.macroMode === 'percent' ? 'Protein (%)' : 'Protein'}
          helper={`Recommended: ${scenario.macroMode === 'percent' ? `${adaptiveMacroRecommendation.proteinPct}%` : `${adaptiveMacroRecommendation.proteinG} g`}`}
          value={scenario.proteinInput}
          min="0"
          max={scenario.macroMode === 'percent' ? '100' : '1000'}
          step="1"
          onChange={(value) => onUpdateField('proteinInput', value)}
        />

        <MacroInputField
          label={scenario.macroMode === 'percent' ? 'Carbs (%)' : 'Carbs'}
          helper={`Recommended: ${scenario.macroMode === 'percent' ? `${adaptiveMacroRecommendation.carbsPct}%` : `${adaptiveMacroRecommendation.carbsG} g`}`}
          value={scenario.carbsInput}
          min="0"
          max={scenario.macroMode === 'percent' ? '100' : '1000'}
          step="1"
          onChange={(value) => onUpdateField('carbsInput', value)}
        />

        <MacroInputField
          label={scenario.macroMode === 'percent' ? 'Fat (%)' : 'Fat'}
          helper={`Recommended: ${scenario.macroMode === 'percent' ? `${adaptiveMacroRecommendation.fatPct}%` : `${adaptiveMacroRecommendation.fatG} g`}`}
          value={scenario.fatInput}
          min="0"
          max={scenario.macroMode === 'percent' ? '100' : '1000'}
          step="1"
          onChange={(value) => onUpdateField('fatInput', value)}
        />
      </FieldGrid>
    </LogSectionCard>
  );
}

function MacroInputField({ label, helper, value, min, max, step, onChange }) {
  return (
    <FormField label={label} helper={helper}>
      <input
        className={sharedTextEntryControlClassName}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </FormField>
  );
}
