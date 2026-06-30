import {
  optionButtonActiveDisabledStyle,
  optionButtonActiveStyle,
  optionButtonDisabledStyle,
  optionButtonStyle,
} from './sharedButtonStyles';
import TapFeedbackButton from './TapFeedbackButton';

export default function CompactDayOfWeekSelector({
  options = [],
  values = [],
  onToggle,
  disabled = false,
}) {
  const selectedValues = Array.isArray(values) ? values : [];

  return (
    <div style={selectorWrapStyle}>
      {options.map((option) => {
        const active = selectedValues.includes(option.value);

        return (
          <TapFeedbackButton
            key={option.value}
            type="button"
            data-no-press="true"
            onClick={() => onToggle?.(option.value)}
            disabled={disabled}
            aria-pressed={active}
            style={{
              ...dayChipStyle,
              ...(active ? optionButtonActiveStyle : null),
              ...(disabled
                ? active
                  ? optionButtonActiveDisabledStyle
                  : optionButtonDisabledStyle
                : null),
            }}
          >
            {option.label}
          </TapFeedbackButton>
        );
      })}
    </div>
  );
}

const selectorWrapStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
  gap: 6,
};

const dayChipStyle = {
  ...optionButtonStyle,
  width: '100%',
  fontSize: '12px',
  minWidth: 0,
  justifyContent: 'center',
  textAlign: 'center',
  padding: '0 6px',
};
