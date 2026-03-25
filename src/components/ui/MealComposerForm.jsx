import { Check, X } from 'lucide-react';
import HelperTooltip, {
  PRODUCT_INLINE_HELPER_TOOLTIP_PROPS,
} from './HelperTooltip';
import InlineActionGroup from './InlineActionGroup';
import { typography } from '../../styles/typography';
import {
  formFieldBlockStyle,
  formFieldLabelStyle,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from './sharedFieldStyles';

export default function MealComposerForm({
  form,
  onFieldChange,
  categoryOptions = [],
  onCancel,
  onSave,
  disabled = false,
  recommendedCalories = 0,
  showSaveAsTemplate = false,
  saveAsTemplateChecked = false,
  onToggleSaveAsTemplate,
  saveAsTemplateDisabled = false,
  saveAsTemplateInfoText = '',
  showLogNow = false,
  logNowChecked = false,
  onToggleLogNow,
  logNowDisabled = false,
  logNowInfoText = '',
  namePlaceholder = 'e.g. Chicken rice bowl',
  saveTitle = 'Save',
  cancelTitle = 'Cancel',
  description = '',
}) {
  const servingsFieldKey = Object.prototype.hasOwnProperty.call(
    form,
    'servings'
  )
    ? 'servings'
    : 'defaultServings';

  return (
    <div style={panelStyle}>
      <div style={fieldsStyle}>
        {description ? <p style={descriptionTextStyle}>{description}</p> : null}

        <FieldBlock label="Name">
          <input
            className={sharedTextEntryControlClassName}
            value={form.name}
            onChange={(event) => onFieldChange('name', event.target.value)}
            style={controlStyle}
            placeholder={namePlaceholder}
            disabled={disabled}
          />
        </FieldBlock>

        <div style={twoColumnStyle}>
          <FieldBlock label="Category">
            <select
              className={sharedSelectControlClassName}
              value={form.category}
              onChange={(event) =>
                onFieldChange('category', event.target.value)
              }
              style={controlStyle}
              disabled={disabled}
            >
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FieldBlock>

          <FieldBlock label="Servings">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form[servingsFieldKey] ?? ''}
              onChange={(event) =>
                onFieldChange(servingsFieldKey, event.target.value)
              }
              style={controlStyle}
              disabled={disabled}
            />
          </FieldBlock>
        </div>

        <div style={twoColumnStyle}>
          <FieldBlock label="Protein">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form.proteinG}
              onChange={(event) =>
                onFieldChange('proteinG', event.target.value)
              }
              style={controlStyle}
              disabled={disabled}
            />
          </FieldBlock>

          <FieldBlock label="Carbs">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form.carbsG}
              onChange={(event) => onFieldChange('carbsG', event.target.value)}
              style={controlStyle}
              disabled={disabled}
            />
          </FieldBlock>
        </div>

        <div style={twoColumnStyle}>
          <FieldBlock label="Fat">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form.fatG}
              onChange={(event) => onFieldChange('fatG', event.target.value)}
              style={controlStyle}
              disabled={disabled}
            />
          </FieldBlock>

          <FieldBlock label="Calories">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form.kcal}
              onChange={(event) => onFieldChange('kcal', event.target.value)}
              style={controlStyle}
              disabled={disabled}
            />
          </FieldBlock>
        </div>

        <div style={metaRowGridStyle}>
          <div style={metaLeftCellStyle}>
            {showSaveAsTemplate ? (
              <ToggleWithTooltip
                label="Save as template"
                checked={saveAsTemplateChecked}
                disabled={disabled || saveAsTemplateDisabled}
                onChange={(checked) => onToggleSaveAsTemplate?.(checked)}
                infoText={saveAsTemplateInfoText}
                infoAriaLabel="Explain template saving limits"
              />
            ) : null}

            {!showSaveAsTemplate && showLogNow ? (
              <ToggleWithTooltip
                label="Log this now"
                checked={logNowChecked}
                disabled={disabled || logNowDisabled}
                onChange={(checked) => onToggleLogNow?.(checked)}
                infoText={logNowInfoText}
                infoAriaLabel="Explain log this now"
              />
            ) : null}
          </div>

          <div style={metaRightCellStyle}>
            <span style={recommendedTextStyle}>
              Recommended: {recommendedCalories}kcal
            </span>
          </div>
        </div>
      </div>

      <div style={footerStyle}>
        <InlineActionGroup
          dividerHeight={14}
          actions={[
            {
              key: 'cancel-meal-composer',
              icon: X,
              onClick: onCancel,
              title: cancelTitle,
              disabled,
            },
            {
              key: 'save-meal-composer',
              icon: Check,
              onClick: onSave,
              title: saveTitle,
              disabled,
            },
          ]}
        />
      </div>
    </div>
  );
}

function FieldBlock({ label, children }) {
  return (
    <div style={fieldBlockStyle}>
      <label style={fieldLabelStyle}>{label}</label>
      {children}
    </div>
  );
}

function ToggleWithTooltip({
  label,
  checked,
  disabled,
  onChange,
  infoText,
  infoAriaLabel,
}) {
  return (
    <div style={toggleRowStyle}>
      <label style={toggleLabelStyle}>
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.checked)}
        />
        <span>{label}</span>
      </label>

      {infoText ? (
        <span style={toggleInfoWrapStyle}>
          <HelperTooltip
            text={infoText}
            ariaLabel={infoAriaLabel}
            {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
            align="left"
            maxWidth={210}
          />
        </span>
      ) : null}
    </div>
  );
}

const panelStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const fieldsStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const twoColumnStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const metaRowGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-2)',
  alignItems: 'center',
  minHeight: 18,
};

const metaLeftCellStyle = {
  display: 'flex',
  alignItems: 'center',
  minWidth: 0,
};

const metaRightCellStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  minWidth: 0,
};

const fieldBlockStyle = formFieldBlockStyle;
const fieldLabelStyle = formFieldLabelStyle;

const controlStyle = {
  ...standardFormControlStyle,
};

const toggleRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  flexWrap: 'wrap',
};

const toggleLabelStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  ...typography.helper,
};

const toggleInfoWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
};

const recommendedTextStyle = {
  ...typography.helperSoft,
  lineHeight: 'var(--line-height-body)',
};

const descriptionTextStyle = {
  margin: 0,
  ...typography.helperSoft,
  lineHeight: 'var(--line-height-body)',
};

const footerStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
};

// FILE: /src/components/ui/MealComposerForm.jsx
