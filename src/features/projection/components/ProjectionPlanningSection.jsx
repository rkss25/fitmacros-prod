import { useState } from 'react';

import Button from '../../../components/ui/Button';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import FormFieldCard from '../../../components/ui/FormFieldCard';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import RangeSlider from '../../../components/ui/RangeSlider';
import { appIcons } from '../../../components/ui/appIcons';
import styles from './ProjectionPlanningSection.module.css';

export default function ProjectionPlanningSection({
  scenario,
  referenceMetrics,
  onUpdateField,
  onResetToProfile,
  onApplyAdaptivePlan,
}) {
  const [expanded, setExpanded] = useState(true);
  const weekValue = clampDisplayValue(referenceMetrics?.horizonWeeks || scenario.customWeeks || 12, 1, 52);

  function selectWeekMode() {
    onUpdateField('planningMode', 'horizon');
  }

  function selectDateMode() {
    onUpdateField('planningMode', 'targetDate');
  }

  function updateWeeks(value) {
    onUpdateField('planningMode', 'horizon');
    onUpdateField('horizonMode', 'custom');
    onUpdateField('customWeeks', value);
  }

  return (
    <LogSectionCard
      icon={appIcons.projection.influences}
      title="Influences"
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      toggleTitle="Toggle projection influences"
      compact
      bodyClassName={styles.sectionBody}
    >
      <div className={styles.influenceStack}>
        <div className={styles.modeButtonGrid} aria-label="Projection range mode">
          <Button
            variant={scenario.planningMode === 'horizon' ? 'primary' : 'secondary'}
            fullWidth
            noPressEffect
            onClick={selectWeekMode}
            className={styles.modeButton}
          >
            Week
          </Button>
          <Button
            variant={scenario.planningMode === 'targetDate' ? 'primary' : 'secondary'}
            fullWidth
            noPressEffect
            onClick={selectDateMode}
            className={styles.modeButton}
          >
            Date
          </Button>
        </div>

        {scenario.planningMode === 'targetDate' ? (
          <div className={styles.dateGrid}>
            <FormFieldCard label="From">
              <FormattedDateField label={null} value={getTodayDateIso()} disabled ariaLabel="Projection start date" />
            </FormFieldCard>
            <FormFieldCard label="To">
              <FormattedDateField label={null} value={scenario.targetDate} onChange={(value) => onUpdateField('targetDate', value)} />
            </FormFieldCard>
          </div>
        ) : (
          <RangeSlider
            label="Weeks"
            value={weekValue}
            min={1}
            max={52}
            step={1}
            suffix="weeks"
            onChange={updateWeeks}
          />
        )}

        <RangeSlider
          label="Consistency"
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
          min={-100}
          max={100}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('calorieBias', value)}
        />

        <RangeSlider
          label="Protein adherence"
          value={scenario.proteinAdherence}
          min={0}
          max={100}
          step={1}
          suffix="%"
          onChange={(value) => onUpdateField('proteinAdherence', value)}
        />

        <div className={styles.actionRow}>
          <Button variant="secondary" fullWidth onClick={onResetToProfile} className={styles.compactButton}>
            Profile
          </Button>

          <Button variant="secondary" fullWidth onClick={onApplyAdaptivePlan} className={styles.compactButton}>
            Adaptive
          </Button>
        </div>
      </div>
    </LogSectionCard>
  );
}

function getTodayDateIso() {
  return new Date().toISOString().slice(0, 10);
}

function clampDisplayValue(value, min, max) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return min;
  return Math.min(max, Math.max(min, numeric));
}
