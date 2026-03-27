import Text from '../../../components/ui/Text';
import {
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from '../../../components/ui/sharedFieldStyles';
import FormattedDateField from '../../../components/ui/FormattedDateField';

export default function NumericInputStep({
  value,
  onChange,
  unit = '',
  helper = '',
  placeholder = '',
  type = 'number',
  inputMode = 'decimal',
  autoFocus = false,
  useDateField = false,
  min,
  max,
}) {
  if (useDateField) {
    return (
      <div style={wrapStyle}>
        <FormattedDateField
          label={null}
          value={value}
          onChange={onChange}
          min={min}
          max={max}
          ariaLabel="Select date of birth"
        />
        {helper ? (
          <Text as="div" variant="helperSoft">
            {helper}
          </Text>
        ) : null}
      </div>
    );
  }

  return (
    <div style={wrapStyle}>
      <div style={inputShellStyle}>
        <input
          className={sharedTextEntryControlClassName}
          style={inputStyle}
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          min={min}
          max={max}
        />
        {unit ? (
          <Text as="div" variant="controlMuted" style={unitStyle}>
            {unit}
          </Text>
        ) : null}
      </div>
      {helper ? (
        <Text as="div" variant="helperSoft">
          {helper}
        </Text>
      ) : null}
    </div>
  );
}

const wrapStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  width: '100%',
};

const inputShellStyle = {
  display: 'flex',
  alignItems: 'center',
  minHeight: 48,
  borderRadius: 'var(--radius-lg)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-strong)',
  overflow: 'hidden',
};

const inputStyle = {
  ...standardFormControlStyle,
  minHeight: 48,
  height: 48,
  border: 'none',
  background: 'transparent',
  flex: 1,
  padding: '0 14px',
};

const unitStyle = {
  paddingRight: 14,
  flexShrink: 0,
};
