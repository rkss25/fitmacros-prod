import { useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';

import CompactDayOfWeekSelector from '../../../components/ui/CompactDayOfWeekSelector';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import HelperTooltip, {
  PRODUCT_INLINE_HELPER_TOOLTIP_PROPS,
} from '../../../components/ui/HelperTooltip';
import InlineActionGroup from '../../../components/ui/InlineActionGroup';
import {
  formFieldBlockStyle,
  formFieldLabelStyle,
} from '../../../components/ui/sharedFieldStyles';
import {
  optionButtonActiveStyle,
  optionButtonDisabledStyle,
  optionButtonStyle,
} from '../../../components/ui/sharedButtonStyles';
import { getTodayKey } from '../../../lib/utils/date';
import { RECURRING_DAY_OPTIONS } from '../lib/recurringTemplateConfig';

export default function RecurringTemplateSettingsCard({
  template,
  form,
  onFieldChange,
  onSave,
  onCancel,
  disabled = false,
}) {
  const cardRef = useRef(null);
  const todayKey = getTodayKey();
  const startDateMin =
    form.startDate && form.startDate < todayKey ? form.startDate : todayKey;
  const calculatedEndDateMin = maxIsoDate(todayKey, form.startDate || todayKey);
  const endDateMin =
    form.endDate && form.endDate < calculatedEndDateMin
      ? form.endDate
      : calculatedEndDateMin;

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest',
      });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  function handleModePointerDown(event) {
    event.preventDefault();
  }

  function handleModeSelect(mode, event) {
    onFieldChange('mode', mode);
    event.currentTarget.blur();
  }

  return (
    <div ref={cardRef} style={recurringCardStyle}>
      <div style={recurringControlsRowStyle}>
        <label style={recurringToggleLabelStyle}>
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(event) => onFieldChange('enabled', event.target.checked)}
            disabled={disabled}
          />
          <span>Enable</span>
        </label>

        <button
          type="button"
          data-no-press="true"
          onMouseDown={handleModePointerDown}
          onPointerDown={handleModePointerDown}
          onClick={(event) => handleModeSelect('infinite', event)}
          disabled={disabled || !form.enabled}
          style={{
            ...modeButtonStyle,
            ...(form.isInfinite ? modeButtonActiveStyle : null),
            ...(disabled || !form.enabled ? modeButtonDisabledStyle : null),
          }}
        >
          Infinity
        </button>

        <button
          type="button"
          data-no-press="true"
          onMouseDown={handleModePointerDown}
          onPointerDown={handleModePointerDown}
          onClick={(event) => handleModeSelect('custom', event)}
          disabled={disabled || !form.enabled}
          style={{
            ...modeButtonStyle,
            ...(!form.isInfinite ? modeButtonActiveStyle : null),
            ...(disabled || !form.enabled ? modeButtonDisabledStyle : null),
          }}
        >
          Custom
        </button>

        <HelperTooltip
          text="Logs on selected weekdays within the active date range."
          ariaLabel={`Recurring rule information for ${template.name}`}
          {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
        />
      </div>

      <div style={formFieldBlockStyle}>
        <label style={formFieldLabelStyle}>Days of Week</label>
        <CompactDayOfWeekSelector
          options={RECURRING_DAY_OPTIONS}
          values={form.daysOfWeek}
          onToggle={(value) => onFieldChange('toggleDay', value)}
          disabled={disabled || !form.enabled}
        />
      </div>

      <div style={recurringFieldsRowStyle}>
        <FieldBlock label="From">
          <FormattedDateField
            value={form.startDate}
            onChange={(value) => onFieldChange('startDate', value)}
            min={startDateMin}
            ariaLabel="Select recurring start date"
            disabled={disabled || !form.enabled}
          />
        </FieldBlock>

        <FieldBlock label="To">
          <FormattedDateField
            value={form.endDate}
            onChange={(value) => onFieldChange('endDate', value)}
            min={endDateMin}
            ariaLabel="Select recurring end date"
            disabled={disabled || !form.enabled || form.isInfinite}
          />
        </FieldBlock>
      </div>

      <div style={recurringFooterStyle}>
        <InlineActionGroup
          actions={[
            {
              key: 'cancel-recurring',
              icon: X,
              label: 'Cancel recurring setup',
              onClick: onCancel,
              disabled,
            },
            {
              key: 'save-recurring',
              icon: Check,
              label: 'Save recurring setup',
              onClick: onSave,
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
    <div style={formFieldBlockStyle}>
      <label style={formFieldLabelStyle}>{label}</label>
      {children}
    </div>
  );
}

function maxIsoDate(left, right) {
  return left > right ? left : right;
}

const recurringCardStyle = {
  marginTop: 4,
  padding: '10px 12px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--surface-strong) 92%, transparent) 0%, color-mix(in srgb, var(--surface) 98%, transparent) 100%)',
  display: 'grid',
  gap: 10,
};

const recurringControlsRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 10,
};

const recurringToggleLabelStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  fontSize: '12px',
  color: 'var(--text)',
};

const modeButtonStyle = {
  ...optionButtonStyle,
};

const modeButtonActiveStyle = {
  ...optionButtonActiveStyle,
};

const modeButtonDisabledStyle = {
  ...optionButtonDisabledStyle,
};

const recurringFieldsRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 10,
};

const recurringFooterStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
};

// FILE: /src/features/templates/components/RecurringTemplateSettingsCard.jsx