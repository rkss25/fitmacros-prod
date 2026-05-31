import { useState } from 'react';

import Button from '../../../components/ui/Button';
import CompactRulerSlider from '../../../components/ui/CompactRulerSlider';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import { TabButton, Tabs } from '../../../components/ui/Tabs';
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
    >
      <div className={styles.influenceStack}>
        <Tabs marginTop="0" className={styles.modeTabs}>
          <TabButton compact label="Week" active={scenario.planningMode === 'horizon'} onClick={selectWeekMode} title="Use week range" />
          <TabButton compact label="Date" active={scenario.planningMode === 'targetDate'} onClick={selectDateMode} title="Use date range" />
        </Tabs>

        {scenario.planningMode === 'targetDate' ? (
          <div className={styles.dateGrid}>
            <FormattedDateField label="From" value={getTodayDateIso()} disabled ariaLabel="Projection start date" />
            <FormattedDateField label="To" value={scenario.targetDate} onChange={(value) => onUpdateField('targetDate', value)} />
          </div>
        ) : (
          <CompactRulerSlider
            label="Weeks"
            value={weekValue}
            min={1}
            max={52}
            step={1}
            suffix="weeks"
            minorStep={1}
            majorStep={4}
            pixelsPerUnit={8}
            onChange={updateWeeks}
          />
        )}

        <CompactRulerSlider
          label="Consistency"
          value={scenario.consistency}
          min={0}
          max={100}
          step={1}
          suffix="%"
          minorStep={5}
          majorStep={25}
          pixelsPerUnit={3.4}
          onChange={(value) => onUpdateField('consistency', value)}
        />

        <CompactRulerSlider
          label="Calorie bias"
          value={scenario.calorieBias}
          min={-100}
          max={100}
          step={1}
          suffix="%"
          minorStep={10}
          majorStep={50}
          pixelsPerUnit={1.7}
          onChange={(value) => onUpdateField('calorieBias', value)}
        />

        <CompactRulerSlider
          label="Protein adherence"
          value={scenario.proteinAdherence}
          min={0}
          max={100}
          step={1}
          suffix="%"
          minorStep={5}
          majorStep={25}
          pixelsPerUnit={3.4}
          onChange={(value) => onUpdateField('proteinAdherence', value)}
        />

        <div className={styles.actionRow}>
          <Button variant="secondary" onClick={onResetToProfile} className={styles.compactButton}>
            Profile
          </Button>

          <Button variant="secondary" onClick={onApplyAdaptivePlan} className={styles.compactButton}>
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
