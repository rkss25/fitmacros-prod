import { useState } from 'react';

import {
  PROJECTION_BIAS_MAX_PERCENT,
  PROJECTION_BIAS_MIN_PERCENT,
  PROJECTION_RECOVERY_DEFAULT_PERCENT,
  getEngineProjectionRecoveryQualityLabel,
} from '../../../core/engine/indexPublic';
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
  const executionValue = clampDisplayValue(scenario.execution ?? scenario.consistency ?? 100, 0, 100);
  const recoveryValue = clampDisplayValue(
    scenario.recoveryQuality ?? PROJECTION_RECOVERY_DEFAULT_PERCENT,
    0,
    100
  );
  const recoveryLabel = getEngineProjectionRecoveryQualityLabel(recoveryValue);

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
          value={executionValue}
          min={0}
          max={100}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('execution', value)}
        />

        <RangeSlider
          label="Calorie Bias"
          value={scenario.calorieBias}
          min={PROJECTION_BIAS_MIN_PERCENT}
          max={PROJECTION_BIAS_MAX_PERCENT}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('calorieBias', value)}
        />

        <RangeSlider
          label="Activity Bias"
          value={scenario.activityBias ?? 0}
          min={PROJECTION_BIAS_MIN_PERCENT}
          max={PROJECTION_BIAS_MAX_PERCENT}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('activityBias', value)}
        />

        <RangeSlider
          label="Protein Bias"
          value={scenario.proteinBias ?? 0}
          min={PROJECTION_BIAS_MIN_PERCENT}
          max={PROJECTION_BIAS_MAX_PERCENT}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('proteinBias', value)}
        />

        <div className={styles.recoveryControl}>
          <RangeSlider
            label="Recovery Quality"
            value={recoveryValue}
            min={0}
            max={100}
            step={1}
            suffix="%"
            onChange={(value) => onUpdateField('recoveryQuality', value)}
          />
          <div className={styles.recoveryLabel}>
            {recoveryLabel} recovery
          </div>
        </div>
      </div>
    </LogSectionCard>
  );
}

function clampDisplayValue(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(Math.max(number, min), max);
}
