import { Sparkles } from 'lucide-react';

import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';
import FieldGrid from '../../../components/ui/FieldGrid';
import FormField from '../../../components/ui/FormField';
import Button from '../../../components/ui/Button';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import { HelperTooltipLabel } from '../../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../../components/ui/helperTooltipConfig';
import { TabButton, Tabs } from '../../../components/ui/Tabs';
import {
  lockedFieldControlStyle,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from '../../../components/ui/sharedFieldStyles';
import { activityOptions, sexOptions } from '../../profile/lib/profileOptions';

const GOAL_OPTIONS = [
  { value: 'cut', label: 'Cut' },
  { value: 'maintain', label: 'Maintain' },
  { value: 'gain', label: 'Gain' },
];

const HORIZON_OPTIONS = [
  { value: '4w', label: '4w' },
  { value: '8w', label: '8w' },
  { value: '12w', label: '12w' },
  { value: 'custom', label: 'Custom' },
];

export default function ProjectionInputsPanel({
  scenario,
  referenceMetrics,
  macroPlan,
  adaptiveRecommendation,
  adaptiveMacroRecommendation,
  targetDatePlan,
  metrics,
  onUpdateField,
  onToggleMacroMode,
  onApplyAdaptivePlan,
  onApplyTargetDatePlan,
  onResetToProfile,
}) {
  const planningContext =
    scenario.planningMode === 'targetDate'
      ? targetDatePlan?.detail ||
        'Choose a future date to estimate the intake needed.'
      : `${referenceMetrics.horizonWeeks} week view using your current body and activity setup.`;

  const dateTargetDisabled =
    scenario.planningMode !== 'targetDate' || !targetDatePlan?.requiredCalories;

  return (
    <div style={panelStyle}>
      <CompactFeatureSection
        title="Body and goal"
        description="Reference inputs the simulator uses before it projects the path."
      >
        <FieldGrid minWidth="min(100%, 132px)" gap="8px 10px">
          <FormattedDateField
            label="Birth date"
            value={scenario.birthDate}
            onChange={(value) => onUpdateField('birthDate', value)}
            max={getTodayDateIso()}
          />

          <FormField label="Gender">
            <select
              className={sharedSelectControlClassName}
              value={scenario.sex}
              onChange={(event) => onUpdateField('sex', event.target.value)}
              style={standardFormControlStyle}
            >
              {sexOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Height (cm)">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              min="100"
              max="260"
              value={scenario.heightCm}
              onChange={(event) =>
                onUpdateField('heightCm', Number(event.target.value))
              }
              style={standardFormControlStyle}
            />
          </FormField>

          <FormField label="Current weight (kg)">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              min="25"
              max="400"
              step="0.1"
              value={scenario.currentWeightKg}
              onChange={(event) =>
                onUpdateField('currentWeightKg', Number(event.target.value))
              }
              style={standardFormControlStyle}
            />
          </FormField>

          <FormField label="Target weight (kg)">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              min="25"
              max="400"
              step="0.1"
              value={scenario.targetWeightKg}
              onChange={(event) =>
                onUpdateField('targetWeightKg', Number(event.target.value))
              }
              style={standardFormControlStyle}
            />
          </FormField>

          <FormField label="Activity level">
            <select
              className={sharedSelectControlClassName}
              value={scenario.activityLevel}
              onChange={(event) =>
                onUpdateField('activityLevel', event.target.value)
              }
              style={standardFormControlStyle}
            >
              {activityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Goal">
            <select
              className={sharedSelectControlClassName}
              value={scenario.goal}
              onChange={(event) => onUpdateField('goal', event.target.value)}
              style={standardFormControlStyle}
            >
              {GOAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label={
              <HelperTooltipLabel
                text="Age"
                tooltip="System calculated from birth date."
                ariaLabel="Age information"
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
          >
            <input
              className={sharedTextEntryControlClassName}
              readOnly
              value={
                referenceMetrics.age ? `${referenceMetrics.age} years` : '—'
              }
              style={compactLockedControlStyle}
            />
          </FormField>

          <FormField
            label={
              <HelperTooltipLabel
                text="BMR"
                tooltip="System calculated basal metabolic rate."
                ariaLabel="BMR information"
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
          >
            <input
              className={sharedTextEntryControlClassName}
              readOnly
              value={`${referenceMetrics.bmr} kcal`}
              style={compactLockedControlStyle}
            />
          </FormField>

          <FormField
            label={
              <HelperTooltipLabel
                text="TDEE"
                tooltip="System calculated total daily energy expenditure."
                ariaLabel="TDEE information"
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
          >
            <input
              className={sharedTextEntryControlClassName}
              readOnly
              value={`${referenceMetrics.tdee} kcal`}
              style={compactLockedControlStyle}
            />
          </FormField>
        </FieldGrid>
      </CompactFeatureSection>

      <CompactFeatureSection
        title="Intake and macros"
        description="Calories and macros reconcile live while you edit."
        actions={
          <Tabs marginTop="0" style={sectionTabsStyle}>
            <TabButton
              compact
              label="Grams"
              active={scenario.macroMode === 'grams'}
              onClick={() => onToggleMacroMode('grams')}
              title="Use grams"
            />
            <TabButton
              compact
              label="% of calories"
              active={scenario.macroMode === 'percent'}
              onClick={() => onToggleMacroMode('percent')}
              title="Use percentages"
            />
          </Tabs>
        }
      >
        <FieldGrid minWidth="min(100%, 132px)" gap="8px 10px">
          <FormField
            label={
              <HelperTooltipLabel
                text="Daily calories"
                tooltip="Total calories drive the projected rate of change."
                ariaLabel="Daily calories information"
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
            helper={`Recommended: ${adaptiveRecommendation.recommendedCalories} kcal`}
          >
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              min="800"
              max="8000"
              step="10"
              value={scenario.calories}
              onChange={(event) =>
                onUpdateField('calories', Number(event.target.value))
              }
              style={standardFormControlStyle}
            />
          </FormField>

          <FormField
            label={
              <HelperTooltipLabel
                text={
                  scenario.macroMode === 'percent'
                    ? 'Protein (%)'
                    : 'Protein (g)'
                }
                tooltip={
                  scenario.macroMode === 'percent'
                    ? 'Protein entered as a percentage of total calories.'
                    : 'Protein entered directly in grams per day.'
                }
                ariaLabel="Protein information"
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
            helper={`Recommended: ${
              scenario.macroMode === 'percent'
                ? `${adaptiveMacroRecommendation.proteinPct}%`
                : `${adaptiveMacroRecommendation.proteinG} g`
            }`}
          >
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              min="0"
              max={scenario.macroMode === 'percent' ? '100' : '1000'}
              step="1"
              value={scenario.proteinInput}
              onChange={(event) =>
                onUpdateField('proteinInput', Number(event.target.value))
              }
              style={standardFormControlStyle}
            />
          </FormField>

          <FormField
            label={
              <HelperTooltipLabel
                text={
                  scenario.macroMode === 'percent' ? 'Carbs (%)' : 'Carbs (g)'
                }
                tooltip={
                  scenario.macroMode === 'percent'
                    ? 'Carbs entered as a percentage of total calories.'
                    : 'Carbs entered directly in grams per day.'
                }
                ariaLabel="Carbs information"
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
            helper={`Recommended: ${
              scenario.macroMode === 'percent'
                ? `${adaptiveMacroRecommendation.carbsPct}%`
                : `${adaptiveMacroRecommendation.carbsG} g`
            }`}
          >
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              min="0"
              max={scenario.macroMode === 'percent' ? '100' : '1000'}
              step="1"
              value={scenario.carbsInput}
              onChange={(event) =>
                onUpdateField('carbsInput', Number(event.target.value))
              }
              style={standardFormControlStyle}
            />
          </FormField>

          <FormField
            label={
              <HelperTooltipLabel
                text={scenario.macroMode === 'percent' ? 'Fat (%)' : 'Fat (g)'}
                tooltip={
                  scenario.macroMode === 'percent'
                    ? 'Fat entered as a percentage of total calories.'
                    : 'Fat entered directly in grams per day.'
                }
                ariaLabel="Fat information"
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
            helper={`Recommended: ${
              scenario.macroMode === 'percent'
                ? `${adaptiveMacroRecommendation.fatPct}%`
                : `${adaptiveMacroRecommendation.fatG} g`
            }`}
          >
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              min="0"
              max={scenario.macroMode === 'percent' ? '100' : '1000'}
              step="1"
              value={scenario.fatInput}
              onChange={(event) =>
                onUpdateField('fatInput', Number(event.target.value))
              }
              style={standardFormControlStyle}
            />
          </FormField>
        </FieldGrid>

        <div style={proteinContextStyle}>
          Protein quality is checked against your current body weight, so the
          adaptive target keeps protein prioritised while calories rebalance.
        </div>

        <div style={diagnosticGridStyle}>
          <DiagnosticTile
            label="Macro calories"
            value={`${macroPlan.macroCalories} kcal`}
            detail="Live total from your macro setup"
          />
          <DiagnosticTile
            label="Delta"
            value={`${macroPlan.macroCalorieDelta > 0 ? '+' : ''}${
              macroPlan.macroCalorieDelta
            } kcal`}
            detail="Difference vs calorie target"
            tone={
              Math.abs(macroPlan.macroCalorieDelta) > 100
                ? 'warning'
                : 'default'
            }
          />
          <DiagnosticTile
            label="Protein"
            value={capitalize(macroPlan.proteinAdequacyLabel)}
            detail={`${macroPlan.proteinPerKg} g/kg body weight`}
            tone={
              macroPlan.proteinAdequacyLabel === 'low' ? 'warning' : 'success'
            }
          />
          <DiagnosticTile
            label="Carbs"
            value={macroPlan.carbLowRisk ? 'Performance warning' : 'In range'}
            detail={`${macroPlan.carbsPerKg} g/kg body weight`}
            tone={macroPlan.carbLowRisk ? 'warning' : 'default'}
          />
          <DiagnosticTile
            label="Fat"
            value={macroPlan.fatLowRisk ? 'Low warning' : 'In range'}
            detail={`${macroPlan.fatG} g · ${macroPlan.fatPct}% of macro calories`}
            tone={macroPlan.fatLowRisk ? 'warning' : 'default'}
          />
        </div>
      </CompactFeatureSection>

      <CompactFeatureSection
        title="Planning and execution"
        description="Choose a horizon or target date, then stress-test how consistently you can execute the plan."
        actions={
          <Tabs marginTop="0" style={sectionTabsStyle}>
            <TabButton
              compact
              label="Horizon"
              active={scenario.planningMode === 'horizon'}
              onClick={() => onUpdateField('planningMode', 'horizon')}
              title="Use time horizon"
            />
            <TabButton
              compact
              label="Target date"
              active={scenario.planningMode === 'targetDate'}
              onClick={() => onUpdateField('planningMode', 'targetDate')}
              title="Use target date"
            />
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
                        onClick={() =>
                          onUpdateField('horizonMode', option.value)
                        }
                        style={{
                          ...horizonButtonStyle,
                          ...(active ? activeHorizonButtonStyle : null),
                        }}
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
                      onChange={(event) =>
                        onUpdateField('customWeeks', Number(event.target.value))
                      }
                      style={standardFormControlStyle}
                    />
                  </FormField>
                </div>
              ) : null}
            </>
          ) : (
            <div style={compactFieldWrapStyle}>
              <FormattedDateField
                label="Target date"
                value={scenario.targetDate}
                onChange={(value) => onUpdateField('targetDate', value)}
              />
            </div>
          )}

          <div style={planningSupportStyle}>{planningContext}</div>

          <div style={inlineMetricGridStyle}>
            <InlineMetric
              label={
                <HelperTooltipLabel
                  text="BMR"
                  tooltip="System calculated basal metabolic rate."
                  ariaLabel="BMR information"
                  {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
                />
              }
              value={`${referenceMetrics.bmr} kcal`}
            />
            <InlineMetric
              label={
                <HelperTooltipLabel
                  text="TDEE"
                  tooltip="System calculated total daily energy expenditure."
                  ariaLabel="TDEE information"
                  {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
                />
              }
              value={`${referenceMetrics.tdee} kcal`}
            />
            <InlineMetric
              label="Goal"
              value={capitalize(referenceMetrics.goal)}
            />
            <InlineMetric
              label={
                <HelperTooltipLabel
                  text={
                    scenario.planningMode === 'targetDate'
                      ? 'Date realism'
                      : 'Plateau'
                  }
                  tooltip={
                    scenario.planningMode === 'targetDate'
                      ? 'System-read estimate of how realistic the selected deadline is.'
                      : 'System-read estimate of how likely progress is to slow down under the current plan.'
                  }
                  ariaLabel={
                    scenario.planningMode === 'targetDate'
                      ? 'Date realism information'
                      : 'Plateau information'
                  }
                  {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
                />
              }
              value={
                scenario.planningMode === 'targetDate'
                  ? targetDatePlan?.realismLabel || 'Pending'
                  : metrics.plateauRisk
              }
            />
          </div>

          <div style={subsectionDividerStyle} />

          <div style={executionGroupStyle}>
            <div style={compactLabelStyle}>Execution</div>
            <div style={executionSupportStyle}>
              Protein adherence matters more for plan quality and lean retention
              than scale weight, so this section helps you pressure-test the
              plan before applying it.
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

      <CompactFeatureSection
        title="Quick actions"
        description="Use the adaptive target to rebalance the plan or reset back to the saved profile baseline."
        actions={
          <Sparkles size={15} strokeWidth={2.2} color="var(--text-soft)" />
        }
      >
        <div style={actionRowStyle}>
          <Button
            variant="secondary"
            onClick={onResetToProfile}
            style={compactButtonStyle}
          >
            Reset to profile
          </Button>

          <Button
            variant="secondary"
            onClick={onApplyAdaptivePlan}
            style={compactButtonStyle}
          >
            Apply adaptive target
          </Button>

          <Button
            variant="secondary"
            onClick={onApplyTargetDatePlan}
            style={compactButtonStyle}
            disabled={dateTargetDisabled}
          >
            Apply date target
          </Button>
        </div>
      </CompactFeatureSection>
    </div>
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

function DiagnosticTile({ label, value, detail, tone = 'default' }) {
  const toneStyle =
    tone === 'warning'
      ? diagnosticWarningStyle
      : tone === 'success'
      ? diagnosticSuccessStyle
      : diagnosticDefaultStyle;

  return (
    <div style={{ ...diagnosticTileStyle, ...toneStyle }}>
      <div style={diagnosticLabelStyle}>{label}</div>
      <div style={diagnosticValueStyle}>{value}</div>
      <div style={diagnosticDetailStyle}>{detail}</div>
    </div>
  );
}

function SliderField({
  label,
  helper,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
}) {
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

function formatBiasDisplay(value) {
  const number = Number(value || 0);

  if (number === 0) {
    return 'Neutral';
  }

  return `${number > 0 ? '+' : ''}${number}%`;
}

function capitalize(value) {
  const text = String(value || '');
  if (!text) {
    return '';
  }

  return `${text.slice(0, 1).toUpperCase()}${text.slice(1)}`;
}

function getTodayDateIso() {
  return new Date().toISOString().slice(0, 10);
}

const compactLockedControlStyle = {
  ...lockedFieldControlStyle,
  minHeight: 36,
  height: 36,
  padding: '6px 10px',
  fontSize: '12px',
  fontWeight: 500,
  lineHeight: 1.2,
};

const panelStyle = {
  display: 'grid',
  gap: 10,
};

const sectionTabsStyle = {
  width: 'auto',
  flexShrink: 0,
};

const planningPanelStyle = {
  display: 'grid',
  gap: 10,
};

const compactControlGroupStyle = {
  display: 'grid',
  gap: 6,
};

const compactLabelStyle = {
  fontSize: '11px',
  fontWeight: 700,
  lineHeight: 1.2,
  color: 'var(--text)',
};

const compactFieldWrapStyle = {
  maxWidth: 188,
};

const horizonButtonRowStyle = {
  display: 'flex',
  gap: 6,
  flexWrap: 'wrap',
};

const horizonButtonStyle = {
  minHeight: 30,
  padding: '0 10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'transparent',
  color: 'var(--text-muted)',
  fontSize: '11px',
  fontWeight: 700,
  cursor: 'pointer',
  boxShadow: 'none',
  outline: 'none',
};

const activeHorizonButtonStyle = {
  background:
    'color-mix(in srgb, var(--accent) 14%, var(--surface-strong) 86%)',
  color: 'var(--text)',
  border: '1px solid color-mix(in srgb, var(--accent) 26%, var(--divider))',
};

const planningSupportStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
  maxWidth: 640,
};

const proteinContextStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
};

const inlineMetricGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(108px, 1fr))',
  gap: 8,
};

const inlineMetricStyle = {
  display: 'grid',
  gap: 3,
  padding: '9px 10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
  minWidth: 0,
};

const inlineMetricLabelStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  minWidth: 0,
  fontSize: '10px',
  fontWeight: 700,
  lineHeight: 1.2,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: 'var(--text-soft)',
};

const inlineMetricValueStyle = {
  fontSize: '12px',
  fontWeight: 700,
  lineHeight: 1.25,
  color: 'var(--text)',
};

const diagnosticGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(138px, 1fr))',
  gap: '8px 10px',
};

const diagnosticTileStyle = {
  display: 'grid',
  gap: 3,
  padding: '9px 10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
  minWidth: 0,
};

const diagnosticDefaultStyle = {
  borderColor: 'var(--divider)',
};

const diagnosticWarningStyle = {
  borderColor: 'color-mix(in srgb, var(--danger) 20%, var(--divider))',
  background: 'color-mix(in srgb, var(--danger) 6%, var(--surface) 94%)',
};

const diagnosticSuccessStyle = {
  borderColor: 'color-mix(in srgb, var(--success) 20%, var(--divider))',
  background: 'color-mix(in srgb, var(--success) 6%, var(--surface) 94%)',
};

const diagnosticLabelStyle = {
  fontSize: '10px',
  fontWeight: 700,
  lineHeight: 1.2,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: 'var(--text-soft)',
};

const diagnosticValueStyle = {
  fontSize: '12px',
  fontWeight: 700,
  lineHeight: 1.25,
  color: 'var(--text)',
};

const diagnosticDetailStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
};

const subsectionDividerStyle = {
  height: 1,
  background: 'var(--divider)',
};

const executionGroupStyle = {
  display: 'grid',
  gap: 8,
};

const executionSupportStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
  maxWidth: 640,
};

const sliderFieldStyle = {
  display: 'grid',
  gap: 6,
  padding: '10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
};

const sliderTopRowStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 8,
};

const sliderCopyStyle = {
  display: 'grid',
  gap: 2,
  minWidth: 0,
};

const sliderLabelStyle = {
  fontSize: '11px',
  fontWeight: 700,
  lineHeight: 1.2,
  color: 'var(--text)',
};

const sliderHelperStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
};

const sliderValuePillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 22,
  padding: '0 8px',
  borderRadius: 999,
  background: 'var(--surface-strong)',
  border: '1px solid var(--divider)',
  color: 'var(--text)',
  fontSize: '11px',
  fontWeight: 700,
  whiteSpace: 'nowrap',
};

const sliderStyle = {
  width: '100%',
};

const actionRowStyle = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
};

const compactButtonStyle = {
  minHeight: 32,
  padding: '0 10px',
  borderRadius: 'var(--radius-md)',
  fontSize: '11px',
  fontWeight: 700,
};

// FILE: /src/features/projection/components/ProjectionInputsPanel.jsx
