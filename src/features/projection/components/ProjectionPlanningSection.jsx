import { useState } from 'react';

import LogSectionCard from '../../../components/ui/LogSectionCard';
import RangeSlider from '../../../components/ui/RangeSlider';
import { appIcons } from '../../../components/ui/appIcons';
import styles from './ProjectionPlanningSection.module.css';

export default function ProjectionPlanningSection({
  scenario,
  referenceMetrics,
  onUpdateField,
}) {
  const [expanded, setExpanded] = useState(true);
  const weekValue = clampDisplayValue(referenceMetrics?.horizonWeeks || scenario.customWeeks || 12, 1, 52);

  function updateWeeks(value) {
    onUpdateField('planningMode', 'horizon');
    onUpdateField('horizonMode', 'custom');
    onUpdateField('customWeeks', value);
  }

  return (
    <LogSectionCard
      icon={appIcons.projection.influences}
      title="Influences"
      metaText="Timeline, execution, intake, burn, protein, and recovery assumptions."
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      toggleTitle="Toggle projection influences"
      compact
      bodyClassName={styles.sectionBody}
    >
      <div className={styles.influenceStack}>
        <RangeSlider
          label="Weeks"
          value={weekValue}
          min={1}
          max={52}
          step={1}
          suffix="weeks"
          onChange={updateWeeks}
        />

        <RangeSlider
          label="Execution"
          value={scenario.consistency}
          min={0}
          max={100}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('consistency', value)}
        />

        <RangeSlider
          label="Calorie bias"
          value={scenario.calorieBias}
          min={-25}
          max={25}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('calorieBias', value)}
        />

        <RangeSlider
          label="Activity bias"
          value={scenario.activityBias}
          min={-25}
          max={25}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('activityBias', value)}
        />

        <RangeSlider
          label="Protein bias"
          value={scenario.proteinBias}
          min={-25}
          max={25}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('proteinBias', value)}
        />

        <RangeSlider
          label={`Recovery quality · ${getRecoveryQualityLabel(scenario.recoveryQuality)}`}
          value={scenario.recoveryQuality}
          min={0}
          max={100}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('recoveryQuality', value)}
        />
      </div>
    </LogSectionCard>
  );
}

function clampDisplayValue(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(Math.max(number, min), max);
}

function getRecoveryQualityLabel(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 'Solid';
  if (number < 25) return 'Poor';
  if (number < 50) return 'Limited';
  if (number < 75) return 'Solid';
  return 'Strong';
}
