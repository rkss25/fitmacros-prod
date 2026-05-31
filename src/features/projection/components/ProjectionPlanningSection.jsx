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
}) {
  const [expanded, setExpanded] = useState(true);
  const weekValue = clampDisplayValue(referenceMetrics?.horizonWeeks || scenario.customWeeks || 12, 1, 52);
  const today = getTodayDateIso();
  const safeStartDate = clampIsoDateToMin(normalizeIsoDate(scenario.startDate, today), today);
  const safeTargetDate = clampIsoDateToMin(normalizeIsoDate(scenario.targetDate, safeStartDate), safeStartDate);

  function selectWeekMode() {
    onUpdateField('planningMode', 'horizon');
  }

  function selectDateMode() {
    onUpdateField('planningMode', 'targetDate');
    if (scenario.startDate !== safeStartDate) {
      onUpdateField('startDate', safeStartDate);
    }
    if (scenario.targetDate !== safeTargetDate) {
      onUpdateField('targetDate', safeTargetDate);
    }
  }

  function updateWeeks(value) {
    onUpdateField('planningMode', 'horizon');
    onUpdateField('horizonMode', 'custom');
    onUpdateField('customWeeks', value);
  }

  function updateStartDate(value) {
    const today = getTodayDateIso();
    const safeValue = normalizeIsoDate(value, today);
    const targetDate = normalizeIsoDate(scenario.targetDate, safeValue);
    const nextStartDate = safeValue < today ? today : safeValue;

    onUpdateField('startDate', nextStartDate);

    if (targetDate < nextStartDate) {
      onUpdateField('targetDate', nextStartDate);
    }
  }

  function updateTargetDate(value) {
    const today = getTodayDateIso();
    const startDate = normalizeIsoDate(scenario.startDate, today);
    const safeStartDate = startDate < today ? today : startDate;
    const safeValue = normalizeIsoDate(value, safeStartDate);

    onUpdateField('targetDate', safeValue < safeStartDate ? safeStartDate : safeValue);
  }

  return (
    <LogSectionCard
      icon={appIcons.projection.influences}
      title="Influences"
      metaText="Timeline and execution assumptions that shape the outcome."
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
              <FormattedDateField
                label={null}
                value={safeStartDate}
                min={today}
                max={safeTargetDate || undefined}
                onChange={updateStartDate}
                ariaLabel="Projection start date"
              />
            </FormFieldCard>
            <FormFieldCard label="To">
              <FormattedDateField
                label={null}
                value={safeTargetDate}
                min={safeStartDate}
                onChange={updateTargetDate}
                ariaLabel="Projection target date"
              />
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

      </div>
    </LogSectionCard>
  );
}

function getTodayDateIso() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeIsoDate(value, fallback) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return fallback;
  }

  return value;
}

function clampIsoDateToMin(value, min) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return min;
  }

  return value < min ? min : value;
}

function clampDisplayValue(value, min, max) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return min;
  return Math.min(max, Math.max(min, numeric));
}
