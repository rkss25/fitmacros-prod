import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';
import FieldGrid from '../../../components/ui/FieldGrid';
import FormField from '../../../components/ui/FormField';
import { HelperTooltipLabel } from '../../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../../components/ui/helperTooltipConfig';
import { TabButton, Tabs } from '../../../components/ui/Tabs';
import {
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from '../../../components/ui/sharedFieldStyles';

export default function ProjectionMacroSection({
  scenario,
  macroPlan,
  adaptiveRecommendation,
  adaptiveMacroRecommendation,
  onUpdateField,
  onToggleMacroMode,
}) {
  return (
    <CompactFeatureSection
      title="Intake and macros"
      description="Calories and macros reconcile live while you edit."
      actions={
        <Tabs marginTop="0" style={sectionTabsStyle}>
          <TabButton compact label="Grams" active={scenario.macroMode === 'grams'} onClick={() => onToggleMacroMode('grams')} title="Use grams" />
          <TabButton compact label="% of calories" active={scenario.macroMode === 'percent'} onClick={() => onToggleMacroMode('percent')} title="Use percentages" />
        </Tabs>
      }
    >
      <FieldGrid minWidth="min(100%, 132px)" gap="8px 10px">
        <MacroInputField
          labelText="Daily calories"
          labelTooltip="Total calories drive the projected rate of change."
          ariaLabel="Daily calories information"
          helper={`Recommended: ${adaptiveRecommendation.recommendedCalories} kcal`}
          value={scenario.calories}
          min="800"
          max="8000"
          step="10"
          onChange={(value) => onUpdateField('calories', value)}
        />

        <MacroInputField
          labelText={scenario.macroMode === 'percent' ? 'Protein (%)' : 'Protein (g)'}
          labelTooltip={scenario.macroMode === 'percent' ? 'Protein entered as a percentage of total calories.' : 'Protein entered directly in grams per day.'}
          ariaLabel="Protein information"
          helper={`Recommended: ${scenario.macroMode === 'percent' ? `${adaptiveMacroRecommendation.proteinPct}%` : `${adaptiveMacroRecommendation.proteinG} g`}`}
          value={scenario.proteinInput}
          min="0"
          max={scenario.macroMode === 'percent' ? '100' : '1000'}
          step="1"
          onChange={(value) => onUpdateField('proteinInput', value)}
        />

        <MacroInputField
          labelText={scenario.macroMode === 'percent' ? 'Carbs (%)' : 'Carbs (g)'}
          labelTooltip={scenario.macroMode === 'percent' ? 'Carbs entered as a percentage of total calories.' : 'Carbs entered directly in grams per day.'}
          ariaLabel="Carbs information"
          helper={`Recommended: ${scenario.macroMode === 'percent' ? `${adaptiveMacroRecommendation.carbsPct}%` : `${adaptiveMacroRecommendation.carbsG} g`}`}
          value={scenario.carbsInput}
          min="0"
          max={scenario.macroMode === 'percent' ? '100' : '1000'}
          step="1"
          onChange={(value) => onUpdateField('carbsInput', value)}
        />

        <MacroInputField
          labelText={scenario.macroMode === 'percent' ? 'Fat (%)' : 'Fat (g)'}
          labelTooltip={scenario.macroMode === 'percent' ? 'Fat entered as a percentage of total calories.' : 'Fat entered directly in grams per day.'}
          ariaLabel="Fat information"
          helper={`Recommended: ${scenario.macroMode === 'percent' ? `${adaptiveMacroRecommendation.fatPct}%` : `${adaptiveMacroRecommendation.fatG} g`}`}
          value={scenario.fatInput}
          min="0"
          max={scenario.macroMode === 'percent' ? '100' : '1000'}
          step="1"
          onChange={(value) => onUpdateField('fatInput', value)}
        />
      </FieldGrid>

      <div style={proteinContextStyle}>
        Protein quality is checked against your current body weight, so the adaptive target keeps protein prioritised while calories rebalance.
      </div>

      <div style={diagnosticGridStyle}>
        <DiagnosticTile label="Macro calories" value={`${macroPlan.macroCalories} kcal`} detail="Live total from your macro setup" />
        <DiagnosticTile
          label="Delta"
          value={`${macroPlan.macroCalorieDelta > 0 ? '+' : ''}${macroPlan.macroCalorieDelta} kcal`}
          detail="Difference vs calorie target"
          tone={Math.abs(macroPlan.macroCalorieDelta) > 100 ? 'warning' : 'default'}
        />
        <DiagnosticTile
          label="Protein"
          value={capitalize(macroPlan.proteinAdequacyLabel)}
          detail={`${macroPlan.proteinPerKg} g/kg body weight`}
          tone={macroPlan.proteinAdequacyLabel === 'low' ? 'warning' : 'success'}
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
  );
}

function MacroInputField({ labelText, labelTooltip, ariaLabel, helper, value, min, max, step, onChange }) {
  return (
    <FormField
      label={
        <HelperTooltipLabel
          text={labelText}
          tooltip={labelTooltip}
          ariaLabel={ariaLabel}
          {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
        />
      }
      helper={helper}
    >
      <input
        className={sharedTextEntryControlClassName}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={standardFormControlStyle}
      />
    </FormField>
  );
}

function DiagnosticTile({ label, value, detail, tone = 'default' }) {
  const toneStyle = tone === 'warning'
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

function capitalize(value) {
  const text = String(value || '');
  if (!text) return '';
  return `${text.slice(0, 1).toUpperCase()}${text.slice(1)}`;
}

const sectionTabsStyle = { minWidth: 0 };
const proteinContextStyle = { marginTop: 'var(--space-2)', fontSize: 'var(--type-size-body-sm)', color: 'var(--text-secondary)' };
const diagnosticGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 'var(--space-2)', marginTop: 'var(--space-3)' };
const diagnosticTileStyle = { display: 'grid', gap: 4, borderRadius: 'var(--radius-md)', padding: '10px 11px', border: '1px solid var(--border)' };
const diagnosticDefaultStyle = { background: 'var(--surface-soft)' };
const diagnosticWarningStyle = { background: 'color-mix(in srgb, var(--warning) 12%, var(--surface-soft))' };
const diagnosticSuccessStyle = { background: 'color-mix(in srgb, var(--success) 12%, var(--surface-soft))' };
const diagnosticLabelStyle = { fontSize: 'var(--type-size-caption)', color: 'var(--text-muted)' };
const diagnosticValueStyle = { fontSize: 'var(--type-size-body-sm)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text)' };
const diagnosticDetailStyle = { fontSize: 'var(--type-size-caption)', color: 'var(--text-secondary)' };
