import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';
import FormField from '../../../components/ui/FormField';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import { HelperTooltipLabel } from '../../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../../components/ui/helperTooltipConfig';
import { TabButton, Tabs } from '../../../components/ui/Tabs';
import {
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from '../../../components/ui/sharedFieldStyles';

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
        <Tabs marginTop="0" style={sectionTabsStyle}>
          <TabButton compact label="Horizon" active={scenario.planningMode === 'horizon'} onClick={() => onUpdateField('planningMode', 'horizon')} title="Use time horizon" />
          <TabButton compact label="Target date" active={scenario.planningMode === 'targetDate'} onClick={() => onUpdateField('planningMode', 'targetDate')} title="Use target date" />
        </Tabs>
      }
    >
      <div style={planningPanelStyle}>
        {scenario.planningMode === 'horizon' ? (
          <>
            <div style={compactControlGroupStyle}>
              <div style={compactLabelStyle}>Horizon</div>
              <div style={horizonButtonRowStyle}>
                {HORIZON_OPTIONS.map((option) => {
                  const active = scenario.horizonMode === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => onUpdateField('horizonMode', option.value)}
                      style={{ ...horizonButtonStyle, ...(active ? activeHorizonButtonStyle : null) }}
                      aria-pressed={active}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {scenario.horizonMode === 'custom' ? (
              <div style={compactFieldWrapStyle}>
                <FormField label="Custom weeks">
                  <input
                    className={sharedTextEntryControlClassName}
                    type="number"
                    min="2"
                    max="52"
                    value={scenario.customWeeks}
                    onChange={(event) => onUpdateField('customWeeks', Number(event.target.value))}
                    style={standardFormControlStyle}
                  />
                </FormField>
              </div>
            ) : null}
          </>
        ) : (
          <div style={compactFieldWrapStyle}>
            <FormattedDateField label="Target date" value={scenario.targetDate} onChange={(value) => onUpdateField('targetDate', value)} />
          </div>
        )}

        <div style={planningSupportStyle}>{planningContext}</div>

        <div style={inlineMetricGridStyle}>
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

        <div style={subsectionDividerStyle} />

        <div style={executionGroupStyle}>
          <div style={compactLabelStyle}>Execution</div>
          <div style={executionSupportStyle}>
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
    <div style={inlineMetricStyle}>
      <div style={inlineMetricLabelStyle}>{label}</div>
      <div style={inlineMetricValueStyle}>{value}</div>
    </div>
  );
}

function SliderField({ label, helper, value, min, max, step, displayValue, onChange }) {
  return (
    <div style={sliderFieldStyle}>
      <div style={sliderTopRowStyle}>
        <div style={sliderCopyStyle}>
          <div style={sliderLabelStyle}>{label}</div>
          <div style={sliderHelperStyle}>{helper}</div>
        </div>
        <div style={sliderValuePillStyle}>{displayValue}</div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={sliderStyle}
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

const sectionTabsStyle = { minWidth: 0 };
const planningPanelStyle = { display: 'grid', gap: 'var(--space-3)' };
const compactControlGroupStyle = { display: 'grid', gap: 'var(--space-2)' };
const compactLabelStyle = { fontSize: 'var(--type-size-label)', fontWeight: 'var(--font-weight-medium)', color: 'var(--text)' };
const horizonButtonRowStyle = { display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' };
const horizonButtonStyle = { minHeight: 34, padding: '0 12px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer' };
const activeHorizonButtonStyle = { background: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' };
const compactFieldWrapStyle = { maxWidth: 220 };
const planningSupportStyle = { fontSize: 'var(--type-size-body-sm)', color: 'var(--text-secondary)' };
const inlineMetricGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(118px, 1fr))', gap: 'var(--space-2)' };
const inlineMetricStyle = { display: 'grid', gap: 3, padding: '10px 11px', borderRadius: 'var(--radius-md)', background: 'var(--surface-soft)', border: '1px solid var(--border)' };
const inlineMetricLabelStyle = { fontSize: 'var(--type-size-caption)', color: 'var(--text-muted)' };
const inlineMetricValueStyle = { fontSize: 'var(--type-size-body-sm)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text)' };
const subsectionDividerStyle = { height: 1, background: 'var(--border)' };
const executionGroupStyle = { display: 'grid', gap: 'var(--space-3)' };
const executionSupportStyle = { fontSize: 'var(--type-size-body-sm)', color: 'var(--text-secondary)' };
const sliderFieldStyle = { display: 'grid', gap: 'var(--space-2)' };
const sliderTopRowStyle = { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-2)' };
const sliderCopyStyle = { display: 'grid', gap: 2, minWidth: 0 };
const sliderLabelStyle = { fontSize: 'var(--type-size-label)', fontWeight: 'var(--font-weight-medium)', color: 'var(--text)' };
const sliderHelperStyle = { fontSize: 'var(--type-size-caption)', color: 'var(--text-secondary)' };
const sliderValuePillStyle = { padding: '4px 8px', borderRadius: 'var(--radius-pill)', background: 'var(--surface-soft)', border: '1px solid var(--border)', fontSize: 'var(--type-size-caption)', color: 'var(--text)' };
const sliderStyle = { width: '100%' };
