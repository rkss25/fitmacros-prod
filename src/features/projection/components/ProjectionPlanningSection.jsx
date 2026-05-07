import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';
import FormField from '../../../components/ui/FormField';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import { HelperTooltipLabel } from '../../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../../components/ui/helperTooltipConfig';
import { TabButton, Tabs } from '../../../components/ui/Tabs';
import styles from './ProjectionPlanningSection.module.css';
import { sharedTextEntryControlClassName } from '../../../components/ui/sharedFieldStyles';

const HORIZON_OPTIONS = [
  { value: '4w', label: '4w' },
  { value: '8w', label: '8w' },
  { value: '12w', label: '12w' },
  { value: 'custom', label: 'Custom' },
];

export default function ProjectionPlanningSection({
  scenario,
  referenceMetrics,
  targetDatePlan,
  metrics,
  planningContext,
  onUpdateField,
}) {
  return (
    <CompactFeatureSection
      title="Planning and execution"
      description="Choose a horizon or target date, then stress-test how consistently you can execute the plan."
      actions={
        <Tabs marginTop="0" className={styles.sectionTabs}>
          <TabButton compact label="Horizon" active={scenario.planningMode === 'horizon'} onClick={() => onUpdateField('planningMode', 'horizon')} title="Use time horizon" />
          <TabButton compact label="Target date" active={scenario.planningMode === 'targetDate'} onClick={() => onUpdateField('planningMode', 'targetDate')} title="Use target date" />
        </Tabs>
      }
    >
      <div className={styles.planningPanel}>
        {scenario.planningMode === 'horizon' ? (
          <>
            <div className={styles.compactControlGroup}>
              <div className={styles.compactLabel}>Horizon</div>
              <div className={styles.horizonButtonRow}>
                {HORIZON_OPTIONS.map((option) => {
                  const active = scenario.horizonMode === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => onUpdateField('horizonMode', option.value)}
                      className={[styles.horizonButton, active ? styles.horizonButtonActive : ''].filter(Boolean).join(' ')}
                      aria-pressed={active}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {scenario.horizonMode === 'custom' ? (
              <div className={styles.compactFieldWrap}>
                <FormField label="Custom weeks">
                  <input
                    className={sharedTextEntryControlClassName}
                    type="number"
                    min="2"
                    max="52"
                    value={scenario.customWeeks}
                    onChange={(event) => onUpdateField('customWeeks', Number(event.target.value))}
                    
                  />
                </FormField>
              </div>
            ) : null}
          </>
        ) : (
          <div className={styles.compactFieldWrap}>
            <FormattedDateField label="Target date" value={scenario.targetDate} onChange={(value) => onUpdateField('targetDate', value)} />
          </div>
        )}

        <div className={styles.planningSupport}>{planningContext}</div>

        <div className={styles.inlineMetricGrid}>
          <InlineMetric
            label={<MetricTooltip text="BMR" tooltip="System calculated basal metabolic rate." ariaLabel="BMR information" />}
            value={`${referenceMetrics.bmr} kcal`}
          />
          <InlineMetric
            label={<MetricTooltip text="TDEE" tooltip="System calculated total daily energy expenditure." ariaLabel="TDEE information" />}
            value={`${referenceMetrics.tdee} kcal`}
          />
          <InlineMetric label="Goal" value={capitalize(referenceMetrics.goal)} />
          <InlineMetric
            label={
              <MetricTooltip
                text={scenario.planningMode === 'targetDate' ? 'Date realism' : 'Plateau'}
                tooltip={scenario.planningMode === 'targetDate' ? 'System-read estimate of how realistic the selected deadline is.' : 'System-read estimate of how likely progress is to slow down under the current plan.'}
                ariaLabel={scenario.planningMode === 'targetDate' ? 'Date realism information' : 'Plateau information'}
              />
            }
            value={scenario.planningMode === 'targetDate' ? targetDatePlan?.realismLabel || 'Pending' : metrics.plateauRisk}
          />
        </div>

        <div className={styles.subsectionDivider} />

        <div className={styles.executionGroup}>
          <div className={styles.compactLabel}>Execution</div>
          <div className={styles.executionSupport}>
            Protein adherence matters more for plan quality and lean retention than scale weight, so this section helps you pressure-test the plan before applying it.
          </div>

          <SliderField
            label="Consistency"
            helper="How reliably you execute the plan."
            value={scenario.consistency}
            min={40}
            max={100}
            step={1}
            displayValue={`${scenario.consistency}%`}
            onChange={(value) => onUpdateField('consistency', value)}
          />

          <SliderField
            label="Calorie bias"
            helper="Negative means under-eating bias. Positive means overeating bias."
            value={scenario.calorieBias}
            min={-20}
            max={20}
            step={1}
            displayValue={formatBiasDisplay(scenario.calorieBias)}
            onChange={(value) => onUpdateField('calorieBias', value)}
          />

          <SliderField
            label="Protein adherence"
            helper="How reliably protein intake lands near target."
            value={scenario.proteinAdherence}
            min={40}
            max={100}
            step={1}
            displayValue={`${scenario.proteinAdherence}%`}
            onChange={(value) => onUpdateField('proteinAdherence', value)}
          />
        </div>
      </div>
    </CompactFeatureSection>
  );
}

function MetricTooltip({ text, tooltip, ariaLabel }) {
  return (
    <HelperTooltipLabel
      text={text}
      tooltip={tooltip}
      ariaLabel={ariaLabel}
      {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
    />
  );
}

function InlineMetric({ label, value }) {
  return (
    <div className={styles.inlineMetric}>
      <div className={styles.inlineMetricLabel}>{label}</div>
      <div className={styles.inlineMetricValue}>{value}</div>
    </div>
  );
}

function SliderField({ label, helper, value, min, max, step, displayValue, onChange }) {
  return (
    <div className={styles.sliderField}>
      <div className={styles.sliderTopRow}>
        <div className={styles.sliderCopy}>
          <div className={styles.sliderLabel}>{label}</div>
          <div className={styles.sliderHelper}>{helper}</div>
        </div>
        <div className={styles.sliderValuePill}>{displayValue}</div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className={styles.slider}
      />
    </div>
  );
}

function capitalize(value) {
  const text = String(value || '');
  if (!text) return '';
  return `${text.slice(0, 1).toUpperCase()}${text.slice(1)}`;
}

function formatBiasDisplay(value) {
  const number = Number(value || 0);
  if (number === 0) return 'Neutral';
  return `${number > 0 ? '+' : ''}${number}%`;
}
